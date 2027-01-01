import type { FactoryPerkId } from './factoryBonuses';
import { LAB_ID, MACHINES, RECIPES, getMaxTier, mergeLines, type MachineNode } from './industry';
import { LAST_ERA, convertLegacyScience, type IndustryEra } from './industryEras';

interface LegacyMachine {
    machineId: string;
    tier?: number;
    recipeId?: string;
    /** Ouro devolvido por máquina, quando a nova vale menos */
    refund?: number;
}

/** Máquinas de saves antigos e o que elas viraram. */
const LEGACY_MACHINES: Record<string, LegacyMachine> = {
    electric_miner: { machineId: 'burner_miner', tier: 2 },
    oil_pumpjack: { machineId: 'burner_miner', tier: 2, refund: 2000 },
    steel_furnace: { machineId: 'stone_furnace', tier: 2 },
    electric_furnace: { machineId: 'stone_furnace', tier: 3 },
    assembler_2: { machineId: 'assembler_1', tier: 2 },
    assembler_3: { machineId: 'assembler_1', tier: 3 },
    antimatter_reactor: { machineId: 'nuclear_reactor', recipeId: 'gen_nuclear', refund: 90000 }
};
const BEACON_REFUND = 80000;
/** Três Rodas d'Água (180 MW) dão lugar a um Painel Solar (200 MW) */
const WHEELS_PER_PANEL = 3;

/** Peças que saíram do jogo e viram Módulos de Velocidade: quantos cada uma rende. */
const LEGACY_MODULES: Record<string, number> = {
    efficiency_module_1: 1,
    efficiency_module_3: 3,
    quantum_inserter: 1,
    space_matter_belt: 1,
    liminal_beacon: 1
};
/** Estas já aceleravam a máquina, então a troca é feita no próprio encaixe */
const LEGACY_SPEED_MODULES = ['quantum_inserter', 'space_matter_belt', 'liminal_beacon'];

interface LegacyItem {
    /** Ouro por unidade */
    gold?: number;
    /** Itens que sobrevivem, por unidade */
    becomes?: [itemId: string, amount: number];
    /** Bônus que o item dava só por estar no estoque: fica com o jogador, e uma unidade paga por ele */
    perk?: FactoryPerkId;
}

/** Itens que saíram do jogo e o que o jogador recebe no lugar. */
const LEGACY_ITEMS: Record<string, LegacyItem> = {
    transport_belt: { becomes: ['iron_gear', 1] },
    inserter: { becomes: ['basic_circuit', 2] },
    fast_inserter: { becomes: ['basic_circuit', 4] },
    science_dimensional: { becomes: ['processing_unit', 1] },
    siege_catapult: { becomes: ['overcharged_ammo', 8] },
    plasma_cannon: { becomes: ['uranium_fuel_cell', 14] },
    Holographic_Alloys: { becomes: ['processing_unit', 3] },
    Hydraulic_Matter_Injectors: { becomes: ['advanced_circuit', 4] },
    starlight_microchip: { becomes: ['advanced_circuit', 6] },
    automated_dredge: { gold: 1900, perk: 'auto_fishing' },
    hydroponic_irrigation: { gold: 1200, perk: 'garden_irrigation' },
    almond_condenser: { gold: 6100, perk: 'garden_condenser' },
    scrap_press: { gold: 13000, perk: 'forge_press' },
    stellar_receptor: { gold: 46000, perk: 'offline_receptor' },
    Mapping_Drones: { gold: 2000, perk: 'expedition_drones' },
    plasma_catalyst: { gold: 39000, perk: 'star_forge_catalyst' },
    automated_temple: { gold: 21000, perk: 'automated_temple' },
    portal_stabilizer: { gold: 33000, perk: 'portal_stabilizer' },
    reality_anchor: { gold: 85000, perk: 'reality_anchor' },
    liminal_scrap: { gold: 170 },
    dense_concrete: { gold: 140 },
    dark_matter: { gold: 2500 },
    anomalous_microchip: { gold: 2700 },
    reinforced_alloy: { gold: 230 },
    almond_water: {},
    anomaly_part: {}
};

/** Ciências que saíram: a linha passa a fazer a que ficou no lugar. */
const LEGACY_RECIPES: Record<string, string> = {
    craft_science_green: 'craft_science_red',
    craft_science_gray: 'craft_science_red',
    craft_science_purple: 'craft_science_blue'
};

