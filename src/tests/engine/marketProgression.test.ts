import { describe, expect, it } from 'vitest';
import {
    MARKET_CATALOG,
    generateMarketStock,
    getAvailableMarketCatalog,
    getLockedMarketCatalog,
    getMarketReward,
} from '../../engine/market';
import type { MarketItem } from '../../engine/types';

const makeItem = (overrides: Partial<MarketItem>): MarketItem => ({
    id: 'ore_crate_0',
    name: 'Test',
    description: 'Test',
    cost: 100,
    currency: 'gold',
    stock: 1,
    type: 'potion',
    value: 25,
    emoji: '📦',
    ...overrides,
});

describe('Market M.E.G. Progression (AAA)', () => {
    describe('getAvailableMarketCatalog & getLockedMarketCatalog', () => {
        it('exposes only starter goods when no M.E.G. technologies are unlocked', () => {
            // Arrange & Act
            const available = getAvailableMarketCatalog([]);
            const locked = getLockedMarketCatalog([]);

            // Assert
            expect(available.length).toBeGreaterThan(0);
            expect(available.every(item => !item.requiredMegTech)).toBe(true);
            expect(locked.length).toBeGreaterThan(0);
            expect(available.length + locked.length).toBe(MARKET_CATALOG.length);
        });

        it('progressively unlocks goods matching researched M.E.G. technologies', () => {
            // Arrange
            const partialTechs = ['alchemical_distill', 'space_warp'];

            // Act
            const availableIds = getAvailableMarketCatalog(partialTechs).map(i => i.id);
            const lockedIds = getLockedMarketCatalog(partialTechs).map(i => i.id);

            // Assert
            expect(availableIds).toContain('void_potion');
            expect(availableIds).toContain('cosmic_crate');
            expect(lockedIds).toContain('corrupted_scroll');
            expect(lockedIds).toContain('anomaly_bundle');
        });
    });

    describe('generateMarketStock with M.E.G. unlocks', () => {
        it('never generates locked M.E.G. goods for an early-game save', () => {
            // Arrange
            const lockedIds = new Set(getLockedMarketCatalog([]).map(i => i.id));

            // Act
            for (let i = 0; i < 30; i++) {
                const stock = generateMarketStock([]);
                // Assert
                for (const item of stock) {
                    const baseId = item.id.replace(/_\d+$/, '');
                    expect(lockedIds.has(baseId)).toBe(false);
                }
            }
        });
    });

    describe('getMarketReward for new goods', () => {
        it('grants copper/iron, gold, anomaly parts, and cosmic dust rewards properly', () => {
            // Arrange & Act & Assert
            expect(getMarketReward(makeItem({ id: 'ore_crate_0', value: 25 }), 1)).toEqual({
                copper: 25,
                iron: 10,
            });
            expect(getMarketReward(makeItem({ id: 'gold_pouch_0', value: 15000 }), 1)).toEqual({
                gold: 15000,
            });
            expect(getMarketReward(makeItem({ id: 'anomaly_bundle_0', value: 8 }), 1)).toEqual({
                anomalyParts: 8,
            });
            expect(getMarketReward(makeItem({ id: 'cosmic_crate_0', value: 35 }), 1)).toEqual({
                cosmicDust: 35,
            });
        });
    });
});
