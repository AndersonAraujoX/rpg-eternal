import type { Achievement, GameStats } from './types';
import { EXTENDED_TITLES_CATALOG } from '../data/titlesCatalogExtended';

export type TitleRarity = NonNullable<Achievement['rarity']>;
export type TitleCategory = NonNullable<Achievement['category']>;

export interface TitleRankDefinition {
    id: string;
    minTitles: number;
    name: string;
    attackBonus: number;
    goldBonus: number;
    critChanceBonus: number;
    speedBonus: number;
}

export interface TitleRankInfo extends TitleRankDefinition {
    nextRank: TitleRankDefinition | null;
    titlesToNextRank: number;
}

export interface TitlePowerSummary {
    unlockedCount: number;
    totalCount: number;
    rank: TitleRankInfo;
    auraAttackMult: number;
    auraGoldMult: number;
    auraHpMult: number;
    auraCritDamageBonus: number;
    totalAttackMult: number;
    totalGoldMult: number;
    totalHpMult: number;
    totalCritChanceBonus: number;
    totalSpeedBonus: number;
    /** Pontuação consolidada de poder conferida pelos títulos */
    titlePowerRating: number;
}

export const TITLE_AURA_PER_UNLOCK = {
    attackPerTitle: 0.04,
    goldPerTitle: 0.03,
    hpPerTitle: 0.02,
    critDamagePerTitle: 0.01
} as const;

export const TITLE_RANKS: readonly TitleRankDefinition[] = [
    { id: 'nameless', minTitles: 0, name: 'Andarilho Sem Nome', attackBonus: 0, goldBonus: 0, critChanceBonus: 0, speedBonus: 0 },
    { id: 'recognized', minTitles: 3, name: 'Aventureiro Reconhecido', attackBonus: 0.10, goldBonus: 0.10, critChanceBonus: 0, speedBonus: 0 },
    { id: 'champion', minTitles: 6, name: 'Campeão do Reino', attackBonus: 0.25, goldBonus: 0.20, critChanceBonus: 0.03, speedBonus: 0 },
    { id: 'legend', minTitles: 10, name: 'Lenda Viva', attackBonus: 0.50, goldBonus: 0.35, critChanceBonus: 0.06, speedBonus: 0.10 },
    { id: 'sovereign', minTitles: 15, name: 'Soberano das Eras', attackBonus: 0.85, goldBonus: 0.55, critChanceBonus: 0.10, speedBonus: 0.20 },
    { id: 'deity', minTitles: 20, name: 'Divindade Titular', attackBonus: 1.50, goldBonus: 1.00, critChanceBonus: 0.15, speedBonus: 0.30 }
] as const;

