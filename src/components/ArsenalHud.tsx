import React from 'react';
import { Atom, Crosshair, Shield, Syringe, type LucideIcon } from 'lucide-react';
import {
    ARSENAL_LINES, INITIAL_ARSENAL, formatArsenalTime, getArsenalStatus, type ArsenalLineId, type ArsenalState
} from '../engine/arsenal';

const ICONS: Record<ArsenalLineId, LucideIcon> = { ammo: Crosshair, adrenaline: Syringe, shield: Shield, nuclear: Atom };

/** Abaixo disto o tempo restante aparece na própria barra */
const LOW_STOCK_SECONDS = 120;

export interface ArsenalHudProps {
    arsenal?: ArsenalState;
    inventory: Record<string, number>;
    /** Saldo do item por segundo real, já com o gasto do Arsenal */
    netPerSecond: (itemId: string) => number;
    fighting: boolean;
    onOpen: () => void;
}

/** Linhas do Arsenal ligadas, na barra de combate: acesas, acabando ou sem estoque. */
export const ArsenalHud: React.FC<ArsenalHudProps> = ({ arsenal = INITIAL_ARSENAL, inventory, netPerSecond, fighting, onOpen }) => {
    const lines = ARSENAL_LINES.filter(line => arsenal.enabled.includes(line.id));
    if (lines.length === 0) return null;

    return (
        <button
            type="button"
            data-testid="arsenal-hud"
            onClick={onOpen}
            title="Abrir o Arsenal na Indústria"
            className="mt-1 flex flex-wrap justify-center gap-1 text-[10px] font-semibold tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
        >
            {lines.map(line => {
                const Icon = ICONS[line.id];
                const { status, secondsLeft = 0 } = getArsenalStatus(
                    line, arsenal, inventory[line.itemId] || 0, netPerSecond(line.itemId), fighting
                );
                const low = status === 'draining' && secondsLeft < LOW_STOCK_SECONDS;
                const style = status === 'dry' ? 'bg-red-950 border-red-600 text-red-200'
                    : status === 'waiting' ? 'bg-stone-950 border-stone-700 text-stone-400'
                    : low ? 'bg-stone-950 border-yellow-500 text-yellow-400'
                    : 'bg-stone-950 border-amber-600 text-stone-100';
                return (
                    <span key={line.id} data-testid={`arsenal-hud-${line.id}`} data-status={status} className={`flex items-center gap-1 px-1.5 py-0.5 rounded border ${style}`}>
                        <Icon size={11} aria-hidden />
                        {line.shortName}{status === 'dry' ? ': sem estoque' : low ? `: ${formatArsenalTime(secondsLeft)}` : ''}
                    </span>
                );
            })}
        </button>
    );
};
