import { TAVERN_PETS } from './tavern';
import type { MarketItem, Pet } from './types';

export type MarketCatalogEntry = Partial<MarketItem> &
    Pick<MarketItem, 'id' | 'name' | 'cost' | 'currency' | 'emoji'> & {
        requiredMegTech?: string;
        requiredMegTechName?: string;
    };

// Possible items the market can sell (progressively unlocked via M.E.G. technologies)
export const MARKET_CATALOG: MarketCatalogEntry[] = [
    // Início de jogo (disponíveis desde a construção do Mercado Central)
    { id: 'ore_crate', name: 'Caixa de Minérios', description: 'Ganha 25 de Cobre e 10 de Ferro', cost: 800, currency: 'gold', type: 'potion', value: 25, emoji: '⛏️' },
    { id: 'gold_pouch', name: 'Bolsa de Mercador', description: 'Ganha 15.000 de Ouro', cost: 1, currency: 'divinity', type: 'potion', value: 15000, emoji: '👝' },
    { id: 'gold_crate', name: 'Carga de Ouro Ilícita', description: 'Ganha 100.000 de Ouro', cost: 2, currency: 'divinity', type: 'potion', value: 100000, emoji: '💰' },
    { id: 'mystery_egg', name: 'Ovo Misterioso', description: 'Choca um mascote aleatório', cost: 5, currency: 'divinity', type: 'pet_egg_fragment', emoji: '🥚' },
    // Desbloqueados conforme tecnologias do M.E.G.
    { id: 'void_potion', name: 'Essência do Vazio', description: 'Ganha 5 de Matéria do Vazio', cost: 50000, currency: 'gold', type: 'potion', value: 5, emoji: '🟣', requiredMegTech: 'alchemical_distill', requiredMegTechName: 'Destilação Alquímica' },
    { id: 'corrupted_scroll', name: 'Pergaminho Proibido', description: '1 hora de ouro de chefes na hora, com 25% de chance de abalar um herói', cost: 20, currency: 'voidMatter', type: 'corrupted_scroll', emoji: '📜', requiredMegTech: 'tech_black_market', requiredMegTechName: 'Rotas do Mercado Negro' },
    { id: 'divinity_shard', name: 'Divindade Frágil', description: 'Ganha 1 de Divindade', cost: 1000000, currency: 'gold', type: 'potion', value: 1, emoji: '✨', requiredMegTech: 'tech_black_market', requiredMegTechName: 'Rotas do Mercado Negro' },
    { id: 'anomaly_bundle', name: 'Lote de Peças Anômalas', description: 'Ganha 8 Peças de Anomalia', cost: 350000, currency: 'gold', type: 'potion', value: 8, emoji: '🧩', requiredMegTech: 'dimensional_science_pack', requiredMegTechName: 'Pacote de Ciência Dimensional' },
    { id: 'cosmic_crate', name: 'Contêiner de Poeira Cósmica', description: 'Ganha 35 de Poeira Cósmica', cost: 1200000, currency: 'gold', type: 'potion', value: 35, emoji: '🌌', requiredMegTech: 'space_warp', requiredMegTechName: 'Estudos de Dobra Espacial' },
];

/** Id do catálogo a partir do id de estoque, ex.: `void_potion_2` → `void_potion` */
export const getCatalogId = (stockId: string): string => stockId.replace(/_\d+$/, '');

export const getAvailableMarketCatalog = (unlockedMegTechs: readonly string[] = []): MarketCatalogEntry[] => {
    const techs = Array.isArray(unlockedMegTechs) ? unlockedMegTechs : [];
    return MARKET_CATALOG.filter(entry => !entry.requiredMegTech || techs.includes(entry.requiredMegTech));
};

export const getLockedMarketCatalog = (unlockedMegTechs: readonly string[] = []): MarketCatalogEntry[] => {
    const techs = Array.isArray(unlockedMegTechs) ? unlockedMegTechs : [];
    return MARKET_CATALOG.filter(entry => Boolean(entry.requiredMegTech) && !techs.includes(entry.requiredMegTech!));
};

export const generateMarketStock = (unlockedMegTechs: readonly string[] = []): MarketItem[] => {
    const available = getAvailableMarketCatalog(unlockedMegTechs);
    const pool = available.length > 0 ? available : MARKET_CATALOG;
    // Generate 3-5 random items
    const stockSize = Math.floor(Math.random() * 3) + 3;
    const stock: MarketItem[] = [];

    for (let i = 0; i < stockSize; i++) {
        const template = pool[Math.floor(Math.random() * pool.length)];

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
    copper?: number;
    iron?: number;
    anomalyParts?: number;
    cosmicDust?: number;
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
    if (item.id.startsWith('ore_crate')) return { copper: value, iron: Math.max(1, Math.floor(value * 0.4)) };
    if (item.id.startsWith('gold_pouch')) return { gold: value };
    if (item.id.startsWith('anomaly_bundle')) return { anomalyParts: value };
    if (item.id.startsWith('cosmic_crate')) return { cosmicDust: value };
    if (item.id.startsWith('void_potion')) return { voidMatter: value };
    if (item.id.startsWith('divinity_shard')) return { divinity: value };
    if (item.id.startsWith('gold_crate')) return { gold: value };
    return null;
};

/** Tira uma unidade do estoque; o item some quando acaba. */
export const takeFromStock = (stock: MarketItem[], itemId: string): MarketItem[] =>
    stock.map(i => (i.id === itemId ? { ...i, stock: i.stock - 1 } : i)).filter(i => i.stock > 0);
