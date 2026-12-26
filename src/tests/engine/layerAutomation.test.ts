import { describe, expect, it, vi } from 'vitest';
import {
    DEFAULT_LAYER_AUTOMATION_CONFIG,
    hydrateLayerAutomationConfig,
    runAutoGarden,
    selectNextAutoDish,
    shouldAutoSellSurplus,
    type PlotHarvestFn
} from '../../engine/layerAutomation';
import { COOKING_RECIPES, type ActiveDishBuff } from '../../engine/tavernCooking';
import { SEEDS, type GardenPlot, type SeedType } from '../../engine/types';

const NOW = 1_800_000_000_000;

const makePlot = (overrides: Partial<GardenPlot> = {}): GardenPlot => ({
    id: 0,
    unlocked: true,
    seed: null,
    growth: 0,
    plantedAt: 0,
    ...overrides
});

describe('runAutoGarden', () => {
    it('colhe canteiros maduros, soma ervas e replanta quando há ouro suficiente', () => {
        // Arrange
        const plots: GardenPlot[] = [
            makePlot({ id: 0, seed: 'moonleaf', growth: 100, plantedAt: NOW - 60_000 }),
            makePlot({ id: 1, seed: 'starbloom', growth: 100, plantedAt: NOW - 60_000 }),
            makePlot({ id: 2, unlocked: true, seed: null, growth: 0 }),
            makePlot({ id: 3, unlocked: false, seed: null, growth: 0 })
        ];
        const harvestMock = vi.fn<PlotHarvestFn>((currentPlots, index) => {
            const next = [...currentPlots];
            next[index] = { ...next[index], seed: null, growth: 0, plantedAt: 0 };
            return { newPlots: next, yieldAmount: 4, success: true };
        });
        const initialGold = 1000;
        const seedCost = SEEDS.moonleaf.cost;

        // Act
        const result = runAutoGarden(plots, initialGold, 'moonleaf', NOW, harvestMock);

        // Assert
        expect(harvestMock).toHaveBeenCalledTimes(2);
        expect(result.harvestedCount).toBe(2);
        expect(result.replantedCount).toBe(3);
        expect(result.herbsGained).toBe(8);
        expect(result.herbSpeciesGained).toEqual({ spirit_lotus: 4, star_leaf: 4 });
        expect(result.goldSpent).toBe(seedCost * 3);
        expect(result.gold).toBe(initialGold - seedCost * 3);
        expect(result.plots[0]).toMatchObject({ seed: 'moonleaf', growth: 0, plantedAt: NOW });
        expect(result.plots[1]).toMatchObject({ seed: 'moonleaf', growth: 0, plantedAt: NOW });
        expect(result.plots[2]).toMatchObject({ seed: 'moonleaf', growth: 0, plantedAt: NOW });
        expect(result.plots[3]).toEqual(plots[3]);
    });

    it('colhe sem replantar quando não há ouro suficiente', () => {
        // Arrange
        const plots: GardenPlot[] = [makePlot({ id: 0, seed: 'fireweed', growth: 100, plantedAt: NOW - 60_000 })];
        const harvestMock = vi.fn<PlotHarvestFn>((currentPlots, index) => {
            const next = [...currentPlots];
            next[index] = { ...next[index], seed: null, growth: 0, plantedAt: 0 };
            return { newPlots: next, yieldAmount: 3, success: true };
        });

        // Act
        const result = runAutoGarden(plots, 0, 'fireweed', NOW, harvestMock);

        // Assert
        expect(result.harvestedCount).toBe(1);
        expect(result.replantedCount).toBe(0);
        expect(result.herbsGained).toBe(3);
        expect(result.gold).toBe(0);
        expect(result.goldSpent).toBe(0);
        expect(result.plots[0].seed).toBeNull();
    });

    it('retorna resultado vazio para lista de canteiros vazia e não altera canteiros imaturos', () => {
        // Arrange
        const unripePlots: GardenPlot[] = [makePlot({ id: 0, seed: 'moonleaf', growth: 55, plantedAt: NOW - 10_000 })];

        // Act
        const emptyResult = runAutoGarden([], 500, 'moonleaf', NOW);
        const unripeResult = runAutoGarden(unripePlots, 500, 'moonleaf', NOW);

        // Assert
        expect(emptyResult).toEqual({
            plots: [],
            gold: 500,
            goldSpent: 0,
            herbsGained: 0,
            herbSpeciesGained: {},
            harvestedCount: 0,
            replantedCount: 0
        });
        expect(unripeResult.harvestedCount).toBe(0);
        expect(unripeResult.replantedCount).toBe(0);
        expect(unripeResult.plots[0].growth).toBe(55);
    });

    it('ignora semente inválida e mantém a semente colhida como padrão de replantio', () => {
        // Arrange
        const plots: GardenPlot[] = [makePlot({ id: 0, seed: 'starbloom', growth: 100, plantedAt: NOW - 60_000 })];
        const harvestMock = vi.fn<PlotHarvestFn>((currentPlots, index) => {
            const next = [...currentPlots];
            next[index] = { ...next[index], seed: null, growth: 0, plantedAt: 0 };
            return { newPlots: next, yieldAmount: 2, success: true };
        });

        // Act
        const result = runAutoGarden(plots, 500, 'semente_inexistente' as SeedType, NOW, harvestMock);

        // Assert
        expect(result.replantedCount).toBe(1);
        expect(result.plots[0].seed).toBe('starbloom');
        expect(result.goldSpent).toBe(SEEDS.starbloom.cost);
    });

    it('ignora colheita quando harvestFn sinaliza falha', () => {
        // Arrange
        const plots: GardenPlot[] = [makePlot({ id: 0, seed: 'moonleaf', growth: 100, plantedAt: NOW - 60_000 })];
        const failingHarvest = vi.fn<PlotHarvestFn>((currentPlots) => ({
            newPlots: currentPlots,
            yieldAmount: 0,
            success: false
        }));

        // Act
        const result = runAutoGarden(plots, 500, 'moonleaf', NOW, failingHarvest);

        // Assert
        expect(failingHarvest).toHaveBeenCalledTimes(1);
        expect(result.harvestedCount).toBe(0);
        expect(result.replantedCount).toBe(0);
        expect(result.gold).toBe(500);
    });
});

