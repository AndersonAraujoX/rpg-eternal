import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import {
    EXPEDITION_GUILD_LEVEL, EXPEDITION_MARCH_MS, INITIAL_GUILD_EXPEDITION, getExpeditionTargets, getExpeditionXp, isExpeditionUnlocked,
    restoreGuildExpedition, setExpeditionEnabled, tickGuildExpedition, type GuildExpeditionState
} from '../../engine/guildExpedition';
import { getSiegeReward } from '../../engine/guildWarMoba';
import type { Guild, Territory } from '../../engine/types';
import { useGuildExpedition } from '../../hooks/useGuildExpedition';

const land = (id: string, x: number, owner: Territory['owner'], difficulty = 100): Territory => ({
    id, name: id, description: '', owner, difficulty, level: 1, upgradeCost: 1, bonus: { type: 'gold', value: 0.1 }, coordinates: { x, y: 0 }
});
const MAP = [land('minha', -9, 'player'), land('vizinha', 0, 'Kael'), land('longe', 9, 'Yang', 10)];
const ready: GuildExpeditionState = { enabled: true, nextInMs: 0, march: null };
const arriving: GuildExpeditionState = { enabled: true, nextInMs: 0, march: { territoryId: 'vizinha', remainingMs: 500 } };
const guild = (patch: Partial<Guild> = {}) => ({ id: 'g', name: 'G', level: EXPEDITION_GUILD_LEVEL, xp: 0, maxXp: 1000, members: 1, monuments: {}, totalContribution: 10_000, ...patch }) as Guild;

describe('conquistas automáticas: regras', () => {
    it('libera com exército formado e guilda no nível certo', () => {
        expect(isExpeditionUnlocked(guild())).toBe(true);
        expect(isExpeditionUnlocked(guild({ level: EXPEDITION_GUILD_LEVEL - 1 }))).toBe(false);
        expect(isExpeditionUnlocked(guild({ totalContribution: 0 }))).toBe(false);
        expect(isExpeditionUnlocked(null)).toBe(false);
    });

    it('só mira terra na fronteira e com poder sobrando', () => {
        expect(getExpeditionTargets(MAP, 100).map(t => t.id)).toEqual(['vizinha']);
        expect(getExpeditionTargets(MAP, 99)).toEqual([]);
    });

    it('marcha quando o descanso acaba e fica de prontidão sem alvo possível', () => {
        const { state, event } = tickGuildExpedition(ready, 1000, MAP, 100, () => 0);
        expect(event?.type).toBe('march');
        expect(state.march).toEqual({ territoryId: 'vizinha', remainingMs: EXPEDITION_MARCH_MS });
        expect(tickGuildExpedition(ready, 1000, MAP, 10)).toEqual({ state: ready, event: null });
    });

    it('a chegada decide pela chance, e os dois desfechos levam ao descanso', () => {
        const won = tickGuildExpedition(arriving, 1000, MAP, 100, () => 0.49);
        const lost = tickGuildExpedition(arriving, 1000, MAP, 100, () => 0.51);
        expect([won.event?.type, lost.event?.type]).toEqual(['conquered', 'repelled']);
        for (const { state } of [won, lost]) { expect(state.march).toBeNull(); expect(state.nextInMs).toBeGreaterThan(0); }
    });

    it('volta sem lutar se a terra já é sua ou o mapa mudou', () => {
        const mine = MAP.map(t => ({ ...t, owner: 'player' as const }));
        for (const map of [mine, []]) expect(tickGuildExpedition(arriving, 1000, map, 1e9)).toMatchObject({ event: null, state: { march: null } });
    });

    it('desligada não faz nada e chama de volta quem marchava', () => {
        const off = setExpeditionEnabled(arriving, false);
        expect(off.march).toBeNull();
        expect(tickGuildExpedition(off, 1e9, MAP, 1e9)).toEqual({ state: off, event: null });
    });

    it('rende menos que lutar', () => {
        expect(getExpeditionXp(1000)).toBeLessThan(getSiegeReward(1000).guildXp);
    });

    it('recupera o save e ignora dados estragados', () => {
        expect(restoreGuildExpedition(JSON.parse(JSON.stringify(arriving)))).toEqual(arriving);
        expect(restoreGuildExpedition({ ...ready, enabled: false }).enabled).toBe(false);
        for (const bad of [undefined, null, 5, {}, { nextInMs: 'x' }]) expect(restoreGuildExpedition(bad)).toEqual(INITIAL_GUILD_EXPEDITION);
        expect(restoreGuildExpedition({ ...ready, march: { territoryId: 3 } }).march).toBeNull();
    });
});

describe('conquistas automáticas no jogo', () => {
    beforeEach(() => { vi.useFakeTimers(); vi.spyOn(Math, 'random').mockReturnValue(0); });
    afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

    const setup = (patch: Partial<Guild> = {}, inBattle = false) => {
        const calls = { setTerritories: vi.fn(), gainGuildXp: vi.fn(), recordVictory: vi.fn(), onConquer: vi.fn(), addLog: vi.fn() };
        const hook = renderHook(() => useGuildExpedition({ territories: MAP, partyPower: 1000, guild: guild(patch), isInBattle: () => inBattle, ...calls }));
        act(() => { hook.result.current.setGuildExpedition(arriving); });
        act(() => { vi.advanceTimersByTime(1000); });
        return { ...calls, hook };
    };

    it('a conquista entrega a terra, o XP e a vitória uma vez só', () => {
        const calls = setup();
        act(() => { vi.advanceTimersByTime(3000); });
        expect(calls.setTerritories).toHaveBeenCalledTimes(1);
        expect(calls.setTerritories.mock.calls[0][0](MAP).find((t: Territory) => t.id === 'vizinha').owner).toBe('player');
        expect(calls.gainGuildXp).toHaveBeenCalledExactlyOnceWith(getExpeditionXp(100));
        expect(calls.recordVictory).toHaveBeenCalledExactlyOnceWith('Kael');
        expect(calls.onConquer).toHaveBeenCalledTimes(1);
    });

    it('espera enquanto você luta e antes do nível da guilda', () => {
        for (const calls of [setup({}, true), setup({ level: 1 })]) {
            expect(calls.setTerritories).not.toHaveBeenCalled();
            expect(calls.hook.result.current.guildExpedition).toEqual(arriving);
        }
    });
});
