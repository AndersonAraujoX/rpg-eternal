import type { MarketTrendType } from './types';

export const MARKET_CONTRACT_RESET_SECONDS = 600;
export const MARKET_MAX_DISCOUNT = 0.25;
export const MARKET_DISCOUNT_PER_LEVEL = 0.025;
export const MARKET_SELL_BONUS_PER_LEVEL = 0.1;
export const MARKET_DIVIDEND_BONUS_PER_LEVEL = 0.1;
export const MARKET_CONTRACT_REWARD_PER_LEVEL = 0.15;
export const MARKET_CONTRACT_COST_SCALING = 1.35;

export type ArbitrageCurrency = 'souls' | 'cosmicDust' | 'starlight' | 'voidMatter';

export interface MarketBuildingBonuses {
    level: number;
    dividendMultiplier: number;
    sellPriceMultiplier: number;
    purchaseDiscount: number;
    contractRewardMultiplier: number;
}

export interface ArbitrageContract {
    id: string;
    name: string;
    description: string;
    requiredMarketLevel: number;
    requiredMegTech?: string;
    requiredMegTechName?: string;
    baseGoldCost: number;
    rewardCurrency: ArbitrageCurrency;
    baseReward: number;
    emoji: string;
}

export interface ArbitrageOffer {
    contract: ArbitrageContract;
    unlocked: boolean;
    requiredLevel: number;
    missingMegTechName?: string;
    goldCost: number;
    rewardAmount: number;
    costTrendMod: number;
    rewardTrendMod: number;
    purchasesCount: number;
}

export interface ArbitrageExecutionResult {
    contract: ArbitrageContract;
    goldSpent: number;
    rewardCurrency: ArbitrageCurrency;
    rewardAmount: number;
    nextPurchasesCount: number;
}

export const ARBITRAGE_CURRENCY_LABELS: Record<ArbitrageCurrency, string> = {
    souls: 'Almas',
    cosmicDust: 'Poeira Cósmica',
    starlight: 'Luz Estelar',
    voidMatter: 'Matéria do Vazio',
};

export const ARBITRAGE_CONTRACTS: readonly ArbitrageContract[] = [
    {
        id: 'contract_souls',
        name: 'Leilão de Almas',
        description: 'Converte excedente de ouro em almas purificadas para despertar e talento.',
        requiredMarketLevel: 1,
        baseGoldCost: 250_000,
        rewardCurrency: 'souls',
        baseReward: 35,
        emoji: '👻',
    },
    {
        id: 'contract_cosmic_dust',
        name: 'Importação de Poeira Cósmica',
        description: 'Lotes orbitais de poeira estelar para a Forja Estelar e tecnologias avançadas.',
        requiredMarketLevel: 3,
        requiredMegTech: 'cosmic_radar',
        requiredMegTechName: 'Radar Cósmico Transdimensional',
        baseGoldCost: 1_500_000,
        rewardCurrency: 'cosmicDust',
        baseReward: 40,
        emoji: '✨',
    },
    {
        id: 'contract_starlight',
        name: 'Contrato da Forja Estelar',
        description: 'Adquire Luz Estelar em leilões interdimensionais de alto valor.',
        requiredMarketLevel: 3,
        requiredMegTech: 'space_warp',
        requiredMegTechName: 'Estudos de Dobra Espacial',
        baseGoldCost: 5_000_000,
        rewardCurrency: 'starlight',
        baseReward: 25,
        emoji: '🌟',
    },
    {
        id: 'contract_void_matter',
        name: 'Contrabando do Vazio',
        description: 'Operação de alto risco que canaliza ouro em Matéria do Vazio condensada.',
        requiredMarketLevel: 5,
        requiredMegTech: 'stellar_void_portal',
        requiredMegTechName: 'Portal do Vazio Estelar',
        baseGoldCost: 25_000_000,
        rewardCurrency: 'voidMatter',
        baseReward: 5,
        emoji: '🕳️',
    },
];

const safeNonNegative = (value: unknown): number =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;

export const getMarketBuildingBonuses = (marketHallLevel: number): MarketBuildingBonuses => {
    const level = Math.floor(safeNonNegative(marketHallLevel));
    return {
        level,
        dividendMultiplier: 1 + level * MARKET_DIVIDEND_BONUS_PER_LEVEL,
        sellPriceMultiplier: 1 + level * MARKET_SELL_BONUS_PER_LEVEL,
        purchaseDiscount: Math.min(MARKET_MAX_DISCOUNT, level * MARKET_DISCOUNT_PER_LEVEL),
        contractRewardMultiplier: 1 + level * MARKET_CONTRACT_REWARD_PER_LEVEL,
    };
};

