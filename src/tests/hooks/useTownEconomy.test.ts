import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
    useTownEconomy,
    SURPLUS_ORE_BUFFER,
    type TownEconomyContext,
    type TownEconomyOptions
} from '../../hooks/useTownEconomy';
import { SEDATIVE_ITEM_ID } from '../../engine/containmentBreach';
import type { ActivePotion, Building, GameStats, Item, Resources } from '../../engine/types';

const makeResources = (overrides: Partial<Resources> = {}): Resources => ({
    wood: 0,
    stone: 0,
    iron: 0,
    copper: 0,
    mithril: 0,
    adamantite: 0,
    herbs: 0,
    fish: 0,
    food: 0,
    gems: 0,
    ...overrides
} as Resources);

const makeBuilding = (overrides: Partial<Building> = {}): Building => ({
    id: 'farm',
    name: 'Fazenda',
    description: 'Produz alimento',
    level: 1,
    maxLevel: 10,
    cost: 1000,
    costScaling: 1.5,
    bonus: '+10% comida',
    effectValue: 0.1,
    currency: 'gold',
    emoji: '🌾',
    ...overrides
});

const applyUpdater = <T,>(mockFn: ReturnType<typeof vi.fn>, initial: T, callIndex = 0): T => {
    const arg = mockFn.mock.calls[callIndex][0];
    return typeof arg === 'function' ? (arg as (prev: T) => T)(initial) : arg;
};

const makeContext = (overrides: Partial<TownEconomyContext> = {}) => {
    const setGold = vi.fn();
    const setBuildings = vi.fn();
    const setResources = vi.fn();
    const setActivePotions = vi.fn();
    const setGameStats = vi.fn();
    const setItems = vi.fn();
    const addLog = vi.fn();
    const addFishSpecies = vi.fn();
    const addIndustryItem = vi.fn();
    const trackProgress = vi.fn();

    const ctx: TownEconomyContext = {
        gold: 5000,
        buildings: [makeBuilding()],
        resources: makeResources({ herbs: 50, fish: 10, mithril: 5, copper: 200, iron: 150 }),
        marketTrend: { type: 'neutral', multiplier: 1.0 },
        equippedRelics: [],
        achievements: [],
        activeEventType: null,
        autoSellSurplusEnabled: false,
        addFishSpecies,
        addIndustryItem,
        trackProgress,
        setGold,
        setBuildings,
        setResources,
        setActivePotions,
        setGameStats,
        setItems,
        addLog,
        ...overrides
    };

    return {
        ctx,
        setGold,
        setBuildings,
        setResources,
        setActivePotions,
        setGameStats,
        setItems,
        addLog,
        addFishSpecies,
        addIndustryItem,
        trackProgress
    };
};

