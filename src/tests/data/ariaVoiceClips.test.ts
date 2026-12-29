import { describe, it, expect } from 'vitest';
import {
    ARIA_VOICE_CLIPS,
    pickAriaVoiceClip,
    resolveAssetUrl
} from '../../data/ariaVoiceClips';
import type { AriaEmotion } from '../../data/ariaPortraits';

describe('ariaVoiceClips (AAA)', () => {
    it('deve retornar URLs válidas e alternar variações deterministicamente via seed', () => {
        // Arrange
        const emotions: AriaEmotion[] = ['neutral', 'happy', 'serious', 'surprised'];

        // Act & Assert
        for (const emotion of emotions) {
            const first = pickAriaVoiceClip(emotion, 0, '/');
            const second = pickAriaVoiceClip(emotion, 1, '/');
            expect(first).toBe(`/${ARIA_VOICE_CLIPS[emotion][0]}`);
            expect(second).toBe(`/${ARIA_VOICE_CLIPS[emotion][1]}`);
            expect(first).not.toBe(second);
        }
    });

    it('deve normalizar baseUrl para GitHub Pages sem barras duplicadas', () => {
        // Arrange & Act
        const withTrailingSlash = resolveAssetUrl('assets/audio/aria/happy_1.mp3', '/rpg-eternal/');
        const withoutTrailingSlash = resolveAssetUrl('/assets/audio/aria/happy_1.mp3', '/rpg-eternal');
        const rootBase = resolveAssetUrl('/assets/audio/aria/happy_1.mp3', '/');

        // Assert
        expect(withTrailingSlash).toBe('/rpg-eternal/assets/audio/aria/happy_1.mp3');
        expect(withoutTrailingSlash).toBe('/rpg-eternal/assets/audio/aria/happy_1.mp3');
        expect(rootBase).toBe('/assets/audio/aria/happy_1.mp3');
    });

    it('deve fazer fallback seguro para neutral e seed inválido/negativo', () => {
        // Arrange & Act
        const invalidEmotion = pickAriaVoiceClip('unknown' as AriaEmotion, 0, '/');
        const nanSeed = pickAriaVoiceClip('happy', Number.NaN, '/');
        const negativeSeed = pickAriaVoiceClip('happy', -3, '/');

        // Assert
        expect(invalidEmotion).toBe(`/${ARIA_VOICE_CLIPS.neutral[0]}`);
        expect(nanSeed).toBe(`/${ARIA_VOICE_CLIPS.happy[0]}`);
        expect(negativeSeed).toBe(`/${ARIA_VOICE_CLIPS.happy[1]}`);
    });
});
