import React from 'react';
import type { LinePriority, LineStatus } from '../../engine/industry';
import { describeLineStatus, type LineFix } from '../../engine/industryDiagnosis';

interface LineStatusRowProps {
    status?: LineStatus;
    fix: LineFix | null;
    gold: number;
    onFix: (fix: Exclude<LineFix, { kind: 'blocked' }>) => void;
}

/** Ritmo real da linha, o que a segura e a compra que resolve. */
export const LineStatusRow: React.FC<LineStatusRowProps> = ({ status, fix, gold, onFix }) => {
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
            {fix && fix.kind !== 'blocked' && (
                <button
                    onClick={() => onFix(fix)}
                    disabled={gold < fix.cost}
                    className="mt-1.5 w-full bg-stone-800 hover:bg-stone-700 border border-amber-600 text-stone-100 py-1.5 px-2 rounded font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    {fix.label} ({fix.cost.toLocaleString('pt-BR')}g)
                </button>
            )}
        </div>
    );
};

const PRIORITIES: Array<{ id: LinePriority; label: string }> = [
    { id: 'high', label: 'Alta' },
    { id: 'normal', label: 'Normal' },
    { id: 'low', label: 'Baixa' }
];

export const LinePriorityPicker: React.FC<{ value?: LinePriority; onChange: (value: LinePriority) => void }> = ({ value = 'normal', onChange }) => (
    <div role="group" aria-label="Prioridade de material" className="mt-2 flex items-center justify-between gap-2 text-[11px]">
        <span className="text-stone-400">Prioridade</span>
        <div className="flex rounded border border-stone-700 overflow-hidden">
            {PRIORITIES.map(p => (
                <button
                    key={p.id}
                    aria-pressed={value === p.id}
                    onClick={() => onChange(p.id)}
                    className={`px-2 py-1 transition-colors ${value === p.id ? 'bg-stone-700 text-stone-100 font-bold' : 'bg-stone-900 text-stone-400 hover:text-stone-100'}`}
                >
                    {p.label}
                </button>
            ))}
        </div>
    </div>
);