describe('useTownEconomy', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('upgradeBuilding', () => {
        it('deve evoluir o prédio no caminho feliz e aplicar escala de custo', () => {
            // Arrange
            const building = makeBuilding({ id: 'mine', level: 2, cost: 1000, costScaling: 1.5 });
            const { ctx, setGold, setBuildings } = makeContext({ gold: 2000, buildings: [building] });
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let upgraded = false;
            act(() => {
                upgraded = result.current.upgradeBuilding('mine');
            });

            // Assert
            expect(upgraded).toBe(true);
            expect(applyUpdater(setGold, 2000)).toBe(1000);
            const nextBuildings = applyUpdater<Building[]>(setBuildings, [building]);
            expect(nextBuildings[0].level).toBe(3);
            expect(nextBuildings[0].cost).toBe(1500);
        });

        it('deve aplicar desconto de 40% durante Crash de mercado', () => {
            // Arrange
            const building = makeBuilding({ id: 'smith', cost: 1000 });
            const { ctx, setGold, setBuildings } = makeContext({
                gold: 600,
                buildings: [building],
                marketTrend: { type: 'crash', multiplier: 0.5 }
            });
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let upgraded = false;
            act(() => {
                upgraded = result.current.upgradeBuilding('smith');
            });

            // Assert
            expect(upgraded).toBe(true);
            expect(applyUpdater(setGold, 600)).toBe(0);
            expect(setBuildings).toHaveBeenCalledTimes(1);
        });

        it('não deve cobrar nem evoluir quando ouro for insuficiente', () => {
            // Arrange
            const building = makeBuilding({ id: 'farm', cost: 1000 });
            const { ctx, setGold, setBuildings } = makeContext({
                gold: 999,
                buildings: [building],
                marketTrend: { type: 'neutral', multiplier: 1 }
            });
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let upgraded = true;
            act(() => {
                upgraded = result.current.upgradeBuilding('farm');
            });

            // Assert
            expect(upgraded).toBe(false);
            expect(setGold).not.toHaveBeenCalled();
            expect(setBuildings).not.toHaveBeenCalled();
        });

        it('deve manter compatibilidade com Bear Market (custo integral conforme marketDynamics)', () => {
            // Arrange
            const building = makeBuilding({ id: 'farm', cost: 1000 });
            const { ctx, setGold } = makeContext({
                gold: 900,
                buildings: [building],
                marketTrend: { type: 'bear', multiplier: 0.75 }
            });
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let upgraded = true;
            act(() => {
                upgraded = result.current.upgradeBuilding('farm');
            });

            // Assert
            expect(upgraded).toBe(false);
            expect(setGold).not.toHaveBeenCalled();
        });

        it('deve retornar false para prédio inexistente ou id vazio', () => {
            // Arrange
            const { ctx, setGold, setBuildings } = makeContext();
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let resMissing = true;
            let resEmpty = true;
            act(() => {
                resMissing = result.current.upgradeBuilding('inexistente');
                resEmpty = result.current.upgradeBuilding('');
            });

            // Assert
            expect(resMissing).toBe(false);
            expect(resEmpty).toBe(false);
            expect(setGold).not.toHaveBeenCalled();
            expect(setBuildings).not.toHaveBeenCalled();
        });

        it('não deve gastar ouro duas vezes em cliques consecutivos no mesmo render', () => {
            // Arrange
            const building = makeBuilding({ id: 'farm', cost: 1000, costScaling: 1.5 });
            const { ctx, setGold } = makeContext({ gold: 1000, buildings: [building] });
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let first = false;
            let second = true;
            act(() => {
                first = result.current.upgradeBuilding('farm');
                second = result.current.upgradeBuilding('farm');
            });

            // Assert
            expect(first).toBe(true);
            expect(second).toBe(false);
            expect(setGold).toHaveBeenCalledTimes(1);
        });
    });

    describe('manualFish', () => {
        it('deve somar peixe e registrar espécie sorteada por rollFishSpecies', () => {
            // Arrange
            const { ctx, setResources, addFishSpecies, setGameStats } = makeContext();
            const options: TownEconomyOptions = {
                fishFn: vi.fn().mockReturnValue({ fish: 1, legendary: false }),
                rollSpeciesFn: vi.fn().mockReturnValue('firefish'),
                rng: vi.fn().mockReturnValue(0.99)
            };
            const { result } = renderHook(() => useTownEconomy(ctx, options));

            // Act
            act(() => {
                result.current.manualFish();
            });

            // Assert
            const nextResources = applyUpdater<Resources>(setResources, ctx.resources);
            expect(nextResources.fish).toBe(11);
            expect(addFishSpecies).toHaveBeenCalledWith('firefish');
            expect(applyUpdater<GameStats>(setGameStats, { fishCaught: 4 } as GameStats).fishCaught).toBe(5);
        });

        it('não deve registrar espécie quando rollFishSpecies retornar null', () => {
            // Arrange
            const { ctx, setResources, addFishSpecies } = makeContext();
            const options: TownEconomyOptions = {
                fishFn: vi.fn().mockReturnValue({ fish: 1, legendary: false }),
                rollSpeciesFn: vi.fn().mockReturnValue(null),
                rng: vi.fn().mockReturnValue(0.99)
            };
            const { result } = renderHook(() => useTownEconomy(ctx, options));

            // Act
            act(() => {
                result.current.manualFish();
            });

            // Assert
            expect(setResources).toHaveBeenCalledTimes(1);
            expect(addFishSpecies).not.toHaveBeenCalled();
        });

        it('deve conceder peixe lendário via relíquia relic_golden_fish e bônus de conquista fi1', () => {
            // Arrange
            const { ctx, setGameStats, addLog } = makeContext({
                equippedRelics: ['relic_golden_fish'],
                achievements: [{ id: 'fi1', isUnlocked: true }]
            });
            const fishFn = vi.fn().mockReturnValue({ fish: 1, legendary: false });
            const options: TownEconomyOptions = {
                fishFn,
                rollSpeciesFn: vi.fn().mockReturnValue('golden_bream'),
                rng: vi.fn().mockReturnValue(0.015) // < 0.01 + 0.1 / 10 = 0.02
            };
            const { result } = renderHook(() => useTownEconomy(ctx, options));

            // Act
            act(() => {
                result.current.manualFish();
            });

            // Assert
            expect(fishFn).toHaveBeenCalledWith(1, 0.1);
            const nextStats = applyUpdater<GameStats>(setGameStats, { legendaryFishCount: 2 } as GameStats, 1);
            expect(nextStats.legendaryFishCount).toBe(3);
            expect(addLog).toHaveBeenCalledWith('🎣 Você pescou um PEIXE LENDÁRIO!', 'achievement');
        });

        it('deve conceder Peixe Sazonal durante festival e limitar inventário a 200 itens', () => {
            // Arrange
            const { ctx, setItems, addLog } = makeContext({ activeEventType: 'festival' });
            const options: TownEconomyOptions = {
                fishFn: vi.fn().mockReturnValue({ fish: 0, legendary: false }),
                rollSpeciesFn: vi.fn().mockReturnValue(null),
                rng: vi.fn().mockReturnValue(0.05) // < 0.15
            };
            const { result } = renderHook(() => useTownEconomy(ctx, options));
            const existingItems = Array.from({ length: 205 }, (_, i) => ({
                id: `item_${i}`,
                name: `Item ${i}`,
                type: 'material',
                rarity: 'common',
                value: 1,
                emoji: '📦'
            } as Item));

            // Act
            act(() => {
                result.current.manualFish();
            });

            // Assert
            const nextItems = applyUpdater<Item[]>(setItems, existingItems);
            expect(nextItems).toHaveLength(200);
            expect(nextItems[199].id).toBe('seasonal_fish');
            expect(addLog).toHaveBeenCalledWith(
                '🎣 Você pescou um Peixe Sazonal! Converte-o no Cais por 500 Almas.',
                'loot'
            );
        });
    });

    describe('brewPotion', () => {
        it('deve descontar recursos, rastrear progresso e ativar poção comum', () => {
            // Arrange
            const { ctx, setResources, setActivePotions, trackProgress } = makeContext({
                resources: makeResources({ herbs: 20, fish: 5 })
            });
            const fixedNow = 1_700_000_000_000;
            const { result } = renderHook(() => useTownEconomy(ctx, { now: () => fixedNow }));

            // Act
            let brewed = false;
            act(() => {
                brewed = result.current.brewPotion('pot_str');
            });

            // Assert
            expect(brewed).toBe(true);
            const nextResources = applyUpdater<Resources>(setResources, ctx.resources);
            expect(nextResources.herbs).toBe(10);
            expect(nextResources.fish).toBe(4);
            expect(trackProgress).toHaveBeenCalledWith('alchemical_synthesis', 1);
            const nextPotions = applyUpdater<ActivePotion[]>(setActivePotions, []);
            expect(nextPotions).toEqual([
                {
                    id: 'pot_str',
                    name: 'Elixir of Strength',
                    effect: 'attack',
                    value: 0.2,
                    endTime: fixedNow + 300_000
                }
            ]);
        });

        it('deve aplicar desconto de 20% com relíquia relic_alchemy_scroll', () => {
            // Arrange
            const { ctx, setResources } = makeContext({
                equippedRelics: ['relic_alchemy_scroll'],
                resources: makeResources({ herbs: 8, fish: 1 })
            });
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let brewed = false;
            act(() => {
                brewed = result.current.brewPotion('pot_str'); // 10*0.8=8 herbs, floor(1*0.8)=0 fish
            });

            // Assert
            expect(brewed).toBe(true);
            const nextResources = applyUpdater<Resources>(setResources, ctx.resources);
            expect(nextResources.herbs).toBe(0);
            expect(nextResources.fish).toBe(1);
        });

        it('deve enviar pot_sedative para o estoque de contenção como alchemy_sedative', () => {
            // Arrange
            const { ctx, addIndustryItem, setActivePotions, addLog, trackProgress } = makeContext({
                resources: makeResources({ herbs: 8, fish: 2 })
            });
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let brewed = false;
            act(() => {
                brewed = result.current.brewPotion('pot_sedative');
            });

            // Assert
            expect(brewed).toBe(true);
            expect(addIndustryItem).toHaveBeenCalledWith(SEDATIVE_ITEM_ID, 1);
            expect(trackProgress).toHaveBeenCalledWith('alchemical_synthesis', 1);
            expect(setActivePotions).not.toHaveBeenCalled();
            expect(addLog).toHaveBeenCalledWith(
                '💉 Sedativo Alquímico destilado e enviado ao estoque de contenção.',
                'success'
            );
        });

        it('deve recusar preparo quando recursos forem insuficientes ou poção for inválida', () => {
            // Arrange
            const { ctx, setResources, setActivePotions, trackProgress } = makeContext({
                resources: makeResources({ herbs: 1, fish: 0 })
            });
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let resInsufficient = true;
            let resUnknown = true;
            let resEmpty = true;
            act(() => {
                resInsufficient = result.current.brewPotion('pot_str');
                resUnknown = result.current.brewPotion('pot_inexistente');
                resEmpty = result.current.brewPotion('');
            });

            // Assert
            expect(resInsufficient).toBe(false);
            expect(resUnknown).toBe(false);
            expect(resEmpty).toBe(false);
            expect(setResources).not.toHaveBeenCalled();
            expect(setActivePotions).not.toHaveBeenCalled();
            expect(trackProgress).not.toHaveBeenCalled();
        });
    });

    describe('sellOre', () => {
        it('deve vender minério considerando bônus de minério, economia de guerra e multiplicador de excedente', () => {
            // Arrange
            const getOreMarketModifiers = vi.fn().mockReturnValue({
                metalOrePriceBonus: 1.5,
                warEconomyPriceMultiplier: 3.0,
                surplusSellMultiplier: 2.0
            });
            const { ctx, setResources, setGold, trackProgress, addLog } = makeContext({
                gold: 100,
                resources: makeResources({ iron: 10 }),
                getOreMarketModifiers
            });
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let earned = 0;
            act(() => {
                earned = result.current.sellOre('iron', 4); // 4 * floor(20 * 1.5 * 3 * 2) = 4 * 180 = 720
            });

            // Assert
            expect(earned).toBe(720);
            expect(applyUpdater<Resources>(setResources, ctx.resources).iron).toBe(6);
            expect(applyUpdater(setGold, 100)).toBe(820);
            expect(trackProgress).toHaveBeenCalledWith('cosmic_trade', 4);
            expect(addLog).toHaveBeenCalledWith('💰 Vendeu 4 Minério de Ferro por 720 Ouro!', 'loot');
        });

        it('deve limitar venda ao estoque disponível e usar multiplicador de Boom quando sem modificadores customizados', () => {
            // Arrange
            const { ctx, setResources, setGold } = makeContext({
                gold: 0,
                resources: makeResources({ copper: 5 }),
                marketTrend: { type: 'boom', multiplier: 2.0 }
            });
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let earned = 0;
            act(() => {
                earned = result.current.sellOre('copper', 50); // vende apenas 5 * (10 * 2) = 100
            });

            // Assert
            expect(earned).toBe(100);
            expect(applyUpdater<Resources>(setResources, ctx.resources).copper).toBe(0);
            expect(applyUpdater(setGold, 0)).toBe(100);
        });

        it('deve ignorar quantidades inválidas, zero, negativas ou estoque vazio', () => {
            // Arrange
            const { ctx, setResources, setGold } = makeContext({
                resources: makeResources({ copper: 0, iron: 10 })
            });
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let resZero = -1;
            let resNeg = -1;
            let resNaN = -1;
            let resEmpty = -1;
            act(() => {
                resZero = result.current.sellOre('iron', 0);
                resNeg = result.current.sellOre('iron', -5);
                resNaN = result.current.sellOre('iron', Number.NaN);
                resEmpty = result.current.sellOre('copper', 5);
            });

            // Assert
            expect(resZero).toBe(0);
            expect(resNeg).toBe(0);
            expect(resNaN).toBe(0);
            expect(resEmpty).toBe(0);
            expect(setResources).not.toHaveBeenCalled();
            expect(setGold).not.toHaveBeenCalled();
        });
    });

    describe('autoSellSurplusOres', () => {
        it('deve vender apenas o excedente acima do buffer quando mercado for boom ou bull e toggle ativo', () => {
            // Arrange
            const { ctx, setResources, setGold } = makeContext({
                gold: 10,
                resources: makeResources({
                    copper: SURPLUS_ORE_BUFFER + 20,
                    iron: SURPLUS_ORE_BUFFER + 5
                }),
                marketTrend: { type: 'boom', multiplier: 2.0 },
                autoSellSurplusEnabled: true
            });
            const { result } = renderHook(() => useTownEconomy(ctx));

            // Act
            let earned = 0;
            act(() => {
                earned = result.current.autoSellSurplusOres(); // (20*10 + 5*20) * 2 = 600
            });

            // Assert
            expect(earned).toBe(600);
            const nextResources = applyUpdater<Resources>(setResources, ctx.resources);
            expect(nextResources.copper).toBe(SURPLUS_ORE_BUFFER);
            expect(nextResources.iron).toBe(SURPLUS_ORE_BUFFER);
            expect(applyUpdater(setGold, 10)).toBe(610);
        });

        it('não deve vender automaticamente em mercado neutro ou quando toggle estiver desativado', () => {
            // Arrange
            const { ctx: neutralCtx, setGold: setGoldNeutral } = makeContext({
                resources: makeResources({ copper: 500, iron: 500 }),
                marketTrend: { type: 'neutral', multiplier: 1.0 },
                autoSellSurplusEnabled: true
            });
            const { ctx: disabledCtx, setGold: setGoldDisabled } = makeContext({
                resources: makeResources({ copper: 500, iron: 500 }),
                marketTrend: { type: 'boom', multiplier: 2.0 },
                autoSellSurplusEnabled: false
            });
            const neutralHook = renderHook(() => useTownEconomy(neutralCtx));
            const disabledHook = renderHook(() => useTownEconomy(disabledCtx));

            // Act
            let resNeutral = -1;
            let resDisabled = -1;
            act(() => {
                resNeutral = neutralHook.result.current.autoSellSurplusOres();
                resDisabled = disabledHook.result.current.autoSellSurplusOres();
            });

            // Assert
            expect(resNeutral).toBe(0);
            expect(resDisabled).toBe(0);
            expect(setGoldNeutral).not.toHaveBeenCalled();
            expect(setGoldDisabled).not.toHaveBeenCalled();
        });
    });
});
