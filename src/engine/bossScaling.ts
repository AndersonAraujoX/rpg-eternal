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

export const NORMAL_WORLD_EARLY_CAP_LEVEL = 20;
export const NORMAL_WORLD_MAX_LEVEL = 1000;

export interface NormalWorldEraTier {
    /** Último nível incluído nesta era */
    maxLevel: number;
    /** Multiplicador composto por nível acima da era anterior */
    ratePerLevel: number;
    /** Nome amigável da faixa de era */
    label: string;
}

/**
 * Taxas compostas contínuas por Era após o Nv. 20 (sempre abaixo de 1.35x da Torre).
 * Calibradas no simulador end-to-end para manter TTK de farm (~1.7s a 10s) do Nv. 1 ao 220.
 */
export const NORMAL_WORLD_ERA_TIERS: readonly NormalWorldEraTier[] = [
    { maxLevel: 30, ratePerLevel: 1.28, label: 'Era da Vila I' },
    { maxLevel: 60, ratePerLevel: 1.15, label: 'Era da Vila II' },
    { maxLevel: 100, ratePerLevel: 1.10, label: 'Era Liminar & Indústria' },
    { maxLevel: NORMAL_WORLD_MAX_LEVEL, ratePerLevel: 1.06, label: 'Era Cósmica & Vazio' },
] as const;

export const TOWER_BASE_HP = 200;
export const TOWER_HP_MULTIPLIER = 1.35;

const sanitizeLevel = (level: number, maxLevel?: number): number => {
    const safe = Number.isFinite(level) ? Math.floor(level) : 1;
    const clampedMin = Math.max(1, safe);
    return maxLevel !== undefined ? Math.min(maxLevel, clampedMin) : clampedMin;
};

const computeEraMultiplier = (level: number): number => {
    const safeLevel = sanitizeLevel(level, NORMAL_WORLD_MAX_LEVEL);
    if (safeLevel <= NORMAL_WORLD_EARLY_CAP_LEVEL) {
        return 1;
    }

    let mult = 1;
    let prevCap = NORMAL_WORLD_EARLY_CAP_LEVEL;
    for (const tier of NORMAL_WORLD_ERA_TIERS) {
        if (safeLevel <= prevCap) break;
        const steps = Math.min(safeLevel, tier.maxLevel) - prevCap;
        if (steps > 0) {
            mult *= Math.pow(tier.ratePerLevel, steps);
        }
        prevCap = tier.maxLevel;
    }
    return mult;
};

/**
 * Calcula a vida escalonada do inimigo do Mundo Normal:
 * - Nv. 1..20: linear (+hpStep por nível) com +5% multiplicativo composto a cada 10 níveis
 *   (Ex.: Nv 1 -> 200, Nv 2 -> 350, Nv 9 -> 1400, Nv 10 -> 1627, Nv 20 -> 3362).
 * - Nv. 21+: parte exatamente do HP do Nv. 20 e aplica curva composta suave por Era,
 *   acompanhando o DPS multiplicativo sem alcançar a agressividade da Torre (1.35^n).
 */
export function computeScaledEnemyHp(
    level: number,
    baseHp: number = NORMAL_WORLD_BASE_HP,
    hpStep: number = NORMAL_WORLD_HP_STEP
): number {
    const safeLevel = sanitizeLevel(level, NORMAL_WORLD_MAX_LEVEL);
    const safeBase = Number.isFinite(baseHp) && baseHp > 0 ? Math.floor(baseHp) : NORMAL_WORLD_BASE_HP;
    const safeStep = Number.isFinite(hpStep) && hpStep >= 0 ? Math.floor(hpStep) : NORMAL_WORLD_HP_STEP;

    const earlyLevel = Math.min(safeLevel, NORMAL_WORLD_EARLY_CAP_LEVEL);
    const linearHp = safeBase + (earlyLevel - 1) * safeStep;
    const tiers = Math.floor(earlyLevel / ENEMY_HP_LEVEL_INTERVAL);
    const anchorHp = Math.floor(linearHp * Math.pow(1 + ENEMY_HP_GROWTH_RATE, tiers));

    if (safeLevel <= NORMAL_WORLD_EARLY_CAP_LEVEL) {
        return anchorHp;
    }

    return Math.floor(anchorHp * computeEraMultiplier(safeLevel));
}

/**
 * Multiplicador proporcional de recompensa (Ouro/XP) para o Mundo Normal após o Nv. 20.
 * Escala suavemente com o log10 do fator de Era para recompensar o maior HP sem inflacionar a economia.
 */
export function computeNormalWorldRewardMult(level: number): number {
    const safeLevel = sanitizeLevel(level, NORMAL_WORLD_MAX_LEVEL);
    if (safeLevel <= NORMAL_WORLD_EARLY_CAP_LEVEL) {
        return 1;
    }
    const eraFactor = computeEraMultiplier(safeLevel);
    if (!Number.isFinite(eraFactor) || eraFactor <= 1) {
        return 1;
    }
    return 1 + Math.log10(eraFactor) * 1.25;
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
