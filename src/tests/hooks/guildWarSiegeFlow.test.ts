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

    it('dá tempo de distribuir a equipe e não perde uma ordem dada entre dois segundos', () => {
        const { result } = start(10_000);
        const hero = result.current.mobaWarState!.units.find((u: { side: string }) => u.side === 'allied')!;
        const lane = hero.lane === 'top' ? 'bot' : 'top';
        act(() => { result.current.setMobaLane(hero.id, lane); vi.advanceTimersByTime(3500); });
        expect(result.current.mobaWarState!.tickCount).toBe(0);
        expect(result.current.mobaWarState!.units.find((u: { id: string }) => u.id === hero.id)!.lane).toBe(lane);
        act(() => { vi.advanceTimersByTime(8000); });
        expect(result.current.mobaWarState!.tickCount).toBeGreaterThan(0);
    });

    it('termina, e o dono do território bate com o resultado', () => {
        const { result } = start(10_000);
        for (let i = 0; i < 140 && result.current.mobaWarState?.battleActive; i++) act(() => { vi.advanceTimersByTime(1000); });
        const { winner, battleActive } = result.current.mobaWarState!;
        expect(battleActive).toBe(false);
        expect(result.current.territories[0].owner).toBe(winner === 'allied' ? 'player' : 'Xang');
    });

    describe('defesa jogada', () => {
        const underAttack = (power: number) => {
            const territories = [target({ owner: 'player' }), target({ id: 'outra', owner: 'player', coordinates: { x: 5, y: 0 } }), target({ id: 'kael', owner: 'Kael', coordinates: { x: -5, y: 0 } }),
                // O save só vale com mapa completo
                ...['m1', 'm2', 'm3'].map(id => target({ id, owner: 'Ocean' }))];
            localStorage.setItem('rpg_eternal_save_v6', JSON.stringify({
                territories, clanAssault: { nextInMs: 0, assault: { territoryId: 'alvo', clan: 'Kael', power, remainingMs: 3000, reinforced: false } }
            }));
            const hook = renderHook(() => useGame());
            act(() => { hook.result.current.setPartyPower(10_000); });
            act(() => { hook.result.current.startTerritoryDefense(); });
            return hook;
        };
        const finish = (hook: ReturnType<typeof underAttack>) => {
            for (let i = 0; i < 140 && hook.result.current.mobaWarState?.battleActive; i++) act(() => { vi.advanceTimersByTime(1000); });
            return hook.result.current;
        };

        it('é de graça, enfrenta o clã atacante e segura o relógio do ataque', () => {
            const { result } = underAttack(600);
            expect(result.current.mobaWarState).toMatchObject({ mode: 'defense', rivalClan: 'Kael', territoryId: 'alvo', battleActive: true });
            act(() => { vi.advanceTimersByTime(10_000); });
            expect(result.current.clanAssault.assault?.remainingMs).toBe(3000);
        });

        it('vencer mantém a terra e encerra o ataque', () => {
            const game = finish(underAttack(1));
            expect(game.mobaWarState!.winner).toBe('allied');
            expect(game.territories[0].owner).toBe('player');
            expect(game.clanAssault.assault).toBeNull();
        });

        it('perder entrega a terra ao clã, uma vez só', () => {
            const game = finish(underAttack(1e9));
            expect(game.mobaWarState!.winner).toBe('rival');
            expect(game.territories.map((t: Territory) => t.owner)).toEqual(['Kael', 'player', 'Kael', 'Ocean', 'Ocean', 'Ocean']);
            expect(game.clanAssault.assault).toBeNull();
        });

        it('sem ataque em curso não há o que defender', () => {
            const { result } = renderHook(() => useGame());
            act(() => { result.current.startTerritoryDefense(); });
            expect(result.current.mobaWarState).toBeNull();
        });
    });
});
