import { MACHINES, RECIPES, getMaxTier, mergeLines, type MachineNode } from './industry';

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

export interface UpgradedFactory {
    nodes: MachineNode[];
    inventory: Record<string, number>;
    /** Ouro a devolver ao jogador */
    refund: number;
}

/** Converte a fábrica de um save antigo para as máquinas com níveis. Um save atual passa sem mudar nada. */
export function upgradeSavedFactory(saved: readonly MachineNode[], savedInventory: Record<string, number>): UpgradedFactory {
    const inventory = { ...savedInventory };
    const addSpeedModules = (amount: number) => { inventory.speed_module_1 = (inventory.speed_module_1 || 0) + amount; };
    Object.entries(LEGACY_MODULES).forEach(([id, worth]) => {
        if (inventory[id] > 0) addSpeedModules(Math.floor(inventory[id]) * worth);
        delete inventory[id];
    });

    let refund = 0;
    let wheels = 0;
    const nodes: MachineNode[] = [];
    saved.forEach(node => {
        if (node.machineId === 'liminal_beacon_station') { refund += BEACON_REFUND * node.count; return; }
        if (node.machineId === 'water_wheel') { wheels += node.count; return; }

        const legacy = LEGACY_MACHINES[node.machineId];
        refund += (legacy?.refund ?? 0) * node.count;
        const machine = MACHINES.find(m => m.id === (legacy?.machineId ?? node.machineId));
        if (!machine) { nodes.push(node); return; }
        const recipeId = legacy?.recipeId ?? node.recipeId;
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

    return { nodes: mergeLines(nodes), inventory, refund };
}
