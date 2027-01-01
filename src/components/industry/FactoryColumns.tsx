import React, { useMemo, useState } from 'react';
import { getFlowChain, type FlowContext } from '../../engine/industryFlow';
import { buildFactoryColumns, type StageSignal, type ZonedStage } from '../../engine/industryZones';
import type { LineFix } from '../../engine/industryDiagnosis';
import { LineStatusRow } from './LineStatusRow';

interface FactoryColumnsProps extends FlowContext {
    gold: number;
    getFix: (nodeId: string) => LineFix | null;
    onFix: (fix: Exclude<LineFix, { kind: 'blocked' }>) => void;
}

const SIGNAL_BAR: Record<StageSignal, string> = {
    full: 'bg-emerald-500', partial: 'bg-amber-500', bottleneck: 'bg-red-500', idle: 'bg-stone-600'
};
const SIGNAL_TEXT: Record<StageSignal, string> = {
    full: 'text-stone-400', partial: 'text-amber-400', bottleneck: 'text-red-400', idle: 'text-stone-400'
};

const describeStage = (stage: ZonedStage): string => {
    if (stage.state === 'stock') return 'Sai do estoque';
    if (stage.state === 'missing') return 'Ninguém produz';
    if (stage.state === 'waiting') return 'Espera a luta';
    if (stage.machines === 0) return stage.state === 'full' ? 'Abastecido' : 'Sem estoque';
    return `×${stage.machines.toLocaleString('pt-BR')}, ${Math.round(stage.rate * 100)}%`;
};

/** A fábrica em quatro colunas, da extração à saída. Clicar num cartão destaca a cadeia dele. */
export const FactoryColumns: React.FC<FactoryColumnsProps> = ({ nodes, lineStatus, researchItems, arsenal, inventory, gold, getFix, onFix }) => {
    const [selected, setSelected] = useState<string | null>(null);
    const { flow, zones, bottleneck } = useMemo(
        () => buildFactoryColumns({ nodes, lineStatus, researchItems, arsenal, inventory }),
        [nodes, lineStatus, researchItems, arsenal, inventory]
    );
    const current = flow.stages.find(s => s.id === selected);
    const chain = current ? getFlowChain(flow, current.id) : null;
    const shown = current?.nodeIds.length ? current : bottleneck;

    return (
        <div data-testid="factory-flow" className="space-y-3 text-xs tabular-nums">
            {shown ? (
                <div data-testid="flow-detail" className="bg-stone-950 border border-stone-700 rounded px-3 py-2">
                    <span className="font-bold text-stone-200">{shown.id === bottleneck?.id ? 'Gargalo: ' : ''}{shown.name}</span>
                    <LineStatusRow status={lineStatus[shown.nodeIds[0]]} fix={getFix(shown.nodeIds[0])} gold={gold} inventory={inventory} onFix={onFix} />
                </div>
            ) : flow.stages.length > 0 && <p className="text-emerald-400">Nenhum gargalo: todas as linhas estão no ritmo máximo.</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {zones.map(zone => (
                    <section key={zone.id} data-testid={`zone-${zone.id}`} className="min-w-0">
                        <h4 className="mb-1.5 border-b border-stone-700 pb-1 font-bold text-stone-300">{zone.title}</h4>
                        {zone.stages.length === 0 && <p className="text-[11px] text-stone-400">Nenhuma linha aqui.</p>}
                        <div className="space-y-1.5">
                            {zone.stages.map(stage => (
                                <button
                                    key={stage.id}
                                    type="button"
                                    data-testid={`flow-stage-${stage.id}`}
                                    data-state={stage.state}
                                    data-signal={stage.signal}
                                    aria-pressed={stage.id === selected}
                                    onClick={() => setSelected(id => id === stage.id ? null : stage.id)}
                                    className={`flex w-full min-w-0 overflow-hidden rounded border text-left transition-colors hover:bg-stone-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300 ${stage.id === selected ? 'border-stone-400 bg-stone-800' : 'border-stone-700 bg-stone-950'} ${chain && !chain.has(stage.id) ? 'opacity-30' : ''}`}
                                >
                                    <span className={`w-1 shrink-0 ${SIGNAL_BAR[stage.signal]}`} aria-hidden />
                                    <span className="min-w-0 px-2 py-1.5">
                                        <span className="block text-[11px] font-bold leading-tight text-stone-100">{stage.name}</span>
                                        <span className={`block text-[11px] ${SIGNAL_TEXT[stage.signal]}`}>{describeStage(stage)}</span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
};
