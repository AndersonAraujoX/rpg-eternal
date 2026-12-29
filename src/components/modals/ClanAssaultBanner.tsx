import React from 'react';
import { ShieldAlert } from 'lucide-react';
import {
    REINFORCEMENT_BONUS, formatAssaultTime, getDefenseBonus, getHoldChance, getReinforcementCost, getTerritoryDefense, type ClanAssault
} from '../../engine/clanAssault';
import { getDefenseOdds, getDefenseReward, type MobaBattleMode } from '../../engine/guildWarMoba';
import { getClanStyle } from '../../engine/clanStyles';
import type { Territory } from '../../engine/types';
import { formatNumber } from '../../utils';

interface ClanAssaultBannerProps {
    assault: ClanAssault;
    territory: Territory;
    guildDefense: number;
    gold: number;
    onReinforce: () => void;
    partyPower: number;
    /** Batalha em andamento, se houver */
    battle: MobaBattleMode | null;
    onDefend?: () => void;
}

export function ClanAssaultBanner({ assault, territory, guildDefense, gold, onReinforce, partyPower, battle, onDefend }: ClanAssaultBannerProps) {
    const chance = Math.round(getHoldChance(territory, assault, guildDefense) * 100);
    const defense = getTerritoryDefense(territory, guildDefense, assault.reinforced);
    const cost = getReinforcementCost(territory);
    const odds = getDefenseOdds(partyPower, { power: assault.power, bonus: getDefenseBonus(territory, guildDefense, assault.reinforced) });
    const style = getClanStyle(assault.clan);

    if (battle === 'defense') return null;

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
                    Ataque {formatNumber(assault.power)} contra defesa {formatNumber(defense)} · {chance}% de resistir sem você
                </p>
                <p className="text-xs text-stone-300">
                    {battle === 'siege'
                        ? 'Sua equipe está em outra batalha: termine-a a tempo de defender, ou a guarnição luta sozinha.'
                        : `Lutando você mesmo: chance ${odds}, com o dobro de XP e ${formatNumber(getDefenseReward(territory.difficulty).gold)} de ouro. Estilo ${style.name}: ${style.tip}`}
                </p>
            </div>
            {assault.reinforced ? (
                <span className="text-xs text-stone-300">Reforços a caminho</span>
            ) : (
                <button
                    type="button"
                    onClick={onReinforce}
                    disabled={gold < cost}
                    className="bg-stone-900 hover:bg-stone-800 border border-stone-700 disabled:text-stone-500 disabled:cursor-not-allowed text-stone-100 text-xs font-bold px-3 py-2 rounded transition-colors"
                >
                    Enviar reforços (+{REINFORCEMENT_BONUS * 100}%) · {formatNumber(cost)} de ouro
                </button>
            )}
            {onDefend && battle === null && (
                <button
                    type="button"
                    onClick={onDefend}
                    className="bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold px-3 py-2 rounded transition-colors"
                >
                    Defender agora
                </button>
            )}
        </section>
    );
}
