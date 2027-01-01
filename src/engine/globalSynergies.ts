import { getBaseClass } from './classes';
import type { Hero, Building } from './types';
import type { BackroomsExplorer } from './backrooms';
import type { Synergy } from './synergies';

export type GlobalSynergyId =
    | 'global_synergy_ignition'
    | 'global_synergy_explorers'
    | 'global_synergy_assembly'
    | 'global_synergy_mapping'
    | 'protocol_war_banquet'
    | 'protocol_industrial_containment'
    | 'protocol_ghost_fleet'
    | 'protocol_abyssal_alchemy'
    | 'protocol_runic_smelter'
    | 'protocol_gilded_cartel'
    | 'protocol_botanical_remedy'
    | 'protocol_void_resonance'
    | 'protocol_relic_vanguard'
    | 'protocol_tidal_forge';

export interface ProtocolModifiers {
    dpsBonus: number;
    expeditionTimeReduction: number;
    scrapBonus: number;
    goldBonus: number;
    industrySpeedBonus: number;
    critDamageBonus: number;
    bossDamageBonus: number;
    miningYieldBonus: number;
    riftRewardBonus: number;
    fleetSpeedBonus: number;
}

export interface GlobalSynergy {
    id: GlobalSynergyId;
    name: string;
    description: string;
    isActive: boolean;
    effectText: string;
    icon: string;
    impactBadges: string[];
    modifiers: Partial<ProtocolModifiers>;
}

export interface GlobalSynergyCheckState {
    activeSynergies: Synergy[];
    unlockedFeatures: Record<string, boolean>;
    heroes: Hero[];
    backroomsExplorers: BackroomsExplorer[];
    buildings: Building[];
    riftsActive: boolean;
    /** Campos opcionais para os novos Protocolos de Sinergia (retrocompatível). */
    activeDishCount?: number;
    voidAscensions?: number;
    arenaUnlocked?: boolean;
    equippedRelicsCount?: number;
}

export interface AggregatedProtocolEffects extends ProtocolModifiers {
    summaryBadges: string[];
}

export interface ToggleProtocolResult {
    nextEquipped: GlobalSynergyId[];
    changed: boolean;
    error?: string;
}

export const BASE_PROTOCOL_SLOTS = 2;
export const MAX_PROTOCOL_SLOTS = 3;
/** Slot extra que o Farol da Singularidade concede na Galáxia */
export const MAX_GALAXY_PROJECT_SLOTS = 1;
export const PROTOCOL_SLOT_CAP = MAX_PROTOCOL_SLOTS + MAX_GALAXY_PROJECT_SLOTS;
export const EXPEDITION_REDUCTION_CAP = 0.5;

const EMPTY_MODIFIERS: ProtocolModifiers = {
    dpsBonus: 0,
    expeditionTimeReduction: 0,
    scrapBonus: 0,
    goldBonus: 0,
    industrySpeedBonus: 0,
    critDamageBonus: 0,
    bossDamageBonus: 0,
    miningYieldBonus: 0,
    riftRewardBonus: 0,
    fleetSpeedBonus: 0,
};

