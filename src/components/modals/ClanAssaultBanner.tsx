import React from 'react';
import { ShieldAlert } from 'lucide-react';
import {
    REINFORCEMENT_BONUS, formatAssaultTime, getHoldChance, getReinforcementCost, getTerritoryDefense, type ClanAssault
} from '../../engine/clanAssault';
import type { Territory } from '../../engine/types';
import { formatNumber } from '../../utils';

interface ClanAssaultBannerProps {
    assault: ClanAssault;
    territory: Territory;
    guildDefense: number;
    gold: number;
    onReinforce: () => void;
}

export function ClanAssaultBanner({ assault, territory, guildDefense, gold, onReinforce }: ClanAssaultBannerProps) {
    const chance = Math.round(getHoldChance(territory, assault, guildDefense) * 100);
    const defense = getTerritoryDefense(territory, guildDefense, assault.reinforced);
    const cost = getReinforcementCost(territory);

    return (
        <section
            data-testid="clan-assault-banner"
            aria-label="Ataque de clã"
            className="shrink-0 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-red-800 bg-stone-950 px-4 py-3 text-sm tabular-nums"
        >
            <ShieldAlert size={16} className="text-red-400 shrink-0" aria-hidden />
            <div className="flex-1 min-w-60">
                <p className="font-bold text-stone-100">
                    O clã {assault.clan} ataca {territory.name} em {formatAssaultTime(assault.remainingMs)}
                </p>
                <p className="text-xs text-stone-300">
                    Ataque {formatNumber(assault.power)} contra defesa {formatNumber(defense)} · {chance}% de chance de resistir
                </p>
            </div>
            {assault.reinforced ? (
                <span className="text-xs text-stone-300">Reforços a caminho</span>
            ) : (
                <button
                    type="button"
                    onClick={onReinforce}
                    disabled={gold < cost}
                    className="bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-500 disabled:cursor-not-allowed text-stone-950 text-xs font-bold px-3 py-2 rounded transition-colors"
                >
                    Enviar reforços (+{REINFORCEMENT_BONUS * 100}%) · {formatNumber(cost)} de ouro
                </button>
            )}
        </section>
    );
}
