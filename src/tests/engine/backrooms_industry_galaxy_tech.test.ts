import { getMegFactorySpeed } from '../../engine/industryMachines';
import { describe, it, expect } from 'vitest';
import { calculateBackroomsTechnology } from '../../engine/backroomsTechnology';
import { BACKROOMS_RESEARCHES } from '../../engine/backrooms';
import { RECIPES, MACHINES, simulateIndustryTick, INDUSTRY_ITEMS } from '../../engine/industry';
import { INITIAL_GALAXY, calculateGalaxyIncome } from '../../engine/galaxy';

describe('🔬 Backrooms Tech Integration with Industry and Galaxy', () => {
    describe('1. Backrooms Technology & Cross Unlocks', () => {
        it('should return crossUnlocks correctly when unlocked via tech ID or floor level', () => {
            // Level 1 without tech
            const baseRes = calculateBackroomsTechnology(1, true, []);
            expect(baseRes.crossUnlocks.efficiencyModule3).toBe(false);
            expect(baseRes.crossUnlocks.antimatterReactor).toBe(false);
            expect(baseRes.crossUnlocks.warpDrive).toBe(false);

            // Tech ID unlocked
            const techRes = calculateBackroomsTechnology(1, true, ['superconductors_liminal', 'quantum_automation', 'space_warp']);
            expect(techRes.crossUnlocks.efficiencyModule3).toBe(true);
            expect(techRes.crossUnlocks.quantumAutomation).toBe(true);
            expect(techRes.crossUnlocks.warpDrive).toBe(true);

            // High floor unlocked
            const highFloorRes = calculateBackroomsTechnology(95, true, []);
            expect(highFloorRes.crossUnlocks.efficiencyModule3).toBe(true);
            expect(highFloorRes.crossUnlocks.liminalBeacons).toBe(true);
            expect(highFloorRes.crossUnlocks.quantumAutomation).toBe(true);
            expect(highFloorRes.crossUnlocks.dimensionalScience).toBe(true);
            expect(highFloorRes.crossUnlocks.cosmicRadar).toBe(true);
            expect(highFloorRes.crossUnlocks.antimatterReactor).toBe(true);
            expect(highFloorRes.crossUnlocks.hyperdenseHull).toBe(true);
            expect(highFloorRes.crossUnlocks.warpDrive).toBe(true);
            expect(highFloorRes.crossUnlocks.stellarVoidPortal).toBe(true);
        });

        it('should have all defined cross researches present in BACKROOMS_RESEARCHES', () => {
            const expectedIds = [
                'superconductors_liminal',
                'liminal_beacons',
                'quantum_automation',
                'dimensional_science_pack',
                'cosmic_radar',
                'antimatter_reactor',
                'hyperdense_alloy_hull',
                'space_warp',
                'stellar_void_portal'
            ];

            expectedIds.forEach(id => {
                const found = BACKROOMS_RESEARCHES.find(t => t.id === id);
                expect(found).toBeDefined();
                expect(found?.name).toBeDefined();
            });
        });
    });

    describe('2. Factorio Industry Recipes & Simulation', () => {
        it('a pesquisa dimensional acelera a fábrica, sem item próprio', () => {
            expect(getMegFactorySpeed(['dimensional_science_pack'])).toBeCloseTo(1.1);
            expect(INDUSTRY_ITEMS.some(i => i.id === 'science_dimensional')).toBe(false);
        });
    });

    describe('3. Galaxy Exploration & Deep Space Sectors', () => {
        it('should have transdimensional deep space sectors registered in INITIAL_GALAXY', () => {
            const g16 = INITIAL_GALAXY.find(s => s.id === 'g16');
            const g17 = INITIAL_GALAXY.find(s => s.id === 'g17');
            const g18 = INITIAL_GALAXY.find(s => s.id === 'g18');

            expect(g16).toBeDefined();
            expect(g16?.name).toContain('Nexus Transdimensional');
            expect(g17).toBeDefined();
            expect(g18).toBeDefined();
        });

        it('should calculate galaxy rewards correctly including starlight and damage', () => {
            const mockOwned = INITIAL_GALAXY.map(s => ({ ...s, isOwned: true }));
            const rewards = calculateGalaxyIncome(mockOwned);

            expect(rewards.starlight).toBeGreaterThan(0);
            expect(rewards.gold).toBe(0);
            expect(rewards.starFragments).toBeGreaterThan(0);
        });
    });
});
