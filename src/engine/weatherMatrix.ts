import { WEATHER_DATA, type WeatherType } from './weather';

export const WEATHER_ELEMENT_KEYS = ['fire', 'water', 'nature', 'light', 'dark'] as const;

export type WeatherElementKey = typeof WEATHER_ELEMENT_KEYS[number];

export type ElementalDamageMultipliers = Record<WeatherElementKey, number>;

export interface WeatherMatrixEffects {
    fishingRareBonus: number;
    gardenSpeedMult: number;
    forgeCostMult: number;
    backroomsDangerMult: number;
    elementalDamageMult: ElementalDamageMultipliers;
    breachChanceBonus: number;
    summaryLabel: string;
}

interface WeatherBridgeProfile {
    fishingRareBonus: number;
    gardenSpeedMult: number;
    forgeCostMult: number;
    backroomsDangerMult: number;
    breachChanceBonus: number;
    summaryLabel: string;
}

export const WEATHER_MULTIPLIER_MIN = 0.5;
export const WEATHER_MULTIPLIER_MAX = 2.0;
export const WEATHER_BONUS_MIN = 0.0;
export const WEATHER_BONUS_MAX = 1.0;

export const NEUTRAL_ELEMENTAL_MULTIPLIERS: Readonly<ElementalDamageMultipliers> = Object.freeze({
    fire: 1.0,
    water: 1.0,
    nature: 1.0,
    light: 1.0,
    dark: 1.0,
});

export const NEUTRAL_WEATHER_MATRIX: Readonly<WeatherMatrixEffects> = Object.freeze({
    fishingRareBonus: 0.0,
    gardenSpeedMult: 1.0,
    forgeCostMult: 1.0,
    backroomsDangerMult: 1.0,
    elementalDamageMult: NEUTRAL_ELEMENTAL_MULTIPLIERS,
    breachChanceBonus: 0.0,
    summaryLabel: 'Clima Neutro',
});

export const WEATHER_MATRIX_PROFILES: Readonly<Record<WeatherType, WeatherBridgeProfile>> = Object.freeze({
    Clear: {
        fishingRareBonus: 0.0,
        gardenSpeedMult: 1.0,
        forgeCostMult: 1.0,
        backroomsDangerMult: 1.0,
        breachChanceBonus: 0.0,
        summaryLabel: '☀️ Céus Limpos (Neutro)',
    },
    Rain: {
        fishingRareBonus: 0.35,
        gardenSpeedMult: 1.35,
        forgeCostMult: 1.08,
        backroomsDangerMult: 1.05,
        breachChanceBonus: 0.02,
        summaryLabel: '🌧️ Chuva: +35% Pesca • +35% Jardim • Água 1.5x',
    },
    Sandstorm: {
        fishingRareBonus: 0.05,
        gardenSpeedMult: 0.85,
        forgeCostMult: 0.92,
        backroomsDangerMult: 1.15,
        breachChanceBonus: 0.04,
        summaryLabel: '🌪️ Areia: -8% Forja • +15% Risco • Fogo 1.2x',
    },
    Eclipse: {
        fishingRareBonus: 0.2,
        gardenSpeedMult: 0.9,
        forgeCostMult: 0.95,
        backroomsDangerMult: 1.25,
        breachChanceBonus: 0.08,
        summaryLabel: '🌑 Eclipse: +8% Brecha • +25% Risco • Trevas 1.5x',
    },
    Aurora: {
        fishingRareBonus: 0.25,
        gardenSpeedMult: 1.25,
        forgeCostMult: 0.9,
        backroomsDangerMult: 0.9,
        breachChanceBonus: 0.06,
        summaryLabel: '🌌 Aurora: +25% Jardim • -10% Forja • Luz 1.5x',
    },
    Blizzard: {
        fishingRareBonus: 0.15,
        gardenSpeedMult: 0.8,
        forgeCostMult: 1.1,
        backroomsDangerMult: 1.1,
        breachChanceBonus: 0.03,
        summaryLabel: '❄️ Nevasca: +15% Pesca • Jardim 0.8x • Água 1.5x',
    },
    Heatwave: {
        fishingRareBonus: 0.05,
        gardenSpeedMult: 0.9,
        forgeCostMult: 0.85,
        backroomsDangerMult: 1.12,
        breachChanceBonus: 0.05,
        summaryLabel: '🔥 Calor: -15% Forja • Água 0.5x • Fogo 1.5x',
    },
});

