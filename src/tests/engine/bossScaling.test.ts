import { describe, it, expect } from 'vitest';
import {
    computeScaledEnemyHp,
    computeTowerEnemyHp,
    computeNormalWorldBossStats,
    computeNormalWorldRewardMult,
    computeTowerBossStats,
    computeBossStats,
    NORMAL_WORLD_BASE_HP,
    NORMAL_WORLD_HP_STEP,
    NORMAL_WORLD_EARLY_CAP_LEVEL,
    NORMAL_WORLD_ERA_TIERS,
    TOWER_BASE_HP,
    TOWER_HP_MULTIPLIER,
    ENEMY_HP_GROWTH_RATE,
} from '../../engine/bossScaling';

describe('bossScaling (AAA Pattern)', () => {
    describe('Happy Path', () => {
        it('should increase normal world HP by +150 every level and apply +5% compounded boost every 10 levels', () => {
            // Arrange & Act & Assert
            expect(computeScaledEnemyHp(1)).toBe(200);
            expect(computeScaledEnemyHp(2)).toBe(350);
            expect(computeScaledEnemyHp(9)).toBe(1400);
            expect(computeScaledEnemyHp(10)).toBe(
                Math.floor((NORMAL_WORLD_BASE_HP + 9 * NORMAL_WORLD_HP_STEP) * (1 + ENEMY_HP_GROWTH_RATE))
            );
            expect(computeScaledEnemyHp(10)).toBe(1627);
            expect(computeScaledEnemyHp(20)).toBe(3362);

            // Após o Nv. 20, entra a curva composta por Era (sempre acima da linear antiga e abaixo da Torre)
            const oldLinear50 = Math.floor((NORMAL_WORLD_BASE_HP + 49 * NORMAL_WORLD_HP_STEP) * Math.pow(1 + ENEMY_HP_GROWTH_RATE, 5));
            const oldLinear100 = Math.floor((NORMAL_WORLD_BASE_HP + 99 * NORMAL_WORLD_HP_STEP) * Math.pow(1 + ENEMY_HP_GROWTH_RATE, 10));
            expect(NORMAL_WORLD_EARLY_CAP_LEVEL).toBe(20);
            expect(NORMAL_WORLD_ERA_TIERS.length).toBeGreaterThanOrEqual(4);
            expect(computeScaledEnemyHp(30)).toBeGreaterThan(computeScaledEnemyHp(20));
            expect(computeScaledEnemyHp(50)).toBeGreaterThan(oldLinear50);
            expect(computeScaledEnemyHp(100)).toBeGreaterThan(oldLinear100);
            expect(computeScaledEnemyHp(30)).toBeLessThan(computeTowerEnemyHp(30));
            expect(computeScaledEnemyHp(60)).toBeLessThan(computeTowerEnemyHp(60));
            expect(computeScaledEnemyHp(100)).toBeLessThan(computeTowerEnemyHp(100));
            expect(computeScaledEnemyHp(220)).toBeLessThan(computeTowerEnemyHp(220));
        });

        it('scales reward multiplier proportionally after level 20 and stays safe on edge cases', () => {
            expect(computeNormalWorldRewardMult(0)).toBe(1);
            expect(computeNormalWorldRewardMult(-10)).toBe(1);
            expect(computeNormalWorldRewardMult(Number.NaN)).toBe(1);
            expect(computeNormalWorldRewardMult(1)).toBe(1);
            expect(computeNormalWorldRewardMult(20)).toBe(1);

            const r30 = computeNormalWorldRewardMult(30);
            const r60 = computeNormalWorldRewardMult(60);
            const r150 = computeNormalWorldRewardMult(150);
            expect(r30).toBeGreaterThan(1);
            expect(r60).toBeGreaterThan(r30);
            expect(r150).toBeGreaterThan(r60);
            expect(Number.isFinite(r150)).toBe(true);
        });

        it('should keep normal world HP strictly monotonically increasing for levels 1..100', () => {
            // Arrange & Act & Assert
            for (let level = 1; level < 100; level++) {
                expect(computeScaledEnemyHp(level + 1)).toBeGreaterThan(computeScaledEnemyHp(level));
            }
        });

        it('should keep Tower HP on its own exponential curve (200 * 1.35^(floor - 1))', () => {
            expect(TOWER_HP_MULTIPLIER).toBe(1.35);
            // Arrange & Act
            const f1 = computeTowerBossStats(1);
            const f10 = computeTowerBossStats(10);
            const f20 = computeTowerBossStats(20);

            // Assert
            expect(f1.maxHp).toBe(TOWER_BASE_HP);
            expect(f10.maxHp).toBe(Math.floor(TOWER_BASE_HP * Math.pow(TOWER_HP_MULTIPLIER, 9)));
            expect(f20.maxHp).toBe(Math.floor(TOWER_BASE_HP * Math.pow(TOWER_HP_MULTIPLIER, 19)));
            expect(computeTowerEnemyHp(10)).toBe(f10.maxHp);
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