export const getDiscountedMarketCost = (baseCost: number, marketHallLevel: number): number => {
    const cost = safeNonNegative(baseCost);
    if (cost === 0) return 0;
    const { purchaseDiscount } = getMarketBuildingBonuses(marketHallLevel);
    return Math.max(1, Math.floor(cost * (1 - purchaseDiscount)));
};

export const calculateMaxAffordableShares = (gold: number, unitPrice: number): number => {
    if (typeof gold !== 'number' || typeof unitPrice !== 'number') return 0;
    if (!Number.isFinite(gold) || !Number.isFinite(unitPrice) || gold <= 0 || unitPrice <= 0) return 0;
    return Math.floor(gold / unitPrice);
};

export const getTrendContractModifiers = (
    marketTrend?: MarketTrendType
): { costTrendMod: number; rewardTrendMod: number } => {
    if (marketTrend === 'crash') return { costTrendMod: 0.75, rewardTrendMod: 1.0 };
    if (marketTrend === 'bear') return { costTrendMod: 0.9, rewardTrendMod: 1.0 };
    if (marketTrend === 'boom') return { costTrendMod: 1.0, rewardTrendMod: 1.25 };
    if (marketTrend === 'bull') return { costTrendMod: 1.0, rewardTrendMod: 1.1 };
    return { costTrendMod: 1.0, rewardTrendMod: 1.0 };
};

export const getArbitrageOffer = (
    contract: ArbitrageContract,
    marketHallLevel: number,
    marketTrend?: MarketTrendType,
    purchasesCount: number = 0,
    unlockedMegTechs?: readonly string[]
): ArbitrageOffer => {
    const bonuses = getMarketBuildingBonuses(marketHallLevel);
    const purchases = Math.floor(safeNonNegative(purchasesCount));
    const { costTrendMod, rewardTrendMod } = getTrendContractModifiers(marketTrend);

    const scalingFactor = Math.pow(MARKET_CONTRACT_COST_SCALING, purchases);
    const goldCost = Math.max(
        1,
        Math.floor(contract.baseGoldCost * scalingFactor * (1 - bonuses.purchaseDiscount) * costTrendMod)
    );
    const rewardAmount = Math.max(
        1,
        Math.floor(contract.baseReward * bonuses.contractRewardMultiplier * rewardTrendMod)
    );

    const hasMegTech =
        !contract.requiredMegTech ||
        unlockedMegTechs === undefined ||
        unlockedMegTechs.includes(contract.requiredMegTech);

    return {
        contract,
        unlocked: bonuses.level >= contract.requiredMarketLevel && hasMegTech,
        requiredLevel: contract.requiredMarketLevel,
        missingMegTechName: hasMegTech ? undefined : contract.requiredMegTechName,
        goldCost,
        rewardAmount,
        costTrendMod,
        rewardTrendMod,
        purchasesCount: purchases,
    };
};

export const validateAndExecuteContract = (
    contractId: string,
    gold: number,
    marketHallLevel: number,
    marketTrend?: MarketTrendType,
    purchasesCount: number = 0,
    unlockedMegTechs?: readonly string[]
): ArbitrageExecutionResult => {
    const contract = ARBITRAGE_CONTRACTS.find(c => c.id === contractId);
    if (!contract) {
        throw new Error(`Contrato de arbitragem desconhecido: ${contractId}`);
    }

    const offer = getArbitrageOffer(contract, marketHallLevel, marketTrend, purchasesCount, unlockedMegTechs);
    if (!offer.unlocked) {
        if (marketHallLevel < offer.requiredLevel) {
            throw new Error(`Requer Mercado Central Nível ${offer.requiredLevel}.`);
        }
        throw new Error(`Requer tecnologia M.E.G.: ${offer.missingMegTechName}.`);
    }

    const safeGold = safeNonNegative(gold);
    if (safeGold < offer.goldCost) {
        throw new Error(`Ouro insuficiente: requer ${offer.goldCost}, disponível ${safeGold}.`);
    }

    return {
        contract,
        goldSpent: offer.goldCost,
        rewardCurrency: contract.rewardCurrency,
        rewardAmount: offer.rewardAmount,
        nextPurchasesCount: offer.purchasesCount + 1,
    };
};

export const getContractResetSecondsLeft = (clockSeconds: number): number => {
    const safeClock = Math.floor(safeNonNegative(clockSeconds));
    const elapsed = safeClock % MARKET_CONTRACT_RESET_SECONDS;
    return MARKET_CONTRACT_RESET_SECONDS - elapsed;
};
