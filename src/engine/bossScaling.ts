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
export const ENEMY_HP_GROWTH_RATE = 0.05;
export const ENEMY_HP_LEVEL_INTERVAL = 10;

const sanitizeLevel = (level: number, maxLevel?: number): number => {
    const safe = Number.isFinite(level) ? Math.floor(level) : 1;
    const clampedMin = Math.max(1, safe);
    return maxLevel !== undefined ? Math.min(maxLevel, clampedMin) : clampedMin;
};

/**
 * Calcula a vida escalonada do inimigo: +5% composto a cada 10 níveis.
 * Ex.: níveis 1-9 -> 200, 10-19 -> 210, 20-29 -> 220, 30-39 -> 231.
 */
export function computeScaledEnemyHp(
    level: number,
    baseHp: number = NORMAL_WORLD_BASE_HP
): number {
    const safeLevel = sanitizeLevel(level);
    const safeBase = Number.isFinite(baseHp) && baseHp > 0 ? Math.floor(baseHp) : NORMAL_WORLD_BASE_HP;
    const tiers = Math.floor(safeLevel / ENEMY_HP_LEVEL_INTERVAL);
    return Math.floor(safeBase * Math.pow(1 + ENEMY_HP_GROWTH_RATE, tiers));
}

/**
 * Mundo Normal: HP cresce 5% a cada 10 níveis.
 * Sem mecânica de ataque/defesa do chefe.
 */
export function computeNormalWorldBossStats(level: number): BossStatsSnapshot {
    const safeLevel = sanitizeLevel(level);
    const maxHp = computeScaledEnemyHp(safeLevel, NORMAL_WORLD_BASE_HP);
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
 * Torre da Eternidade: HP cresce 5% a cada 10 andares (teto 1000).
 * Sem mecânica de ataque/defesa do chefe.
 */
export function computeTowerBossStats(floor: number): BossStatsSnapshot {
    const safeFloor = sanitizeLevel(floor, 1000);
    const maxHp = computeScaledEnemyHp(safeFloor, TOWER_BASE_HP);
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