export const GLOBAL_SYNERGY_DEFINITIONS: Omit<GlobalSynergy, 'isActive'>[] = [
    {
        id: 'global_synergy_ignition',
        name: 'Ignição Laboratorial',
        description: 'Combate ⇄ Alquimia',
        effectText: '+100% de dano de Queima (Burn DoT) no Boss.',
        icon: '🧪',
        impactBadges: ['+100% Burn DoT', '+10% Dano Chefe'],
        modifiers: { bossDamageBonus: 0.10 },
    },
    {
        id: 'global_synergy_explorers',
        name: 'Exploradores Ocultos',
        description: 'Limiar ⇄ Combate/Classes',
        effectText: '-15% tempo de viagem e +15% drop rate de sucatas/itens no Limiar.',
        icon: '👁️',
        impactBadges: ['-15% Expedição', '+15% Sucata'],
        modifiers: { expeditionTimeReduction: 0.15, scrapBonus: 0.15 },
    },
    {
        id: 'global_synergy_assembly',
        name: 'Linha de Montagem Mecânica',
        description: 'Automação ⇄ Vila',
        effectText: 'Coleta ouro/recursos da Indústria automaticamente e +30% velocidade de produção.',
        icon: '⚙️',
        impactBadges: ['+30% Indústria', '+10% Ouro'],
        modifiers: { industrySpeedBonus: 0.30, goldBonus: 0.10 },
    },
    {
        id: 'global_synergy_mapping',
        name: 'Mapeamento Estelar',
        description: 'Roguelike Rifts ⇄ Galáxia',
        effectText: 'Completar Rifts concede +30 de Combustível Espacial e revela um setor oculto na Galáxia.',
        icon: '🌌',
        impactBadges: ['+20% Fendas', '+15% Vel. Frota'],
        modifiers: { riftRewardBonus: 0.20, fleetSpeedBonus: 0.15 },
    },
    {
        id: 'protocol_war_banquet',
        name: 'Banquete Bélico',
        description: 'Taverna ⇄ Combate',
        effectText: 'Com um banquete ativo, o esquadrão recebe +18% DPS e +12% Dano contra Chefes.',
        icon: '🍖',
        impactBadges: ['+18% DPS', '+12% Dano Chefe'],
        modifiers: { dpsBonus: 0.18, bossDamageBonus: 0.12 },
    },
    {
        id: 'protocol_industrial_containment',
        name: 'Contenção Industrial',
        description: 'Indústria ⇄ M.E.G.',
        effectText: 'Energia do Sítio-19 estabiliza o M.E.G.: +25% sucata e +20% produção industrial.',
        icon: '🏭',
        impactBadges: ['+25% Sucata', '+20% Indústria'],
        modifiers: { scrapBonus: 0.25, industrySpeedBonus: 0.20 },
    },
    {
        id: 'protocol_ghost_fleet',
        name: 'Frota Fantasma',
        description: 'Galáxia ⇄ Expedições',
        effectText: 'Rotas subespaciais cortam -20% tempo de expedição e dão +25% velocidade de frota.',
        icon: '🛸',
        impactBadges: ['-20% Expedição', '+25% Vel. Frota'],
        modifiers: { expeditionTimeReduction: 0.20, fleetSpeedBonus: 0.25 },
    },
    {
        id: 'protocol_abyssal_alchemy',
        name: 'Alquimia Abissal',
        description: 'Alquimia ⇄ Fendas',
        effectText: 'Elixires instáveis ampliam +25% recompensas de Fenda e +15% Dano Crítico.',
        icon: '⚗️',
        impactBadges: ['+25% Fendas', '+15% Crítico'],
        modifiers: { riftRewardBonus: 0.25, critDamageBonus: 0.15 },
    },
    {
        id: 'protocol_runic_smelter',
        name: 'Fornalha Rúnica',
        description: 'Forja ⇄ Runas',
        effectText: 'Gravuras arcanas elevam +30% rendimento de mineração e +15% DPS.',
        icon: '🔨',
        impactBadges: ['+30% Mineração', '+15% DPS'],
        modifiers: { miningYieldBonus: 0.30, dpsBonus: 0.15 },
    },
    {
        id: 'protocol_gilded_cartel',
        name: 'Cartel Dourado',
        description: 'Mercado ⇄ Guilda',
        effectText: 'Acordos comerciais rendem +25% Ouro e +15% velocidade industrial.',
        icon: '💰',
        impactBadges: ['+25% Ouro', '+15% Indústria'],
        modifiers: { goldBonus: 0.25, industrySpeedBonus: 0.15 },
    },
    {
        id: 'protocol_botanical_remedy',
        name: 'Botânica de Campo',
        description: 'Jardim ⇄ Expedições',
        effectText: 'Suprimentos frescos reduzem -15% tempo de expedição e rendem +15% Ouro.',
        icon: '🌿',
        impactBadges: ['-15% Expedição', '+15% Ouro'],
        modifiers: { expeditionTimeReduction: 0.15, goldBonus: 0.15 },
    },
    {
        id: 'protocol_void_resonance',
        name: 'Ressonância do Vazio',
        description: 'Ressonância ⇄ Vazio',
        effectText: 'Ascensões alinham os elementos: +22% DPS e +20% Dano Crítico.',
        icon: '🌀',
        impactBadges: ['+22% DPS', '+20% Crítico'],
        modifiers: { dpsBonus: 0.22, critDamageBonus: 0.20 },
    },
    {
        id: 'protocol_relic_vanguard',
        name: 'Vanguarda das Relíquias',
        description: 'Relíquias ⇄ Arena',
        effectText: 'Artefatos em combate competitivo garantem +20% Dano contra Chefes e +15% DPS.',
        icon: '🛡️',
        impactBadges: ['+20% Dano Chefe', '+15% DPS'],
        modifiers: { bossDamageBonus: 0.20, dpsBonus: 0.15 },
    },
    {
        id: 'protocol_tidal_forge',
        name: 'Forja das Marés',
        description: 'Pesca ⇄ Forja',
        effectText: 'Têmpera hidro-térmica concede +25% mineração e +15% Ouro.',
        icon: '⚓',
        impactBadges: ['+25% Mineração', '+15% Ouro'],
        modifiers: { miningYieldBonus: 0.25, goldBonus: 0.15 },
    },
];

