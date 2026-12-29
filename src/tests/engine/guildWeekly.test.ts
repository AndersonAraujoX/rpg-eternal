import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createGuild, getTechniquePoints } from '../../engine/guild';
import { WEEKLY_TASKS, WEEKLY_TASK_IDS, advanceWeekly, getDaysLeft, getTaskProgress, getWeekKey, getWeekly } from '../../engine/guildWeekly';
import type { Guild } from '../../engine/types';
import { useGuild } from '../../hooks/useGuild';

const at = (day: number, hour = 12) => new Date(2026, 11, day, hour).getTime();
const base = createGuild('Os Corvos');
const finish = (guild: Guild, now: number) => WEEKLY_TASK_IDS.reduce((g, id) => advanceWeekly(g, id, WEEKLY_TASKS[id].target, now), guild);

describe('semana', () => {
    it('começa na segunda e termina no domingo, também na virada do ano', () => {
        expect([at(28, 0), at(31), new Date(2027, 0, 3, 23).getTime()].map(getWeekKey)).toEqual(Array(3).fill('2026-12-28'));
        expect(getWeekKey(at(27, 23))).toBe('2026-12-21');
        expect([at(28), at(27)].map(getDaysLeft)).toEqual([7, 1]);
    });
});

describe('objetivo semanal', () => {
    it('só premia com as três metas, uma vez por semana', () => {
        const partial = advanceWeekly(advanceWeekly(base, 'war', 3, at(28)), 'worldBoss', 3, at(28));
        expect(partial.bonusPoints).toBeUndefined();
        const done = finish(base, at(28));
        expect(done).toMatchObject({ bonusPoints: 1, xp: 500, level: 1, weekly: { done: true } });
        expect(getTechniquePoints(done)).toBe(getTechniquePoints(base) + 1);
        expect(finish(done, at(30))).toBe(done);
    });

    it('semana nova zera e premia de novo; relógio atrasado não', () => {
        const done = finish(base, at(21));
        expect(getWeekly(done, at(28))).toEqual({ week: '2026-12-28', progress: {}, done: false });
        expect(finish(done, at(14))).toBe(done);
        expect(finish(done, at(28)).bonusPoints).toBe(2);
    });

    it('não passa da meta e ignora valores inválidos', () => {
        const guild = advanceWeekly(base, 'explore', 999, at(28));
        expect(getTaskProgress(getWeekly(guild, at(28)), 'explore')).toBe(120);
        expect(advanceWeekly(guild, 'explore', 1, at(28))).toBe(guild);
        for (const bad of [0, -5, Number.NaN]) expect(advanceWeekly(base, 'war', bad, at(28))).toBe(base);
    });
});

describe('useGuild', () => {
    beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(at(28)); });
    afterEach(() => { vi.useRealTimers(); });

    it('conta vitórias contra clãs e terras neutras, não contra território próprio, e avisa ao concluir', () => {
        const addLog = vi.fn();
        const { result } = renderHook(() => useGuild(base, 0, vi.fn(), addLog));
        const war = () => getTaskProgress(getWeekly(result.current.guild!, at(28)), 'war');
        act(() => result.current.recordVictory('player'));
        expect(war()).toBe(0);
        act(() => { result.current.recordVictory('Neutral'); result.current.recordVictory('Xang'); result.current.recordVictory('Kael'); });
        expect(war()).toBe(3);
        expect(result.current.guild?.clanVictories).toEqual({ Xang: 1, Kael: 1 });
        act(() => { result.current.advanceWeeklyTask('worldBoss', 3); result.current.advanceWeeklyTask('explore', 120); });
        expect(addLog.mock.calls.filter(([m]) => m.includes('Objetivo da semana concluído'))).toHaveLength(1);
    });
});
