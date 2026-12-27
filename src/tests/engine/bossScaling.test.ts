import { describe, it, expect } from 'vitest';
import {
    computeNormalWorldBossStats,
    computeTowerBossStats,
    computeBossStats,
    NORMAL_WORLD_BASE_HP,
    NORMAL_WORLD_HP_STEP,
} from '../../engine/bossScaling';

describe('bossScaling (AAA Pattern)', () => {
    describe('Happy Path', () => {
        it('should scale normal world boss HP linearly with constant step and zero attack/defense', () => {
            // Arrange & Act
            const l1 = computeNormalWorldBossStats(1);
            const l2 = computeNormalWorldBossStats(2);
            const l10 = computeNormalWorldBossStats(10);
            const l50 = computeNormalWorldBossStats(50);

            // Assert
            expect(l1.maxHp).toBe(NORMAL_WORLD_BASE_HP);
            expect(l2.maxHp - l1.maxHp).toBe(NORMAL_WORLD_HP_STEP);
            expect(l10.maxHp).toBe(NORMAL_WORLD_BASE_HP + 9 * NORMAL_WORLD_HP_STEP);
            expect(l50.maxHp).toBe(NORMAL_WORLD_BASE_HP + 49 * NORMAL_WORLD_HP_STEP);
            expect(l10.hp).toBe(l10.maxHp);
            for (const s of [l1, l2, l10, l50]) {
                expect(s.attack).toBe(0);
                expect(s.defense).toBe(0);
            }
        });

        it('should keep tower boss HP exponential with zero attack/defense', () => {
            // Arrange & Act
            const f1 = computeTowerBossStats(1);
            const f10 = computeTowerBossStats(10);
            const f20 = computeTowerBossStats(20);

            // Assert
            expect(f1.maxHp).toBe(200);
            expect(f10.maxHp).toBe(Math.floor(200 * Math.pow(1.2, 9)));
            expect(f20.maxHp).toBe(Math.floor(200 * Math.pow(1.2, 19)));
            expect(f20.maxHp).toBeGreaterThan(computeNormalWorldBossStats(20).maxHp);
            for (const s of [f1, f10, f20]) {
                expect(s.attack).toBe(0);
                expect(s.defense).toBe(0);
            }
        });

        it('should route computeBossStats to normal by default and tower when requested', () => {
            // Arrange & Act
            const defaultStats = computeBossStats(10);
            const towerStats = computeBossStats(10, 'tower');

            // Assert
            expect(defaultStats).toEqual(computeNormalWorldBossStats(10));
            expect(towerStats).toEqual(computeTowerBossStats(10));
        });
    });

    describe('Edge Cases', () => {
        it('should fallback safely to level 1 for 0, negative, and NaN levels', () => {
            // Arrange & Act
            const zero = computeNormalWorldBossStats(0);
            const neg = computeNormalWorldBossStats(-10);
            const nan = computeNormalWorldBossStats(Number.NaN);
            const towerNeg = computeTowerBossStats(-5);

            // Assert
            for (const s of [zero, neg, nan, towerNeg]) {
                expect(s.maxHp).toBe(200);
                expect(s.hp).toBe(200);
                expect(s.attack).toBe(0);
                expect(s.defense).toBe(0);
                expect(s.speed).toBe(8);
            }
        });

        it('should floor fractional levels and cap tower floor at 1000', () => {
            // Arrange & Act
            const frac = computeNormalWorldBossStats(3.9);
            const capped = computeTowerBossStats(5000);

            // Assert
            expect(frac).toEqual(computeNormalWorldBossStats(3));
            expect(capped).toEqual(computeTowerBossStats(1000));
        });
    });
});
