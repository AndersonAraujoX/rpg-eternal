import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useBossFight } from '../../hooks/useBossFight';
import type { TeamMember } from '../../engine/combatTactics';
import type { Boss, CombatEvent } from '../../engine/types';

const makeBoss = (level: number, hp: number, maxHp = 1000) => ({ id: 'b', name: 'Hidra', level, element: 'fire', emoji: '🐍', stats: { hp, maxHp } }) as unknown as Boss;

function setup() {
    const addLog = vi.fn();
    const { result } = renderHook(() => useBossFight(addLog));
    const play = (boss: Boss, over: { charge?: number; damage?: number; seconds?: number; frozen?: boolean; team?: TeamMember[]; events?: CombatEvent[] } = {}) => {
        const resolve = vi.fn(() => ({ totalDmg: over.damage ?? 100, events: over.events ?? [], crits: 0 }));
        let out!: ReturnType<typeof result.current.playTurn>;
        act(() => {
            out = result.current.playTurn({
                mode: 'world', boss, team: over.team ?? [], charge: over.charge ?? 0, seconds: over.seconds ?? 1, clockRate: 1, isFrozen: () => over.frozen ?? false, resolve
            });
        });
        return { ...out, resolve };
    };
    return { result, addLog, play };
}

describe('useBossFight', () => {
    it('manual segura o Ultimate até o clique, e o clique vale uma vez', () => {
        const { result, play } = setup();
        act(() => result.current.setAutoUltimate(false));
        expect(play(makeBoss(9, 1000), { charge: 100 }).isUltimate).toBe(false);
        act(() => result.current.releaseUltimate());
        const fired = play(makeBoss(9, 900), { charge: 100 });
        expect(fired.isUltimate).toBe(true);
        expect(fired.resolve).toHaveBeenCalledWith(true);
        expect(play(makeBoss(9, 800), { charge: 100 }).isUltimate).toBe(false);
    });

    it('clique antes da carga cheia não fica guardado', () => {
        const { result, play } = setup();
        act(() => result.current.setAutoUltimate(false));
        act(() => result.current.releaseUltimate());
        play(makeBoss(9, 1000), { charge: 95 });
        expect(play(makeBoss(9, 900), { charge: 100 }).isUltimate).toBe(false);
    });

    it('Carapaça reduz turno e clique; o Ultimate a quebra e já acerta em dobro', () => {
        const { result, play, addLog } = setup();
        play(makeBoss(10, 600));
        expect(result.current.view?.shellLeft).toBe(6);
        expect(play(makeBoss(10, 500)).turn.totalDmg).toBe(50);
        expect(result.current.scaleClick('world', 10)).toBe(5);
        expect(result.current.scaleClick('tower', 10)).toBe(10);
        expect(play(makeBoss(10, 450), { charge: 100 }).turn.totalDmg).toBe(200);
        expect(result.current.view).toMatchObject({ shellLeft: 0, heavyHit: true });
        expect(addLog).toHaveBeenCalledWith(expect.stringContaining('Carapaça quebrada'), 'success');
    });

    it('marco devolve metade do dano quando o tempo acaba', () => {
        const { play, addLog } = setup();
        play(makeBoss(10, 1000), { damage: 0 });
        expect(play(makeBoss(10, 1000), { damage: 300, seconds: 60 }).recoveredHp).toBe(150);
        expect(addLog).toHaveBeenCalledWith(expect.stringContaining('recuperou 50%'), 'danger');
    });

    it('explica no registro por que o tempo acabou e mostra a desvantagem', () => {
        const { result, play, addLog } = setup();
        const team = [{ element: 'nature', class: 'Warrior', stats: { attack: 10 } }] as unknown as TeamMember[];
        play(makeBoss(9, 1000), { damage: 500, seconds: 60, team });
        expect(addLog).toHaveBeenCalledWith(expect.stringMatching(/Nova tentativa.*Desvantagem elemental.*heróis de Água/), 'danger');
        expect(result.current.view?.teamMult).toBe(0.5);
    });

    it('reação também deixa rastro na barra de vida', () => {
        const { result, play } = setup();
        play(makeBoss(9, 1000), { events: [{ id: 'r', type: 'reaction', text: 'QUEIMADURA!', value: 5 }] });
        expect(result.current.view).toMatchObject({ heavyHit: true, reaction: { text: 'Queimadura' } });
    });

    it('vitória encerra a luta e a próxima começa com o relógio cheio', () => {
        const { result, play } = setup();
        play(makeBoss(9, 1000), { seconds: 20 });
        expect(play(makeBoss(9, 50)).defeated).toBe(true);
        act(() => result.current.showNextBoss('world', makeBoss(10, 1000), 1));
        expect(result.current.view).toMatchObject({ milestone: true, clockSeconds: 60, shellLeft: 0 });
    });

    it('trocar a postura muda a previsão e o relógio', () => {
        const { result, play } = setup();
        play(makeBoss(9, 1000), { seconds: 1 });
        expect(result.current.view?.killSeconds).toBeCloseTo(9);
        act(() => result.current.setStance('aggressive'));
        play(makeBoss(9, 900), { damage: 125 });
        expect(result.current.view?.killSeconds).toBeCloseTo(775 / 125, 1);
        expect(result.current.view?.clockSeconds).toBeCloseTo((59 - 1.2) / 1.2, 1);
    });
});
