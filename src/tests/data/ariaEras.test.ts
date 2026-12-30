import { describe, it, expect } from 'vitest';
import { ARIA_ERAS, getAriaEraPortraitFrame, resolveAriaEra, type AriaEraId } from '../../data/ariaEras';
import type { AriaEmotion } from '../../data/ariaPortraits';
import { STORY_CHAPTERS } from '../../data/storyTutorial';

describe('ariaEras (AAA Pattern)', () => {
    describe('resolveAriaEra - Happy Path', () => {
        it('should map story acts 1..7 monotonically to ruins, guild, liminal, and cosmic eras', () => {
            // Arrange & Act & Assert
            expect(resolveAriaEra({ act: 1 }).id).toBe('ruins');
            expect(resolveAriaEra({ act: 2 }).id).toBe('guild');
            expect(resolveAriaEra({ act: 3 }).id).toBe('liminal');
            expect(resolveAriaEra({ act: 4 }).id).toBe('liminal');
            expect(resolveAriaEra({ act: 5 }).id).toBe('liminal');
            expect(resolveAriaEra({ act: 6 }).id).toBe('cosmic');
            expect(resolveAriaEra({ act: 7 }).id).toBe('cosmic');
        });

        it('should resolve era from chapterIndex across progression and completed state', () => {
            // Arrange
            const firstActIdx = STORY_CHAPTERS.findIndex(c => c.act === 1);
            const thirdActIdx = STORY_CHAPTERS.findIndex(c => c.act === 3);

            // Act & Assert
            expect(resolveAriaEra({ chapterIndex: firstActIdx }).id).toBe('ruins');
            expect(resolveAriaEra({ chapterIndex: thirdActIdx }).id).toBe('liminal');
            expect(resolveAriaEra({ chapterIndex: STORY_CHAPTERS.length }).id).toBe('cosmic');
        });

        it('should resolve era from world flags and progressionStage fallback', () => {
            // Arrange & Act & Assert
            expect(resolveAriaEra({ outerSpaceUnlocked: true }).id).toBe('cosmic');
            expect(resolveAriaEra({ hasMeg: true }).id).toBe('liminal');
            expect(resolveAriaEra({ hasTown: true }).id).toBe('guild');
            expect(resolveAriaEra({ progressionStage: 'early' }).id).toBe('ruins');
            expect(resolveAriaEra({ progressionStage: 'mid' }).id).toBe('guild');
            expect(resolveAriaEra({ progressionStage: 'advanced' }).id).toBe('liminal');
            expect(resolveAriaEra({ progressionStage: 'endgame' }).id).toBe('cosmic');
        });
    });

    describe('Edge Cases & Design Integrity', () => {
        it('should fallback safely to ruins for undefined, empty, negative, or NaN inputs', () => {
            // Arrange & Act & Assert
            expect(resolveAriaEra().id).toBe('ruins');
            expect(resolveAriaEra({}).id).toBe('ruins');
            expect(resolveAriaEra({ chapterIndex: -5 }).id).toBe('ruins');
            expect(resolveAriaEra({ chapterIndex: Number.NaN }).id).toBe('ruins');
        });

        it('should provide crisp anti-ai-design classes and valid metadata for all 4 eras', () => {
            // Arrange
            const ids: AriaEraId[] = ['ruins', 'guild', 'liminal', 'cosmic'];
            const bannedPatterns = /bg-gradient-to-|shadow-\[0_0_|animate-pulse|animate-ping|backdrop-blur/;

            // Act & Assert
            for (const id of ids) {
                const era = ARIA_ERAS[id];
                expect(era.portrait).toBeTruthy();
                expect(era.eraBadge).toBeTruthy();
                expect(era.roleTitle).toBeTruthy();
                const allClasses = [
                    era.containerClass,
                    era.headerClass,
                    era.dialogueBoxClass,
                    era.accentButtonClass,
                    era.badgeClass,
                    era.portraitBorderClass,
                ].join(' ');
                expect(allClasses).not.toMatch(bannedPatterns);
            }
        });
    });

    describe('getAriaEraPortraitFrame (AAA)', () => {
        it('should return distinct era-specific talking frames when mouthOpen is true', () => {
            // Arrange
            const ids: AriaEraId[] = ['ruins', 'guild', 'liminal', 'cosmic'];

            // Act
            const closedFrames = ids.map(id => getAriaEraPortraitFrame(id, 'neutral', false));
            const openFrames = ids.map(id => getAriaEraPortraitFrame(id, 'neutral', true));

            // Assert
            ids.forEach((_, idx) => {
                expect(openFrames[idx]).toBeTruthy();
                expect(openFrames[idx]).not.toBe(closedFrames[idx]);
            });
            expect(new Set(openFrames).size).toBe(4);
        });

        it('should return distinct frames for available emotions within each era', () => {
            // Arrange & Act & Assert
            expect(getAriaEraPortraitFrame('ruins', 'happy', false)).not.toBe(
                getAriaEraPortraitFrame('ruins', 'neutral', false)
            );
            expect(getAriaEraPortraitFrame('ruins', 'serious', false)).not.toBe(
                getAriaEraPortraitFrame('ruins', 'happy', false)
            );
            expect(getAriaEraPortraitFrame('liminal', 'happy', false)).not.toBe(
                getAriaEraPortraitFrame('liminal', 'neutral', false)
            );
            expect(getAriaEraPortraitFrame('liminal', 'surprised', false)).not.toBe(
                getAriaEraPortraitFrame('liminal', 'happy', false)
            );
            expect(getAriaEraPortraitFrame('cosmic', 'happy', false)).not.toBe(
                getAriaEraPortraitFrame('cosmic', 'neutral', false)
            );
            expect(getAriaEraPortraitFrame('cosmic', 'surprised', false)).not.toBe(
                getAriaEraPortraitFrame('cosmic', 'happy', false)
            );
        });

        it('should fallback safely to guild and neutral for invalid or undefined arguments', () => {
            // Arrange
            const expectedNeutral = getAriaEraPortraitFrame('guild', 'neutral', false);
            const expectedOpen = getAriaEraPortraitFrame('guild', 'neutral', true);

            // Act & Assert
            expect(getAriaEraPortraitFrame(undefined, undefined, false)).toBe(expectedNeutral);
            expect(getAriaEraPortraitFrame('unknown' as AriaEraId, 'bad' as AriaEmotion, false)).toBe(expectedNeutral);
            expect(getAriaEraPortraitFrame('unknown' as AriaEraId, 'bad' as AriaEmotion, true)).toBe(expectedOpen);
        });
    });
});
