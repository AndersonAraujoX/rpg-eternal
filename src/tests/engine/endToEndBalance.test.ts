import { describe, it, expect, vi } from 'vitest';
import {
    DEFAULT_END_TO_END_CHECKPOINTS,
    computeBossForMode,
    simulateEndToEndProgression,
    type EndToEndCheckpoint
} from '../../engine/balanceCurves';
import { calculateGlobalModifiers } from '../../engine/modifiersManager';
import { resolvePermanentBonuses } from '../../engine/permanentBonuses';
import { computeNormalWorldBossStats, computeTowerBossStats } from '../../engine/bossScaling';

describe('simulateEndToEndProgression', () => {
    it('executa a simulação ponta a ponta nos modos normal e tower sem NaN/Infinity', () => {
        // Arrange & Act
        const normalReport = simulateEndToEndProgression(DEFAULT_END_TO_END_CHECKPOINTS, 'normal');
        const towerReport = simulateEndToEndProgression(DEFAULT_END_TO_END_CHECKPOINTS, 'tower');

        // Assert
        expect(normalReport.mode).toBe('normal');
        expect(towerReport.mode).toBe('tower');
        expect(normalReport.hasNaNOrInfinity).toBe(false);
        expect(towerReport.hasNaNOrInfinity).toBe(false);
        expect(normalReport.results).toHaveLength(DEFAULT_END_TO_END_CHECKPOINTS.length);
        expect(towerReport.results).toHaveLength(DEFAULT_END_TO_END_CHECKPOINTS.length);

        for (const r of [...normalReport.results, ...towerReport.results]) {
            expect(r.totalMultiplier).toBeCloseTo(
                r.permanentAttackMult * r.legacyDamageMult * r.globalModifierMult,
                5
            );
            expect(Number.isFinite(r.timeToKillSeconds)).toBe(true);
        }
    });

    it('computeBossForMode delega corretamente para normal e tower', () => {
        // Arrange & Act
        const normalBoss = computeBossForMode(10, 'normal');
        const towerBoss = computeBossForMode(10, 'tower');

        // Assert
        expect(normalBoss.hp).toBe(computeNormalWorldBossStats(10).maxHp);
        expect(towerBoss.hp).toBe(computeTowerBossStats(10).maxHp);
        expect(towerBoss.hp).toBeGreaterThan(normalBoss.hp);
    });

    it('suporta injeção de dependência (DI/mocks) e calcula TTK exato', () => {
        // Arrange
        const neutralMods = calculateGlobalModifiers({ heroes: [], activeSynergies: [], buildings: [], items: [] });
        const neutralPerm = resolvePermanentBonuses({});
        const permanentResolver = vi.fn(() => ({ ...neutralPerm, attack: 2 }));
        const damageMultCalculator = vi.fn(() => 3);
        const modifierCalculator = vi.fn(() => neutralMods);
        const bossCalculator = vi.fn(() => ({ floor: 5, hp: 6000, attack: 0, defense: 0, speed: 8 }));

        const cp: EndToEndCheckpoint = {
            floor: 5,
            phase: 'early',
            label: 'Teste DI',
            partySize: 1,
            heroLevel: 5,
            expectedBaseDps: 100,
            expectedPartyHp: 500,
            critChance: 0,
            vitality: 1,
            rawHeroDps: 100,
            souls: 10,
            modifiersState: { heroes: [], activeSynergies: [], buildings: [], items: [] }
        };

        // Act
        const report = simulateEndToEndProgression([cp], 'tower', {
            permanentResolver,
            damageMultCalculator,
            modifierCalculator,
            bossCalculator
        });

        // Assert
        expect(permanentResolver).toHaveBeenCalledTimes(1);
        expect(damageMultCalculator).toHaveBeenCalledTimes(1);
        expect(modifierCalculator).toHaveBeenCalledTimes(1);
        expect(bossCalculator).toHaveBeenCalledWith(5, 'tower');
        expect(report.results[0].totalMultiplier).toBeCloseTo(6, 5);
        expect(report.results[0].effectiveDps).toBeCloseTo(600, 5);
        expect(report.results[0].timeToKillSeconds).toBeCloseTo(10, 5);
        expect(report.results[0].isHealthy).toBe(true);
    });

    it('detecta parede impossível (DPS zero), explosão de one-shot e lista vazia', () => {
        // Arrange
        const baseCp = DEFAULT_END_TO_END_CHECKPOINTS[0];
        const zeroDpsCp: EndToEndCheckpoint = { ...baseCp, rawHeroDps: 0 };
        const nuclearDpsCp: EndToEndCheckpoint = { ...baseCp, rawHeroDps: 1_000_000_000 };

        // Act
        const emptyReport = simulateEndToEndProgression([], 'normal');
        const edgeReport = simulateEndToEndProgression([zeroDpsCp, nuclearDpsCp], 'tower');

        // Assert
        expect(emptyReport.isHealthyAll).toBe(false);
        expect(emptyReport.results).toHaveLength(0);
        expect(edgeReport.results[0].isWall).toBe(true);
        expect(edgeReport.results[1].isOneShotExplosion).toBe(true);
        expect(edgeReport.hasImpossibleWall).toBe(true);
        expect(edgeReport.hasDpsExplosion).toBe(true);
        expect(edgeReport.isHealthyAll).toBe(false);
    });

    it('mantém o Mundo Normal saudável (sem 1-shot e sem parede) em todos os 7 marcos', () => {
        // Arrange & Act
        const normalReport = simulateEndToEndProgression(DEFAULT_END_TO_END_CHECKPOINTS, 'normal');

        // Assert
        expect(normalReport.hasNaNOrInfinity).toBe(false);
        expect(normalReport.hasDpsExplosion).toBe(false);
        expect(normalReport.hasImpossibleWall).toBe(false);
        expect(normalReport.isHealthyAll).toBe(true);
    });
});
