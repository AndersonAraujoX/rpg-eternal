import { getTrendEconomyEffects } from './marketDynamics';
import { isDestinationUnlocked, type ModalAccessState } from './shortcutGuard';
import type { MarketItem, MarketTrend } from './types';

export type EconomyTabId = 'shop' | 'market';
export type EconomyTrendTone = 'positive' | 'warning' | 'neutral';

export interface EconomyHubSummary {
    gold: number;
    souls: number;
    marketTrendLabel: string;
    marketTrendTone: EconomyTrendTone;
    affordableOffersCount: number;
    opportunityText: string;
}

export interface EconomyHubSummaryInput {
    gold?: number | null;
    souls?: number | null;
    divinity?: number | null;
    voidMatter?: number | null;
    stock?: ReadonlyArray<MarketItem> | null;
    marketTrend?: MarketTrend | null;
    warEconomyPriceMultiplier?: number | null;
}

const toSafeCount = (value: unknown): number => {
    if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
    return Math.max(0, Math.floor(value));
};

const TREND_LABELS: Record<MarketTrend['type'], string> = {
    boom: 'Alta Forte',
    bull: 'Em Alta',
    neutral: 'Estável',
    bear: 'Em Baixa',
    crash: 'Crise',
    volatile: 'Volátil',
    monopoly: 'Monopólio',
};

/**
 * Computes gold, souls, affordable offers, and the top market opportunity indicator.
 */
export const computeEconomyHubSummary = (
    input: EconomyHubSummaryInput | null | undefined
): EconomyHubSummary => {
    if (!input) {
        return {
            gold: 0,
            souls: 0,
            marketTrendLabel: 'Estável',
            marketTrendTone: 'neutral',
            affordableOffersCount: 0,
            opportunityText: 'Acompanhe cotações e talentos de alma',
        };
    }

    const gold = toSafeCount(input.gold);
    const souls = toSafeCount(input.souls);
    const divinity = toSafeCount(input.divinity);
    const voidMatter = toSafeCount(input.voidMatter);
    const warMult = typeof input.warEconomyPriceMultiplier === 'number' && Number.isFinite(input.warEconomyPriceMultiplier)
        ? input.warEconomyPriceMultiplier
        : 1;

    const affordableOffersCount = Array.isArray(input.stock)
        ? input.stock.filter(item => {
            if (!item || item.sold) return false;
            const cost = typeof item.cost === 'number' && Number.isFinite(item.cost) ? item.cost : Infinity;
            if (item.currency === 'gold') return gold >= cost;
            if (item.currency === 'divinity') return divinity >= cost;
            if (item.currency === 'voidMatter') return voidMatter >= cost;
            return false;
        }).length
        : 0;

    const trendType = input.marketTrend?.type ?? 'neutral';
    const marketTrendLabel = TREND_LABELS[trendType] ?? 'Estável';
    const { surplusSellMult } = getTrendEconomyEffects(input.marketTrend?.type);

    let marketTrendTone: EconomyTrendTone = 'neutral';
    let opportunityText = 'Acompanhe cotações e talentos de alma';

    if (warMult > 1) {
        marketTrendTone = 'positive';
        opportunityText = 'Economia de Guerra: Minérios em alta!';
    } else if (surplusSellMult > 1) {
        marketTrendTone = 'positive';
        opportunityText = 'Mercado em Alta: Venda excedentes com bônus!';
    } else if (trendType === 'crash' || trendType === 'bear') {
        marketTrendTone = 'warning';
        opportunityText = 'Bolsa em Baixa: Oportunidade de compra!';
    } else if (affordableOffersCount > 0) {
        marketTrendTone = 'neutral';
        opportunityText = `${affordableOffersCount} ${affordableOffersCount === 1 ? 'oferta acessível' : 'ofertas acessíveis'} no Mercado`;
    }

    return {
        gold,
        souls,
        marketTrendLabel,
        marketTrendTone,
        affordableOffersCount,
        opportunityText,
    };
};

/**
 * Returns locked EconomyHub tabs mapped to their unlock requirement.
 */
export const getEconomyHubLockedTabs = (
    accessState: ModalAccessState
): Partial<Record<EconomyTabId, string>> => {
    const locked: Partial<Record<EconomyTabId, string>> = {};
    const marketCheck = isDestinationUnlocked('market', accessState);
    if (!marketCheck.unlocked) {
        locked.market = marketCheck.reason || 'Requer Mercado Central na Vila.';
    }
    return locked;
};
