/** O que a fábrica entrega ao resto do jogo sem precisar de itens de enfeite no estoque. */
export type FactoryPerkId =
    | 'auto_fishing' | 'forge_press' | 'garden_irrigation' | 'garden_condenser' | 'expedition_drones'
    | 'offline_receptor' | 'star_forge_catalyst' | 'automated_temple' | 'portal_stabilizer' | 'reality_anchor';

interface FactoryPerk {
    id: FactoryPerkId;
    /** Pesquisa de laboratório que dá o bônus */
    techId: string;
    text: string;
}

export const AUTO_FISH_PER_HOUR = 10;

export const FACTORY_PERKS: readonly FactoryPerk[] = [
    { id: 'auto_fishing', techId: 'tech_logistics_1', text: `Pesca: ${AUTO_FISH_PER_HOUR} peixes por hora` },
    { id: 'forge_press', techId: 'tech_steel_processing', text: 'Forja: +10% de chance de sucesso' },
    { id: 'garden_irrigation', techId: 'tech_automation_2', text: 'Jardim: +25% de velocidade' },
    { id: 'expedition_drones', techId: 'tech_advanced_electronics', text: 'Expedições: 20% mais rápidas e ferro em dobro' },
    { id: 'garden_condenser', techId: 'tech_chemical_science', text: 'Jardim: +20% de velocidade' },
    { id: 'offline_receptor', techId: 'tech_solar_energy', text: 'Robôs Starlight: +25% de capacidade com o jogo fechado' },
    { id: 'star_forge_catalyst', techId: 'tech_modules', text: 'Forja Estelar: +3 tentativas por dia e +10% nos atributos' },
    { id: 'automated_temple', techId: 'tech_production_science', text: 'Panteão: favor constante para o deus padroeiro' },
    { id: 'portal_stabilizer', techId: 'tech_nuclear_power', text: 'Renascimento: protege 2 prédios ou 1 herói' },
    { id: 'reality_anchor', techId: 'tech_utility_science', text: 'Renascimento: protege mais 2 prédios ou 1 herói' }
];

export const isFactoryPerk = (id: unknown): id is FactoryPerkId => FACTORY_PERKS.some(p => p.id === id);

/** Bônus ativos: os das pesquisas feitas e os que um save antigo já tinha conquistado. */
export const getFactoryPerks = (unlockedTechs: readonly string[] = [], keptPerks: readonly FactoryPerkId[] = []): FactoryPerkId[] =>
    FACTORY_PERKS.filter(p => unlockedTechs.includes(p.techId) || keptPerks.includes(p.id)).map(p => p.id);

export const getTechPerkText = (techId: string): string | undefined => FACTORY_PERKS.find(p => p.techId === techId)?.text;

export interface ItemCost {
    itemId: string;
    amount: number;
}

export type SiegeStrikeId = 'ammo' | 'nuclear';

/** Bombardeios da Guerra de Guildas: gastam a mesma munição do Arsenal. */
export const SIEGE_STRIKES: Record<SiegeStrikeId, ItemCost & { name: string; unit: string; multiplier: number }> = {
    ammo: { itemId: 'overcharged_ammo', amount: 8, name: 'Barragem de Munição', unit: 'munições', multiplier: 0.5 },
    nuclear: { itemId: 'uranium_fuel_cell', amount: 14, name: 'Carga Nuclear', unit: 'células', multiplier: 0.1 }
};

export const DEITY_OFFERING: ItemCost = { itemId: 'processing_unit', amount: 5 };
export const CARD_FUSION_COST: ItemCost = { itemId: 'processing_unit', amount: 3 };
export const VOID_STABILIZER_COST: ItemCost = { itemId: 'advanced_circuit', amount: 4 };

export const canPayItems = (inventory: Record<string, number> | undefined, cost: ItemCost): boolean =>
    (inventory?.[cost.itemId] || 0) >= cost.amount;
