import { INDUSTRY_ITEMS, LAB_ID, RECIPES, getLineEffects, getNodeMachine, type MachineNode, type MachineType } from './industry';
import { buildFactoryFlow, findBottleneck, type FactoryFlow, type FlowContext, type FlowStage } from './industryFlow';

export type FactoryZone = 'extraction' | 'refining' | 'assembly' | 'output';

export const FACTORY_ZONES: ReadonlyArray<{ id: FactoryZone; title: string }> = [
    { id: 'extraction', title: '1. Extração' },
    { id: 'refining', title: '2. Fundição e Refino' },
    { id: 'assembly', title: '3. Montagem' },
    { id: 'output', title: '4. Saída' }
];

const MACHINE_ZONES: Partial<Record<MachineType, FactoryZone>> = {
    extractor: 'extraction',
    smelter: 'refining',
    refinery: 'refining',
    chemical_plant: 'refining',
    centrifuge: 'refining',
    assembler: 'assembly'
};

/** Ciência, peças do foguete, Arsenal, laboratório e energia são o fim da linha. */
function getStageZone(stage: FlowStage): FactoryZone {
    if (stage.id === LAB_ID || stage.id.startsWith('arsenal:')) return 'output';
    // Um item sem fábrica fica na coluna de quem o faria
    const recipe = stage.id.startsWith('stock:')
        ? RECIPES.find(r => r.outputs[stage.id.slice('stock:'.length)])
        : RECIPES.find(r => r.id === stage.id);
    const category = INDUSTRY_ITEMS.find(i => recipe?.outputs[i.id])?.category;
    if (category === 'science' || category === 'endgame') return 'output';
    return (recipe && MACHINE_ZONES[recipe.machineType]) ?? 'output';
}

export type StageSignal = 'full' | 'partial' | 'bottleneck' | 'idle';

export interface ZonedStage extends FlowStage {
    signal: StageSignal;
}

export interface FactoryColumnsData {
    flow: FactoryFlow;
    bottleneck: FlowStage | null;
    zones: Array<{ id: FactoryZone; title: string; stages: ZonedStage[] }>;
}

const getSignal = (stage: FlowStage, bottleneck: FlowStage | null): StageSignal => {
    if (stage.id === bottleneck?.id || stage.state === 'stopped' || stage.state === 'missing') return 'bottleneck';
    if (stage.state === 'slow') return 'partial';
    return stage.state === 'full' ? 'full' : 'idle';
};

/** A fábrica em quatro colunas; em cada uma, a ordem segue a cadeia de produção. */
export function buildFactoryColumns(context: FlowContext): FactoryColumnsData {
    const flow = buildFactoryFlow(context);
    const bottleneck = findBottleneck(flow);
    const ordered = [...flow.stages].sort((a, b) => a.column - b.column || a.row - b.row)
        .map(stage => ({ ...stage, signal: getSignal(stage, bottleneck) }));
    return {
        flow, bottleneck,
        zones: FACTORY_ZONES.map(zone => ({ ...zone, stages: ordered.filter(stage => getStageZone(stage) === zone.id) }))
    };
}

export interface LineFlow {
    inputs: Array<{ itemId: string; perSecond: number }>;
    outputs: Array<{ itemId: string; perSecond: number }>;
}

/** O que a linha gasta e faz por segundo no ritmo `rate` (0 a 1), com nível e módulos. */
export function getLineFlow(node: MachineNode, rate = 1): LineFlow {
    const recipe = RECIPES.find(r => r.id === node.recipeId);
    if (!recipe) return { inputs: [], outputs: [] };
    const effects = getLineEffects(node);
    const cycles = (node.count * (getNodeMachine(node)?.speedMultiplier ?? 1) * effects.speed * rate) / recipe.time;
    const list = (items: Record<string, number>, bonus = 1) =>
        Object.entries(items).map(([itemId, amount]) => ({ itemId, perSecond: amount * cycles * bonus }));
    return { inputs: list(recipe.inputs), outputs: list(recipe.outputs, 1 + effects.productivity) };
}
