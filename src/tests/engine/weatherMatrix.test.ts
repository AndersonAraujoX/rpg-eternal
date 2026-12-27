import { describe, it, expect, vi, afterEach } from 'vitest';
import { WEATHER_DATA, type WeatherType } from '../../engine/weather';
import {
    resolveWeatherMatrix,
    isKnownWeatherType,
    sanitizeBonus,
    sanitizeMultiplier,
    WEATHER_ELEMENT_KEYS,
    WEATHER_MULTIPLIER_MIN,
    WEATHER_MULTIPLIER_MAX,
    WEATHER_BONUS_MIN,
    WEATHER_BONUS_MAX,
} from '../../engine/weatherMatrix';

const ALL_WEATHER_TYPES = Object.keys(WEATHER_DATA) as WeatherType[];

describe('weatherMatrix', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('resolveWeatherMatrix - happy path', () => {
        it('should return neutral baseline multipliers for Clear weather', () => {
            // Arrange
            const weather: WeatherType = 'Clear';

            // Act
            const result = resolveWeatherMatrix(weather);

            // Assert
            expect(result.fishingRareBonus).toBe(0.0);
            expect(result.gardenSpeedMult).toBe(1.0);
            expect(result.forgeCostMult).toBe(1.0);
            expect(result.backroomsDangerMult).toBe(1.0);
            expect(result.breachChanceBonus).toBe(0.0);
            expect(result.elementalDamageMult).toEqual({
                fire: 1.0,
                water: 1.0,
                nature: 1.0,
                light: 1.0,
                dark: 1.0,
            });
            expect(result.summaryLabel.length).toBeGreaterThan(0);
        });

        it('should boost fishing, garden and water damage during Rain', () => {
            // Arrange
            const weather: WeatherType = 'Rain';

            // Act
            const result = resolveWeatherMatrix(weather);

            // Assert
            expect(result.fishingRareBonus).toBeGreaterThan(0);
            expect(result.gardenSpeedMult).toBeGreaterThan(1.0);
            expect(result.elementalDamageMult.water).toBe(1.5);
            expect(result.elementalDamageMult.fire).toBe(0.7);
            expect(result.summaryLabel).toContain('Chuva');
        });

        it('should reduce forge cost and boost fire during Heatwave', () => {
            // Arrange
            const weather: WeatherType = 'Heatwave';

            // Act
            const result = resolveWeatherMatrix(weather);

            // Assert
            expect(result.forgeCostMult).toBeLessThan(1.0);
            expect(result.elementalDamageMult.fire).toBe(1.5);
            expect(result.elementalDamageMult.water).toBe(0.5);
            expect(result.summaryLabel).toContain('Calor');
        });

        it('should elevate backrooms danger, breach bonus and dark damage during Eclipse', () => {
            // Arrange
            const weather: WeatherType = 'Eclipse';

            // Act
            const result = resolveWeatherMatrix(weather);

            // Assert
            expect(result.backroomsDangerMult).toBeGreaterThan(1.0);
            expect(result.breachChanceBonus).toBeGreaterThan(0);
            expect(result.elementalDamageMult.dark).toBe(1.5);
            expect(result.elementalDamageMult.light).toBe(0.5);
        });

        it('should return finite, safe and bounded values for every known weather type', () => {
            // Arrange
            const weathers = [...ALL_WEATHER_TYPES];

            // Act & Assert
            for (const weather of weathers) {
                const matrix = resolveWeatherMatrix(weather);

                expect(Number.isFinite(matrix.fishingRareBonus)).toBe(true);
                expect(matrix.fishingRareBonus).toBeGreaterThanOrEqual(WEATHER_BONUS_MIN);
                expect(matrix.fishingRareBonus).toBeLessThanOrEqual(WEATHER_BONUS_MAX);

                expect(Number.isFinite(matrix.breachChanceBonus)).toBe(true);
                expect(matrix.breachChanceBonus).toBeGreaterThanOrEqual(WEATHER_BONUS_MIN);
                expect(matrix.breachChanceBonus).toBeLessThanOrEqual(WEATHER_BONUS_MAX);

                for (const mult of [
                    matrix.gardenSpeedMult,
                    matrix.forgeCostMult,
                    matrix.backroomsDangerMult,
                ]) {
                    expect(Number.isFinite(mult)).toBe(true);
                    expect(mult).toBeGreaterThanOrEqual(WEATHER_MULTIPLIER_MIN);
                    expect(mult).toBeLessThanOrEqual(WEATHER_MULTIPLIER_MAX);
                }

                for (const element of WEATHER_ELEMENT_KEYS) {
                    const elemMult = matrix.elementalDamageMult[element];
                    expect(Number.isFinite(elemMult)).toBe(true);
                    expect(elemMult).toBeGreaterThanOrEqual(WEATHER_MULTIPLIER_MIN);
                    expect(elemMult).toBeLessThanOrEqual(WEATHER_MULTIPLIER_MAX);
                }

                expect(typeof matrix.summaryLabel).toBe('string');
                expect(matrix.summaryLabel.trim().length).toBeGreaterThan(0);
            }
        });
    });

    describe('resolveWeatherMatrix - fallback and edge cases', () => {
        it.each([undefined, null, '', 'UnknownWeather', 'rain', 'CLEAR', '   ', '__proto__', 'toString'])(
            'should return neutral fallback for invalid weather input: %s',
            (invalidWeather) => {
                // Arrange
                const input = invalidWeather as string | null | undefined;

                // Act
                const result = resolveWeatherMatrix(input);

                // Assert
                expect(result.fishingRareBonus).toBe(0.0);
                expect(result.gardenSpeedMult).toBe(1.0);
                expect(result.forgeCostMult).toBe(1.0);
                expect(result.backroomsDangerMult).toBe(1.0);
                expect(result.breachChanceBonus).toBe(0.0);
                expect(result.elementalDamageMult).toEqual({
                    fire: 1.0,
                    water: 1.0,
                    nature: 1.0,
                    light: 1.0,
                    dark: 1.0,
                });
                expect(result.summaryLabel).toBe('Clima Neutro');
            }
        );

        it('should return a fresh object so external mutations cannot corrupt subsequent calls', () => {
            // Arrange
            const first = resolveWeatherMatrix('Rain');

            // Act
            first.gardenSpeedMult = 999;
            first.elementalDamageMult.water = -50;
            const second = resolveWeatherMatrix('Rain');

            // Assert
            expect(second.gardenSpeedMult).toBe(1.35);
            expect(second.elementalDamageMult.water).toBe(1.5);
        });

        it('should guard against corrupted WEATHER_DATA elemental modifiers without throwing', () => {
            // Arrange
            const originalModifiers = WEATHER_DATA.Rain.elementModifiers;
            vi.spyOn(WEATHER_DATA.Rain, 'elementModifiers', 'get').mockReturnValue({
                water: Number.NaN,
                fire: Number.POSITIVE_INFINITY,
                nature: -10,
                light: 99,
            });

            // Act
            const result = resolveWeatherMatrix('Rain');

            // Assert
            expect(result.elementalDamageMult.water).toBe(1.0);
            expect(result.elementalDamageMult.fire).toBe(1.0);
            expect(result.elementalDamageMult.nature).toBe(WEATHER_MULTIPLIER_MIN);
            expect(result.elementalDamageMult.light).toBe(WEATHER_MULTIPLIER_MAX);
            expect(result.elementalDamageMult.dark).toBe(1.0);
            expect(originalModifiers).toBeDefined();
        });
    });

    describe('numeric sanitization helpers', () => {
        it('should clamp multipliers strictly inside [0.5, 2.0] and replace invalid values with fallback', () => {
            // Arrange & Act & Assert
            expect(sanitizeMultiplier(0)).toBe(WEATHER_MULTIPLIER_MIN);
            expect(sanitizeMultiplier(-5)).toBe(WEATHER_MULTIPLIER_MIN);
            expect(sanitizeMultiplier(10)).toBe(WEATHER_MULTIPLIER_MAX);
            expect(sanitizeMultiplier(Number.NaN)).toBe(1.0);
            expect(sanitizeMultiplier(Number.POSITIVE_INFINITY)).toBe(1.0);
            expect(sanitizeMultiplier(Number.NEGATIVE_INFINITY)).toBe(1.0);
            expect(sanitizeMultiplier(undefined)).toBe(1.0);
            expect(sanitizeMultiplier(null)).toBe(1.0);
            expect(sanitizeMultiplier(1.25)).toBe(1.25);
        });

        it('should clamp bonuses strictly inside [0.0, 1.0] and replace invalid values with fallback', () => {
            // Arrange & Act & Assert
            expect(sanitizeBonus(-0.5)).toBe(WEATHER_BONUS_MIN);
            expect(sanitizeBonus(2.5)).toBe(WEATHER_BONUS_MAX);
            expect(sanitizeBonus(Number.NaN)).toBe(0.0);
            expect(sanitizeBonus(Number.POSITIVE_INFINITY)).toBe(0.0);
            expect(sanitizeBonus(undefined)).toBe(0.0);
            expect(sanitizeBonus(null)).toBe(0.0);
            expect(sanitizeBonus(0.35)).toBe(0.35);
        });

        it('should correctly validate known vs unknown weather keys', () => {
            // Arrange & Act & Assert
            expect(isKnownWeatherType('Aurora')).toBe(true);
            expect(isKnownWeatherType('Blizzard')).toBe(true);
            expect(isKnownWeatherType('Sandstorm')).toBe(true);
            expect(isKnownWeatherType('Meteor')).toBe(false);
            expect(isKnownWeatherType(null)).toBe(false);
            expect(isKnownWeatherType(123)).toBe(false);
        });
    });
});
