import { describe, it, expect } from 'vitest';
import {
    computeCampaignBossHp,
    computeNormalWorldBossStats,
    computeTowerBossStats,
    computeBossStats,
    NORMAL_WORLD_BASE_HP,
    TOWER_BASE_HP,
} from '../../engine/bossScaling';

describe('bossScaling (AAA Pattern)', () => {
    describe('Happy Path', () => {
        it('cada chefe da campanha tem mais vida que o anterior, sem saltos bruscos', () => {
            expect(computeCampaignBossHp(1)).toBe(NORMAL_WORLD_BASE_HP);
            for (let level = 2; level <= 1000; level++) {
                const ratio = computeCampaignBossHp(level) / computeCampaignBossHp(level - 1);
                expect(ratio).toBeGreaterThan(1);
                expect(ratio).toBeLessThan(1.2);
            }
        });

        it('acompanha o dano medido de uma equipe de 3 a 6 heróis', () => {
            // [nível, dano/s com 3 heróis, dano/s com 6 heróis], medidos com o motor de combate
            const measured = [[10, 36, 38], [30, 399, 753], [50, 1737, 2399], [100, 3464, 7996]];
            for (const [level, trio, six] of measured) {
                expect(computeCampaignBossHp(level) / six, `chefe ${level}`).toBeGreaterThan(10);
                expect(computeCampaignBossHp(level) / trio, `chefe ${level}`).toBeLessThan(120);
            }
        });

        it('depois do 300 cresce 5% a cada 10 níveis, para não travar saves avançados', () => {
            expect(computeCampaignBossHp(510) / computeCampaignBossHp(500)).toBeCloseTo(1.05, 4);
        });

        it('o chefe da campanha não ataca nem defende', () => {
            expect(computeNormalWorldBossStats(50)).toMatchObject({
                maxHp: computeCampaignBossHp(50), hp: computeCampaignBossHp(50), attack: 0, defense: 0
            });
        });

        it('should make every tower floor longer than the previous with zero attack/defense', () => {
            // Arrange & Act
            const f1 = computeTowerBossStats(1);
            const f10 = computeTowerBossStats(10);
            const f20 = computeTowerBossStats(20);

            // Assert
            expect(f1.maxHp).toBe(TOWER_BASE_HP);
            expect(f10.maxHp).toBe(Math.floor(200 * 1.8 ** 9));
            expect(f20.maxHp).toBe(Math.floor(200 * 1.8 ** 19));
            for (let floor = 2; floor <= 1000; floor++) {
                const hp = computeTowerBossStats(floor).maxHp;
                expect(hp).toBeGreaterThan(computeTowerBossStats(floor - 1).maxHp);
                expect(Number.isFinite(hp)).toBe(true);
            }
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

        it('arredonda níveis fracionários para baixo e limita a Torre ao andar 1000', () => {
            expect(computeCampaignBossHp(19.9)).toBe(computeCampaignBossHp(19));
            expect(computeTowerBossStats(5000)).toEqual(computeTowerBossStats(1000));
        });

        it('mantém a vida finita em níveis absurdos', () => {
            expect(Number.isFinite(computeCampaignBossHp(1e9))).toBe(true);
        });
    });
});