const VALID_PROTOCOL_IDS = new Set<string>(GLOBAL_SYNERGY_DEFINITIONS.map(d => d.id));

const hasBuilding = (buildings: Building[], id: string): boolean =>
    Array.isArray(buildings) && buildings.some(b => b && b.id === id && b.level > 0);

/**
 * Avalia todos os Protocolos de Sinergia elegíveis no estado atual do jogo.
 * Mantém 100% de retrocompatibilidade com os 4 testes legados.
 */
export const checkGlobalSynergies = (state: GlobalSynergyCheckState): GlobalSynergy[] => {
    const activeGlobalSynergies: GlobalSynergy[] = [];
    const unlocked = state.unlockedFeatures || {};
    const buildings = state.buildings || [];
    const heroes = state.heroes || [];
    const explorers = state.backroomsExplorers || [];
    const activeSyns = state.activeSynergies || [];

    const hasIndustryBuilding = hasBuilding(buildings, 'industry');
    const hasMeg = Boolean(unlocked['backrooms_manager']);
    const hasOuterSpace = Boolean(unlocked['outer_space']);
    const hasForge = Boolean(unlocked['forge_workshop']);
    const hasFishing = Boolean(unlocked['fishing_dock']);
    const hasAlchemy = Boolean(unlocked['alchemy_lab']);
    const hasGarden = Boolean(unlocked['mystic_garden']);
    const hasMarket = hasBuilding(buildings, 'market_hall');
    const hasGuild = hasBuilding(buildings, 'guild_hall');
    const hasRunes = hasBuilding(buildings, 'rune_sanctuary');
    const hasExpeditionPost = hasBuilding(buildings, 'expedition_post');
    const hasActiveDish = (state.activeDishCount ?? 0) > 0;
    const hasVoidAscension = (state.voidAscensions ?? 0) > 0;
    const hasResonance = Boolean(unlocked['elemental_resonance']);
    const hasRelics = (state.equippedRelicsCount ?? 0) > 0;
    const hasArena = Boolean(state.arenaUnlocked);

    const conditions: Record<GlobalSynergyId, boolean> = {
        // 1. Ignição Laboratorial (Combate ⇄ Alquimia)
        global_synergy_ignition: activeSyns.some(s => s.id === 'reaction_burn') && hasAlchemy,
        // 2. Exploradores Ocultos (Limiar ⇄ Combate/Classes)
        global_synergy_explorers:
            hasMeg &&
            explorers.some(e => e.status === 'exploring') &&
            heroes.some(h => h.unlocked && (h.element === 'dark' || getBaseClass(h.class) === 'Rogue')),
        // 3. Linha de Montagem Mecânica (Automação ⇄ Vila)
        global_synergy_assembly: Boolean(unlocked['starlight']) && Boolean(unlocked['town']) && hasIndustryBuilding,
        // 4. Mapeamento Estelar (Roguelike Rifts ⇄ Galáxia)
        global_synergy_mapping: Boolean(state.riftsActive) && hasOuterSpace,
        // 5. Banquete Bélico (Taverna ⇄ Combate)
        protocol_war_banquet: hasActiveDish && heroes.some(h => h.unlocked),
        // 6. Contenção Industrial (Indústria ⇄ M.E.G.)
        protocol_industrial_containment: hasIndustryBuilding && hasMeg,
        // 7. Frota Fantasma (Galáxia ⇄ Expedições)
        protocol_ghost_fleet: hasOuterSpace && hasExpeditionPost,
        // 8. Alquimia Abissal (Alquimia ⇄ Fendas)
        protocol_abyssal_alchemy: hasAlchemy && Boolean(state.riftsActive),
        // 9. Fornalha Rúnica (Forja ⇄ Runas)
        protocol_runic_smelter: hasForge && hasRunes,
        // 10. Cartel Dourado (Mercado ⇄ Guilda)
        protocol_gilded_cartel: hasMarket && hasGuild,
        // 11. Botânica de Campo (Jardim ⇄ Expedições)
        protocol_botanical_remedy: hasGarden && hasExpeditionPost,
        // 12. Ressonância do Vazio (Ressonância ⇄ Vazio)
        protocol_void_resonance: hasResonance && hasVoidAscension,
        // 13. Vanguarda das Relíquias (Relíquias ⇄ Arena)
        protocol_relic_vanguard: hasRelics && hasArena,
        // 14. Forja das Marés (Pesca ⇄ Forja)
        protocol_tidal_forge: hasFishing && hasForge,
    };

    for (const def of GLOBAL_SYNERGY_DEFINITIONS) {
        if (conditions[def.id]) {
            activeGlobalSynergies.push({
                ...def,
                isActive: true,
            });
        }
    }

    return activeGlobalSynergies;
};

