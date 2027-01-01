import { INDUSTRY_ITEMS, LAB_ID, MACHINES, RECIPES, type LineStatus, type MachineNode } from './industry';
import { ARSENAL_LINES, ARSENAL_RESTART_SECONDS, getArsenalRate, type ArsenalState } from './arsenal';

export type FlowState = 'full' | 'slow' | 'stopped' | 'waiting' | 'stock' | 'missing';

/** Um cartão do diagrama: linhas que fazem a mesma coisa viram um só. */
export interface FlowStage {
    id: string;
    name: string;
    machines: number;
    /** 0 a 1: ritmo médio das máquinas */
    rate: number;
    state: FlowState;
    /** Linhas da fábrica por trás do cartão; a primeira é a mais lenta */
    nodeIds: string[];
    column: number;
    row: number;
}

export interface FlowLink {
    id: string;
    from: string;
    to: string;
    itemId: string;
    state: 'flowing' | 'short' | 'idle';
}

export interface FactoryFlow {
    stages: FlowStage[];
    links: FlowLink[];
    columns: number;
    rows: number;
}

export interface FlowContext {
    nodes: readonly MachineNode[];
    lineStatus: Record<string, LineStatus>;
    /** Pacotes que a pesquisa ativa gasta */
    researchItems?: readonly string[];
    arsenal?: ArsenalState;
    inventory: Record<string, number>;
}

const itemName = (id: string): string => INDUSTRY_ITEMS.find(i => i.id === id)?.name ?? id;

interface Draft extends Omit<FlowStage, 'column' | 'row'> {
    inputs: string[];
    outputs: string[];
    /** Itens que seguram alguma das linhas */
    lacking: Set<string>;
}

