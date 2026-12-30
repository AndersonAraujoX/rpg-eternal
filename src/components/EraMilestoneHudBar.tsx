import React from 'react';
import { ArrowRight, Compass, Flag } from 'lucide-react';
import type { HudMilestoneSnapshot } from '../engine/hudMilestone';

export interface EraMilestoneHudBarProps {
    snapshot: HudMilestoneSnapshot;
    onNavigate: (targetModal: string) => void;
}

export const EraMilestoneHudBar: React.FC<EraMilestoneHudBarProps> = ({
    snapshot,
    onNavigate,
}) => {
    const { eraObjective, tacticalObjective } = snapshot;
    const isLaplace = tacticalObjective.advisor === 'laplace';
    const pct = Math.max(0, Math.min(100, Math.floor(Number.isFinite(eraObjective.progressPct) ? eraObjective.progressPct : 0)));

    return (
        <section
            aria-label="Próximo Marco da Era e Objetivo Tático"
            data-testid="era-milestone-hud-bar"
            className="bg-stone-900 border-b border-stone-700 px-2.5 py-1.5 flex flex-col lg:flex-row items-stretch lg:items-center gap-2 flex-shrink-0 tabular-nums"
        >
            {/* 1. Objetivo Principal de Era */}
            <div
                data-testid="hud-era-milestone"
                className="flex-1 min-w-0 bg-stone-950 border border-stone-700 rounded px-2.5 py-1.5 flex items-center justify-between gap-2.5"
            >
                <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-[11px] min-w-0">
                        <Flag size={12} className="text-amber-400 shrink-0" aria-hidden />
                        <span className="text-[10px] font-bold uppercase tracking-wide text-amber-400 shrink-0">
                            Marco da Era
                        </span>
                        <span className="font-bold text-stone-100 truncate">
                            {eraObjective.title}
                        </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-stone-400 min-w-0">
                        <span className="truncate">{eraObjective.requirementText}</span>
                        <span className="shrink-0 text-stone-300 font-semibold">{eraObjective.progressLabel}</span>
                    </div>
                    <div className="h-1 bg-stone-800 rounded overflow-hidden">
                        <div
                            className="h-full bg-amber-600"
                            style={{ width: `${pct}%` }}
                        />
                    </div>
                </div>

                <button
                    type="button"
                    data-testid="hud-era-action-btn"
                    onClick={() => onNavigate(eraObjective.targetModal)}
                    className="shrink-0 px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[11px] flex items-center gap-1 transition-colors"
                >
                    <span>{eraObjective.actionLabel}</span>
                    <ArrowRight size={12} aria-hidden />
                </button>
            </div>

            {/* 2. Objetivo Tático Curto (Ella / Laplace) */}
            <div
                data-testid="hud-tactical-objective"
                className="flex-1 min-w-0 bg-stone-950 border border-stone-700 rounded px-2.5 py-1.5 flex items-center justify-between gap-2.5"
            >
                <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-[11px] min-w-0">
                        <Compass
                            size={12}
                            className={isLaplace ? 'text-sky-400 shrink-0' : 'text-amber-400 shrink-0'}
                            aria-hidden
                        />
                        <span
                            className={`text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.2 rounded border shrink-0 ${
                                isLaplace
                                    ? 'bg-stone-900 border-sky-700 text-sky-300'
                                    : 'bg-stone-900 border-amber-700 text-amber-300'
                            }`}
                        >
                            {isLaplace ? 'Laplace' : 'Ella'}
                        </span>
                        <span className="font-bold text-stone-100 truncate">
                            {tacticalObjective.title}
                        </span>
                    </div>
                    <p className="text-[10px] text-stone-400 truncate">
                        {tacticalObjective.detail}
                    </p>
                </div>

                <button
                    type="button"
                    data-testid="hud-tactical-action-btn"
                    onClick={() => onNavigate(tacticalObjective.targetModal)}
                    className="shrink-0 px-2.5 py-1 rounded bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 font-bold text-[11px] flex items-center gap-1 transition-colors"
                >
                    <span>{tacticalObjective.actionLabel}</span>
                    <ArrowRight size={12} aria-hidden />
                </button>
            </div>
        </section>
    );
};