export interface UpgradedFactory {
    nodes: MachineNode[];
    inventory: Record<string, number>;
    /** Ouro a devolver ao jogador */
    refund: number;
    keptPerks: FactoryPerkId[];
}

/** Converte a fábrica de um save antigo para as máquinas com níveis. Um save atual passa sem mudar nada. */
export function upgradeSavedFactory(saved: readonly MachineNode[], savedInventory: Record<string, number>): UpgradedFactory {
    const inventory = convertLegacyScience(savedInventory);
    const addSpeedModules = (amount: number) => { inventory.speed_module_1 = (inventory.speed_module_1 || 0) + amount; };
    Object.entries(LEGACY_MODULES).forEach(([id, worth]) => {
        if (inventory[id] > 0) addSpeedModules(Math.floor(inventory[id]) * worth);
        delete inventory[id];
    });

    let refund = 0;
    const keptPerks: FactoryPerkId[] = [];
    Object.entries(LEGACY_ITEMS).forEach(([id, { gold = 0, becomes, perk }]) => {
        if (!(id in inventory)) return;
        const owned = Math.max(0, Math.floor(inventory[id]) || 0);
        delete inventory[id];
        if (owned === 0) return;
        if (perk) keptPerks.push(perk);
        refund += gold * (perk ? owned - 1 : owned);
        if (becomes) inventory[becomes[0]] = (inventory[becomes[0]] || 0) + owned * becomes[1];
    });

    let wheels = 0;
    const nodes: MachineNode[] = [];
    saved.forEach(node => {
        if (node.machineId === 'liminal_beacon_station') { refund += BEACON_REFUND * node.count; return; }
        if (node.machineId === 'water_wheel') { wheels += node.count; return; }

        const legacy = LEGACY_MACHINES[node.machineId];
        refund += (legacy?.refund ?? 0) * node.count;
        const machine = MACHINES.find(m => m.id === (legacy?.machineId ?? node.machineId));
        if (!machine) { nodes.push(node); return; }
        const recipeId = legacy?.recipeId ?? LEGACY_RECIPES[node.recipeId] ?? node.recipeId;
        const tier = Math.min(getMaxTier(machine), Math.max(1, Math.floor(legacy?.tier ?? node.tier ?? 1)));
        const modules = node.modules?.flatMap(id => {
            if (LEGACY_SPEED_MODULES.includes(id)) return ['speed_module_1'];
            if (!LEGACY_MODULES[id]) return [id];
            addSpeedModules(LEGACY_MODULES[id]);
            return [];
        });
        nodes.push({
            id: node.id, machineId: machine.id, count: node.count,
            recipeId: RECIPES.some(r => r.id === recipeId) ? recipeId : '',
            ...(modules ? { modules } : {}),
            ...(tier > 1 ? { tier } : {})
        });
    });
    if (wheels > 0) nodes.push({ id: 'solar_from_wheels', machineId: 'solar_panel', recipeId: 'gen_solar', count: Math.ceil(wheels / WHEELS_PER_PANEL) });

    return { nodes: mergeLines(nodes), inventory, refund, keptPerks };
}

/** O que o Laboratório custava quando esses jogadores o compraram, não o preço de hoje */
const EARLY_LAB_REFUND = 3000;

/**
 * O Laboratório agora só trabalha na Era do Foguete. Quem o comprou antes dela recebe de volta
 * o ouro e os módulos, em vez de ficar com uma máquina parada.
 */
export function refundEarlyLabs(factory: Pick<UpgradedFactory, 'nodes' | 'inventory' | 'refund'>, era: IndustryEra): Pick<UpgradedFactory, 'nodes' | 'inventory' | 'refund'> {
    const labs = factory.nodes.filter(n => n.machineId === LAB_ID);
    if (era === LAST_ERA || labs.length === 0) return factory;
    const inventory = { ...factory.inventory };
    labs.flatMap(lab => lab.modules ?? []).forEach(id => { inventory[id] = (inventory[id] || 0) + 1; });
    return {
        nodes: factory.nodes.filter(n => n.machineId !== LAB_ID),
        inventory,
        refund: factory.refund + EARLY_LAB_REFUND * labs.reduce((sum, lab) => sum + lab.count, 0)
    };
}
