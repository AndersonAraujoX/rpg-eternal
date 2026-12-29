export interface SocialBridgesInput {
    /** Glória acumulada na Arena */
    arenaGlory?: number | null;
    /** Rank atual na Arena (1 = melhor classificação) */
    arenaRank?: number | null;
    /** Quantidade de heróis descansando atualmente no Campfire */
    restingHeroesCount?: number | null;
    /** Bônus fracionário de defesa vindo de Contrabando/Liminal (ex.: 0.15 = +15%) */
    liminalDefenseBonus?: number | null;
    /** Quantidade de territórios sob controle do jogador */
    ownedTerritoriesCount?: number | null;
    /** Moral da equipe/guilda (escala 0 a 100) */
    teamMorale?: number | null;
}

export interface SocialBridgesResult {
    /** Desconto fracionário no custo da Forja/Relíquias (0 a 0.25) */
    arenaGloryForgeDiscount: number;
    /** Multiplicador de recuperação de fadiga para heróis usados em Brechas SCP (1.0 a 2.0) */
    campfireFatigueRecoveryMult: number;
    /** Bônus fracionário de defesa MOBA vindo de Contrabando/Liminal + territórios (0 a 0.40) */
    guildContrabandDefenseBonus: number;
    /** Bônus fracionário leve de ataque/ouro quando a moral está alta (0 a 0.15) */
    guildTeamMoraleBonus: number;
}

export const SOCIAL_BRIDGE_LIMITS = {
    maxArenaGloryForgeDiscount: 0.25,
    gloryDiscountRate: 0.0002,
    baseCampfireRecoveryMult: 1.0,
    campfireRecoveryPerHero: 0.15,
    maxCampfireRecoveryMult: 2.0,
    defensePerTerritory: 0.02,
    maxGuildContrabandDefenseBonus: 0.4,
    highMoraleThreshold: 50,
    maxMoraleScale: 100,
    maxGuildTeamMoraleBonus: 0.15,
} as const;

export const NEUTRAL_SOCIAL_BRIDGES: SocialBridgesResult = {
    arenaGloryForgeDiscount: 0,
    campfireFatigueRecoveryMult: 1,
    guildContrabandDefenseBonus: 0,
    guildTeamMoraleBonus: 0,
};

function sanitizeNonNegative(value: number | null | undefined): number {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
        return 0;
    }
    return value;
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

function roundTo4(value: number): number {
    return Math.round(value * 10000) / 10000;
}

function calculateRankDiscountBonus(rank: number | null | undefined): number {
    if (typeof rank !== 'number' || !Number.isFinite(rank) || rank < 1) {
        return 0;
    }
    if (rank <= 10) return 0.05;
    if (rank <= 50) return 0.03;
    if (rank <= 100) return 0.015;
    return 0;
}

function calculateArenaGloryForgeDiscount(
    glory: number | null | undefined,
    rank: number | null | undefined
): number {
    const safeGlory = sanitizeNonNegative(glory);
    const rawDiscount =
        safeGlory * SOCIAL_BRIDGE_LIMITS.gloryDiscountRate + calculateRankDiscountBonus(rank);

    return roundTo4(
        clamp(rawDiscount, 0, SOCIAL_BRIDGE_LIMITS.maxArenaGloryForgeDiscount)
    );
}

function calculateCampfireFatigueRecoveryMult(
    restingHeroesCount: number | null | undefined
): number {
    const safeCount = Math.floor(sanitizeNonNegative(restingHeroesCount));
    const rawMult =
        SOCIAL_BRIDGE_LIMITS.baseCampfireRecoveryMult +
        safeCount * SOCIAL_BRIDGE_LIMITS.campfireRecoveryPerHero;

    return roundTo4(
        clamp(
            rawMult,
            SOCIAL_BRIDGE_LIMITS.baseCampfireRecoveryMult,
            SOCIAL_BRIDGE_LIMITS.maxCampfireRecoveryMult
        )
    );
}

export function calculateGuildContrabandDefenseBonus(
    liminalDefenseBonus: number | null | undefined,
    ownedTerritoriesCount: number | null | undefined
): number {
    const safeLiminal = sanitizeNonNegative(liminalDefenseBonus);
    const safeTerritories = Math.floor(sanitizeNonNegative(ownedTerritoriesCount));
    const rawBonus =
        safeLiminal + safeTerritories * SOCIAL_BRIDGE_LIMITS.defensePerTerritory;

    return roundTo4(
        clamp(rawBonus, 0, SOCIAL_BRIDGE_LIMITS.maxGuildContrabandDefenseBonus)
    );
}

function calculateGuildTeamMoraleBonus(
    teamMorale: number | null | undefined
): number {
    const safeMorale = clamp(
        sanitizeNonNegative(teamMorale),
        0,
        SOCIAL_BRIDGE_LIMITS.maxMoraleScale
    );

    if (safeMorale <= SOCIAL_BRIDGE_LIMITS.highMoraleThreshold) {
        return 0;
    }

    const ratio =
        (safeMorale - SOCIAL_BRIDGE_LIMITS.highMoraleThreshold) /
        (SOCIAL_BRIDGE_LIMITS.maxMoraleScale - SOCIAL_BRIDGE_LIMITS.highMoraleThreshold);

    return roundTo4(
        clamp(
            ratio * SOCIAL_BRIDGE_LIMITS.maxGuildTeamMoraleBonus,
            0,
            SOCIAL_BRIDGE_LIMITS.maxGuildTeamMoraleBonus
        )
    );
}

/**
 * Calcula Soft Bridges entre Arena, Campfire, Guerra de Guildas/Contrabando
 * e os sistemas de combate/recuperação da equipe.
 */
export function calculateSocialBridges(
    input?: SocialBridgesInput | null
): SocialBridgesResult {
    if (!input) {
        return { ...NEUTRAL_SOCIAL_BRIDGES };
    }

    return {
        arenaGloryForgeDiscount: calculateArenaGloryForgeDiscount(
            input.arenaGlory,
            input.arenaRank
        ),
        campfireFatigueRecoveryMult: calculateCampfireFatigueRecoveryMult(
            input.restingHeroesCount
        ),
        guildContrabandDefenseBonus: calculateGuildContrabandDefenseBonus(
            input.liminalDefenseBonus,
            input.ownedTerritoriesCount
        ),
        guildTeamMoraleBonus: calculateGuildTeamMoraleBonus(input.teamMorale),
    };
}
