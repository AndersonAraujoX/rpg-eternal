import { act, renderHook } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    ASSAULT_MAX_WAIT_MS, ASSAULT_MIN_WAIT_MS, ASSAULT_WARNING_MS, INITIAL_CLAN_ASSAULT, formatAssaultTime, getHoldChance, getOutpostDefense,
    getReinforcementCost, getTerritoryDefense, restoreClanAssault, tickClanAssault, type ClanAssaultState
} from '../../engine/clanAssault';
import { TERRITORY_MODULE_UPGRADE_COSTS, siegeWinChance, upgradeTerritoryMegModule } from '../../engine/guildWar';
import type { Territory } from '../../engine/types';
import { useClanAssault } from '../../hooks/useClanAssault';

const land = (id: string, owner: Territory['owner'], extra: Partial<Territory> = {}): Territory => ({
    id, name: `Terra ${id}`, description: '', owner, difficulty: 1000, level: 1, upgradeCost: 0,
    bonus: { type: 'gold', value: 0.1 }, coordinates: { x: 0, y: 0 }, ...extra
});
const map = [land('a', 'player'), land('b', 'player'), land('c', 'Kael'), land('sea', 'Ocean')];
const marching = (extra = {}): ClanAssaultState => ({
    nextInMs: 0, assault: { territoryId: 'a', clan: 'Kael', power: 1200, remainingMs: 1000, reinforced: false, ...extra }
});

describe('relógio dos ataques', () => {
    it('só ataca quem tem pelo menos dois territórios', () => {
        const ready = { nextInMs: 1, assault: null };
        const one = [land('a', 'player'), land('c', 'Kael')];
        expect(tickClanAssault(ready, 1000, one)).toEqual({ state: ready, event: null });
        const { state, event } = tickClanAssault(ready, 1000, map, 0, () => 0);
        expect(event?.type).toBe('warning');
        expect(state.assault).toMatchObject({ territoryId: 'a', clan: 'Kael', power: 900, remainingMs: ASSAULT_WARNING_MS });
    });

    it('computador em repouso não adianta o relógio', () => {
        const { state } = tickClanAssault(INITIAL_CLAN_ASSAULT, 8 * 3_600_000, map);
        expect(state.nextInMs).toBe(ASSAULT_MIN_WAIT_MS - 5000);
    });

    it('resolve ao chegar e descansa antes do próximo', () => {
        expect(tickClanAssault(marching(), 1000, map, 0, () => 0).event?.type).toBe('held');
        const lost = tickClanAssault(marching(), 1000, map, 0, () => 0.99);
        expect(lost.event?.type).toBe('lost');
        expect(lost.state.assault).toBeNull();
        expect(lost.state.nextInMs).toBeGreaterThan(ASSAULT_MIN_WAIT_MS);
        expect(lost.state.nextInMs).toBeLessThanOrEqual(ASSAULT_MAX_WAIT_MS);
    });

    it('o ataque se desfaz se o território já não for do jogador', () => {
        const { state, event } = tickClanAssault(marching({ territoryId: 'c' }), 1000, map);
        expect(event).toBeNull();
        expect(state.assault).toBeNull();
    });
});

describe('defesa', () => {
    it('soma nível, módulos, bônus da guilda e reforços', () => {
        const t = land('a', 'player', { level: 3, defenseBonus: 0.25 });
        expect(getTerritoryDefense(t)).toBe(1450);
        expect(getTerritoryDefense(t, 0.1, true)).toBe(2050);
    });

    it('Torre de Rádio e Guardas aumentam a chance de resistir; o Condensador não', () => {
        const rich = { scrap: 999, almondWater: 999, liminalFluid: 999 };
        const { assault } = marching();
        const base = getHoldChance(map[0], assault!);
        for (const module of Object.keys(TERRITORY_MODULE_UPGRADE_COSTS) as (keyof typeof TERRITORY_MODULE_UPGRADE_COSTS)[]) {
            const { updatedTerritory } = upgradeTerritoryMegModule(map[0], module, rich);
            const chance = getHoldChance(updatedTerritory, assault!);
            if (module === 'waterCondenser') expect(chance).toBe(base);
            else expect(chance, module).toBeGreaterThan(base);
        }
    });

    it('defesa completa segura até o ataque mais forte', () => {
        const fortress = land('a', 'player', { defenseBonus: 1.25, level: 3 });
        expect(getHoldChance(fortress, marching({ power: 1500, reinforced: true }).assault!)).toBeGreaterThan(0.9);
    });

    it('chance vai de 5% a 95%', () => {
        expect([0.1, 0.5, 1, 1.5, 2, 9].map(siegeWinChance).map(v => Number(v.toFixed(3)))).toEqual([0.05, 0.05, 0.5, 0.725, 0.95, 0.95]);
    });
});

