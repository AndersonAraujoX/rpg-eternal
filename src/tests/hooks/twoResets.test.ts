import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_BUILDINGS } from '../../data/buildings';
import { INITIAL_BOSS, INITIAL_HEROES, INITIAL_PETS, INITIAL_TALENTS } from '../../engine/initialData';
import { applyPetXp, resetPetLevel } from '../../engine/petProgression';
import { useGame } from '../../hooks/useGame';

const trainedPet = { ...applyPetXp(INITIAL_PETS[0], 5000).pet, fusionCount: 0 };

const loadGame = (floor: number) => {
    localStorage.setItem('rpg_eternal_save_v6', JSON.stringify({
        boss: { ...INITIAL_BOSS, level: 50 }, gold: 9999, souls: 300, items: [],
        heroes: INITIAL_HEROES.map((h, i) => i === 0 ? { ...h, level: 30 } : h),
        pets: [trainedPet],
        talents: INITIAL_TALENTS.map(t => ({ ...t, level: 4, cost: 999 })),
        buildings: INITIAL_BUILDINGS.map(b => ['barracks', 'industry'].includes(b.id) ? { ...b, level: 4 } : b),
        tower: { floor, maxFloor: 130, active: true },
        prestigeNodes: { atk_1: 3, fast_tower: 2 },
        gameStats: { totalSoulsEarned: 800 },
        divinity: 2, voidMatter: 5, voidAscensions: 1, starlight: 7,
        lastSaveTime: Date.now()
    }));
    return renderHook(() => useGame());
};
const levelOf = (list: { id: string; level: number }[], id: string) => list.find(x => x.id === id)?.level;

describe('os dois resets', () => {
    beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
    afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

    it('Renascer reinicia Torre, Vila, heróis e nível dos pets, e mantém Almas e Árvore', () => {
        const { result } = loadGame(110);
        act(() => { result.current.actions.triggerRebirth(); });
        expect(result.current.portalConfig?.kind).toBe('rebirth');
        act(() => { result.current.portalConfig?.onConfirm(); });

        const g = result.current;
        expect(g.souls).toBeGreaterThan(300);
        expect(g.prestigeNodes).toEqual({ atk_1: 3, fast_tower: 2 });
        // fast_tower nível 2 começa 6 andares acima; o recorde não cai
        expect(g.tower).toEqual({ floor: 7, maxFloor: 130, active: false });
        expect(levelOf(g.buildings, 'barracks')).toBe(INITIAL_BUILDINGS.find(b => b.id === 'barracks')!.level);
        expect(levelOf(g.buildings, 'industry')).toBe(4);
        expect(g.heroes[0].level).toBe(1);
        expect(g.pets).toHaveLength(1);
        expect(g.pets[0].level).toBe(1);
        expect(g).toMatchObject({ divinity: 2, voidMatter: 5, voidAscensions: 1 });
        expect(g.gameStats.totalSoulsEarned).toBeGreaterThanOrEqual(800);
    });

    it('Ascender só abre com o andar atual em 100', () => {
        const { result } = loadGame(99);
        act(() => { result.current.actions.triggerAscension(); });
        expect(result.current.portalConfig).toBeNull();
    });

    it('Ascender reinicia a camada 1 inteira e paga Divindade, Matéria e Doutrina', () => {
        const { result } = loadGame(125);
        act(() => { result.current.actions.triggerAscension(); });
        expect(result.current.portalConfig).toMatchObject({ kind: 'ascension', offerDoctrine: true });
        expect(result.current.fusionLoops.state.doctrine).toBe('');

        // Sem Doutrina, nada acontece
        act(() => { result.current.portalConfig?.onConfirm(); });
        expect(result.current.souls).toBe(300);

        act(() => { result.current.portalConfig?.onConfirm([], undefined, 'industrial'); });
        const g = result.current;
        expect(g).toMatchObject({ souls: 0, gold: 0, prestigeNodes: {}, divinity: 3, voidMatter: 17, voidAscensions: 2, starlight: 7 });
        expect(g.gameStats.totalSoulsEarned).toBe(0);
        expect(g.talents).toEqual(INITIAL_TALENTS);
        expect(g.tower).toEqual({ floor: 1, maxFloor: 130, active: false });
        expect(levelOf(g.buildings, 'industry')).toBe(4);
        expect(g.heroes[0].level).toBe(1);
        expect(g.pets[0].level).toBe(1);
        expect(g.fusionLoops.state.doctrine).toBe('industrial');
        expect(g.globalModifiers.doctrine.industrySpeed).toBe(2);
        expect(g.portalConfig).toBeNull();
    });

    it('resetPetLevel desfaz exatamente os níveis ganhos', () => {
        const base = INITIAL_PETS[0];
        expect(resetPetLevel(applyPetXp(base, 5000).pet)).toEqual(base);
        expect(resetPetLevel({ ...base, chimera: true, fusionCount: 3, level: 5 }).maxXp).toBe(300);
    });
});
