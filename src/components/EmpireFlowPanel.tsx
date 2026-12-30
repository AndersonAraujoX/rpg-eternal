import React from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { diagnoseEmpireFlow, type EmpireFlowInput, type EmpireFlowNode } from '../engine/empireFlow';

export interface EmpireFlowPanelProps {
    input?: EmpireFlowInput | null;
    onNavigate?: (destination: string) => void;
}

const NODE_STYLE: Record<EmpireFlowNode['status'], string> = {
    active: 'bg-stone-950 border-emerald-700 text-stone-100',
    bottleneck: 'bg-stone-950 border-amber-500 text-stone-100',
    locked: 'bg-stone-950 border-stone-800 text-stone-500',
};

const STATUS_LABEL: Record<EmpireFlowNode['status'], string> = {
    active: 'Ativo',
    bottleneck: 'Gargalo',
    locked: 'Bloqueado',
};

export const EmpireFlowPanel: React.FC<EmpireFlowPanelProps> = ({ input, onNavigate }) => {
    const diagnosis = diagnoseEmpireFlow(input);
    const { nodes, bottleneck, completedCount } = diagnosis;

    return (
        <section
            data-testid="empire-flow-panel"
            className="bg-stone-900 border border-stone-700 rounded p-4 space-y-3 tabular-nums"
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h3 className="text-sm font-bold text-stone-100">Fluxo do Império</h3>
                    <p className="text-[11px] text-stone-400">
                        Como suas Eras se alimentam e o que destrava o próximo salto
                    </p>
                </div>
                <span className="px-2 py-0.5 rounded bg-stone-950 border border-stone-700 text-[11px] font-bold text-stone-200">
                    {completedCount}/{nodes.length} Eras ativas
                </span>
            </div>

            {/* Diagnóstico direto do gargalo atual */}
            <div
                data-testid="empire-flow-bottleneck"
                className={`p-3 rounded border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    bottleneck.severity === 'ready'
                        ? 'bg-stone-950 border-emerald-700'
                        : 'bg-stone-950 border-amber-500'
                }`}
            >
                <div className="flex items-start gap-2.5 min-w-0">
                    {bottleneck.severity === 'ready' ? (
                        <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" aria-hidden />
                    ) : (
                        <AlertTriangle size={16} className="text-amber-400 shrink-0 mt-0.5" aria-hidden />
                    )}
                    <div className="min-w-0">
                        <div className="text-xs font-bold text-stone-100">{bottleneck.title}</div>
                        <p className="text-[11px] text-stone-400 mt-0.5">{bottleneck.reason}</p>
                    </div>
                </div>
                {onNavigate && (
                    <button
                        type="button"
                        data-testid="empire-flow-cta"
                        onClick={() => onNavigate(bottleneck.targetDestination)}
                        className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
                    >
                        <span>{bottleneck.actionLabel}</span>
                        <ArrowRight size={13} aria-hidden />
                    </button>
                )}
            </div>

            {/* Diagrama enxuto das 5 etapas */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-stretch">
                {nodes.map((node, index) => (
                    <div key={node.id} className="flex items-center gap-1.5">
                        <div
                            data-testid={`empire-flow-node-${node.id}`}
                            data-status={node.status}
                            className={`flex-1 h-full rounded border p-2.5 flex flex-col justify-between gap-1 ${NODE_STYLE[node.status]}`}
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold truncate">{node.label}</span>
                                {node.status === 'active' && <CheckCircle2 size={12} className="text-emerald-400 shrink-0" aria-hidden />}
                                {node.status === 'bottleneck' && <AlertTriangle size={12} className="text-amber-400 shrink-0" aria-hidden />}
                                {node.status === 'locked' && <Lock size={12} className="text-stone-500 shrink-0" aria-hidden />}
                            </div>
                            <p className="text-[10px] text-stone-400 leading-tight">{node.feedsNext}</p>
                            <span
                                className={`text-[10px] font-bold ${
                                    node.status === 'active'
                                        ? 'text-emerald-400'
                                        : node.status === 'bottleneck'
                                            ? 'text-amber-400'
                                            : 'text-stone-500'
                                }`}
                            >
                                {STATUS_LABEL[node.status]}
                            </span>
                        </div>
                        {index < nodes.length - 1 && (
                            <ArrowRight size={12} className="text-stone-600 hidden sm:block shrink-0" aria-hidden />
                        )}
                    </div>
                ))}
            </div>
        </section>
    );
};
