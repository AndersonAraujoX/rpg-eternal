import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CombatSoundPlayer, getTurnSounds, loadCombatSoundMode, type CombatTurnSounds } from '../../engine/combatSound';
import { SoundManager } from '../../engine/sound';

const turn = (extra: Partial<CombatTurnSounds> = {}): CombatTurnSounds => ({
    damage: 10, crit: false, reaction: false, ultimate: false, shellRaised: false, shellBroken: false, defeated: false, failed: false, ...extra
});

describe('sons do combate', () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => vi.restoreAllMocks());

    it('escolhe o som mais importante do turno', () => {
        expect(getTurnSounds(turn(), 'all')).toEqual(['hit']);
        expect(getTurnSounds(turn({ crit: true }), 'all')).toEqual(['crit']);
        expect(getTurnSounds(turn({ ultimate: true, shellBroken: true }), 'all')[0]).toBe('shellBroken');
        expect(getTurnSounds(turn({ crit: true, reaction: true }), 'all')).toEqual(['reaction', 'crit']);
        expect(getTurnSounds(turn({ reaction: true }), 'key')).toEqual([]);
        expect(getTurnSounds(turn({ damage: 0 }), 'all')).toEqual([]);
    });

    it('sem golpes no modo importante e mudo no modo desligado', () => {
        expect(getTurnSounds(turn({ crit: true }), 'key')).toEqual([]);
        expect(getTurnSounds(turn({ defeated: true }), 'key')).toEqual(['defeated']);
        expect(getTurnSounds(turn({ defeated: true }), 'off')).toEqual([]);
    });

    it('não repete a vitória a cada turno quando os chefes caem rápido', () => {
        let now = 0;
        const player = new CombatSoundPlayer(new SoundManager(), () => now);
        expect(player.playTurn(turn({ defeated: true }))).toBe('defeated');
        now = 1000;
        expect(player.playTurn(turn({ defeated: true }))).toBe('hit');
        now = 1900;
        expect(player.playTurn(turn({ defeated: true, crit: true }))).toBeNull();
        now = 5000;
        expect(player.playTurn(turn({ defeated: true }))).toBe('defeated');
    });

    it('fica em silêncio com a aba escondida', () => {
        vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
        expect(new CombatSoundPlayer(new SoundManager()).playTurn(turn())).toBeNull();
    });

    it('lembra a opção escolhida', () => {
        new CombatSoundPlayer(new SoundManager()).setMode('key');
        expect(loadCombatSoundMode()).toBe('key');
        expect(new CombatSoundPlayer(new SoundManager()).getMode()).toBe('key');
    });
});
