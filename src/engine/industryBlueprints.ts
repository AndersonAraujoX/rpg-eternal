import {
    MACHINES,
    RECIPES,
    addParts,
    countMachines,
    getMachinePrice,
    getPowerDraw,
    hasParts,
    scaleParts,
    type IndustryItem,
    type MachineInfo,
    type MachineNode,
    type MachineParts,
    type Recipe
} from './industry';
import type { IndustryEra } from './industryEras';
import { getMachineLock, getRecipeLock } from './industryMachines';

export interface BlueprintStep {
    machineId: string;
    recipeId: string;
    count?: number;
}

export interface ProductionBlueprint {
    id: string;
    name: string;
    description: string;
    rpgTarget: string;
    tier: number;
    steps: BlueprintStep[];
}

export interface BlueprintPowerDelta {
    generatedMW: number;
    consumedMW: number;
    netMW: number;
}

export interface BlueprintContext {
    gold: number;
    /** Era que a fábrica já construiu */
    era: IndustryEra;
    /** Estoque, de onde saem as peças */
    inventory?: Record<string, number>;
    /** Fábrica atual: as máquinas que já existem encarecem as iguais */
    nodes?: readonly MachineNode[];
}

export interface BlueprintDependencies {
    machines?: readonly MachineInfo[];
    recipes?: readonly Recipe[];
    resolveMachineLock?: (machineId: string, era: IndustryEra) => string | null;
}

export interface BlueprintEvaluation {
    totalCost: number;
    parts: MachineParts;
    generatedMW: number;
    consumedMW: number;
    netMW: number;
    missingLocks: string[];
    canAfford: boolean;
    hasParts: boolean;
    canBuild: boolean;
}

export interface BlueprintDeployActions {
    buyMachine: (cost: number, execute: () => void, parts?: MachineParts) => void;
    addNode: (machineId: string, recipeId?: string) => void;
}

export interface BlueprintDeployResult {
    deployed: boolean;
    reason?: 'locked' | 'insufficient_gold' | 'missing_parts';
}

export interface InventoryFilterOptions {
    showAll?: boolean;
    category?: 'all' | 'raw' | 'intermediate' | 'science' | 'advanced';
}

export const CORE_RPG_ITEM_IDS: ReadonlySet<string> = new Set([
    'iron_ore',
    'copper_ore',
    'coal',
    'stone',
    'iron_ingot',
    'copper_ingot',
    'steel_plate',
    'iron_gear',
    'copper_wire',
    'basic_circuit',
    'advanced_circuit',
    'plastic_bar',
    'science_red',
    'science_yellow',
    'science_blue',
    'low_density_structure',
    'rocket_fuel',
    'satellite',
    'science_white'
]);

export const INDUSTRY_BLUEPRINTS: ProductionBlueprint[] = [
    {
        id: 'bp_mining_basics',
        name: 'Linha de Extração Básica',
        description: 'Três extratores tirando ferro, cobre e carvão continuamente.',
        rpgTarget: 'Vila & Fundição',
        tier: 1,
        steps: [
            { machineId: 'burner_miner', recipeId: 'mine_iron', count: 1 },
            { machineId: 'burner_miner', recipeId: 'mine_copper', count: 1 },
            { machineId: 'burner_miner', recipeId: 'mine_coal', count: 1 }
        ]
    },
    {
        id: 'bp_iron_copper_smelt',
        name: 'Linha de Fundição de Metais',
        description: 'Duas fornalhas convertendo minérios em placas de ferro e cobre.',
        rpgTarget: 'Forja & Engrenagens',
        tier: 1,
        steps: [
            { machineId: 'stone_furnace', recipeId: 'smelt_iron', count: 1 },
            { machineId: 'stone_furnace', recipeId: 'smelt_copper', count: 1 }
        ]
    },
    {
        id: 'bp_hydro_assembly',
        name: 'Linha de Energia & Circuitos',
        description: 'Extrator de carvão e Gerador a Vapor alimentando a fabricação de fios e circuitos verdes.',
        rpgTarget: 'Automação & Ciência',
        tier: 2,
        steps: [
            { machineId: 'burner_miner', recipeId: 'mine_coal', count: 1 },
            { machineId: 'steam_engine', recipeId: 'gen_steam', count: 1 },
            { machineId: 'assembler_1', recipeId: 'craft_wire', count: 1 },
            { machineId: 'assembler_1', recipeId: 'craft_circuit', count: 1 }
        ]
    },
    {
        id: 'bp_steam_science',
        name: 'Linha de Ciência de Vapor',
        description: 'Gerador a Vapor sustentando engrenagens e a ciência que constrói a próxima era.',
        rpgTarget: 'Cota de era',
        tier: 3,
        steps: [
            { machineId: 'steam_engine', recipeId: 'gen_steam', count: 1 },
            { machineId: 'assembler_1', recipeId: 'craft_gear', count: 1 },
            { machineId: 'assembler_1', recipeId: 'craft_science_red', count: 1 }
        ]
    },
    {
        id: 'bp_oil_petrochem',
        name: 'Linha Petroquímica & Plástico',
        description: 'Extrator, refinaria e planta química produzindo gás e barras de plástico.',
        rpgTarget: 'Foguete & Galáxia',
        tier: 4,
        steps: [
            { machineId: 'burner_miner', recipeId: 'pump_oil', count: 1 },
            { machineId: 'oil_refinery', recipeId: 'refine_basic_oil', count: 1 },
            { machineId: 'chemical_plant', recipeId: 'craft_plastic', count: 1 }
        ]
    }
];

