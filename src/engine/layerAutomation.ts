import { isEraAutomationUnlocked, type EraAutomationId } from './eraAutomation';
import { SEED_HERBS, harvestPlot } from './garden';
import { COOKING_RECIPES, tickCookingBuffs, type ActiveDishBuff, type CookingRecipe } from './tavernCooking';
import { SEEDS, type GardenPlot, type MarketTrendType, type SeedType } from './types';

export interface LayerAutomationConfig {
    autoGarden: boolean;
    autoCook: boolean;
    autoSellSurplus: boolean;
    defaultSeed?: SeedType;
}

export type LayerAutomationToggleKey = 'autoGarden' | 'autoCook' | 'autoSellSurplus';

export const DEFAULT_LAYER_AUTOMATION_CONFIG: LayerAutomationConfig = {
    autoGarden: false,
    autoCook: false,
    autoSellSurplus: false,
    defaultSeed: undefined
};

export const LAYER_TOGGLE_ERA_AUTOMATION: Record<LayerAutomationToggleKey, EraAutomationId> = {
    autoGarden: 'garden_harvest',
    autoCook: 'cooking_renew',
    autoSellSurplus: 'surplus_boom_sell'
};

/**
 * Verifica se um toggle de automação de camada já foi liberado pela era correspondente.
 */
export const isLayerToggleUnlockedByEra = (
    key: LayerAutomationToggleKey,
    unlockedEraAutomations: ReadonlyArray<EraAutomationId> | null | undefined
): boolean => isEraAutomationUnlocked(unlockedEraAutomations, LAYER_TOGGLE_ERA_AUTOMATION[key]);

/**
 * Aplica o desbloqueio por era sobre uma LayerAutomationConfig existente.
 * Se `unlockedEraAutomations` não for informado, mantém a configuração original.
 */
export const resolveLayerAutomationByEra = (
    config: LayerAutomationConfig,
    unlockedEraAutomations?: ReadonlyArray<EraAutomationId> | null
): LayerAutomationConfig => {
    if (unlockedEraAutomations === undefined) {
        return { ...config };
    }
    return {
        ...config,
        autoGarden: config.autoGarden && isLayerToggleUnlockedByEra('autoGarden', unlockedEraAutomations),
        autoCook: config.autoCook && isLayerToggleUnlockedByEra('autoCook', unlockedEraAutomations),
        autoSellSurplus: config.autoSellSurplus && isLayerToggleUnlockedByEra('autoSellSurplus', unlockedEraAutomations)
    };
};

export interface AutoGardenResult {
    plots: GardenPlot[];
    gold: number;
    goldSpent: number;
    herbsGained: number;
    herbSpeciesGained: Record<string, number>;
    harvestedCount: number;
    replantedCount: number;
}

export type PlotHarvestFn = (
    plots: GardenPlot[],
    index: number
) => { newPlots: GardenPlot[]; yieldAmount: number; success: boolean };

const isValidSeedType = (value: unknown): value is SeedType =>
    typeof value === 'string' && value in SEEDS;

/**
 * Normaliza dados salvos (legados, parciais ou corrompidos) para uma LayerAutomationConfig válida.
 */
export const hydrateLayerAutomationConfig = (saved: unknown): LayerAutomationConfig => {
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
        return { ...DEFAULT_LAYER_AUTOMATION_CONFIG };
    }
    const raw = saved as Record<string, unknown>;
    return {
        autoGarden: raw.autoGarden === true,
        autoCook: raw.autoCook === true,
        autoSellSurplus: raw.autoSellSurplus === true,
        defaultSeed: isValidSeedType(raw.defaultSeed) ? raw.defaultSeed : undefined
    };
};

/**
 * Colhe automaticamente canteiros maduros (`growth >= 100`), contabiliza ervas ganhas
 * e replanta (ou planta em canteiros vazios desbloqueados) se houver ouro suficiente.
 */
