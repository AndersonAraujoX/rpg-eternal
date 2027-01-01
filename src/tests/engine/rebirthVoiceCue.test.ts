import { describe, it, expect, vi } from 'vitest';
import {
    ASCENSION_VOICE_CLIPS,
    REBIRTH_VOICE_CLIPS,
    pickRebirthVoiceClip,
} from '../../data/rebirthVoiceClips';
import { createRebirthVoiceCuePlayer } from '../../engine/rebirthVoiceCue';
import type { AudioElementLike } from '../../engine/ariaVoiceCue';
import type { PortalKind } from '../../data/prestige.constants';

const makeMockAudio = () => {
    const audio: AudioElementLike = {
        src: '',
        volume: 1,
        currentTime: 0,
        onended: null,
        onerror: null,
        play: vi.fn(() => Promise.resolve()),
        pause: vi.fn(),
    };
    return audio;
};

describe('rebirthVoiceCue (AAA)', () => {
    it('rotates sequentially across the 2 rebirth clips and 2 ascension clips', () => {
        // Arrange
        const createdSrcs: string[] = [];
        const audio = makeMockAudio();
        const player = createRebirthVoiceCuePlayer(
            vi.fn((src: string) => {
                createdSrcs.push(src);
                return audio;
            }),
            '/'
        );

        // Act
        player.playCue('rebirth');
        player.playCue('rebirth');
        player.playCue('rebirth');
        const asc1 = pickRebirthVoiceClip('ascension', 0, '/');
        const asc2 = pickRebirthVoiceClip('ascension', 1, '/');

        // Assert
        expect(REBIRTH_VOICE_CLIPS).toHaveLength(2);
        expect(ASCENSION_VOICE_CLIPS).toHaveLength(2);
        expect(createdSrcs).toEqual([
            `/${REBIRTH_VOICE_CLIPS[0]}`,
            `/${REBIRTH_VOICE_CLIPS[1]}`,
            `/${REBIRTH_VOICE_CLIPS[0]}`,
        ]);
        expect(asc1).toBe(`/${ASCENSION_VOICE_CLIPS[0]}`);
        expect(asc2).toBe(`/${ASCENSION_VOICE_CLIPS[1]}`);
    });

    it('handles invalid kind, negative/NaN seed, volume clamping, and speaking state callbacks', () => {
        // Arrange
        const audio = makeMockAudio();
        const speakingEvents: boolean[] = [];
        const player = createRebirthVoiceCuePlayer(
            vi.fn(() => audio),
            '/',
            (s) => speakingEvents.push(s)
        );

        // Act
        const fallback = pickRebirthVoiceClip('invalid' as PortalKind, Number.NaN, '/');
        const negativeSeed = pickRebirthVoiceClip('rebirth', -1, '/');
        player.playCue('rebirth', { volume: 1.8, seed: 0 });
        const clampedHigh = audio.volume;
        audio.onended?.();
        player.playCue('ascension', { volume: Number.NaN, seed: 1 });
        const defaultVol = audio.volume;
        player.stop();

        // Assert
        expect(fallback).toBe(`/${REBIRTH_VOICE_CLIPS[0]}`);
        expect(negativeSeed).toBe(`/${REBIRTH_VOICE_CLIPS[1]}`);
        expect(clampedHigh).toBe(1);
        expect(defaultVol).toBe(0.65);
        expect(player.isPlaying()).toBe(false);
        expect(speakingEvents).toEqual([true, false, true, false]);
    });

    it('returns false safely and keeps isPlaying false when audioFactory throws', () => {
        // Arrange
        const onSpeakingChange = vi.fn();
        const player = createRebirthVoiceCuePlayer(
            vi.fn(() => { throw new Error('Audio unavailable'); }),
            '/',
            onSpeakingChange
        );

        // Act
        const ok = player.playCue('rebirth');

        // Assert
        expect(ok).toBe(false);
        expect(player.isPlaying()).toBe(false);
        expect(onSpeakingChange).not.toHaveBeenCalled();
    });
});
