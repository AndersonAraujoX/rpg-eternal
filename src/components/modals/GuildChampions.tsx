import React from 'react';
import { Users } from 'lucide-react';
import {
    GUILD_ROLES, MAX_CHAMPIONS, describeRoleBonus, getChampionStrength, getChampions, getRoleBonus
} from '../../engine/guildChampions';
import type { Guild, GuildRole } from '../../engine/types';
import { formatNumber } from '../../utils';

interface GuildChampionsProps {
    guild: Guild;
    onSetRole: (name: string, role: GuildRole) => void;
}

const ROLES = Object.keys(GUILD_ROLES) as GuildRole[];

export function GuildChampions({ guild, onSetRole }: GuildChampionsProps) {
    const champions = [...getChampions(guild)].sort((a, b) => b.power - a.power);

    return (
        <section aria-labelledby="guild-champions-title">
            <h3 id="guild-champions-title" className="text-xl font-bold text-stone-100 mb-1 flex items-center gap-2">
                <Users size={16} aria-hidden /> Campeões
                <span className="text-xs font-normal text-stone-300 ml-auto bg-stone-800 px-2 py-1 rounded tabular-nums">
                    {champions.length}/{MAX_CHAMPIONS}
                </span>
            </h3>
            {champions.length === 0 ? (
                <p className="border border-stone-700 rounded px-3 py-3 text-sm text-stone-300">
                    Vença lutadores na Arena: eles entram na guilda e você escolhe a função de cada um.
                </p>
            ) : (
                <>
                    <p data-testid="guild-champion-totals" className="text-xs text-stone-300 mb-3 tabular-nums">
                        {ROLES.map(role => describeRoleBonus(role, getRoleBonus(guild, role))).join(' · ')}
                    </p>
                    <ul className="border border-stone-700 rounded">
                        {champions.map(champion => (
                            <li key={champion.name} className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 last:border-b-0">
                                <div className="min-w-0 flex items-center gap-2">
                                    <span aria-hidden>{champion.emoji}</span>
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-stone-200 truncate">{champion.name}</p>
                                        <p className="text-xs text-stone-400 tabular-nums">
                                            Força {getChampionStrength(champion.power)} · {formatNumber(champion.power)} de poder
                                        </p>
                                    </div>
                                </div>
                                <div role="group" aria-label={`Função de ${champion.name}`} className="flex gap-1">
                                    {ROLES.map(role => (
                                        <button
                                            key={role}
                                            type="button"
                                            aria-pressed={champion.role === role}
                                            onClick={() => onSetRole(champion.name, role)}
                                            className={`px-2.5 py-1.5 rounded border text-xs transition-colors ${champion.role === role
                                                ? 'border-amber-600 bg-stone-800 text-stone-100 font-bold'
                                                : 'border-stone-700 text-stone-400 hover:bg-stone-800 hover:text-stone-100'}`}
                                        >
                                            {GUILD_ROLES[role].label}
                                        </button>
                                    ))}
                                </div>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}