export const runAutoGarden = (
    plots: GardenPlot[],
    gold: number,
    seedType?: SeedType,
    now: number = Date.now(),
    harvestFn: PlotHarvestFn = harvestPlot
): AutoGardenResult => {
    const safeGold = Number.isFinite(gold) ? Math.max(0, gold) : 0;
    const preferredSeed = isValidSeedType(seedType) ? seedType : undefined;

    if (!Array.isArray(plots) || plots.length === 0) {
        return {
            plots: [],
            gold: safeGold,
            goldSpent: 0,
            herbsGained: 0,
            herbSpeciesGained: {},
            harvestedCount: 0,
            replantedCount: 0
        };
    }

    let workingPlots = plots.map(plot => ({ ...plot }));
    let remainingGold = safeGold;
    let goldSpent = 0;
    let herbsGained = 0;
    const herbSpeciesGained: Record<string, number> = {};
    let harvestedCount = 0;
    let replantedCount = 0;

    for (let i = 0; i < workingPlots.length; i++) {
        const plot = workingPlots[i];
        if (!plot || !plot.unlocked) continue;

        if (plot.seed && plot.growth >= 100) {
            const harvestedSeed = plot.seed;
            const harvestResult = harvestFn(workingPlots, i);
            if (!harvestResult.success) continue;

            workingPlots = harvestResult.newPlots;
            harvestedCount += 1;

            const yieldAmount = Math.max(0, harvestResult.yieldAmount);
            herbsGained += yieldAmount;

            const herbInfo = SEED_HERBS[harvestedSeed];
            if (herbInfo && yieldAmount > 0) {
                herbSpeciesGained[herbInfo.id] = (herbSpeciesGained[herbInfo.id] || 0) + yieldAmount;
            }

            const replantSeed = preferredSeed ?? harvestedSeed;
            const replantCost = SEEDS[replantSeed].cost;
            if (remainingGold >= replantCost) {
                remainingGold -= replantCost;
                goldSpent += replantCost;
                replantedCount += 1;
                workingPlots[i] = {
                    ...workingPlots[i],
                    seed: replantSeed,
                    growth: 0,
                    plantedAt: now
                };
            }
        } else if (!plot.seed && preferredSeed) {
            const plantCost = SEEDS[preferredSeed].cost;
            if (remainingGold >= plantCost) {
                remainingGold -= plantCost;
                goldSpent += plantCost;
                replantedCount += 1;
                workingPlots[i] = {
                    ...workingPlots[i],
                    seed: preferredSeed,
                    growth: 0,
                    plantedAt: now
                };
            }
        }
    }

    return {
        plots: workingPlots,
        gold: remainingGold,
        goldSpent,
        herbsGained,
        herbSpeciesGained,
        harvestedCount,
        replantedCount
    };
};

/**
 * Permite venda automática de excedentes apenas em tendências favoráveis (`boom` ou `bull`).
 * Quando `unlockedEraAutomations` é fornecido, exige também `surplus_boom_sell`.
 */
export const shouldAutoSellSurplus = (
    marketTrendType: MarketTrendType | null | undefined,
    enabled: boolean,
    unlockedEraAutomations?: ReadonlyArray<EraAutomationId> | null
): boolean => {
    if (!enabled) return false;
    if (
        unlockedEraAutomations !== undefined &&
        !isEraAutomationUnlocked(unlockedEraAutomations, 'surplus_boom_sell')
    ) {
        return false;
    }
    return marketTrendType === 'boom' || marketTrendType === 'bull';
};

/**
 * Seleciona o próximo prato cujo buff expirou (ou não está ativo) e que o jogador
 * consegue cozinhar com o estoque atual de peixes, ervas e ouro.
 */
export const selectNextAutoDish = (
    dishBuffs: ActiveDishBuff[] | null | undefined,
    fishSpecies: Record<string, number> | null | undefined,
    herbSpecies: Record<string, number> | null | undefined,
    gold: number,
    now: number = Date.now(),
    recipes: Record<string, CookingRecipe> = COOKING_RECIPES
): CookingRecipe | null => {
    const safeGold = Number.isFinite(gold) ? Math.max(0, gold) : 0;
    const safeFish = fishSpecies && typeof fishSpecies === 'object' ? fishSpecies : {};
    const safeHerbs = herbSpecies && typeof herbSpecies === 'object' ? herbSpecies : {};
    const activeBuffs = Array.isArray(dishBuffs) ? tickCookingBuffs(dishBuffs, now) : [];
    const activeRecipeIds = new Set(activeBuffs.map(buff => buff.recipeId));

    for (const recipe of Object.values(recipes)) {
        if (activeRecipeIds.has(recipe.id)) continue;

        const { fishId, fishAmount, herbId, herbAmount, goldCost } = recipe.cost;
        if (safeGold < goldCost) continue;
        if ((safeFish[fishId] || 0) < fishAmount) continue;
        if ((safeHerbs[herbId] || 0) < herbAmount) continue;

        return recipe;
    }

    return null;
};