/**
 * Define quantos slots simultâneos de Protocolo de Sinergia estão disponíveis (2 ou 3, mais o do Projeto Final).
 */
export const getProtocolSlotLimit = (
    input: { highestFloor?: number; voidAscensions?: number; outerSpaceUnlocked?: boolean; projectSlots?: number } | null | undefined
): number => {
    if (!input || typeof input !== 'object') return BASE_PROTOCOL_SLOTS;
    const floor = typeof input.highestFloor === 'number' && Number.isFinite(input.highestFloor) ? input.highestFloor : 0;
    const ascensions = typeof input.voidAscensions === 'number' && Number.isFinite(input.voidAscensions) ? input.voidAscensions : 0;
    const extra = Math.min(MAX_GALAXY_PROJECT_SLOTS, Math.max(0, Math.floor(Number(input.projectSlots) || 0)));
    if (floor >= 100 || ascensions >= 1 || input.outerSpaceUnlocked === true) {
        return MAX_PROTOCOL_SLOTS + extra;
    }
    return BASE_PROTOCOL_SLOTS + extra;
};

/**
 * Sanitiza IDs salvos de protocolos equipados, removendo inválidos, duplicados e excessos.
 */
export const hydrateEquippedProtocols = (
    saved: unknown,
    maxSlots: number = MAX_PROTOCOL_SLOTS
): GlobalSynergyId[] => {
    if (!Array.isArray(saved) || maxSlots <= 0) return [];
    const safeLimit = Math.min(PROTOCOL_SLOT_CAP, Math.max(1, Math.floor(maxSlots)));
    const result: GlobalSynergyId[] = [];
    for (const item of saved) {
        if (typeof item !== 'string' || !VALID_PROTOCOL_IDS.has(item)) continue;
        const id = item as GlobalSynergyId;
        if (!result.includes(id)) {
            result.push(id);
            if (result.length >= safeLimit) break;
        }
    }
    return result;
};

/**
 * Equipa ou desequipa um protocolo respeitando elegibilidade, limite de slots e trava em combate.
 */
export const toggleSynergyProtocolSlot = (
    equippedIds: ReadonlyArray<GlobalSynergyId>,
    protocolId: GlobalSynergyId,
    eligibleIds: ReadonlyArray<GlobalSynergyId>,
    maxSlots: number,
    isCombatLocked = false
): ToggleProtocolResult => {
    if (isCombatLocked) {
        return {
            nextEquipped: [...equippedIds],
            changed: false,
            error: 'Não é possível trocar protocolos durante um combate especial.',
        };
    }

    if (equippedIds.includes(protocolId)) {
        return {
            nextEquipped: equippedIds.filter(id => id !== protocolId),
            changed: true,
        };
    }

    if (!eligibleIds.includes(protocolId)) {
        return {
            nextEquipped: [...equippedIds],
            changed: false,
            error: 'Protocolo ainda não está elegível.',
        };
    }

    const safeLimit = Math.max(1, Math.floor(maxSlots));
    if (equippedIds.length >= safeLimit) {
        return {
            nextEquipped: [...equippedIds],
            changed: false,
            error: `Limite de ${safeLimit} slots atingido. Desequipe um protocolo antes.`,
        };
    }

    return {
        nextEquipped: [...equippedIds, protocolId],
        changed: true,
    };
};

