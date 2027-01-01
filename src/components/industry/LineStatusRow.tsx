import React from 'react';
import type { LineStatus } from '../../engine/industry';
import { describeLineStatus, type LineFix } from '../../engine/industryDiagnosis';
import { FixButton } from './FixButton';

interface LineStatusRowProps {
    status?: LineStatus;
    fix: LineFix | null;
    gold: number;
    inventory: Record<string, number>;
    onFix: (fix: Exclude<LineFix, { kind: 'blocked' }>) => void;
}

/** Ritmo real da linha, o que a segura e a compra que resolve. */
export const LineStatusRow: React.FC<LineStatusRowProps> = ({ status, fix, gold, inventory, onFix }) => {
    if (!status) return null;
    const percent = Math.round(status.rate * 100);
    const slow = status.reason === 'input' || status.reason === 'power';

    return (
        <div data-testid="line-status" className="mt-2 text-[11px] tabular-nums">
            <div className="flex items-baseline justify-between gap-2">
                <span className={slow ? 'text-amber-400 font-bold' : 'text-stone-300'}>{describeLineStatus(status)}</span>
                <span className="text-stone-400">{percent}%</span>
            </div>
            <div className="mt-1 h-1 bg-stone-800 rounded overflow-hidden" aria-hidden>
                <div className="h-full bg-amber-600" style={{ width: `${percent}%` }} />
            </div>
            {fix?.kind === 'blocked' && <p className="mt-1.5 text-stone-400">{fix.label}</p>}
            {fix && fix.kind !== 'blocked' && <FixButton fix={fix} gold={gold} inventory={inventory} onFix={onFix} />}
        </div>
    );
};
