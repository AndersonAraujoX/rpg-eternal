import { useCallback, useEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import {
    POTIONS,
    type Achievement,
    type ActivePotion,
    type Building,
    type GameStats,
    type Item,
    type LogEntry,
    type MarketTrend,
    type Resources
} from '../engine/types';
import { brewPotion as brewPotionEngine } from '../engine/alchemy';
import { processFishingAdvanced, rollFishSpecies, type FishSpecies } from '../engine/fishing';
import { getBuildingUpgradeCost, getTrendEconomyEffects } from '../engine/marketDynamics';
import { SEDATIVE_ITEM_ID } from '../engine/containmentBreach';
import { shouldAutoSellSurplus } from '../engine/layerAutomation';

export type OreType = 'copper' | 'iron';

export const ORE_BASE_PRICES: Record<OreType, number> = {
    copper: 10,
    iron: 20
};

export const ORE_LABELS: Record<OreType, string> = {
    copper: 'Cobre',
    iron: 'Ferro'
};

export const SURPLUS_ORE_BUFFER = 100;
export const ALCHEMY_SCROLL_RELIC_ID = 'relic_alchemy_scroll';
export const ALCHEMY_SCROLL_COST_MULT = 0.8;
export const GOLDEN_FISH_RELIC_ID = 'relic_golden_fish';
export const FISHING_ACHIEVEMENT_ID = 'fi1';
export const FISHING_ACHIEVEMENT_BONUS = 0.1;
export const SEASONAL_FISH_CHANCE = 0.15;

export interface OreMarketModifiers {
    metalOrePriceBonus?: number;
    warEconomyPriceMultiplier?: number;
    surplusSellMultiplier?: number;
}

export interface TownEconomyContext {
    gold: number;
    buildings: Building[];
    resources: Resources;
    marketTrend: Pick<MarketTrend, 'type'> & { multiplier?: number };
    equippedRelics: string[];
    achievements: Array<Pick<Achievement, 'id' | 'isUnlocked'>>;
    activeEventType?: string | null;
    autoSellSurplusEnabled?: boolean;
    getOreMarketModifiers?: () => OreMarketModifiers;
    addFishSpecies?: (species: FishSpecies) => void;
    addIndustryItem?: (itemId: string, delta: number) => void;
    trackProgress?: (objectiveId: string, amount: number) => void;
    healHeroes?: (amount: number) => void;
    setGold: Dispatch<SetStateAction<number>>;
    setBuildings: Dispatch<SetStateAction<Building[]>>;
    setResources: Dispatch<SetStateAction<Resources>>;
    setActivePotions: Dispatch<SetStateAction<ActivePotion[]>>;
    setGameStats: Dispatch<SetStateAction<GameStats>>;
    setItems: Dispatch<SetStateAction<Item[]>>;
    addLog: (message: string, type?: LogEntry['type']) => void;
}

export interface TownEconomyOptions {
    rng?: () => number;
    now?: () => number;
    fishFn?: (amount?: number, luckBonus?: number) => { fish: number; legendary: boolean };
    rollSpeciesFn?: (rng?: () => number) => FishSpecies | null;
}

const createSeasonalFishItem = (): Item => ({
    id: 'seasonal_fish',
    name: 'Peixe Sazonal',
    type: 'material',
    rarity: 'rare',
    value: 0,
    emoji: '🌸'
});

/**
 * Domínio de Profissões & Economia da Vila:
 * upgrades de prédios, pesca manual, alquimia e venda de minérios.
 * As regras puras permanecem nos motores (`marketDynamics`, `fishing`, `alchemy`, `layerAutomation`).
 */
export function useTownEconomy(ctx: TownEconomyContext, options: TownEconomyOptions = {}) {
    const ctxRef = useRef(ctx);
    const optionsRef = useRef(options);

    useEffect(() => {
        ctxRef.current = ctx;
        optionsRef.current = options;
    });

    /**
     * Evolui um prédio aplicando o multiplicador de custo da tendência de mercado atual.
     * Retorna `true` se o upgrade foi efetivado.
     */
    const upgradeBuilding = useCallback((id: string): boolean => {
        const c = ctxRef.current;
        if (!id || !Array.isArray(c.buildings)) return false;

        const building = c.buildings.find(x => x.id === id);
        if (!building || (building.maxLevel && building.level >= building.maxLevel)) return false;

        const { buildingCostMult } = getTrendEconomyEffects(c.marketTrend?.type ?? 'neutral');
        const cost = getBuildingUpgradeCost(building.cost, buildingCostMult);
        if (!Number.isFinite(cost) || cost < 0 || c.gold < cost) return false;

        ctxRef.current = {
            ...c,
            gold: c.gold - cost,
            buildings: c.buildings.map(x =>
                x.id === id
                    ? { ...x, level: x.level + 1, cost: Math.floor(x.cost * x.costScaling) }
                    : x
            )
        };

        c.setGold(g => g - cost);
        c.setBuildings(prev =>
            prev.map(x =>
                x.id === id
                    ? { ...x, level: x.level + 1, cost: Math.floor(x.cost * x.costScaling) }
                    : x
            )
        );
        return true;
    }, []);

    /**
     * Executa uma pesca manual, sorteia espécie culinária (`rollFishSpecies`),
     * verifica peixe lendário (incluindo bônus da relíquia dourada) e peixe sazonal de festival.
     */
    const manualFish = useCallback(() => {
        const c = ctxRef.current;
        const rng = optionsRef.current.rng ?? Math.random;
        const fishFn = optionsRef.current.fishFn ?? processFishingAdvanced;
        const rollSpeciesFn = optionsRef.current.rollSpeciesFn ?? rollFishSpecies;

        const hasGoldenFish = Array.isArray(c.equippedRelics) && c.equippedRelics.includes(GOLDEN_FISH_RELIC_ID);
        const bonus = Array.isArray(c.achievements) && c.achievements.find(a => a.id === FISHING_ACHIEVEMENT_ID)?.isUnlocked
            ? FISHING_ACHIEVEMENT_BONUS
            : 0;

        const res = fishFn(1, bonus);
        if (res.fish > 0) {
            c.setResources(r => ({ ...r, fish: (r.fish || 0) + res.fish }));
            c.setGameStats(s => ({ ...s, fishCaught: (s.fishCaught || 0) + res.fish }));
            const species = rollSpeciesFn(rng);
            if (species) {
                c.addFishSpecies?.(species);
            }
        }

        let isLegendary = res.legendary;
        if (!isLegendary && hasGoldenFish && res.fish > 0) {
            if (rng() < 0.01 + bonus / 10) {
                isLegendary = true;
            }
        }

        if (isLegendary) {
            c.setGameStats(s => ({ ...s, legendaryFishCount: (s.legendaryFishCount || 0) + 1 }));
            c.addLog('🎣 Você pescou um PEIXE LENDÁRIO!', 'achievement');
        }

        const isFestivalActive = c.activeEventType === 'festival';
        if (isFestivalActive && rng() < SEASONAL_FISH_CHANCE) {
            const seasonalFishItem = createSeasonalFishItem();
            c.setItems(prev => [...prev.slice(-199), seasonalFishItem]);
            c.addLog('🎣 Você pescou um Peixe Sazonal! Converte-o no Cais por 500 Almas.', 'loot');
        }
    }, []);

    /**
     * Prepara uma poção do catálogo `POTIONS`.
     * Aplica desconto do pergaminho de alquimia e roteia `pot_sedative` para `alchemy_sedative`.
     */
    const brewPotion = useCallback((id: string): boolean => {
        const c = ctxRef.current;
        const now = optionsRef.current.now ?? Date.now;
        if (!id) return false;

        const potion = POTIONS.find(p => p.id === id);
        if (!potion) return false;

        const hasScroll = Array.isArray(c.equippedRelics) && c.equippedRelics.includes(ALCHEMY_SCROLL_RELIC_ID);
        const costMultiplier = hasScroll ? ALCHEMY_SCROLL_COST_MULT : 1.0;

        const result = brewPotionEngine(potion, c.resources, costMultiplier);
        if (!result.success) return false;

        const updatedResources = { ...c.resources };
        for (const costEntry of potion.cost) {
            const actualCost = Math.floor(costEntry.amount * costMultiplier);
            updatedResources[costEntry.type] = Math.max(0, (updatedResources[costEntry.type] || 0) - actualCost);
        }
        ctxRef.current = { ...c, resources: updatedResources };

        c.setResources(r => {
            const next = { ...r };
            for (const costEntry of potion.cost) {
                const actualCost = Math.floor(costEntry.amount * costMultiplier);
                next[costEntry.type] = Math.max(0, (next[costEntry.type] || 0) - actualCost);
            }
            return next;
        });

        c.trackProgress?.('alchemical_synthesis', 1);

        if (potion.effect === 'sedative') {
            c.addIndustryItem?.(SEDATIVE_ITEM_ID, 1);
            c.addLog('💉 Sedativo Alquímico destilado e enviado ao estoque de contenção.', 'success');
            return true;
        }

        // Poção instantânea cura na hora; nunca entra na lista de efeitos com duração
        if (potion.effect === 'heal' && c.healHeroes) {
            c.healHeroes(potion.value);
            c.addLog(`${potion.name}: +${potion.value} HP para a equipe.`, 'success');
            return true;
        }

        c.setActivePotions(prev => [
            ...prev,
            {
                id: potion.id,
                name: potion.name,
                effect: potion.effect,
                value: potion.value,
                endTime: now() + potion.duration * 1000
            }
        ]);
        return true;
    }, []);

    /**
     * Vende minério de cobre ou ferro considerando modificadores de mercado,
     * economia de guerra e multiplicador de excedentes.
     * Retorna o ouro total obtido.
     */
    const sellOre = useCallback((oreType: OreType, amount: number, priceBonus = 1, silent = false): number => {
        const c = ctxRef.current;
        if (!Number.isFinite(amount) || amount <= 0) return 0;

        const currentAmount = c.resources?.[oreType] || 0;
        const toSell = Math.min(currentAmount, Math.floor(amount));
        if (toSell <= 0) return 0;

        const basePrice = ORE_BASE_PRICES[oreType];
        const mods = c.getOreMarketModifiers?.();
        const oreBonus = mods?.metalOrePriceBonus ?? 1.0;
        const warBonus = mods?.warEconomyPriceMultiplier ?? 1.0;
        const surplusMult = mods?.surplusSellMultiplier ?? getTrendEconomyEffects(c.marketTrend?.type ?? 'neutral').surplusSellMult;
        const sellPrice = Math.floor(basePrice * oreBonus * warBonus * surplusMult * priceBonus);
        const totalGold = toSell * sellPrice;

        ctxRef.current = {
            ...c,
            gold: c.gold + totalGold,
            resources: { ...c.resources, [oreType]: Math.max(0, currentAmount - toSell) }
        };

        c.setResources(r => ({ ...r, [oreType]: Math.max(0, (r[oreType] || 0) - toSell) }));
        c.trackProgress?.('cosmic_trade', toSell);
        c.setGold(g => g + totalGold);
        if (!silent) c.addLog(`💰 Vendeu ${toSell} Minério de ${ORE_LABELS[oreType]} por ${totalGold} Ouro!`, 'loot');
        return totalGold;
    }, []);

    /**
     * Executa venda automática de minérios excedentes (acima de `SURPLUS_ORE_BUFFER`)
     * apenas quando `shouldAutoSellSurplus` autorizar pela tendência de mercado.
     */
    const autoSellSurplusOres = useCallback((): number => {
        const c = ctxRef.current;
        if (!shouldAutoSellSurplus(c.marketTrend?.type, Boolean(c.autoSellSurplusEnabled))) {
            return 0;
        }

        const mult = c.marketTrend?.multiplier ?? 1;
        const copperExcess = Math.max(0, (c.resources?.copper || 0) - SURPLUS_ORE_BUFFER);
        const ironExcess = Math.max(0, (c.resources?.iron || 0) - SURPLUS_ORE_BUFFER);
        if (copperExcess <= 0 && ironExcess <= 0) return 0;

        const goldEarned = Math.floor(
            (copperExcess * ORE_BASE_PRICES.copper + ironExcess * ORE_BASE_PRICES.iron) * mult
        );
        if (goldEarned <= 0) return 0;

        ctxRef.current = {
            ...c,
            gold: c.gold + goldEarned,
            resources: {
                ...c.resources,
                copper: Math.max(0, (c.resources?.copper || 0) - copperExcess),
                iron: Math.max(0, (c.resources?.iron || 0) - ironExcess)
            }
        };

        c.setResources(r => ({
            ...r,
            copper: Math.max(0, (r.copper || 0) - copperExcess),
            iron: Math.max(0, (r.iron || 0) - ironExcess)
        }));
        c.setGold(g => g + goldEarned);
        return goldEarned;
    }, []);

    return {
        upgradeBuilding,
        manualFish,
        brewPotion,
        sellOre,
        autoSellSurplusOres
    };
}

export type TownEconomy = ReturnType<typeof useTownEconomy>;
