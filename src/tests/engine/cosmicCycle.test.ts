import { describe, it, expect } from 'vitest';
import {
    MAX_FLEET_PERFECT_BONUS,
    MAX_GALAXY_QUALITY_BONUS,
    computeCosmicCycleSummary,
    refineSpaceOreToStarFragments
} from '../../engine/cosmicCycle';
import { assembleShip } from '../../engine/spaceFleet';
import type { GalaxySector } from '../../engine/types';

const makeSector = (id: string, isOwned: boolean, reward: GalaxySector['reward']): GalaxySector => ({
    id,
    name: `Setor ${id}`,
    description: '',
    x: 0,
    y: 0,
    level: 10,
    difficulty: 1000,
    reward,
    isOwned,
    type: 'planet'
});

describe('cosmicCycle', () => {
    describe('computeCosmicCycleSummary', () => {
        it('agrega setores conquistados, buffs globais, renda com asteroid_mining e sinergia da Forja', () => {
            // Arrange
            const galaxy: GalaxySector[] = [
                makeSector('g1', true, { type: 'global_damage', value: 0.1 }),
                makeSector('g2', true, { type: 'global_gold', value: 0.2 }),
                makeSector('g3', true, { type: 'global_xp', value: 0.15 }),
                makeSector('g4', true, { type: 'mining_speed', value: 0.2 }),
                makeSector('g5', true, { type: 'gold', value: 100 }),
                makeSector('g6', false, { type: 'global_damage', value: 0.5 })
            ];
            const ships = [
                assembleShip('s1', 'Scout 1', 'scout_chassis', 'chemical_thruster', 'plasma_cutter'),
                assembleShip('s2', 'Scout 2', 'scout_chassis', 'ion_engine', 'subatomic_drill')
            ];

            // Act
            const summary = computeCosmicCycleSummary({
                galaxy,
                megTechs: ['asteroid_mining'],
                ships,
                missions: [{
                    id: 'm1', shipId: 's1', sectorId: 'sector_alpha_belt', oreType: 'starlight_ore',
                    durationSeconds: 30, startedAt: 0, elapsedSeconds: 5, completed: false,
                    collectedOre: 0, hazardsAvoided: 0, claimed: false
                }]
            });

            // Assert
            expect(summary.sectorsOwned).toBe(5);
            expect(summary.totalSectors).toBe(6);
            expect(summary.completionPercent).toBe(83);
            expect(summary.fleetCount).toBe(2);
            expect(summary.activeMissionsCount).toBe(1);
            expect(summary.buffs.damageBonus).toBeCloseTo(0.1, 5);
            expect(summary.buffs.goldBonus).toBeCloseTo(0.2, 5);
            expect(summary.buffs.xpBonus).toBeCloseTo(0.15, 5);
            expect(summary.buffs.miningSpeedBonus).toBeCloseTo(0.26, 5); // 0.2 + 2*0.03
            expect(summary.income.gold).toBe(140); // 100 * 1.4 asteroid_mining
            expect(summary.starForgeSynergy.galaxyQualityBonus).toBe(5);
            expect(summary.starForgeSynergy.fleetPerfectBonus).toBeCloseTo(0.04, 5);
        });

        it('respeita tetos de qualidade da Galáxia e chance perfeita da Frota', () => {
            // Arrange
            const galaxy = Array.from({ length: 25 }, (_, i) =>
                makeSector(`g${i}`, true, { type: 'gold', value: 10 })
            );
            const ships = Array.from({ length: 8 }, (_, i) =>
                assembleShip(`s${i}`, `Ship ${i}`, 'scout_chassis', 'chemical_thruster', 'plasma_cutter')
            );

            // Act
            const summary = computeCosmicCycleSummary({ galaxy, ships });

            // Assert
            expect(summary.starForgeSynergy.galaxyQualityBonus).toBe(MAX_GALAXY_QUALITY_BONUS);
            expect(summary.starForgeSynergy.fleetPerfectBonus).toBe(MAX_FLEET_PERFECT_BONUS);
        });

        it('lida com galáxia vazia sem erros ou divisão por zero', () => {
            // Arrange & Act
            const summary = computeCosmicCycleSummary({ galaxy: [] });

            // Assert
            expect(summary.sectorsOwned).toBe(0);
            expect(summary.totalSectors).toBe(0);
            expect(summary.completionPercent).toBe(0);
            expect(summary.buffs).toEqual({ damageBonus: 0, goldBonus: 0, xpBonus: 0, miningSpeedBonus: 0 });
        });
    });

    describe('refineSpaceOreToStarFragments', () => {
        it('refina minério espacial em Fragmentos Estelares sem mutar o estoque original', () => {
            // Arrange
            const ores = { starlight_ore: 25, void_alloy: 2 };

            // Act
            const result = refineSpaceOreToStarFragments('starlight_ore', ores);

            // Assert
            expect(result).toEqual({
                ok: true,
                oreId: 'starlight_ore',
                oreSpent: 10,
                starFragmentsGained: 2,
                updatedOres: { starlight_ore: 15, void_alloy: 2 }
            });
            expect(ores.starlight_ore).toBe(25);
        });

        it('retorna insufficient_ore quando saldo é menor que o custo', () => {
            // Arrange & Act
            const result = refineSpaceOreToStarFragments('void_alloy', { void_alloy: 4 });

            // Assert
            expect(result).toEqual({ ok: false, reason: 'insufficient_ore' });
        });

        it('retorna invalid_ore para minério desconhecido', () => {
            // Arrange & Act
            const result = refineSpaceOreToStarFragments('pedra_qualquer', { pedra_qualquer: 999 });

            // Assert
            expect(result).toEqual({ ok: false, reason: 'invalid_ore' });
        });
    });
});
