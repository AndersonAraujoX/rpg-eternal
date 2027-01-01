import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundManager, loadSoundPreference, soundManager } from '../../engine/sound';
import { useGame } from '../../hooks/useGame';

const makeContext = (state: string) => {
    const param = () => ({ value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
    const ctx = {
        state, currentTime: 0, destination: {},
        resume: vi.fn(() => { if (navigatorReleased) ctx.state = 'running'; return Promise.resolve(); }),
        createOscillator: vi.fn(() => ({ type: '', frequency: param(), connect: vi.fn(), start: vi.fn(), stop: vi.fn() })),
        createGain: vi.fn(() => ({ gain: param(), connect: vi.fn() }))
    };
    return ctx;
};
let navigatorReleased = false;

describe('som do jogo', () => {
    beforeEach(() => { localStorage.clear(); navigatorReleased = false; });
    afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

    it('começa ligado e lembra a escolha de desligar', () => {
        const toggle = vi.spyOn(soundManager, 'toggle').mockImplementation(() => undefined);
        const first = renderHook(() => useGame());
        expect(first.result.current.isSoundOn).toBe(true);
        expect(toggle).toHaveBeenLastCalledWith(true);

        act(() => first.result.current.actions.toggleSound());
        expect(toggle).toHaveBeenLastCalledWith(false);
        expect(loadSoundPreference()).toBe(false);
        first.unmount();

        expect(renderHook(() => useGame()).result.current.isSoundOn).toBe(false);
    });

    it('espera o primeiro clique e não acumula sons enquanto o navegador bloqueia', () => {
        const ctx = makeContext('suspended');
        vi.stubGlobal('AudioContext', function () { return ctx; });
        const sound = new SoundManager();
        sound.toggle(true);
        sound.playHit();
        expect(ctx.createOscillator).not.toHaveBeenCalled();

        navigatorReleased = true;
        window.dispatchEvent(new Event('pointerdown'));
        sound.playHit();
        expect(ctx.createOscillator).toHaveBeenCalledTimes(1);

        sound.toggle(false);
        sound.playHit();
        expect(ctx.createOscillator).toHaveBeenCalledTimes(1);
    });
});