/**
 * Resolve os protocolos efetivamente ativos com base nos elegíveis e nas escolhas do jogador.
 * Se nenhuma escolha válida estiver equipada, ativa automaticamente os primeiros elegíveis até maxSlots.
 */
export const resolveActiveProtocols = (
    eligibleProtocols: ReadonlyArray<GlobalSynergy>,
    equippedIds: ReadonlyArray<GlobalSynergyId> | null | undefined,
    maxSlots: number = BASE_PROTOCOL_SLOTS
): GlobalSynergy[] => {
    if (!Array.isArray(eligibleProtocols) || eligibleProtocols.length === 0) return [];
    const safeLimit = Math.max(1, Math.floor(maxSlots));
    const eligibleMap = new Map(eligibleProtocols.map(p => [p.id, p]));

    const chosen: GlobalSynergy[] = [];
    if (Array.isArray(equippedIds)) {
        for (const id of equippedIds) {
            const proto = eligibleMap.get(id);
            if (proto && !chosen.some(c => c.id === proto.id)) {
                chosen.push(proto);
                if (chosen.length >= safeLimit) break;
            }
        }
    }

    if (chosen.length > 0) return chosen;
    return eligibleProtocols.slice(0, safeLimit);
};

/**
 * Agrega os modificadores numéricos reais de todos os protocolos ativos e gera badges curtos para o HUD.
 */
export const aggregateProtocolEffects = (
    activeProtocols: ReadonlyArray<GlobalSynergy> | null | undefined
): AggregatedProtocolEffects => {
    const totals: ProtocolModifiers = { ...EMPTY_MODIFIERS };

    if (Array.isArray(activeProtocols)) {
        for (const proto of activeProtocols) {
            const m = proto?.modifiers;
            if (!m) continue;
            totals.dpsBonus += m.dpsBonus ?? 0;
            totals.expeditionTimeReduction += m.expeditionTimeReduction ?? 0;
            totals.scrapBonus += m.scrapBonus ?? 0;
            totals.goldBonus += m.goldBonus ?? 0;
            totals.industrySpeedBonus += m.industrySpeedBonus ?? 0;
            totals.critDamageBonus += m.critDamageBonus ?? 0;
            totals.bossDamageBonus += m.bossDamageBonus ?? 0;
            totals.miningYieldBonus += m.miningYieldBonus ?? 0;
            totals.riftRewardBonus += m.riftRewardBonus ?? 0;
            totals.fleetSpeedBonus += m.fleetSpeedBonus ?? 0;
        }
    }

    totals.expeditionTimeReduction = Math.min(EXPEDITION_REDUCTION_CAP, Math.max(0, totals.expeditionTimeReduction));

    const summaryBadges: string[] = [];
    if (totals.dpsBonus > 0) summaryBadges.push(`+${Math.round(totals.dpsBonus * 100)}% DPS`);
    if (totals.bossDamageBonus > 0) summaryBadges.push(`+${Math.round(totals.bossDamageBonus * 100)}% Chefe`);
    if (totals.expeditionTimeReduction > 0) summaryBadges.push(`-${Math.round(totals.expeditionTimeReduction * 100)}% Expedição`);
    if (totals.scrapBonus > 0) summaryBadges.push(`+${Math.round(totals.scrapBonus * 100)}% Sucata`);
    if (totals.goldBonus > 0) summaryBadges.push(`+${Math.round(totals.goldBonus * 100)}% Ouro`);
    if (totals.industrySpeedBonus > 0) summaryBadges.push(`+${Math.round(totals.industrySpeedBonus * 100)}% Indústria`);
    if (totals.critDamageBonus > 0) summaryBadges.push(`+${Math.round(totals.critDamageBonus * 100)}% Crítico`);
    if (totals.miningYieldBonus > 0) summaryBadges.push(`+${Math.round(totals.miningYieldBonus * 100)}% Mineração`);
    if (totals.riftRewardBonus > 0) summaryBadges.push(`+${Math.round(totals.riftRewardBonus * 100)}% Fendas`);
    if (totals.fleetSpeedBonus > 0) summaryBadges.push(`+${Math.round(totals.fleetSpeedBonus * 100)}% Frota`);

    return {
        ...totals,
        summaryBadges,
    };
};
