import type { MarketTrend, MarketTrendType } from './types';

export const MARKET_TRENDS: Record<MarketTrendType, Omit<MarketTrend, 'endTime'>> = {
    neutral: {
        type: 'neutral',
        multiplier: 1.0,
        name: 'Stable Market',
        description: 'No major shifts in the market.'
    },
    bull: {
        type: 'bull',
        multiplier: 1.25,
        name: 'Bull Market',
        description: 'High demand! Items are more expensive to buy.'
    },
    bear: {
        type: 'bear',
        multiplier: 0.75,
        name: 'Bear Market',
        description: 'Low demand. Items are cheaper to buy.'
    },
    volatile: {
        type: 'volatile',
        multiplier: 1.5,
        name: 'Volatile Fluctuations',
        description: 'Prices are all over the place!'
    },
    crash: {
        type: 'crash',
        multiplier: 0.5,
        name: 'Market Crash',
        description: 'Economic disaster! Everything is half price.'
    },
    boom: {
        type: 'boom',
        multiplier: 2.0,
        name: 'Economic Boom',
        description: 'Hyper-inflation! Prices have skyrocketed.'
    },
    monopoly: {
        type: 'monopoly',
        multiplier: 1.5,
        name: 'Monopólio Industrial',
        description: 'Bobinas Magnéticas em massa! Preço de minérios brutos +50%.'
    }
};

export const generateRandomTrend = (durationMinutes: number = 60): MarketTrend => {
    const types: MarketTrendType[] = ['neutral', 'bull', 'bear', 'volatile', 'crash', 'boom'];
    const weights = [30, 20, 20, 10, 10, 10]; // Percentages
    
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let random = Math.random() * totalWeight;
    let selectedType: MarketTrendType = 'neutral';
    
    for (let i = 0; i < types.length; i++) {
        if (random < weights[i]) {
            selectedType = types[i];
            break;
        }
        random -= weights[i];
    }

    const template = MARKET_TRENDS[selectedType];
    return {
        ...template,
        endTime: Date.now() + (durationMinutes * 60 * 1000)
    };
};

export interface TrendEconomyEffects {
    /** Multiplicador do custo de construir/evoluir prédios da Vila */
    buildingCostMult: number;
    /** Multiplicador do preço de venda de minérios e excedentes industriais */
    surplusSellMult: number;
}

/** Custo de oportunidade do mercado: Crash é hora de construir, Boom é hora de vender. */
export const getTrendEconomyEffects = (trend: MarketTrendType = 'neutral'): TrendEconomyEffects => ({
    buildingCostMult: trend === 'crash' ? 0.6 : 1,
    surplusSellMult: trend === 'boom' ? 2 : 1
});

export const getBuildingUpgradeCost = (baseCost: number, buildingCostMult: number = 1): number =>
    Math.floor(baseCost * buildingCostMult);
