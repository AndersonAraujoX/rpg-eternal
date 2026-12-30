import { describe, expect, it } from 'vitest';
import {
    STORY_CHAPTERS,
    hydrateStoryTutorialState,
    type StoryChapter,
} from '../../data/storyTutorial';

const makeChapter = (id: string, chapterNumber: number): StoryChapter => ({
    ...STORY_CHAPTERS[0],
    id,
    chapterNumber,
    title: id,
    checkCondition: () => false,
    calculateProgress: () => ({ current: 0, max: 1, label: '0/1', percentage: 0 }),
});

describe('hydrateStoryTutorialState ID-aware migration (AAA)', () => {
    it('não deve regredir um save antigo quando um capítulo novo é inserido no meio da lista', () => {
        // Arrange: save antigo estava no índice 2 (cap_c), após concluir cap_a e cap_b
        const updatedChapters = [
            makeChapter('cap_a', 1),
            makeChapter('cap_b', 2),
            makeChapter('cap_new_mid', 3),
            makeChapter('cap_c', 4),
            makeChapter('cap_d', 5),
        ];
        const oldSave = {
            currentChapterIndex: 2,
            completedChapterIds: ['cap_a', 'cap_b', 'cap_c'],
            seenCutsceneIds: ['cap_a'],
        };

        // Act
        const hydrated = hydrateStoryTutorialState(oldSave, updatedChapters);

        // Assert: cap_c está no índice 3 agora, então deve avançar para índice 4 (cap_d)
        expect(hydrated.currentChapterIndex).toBe(4);
        expect(hydrated.currentChapterId).toBe('cap_d');
    });

    it('deve posicionar diretamente no índice do currentChapterId após inserção anterior', () => {
        // Arrange
        const updatedChapters = [
            makeChapter('cap_a', 1),
            makeChapter('cap_inserted', 2),
            makeChapter('cap_target', 3),
            makeChapter('cap_end', 4),
        ];
        const saved = {
            currentChapterIndex: 1,
            currentChapterId: 'cap_target',
            completedChapterIds: ['cap_a'],
            seenCutsceneIds: [],
        };

        // Act
        const hydrated = hydrateStoryTutorialState(saved, updatedChapters);

        // Assert
        expect(hydrated.currentChapterIndex).toBe(2);
        expect(hydrated.currentChapterId).toBe('cap_target');
    });

    it('deve manter retrocompatibilidade com parâmetro numérico e entradas inválidas', () => {
        // Arrange & Act
        const empty = hydrateStoryTutorialState(null, 8);
        const clamped = hydrateStoryTutorialState({ currentChapterIndex: 999 }, 5);
        const negative = hydrateStoryTutorialState({ currentChapterIndex: -3 }, 5);

        // Assert
        expect(empty.currentChapterIndex).toBe(0);
        expect(clamped.currentChapterIndex).toBe(5);
        expect(clamped.currentChapterId).toBeNull();
        expect(negative.currentChapterIndex).toBe(0);
    });
});
