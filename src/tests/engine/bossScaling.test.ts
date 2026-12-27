import { describe, it, expect } from 'vitest';
import {
    computeScaledEnemyHp,
    computeNormalWorldBossStats,
    computeTowerBossStats,
    computeBossStats,
    NORMAL_WORLD_BASE_HP,
    TOWER_BASE_HP,
    ENEMY_HP_GROWTH_RATE,
} from '../../engine/bossScaling';

describe('bossScaling (AAA Pattern)', () => {
    describe('Happy Path', () => {
        it('should keep HP flat for levels 1-9 and grow 5% compounded every 10 levels', () => {
            // Arrange & Act & Assert
            expect(computeScaledEnemyHp(1)).toBe(200);
            expect(computeScaledEnemyHp(9)).toBe(200);
            expect(computeScaledEnemyHp(10)).toBe(210);
            expect(computeScaledEnemyHp(19)).toBe(210);
            expect(computeScaledEnemyHp(20)).toBe(220);
            expect(computeScaledEnemyHp(30)).toBe(231);
            expect(computeScaledEnemyHp(100)).toBe(
                Math.floor(NORMAL_WORLD_BASE_HP * Math.pow(1 + ENEMY_HP_GROWTH_RATE, 10))
            );
        });

        it('should scale normal world boss HP by 5% every 10 levels with zero attack/defense', () => {
            // Arrange & Act
            const l1 = computeNormalWorldBossStats(1);
            const l10 = computeNormalWorldBossStats(10);
            const l20 = computeNormalWorldBossStats(20);
            const l50 = computeNormalWorldBossStats(50);

            // Assert
            expect(l1.maxHp).toBe(NORMAL_WORLD_BASE_HP);
            expect(l10.maxHp).toBe(210);
            expect(l20.maxHp).toBe(220);
            expect(l50.maxHp).toBe(Math.floor(NORMAL_WORLD_BASE_HP * Math.pow(1.05, 5)));
            expect(l10.hp).toBe(l10.maxHp);
            for (const s of [l1, l10, l20, l50]) {
                expect(s.attack).toBe(0);
                expect(s.defense).toBe(0);
            }
        });

        it('should scale tower boss HP by 5% every 10 floors with zero attack/defense', () => {
            // Arrange & Act
            const f1 = computeTowerBossStats(1);
            const f10 = computeTowerBossStats(10);
            const f20 = computeTowerBossStats(20);

            // Assert
            expect(f1.maxHp).toBe(TOWER_BASE_HP);
            expect(f10.maxHp).toBe(210);
            expect(f20.maxHp).toBe(220);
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

        it('should floor fractional levels across tier boundaries and cap tower floor at 1000', () => {
            // Arrange & Act
            const justBefore = computeScaledEnemyHp(19.9);
            const justAfter = computeScaledEnemyHp(20.1);
            const capped = computeTowerBossStats(5000);

            // Assert
            expect(justBefore).toBe(210);
            expect(justAfter).toBe(220);
            expect(capped).toEqual(computeTowerBossStats(1000));
        });

        it('should fallback to default base HP when baseHp is zero, negative, or NaN', () => {
            // Arrange & Act & Assert
            expect(computeScaledEnemyHp(10, 0)).toBe(210);
            expect(computeScaledEnemyHp(10, -50)).toBe(210);
            expect(computeScaledEnemyHp(10, Number.NaN)).toBe(210);
        });
    });
});
