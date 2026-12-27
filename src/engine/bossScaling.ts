export type BossScalingMode = 'normal' | 'tower';

export interface BossStatsSnapshot {
    maxHp: number;
    hp: number;
    attack: number;
    defense: number;
    speed: number;
    mp: number;
    maxMp: number;
    magic: number;
}

export const NORMAL_WORLD_BASE_HP = 200;
export const TOWER_BASE_HP = 200;

/** Crescimento composto por nível, válido até o nível `until`. */
interface GrowthBand { until: number; rate: number }

const sanitizeLevel = (level: number, maxLevel?: number): number => {
    const safe = Number.isFinite(level) ? Math.floor(level) : 1;
    const clampedMin = Math.max(1, safe);
    return maxLevel !== undefined ? Math.min(maxLevel, clampedMin) : clampedMin;
};

/** Aplica as faixas em sequência, a partir do nível 1. */
function growByBands(baseHp: number, level: number, bands: GrowthBand[]): number {
    let hp = baseHp;
    let from = 1;
    for (const { until, rate } of bands) {
        const steps = Math.min(level, until) - from;
        if (steps <= 0) break;
        hp *= Math.pow(rate, steps);
        from = until;
    }
    return Math.min(Number.MAX_VALUE, Math.floor(hp));
}

/**
 * Faixas da campanha, calibradas pelo dano de uma equipe de 3 a 6 heróis sem Renascimento:
 * luta de ~8 s no chefe 1, ~30 s no 30 e ~1 min no 100. O salto entre 10 e 30 acompanha a
 * chegada dos primeiros recrutas. Depois do 300 volta ao ritmo suave de 5% a cada 10 níveis.
 */
const CAMPAIGN_GROWTH_BANDS: GrowthBand[] = [
    { until: 10, rate: 1.13 },
    { until: 30, rate: 1.18 },
    { until: 50, rate: 1.08 },
    { until: 100, rate: 1.03 },
    { until: 300, rate: 1.015 },
    { until: Infinity, rate: Math.pow(1.05, 1 / 10) },
];

/** Vida do chefe da campanha em um nível. */
export function computeCampaignBossHp(level: number): number {
    return growByBands(NORMAL_WORLD_BASE_HP, sanitizeLevel(level), CAMPAIGN_GROWTH_BANDS);
}

/** Mundo Normal: sem mecânica de ataque/defesa do chefe. */
export function computeNormalWorldBossStats(level: number): BossStatsSnapshot {
    const safeLevel = sanitizeLevel(level);
    const maxHp = computeCampaignBossHp(safeLevel);
    return {
        maxHp,
        hp: maxHp,
        attack: 0,
        defense: 0,
        speed: 8 + Math.floor(safeLevel / 10),
        mp: 0,
        maxMp: 0,
        magic: 0,
    };
}

/**
 * Crescimento por andar da Torre, por faixa. O dano da equipe sobe muito rápido no começo e
 * desacelera depois, então a curva é íngreme embaixo e suave no alto.
 */
const TOWER_GROWTH_BANDS: GrowthBand[] = [
    { until: 20, rate: 1.8 },
    { until: 50, rate: 1.4 },
    { until: 100, rate: 1.25 },
    { until: 1000, rate: 1.05 },
];

/** Vida do inimigo em um andar da Torre (teto no andar 1000). */
export function computeTowerEnemyHp(floor: number): number {
    return growByBands(TOWER_BASE_HP, sanitizeLevel(floor, 1000), TOWER_GROWTH_BANDS);
}

/**
 * Torre da Eternidade: cada andar é uma luta mais longa que a anterior (teto 1000).
 * Sem mecânica de ataque/defesa do chefe.
 */
export function computeTowerBossStats(floor: number): BossStatsSnapshot {
    const safeFloor = sanitizeLevel(floor, 1000);
    const maxHp = computeTowerEnemyHp(safeFloor);
    return {
        maxHp,
        hp: maxHp,
        attack: 0,
        defense: 0,
        speed: 8 + Math.floor(safeFloor / 10),
        mp: 0,
        maxMp: 0,
        magic: 0,
    };
}

export function computeBossStats(
    level: number,
    mode: BossScalingMode = 'normal'
): BossStatsSnapshot {
    return mode === 'tower' ? computeTowerBossStats(level) : computeNormalWorldBossStats(level);
}
