import { describe, it, expect } from 'vitest';
import {
    POWER_SOULS_HARD_CAP,
    POWER_SOULS_SOFT_CAP_START,
    calculateCombatPower
} from '../../engine/powerCalculator';
import type { Hero, Pet } from '../../engine/types';

const makeHero = (overrides: Record<string, unknown> = {}): Partial<Hero> => ({
    id: 'h1',
    name: 'Herói',
    stats: {
        hp: 500,
        maxHp: 500,
        mp: 100,
        maxMp: 100,
        attack: 100,
        defense: 50,
        speed: 10,
        magic: 40
    },
    ...overrides
});

describe('calculateCombatPower', () => {
    it('calcula o poder equilibrado com heróis, pets de combate, relíquias e multiplicadores', () => {
        // Arrange
        const heroes = [makeHero()];
        const pets: Partial<Pet>[] = [
            { id: 'p1', assignment: 'combat', stats: { hp: 200, maxHp: 200, mp: 0, maxMp: 0, attack: 30, defense: 20, speed: 10, magic: 10 } },
            { id: 'p2', assignment: 'industry', stats: { hp: 9999, maxHp: 9999, mp: 0, maxMp: 0, attack: 9999, defense: 9999, speed: 10, magic: 9999 } }
        ];

        // Act
        const report = calculateCombatPower({
            heroes,
            pets,
            equippedRelics: ['relic_a', 'relic_b'],
            permanentAttackMult: 1.5,
            galaxyDamageMult: 0.2,
            monumentMultipliers: { attack: 1.1, maxHp: 1.0, defense: 1.0, speed: 1.0 }
        });

        // Assert
        expect(report.totalPower).toBeGreaterThan(report.baseHeroPower);
        expect(report.petsPower).toBe(Math.floor(30 * 1.3 + 10 * 1.2 + 20 * 1.0 + 200 / 8));
        expect(report.relicBonusMult).toBeCloseTo(1.16, 5);
        expect(report.pillars).toHaveLength(5);
        const totalShare = report.pillars.reduce((acc, p) => acc + p.share, 0);
        expect(totalShare).toBeGreaterThan(99);
        expect(totalShare).toBeLessThan(101);
    });

    it('valoriza taxa crítica, dano crítico e velocidade no pilar Crítico & Velocidade', () => {
        // Arrange
        const baselineHero = makeHero({ critChance: 0.05, critDamage: 1.5 } as Record<string, unknown>);
        const fastCritHero = makeHero({
            stats: { hp: 500, maxHp: 500, mp: 100, maxMp: 100, attack: 100, defense: 50, speed: 50, magic: 40 },
            critChance: 0.5,
            critDamage: 2.5
        } as Record<string, unknown>);

        // Act
        const baseReport = calculateCombatPower({ heroes: [baselineHero] });
        const critReport = calculateCombatPower({ heroes: [fastCritHero] });

        // Assert
        expect(critReport.totalPower).toBeGreaterThan(baseReport.totalPower);
        const baseCrit = baseReport.pillars.find(p => p.id === 'critSpeed')!.value;
        const fastCrit = critReport.pillars.find(p => p.id === 'critSpeed')!.value;
        expect(fastCrit).toBeGreaterThan(baseCrit);
    });

    it('retorna poder zero e shares zerados quando não há heróis ou pets', () => {
        // Arrange & Act
        const report = calculateCombatPower({ heroes: [], pets: [], equippedRelics: [] });

        // Assert
        expect(report.totalPower).toBe(0);
        expect(report.baseHeroPower).toBe(0);
        expect(report.petsPower).toBe(0);
        expect(report.pillars.every(p => p.share === 0)).toBe(true);
    });

    it('sanitiza valores NaN, Infinity e negativos sem quebrar o cálculo', () => {
        // Arrange
        const corruptedHero = makeHero({
            stats: {
                hp: -10,
                maxHp: Number.NaN,
                mp: 0,
                maxMp: 0,
                attack: Number.POSITIVE_INFINITY,
                defense: -50,
                speed: Number.NaN,
                magic: 20
            }
        });

        // Act
        const report = calculateCombatPower({
            heroes: [corruptedHero],
            permanentAttackMult: Number.NaN,
            galaxyDamageMult: -5
        });

        // Assert
        expect(Number.isFinite(report.totalPower)).toBe(true);
        expect(report.totalPower).toBeGreaterThanOrEqual(0);
        expect(report.globalMultiplier).toBe(1);
    });

    it('inclui bônus de Almas (+5%/alma) com soft-cap e sanitiza negativos/NaN', () => {
        // Arrange
        const hero = makeHero();

        // Act
        const base = calculateCombatPower({ heroes: [hero], souls: 0 });
        const with20Souls = calculateCombatPower({ heroes: [hero], souls: 20 });
        const extreme = calculateCombatPower({ heroes: [hero], souls: 10_000 });
        const invalid = calculateCombatPower({ heroes: [hero], souls: -10 });
        const nanSouls = calculateCombatPower({ heroes: [hero], souls: Number.NaN });

        // Assert
        expect(base.soulBonusMult).toBe(1);
        expect(with20Souls.soulBonusMult).toBeCloseTo(2.0, 5);
        expect(with20Souls.totalPower).toBeGreaterThan(base.totalPower);
        expect(extreme.soulBonusMult).toBeGreaterThan(POWER_SOULS_SOFT_CAP_START);
        expect(extreme.soulBonusMult).toBeLessThanOrEqual(POWER_SOULS_HARD_CAP);
        expect(invalid.soulBonusMult).toBe(1);
        expect(nanSouls.soulBonusMult).toBe(1);
    });
});