export const sanitizeFiniteRange = (
    value: number | undefined | null,
    fallback: number,
    min: number,
    max: number
): number => {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        return fallback;
    }
    if (value < min) return min;
    if (value > max) return max;
    return value;
};

export const sanitizeMultiplier = (
    value: number | undefined | null,
    fallback = 1.0
): number => sanitizeFiniteRange(value, fallback, WEATHER_MULTIPLIER_MIN, WEATHER_MULTIPLIER_MAX);

export const sanitizeBonus = (
    value: number | undefined | null,
    fallback = 0.0
): number => sanitizeFiniteRange(value, fallback, WEATHER_BONUS_MIN, WEATHER_BONUS_MAX);

export const isKnownWeatherType = (weather: unknown): weather is WeatherType => {
    if (typeof weather !== 'string') return false;
    return Object.prototype.hasOwnProperty.call(WEATHER_MATRIX_PROFILES, weather)
        && Object.prototype.hasOwnProperty.call(WEATHER_DATA, weather);
};

const createNeutralWeatherMatrix = (): WeatherMatrixEffects => ({
    fishingRareBonus: NEUTRAL_WEATHER_MATRIX.fishingRareBonus,
    gardenSpeedMult: NEUTRAL_WEATHER_MATRIX.gardenSpeedMult,
    forgeCostMult: NEUTRAL_WEATHER_MATRIX.forgeCostMult,
    backroomsDangerMult: NEUTRAL_WEATHER_MATRIX.backroomsDangerMult,
    elementalDamageMult: { ...NEUTRAL_ELEMENTAL_MULTIPLIERS },
    breachChanceBonus: NEUTRAL_WEATHER_MATRIX.breachChanceBonus,
    summaryLabel: NEUTRAL_WEATHER_MATRIX.summaryLabel,
});

const resolveElementalMultipliers = (weather: WeatherType): ElementalDamageMultipliers => {
    const rawModifiers = WEATHER_DATA[weather]?.elementModifiers ?? {};
    return {
        fire: sanitizeMultiplier(rawModifiers.fire, 1.0),
        water: sanitizeMultiplier(rawModifiers.water, 1.0),
        nature: sanitizeMultiplier(rawModifiers.nature, 1.0),
        light: sanitizeMultiplier(rawModifiers.light, 1.0),
        dark: sanitizeMultiplier(rawModifiers.dark, 1.0),
    };
};

/**
 * Resolve os efeitos globais do clima (Soft Bridge) para Pesca, Jardim, Forja,
 * Backrooms, Brechas e Combate Elemental. Nunca lança erro e nunca trava modos:
 * valores desconhecidos, nulos ou indefinidos retornam fallback neutro seguro.
 */
export const resolveWeatherMatrix = (weather?: WeatherType | string | null): WeatherMatrixEffects => {
    if (!isKnownWeatherType(weather)) {
        return createNeutralWeatherMatrix();
    }

    const profile = WEATHER_MATRIX_PROFILES[weather];
    return {
        fishingRareBonus: sanitizeBonus(profile.fishingRareBonus, 0.0),
        gardenSpeedMult: sanitizeMultiplier(profile.gardenSpeedMult, 1.0),
        forgeCostMult: sanitizeMultiplier(profile.forgeCostMult, 1.0),
        backroomsDangerMult: sanitizeMultiplier(profile.backroomsDangerMult, 1.0),
        elementalDamageMult: resolveElementalMultipliers(weather),
        breachChanceBonus: sanitizeBonus(profile.breachChanceBonus, 0.0),
        summaryLabel: profile.summaryLabel,
    };
};
