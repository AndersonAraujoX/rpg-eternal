import { describe, expect, it } from 'vitest';
import {
    ARBITRAGE_CONTRACTS,
    MARKET_CONTRACT_RESET_SECONDS,
    MARKET_MAX_DISCOUNT,
    calculateMaxAffordableShares,
    getArbitrageOffer,
    getContractResetSecondsLeft,
    getDiscountedMarketCost,
    getMarketBuildingBonuses,
    getTrendContractModifiers,
    validateAndExecuteContract,
} from '../../engine/marketLateGame';
import { createInitialPortfolio, distributeDividends, INITIAL_COMPANIES } from '../../engine/marketStockExchange';

describe('marketLateGame (AAA)', () => {
    describe('getMarketBuildingBonuses', () => {
        it('returns neutral bonuses at level 0', () => {
            // Arrange & Act
            const bonuses = getMarketBuildingBonuses(0);

            // Assert
            expect(bonuses).toEqual({
                level: 0,
                dividendMultiplier: 1,
                sellPriceMultiplier: 1,
                purchaseDiscount: 0,
                contractRewardMultiplier: 1,
            });
        });

        it('scales bonuses linearly and caps purchase discount at 25%', () => {
            // Arrange
            const level5 = getMarketBuildingBonuses(5);
            const level20 = getMarketBuildingBonuses(20);

            // Assert
            expect(level5.dividendMultiplier).toBeCloseTo(1.5, 5);
            expect(level5.sellPriceMultiplier).toBeCloseTo(1.5, 5);
            expect(level5.purchaseDiscount).toBeCloseTo(0.125, 5);
            expect(level5.contractRewardMultiplier).toBeCloseTo(1.75, 5);
            expect(level20.purchaseDiscount).toBe(MARKET_MAX_DISCOUNT);
        });

        it('handles negative, fractional, and NaN levels safely', () => {
            // Arrange & Act
            const neg = getMarketBuildingBonuses(-4);
            const nan = getMarketBuildingBonuses(Number.NaN);
            const frac = getMarketBuildingBonuses(3.9);

            // Assert
            expect(neg.level).toBe(0);
            expect(nan.level).toBe(0);
            expect(frac.level).toBe(3);
        });
    });

    describe('getDiscountedMarketCost', () => {
        it('applies market hall discount and enforces minimum cost of 1 for positive base costs', () => {
            // Arrange
            const baseCost = 1000;

            // Act
            const discountedLv4 = getDiscountedMarketCost(baseCost, 4);
            const tinyCost = getDiscountedMarketCost(1, 10);
            const zeroCost = getDiscountedMarketCost(0, 10);

            // Assert
            expect(discountedLv4).toBe(900);
            expect(tinyCost).toBe(1);
            expect(zeroCost).toBe(0);
        });
    });

    describe('calculateMaxAffordableShares', () => {
        it('calculates exact whole shares affordable with current gold', () => {
            // Arrange & Act & Assert
            expect(calculateMaxAffordableShares(1050, 100)).toBe(10);
            expect(calculateMaxAffordableShares(99, 100)).toBe(0);
        });

        it('returns 0 for zero, negative, or non-finite inputs', () => {
            // Arrange & Act & Assert
            expect(calculateMaxAffordableShares(0, 100)).toBe(0);
            expect(calculateMaxAffordableShares(500, 0)).toBe(0);
            expect(calculateMaxAffordableShares(-500, 100)).toBe(0);
            expect(calculateMaxAffordableShares(Number.NaN, 100)).toBe(0);
            expect(calculateMaxAffordableShares(500, Number.POSITIVE_INFINITY)).toBe(0);
        });
    });

    describe('arbitrage contracts', () => {
        it('locks contracts above current market hall level and unlocks when reached', () => {
            // Arrange
            const voidContract = ARBITRAGE_CONTRACTS.find(c => c.id === 'contract_void_matter')!;

            // Act
            const lockedOffer = getArbitrageOffer(voidContract, 4, 'stable', 0);
            const unlockedOffer = getArbitrageOffer(voidContract, 5, 'stable', 0);

            // Assert
            expect(lockedOffer.unlocked).toBe(false);
            expect(unlockedOffer.unlocked).toBe(true);
        });

        it('applies crash discount and boom reward boost from market trends', () => {
            // Arrange
            const soulsContract = ARBITRAGE_CONTRACTS.find(c => c.id === 'contract_souls')!;

            // Act
            const crashOffer = getArbitrageOffer(soulsContract, 2, 'crash', 0);
            const boomOffer = getArbitrageOffer(soulsContract, 2, 'boom', 0);
            const crashMods = getTrendContractModifiers('crash');
            const boomMods = getTrendContractModifiers('boom');

            // Assert
            expect(crashMods.costTrendMod).toBe(0.75);
            expect(boomMods.rewardTrendMod).toBe(1.25);
            expect(crashOffer.goldCost).toBeLessThan(boomOffer.goldCost);
            expect(boomOffer.rewardAmount).toBeGreaterThan(crashOffer.rewardAmount);
        });

        it('scales gold cost upward with repeated purchases in the same cycle', () => {
            // Arrange
            const soulsContract = ARBITRAGE_CONTRACTS.find(c => c.id === 'contract_souls')!;

            // Act
            const first = getArbitrageOffer(soulsContract, 1, 'stable', 0);
            const second = getArbitrageOffer(soulsContract, 1, 'stable', 1);

            // Assert
            expect(second.goldCost).toBeGreaterThan(first.goldCost);
        });

        it('executes a valid contract and returns reward summary (happy path)', () => {
            // Arrange
            const soulsContract = ARBITRAGE_CONTRACTS.find(c => c.id === 'contract_souls')!;
            const offer = getArbitrageOffer(soulsContract, 2, 'stable', 0);

            // Act
            const result = validateAndExecuteContract('contract_souls', offer.goldCost + 1000, 2, 'stable', 0);

            // Assert
            expect(result.contract.id).toBe('contract_souls');
            expect(result.goldSpent).toBe(offer.goldCost);
            expect(result.rewardCurrency).toBe('souls');
            expect(result.rewardAmount).toBe(offer.rewardAmount);
            expect(result.nextPurchasesCount).toBe(1);
        });

        it('throws on unknown contract, insufficient market hall level, missing M.E.G. tech, or insufficient gold', () => {
            // Arrange & Act & Assert
            expect(() => validateAndExecuteContract('nope', 1_000_000, 10)).toThrow(/desconhecido/i);
            expect(() => validateAndExecuteContract('contract_void_matter', 100_000_000, 2)).toThrow(/Nível 5/i);
            expect(() => validateAndExecuteContract('contract_void_matter', 100_000_000, 5, 'stable', 0, [])).toThrow(/Portal do Vazio Estelar/i);
            expect(() => validateAndExecuteContract('contract_void_matter', 100_000_000, 5, 'stable', 0, ['stellar_void_portal']).rewardCurrency).not.toThrow();
            expect(() => validateAndExecuteContract('contract_souls', 100, 2)).toThrow(/Ouro insuficiente/i);
        });
    });

    describe('getContractResetSecondsLeft', () => {
        it('returns remaining seconds until the next contract reset cycle', () => {
            // Arrange & Act & Assert
            expect(getContractResetSecondsLeft(0)).toBe(MARKET_CONTRACT_RESET_SECONDS);
            expect(getContractResetSecondsLeft(120)).toBe(MARKET_CONTRACT_RESET_SECONDS - 120);
            expect(getContractResetSecondsLeft(MARKET_CONTRACT_RESET_SECONDS)).toBe(MARKET_CONTRACT_RESET_SECONDS);
            expect(getContractResetSecondsLeft(-10)).toBe(MARKET_CONTRACT_RESET_SECONDS);
        });
    });

    describe('distributeDividends with market hall multiplier', () => {
        it('amplifies dividend payouts according to dividendMultiplier', () => {
            // Arrange
            const company = INITIAL_COMPANIES[0];
            const portfolio = {
                ...createInitialPortfolio(0),
                holdings: { [company.id]: { shares: 100, totalCost: company.currentPrice * 100 } },
            };

            // Act
            const base = distributeDividends(portfolio, [company], 50, 1);
            const boosted = distributeDividends(portfolio, [company], 50, 2);

            // Assert
            expect(base.totalDividendsPaid).toBeGreaterThan(0);
            expect(boosted.totalDividendsPaid).toBeGreaterThan(base.totalDividendsPaid);
            expect(Math.abs(boosted.totalDividendsPaid - base.totalDividendsPaid * 2)).toBeLessThanOrEqual(1);
        });
    });
});