/** Monta a cadeia da fábrica: quem produz, quem consome e onde o material trava. */
export function buildFactoryFlow({ nodes, lineStatus, researchItems = [], arsenal, inventory }: FlowContext): FactoryFlow {
    const groups = new Map<string, MachineNode[]>();
    nodes.forEach(node => {
        if (node.count <= 0) return;
        const recipe = RECIPES.find(r => r.id === node.recipeId);
        const key = node.machineId === LAB_ID ? (researchItems.length > 0 ? LAB_ID : '')
            // Gerador sem combustível e purificador não trocam material com ninguém
            : recipe && (Object.keys(recipe.outputs).length > 0 || Object.keys(recipe.inputs).length > 0) ? recipe.id : '';
        if (key) groups.set(key, [...(groups.get(key) ?? []), node]);
    });

    const drafts: Draft[] = [...groups].map(([key, lines]) => {
        const recipe = RECIPES.find(r => r.id === key);
        const outputs = Object.keys(recipe?.outputs ?? {});
        const rateOf = (n: MachineNode) => lineStatus[n.id]?.rate ?? 0;
        const machines = lines.reduce((sum, n) => sum + n.count, 0);
        const rate = lines.reduce((sum, n) => sum + n.count * rateOf(n), 0) / machines;
        return {
            id: key,
            name: outputs.length > 0 ? itemName(outputs[0]) : MACHINES.find(m => m.id === lines[0].machineId)?.name ?? key,
            machines, rate,
            state: rate >= 0.995 ? 'full' : rate > 0.005 ? 'slow' : 'stopped',
            nodeIds: [...lines].sort((a, b) => rateOf(a) - rateOf(b)).map(n => n.id),
            inputs: recipe ? Object.keys(recipe.inputs) : [...researchItems],
            outputs,
            lacking: new Set(lines.flatMap(n => lineStatus[n.id]?.reason === 'input' ? [lineStatus[n.id].itemId!] : []))
        };
    });

    ARSENAL_LINES.filter(line => arsenal?.enabled.includes(line.id)).forEach(line => {
        const running = arsenal!.running.includes(line.id);
        const empty = !running && (inventory[line.itemId] || 0) < ARSENAL_RESTART_SECONDS * getArsenalRate(line);
        drafts.push({
            id: `arsenal:${line.id}`, name: `Arsenal: ${line.shortName}`, machines: 0, rate: running ? 1 : 0,
            state: running ? 'full' : empty ? 'stopped' : 'waiting', nodeIds: [], inputs: [line.itemId], outputs: [], lacking: new Set(empty ? [line.itemId] : [])
        });
    });

    // Material que ninguém fabrica sai do estoque ou está em falta
    const made = new Set(drafts.flatMap(d => d.outputs));
    [...new Set(drafts.flatMap(d => d.inputs))].filter(id => !made.has(id)).forEach(id => {
        const missing = drafts.some(d => d.lacking.has(id));
        drafts.push({
            id: `stock:${id}`, name: itemName(id), machines: 0, rate: missing ? 0 : 1, state: missing ? 'missing' : 'stock',
            nodeIds: [], inputs: [], outputs: [id], lacking: new Set()
        });
    });

    const links: FlowLink[] = drafts.flatMap(to => to.inputs.flatMap(itemId =>
        drafts.filter(from => from !== to && from.outputs.includes(itemId)).map((from): FlowLink => ({
            id: `${from.id}>${to.id}>${itemId}`, from: from.id, to: to.id, itemId,
            state: to.lacking.has(itemId) ? 'short' : from.rate > 0.005 && to.rate > 0.005 ? 'flowing' : 'idle'
        }))
    ));

    // Coluna = passos desde a matéria-prima; `path` corta um eventual ciclo de receitas
    const columnOf = new Map<string, number>();
    const findColumn = (id: string, path: ReadonlySet<string>): number => {
        const known = columnOf.get(id);
        if (known !== undefined) return known;
        const parents = links.filter(l => l.to === id && !path.has(l.from));
        const column = parents.reduce((max, l) => Math.max(max, findColumn(l.from, new Set(path).add(id)) + 1), 0);
        columnOf.set(id, column);
        return column;
    };
    drafts.forEach(d => findColumn(d.id, new Set([d.id])));

    const columns = Math.max(0, ...[...columnOf.values()].map(c => c + 1));
    const rowOf = new Map<string, number>();
    const stages: FlowStage[] = [];
    for (let column = 0; column < columns; column++) {
        // Perto de quem a abastece, para as setas se cruzarem menos
        const pull = (id: string): number => {
            const rows = links.filter(l => l.to === id && rowOf.has(l.from)).map(l => rowOf.get(l.from)!);
            return rows.length > 0 ? rows.reduce((a, b) => a + b, 0) / rows.length : Infinity;
        };
        drafts.filter(d => columnOf.get(d.id) === column)
            .map(d => ({ d, pull: pull(d.id) }))
            .sort((a, b) => (a.pull === b.pull ? 0 : a.pull - b.pull))
            .forEach(({ d }, row) => {
                rowOf.set(d.id, row);
                stages.push({ id: d.id, name: d.name, machines: d.machines, rate: d.rate, state: d.state, nodeIds: d.nodeIds, column, row });
            });
    }
    return { stages, links, columns, rows: Math.max(0, ...stages.map(s => s.row + 1)) };
}

/** Tudo que abastece ou depende do cartão, com ele junto. */
export function getFlowChain(flow: FactoryFlow, stageId: string): Set<string> {
    const walk = (id: string, side: 'from' | 'to', seen: Set<string>) => {
        flow.links.filter(l => l[side === 'from' ? 'to' : 'from'] === id).forEach(l => {
            if (!seen.has(l[side])) walk(l[side], side, seen.add(l[side]));
        });
        return seen;
    };
    return new Set([stageId, ...walk(stageId, 'from', new Set()), ...walk(stageId, 'to', new Set())]);
}

/** A máquina mais atrasada: é ela que o jogador deve olhar primeiro. */
export const findBottleneck = (flow: FactoryFlow): FlowStage | null =>
    [...flow.stages].filter(s => s.nodeIds.length > 0 && (s.state === 'slow' || s.state === 'stopped'))
        .sort((a, b) => a.rate - b.rate || a.column - b.column)[0] ?? null;