export const TITLES_CATALOG: Achievement[] = [
    // ── Combate (7 IDs legados preservados: k1, g1, c1, b1, m1, f1, fi1) ──
    { id: 'k1', name: 'Caçador I', description: 'Derrote 100 Monstros', isUnlocked: false, condition: { type: 'kills', value: 100 }, rewardType: 'damage', rewardValue: 0.05, rewardText: '+5% de Ataque', rarity: 'common', category: 'combat' },
    { id: 'k2', name: 'Exterminador das Ruínas', description: 'Derrote 1.000 Monstros', isUnlocked: false, condition: { type: 'kills', value: 1000 }, rewardType: 'damage', rewardValue: 0.12, rewardText: '+12% de Ataque', rarity: 'rare', category: 'combat' },
    { id: 'k3', name: 'Ceifador de Hordas', description: 'Derrote 10.000 Monstros', isUnlocked: false, condition: { type: 'kills', value: 10000 }, rewardType: 'damage', rewardValue: 0.25, rewardText: '+25% de Ataque', rarity: 'epic', category: 'combat' },

    // ── Chefes ──
    { id: 'b1', name: 'Caçador de Chefes I', description: 'Derrote 10 Chefes', isUnlocked: false, condition: { type: 'bossKills', value: 10 }, rewardType: 'bossDamage', rewardValue: 0.10, rewardText: '+10% Dano contra Chefes', rarity: 'common', category: 'boss' },
    { id: 'b2', name: 'Regicida', description: 'Derrote 50 Chefes', isUnlocked: false, condition: { type: 'bossKills', value: 50 }, rewardType: 'bossDamage', rewardValue: 0.20, rewardText: '+20% Dano contra Chefes', rarity: 'rare', category: 'boss' },
    { id: 'b3', name: 'Algoz de Titãs', description: 'Derrote 200 Chefes', isUnlocked: false, condition: { type: 'bossKills', value: 200 }, rewardType: 'bossDamage', rewardValue: 0.35, rewardText: '+35% Dano contra Chefes', rarity: 'legendary', category: 'boss' },

    // ── Riqueza ──
    { id: 'g1', name: 'Midas I', description: 'Ganhe 1.000 de Ouro', isUnlocked: false, condition: { type: 'gold', value: 1000 }, rewardType: 'gold', rewardValue: 0.05, rewardText: '+5% de Ouro', rarity: 'common', category: 'wealth' },
    { id: 'g2', name: 'Barão da Vila', description: 'Ganhe 100.000 de Ouro', isUnlocked: false, condition: { type: 'gold', value: 100000 }, rewardType: 'gold', rewardValue: 0.15, rewardText: '+15% de Ouro', rarity: 'rare', category: 'wealth' },
    { id: 'g3', name: 'Magnata Eterno', description: 'Ganhe 1.000.000 de Ouro', isUnlocked: false, condition: { type: 'gold', value: 1000000 }, rewardType: 'gold', rewardValue: 0.30, rewardText: '+30% de Ouro', rarity: 'legendary', category: 'wealth' },

    // ── Cliques / Maestria ──
    { id: 'c1', name: 'Clicador I', description: 'Clique 500 Vezes', isUnlocked: false, condition: { type: 'clicks', value: 500 }, rewardType: 'damage', rewardValue: 0.05, rewardText: '+5% Dano de Clique', rarity: 'common', category: 'combat' },
    { id: 'c2', name: 'Punho Incansável', description: 'Clique 2.500 Vezes', isUnlocked: false, condition: { type: 'clicks', value: 2500 }, rewardType: 'speed', rewardValue: 0.05, rewardText: '+5% Velocidade de Ataque', rarity: 'rare', category: 'combat' },
    { id: 'c3', name: 'Tempestade de Golpes', description: 'Clique 10.000 Vezes', isUnlocked: false, condition: { type: 'clicks', value: 10000 }, rewardType: 'crit', rewardValue: 0.04, rewardText: '+4% Chance Crítica', rarity: 'epic', category: 'combat' },

    // ── Ofícios & Coleta ──
    { id: 'm1', name: 'Coração de Ferro', description: 'Minere 100 Recursos', isUnlocked: false, condition: { type: 'oreMined', value: 100 }, rewardType: 'mining', rewardValue: 0.10, rewardText: '+10% de Rendimento de Mineração', rarity: 'common', category: 'craft' },
    { id: 'm2', name: 'Senhor das Veias', description: 'Minere 1.000 Recursos', isUnlocked: false, condition: { type: 'oreMined', value: 1000 }, rewardType: 'mining', rewardValue: 0.20, rewardText: '+20% de Rendimento de Mineração', rarity: 'epic', category: 'craft' },
    { id: 'f1', name: 'Mestre Ferreiro', description: 'Forje 25 Itens', isUnlocked: false, condition: { type: 'itemsForged', value: 25 }, rewardType: 'crafting', rewardValue: 0.10, rewardText: '+10% de Sucesso na Forja', rarity: 'common', category: 'craft' },
    { id: 'f2', name: 'Artesão Lendário', description: 'Forje 150 Itens', isUnlocked: false, condition: { type: 'itemsForged', value: 150 }, rewardType: 'crafting', rewardValue: 0.20, rewardText: '+20% de Sucesso na Forja', rarity: 'epic', category: 'craft' },
    { id: 'fi1', name: 'Pescador', description: 'Pesque 50 Peixes', isUnlocked: false, condition: { type: 'fishCaught', value: 50 }, rewardType: 'fishing', rewardValue: 0.10, rewardText: '+10% de Sorte na Pesca', rarity: 'common', category: 'craft' },
    { id: 'fi2', name: 'Capitão das Profundezas', description: 'Pesque 500 Peixes', isUnlocked: false, condition: { type: 'fishCaught', value: 500 }, rewardType: 'fishing', rewardValue: 0.20, rewardText: '+20% de Sorte na Pesca', rarity: 'rare', category: 'craft' },

    // ── Ascensão ──
    { id: 'a1', name: 'Portador do Renascimento', description: 'Renasça ou ascenda 1 vez', isUnlocked: false, condition: { type: 'ascensions', value: 1 }, rewardType: 'damage', rewardValue: 0.20, rewardText: '+20% de Ataque', rarity: 'legendary', category: 'ascension' },
    { id: 'a2', name: 'Viajante do Vazio', description: 'Renasça ou ascenda 5 vezes', isUnlocked: false, condition: { type: 'ascensions', value: 5 }, rewardType: 'crit', rewardValue: 0.08, rewardText: '+8% Chance Crítica', rarity: 'mythic', category: 'ascension' },

    // ── Catálogo Expandido (+130 títulos = 150 no total) ──
    ...EXTENDED_TITLES_CATALOG
];

