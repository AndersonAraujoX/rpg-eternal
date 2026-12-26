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
        containerClass: 'bg-red-950/95 border-red-500 text-red-100',
        badgeClass: 'bg-red-600 text-white'
    },
    code_orange: {
        label: 'CODE ORANGE',
        containerClass: 'bg-orange-950/95 border-orange-500 text-orange-100',
        badgeClass: 'bg-orange-600 text-white'
    },
    code_yellow: {
        label: 'CODE YELLOW',
        containerClass: 'bg-yellow-950/95 border-yellow-500 text-yellow-100',
        badgeClass: 'bg-yellow-500 text-black'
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
            className={`w-full border-b-2 px-4 py-2.5 shadow-lg ${meta.containerClass}`}
        >
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                    <AlertTriangle className="w-5 h-5 shrink-0 animate-pulse" />
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black tracking-wider ${meta.badgeClass}`}>
                                {meta.label}
                            </span>
                            <span className="font-bold text-sm truncate">
                                Brecha de Contenção: {breach.anomalyName}
                            </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs opacity-90 font-mono mt-0.5 flex-wrap">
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
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors border ${hasEnoughSedatives
                            ? 'bg-emerald-700 hover:bg-emerald-600 border-emerald-400 text-white'
                            : 'bg-gray-800/80 hover:bg-gray-700 border-gray-600 text-gray-300'
                            }`}
                    >
                        🧪 Sedar (Alquimia)
                        {sedativesAvailable !== undefined && ` (${sedativesAvailable}/${requiredSedatives})`}
                    </button>
                    <button
                        type="button"
                        onClick={onSendTaskForce}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors border ${hasEnoughPower
                            ? 'bg-red-700 hover:bg-red-600 border-red-400 text-white'
                            : 'bg-gray-800/80 hover:bg-gray-700 border-gray-600 text-gray-300'
                            }`}
                    >
                        ⚔️ Força-Tarefa
                    </button>
                </div>
            </div>
        </div>
    );
};
