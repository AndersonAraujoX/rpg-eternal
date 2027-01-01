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
        it('should apply cost reduction to ammo and fuel cell recipes with minimum cost of 1', () => {
            const nodes: MachineNode[] = [
                { id: '1', machineId: 'assembler_1', recipeId: 'craft_overcharged_ammo', count: 1 },
                { id: '3', machineId: 'steam_engine', recipeId: 'gen_steam', count: 2 }
            ];

            const inventory = {
                'iron_ingot': 100,
                'copper_wire': 200,
                'coal': 200
            };

            // 60 s = 2 ciclos de 5 ferro + 10 fios; com 10% a menos: floor(4,5) = 4 e 9
            const result10 = simulateIndustryTick(nodes, inventory, 60, 0.10);
            expect(result10.newInventory['iron_ingot']).toBe(100 - 2 * 4);
            expect(result10.newInventory['copper_wire']).toBe(200 - 2 * 9);

            // 99% cost reduction (should floor at 1)
            const result99 = simulateIndustryTick(nodes, inventory, 60, 0.99);
            expect(result99.newInventory['iron_ingot']).toBe(100 - 2);
            expect(result99.newInventory['copper_wire']).toBe(200 - 2);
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
