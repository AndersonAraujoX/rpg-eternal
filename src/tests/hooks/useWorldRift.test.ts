import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useWorld } from '../../hooks/useWorld';
import { INITIAL_HEROES } from '../../engine/initialData';
import type { RiftBlessing } from '../../engine/types';

vi.mock('../../engine/sound', () => ({ soundManager: new Proxy({}, { get: () => () => undefined }) }));

const none: RiftBlessing = { id: 'x', name: 'X', description: '', rarity: 'common', icon: '', effect: s => ({ ...s }) };
const setup = () => renderHook(() => useWorld(
    { floor: 1, active: false, maxFloor: 1 },
    { active: false, floor: 1, blessings: [], tempHeroes: [], maxFloor: 1 }, vi.fn()
));

describe('Fenda no useWorld', () => {
    it('começa com tempo e equipe, para não fechar no primeiro segundo', () => {
        const { result } = setup();
        act(() => result.current.startRift(INITIAL_HEROES));
        expect(result.current.riftTimer).toBeGreaterThan(60);
        expect(result.current.riftState.tempHeroes.length).toBeGreaterThan(0);
    });

    it('não começa sem heróis em combate', () => {
        const { result } = setup();
        act(() => result.current.startRift([]));
        expect(result.current.riftState.active).toBe(false);
    });

    it('avança andares e fecha quando todos morrem', () => {
        const { result } = setup();
        act(() => result.current.startRift(INITIAL_HEROES));
        let reached = 0;
        act(() => { reached = result.current.selectBlessing(none); });
        expect(reached).toBe(2);
        for (let i = 0; i < 80 && result.current.riftState.active; i++) act(() => { result.current.selectBlessing(none); });
        expect(result.current.riftState.active).toBe(false);
        expect(result.current.riftState.tempHeroes.every(h => h.isDead)).toBe(true);
        expect(result.current.riftTimer).toBe(0);
    });
});