describe('shouldAutoSellSurplus', () => {
    it('vende apenas quando habilitado e o mercado está em boom ou bull', () => {
        // Arrange & Act & Assert
        expect(shouldAutoSellSurplus('boom', true)).toBe(true);
        expect(shouldAutoSellSurplus('bull', true)).toBe(true);
        expect(shouldAutoSellSurplus('boom', false)).toBe(false);
        expect(shouldAutoSellSurplus('bull', false)).toBe(false);
    });

    it('não vende quando o mercado está em crash, bear, neutral, volatile, monopoly ou ausente', () => {
        // Arrange
        const blockedTrends = ['crash', 'bear', 'neutral', 'volatile', 'monopoly', null, undefined] as const;

        // Act & Assert
        for (const trend of blockedTrends) {
            expect(shouldAutoSellSurplus(trend, true)).toBe(false);
        }
    });
});

describe('selectNextAutoDish', () => {
    it('seleciona o próximo prato expirado quando há ingredientes e ouro', () => {
        // Arrange
        const expiredBuff: ActiveDishBuff = {
            id: 'buff_1',
            recipeId: 'caldo_vulcanico',
            name: COOKING_RECIPES.caldo_vulcanico.name,
            icon: COOKING_RECIPES.caldo_vulcanico.icon,
            expiresAt: NOW - 1000,
            effects: { attackSpeedBonus: 0.25 }
        };
        const fish = { firefish: 5 };
        const herbs = { fireweed: 5 };

        // Act
        const dish = selectNextAutoDish([expiredBuff], fish, herbs, 1000, NOW);

        // Assert
        expect(dish?.id).toBe('caldo_vulcanico');
    });

    it('ignora pratos com buff ainda ativo e seleciona o próximo elegível', () => {
        // Arrange
        const activeBuff: ActiveDishBuff = {
            id: 'buff_active',
            recipeId: 'caldo_vulcanico',
            name: COOKING_RECIPES.caldo_vulcanico.name,
            icon: COOKING_RECIPES.caldo_vulcanico.icon,
            expiresAt: NOW + 60_000,
            effects: { attackSpeedBonus: 0.25 }
        };
        const fish = { firefish: 5, abyssal_pike: 2 };
        const herbs = { fireweed: 5, star_leaf: 3 };

        // Act
        const dish = selectNextAutoDish([activeBuff], fish, herbs, 2000, NOW);

        // Assert
        expect(dish?.id).toBe('banquete_abissal');
    });

    it('retorna null com inventário vazio, ouro insuficiente ou entradas nulas', () => {
        // Arrange & Act & Assert
        expect(selectNextAutoDish([], {}, {}, 5000, NOW)).toBeNull();
        expect(selectNextAutoDish([], { firefish: 5 }, { fireweed: 5 }, 0, NOW)).toBeNull();
        expect(selectNextAutoDish(null, null, null, -100, NOW)).toBeNull();
    });

    it('aceita catálogo de receitas customizado via injeção de dependência', () => {
        // Arrange
        const customRecipes = {
            sopa_teste: {
                id: 'sopa_teste',
                name: 'Sopa de Teste',
                description: 'Receita mock',
                icon: '🍜',
                durationSeconds: 60,
                cost: { fishId: 'mock_fish', fishAmount: 1, herbId: 'mock_herb', herbAmount: 1, goldCost: 10 },
                effects: { regenMultiplier: 0.1 }
            }
        };

        // Act
        const dish = selectNextAutoDish([], { mock_fish: 1 }, { mock_herb: 1 }, 10, NOW, customRecipes);

        // Assert
        expect(dish?.id).toBe('sopa_teste');
    });
});

describe('hydrateLayerAutomationConfig', () => {
    it('retorna configuração padrão para entradas inválidas e preserva flags válidas', () => {
        // Arrange
        const invalidInputs: unknown[] = [null, undefined, 'x', 42, []];

        // Act & Assert
        for (const input of invalidInputs) {
            expect(hydrateLayerAutomationConfig(input)).toEqual(DEFAULT_LAYER_AUTOMATION_CONFIG);
        }

        expect(hydrateLayerAutomationConfig({
            autoGarden: true,
            autoCook: 'yes',
            autoSellSurplus: true,
            defaultSeed: 'fireweed'
        })).toEqual({
            autoGarden: true,
            autoCook: false,
            autoSellSurplus: true,
            defaultSeed: 'fireweed'
        });

        expect(hydrateLayerAutomationConfig({ defaultSeed: 'invalida' }).defaultSeed).toBeUndefined();
    });
});
