import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { PowerDestination, PowerRecommendation } from '../engine/powerAdvisor';

const DESTINATION_LABELS: Record<PowerDestination, string> = {
    forge: 'Forja',
    runes: 'Runas',
    elemental_resonance: 'Ressonância',
    void_infusion: 'Infusão',
    relic_chamber: 'Relíquias',
    class_mastery: 'Maestria',
    arsenal: 'Arsenal',
    synergy_protocols: 'Protocolos',
    prestige: 'Árvore Eterna',
    shop: 'Loja de Almas'
};

interface PowerAdvisorListProps {
    recommendations: ReadonlyArray<PowerRecommendation>;
    onOpen: (destination: PowerDestination) => void;
    /** Tela já aberta: a recomendação dela não precisa de botão */
    current?: PowerDestination;
}

/** As ações do Diagnóstico de Poder, da mais forte para a mais fraca. */
export const PowerAdvisorList: React.FC<PowerAdvisorListProps> = ({ recommendations, onOpen, current }) => {
    if (recommendations.length === 0) {
        return (
            <p data-testid="power-advisor-empty" className="py-1 text-[11px] text-stone-400">
                Nenhum investimento disponível agora. Junte recursos e volte aqui.
            </p>
        );
    }
    return (
        <ol className="divide-y divide-stone-800 tabular-nums">
            {recommendations.map((r, index) => (
                <li key={r.id} data-testid={`power-advice-${r.id}`} className="py-1.5 flex items-center gap-2">
                    <span className="w-4 shrink-0 text-xs font-bold text-stone-400">{index + 1}</span>
                    <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                            <span className="text-xs font-bold text-stone-100">{r.title}</span>
                            <span className="text-[11px] font-semibold text-emerald-400">{r.estimatedImpactLabel}</span>
                        </div>
                        <p className="text-[11px] leading-snug text-stone-400">{r.reason}</p>
                    </div>
                    {r.targetDestination === current ? (
                        <span className="shrink-0 px-2 py-1.5 text-[11px] text-stone-400">Nesta aba</span>
                    ) : (
                        <button
                            type="button"
                            aria-label={`Abrir ${DESTINATION_LABELS[r.targetDestination]}: ${r.title}`}
                            onClick={() => onOpen(r.targetDestination)}
                            className="shrink-0 px-2 py-1.5 rounded border border-stone-600 bg-stone-800 hover:bg-stone-700 text-[11px] font-bold text-stone-100 flex items-center gap-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                        >
                            {DESTINATION_LABELS[r.targetDestination]}
                            <ArrowRight size={12} aria-hidden />
                        </button>
                    )}
                </li>
            ))}
        </ol>
    );
};
