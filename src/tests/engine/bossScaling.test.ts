import { describe, it, expect } from 'vitest';
import {
    computeScaledEnemyHp,
    computeNormalWorldBossStats,
    computeTowerBossStats,
    computeBossStats,
    NORMAL_WORLD_BASE_HP,
    NORMAL_WORLD_HP_STEP,
    TOWER_BASE_HP,
    TOWER_HP_STEP,
    ENEMY_HP_GROWTH_RATE,
} from '../../engine/bossScaling';

describe('bossScaling (AAA Pattern)', () => {
    describe('Happy Path', () => {
        it('should increase HP by +150 every level and apply +5% compounded boost every 10 levels', () => {
            // Arrange & Act & Assert
            expect(computeScaledEnemyHp(1)).toBe(200);
            expect(computeScaledEnemyHp(2)).toBe(350);
            expect(computeScaledEnemyHp(9)).toBe(1400);
            expect(computeScaledEnemyHp(10)).toBe(
                Math.floor((NORMAL_WORLD_BASE_HP + 9 * NORMAL_WORLD_HP_STEP) * (1 + ENEMY_HP_GROWTH_RATE))
            );
            expect(computeScaledEnemyHp(10)).toBe(1627);
            expect(computeScaledEnemyHp(20)).toBe(
                Math.floor((NORMAL_WORLD_BASE_HP + 19 * NORMAL_WORLD_HP_STEP) * Math.pow(1 + ENEMY_HP_GROWTH_RATE, 2))
            );
            expect(computeScaledEnemyHp(20)).toBe(3362);
            expect(computeScaledEnemyHp(50)).toBe(
                Math.floor((NORMAL_WORLD_BASE_HP + 49 * NORMAL_WORLD_HP_STEP) * Math.pow(1 + ENEMY_HP_GROWTH_RATE, 5))
            );
            expect(computeScaledEnemyHp(100)).toBe(
                Math.floor((NORMAL_WORLD_BASE_HP + 99 * NORMAL_WORLD_HP_STEP) * Math.pow(1 + ENEMY_HP_GROWTH_RATE, 10))
            );
        });

        it('should be strictly monotonically increasing for consecutive levels 1..100', () => {
            // Arrange & Act & Assert
            for (let level = 1; level < 100; level++) {
                expect(computeScaledEnemyHp(level + 1)).toBeGreaterThan(computeScaledEnemyHp(level));
            }
        });

        it('should scale normal world and tower bosses with zero attack/defense', () => {
            // Arrange & Act
            const normal10 = computeNormalWorldBossStats(10);
            const tower10 = computeTowerBossStats(10);
            const tower1 = computeTowerBossStats(1);

            // Assert
            expect(tower1.maxHp).toBe(TOWER_BASE_HP);
            expect(normal10.maxHp).toBe(computeScaledEnemyHp(10, NORMAL_WORLD_BASE_HP, NORMAL_WORLD_HP_STEP));
            expect(tower10.maxHp).toBe(computeScaledEnemyHp(10, TOWER_BASE_HP, TOWER_HP_STEP));
            expect(normal10.hp).toBe(normal10.maxHp);
            for (const s of [normal10, tower10, tower1]) {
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
            const justBefore = computeScaledEnemyHp(9.9);
            const justAfter = computeScaledEnemyHp(10.1);
            const capped = computeTowerBossStats(5000);

            // Assert
            expect(justBefore).toBe(1400);
            expect(justAfter).toBe(1627);
            expect(capped).toEqual(computeTowerBossStats(1000));
        });

        it('should fallback safely when baseHp is invalid or hpStep is negative/NaN', () => {
            // Arrange & Act & Assert
            expect(computeScaledEnemyHp(10, 0)).toBe(1627);
            expect(computeScaledEnemyHp(10, -50)).toBe(1627);
            expect(computeScaledEnemyHp(10, Number.NaN)).toBe(1627);
            expect(computeScaledEnemyHp(10, 200, -10)).toBe(1627);
            expect(computeScaledEnemyHp(10, 200, Number.NaN)).toBe(1627);
        });
    });
});