describe('save', () => {
    it('guarda o ataque em curso e descarta dados estragados', () => {
        const saved = marching({ remainingMs: 90_000, reinforced: true });
        expect(restoreClanAssault(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
        for (const bad of [undefined, null, {}, { nextInMs: 'x' }, marching({ clan: 'Ninguém' }), marching({ power: null })]) {
            expect(restoreClanAssault(bad)).toEqual(INITIAL_CLAN_ASSAULT);
        }
    });

    it('formata o tempo', () => expect([180_000, 61_500, 0].map(formatAssaultTime)).toEqual(['3:00', '1:02', '0:00']));
});

describe('useClanAssault', () => {
    beforeEach(() => { vi.useFakeTimers(); });
    afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

    const setup = (startGold = 10_000) => {
        const defending = { current: false };
        const spies = { gainGuildXp: vi.fn(), recordVictory: vi.fn(), addLog: vi.fn() };
        const hook = renderHook(() => {
            const [territories, setTerritories] = useState(map);
            const [gold, setGold] = useState(startGold);
            return { territories, gold, ...useClanAssault({ territories, setTerritories, gold, setGold, guildDefense: 0, isDefending: () => defending.current, ...spies }) };
        });
        return { ...hook, ...spies, defending };
    };

    it('derrota entrega o território ao clã e mantém os módulos', () => {
        const { result, recordVictory } = setup();
        act(() => result.current.setClanAssault(marching()));
        vi.spyOn(Math, 'random').mockReturnValue(0.99);
        act(() => { vi.advanceTimersByTime(1000); });
        expect(result.current.territories.map(t => t.owner)).toEqual(['Kael', 'player', 'Kael', 'Ocean']);
        expect(recordVictory).not.toHaveBeenCalled();
    });

    it('resistir rende XP e vitória contra o clã, uma vez só', () => {
        const { result, gainGuildXp, recordVictory } = setup();
        act(() => result.current.setClanAssault(marching()));
        vi.spyOn(Math, 'random').mockReturnValue(0);
        act(() => { vi.advanceTimersByTime(5000); });
        expect(result.current.territories).toBe(map);
        expect(gainGuildXp.mock.calls).toEqual([[500]]);
        expect(recordVictory.mock.calls).toEqual([['Kael']]);
    });

    it('lutar rende o dobro de XP e ouro, e repetir o desfecho não paga de novo', () => {
        const { result, gainGuildXp, recordVictory, defending } = setup();
        act(() => result.current.setClanAssault(marching()));
        defending.current = true;
        act(() => { vi.advanceTimersByTime(5000); });
        expect(result.current.clanAssault.assault).not.toBeNull();
        act(() => { result.current.finishDefense(true, 'a'); result.current.finishDefense(true, 'a'); });
        expect(gainGuildXp.mock.calls).toEqual([[1000]]);
        expect(recordVictory.mock.calls).toEqual([['Kael']]);
        expect(result.current.gold).toBe(11_000);
        expect(result.current.clanAssault.assault).toBeNull();
    });

    it('os escudos das Backrooms somam na defesa', () => expect([1, 18, 45].map(f => +getOutpostDefense(f).toFixed(2))).toEqual([0, 0.05, 0.2]));

    it('reforços cobram uma vez e exigem ouro', () => {
        const { result } = setup();
        act(() => result.current.setClanAssault(marching({ remainingMs: 60_000 })));
        act(() => result.current.reinforceTerritory());
        act(() => result.current.reinforceTerritory());
        expect(result.current.clanAssault.assault?.reinforced).toBe(true);
        expect(result.current.gold).toBe(10_000 - getReinforcementCost(map[0]));

        const poor = setup(10);
        act(() => poor.result.current.setClanAssault(marching({ remainingMs: 60_000 })));
        act(() => poor.result.current.reinforceTerritory());
        expect(poor.result.current.clanAssault.assault?.reinforced).toBe(false);
        expect(poor.result.current.gold).toBe(10);
    });
});
