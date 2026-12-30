import { describe, it, expect, vi } from 'vitest';
import { LAPLACE_VOICE_CLIPS, pickLaplaceVoiceClip } from '../../data/laplaceVoiceClips';
import {
    LaplaceVoiceCuePlayer,
    createLaplaceVoiceCuePlayer,
} from '../../engine/laplaceVoiceCue';
import type { AudioElementLike } from '../../engine/ariaVoiceCue';

const createMockAudio = (playImpl?: () => Promise<void> | void): AudioElementLike => ({
    src: '',
    volume: 1,
    currentTime: 0,
    play: vi.fn(playImpl ?? (() => undefined)),
    pause: vi.fn(),
    onended: null,
    onerror: null,
});

describe('laplaceVoiceClips & LaplaceVoiceCuePlayer (AAA)', () => {
    it('picks valid clips for all moods and cycles deterministically by seed', () => {
        // Arrange & Act & Assert
        for (const mood of ['neutral', 'happy', 'serious', 'surprised'] as const) {
            expect(LAPLACE_VOICE_CLIPS[mood]).toHaveLength(2);
            expect(pickLaplaceVoiceClip(mood, 0)).toBe(`/${LAPLACE_VOICE_CLIPS[mood][0]}`);
            expect(pickLaplaceVoiceClip(mood, 1)).toBe(`/${LAPLACE_VOICE_CLIPS[mood][1]}`);
            expect(pickLaplaceVoiceClip(mood, 2)).toBe(`/${LAPLACE_VOICE_CLIPS[mood][0]}`);
        }
    });

    it('falls back to neutral mood, normalizes negative/NaN seeds, and respects baseUrl', () => {
        // Arrange & Act & Assert
        expect(pickLaplaceVoiceClip(undefined, 0)).toBe('/assets/audio/laplace/neutral_1.mp3');
        expect(pickLaplaceVoiceClip('invalid' as any, -1)).toBe('/assets/audio/laplace/neutral_2.mp3');
        expect(pickLaplaceVoiceClip('serious', Number.NaN)).toBe('/assets/audio/laplace/serious_1.mp3');
        expect(pickLaplaceVoiceClip('happy', 0, '/rpg-eternal')).toBe('/rpg-eternal/assets/audio/laplace/happy_1.mp3');
    });

    it('plays a clip with clamped volume, stops previous audio, and resets on ended/error', () => {
        // Arrange
        const created: AudioElementLike[] = [];
        const player = createLaplaceVoiceCuePlayer(() => {
            const audio = createMockAudio();
            created.push(audio);
            return audio;
        });

        // Act - first play
        const started1 = player.playCue('serious', { seed: 0, volume: 2.5 });
        // Assert
        expect(started1).toBe(true);
        expect(player.isPlaying()).toBe(true);
        expect(created[0].volume).toBe(1);
        expect(created[0].src).toBe('/assets/audio/laplace/serious_1.mp3');

        // Act - second play stops first
        player.playCue('happy', { seed: 1, volume: -1 });
        expect(created[0].pause).toHaveBeenCalledTimes(1);
        expect(created[1].volume).toBe(0);
        expect(created[1].src).toBe('/assets/audio/laplace/happy_2.mp3');

        // Act - ended resets state
        created[1].onended?.();
        expect(player.isPlaying()).toBe(false);

        // Act - error resets state
        player.playCue('neutral', { seed: 0 });
        expect(player.isPlaying()).toBe(true);
        created[2].onerror?.(new Error('decode fail'));
        expect(player.isPlaying()).toBe(false);
    });

    it('handles thrown factory errors and rejected play promises safely', async () => {
        // Arrange
        const throwingPlayer = new LaplaceVoiceCuePlayer(() => {
            throw new Error('No Audio');
        });
        let mockAudio!: AudioElementLike;
        const rejectingPlayer = new LaplaceVoiceCuePlayer(() => {
            mockAudio = createMockAudio(() => Promise.reject(new Error('autoplay blocked')));
            return mockAudio;
        });

        // Act
        const thrownResult = throwingPlayer.playCue('neutral');
        const rejectedResult = rejectingPlayer.playCue('surprised');
        await Promise.resolve();
        await Promise.resolve();

        // Assert
        expect(thrownResult).toBe(false);
        expect(throwingPlayer.isPlaying()).toBe(false);
        expect(rejectedResult).toBe(true);
        expect(rejectingPlayer.isPlaying()).toBe(false);
    });
});
