import { describe, expect, it } from 'vitest';
import { computeEconomyHubSummary, getEconomyHubLockedTabs } from '../../engine/economyHub';
import type { MarketItem } from '../../engine/types';
import type { ModalAccessState } from '../../engine/shortcutGuard';

const makeMarketItem = (overrides: Partial<MarketItem> = {}): MarketItem => ({
    id: 'm1',
    name: 'Item Teste',
    description: 'Desc',
    cost: 100,
    currency: 'gold',
    sold: false,
    type: 'item',
    ...overrides,
} as MarketItem);

describe('economyHub', () => {
    describe('computeEconomyHubSummary', () => {
        it('returns safe zeroes and default text for null or undefined input', () => {
            // Arrange & Act
            const fromNull = computeEconomyHubSummary(null);
            const fromUndef = computeEconomyHubSummary(undefined);

            // Assert
            const expected = {
                gold: 0,
                souls: 0,
                marketTrendLabel: 'Estável',
                marketTrendTone: 'neutral',
                affordableOffersCount: 0,
                opportunityText: 'Acompanhe cotações e talentos de alma',
            };
            expect(fromNull).toEqual(expected);
            expect(fromUndef).toEqual(expected);
        });

        it('counts affordable unsold offers across currencies and clamps invalid values', () => {
            // Arrange
            const stock: MarketItem[] = [
                makeMarketItem({ id: 'gold_ok', currency: 'gold', cost: 100, sold: false }),
                makeMarketItem({ id: 'gold_sold', currency: 'gold', cost: 10, sold: true }),
                makeMarketItem({ id: 'div_ok', currency: 'divinity', cost: 5, sold: false }),
                makeMarketItem({ id: 'void_expensive', currency: 'voidMatter', cost: 99, sold: false }),
            ];

            // Act
            const result = computeEconomyHubSummary({
                gold: 150.9,
                souls: -12,
                divinity: 10,
                voidMatter: Number.NaN,
                stock,
                marketTrend: { type: 'neutral', duration: 60 } as never,
            });

            // Assert
            expect(result).toEqual({
                gold: 150,
                souls: 0,
                marketTrendLabel: 'Estável',
                marketTrendTone: 'neutral',
                affordableOffersCount: 2,
                opportunityText: '2 ofertas acessíveis no Mercado',
            });
        });

        it('prioritizes war economy opportunity over boom and crash trends', () => {
            // Arrange & Act
            const result = computeEconomyHubSummary({
                gold: 500,
                souls: 20,
                marketTrend: { type: 'crash', duration: 60 } as never,
                warEconomyPriceMultiplier: 3,
            });

            // Assert
            expect(result.marketTrendTone).toBe('positive');
            expect(result.opportunityText).toMatch(/Economia de Guerra/i);
        });

        it('highlights boom market for surplus selling and bear/crash market for buying', () => {
            // Arrange & Act
            const boom = computeEconomyHubSummary({
                gold: 500,
                souls: 10,
                marketTrend: { type: 'boom', duration: 60 } as never,
            });
            const crash = computeEconomyHubSummary({
                gold: 500,
                souls: 10,
                marketTrend: { type: 'crash', duration: 60 } as never,
            });

            // Assert
            expect(boom.marketTrendLabel).toBe('Alta Forte');
            expect(boom.marketTrendTone).toBe('positive');
            expect(boom.opportunityText).toMatch(/Mercado em Alta/i);

            expect(crash.marketTrendLabel).toBe('Crise');
            expect(crash.marketTrendTone).toBe('warning');
            expect(crash.opportunityText).toMatch(/Bolsa em Baixa/i);
        });
    });

    describe('getEconomyHubLockedTabs', () => {
        it('locks market when market_hall is missing and unlocks it when built', () => {
            // Arrange
            const lockedState: ModalAccessState = {
                bossLevel: 1,
                highestFloor: 1,
                voidAscensions: 0,
                buildings: [],
                outerSpaceUnlocked: false,
            };
            const unlockedState: ModalAccessState = {
                ...lockedState,
                buildings: [{ id: 'market_hall', level: 1, name: 'Mercado Central' } as never],
            };

            // Act
            const locked = getEconomyHubLockedTabs(lockedState);
            const unlocked = getEconomyHubLockedTabs(unlockedState);

            // Assert
            expect(locked.market).toMatch(/Mercado Central/i);
            expect(locked.shop).toBeUndefined();
            expect(unlocked).toEqual({});
        });
    });
});
