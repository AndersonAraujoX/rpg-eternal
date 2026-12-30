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
export const NORMAL_WORLD_HP_STEP = 150;
export const ENEMY_HP_GROWTH_RATE = 0.05;
export const ENEMY_HP_LEVEL_INTERVAL = 10;

export const TOWER_BASE_HP = 200;
export const TOWER_HP_MULTIPLIER = 1.35;

const sanitizeLevel = (level: number, maxLevel?: number): number => {
    const safe = Number.isFinite(level) ? Math.floor(level) : 1;
    const clampedMin = Math.max(1, safe);
    return maxLevel !== undefined ? Math.min(maxLevel, clampedMin) : clampedMin;
};

/**
 * Calcula a vida escalonada do inimigo do Mundo Normal:
 * sobe linearmente (+hpStep por nível) e ganha +5% multiplicativo composto a cada 10 níveis.
 * Ex.: Nv 1 -> 200, Nv 2 -> 350, Nv 9 -> 1400, Nv 10 -> 1627, Nv 20 -> 3362.
 */
export function computeScaledEnemyHp(
    level: number,
    baseHp: number = NORMAL_WORLD_BASE_HP,
    hpStep: number = NORMAL_WORLD_HP_STEP
): number {
    const safeLevel = sanitizeLevel(level);
    const safeBase = Number.isFinite(baseHp) && baseHp > 0 ? Math.floor(baseHp) : NORMAL_WORLD_BASE_HP;
    const safeStep = Number.isFinite(hpStep) && hpStep >= 0 ? Math.floor(hpStep) : NORMAL_WORLD_HP_STEP;
    const linearHp = safeBase + (safeLevel - 1) * safeStep;
    const tiers = Math.floor(safeLevel / ENEMY_HP_LEVEL_INTERVAL);
    return Math.floor(linearHp * Math.pow(1 + ENEMY_HP_GROWTH_RATE, tiers));
}

/**
 * Calcula a vida exponencial dos inimigos da Torre da Eternidade (200 * 1.35^(andar - 1)).
 */
export function computeTowerEnemyHp(floor: number): number {
    const safeFloor = sanitizeLevel(floor, 1000);
    return Math.floor(TOWER_BASE_HP * Math.pow(TOWER_HP_MULTIPLIER, safeFloor - 1));
}

/**
 * Mundo Normal: HP sobe +150 por nível com bônus composto de +5% a cada 10 níveis.
 * Sem mecânica de ataque/defesa do chefe.
 */
export function computeNormalWorldBossStats(level: number): BossStatsSnapshot {
    const safeLevel = sanitizeLevel(level);
    const maxHp = computeScaledEnemyHp(safeLevel, NORMAL_WORLD_BASE_HP, NORMAL_WORLD_HP_STEP);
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
 * Torre da Eternidade: HP mantém curva exponencial (200 * 1.35^(andar - 1), teto 1000).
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
