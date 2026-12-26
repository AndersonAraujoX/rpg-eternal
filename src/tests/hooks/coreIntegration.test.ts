import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useGame } from '../../hooks/useGame';
import { INITIAL_HEROES, INITIAL_PET_DATA } from '../../engine/initialData';
import { CHAMBER_RELICS } from '../../engine/relics';

const SAVE_KEY = 'rpg_eternal_save_v6';

const veteranSave = {
    heroes: INITIAL_HEROES.map((h, i) => ({ ...h, unlocked: i === 0, level: 60, assignment: i === 0 ? 'combat' : 'none' })),
    pets: [{ ...INITIAL_PET_DATA, id: 'chimera_1', name: 'Quimera', rarity: 'chimera', chimera: true }],
    ownedRelics: [CHAMBER_RELICS[0].id],
    souls: 50000, voidMatter: 500, gold: 1e6, riftFragments: 7,
    resources: { copper: 500, iron: 500, mithril: 0 },
    backroomsResources: { scrap: 100, almondWater: 0, anomalyParts: 0 }
};
const readSave = () => JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
const mountWith = (save: object) => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    return renderHook(() => useGame());
};
const fuse = (game: ReturnType<typeof useGame>) => game.hybridAvatar.fuse({
    heroId: INITIAL_HEROES[0].id, petId: 'chimera_1', relicId: CHAMBER_RELICS[0].id
});

beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

describe('Integração da Onda 1', () => {
    it('carrega save antigo, sem os novos campos, com estados neutros', () => {
        const { result } = mountWith({ heroes: veteranSave.heroes, gold: 10 });

        expect(result.current.gold).toBe(10);
        expect(result.current.hybridAvatar.activeAvatar).toBeNull();
        expect(result.current.globalModifiers.combat.avatar.attackBonus).toBe(0);
        expect(result.current.logistics.state.drones).toEqual({ mk1: 0, mk2: 0, mk3_starlight: 0 });
    });

    it('o avatar fundido chega ao modifiersManager e às Fontes de Poder', () => {
        const { result } = mountWith(veteranSave);

        act(() => { fuse(result.current); });
        act(() => { vi.advanceTimersByTime(5000); });

        expect(result.current.globalModifiers.combat.avatar.attackBonus).toBeGreaterThan(0);
        expect(result.current.powerBreakdown.shares.some(s => s.id === 'avatar')).toBe(true);
    });

    it('salva ao sair e recarrega avatar, expedição e fragmentos de fenda', () => {
        const first = mountWith(veteranSave);
        act(() => { fuse(first.result.current); });
        act(() => { first.result.current.expeditionModes.startAbyssal(); });
        const expedition = first.result.current.expeditionModes.state;

        act(() => { window.dispatchEvent(new Event('pagehide')); });
        first.unmount();
        const second = renderHook(() => useGame());

        expect(second.result.current.hybridAvatar.activeAvatar?.name).toBeTruthy();
        expect(second.result.current.expeditionModes.state).toEqual(expedition);
        expect(second.result.current.riftFragments).toBe(7);
        expect(readSave()).toHaveProperty('logisticsState');
        expect(readSave()).toHaveProperty('ariaMissionsState');
    });

    it('herói evoluído mantém classe e nível depois de recarregar', () => {
        const evolved = veteranSave.heroes.map((h, i) => i === 0 ? { ...h, class: 'Warlord' } : h);
        const first = mountWith({ ...veteranSave, heroes: evolved });

        act(() => { window.dispatchEvent(new Event('pagehide')); });
        first.unmount();
        const second = renderHook(() => useGame());
        act(() => { vi.advanceTimersByTime(3000); });

        expect(second.result.current.heroes[0]).toMatchObject({ class: 'Warlord' });
        expect(second.result.current.heroes[0].level).toBeGreaterThanOrEqual(60);
    });

    it('ao sair, não sobrescreve um save importado ou resetado', () => {
        mountWith(veteranSave);

        localStorage.setItem(SAVE_KEY, '{"gold":1}');
        act(() => { window.dispatchEvent(new Event('pagehide')); });
        expect(localStorage.getItem(SAVE_KEY)).toBe('{"gold":1}');

        localStorage.clear();
        act(() => { window.dispatchEvent(new Event('pagehide')); });
        expect(localStorage.getItem(SAVE_KEY)).toBeNull();
    });
});
