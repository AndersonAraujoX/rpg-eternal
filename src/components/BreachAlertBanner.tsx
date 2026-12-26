import React from 'react';
import { AlertTriangle, Clock } from 'lucide-react';
import { SEDATIVES_BY_SEVERITY, type BreachSeverity, type ContainmentBreachEvent } from '../engine/containmentBreach';

export interface BreachAlertBannerProps {
    breach: ContainmentBreachEvent | null | undefined;
    onSedate: () => void;
    onSendTaskForce: () => void;
    sedativesAvailable?: number;
    partyPower?: number;
}

const SEVERITY_META: Record<BreachSeverity, { label: string; containerClass: string; badgeClass: string }> = {
    code_red: {
        label: 'CODE RED',
        containerClass: 'bg-red-950 border-red-500 text-red-200',
        badgeClass: 'bg-red-600 text-stone-100'
    },
    code_orange: {
        label: 'CODE ORANGE',
        containerClass: 'bg-stone-900 border-amber-600 text-stone-100',
        badgeClass: 'bg-amber-600 text-stone-950'
    },
    code_yellow: {
        label: 'CODE YELLOW',
        containerClass: 'bg-stone-900 border-yellow-500 text-yellow-200',
        badgeClass: 'bg-amber-600 text-stone-950'
    }
};

const formatCountdown = (seconds: number): string => {
    const safe = Math.max(0, Math.floor(seconds));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
};

export const BreachAlertBanner: React.FC<BreachAlertBannerProps> = ({
    breach,
    onSedate,
    onSendTaskForce,
    sedativesAvailable,
    partyPower
}) => {
    if (!breach || breach.neutralized || breach.failed) {
        return null;
    }

    const meta = SEVERITY_META[breach.severity] || SEVERITY_META.code_red;
    const requiredSedatives = SEDATIVES_BY_SEVERITY[breach.severity] ?? 1;
    const hasEnoughSedatives = sedativesAvailable === undefined || sedativesAvailable >= requiredSedatives;
    const hasEnoughPower = partyPower === undefined || partyPower >= breach.threatPower;

    return (
        <div
            role="alert"
            aria-live="assertive"
            className={`w-full border-b-2 px-4 py-2.5 ${meta.containerClass}`}
        >
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${meta.badgeClass}`}>
                                {meta.label}
                            </span>
                            <span className="font-bold text-sm truncate">
                                Brecha de Contenção: {breach.anomalyName}
                            </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs opacity-90 tabular-nums mt-0.5 flex-wrap">
                            <span className="inline-flex items-center gap-1" role="timer">
                                <Clock className="w-3.5 h-3.5" />
                                {formatCountdown(breach.timeRemainingSeconds)}
                            </span>
                            <span>Setor: {breach.targetSector}</span>
                            <span>Ameaça: {breach.threatPower.toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                        type="button"
                        onClick={onSedate}
                        className={`px-3 py-1.5 rounded text-xs font-bold transition-colors border ${hasEnoughSedatives
                            ? 'bg-amber-600 hover:bg-amber-500 border-amber-500 text-stone-950'
                            : 'bg-stone-800 hover:bg-stone-700 border-stone-600 text-stone-300'
                            }`}
                    >
                        Sedar (Alquimia)
                        {sedativesAvailable !== undefined && ` (${sedativesAvailable}/${requiredSedatives})`}
                    </button>
                    <button
                        type="button"
                        onClick={onSendTaskForce}
                        className={`px-3 py-1.5 rounded text-xs font-bold transition-colors border ${hasEnoughPower
                            ? 'bg-red-700 hover:bg-red-600 border-red-400 text-stone-100'
                            : 'bg-stone-800 hover:bg-stone-700 border-stone-600 text-stone-300'
                            }`}
                    >
                        Força-Tarefa
                    </button>
                </div>
            </div>
        </div>
    );
};
