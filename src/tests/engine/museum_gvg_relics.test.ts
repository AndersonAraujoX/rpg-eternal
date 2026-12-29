import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { simulateIndustryTick, type MachineNode } from '../../engine/industry';
import { useGame } from '../../hooks/useGame';

/** Vence o cerco por larga vantagem de poder, no tempo do jogo */
const conquer = (result: { current: ReturnType<typeof useGame> }, id: string) => {
    act(() => { result.current.setGold(10_000); });
    act(() => { result.current.startMobaWar(id); });
    for (let i = 0; i < 130 && result.current.mobaWarState?.battleActive; i++) act(() => { vi.advanceTimersByTime(1000); });
    expect(result.current.mobaWarState?.winner).toBe('allied');
};

describe('Museum GvG Relics Integration', () => {
    beforeEach(() => { vi.useFakeTimers(); });
    afterEach(() => { vi.useRealTimers(); });

    describe('Industry Cost Reduction (relic_gear)', () => {
        it('should apply cost reduction to catapult and plasma cannon recipes with minimum cost of 1', () => {
            const nodes: MachineNode[] = [
                { id: '1', machineId: 'assembler_1', recipeId: 'craft_catapult', count: 1 },
                { id: '2', machineId: 'assembler_1', recipeId: 'craft_plasma_cannon', count: 1 },
                { id: '3', machineId: 'steam_engine', recipeId: 'gen_steam', count: 2 }
            ];

            const inventory = {
                'iron_gear': 100,
                'coal': 200,
                'basic_circuit': 50,
                'copper_wire': 200,
                'siege_catapult': 0,
                'plasma_cannon': 0
            };

            // 10% cost reduction (1 copy of relic_gear)
            const result10 = simulateIndustryTick(nodes, inventory, 60, 0.10);
            
            // At 10% reduction, craft_catapult costs should be:
            // iron_gear: Math.max(1, Math.floor(50 * 0.9)) = 45
            // coal: Math.max(1, Math.floor(100 * 0.9)) = 90
            // Also generator consumes 12 coal ((1/10) * 2 * 60)
            expect(result10.newInventory['iron_gear']).toBe(100 - 45);
            expect(result10.newInventory['coal']).toBe(200 - 90 - 12);

            // 99% cost reduction (should floor at 1)
            const result99 = simulateIndustryTick(nodes, inventory, 60, 0.99);
            expect(result99.newInventory['iron_gear']).toBe(100 - 1);
            expect(result99.newInventory['coal']).toBe(200 - 1 - 12);
        });
    });

    describe('GvG Territory Conquest Drops', () => {
        it('should award Estandarte Destruído when Fortaleza de Ferro is captured', () => {
            const { result } = renderHook(() => useGame());

            act(() => {
                result.current.setTerritories([
                    {
                        id: 'fortaleza-ferro-test',
                        name: 'Fortaleza de Ferro de Teste',
                        description: 'Uma fortaleza maciça de ferro.',
                        owner: 'Neutral',
                        difficulty: 10,
                        level: 1,
                        upgradeCost: 100,
                        bonus: { type: 'gold', value: 0.1 },
                        coordinates: { x: 0, y: 0 }
                    }
                ]);
                result.current.setPartyPower(10000);
            });

            conquer(result, 'fortaleza-ferro-test');

            // Check if player owns relic_banner
            const relic = result.current.town.relics.find(r => r.id === 'relic_banner');
            expect(relic).toBeDefined();
            expect(relic?.count).toBeGreaterThan(0);
        });

        it('should award Engrenagem de Cerco when Acampamento Titã is captured', () => {
            const { result } = renderHook(() => useGame());

            act(() => {
                result.current.setTerritories([
                    {
                        id: 'acampamento-tita-test',
                        name: 'Acampamento Titã de Teste',
                        description: 'Um acampamento gigante.',
                        owner: 'Neutral',
                        difficulty: 10,
                        level: 1,
                        upgradeCost: 100,
                        bonus: { type: 'gold', value: 0.1 },
                        coordinates: { x: 0, y: 0 }
                    }
                ]);
                result.current.setPartyPower(10000);
            });

            conquer(result, 'acampamento-tita-test');

            // Check if player owns relic_gear
            const relic = result.current.town.relics.find(r => r.id === 'relic_gear');
            expect(relic).toBeDefined();
            expect(relic?.count).toBeGreaterThan(0);
        });
    });
});