function getStepCount(step: BlueprintStep): number {
    const count = step.count ?? 1;
    if (!Number.isInteger(count) || count <= 0) {
        throw new Error(`Quantidade inválida (${count}) para a máquina "${step.machineId}".`);
    }
    return count;
}

export function calculateBlueprintCost(
    blueprint: ProductionBlueprint,
    machines: readonly MachineInfo[] = MACHINES,
    nodes: readonly MachineNode[] = []
): number {
    const owned = new Map<string, number>();
    return blueprint.steps.reduce((total, step) => {
        const machine = machines.find(m => m.id === step.machineId);
        if (!machine) {
            throw new Error(`Máquina desconhecida no blueprint "${blueprint.id}": ${step.machineId}`);
        }
        const count = getStepCount(step);
        let stepCost = 0;
        for (let i = 0; i < count; i++) {
            const have = owned.get(machine.id) ?? countMachines(nodes, machine.id);
            stepCost += getMachinePrice(machine, have);
            owned.set(machine.id, have + 1);
        }
        return total + stepCost;
    }, 0);
}

export function calculateBlueprintPowerDelta(
    blueprint: ProductionBlueprint,
    machines: readonly MachineInfo[] = MACHINES,
    recipes: readonly Recipe[] = RECIPES
): BlueprintPowerDelta {
    let generatedMW = 0;
    let consumedMW = 0;

    for (const step of blueprint.steps) {
        const machine = machines.find(m => m.id === step.machineId);
        if (!machine) {
            throw new Error(`Máquina desconhecida no blueprint "${blueprint.id}": ${step.machineId}`);
        }
        const count = getStepCount(step);
        const recipe = step.recipeId ? recipes.find(r => r.id === step.recipeId) : undefined;
        if (!recipe) continue;

        const draw = getPowerDraw(recipe, machine);
        if (draw < 0) {
            generatedMW += Math.abs(draw) * count;
        } else {
            consumedMW += draw * count;
        }
    }

    return {
        generatedMW,
        consumedMW,
        netMW: generatedMW - consumedMW
    };
}

export function evaluateBlueprint(
    blueprint: ProductionBlueprint,
    context: BlueprintContext,
    deps: BlueprintDependencies = {}
): BlueprintEvaluation {
    const machines = deps.machines ?? MACHINES;
    const recipes = deps.recipes ?? RECIPES;
    const resolveMachineLock = deps.resolveMachineLock ?? getMachineLock;

    const totalCost = calculateBlueprintCost(blueprint, machines, context.nodes);
    const { generatedMW, consumedMW, netMW } = calculateBlueprintPowerDelta(blueprint, machines, recipes);

    const missingLocks = [...new Set(blueprint.steps.flatMap(step => [
        resolveMachineLock(step.machineId, context.era),
        getRecipeLock(step.recipeId, context.era)
    ]).filter((lock): lock is string => lock !== null))];

    const canAfford = context.gold >= totalCost;
    const parts = blueprint.steps.reduce<MachineParts>((sum, step) =>
        addParts(sum, scaleParts(machines.find(m => m.id === step.machineId)?.parts, getStepCount(step))), {});
    const partsInStock = hasParts(parts, context.inventory ?? {});
    return {
        totalCost,
        parts,
        generatedMW,
        consumedMW,
        netMW,
        missingLocks,
        canAfford,
        hasParts: partsInStock,
        canBuild: missingLocks.length === 0 && canAfford && partsInStock
    };
}

export function deployBlueprint(
    blueprint: ProductionBlueprint,
    actions: BlueprintDeployActions,
    context: BlueprintContext,
    deps: BlueprintDependencies = {}
): BlueprintDeployResult {
    const evaluation = evaluateBlueprint(blueprint, context, deps);

    if (evaluation.missingLocks.length > 0) {
        return { deployed: false, reason: 'locked' };
    }

    if (!evaluation.canAfford) {
        return { deployed: false, reason: 'insufficient_gold' };
    }

    if (!evaluation.hasParts) {
        return { deployed: false, reason: 'missing_parts' };
    }

    actions.buyMachine(evaluation.totalCost, () => {
        for (const step of blueprint.steps) {
            const count = getStepCount(step);
            for (let i = 0; i < count; i++) {
                actions.addNode(step.machineId, step.recipeId);
            }
        }
    }, evaluation.parts);

    return { deployed: true };
}

function matchesCategory(item: IndustryItem, category: InventoryFilterOptions['category']): boolean {
    if (!category || category === 'all') return true;
    if (category === 'raw') return item.category === 'raw';
    if (category === 'intermediate') return item.category === 'intermediate';
    if (category === 'science') return item.category === 'science';
    if (category === 'advanced') {
        return item.category === 'advanced' || item.category === 'module' || item.category === 'endgame';
    }
    return true;
}

export function filterVisibleInventory(
    items: readonly IndustryItem[],
    inventory: Record<string, number>,
    flowPerSecond: Record<string, number>,
    options: InventoryFilterOptions = {}
): IndustryItem[] {
    const { showAll = false, category = 'all' } = options;

    if (showAll) {
        return items.filter(item => matchesCategory(item, category));
    }

    const activeItems = items.filter(item => {
        const amount = inventory[item.id] ?? 0;
        const rate = flowPerSecond[item.id] ?? 0;
        return amount > 0 || Math.abs(rate) >= 0.01;
    });

    if (activeItems.length > 0) {
        return activeItems;
    }

    return items.filter(item => CORE_RPG_ITEM_IDS.has(item.id));
}
