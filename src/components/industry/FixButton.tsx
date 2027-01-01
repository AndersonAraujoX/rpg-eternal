import React from 'react';
import { Wrench } from 'lucide-react';
import { hasParts } from '../../engine/industry';
import type { LineFix } from '../../engine/industryDiagnosis';
import { PriceTag } from './PriceTag';

interface FixButtonProps {
    fix: Exclude<LineFix, { kind: 'blocked' }>;
    gold: number;
    inventory: Record<string, number>;
    onFix: (fix: Exclude<LineFix, { kind: 'blocked' }>) => void;
}

/** A compra que resolve um gargalo, com o preço. */
export const FixButton: React.FC<FixButtonProps> = ({ fix, gold, inventory, onFix }) => (
    <button
        type="button" onClick={() => onFix(fix)} disabled={gold < fix.cost || !hasParts(fix.parts, inventory)}
        className="mt-1.5 flex w-full flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded border border-amber-600 bg-stone-800 px-2 py-1 text-[11px] font-bold text-stone-100 transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
        <span className="inline-flex items-center gap-1"><Wrench size={12} className="shrink-0" aria-hidden />{fix.label}</span>
        <PriceTag price={fix.cost} parts={fix.parts} gold={gold} inventory={inventory} />
    </button>
);