export const mergeSavedAchievements = (
    saved: unknown,
    catalog: ReadonlyArray<Achievement> = TITLES_CATALOG
): Achievement[] => {
    const unlockedIds = new Set<string>();
    if (Array.isArray(saved)) {
        for (const item of saved) {
            if (item && typeof item === 'object' && typeof (item as Achievement).id === 'string' && (item as Achievement).isUnlocked === true) {
                unlockedIds.add((item as Achievement).id);
            }
        }
    }
    return catalog.map(title => ({
        ...title,
        isUnlocked: unlockedIds.has(title.id)
    }));
};

export const getAchievementStatValue = (ach: Achievement, stats: GameStats): number => {
    switch (ach.condition.type) {
        case 'kills': return stats.totalKills ?? 0;
        case 'bossKills': return stats.bossKills ?? 0;
        case 'gold': return stats.totalGoldEarned ?? 0;
        case 'clicks': return stats.clicks ?? 0;
        case 'itemsForged': return stats.itemsForged ?? 0;
        case 'oreMined': return stats.oreMined ?? 0;
        case 'fishCaught': return stats.fishCaught ?? 0;
        case 'ascensions': return stats.ascensions ?? 0;
        case 'towerFloor': return stats.highestTowerFloor ?? 0;
        case 'megFloor': return stats.megFloor ?? 0;
        case 'megEntities': return stats.megEntities ?? 0;
        case 'megTechs': return stats.megTechs ?? 0;
        case 'laplaceHelps': return stats.laplaceHelps ?? 0;
        case 'industryMachines': return stats.industryMachines ?? 0;
        case 'industryItems': return stats.industryItems ?? 0;
        case 'galaxySectors': return stats.galaxySectors ?? 0;
        case 'starlight': return stats.starlightTotal ?? 0;
        case 'guildTerritories': return stats.guildTerritories ?? 0;
        case 'tavernPurchases': return stats.tavernPurchases ?? 0;
        case 'playTimeMinutes': return Math.floor((stats.playTime ?? 0) / 60);
        default: return 0;
    }
};

export const getTitleRank = (unlockedCount: number): TitleRankInfo => {
    const safeCount = Number.isFinite(unlockedCount) ? Math.max(0, Math.floor(unlockedCount)) : 0;
    let currentIndex = 0;

    for (let i = 0; i < TITLE_RANKS.length; i++) {
        if (safeCount >= TITLE_RANKS[i].minTitles) {
            currentIndex = i;
        }
    }

    const current = TITLE_RANKS[currentIndex];
    const nextRank = currentIndex < TITLE_RANKS.length - 1 ? TITLE_RANKS[currentIndex + 1] : null;
    const titlesToNextRank = nextRank ? Math.max(0, nextRank.minTitles - safeCount) : 0;

    return {
        ...current,
        nextRank,
        titlesToNextRank
    };
};

export const calculateTitlePowerSummary = (
    achievements?: ReadonlyArray<Achievement | null | undefined> | null
): TitlePowerSummary => {
    const seenIds = new Set<string>();
    const safeList: Achievement[] = [];

    if (Array.isArray(achievements)) {
        for (const item of achievements) {
            if (!item || typeof item.id !== 'string') continue;
            if (seenIds.has(item.id)) continue;
            seenIds.add(item.id);
            safeList.push(item);
        }
    }

    const totalCount = safeList.length;
    const unlockedCount = safeList.filter(a => a.isUnlocked === true).length;
    const rank = getTitleRank(unlockedCount);

    const auraAttackMult = 1 + unlockedCount * TITLE_AURA_PER_UNLOCK.attackPerTitle;
    const auraGoldMult = 1 + unlockedCount * TITLE_AURA_PER_UNLOCK.goldPerTitle;
    const auraHpMult = 1 + unlockedCount * TITLE_AURA_PER_UNLOCK.hpPerTitle;
    const auraCritDamageBonus = unlockedCount * TITLE_AURA_PER_UNLOCK.critDamagePerTitle;

    const totalAttackMult = auraAttackMult * (1 + rank.attackBonus);
    const totalGoldMult = auraGoldMult * (1 + rank.goldBonus);
    const totalHpMult = auraHpMult;
    const totalCritChanceBonus = rank.critChanceBonus;
    const totalSpeedBonus = rank.speedBonus;

    const titlePowerRating = Math.round(
        unlockedCount * 100 * totalAttackMult +
        (totalCritChanceBonus * 1000) +
        (totalSpeedBonus * 500)
    );

    return {
        unlockedCount,
        totalCount,
        rank,
        auraAttackMult,
        auraGoldMult,
        auraHpMult,
        auraCritDamageBonus,
        totalAttackMult,
        totalGoldMult,
        totalHpMult,
        totalCritChanceBonus,
        totalSpeedBonus,
        titlePowerRating
    };
};
