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
export const TOWER_BASE_HP = 200;
export const TOWER_HP_MULTIPLIER = 1.2;

const sanitizeLevel = (level: number, maxLevel?: number): number => {
    const safe = Number.isFinite(level) ? Math.floor(level) : 1;
    const clampedMin = Math.max(1, safe);
    return maxLevel !== undefined ? Math.min(maxLevel, clampedMin) : clampedMin;
};

/**
 * Mundo Normal: HP cresce linearmente (200 + (nível - 1) * 150).
 * Sem mecânica de ataque/defesa do chefe.
 */
export function computeNormalWorldBossStats(level: number): BossStatsSnapshot {
    const safeLevel = sanitizeLevel(level);
    const maxHp = NORMAL_WORLD_BASE_HP + (safeLevel - 1) * NORMAL_WORLD_HP_STEP;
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
 * Torre da Eternidade: HP mantém curva exponencial (200 * 1.2^(andar - 1)).
 * Sem mecânica de ataque/defesa do chefe.
 */
export function computeTowerBossStats(floor: number): BossStatsSnapshot {
    const safeFloor = sanitizeLevel(floor, 1000);
    const maxHp = Math.floor(TOWER_BASE_HP * Math.pow(TOWER_HP_MULTIPLIER, safeFloor - 1));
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
