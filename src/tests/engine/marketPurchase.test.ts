import { describe, it, expect } from 'vitest';
import { SCROLL_INSANITY, generateMarketStock, getMarketReward, takeFromStock } from '../../engine/market';
import type { MarketItem } from '../../engine/types';

const item = (over: Partial<MarketItem>): MarketItem =>
    ({ id: 'x', name: 'X', description: '', cost: 1, currency: 'gold', stock: 1, type: 'potion', emoji: '', ...over });

describe('Mercado Negro', () => {
    it('todo item sorteado entrega algo', () => {
        for (let i = 0; i < 40; i++) {
            for (const it of generateMarketStock()) {
                const reward = getMarketReward(it, 10);
                expect(reward && (
                    reward.gold || reward.divinity || reward.voidMatter || reward.pet ||
                    reward.copper || reward.iron || reward.anomalyParts || reward.cosmicDust
                )).toBeTruthy();
            }
        }
    });

    it('recusa item antigo sem efeito', () => {
        expect(getMarketReward(item({ id: 'gambit_pack_0', type: 'gambit_box' }), 10)).toBeNull();
    });

    it('o pergaminho pode abalar um herói', () => {
        const scroll = item({ id: 'corrupted_scroll_0', type: 'corrupted_scroll' });
        expect(getMarketReward(scroll, 10, () => 0)?.insanity).toBe(SCROLL_INSANITY);
        expect(getMarketReward(scroll, 10, () => 0.9)?.insanity).toBe(0);
    });

    it('vende uma unidade por vez', () => {
        const stock = [item({ id: 'a', stock: 2 })];
        expect(takeFromStock(stock, 'a')[0].stock).toBe(1);
        expect(takeFromStock(takeFromStock(stock, 'a'), 'a')).toEqual([]);
    });
});
