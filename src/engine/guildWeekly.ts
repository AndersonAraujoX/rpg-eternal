import { applyGuildXp } from './guild';
import type { Guild, GuildWeekly, WeeklyTask } from './types';

/** Objetivo da semana: guerra, World Boss e Backrooms juntos rendem um ponto de técnica. */
export const WEEKLY_TASKS: Record<WeeklyTask, { label: string; target: number; unit: string }> = {
    war: { label: 'Vença batalhas contra clãs, no ataque ou na defesa', target: 3, unit: '' },
    worldBoss: { label: 'Receba recompensas do World Boss', target: 3, unit: '' },
    explore: { label: 'Mantenha a M.E.G. explorando as Backrooms', target: 120, unit: ' min' }
};
export const WEEKLY_TASK_IDS = Object.keys(WEEKLY_TASKS) as WeeklyTask[];
export const WEEKLY_POINTS = 1;
const WEEKLY_XP_SHARE = 0.5;

const pad = (n: number) => String(n).padStart(2, '0');

const mondayOf = (now: number): Date => {
    const d = new Date(now);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7);
};

/** Segunda-feira da semana, no horário do jogador, como AAAA-MM-DD. */
export const getWeekKey = (now: number): string => {
    const monday = mondayOf(now);
    return `${monday.getFullYear()}-${pad(monday.getMonth() + 1)}-${pad(monday.getDate())}`;
};

/** Dias até a próxima segunda-feira, contando hoje. */
export const getDaysLeft = (now: number): number => 7 - (new Date(now).getDay() + 6) % 7;

/** Só uma semana mais nova zera o progresso: voltar o relógio não repete o prêmio. */
export function getWeekly(guild: Pick<Guild, 'weekly'>, now: number): GuildWeekly {
    const week = getWeekKey(now);
    const saved = guild.weekly;
    return saved && saved.week >= week ? saved : { week, progress: {}, done: false };
}

export const getTaskProgress = (weekly: GuildWeekly, task: WeeklyTask): number => {
    const value = weekly.progress?.[task];
    return typeof value === 'number' && Number.isFinite(value) ? Math.min(WEEKLY_TASKS[task].target, Math.max(0, value)) : 0;
};

export const getWeeklyXp = (guild: Pick<Guild, 'maxXp'>): number => Math.floor(guild.maxXp * WEEKLY_XP_SHARE);

/** Soma progresso e, ao fechar as três metas, entrega o prêmio na hora. */
export function advanceWeekly(guild: Guild, task: WeeklyTask, amount: number, now: number): Guild {
    const weekly = getWeekly(guild, now);
    if (weekly.done || !(amount > 0)) return guild;
    const before = getTaskProgress(weekly, task);
    const value = Math.min(WEEKLY_TASKS[task].target, before + amount);
    if (value === before) return guild;
    const progress = { ...weekly.progress, [task]: value };
    const next = { ...weekly, progress };
    const done = WEEKLY_TASK_IDS.every(id => getTaskProgress(next, id) >= WEEKLY_TASKS[id].target);
    if (!done) return { ...guild, weekly: next };
    return applyGuildXp({
        ...guild, weekly: { ...next, done: true }, bonusPoints: (guild.bonusPoints || 0) + WEEKLY_POINTS
    }, getWeeklyXp(guild));
}
