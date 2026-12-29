import { TAVERN_PETS } from './tavern';
import type { MarketItem, Pet } from './types';

// Possible items the market can sell
export const MARKET_CATALOG: (Partial<MarketItem> & Pick<MarketItem, 'id' | 'name' | 'cost' | 'currency' | 'emoji'>)[] = [
    { id: 'void_potion', name: 'Essência do Vazio', description: 'Ganha 5 de Matéria do Vazio', cost: 50000, currency: 'gold', type: 'potion', value: 5, emoji: '🟣' },
    { id: 'divinity_shard', name: 'Divindade Frágil', description: 'Ganha 1 de Divindade', cost: 1000000, currency: 'gold', type: 'potion', value: 1, emoji: '✨' },
    { id: 'mystery_egg', name: 'Ovo Misterioso', description: 'Choca um mascote aleatório', cost: 5, currency: 'divinity', type: 'pet_egg_fragment', emoji: '🥚' },
    { id: 'corrupted_scroll', name: 'Pergaminho Proibido', description: '1 hora de ouro de chefes na hora, com 25% de chance de abalar um herói', cost: 20, currency: 'voidMatter', type: 'corrupted_scroll', emoji: '📜' },
    { id: 'gold_crate', name: 'Carga de Ouro Ilícita', description: 'Ganha 100.000 de Ouro', cost: 2, currency: 'divinity', type: 'potion', value: 100000, emoji: '💰' },
];

/** Id do catálogo a partir do id de estoque, ex.: `void_potion_2` → `void_potion` */
export const getCatalogId = (stockId: string): string => stockId.replace(/_\d+$/, '');

export const generateMarketStock = (): MarketItem[] => { // _level unused
    // Generate 3-5 random items
    const stockSize = Math.floor(Math.random() * 3) + 3;
    const stock: MarketItem[] = [];

    for (let i = 0; i < stockSize; i++) {
        const template = MARKET_CATALOG[Math.floor(Math.random() * MARKET_CATALOG.length)];

        // Randomize cost/stock slightly?
        const item: MarketItem = {
            id: template.id + '_' + i,
            name: template.name!,
            description: template.description!,
            cost: template.cost!,
            currency: template.currency!,
            stock: Math.floor(Math.random() * 3) + 1,
            type: template.type!,
            value: template.value,
            emoji: template.emoji!
        };
        stock.push(item);
    }

    return stock;
};

// Spawn logic: 5% chance every minute?
// Or fixed timer? Let's use useGame fixed timer.

/** Um chefe a cada 10 s durante 1 hora, a 50 de Ouro por nível */
const SCROLL_GOLD_PER_BOSS_LEVEL = 360 * 50;
export const SCROLL_CORRUPTION_CHANCE = 0.25;
export const SCROLL_INSANITY = 30;

export interface MarketReward {
    gold?: number;
    divinity?: number;
    voidMatter?: number;
    pet?: Pet;
    /** Insanidade aplicada a um herói em combate */
    insanity?: number;
}

export type MarketWallet = Record<MarketItem['currency'], number>;

/** O que o item entrega; `null` quando o item não tem efeito e não pode ser vendido. */
export const getMarketReward = (item: MarketItem, bossLevel: number, random: () => number = Math.random): MarketReward | null => {
    const value = item.value ?? 0;
    if (item.type === 'pet_egg_fragment') {
        const base = TAVERN_PETS[Math.min(TAVERN_PETS.length - 1, Math.floor(random() * TAVERN_PETS.length))];
        return { pet: { ...base, stats: { ...base.stats } } };
    }
    if (item.type === 'corrupted_scroll') {
        return {
            gold: Math.max(1, Math.floor(bossLevel)) * SCROLL_GOLD_PER_BOSS_LEVEL,
            insanity: random() < SCROLL_CORRUPTION_CHANCE ? SCROLL_INSANITY : 0
        };
    }
    if (item.id.startsWith('void_potion')) return { voidMatter: value };
    if (item.id.startsWith('divinity_shard')) return { divinity: value };
    if (item.id.startsWith('gold_crate')) return { gold: value };
    return null;
};

/** Tira uma unidade do estoque; o item some quando acaba. */
export const takeFromStock = (stock: MarketItem[], itemId: string): MarketItem[] =>
    stock.map(i => (i.id === itemId ? { ...i, stock: i.stock - 1 } : i)).filter(i => i.stock > 0);
