import React from 'react';
import mysteriousEntityImg from '../assets/npc/mysterious_entity.webp';
import { getNextAscensionMilestone } from '../engine/ascensionMilestones';
import {
    MYSTERIOUS_ENTITY_NAME,
    MYSTERIOUS_ENTITY_ROLE,
    getMysteriousEntityDialogue,
    getMysteriousEntityStage,
    type MysteriousEntityContext,
} from '../engine/mysteriousEntity';

export interface MysteriousEntityPanelProps {
    ascensions: number;
    context?: MysteriousEntityContext;
}

const normalizeAsc = (value: number): number =>
    typeof value === 'number' && Number.isFinite(value) && value > 0
        ? Math.floor(value)
        : 0;

export const MysteriousEntityPanel: React.FC<MysteriousEntityPanelProps> = ({
    ascensions,
    context = 'ascension',
}) => {
    const safeAsc = normalizeAsc(ascensions);
    const stage = getMysteriousEntityStage(safeAsc);
    const dialogue = getMysteriousEntityDialogue(safeAsc, context);
    const nextMilestone = getNextAscensionMilestone(safeAsc);

    return (
        <div
            data-testid="mysterious-entity-panel"
            className="bg-stone-950 border border-stone-700 rounded p-3.5 flex flex-col sm:flex-row gap-3.5 items-center sm:items-start tabular-nums"
        >
            <img
                src={mysteriousEntityImg}
                alt={MYSTERIOUS_ENTITY_NAME}
                className="w-20 h-20 rounded border border-amber-700/70 object-cover object-top shrink-0 bg-stone-900"
            />
            <div className="flex-1 min-w-0 space-y-1.5 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h4 className="text-sm font-bold text-stone-100">{MYSTERIOUS_ENTITY_NAME}</h4>
                    <span
                        data-testid="mysterious-entity-stage"
                        className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-amber-400"
                    >
                        {stage.title}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-stone-300">
                        Asc. {safeAsc}
                    </span>
                </div>
                <p className="text-[11px] text-stone-400">{MYSTERIOUS_ENTITY_ROLE}</p>
                <p
                    data-testid="mysterious-entity-dialogue"
                    className="text-xs text-stone-200 leading-relaxed italic border-l-2 border-amber-700/60 pl-2.5 text-left"
                >
                    “{dialogue}”
                </p>
                <div
                    data-testid="mysterious-entity-next-seal"
                    className="text-[11px] text-stone-400 pt-0.5"
                >
                    {nextMilestone ? (
                        <>
                            Próximo marco: <strong className="text-amber-400">Asc. {nextMilestone.ascension} — {nextMilestone.title}</strong>
                        </>
                    ) : (
                        <strong className="text-emerald-400">Todos os selos de Ascensão foram despertados.</strong>
                    )}
                </div>
            </div>
        </div>
    );
};
