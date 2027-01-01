import {
    MACHINES,
    RECIPES,
    countMachines,
    getMachinePrice,
    getPowerDraw,
    type IndustryItem,
    type MachineInfo,
    type MachineNode,
    type Recipe,
    type TechNode
} from './industry';
import { RECIPE_MEG_TECHS, getMachineLock, getMegTechLock, type MegTechLock } from './industryMachines';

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
    megUnlockedTechs: readonly string[];
    /** Fábrica atual: as máquinas que já existem encarecem as iguais */
    nodes?: readonly MachineNode[];
}

export interface BlueprintDependencies {
    machines?: readonly MachineInfo[];
    recipes?: readonly Recipe[];
    resolveMachineLock?: (machineId: string, unlockedTechs: readonly string[]) => MegTechLock | null;
}

export interface BlueprintEvaluation {
    totalCost: number;
    generatedMW: number;
    consumedMW: number;
    netMW: number;
    missingLocks: MegTechLock[];
    canAfford: boolean;
    canBuild: boolean;
}

export interface BlueprintDeployActions {
    buyMachine: (cost: number, execute: () => void) => void;
    addNode: (machineId: string, recipeId?: string) => void;
}

export interface BlueprintDeployResult {
    deployed: boolean;
    reason?: 'locked' | 'insufficient_gold';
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
    'science_green',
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
        name: 'Linha a Vapor & Pesquisa',
        description: 'Gerador a Vapor sustentando engrenagens, ciência vermelha e laboratório.',
        rpgTarget: 'Melhorias da fábrica',
        tier: 3,
        steps: [
            { machineId: 'steam_engine', recipeId: 'gen_steam', count: 1 },
            { machineId: 'assembler_1', recipeId: 'craft_gear', count: 1 },
            { machineId: 'assembler_1', recipeId: 'craft_science_red', count: 1 },
            { machineId: 'research_lab', recipeId: '', count: 1 }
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

    const seenTechs = new Set<string>();
    const missingLocks: MegTechLock[] = [];

    for (const step of blueprint.steps) {
        const locks = [
            resolveMachineLock(step.machineId, context.megUnlockedTechs),
            getMegTechLock(RECIPE_MEG_TECHS[step.recipeId], context.megUnlockedTechs)
        ];
        locks.forEach(lock => {
            if (!lock || seenTechs.has(lock.techId)) return;
            seenTechs.add(lock.techId);
            missingLocks.push(lock);
        });
    }

    const canAfford = context.gold >= totalCost;
    return {
        totalCost,
        generatedMW,
        consumedMW,
        netMW,
        missingLocks,
        canAfford,
        canBuild: missingLocks.length === 0 && canAfford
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

    actions.buyMachine(evaluation.totalCost, () => {
        for (const step of blueprint.steps) {
            const count = getStepCount(step);
            for (let i = 0; i < count; i++) {
                actions.addNode(step.machineId, step.recipeId);
            }
        }
    });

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

export function filterVisibleTechs(
    techs: readonly TechNode[],
    unlockedTechs: readonly string[],
    activeResearch: string | null | undefined,
    showFutureLocked: boolean = false
): TechNode[] {
    if (showFutureLocked) {
        return [...techs];
    }

    const maxUnlockedTier = techs
        .filter(t => unlockedTechs.includes(t.id))
        .reduce((max, t) => Math.max(max, t.tier), 1);

    return techs.filter(tech => {
        if (unlockedTechs.includes(tech.id)) return true;
        if (activeResearch === tech.id) return true;
        if (tech.prerequisites.every(p => unlockedTechs.includes(p))) return true;
        return tech.tier <= maxUnlockedTier + 1;
    });
}
