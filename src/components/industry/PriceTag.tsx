import React from 'react';
import type { MachineParts } from '../../engine/industry';
import { ItemBadge } from './ItemBadge';

interface PriceTagProps {
    price: number;
    parts?: MachineParts;
    gold: number;
    inventory: Record<string, number>;
}

const amount = (value: number): string => value.toLocaleString('pt-BR');

/** Ouro e peças de uma compra; o que falta aparece em vermelho, com quanto já há no estoque. */
export const PriceTag: React.FC<PriceTagProps> = ({ price, parts = {}, gold, inventory }) => (
    <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[10px] font-bold tabular-nums">
        <span className={gold < price ? 'text-red-400' : 'text-yellow-400'}>{amount(price)}g</span>
        {Object.entries(parts).map(([itemId, needed]) => {
            const owned = Math.floor(inventory[itemId] || 0);
            const short = owned < needed;
            return (
                <span key={itemId} data-testid={`part-${itemId}`} className={`inline-flex items-center gap-1 ${short ? 'text-red-400' : 'text-stone-200'}`}>
                    <ItemBadge itemId={itemId} />{short ? `${amount(owned)}/${amount(needed)}` : amount(needed)}
                </span>
            );
        })}
    </span>
);
