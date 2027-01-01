import { describe, it, expect, vi } from 'vitest';
import {
    MYSTERIOUS_ENTITY_VOICE_CLIPS,
    MYSTERIOUS_ENTITY_VOID_CLIP,
    pickMysteriousEntityVoiceClip,
} from '../../data/mysteriousEntityVoiceClips';
import { createMysteriousEntityVoiceCuePlayer } from '../../engine/mysteriousEntityVoiceCue';
import type { AudioElementLike } from '../../engine/ariaVoiceCue';
import type { MysteriousEntityStageId } from '../../engine/mysteriousEntity';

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

describe('mysteriousEntityVoiceCue (AAA)', () => {
    it('resolves voice clip URLs for all 5 stages and void threshold context', () => {
        // Arrange
        const stages: MysteriousEntityStageId[] = [
            'threshold',
            'first_seal',
            'eternal_sentinel',
            'void_herald',
            'core_witness',
        ];

        // Act & Assert
        for (const stage of stages) {
            expect(pickMysteriousEntityVoiceClip(stage, 'ascension', '/')).toBe(
                `/${MYSTERIOUS_ENTITY_VOICE_CLIPS[stage]}`
            );
        }
        expect(pickMysteriousEntityVoiceClip('threshold', 'void', '/')).toBe(
            `/${MYSTERIOUS_ENTITY_VOID_CLIP}`
        );
        expect(pickMysteriousEntityVoiceClip('invalid' as MysteriousEntityStageId, 'ascension', '/')).toBe(
            `/${MYSTERIOUS_ENTITY_VOICE_CLIPS.threshold}`
        );
    });

    it('emits speaking state changes across play, onended, onerror, and stop', () => {
        // Arrange
        const audio = makeMockAudio();
        const speakingEvents: boolean[] = [];
        const player = createMysteriousEntityVoiceCuePlayer(
            vi.fn(() => audio),
            '/',
            (s) => speakingEvents.push(s)
        );

        // Act
        const started = player.playCue('first_seal', 'ascension', { volume: 1.5 });
        const clampedVolume = audio.volume;
        audio.onended?.();
        player.playCue('void_herald', 'void', { volume: Number.NaN });
        const defaultVol = audio.volume;
        player.stop();

        // Assert
        expect(started).toBe(true);
        expect(clampedVolume).toBe(1);
        expect(defaultVol).toBe(0.65);
        expect(player.isPlaying()).toBe(false);
        expect(audio.pause).toHaveBeenCalledTimes(1);
        expect(speakingEvents).toEqual([true, false, true, false]);
    });

    it('returns false safely and stays idle when audioFactory throws', () => {
        // Arrange
        const onSpeakingChange = vi.fn();
        const player = createMysteriousEntityVoiceCuePlayer(
            vi.fn(() => { throw new Error('Audio unavailable'); }),
            '/',
            onSpeakingChange
        );

        // Act
        const ok = player.playCue('threshold', 'ascension');

        // Assert
        expect(ok).toBe(false);
        expect(player.isPlaying()).toBe(false);
        expect(onSpeakingChange).not.toHaveBeenCalled();
    });
});
