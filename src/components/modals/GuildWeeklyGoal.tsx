import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { WEEKLY_TASKS, WEEKLY_TASK_IDS, getDaysLeft, getTaskProgress, getWeekly, getWeeklyXp } from '../../engine/guildWeekly';
import type { Guild } from '../../engine/types';
import { formatNumber } from '../../utils';

export function GuildWeeklyGoal({ guild }: { guild: Guild }) {
    // A hora em que a tela abriu basta para saber a semana
    const [now] = useState(() => Date.now());
    const weekly = getWeekly(guild, now);
    const days = getDaysLeft(now);

    return (
        <section aria-labelledby="guild-weekly-title" className="border border-stone-700 rounded p-4">
            <div className="flex items-baseline justify-between gap-2 mb-1">
                <h4 id="guild-weekly-title" className="text-sm font-bold text-stone-100">Objetivo da semana</h4>
                <span className="text-xs text-stone-400 tabular-nums shrink-0">{days === 1 ? 'último dia' : `${days} dias`}</span>
            </div>
            <p data-testid="guild-weekly-reward" className="text-xs text-stone-300 mb-3 tabular-nums">
                {weekly.done
                    ? 'Concluído! O próximo começa na segunda-feira.'
                    : `Prêmio: 1 ponto de técnica e ${formatNumber(getWeeklyXp(guild))} XP da guilda.`}
            </p>
            <ul className="space-y-3">
                {WEEKLY_TASK_IDS.map(id => {
                    const { label, target, unit } = WEEKLY_TASKS[id];
                    const value = getTaskProgress(weekly, id);
                    return (
                        <li key={id} className="text-xs">
                            <div className="flex justify-between gap-2 mb-1">
                                <span className="text-stone-300">{label}</span>
                                <span className="text-stone-100 tabular-nums shrink-0 flex items-center gap-1">
                                    {value >= target && <Check size={14} className="text-amber-500" aria-hidden />}
                                    {value}/{target}{unit}
                                </span>
                            </div>
                            <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={target} className="h-1.5 bg-stone-950 rounded overflow-hidden">
                                <div className="h-full bg-amber-600" style={{ width: `${(value / target) * 100}%` }} />
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
