import {
    FACTORIO_TECHS, INDUSTRY_ITEMS, MACHINES, RECIPES, countMachines, getMachinePrice,
    type LineStatus, type MachineInfo, type MachineNode, type Recipe
} from './industry';
import { RECIPE_MEG_TECHS, describeLock, getMachineLock, getMegTechLock } from './industryMachines';

export interface RecipeAccess {
    unlockedTechs: readonly string[];
    megTechs: readonly string[];
    backroomsFloor: number;
}

export interface DiagnosisContext extends RecipeAccess {
    nodes: readonly MachineNode[];
    lineStatus: Record<string, LineStatus>;
    inventory: Record<string, number>;
    gold: number;
}

/** O que resolve a lentidão de uma linha: ampliar, construir, ou o que falta destravar. */
export type LineFix =
    | { kind: 'expand'; nodeId: string; count: number; cost: number; label: string }
    | { kind: 'build'; machineId: string; recipeId: string; cost: number; label: string }
    | { kind: 'blocked'; label: string };

const itemName = (id: string): string => INDUSTRY_ITEMS.find(i => i.id === id)?.name ?? id;
const machineOf = (node: MachineNode): MachineInfo | undefined => MACHINES.find(m => m.id === node.machineId);

const GENERATOR_RECIPES: Record<string, string> = {
    water_wheel: 'gen_water',
    steam_engine: 'gen_steam',
    solar_panel: 'gen_solar',
    nuclear_reactor: 'gen_nuclear',
    antimatter_reactor: 'gen_antimatter'
};

/** O que falta para usar a receita; `null` quando já está liberada. */
export function getRecipeLockText(recipeId: string, access: RecipeAccess): string | null {
    const megTech = RECIPE_MEG_TECHS[recipeId];
    if (megTech) {
        const lock = getMegTechLock(megTech, access.megTechs);
        return lock ? describeLock(lock) : null;
    }
    const floor = RECIPES.find(r => r.id === recipeId)?.requiredBackroomsLevel;
    if (floor !== undefined) return access.backroomsFloor - 1 >= floor ? null : `andar ${floor + 1} do Limiar`;
    const tech = FACTORIO_TECHS.find(t => t.unlockedRecipes.includes(recipeId));
    return !tech || access.unlockedTechs.includes(tech.id) ? null : `pesquisa ${tech.name}`;
}

export const formatLineRate = (value: number): string =>
    `${value.toLocaleString('pt-BR', { maximumFractionDigits: value < 1 ? 2 : 1 })}/s`;

export function describeLineStatus(status: LineStatus): string {
    switch (status.reason) {
        case 'full': return 'Ritmo máximo';
        case 'stopped': return 'Escolha uma receita';
        case 'no_research': return 'Nenhuma pesquisa ativa';
        case 'power': return 'Falta energia';
        case 'input': return `Falta ${itemName(status.itemId!)}: ${formatLineRate(status.have ?? 0)} de ${formatLineRate(status.need ?? 0)}`;
    }
}

const priceOf = (machine: MachineInfo, ctx: DiagnosisContext): number =>
    getMachinePrice(machine, countMachines(ctx.nodes, machine.id));

const expandNode = (node: MachineNode, machine: MachineInfo, ctx: DiagnosisContext): LineFix => {
    const recipe = RECIPES.find(r => r.id === node.recipeId);
    const product = Object.keys(recipe?.outputs ?? {})[0];
    return {
        kind: 'expand', nodeId: node.id, count: node.count + 1, cost: priceOf(machine, ctx),
        label: product ? `Ampliar ${itemName(product)}` : `Ampliar ${machine.name}`
    };
};

const cheapest = (machines: MachineInfo[], ctx: DiagnosisContext): MachineInfo | undefined =>
    [...machines].sort((a, b) => priceOf(a, ctx) - priceOf(b, ctx))[0];

