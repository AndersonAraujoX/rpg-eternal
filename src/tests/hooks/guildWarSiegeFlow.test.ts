import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useGame } from '../../hooks/useGame';
import type { Territory } from '../../engine/types';

const target = (patch: Partial<Territory> = {}): Territory => ({
    id: 'alvo', name: 'Vale Rubro', description: '', owner: 'Xang', difficulty: 600, level: 1, upgradeCost: 1000,
    bonus: { type: 'damage', value: 0.1 }, coordinates: { x: 0, y: 0 }, ...patch
});

describe('cerco no jogo', () => {
    beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
    afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

    const start = (gold: number, territory = target()) => {
        const hook = renderHook(() => useGame());
        act(() => { hook.result.current.setGold(gold); hook.result.current.setTerritories([territory]); });
        const goldBefore = hook.result.current.gold;
        act(() => { hook.result.current.startMobaWar('alvo'); });
        return { ...hook, spent: () => goldBefore - hook.result.current.gold };
    };

    it('cobra os suprimentos uma vez e não troca a batalha em andamento', () => {
        const { result, spent } = start(10_000);
        expect(result.current.mobaWarState?.battleActive).toBe(true);
        expect(spent()).toBe(600);
        act(() => { result.current.startMobaWar('alvo'); result.current.startMobaWar('alvo'); });
        expect(spent()).toBe(600);
    });

    it('recusa território próprio e ouro insuficiente', () => {
        expect(start(10_000, target({ owner: 'player' })).result.current.mobaWarState).toBeNull();
        const poor = start(100);
        expect(poor.result.current.mobaWarState).toBeNull();
        expect(poor.spent()).toBe(0);
    });

    it('não sitia terra fora da fronteira', () => {
        const hook = renderHook(() => useGame());
        const at = (id: string, x: number, owner: Territory['owner']) => target({ id, owner, coordinates: { x, y: 0 } });
        act(() => { hook.result.current.setGold(10_000); hook.result.current.setTerritories([at('minha', -9, 'player'), at('vizinha', 0, 'Kael'), at('longe', 9, 'Yang')]); });
        act(() => { hook.result.current.startMobaWar('longe'); });
        expect(hook.result.current.mobaWarState).toBeNull();
        act(() => { hook.result.current.startMobaWar('vizinha'); });
        expect(hook.result.current.mobaWarState?.battleActive).toBe(true);
    });

    it('não marcha para outro mapa no meio da batalha', () => {
        const { result } = start(10_000);
        act(() => { result.current.advanceGuildWarMap(); });
        expect(result.current.territories.map((t: Territory) => t.id)).toEqual(['alvo']);
    });

    it('não perde um golpe dado entre dois segundos da batalha', () => {
        const { result } = start(10_000);
        const strikes = result.current.mobaWarState!.playerStrikesLeft;
        act(() => { result.current.strikeMobaTarget('rival-tower-mid'); vi.advanceTimersByTime(1500); });
        expect(result.current.mobaWarState!.tickCount).toBeGreaterThan(0);
        expect(result.current.mobaWarState!.playerStrikesLeft).toBe(strikes - 1);
    });

    it('termina, e o dono do território bate com o resultado', () => {
        const { result } = start(10_000);
        for (let i = 0; i < 130 && result.current.mobaWarState?.battleActive; i++) act(() => { vi.advanceTimersByTime(1000); });
        const { winner, battleActive } = result.current.mobaWarState!;
        expect(battleActive).toBe(false);
        expect(result.current.territories[0].owner).toBe(winner === 'allied' ? 'player' : 'Xang');
    });
});
