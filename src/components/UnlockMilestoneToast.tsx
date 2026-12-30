import React from 'react';
import { Sparkles, X, ArrowRight } from 'lucide-react';
import type { UnlockMilestoneNotice } from '../engine/unlockNotifications';

export interface UnlockMilestoneToastProps {
    notice: UnlockMilestoneNotice | null;
    onDismiss: () => void;
    onOpenJourney?: () => void;
}

export const UnlockMilestoneToast: React.FC<UnlockMilestoneToastProps> = ({
    notice,
    onDismiss,
    onOpenJourney,
}) => {
    if (!notice) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            data-testid="unlock-milestone-toast"
            className="fixed bottom-4 right-4 z-50 w-full max-w-sm bg-stone-900 border-2 border-amber-500 rounded p-3 text-stone-100 tabular-nums"
        >
            <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded bg-stone-950 border border-stone-700 text-amber-400 shrink-0">
                    <Sparkles size={16} aria-hidden />
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-amber-400">
                            Novo Marco Desbloqueado
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-950 border border-stone-700 text-stone-300 shrink-0">
                            {notice.eraLabel}
                        </span>
                    </div>
                    <h4 className="text-sm font-bold text-stone-100 truncate mt-0.5">{notice.name}</h4>
                    <p className="text-xs text-stone-400 mt-0.5">{notice.description}</p>
                    {onOpenJourney && (
                        <button
                            type="button"
                            onClick={() => {
                                onOpenJourney();
                                onDismiss();
                            }}
                            className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 text-[11px] font-bold transition-colors"
                        >
                            <span>Ver Jornada</span>
                            <ArrowRight size={12} aria-hidden />
                        </button>
                    )}
                </div>
                <button
                    type="button"
                    aria-label="Dispensar"
                    onClick={onDismiss}
                    className="text-stone-400 hover:text-stone-100 transition-colors shrink-0"
                >
                    <X size={14} aria-hidden />
                </button>
            </div>
        </div>
    );
};
