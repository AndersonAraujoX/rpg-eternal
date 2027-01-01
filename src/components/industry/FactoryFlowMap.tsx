import React, { useMemo, useState } from 'react';
import { Workflow } from 'lucide-react';
import { buildFactoryFlow, findBottleneck, getFlowChain, type FlowContext, type FlowLink, type FlowStage, type FlowState } from '../../engine/industryFlow';
import type { LineFix } from '../../engine/industryDiagnosis';
import { LineStatusRow } from './LineStatusRow';

const CARD_WIDTH = 148;
const CARD_HEIGHT = 46;
const COLUMN_STEP = CARD_WIDTH + 52;
const ROW_STEP = CARD_HEIGHT + 12;
const PADDING = 8;

interface FactoryFlowMapProps extends FlowContext {
    gold: number;
    getFix: (nodeId: string) => LineFix | null;
    onFix: (fix: Exclude<LineFix, { kind: 'blocked' }>) => void;
}

const CARD_STYLE: Record<FlowState, string> = {
    full: 'border-emerald-600',
    slow: 'border-amber-600',
    stopped: 'border-red-600',
    waiting: 'border-stone-600',
    stock: 'border-stone-600 border-dashed',
    missing: 'border-red-600 border-dashed'
};
const LINK_STYLE: Record<FlowLink['state'], string> = { flowing: 'stroke-emerald-500', short: 'stroke-red-500', idle: 'stroke-stone-600' };

const describeStage = (stage: FlowStage): string => {
    if (stage.state === 'stock') return 'Sai do estoque';
    if (stage.state === 'missing') return 'Ninguém produz';
    if (stage.state === 'waiting') return 'Espera a luta';
    if (stage.machines === 0) return stage.state === 'full' ? 'Abastecido' : 'Sem estoque';
    return `${stage.machines.toLocaleString('pt-BR')} máq. · ${Math.round(stage.rate * 100)}%`;
};

const place = (stage: FlowStage) => ({ x: PADDING + stage.column * COLUMN_STEP, y: PADDING + stage.row * ROW_STEP });

/** A fábrica como rede: cada cartão é um produto e cada linha é o material que passa. */
export const FactoryFlowMap: React.FC<FactoryFlowMapProps> = ({ nodes, lineStatus, researchItems, arsenal, inventory, gold, getFix, onFix }) => {
    const [selected, setSelected] = useState<string | null>(null);
    const flow = useMemo(
        () => buildFactoryFlow({ nodes, lineStatus, researchItems, arsenal, inventory }),
        [nodes, lineStatus, researchItems, arsenal, inventory]
    );
    if (flow.stages.length === 0) return null;

    const current = flow.stages.find(s => s.id === selected);
    const chain = current ? getFlowChain(flow, current.id) : null;
    const bottleneck = findBottleneck(flow);
    const shown = current?.nodeIds.length ? current : bottleneck;
    const byId = new Map(flow.stages.map(s => [s.id, s]));
    const width = PADDING * 2 + flow.columns * COLUMN_STEP - (COLUMN_STEP - CARD_WIDTH);
    const height = PADDING * 2 + flow.rows * ROW_STEP - (ROW_STEP - CARD_HEIGHT);

    return (
        <section data-testid="factory-flow" className="bg-stone-900 border border-stone-700 rounded p-4 space-y-3 text-xs tabular-nums">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-bold text-stone-200"><Workflow size={15} aria-hidden /> Fluxo da fábrica</h3>
                <span className="text-[11px] text-stone-400">Clique em um produto para ver a cadeia dele</span>
            </div>
            <div className="overflow-auto custom-scrollbar max-h-[340px] bg-stone-950 border border-stone-700 rounded">
                <div className="relative" style={{ width, height }}>
                    <svg className="absolute inset-0 pointer-events-none" width={width} height={height} aria-hidden>
                        {flow.links.map(link => {
                            const a = place(byId.get(link.from)!);
                            const b = place(byId.get(link.to)!);
                            const x1 = a.x + CARD_WIDTH;
                            const y1 = a.y + CARD_HEIGHT / 2;
                            const y2 = b.y + CARD_HEIGHT / 2;
                            const faded = chain !== null && !(chain.has(link.from) && chain.has(link.to));
                            return (
                                <path
                                    key={link.id}
                                    d={`M${x1} ${y1} C${x1 + 26} ${y1} ${b.x - 26} ${y2} ${b.x} ${y2}`}
                                    fill="none" strokeWidth={1.5} opacity={faded ? 0.12 : 0.85}
                                    className={`${LINK_STYLE[link.state]} ${link.state === 'flowing' ? 'factory-flow-line' : ''}`}
                                />
                            );
                        })}
                    </svg>
                    {flow.stages.map(stage => {
                        const { x, y } = place(stage);
                        return (
                            <button
                                key={stage.id}
                                type="button"
                                data-testid={`flow-stage-${stage.id}`}
                                data-state={stage.state}
                                aria-pressed={stage.id === selected}
                                title={stage.name}
                                onClick={() => setSelected(id => id === stage.id ? null : stage.id)}
                                style={{ left: x, top: y, width: CARD_WIDTH, height: CARD_HEIGHT }}
                                className={`absolute px-2 text-left rounded border bg-stone-900 hover:bg-stone-800 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300 ${CARD_STYLE[stage.state]} ${stage.id === selected ? 'bg-stone-800' : ''} ${chain && !chain.has(stage.id) ? 'opacity-30' : ''}`}
                            >
                                <span className="block truncate text-[11px] font-bold text-stone-100">{stage.name}</span>
                                <span className={`block text-[10px] ${stage.state === 'missing' || stage.state === 'stopped' ? 'text-red-400' : stage.state === 'slow' ? 'text-amber-400' : 'text-stone-400'}`}>{describeStage(stage)}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
            {shown ? (
                <div data-testid="flow-detail" className="bg-stone-950 border border-stone-700 rounded px-3 py-2">
                    <span className="font-bold text-stone-200">{shown === bottleneck ? 'Gargalo: ' : ''}{shown.name}</span>
                    <LineStatusRow status={lineStatus[shown.nodeIds[0]]} fix={getFix(shown.nodeIds[0])} gold={gold} onFix={onFix} />
                </div>
            ) : <p className="text-[11px] text-emerald-400">Nenhum gargalo: todas as linhas estão no ritmo máximo.</p>}
        </section>
    );
};
