import { describe, it, expect } from 'vitest';
import { HARD_GATES } from '../../engine/hardGates';
import { FEATURES_LIST } from '../../engine/features';
import { GLOBAL_SYNERGY_DEFINITIONS } from '../../engine/globalSynergies';
import { STORY_CHAPTERS } from '../../data/storyTutorial';
import { INITIAL_BUILDINGS } from '../../data/buildings';
import { detectNewlyUnlockedFeatures } from '../../engine/unlockNotifications';

const BACKROOMS_WORD_RE = /\bbackrooms\b/i;

describe('Limiar user-facing naming (AAA)', () => {
    it('uses Limiar instead of Backrooms in HARD_GATES, FEATURES_LIST, and unlockNotifications', () => {
        // Arrange
        const limiarGate = HARD_GATES.find((g) => g.era === 'backrooms');
        const limiarFeature = FEATURES_LIST.find((f) => f.id === 'backrooms_manager');

        // Act
        const [notice] = detectNewlyUnlockedFeatures(
            { backrooms_manager: false },
            { backrooms_manager: true },
            [limiarFeature!]
        );

        // Assert
        expect(limiarGate?.name).toContain('Limiar');
        expect(limiarFeature?.name).toContain('Limiar');
        expect(notice?.eraLabel).toBe('Limiar');

        for (const gate of HARD_GATES) {
            expect(gate.name).not.toMatch(BACKROOMS_WORD_RE);
            expect(gate.requirementText).not.toMatch(BACKROOMS_WORD_RE);
        }
        for (const feature of FEATURES_LIST) {
            expect(feature.name).not.toMatch(BACKROOMS_WORD_RE);
            expect(feature.description).not.toMatch(BACKROOMS_WORD_RE);
            expect(feature.unlockRequirementText).not.toMatch(BACKROOMS_WORD_RE);
        }
    });

    it('uses Limiar instead of Backrooms across synergy protocols, buildings, and story chapters', () => {
        // Arrange & Assert
        for (const def of GLOBAL_SYNERGY_DEFINITIONS) {
            expect(def.name).not.toMatch(BACKROOMS_WORD_RE);
            expect(def.description).not.toMatch(BACKROOMS_WORD_RE);
            expect(def.effectText).not.toMatch(BACKROOMS_WORD_RE);
        }

        for (const building of INITIAL_BUILDINGS) {
            expect(building.name).not.toMatch(BACKROOMS_WORD_RE);
            expect(building.description).not.toMatch(BACKROOMS_WORD_RE);
        }

        for (const chapter of STORY_CHAPTERS) {
            expect(chapter.title).not.toMatch(BACKROOMS_WORD_RE);
            expect(chapter.actTitle).not.toMatch(BACKROOMS_WORD_RE);
            if (Array.isArray(chapter.dialogues)) {
                expect(chapter.dialogues.join(' ')).not.toMatch(BACKROOMS_WORD_RE);
            }
        }
    });
});
