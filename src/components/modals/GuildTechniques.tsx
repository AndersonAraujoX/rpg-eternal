import React, { useState } from 'react';
import { Lock, ScrollText } from 'lucide-react';
import {
    CLAN_INFO, CLAN_TECHNIQUES, GUILD_CLANS, TECHNIQUE_MAX_LEVEL, describeTechnique, getClanVictories, getTechniqueLevel,
    getTechniquePoints, getTechniqueStatus, type GuildClan
} from '../../engine/guild';
import type { Guild } from '../../engine/types';

interface GuildTechniquesProps {
    guild: Guild;
    onLearn: (techniqueId: string) => void;
}

export function GuildTechniques({ guild, onLearn }: GuildTechniquesProps) {
    const [clan, setClan] = useState<GuildClan>('Xang');
    const points = getTechniquePoints(guild);
    const victories = getClanVictories(guild, clan);

    return (
        <section aria-labelledby="guild-techniques-title">
            <h3 id="guild-techniques-title" className="text-xl font-bold text-stone-100 mb-1 flex items-center gap-2">
                <ScrollText size={16} aria-hidden /> Técnicas dos clãs
                <span data-testid="guild-technique-points" className="text-xs font-normal text-stone-300 ml-auto bg-stone-800 px-2 py-1 rounded tabular-nums">
                    {points} {points === 1 ? 'ponto' : 'pontos'}
                </span>
            </h3>
            <p className="text-xs text-stone-400 mb-3">
                Cada nível da guilda dá 1 ponto. Vença um clã na guerra para aprender as técnicas mais fortes dele.
            </p>

            <div role="group" aria-label="Escolher clã" className="flex flex-wrap gap-2 mb-3">
                {GUILD_CLANS.map(name => {
                    const learned = CLAN_TECHNIQUES.filter(t => t.clan === name).reduce((sum, t) => sum + getTechniqueLevel(guild, t.id), 0);
                    return (
                        <button
                            key={name}
                            type="button"
                            aria-pressed={clan === name}
                            onClick={() => setClan(name)}
                            className={`px-3 py-1.5 rounded border text-sm transition-colors ${clan === name
                                ? 'border-amber-600 bg-stone-800 text-stone-100 font-bold'
                                : 'border-stone-700 text-stone-300 hover:bg-stone-800'}`}
                        >
                            {name}{learned > 0 && <span className="ml-1.5 text-xs text-stone-400 tabular-nums">{learned}</span>}
                        </button>
                    );
                })}
            </div>

            <div className="border border-stone-700 rounded">
                <p className="px-3 py-2 text-xs text-stone-400 border-b border-stone-700 flex justify-between gap-3">
                    <span>{CLAN_INFO[clan]}</span>
                    <span className="tabular-nums shrink-0">{victories} {victories === 1 ? 'vitória' : 'vitórias'}</span>
                </p>
                <ul>
                    {CLAN_TECHNIQUES.filter(t => t.clan === clan).map(technique => {
                        const level = getTechniqueLevel(guild, technique.id);
                        const status = getTechniqueStatus(guild, technique);
                        const missing = technique.victories - victories;
                        return (
                            <li key={technique.id} className="px-3 py-3 flex items-center justify-between gap-3 border-b border-stone-800 last:border-b-0">
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-stone-200">
                                        {technique.name}
                                        <span className="ml-2 text-xs font-normal text-stone-400 tabular-nums">Nível {level}/{TECHNIQUE_MAX_LEVEL}</span>
                                    </p>
                                    <p className="text-xs text-stone-300 tabular-nums">
                                        {describeTechnique(technique, Math.max(1, level))}
                                        {level > 0 && status !== 'maxed' && <span className="text-stone-400"> · próximo: {describeTechnique(technique, level + 1).split(' ')[0]}</span>}
                                    </p>
                                </div>
                                {status === 'maxed' ? (
                                    <span className="text-xs text-stone-400 shrink-0">Nível máximo</span>
                                ) : status === 'locked' ? (
                                    <span className="text-xs text-stone-400 shrink-0 flex items-center gap-1">
                                        <Lock size={14} aria-hidden /> Vença {clan} mais {missing} {missing === 1 ? 'vez' : 'vezes'}
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={status === 'no_points'}
                                        onClick={() => onLearn(technique.id)}
                                        aria-label={`${level > 0 ? 'Melhorar' : 'Aprender'} ${technique.name}`}
                                        className="shrink-0 bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-500 disabled:cursor-not-allowed text-stone-950 text-xs font-bold px-3 py-1.5 rounded transition-colors"
                                    >
                                        {status === 'no_points' ? 'Sem pontos' : level > 0 ? 'Melhorar' : 'Aprender'}
                                    </button>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