function fixPower(ctx: DiagnosisContext, visited: ReadonlySet<string>): LineFix {
    // Gerador sem combustível: o problema é o combustível, não a falta de geradores
    for (const node of ctx.nodes) {
        const status = ctx.lineStatus[node.id];
        if (machineOf(node)?.type === 'generator' && status?.reason === 'input' && !visited.has(status.itemId!)) {
            return fixItem(status.itemId!, ctx, visited);
        }
    }

    const generators = MACHINES.filter(m => m.type === 'generator');
    const hasFuel = (recipe: Recipe) => Object.keys(recipe.inputs).every(id =>
        (ctx.inventory[id] || 0) >= 1 && ctx.nodes.some(n => RECIPES.find(r => r.id === n.recipeId)?.outputs[id]));
    const options = generators.flatMap(machine => {
        const recipe = RECIPES.find(r => r.id === GENERATOR_RECIPES[machine.id]);
        if (!recipe || getMachineLock(machine.id, ctx.megTechs) || getRecipeLockText(recipe.id, ctx) || !hasFuel(recipe)) return [];
        return [{ machine, recipe, goldPerMw: priceOf(machine, ctx) / -recipe.powerDraw }];
    }).sort((a, b) => a.goldPerMw - b.goldPerMw);

    const best = options.find(o => priceOf(o.machine, ctx) <= ctx.gold) 
        ?? [...options].sort((a, b) => priceOf(a.machine, ctx) - priceOf(b.machine, ctx))[0];
    if (!best) {
        const lock = getMachineLock('water_wheel', ctx.megTechs);
        return { kind: 'blocked', label: lock ? `Energia depende de ${describeLock(lock)}` : 'Abra Geradores no topo' };
    }
    const existing = ctx.nodes.find(n => n.machineId === best.machine.id && n.recipeId === best.recipe.id);
    return existing
        ? expandNode(existing, best.machine, ctx)
        : { kind: 'build', machineId: best.machine.id, recipeId: best.recipe.id, cost: priceOf(best.machine, ctx), label: `Construir ${best.machine.name}` };
}

function fixItem(itemId: string, ctx: DiagnosisContext, visited: ReadonlySet<string>): LineFix {
    const seen = new Set(visited).add(itemId);
    const producers = ctx.nodes.filter(n => RECIPES.find(r => r.id === n.recipeId)?.outputs[itemId]);

    // Quem já produz no máximo precisa crescer; se todos estão travados, a causa está antes deles
    const canGrow = producers.find(n => {
        const status = ctx.lineStatus[n.id];
        return (!status || status.reason === 'full') && !getMachineLock(n.machineId, ctx.megTechs);
    });
    if (canGrow) return expandNode(canGrow, machineOf(canGrow)!, ctx);
    for (const node of producers) {
        const status = ctx.lineStatus[node.id];
        if (status?.reason === 'power') return fixPower(ctx, seen);
        if (status?.reason === 'input' && !seen.has(status.itemId!)) return fixItem(status.itemId!, ctx, seen);
    }

    const recipes = RECIPES.filter(r => r.outputs[itemId]);
    if (recipes.length === 0) return { kind: 'blocked', label: `${itemName(itemId)} não é fabricado aqui` };
    const recipe = recipes.find(r => !getRecipeLockText(r.id, ctx));
    if (!recipe) return { kind: 'blocked', label: `${itemName(itemId)} depende de ${getRecipeLockText(recipes[0].id, ctx)}` };

    const machines = MACHINES.filter(m => m.type === recipe.machineType);
    const machine = cheapest(machines.filter(m => !getMachineLock(m.id, ctx.megTechs)), ctx);
    if (!machine) {
        const lock = getMachineLock(cheapest(machines, ctx)!.id, ctx.megTechs)!;
        return { kind: 'blocked', label: `${itemName(itemId)} depende de ${describeLock(lock)}` };
    }
    return { kind: 'build', machineId: machine.id, recipeId: recipe.id, cost: priceOf(machine, ctx), label: `Produzir ${itemName(itemId)}` };
}

/** Sobe a cadeia até a causa da lentidão. `null` quando não há o que comprar para resolver. */
export function getLineFix(nodeId: string, ctx: DiagnosisContext): LineFix | null {
    const status = ctx.lineStatus[nodeId];
    if (status?.reason === 'power') return fixPower(ctx, new Set());
    if (status?.reason === 'input') return fixItem(status.itemId!, ctx, new Set());
    return null;
}
