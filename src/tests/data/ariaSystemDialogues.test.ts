import { describe, it, expect } from 'vitest';
import {
    SYSTEM_INTRO_DIALOGUES,
    resolveSystemDialogue,
    storyChapterToScene
} from '../../data/ariaSystemDialogues';
import { STORY_CHAPTERS } from '../../data/storyTutorial';

describe('ariaSystemDialogues (AAA)', () => {
    describe('resolveSystemDialogue - first visit', () => {
        it('deve retornar a cena de introdução na primeira visita a um sistema conhecido', () => {
            // Arrange
            const visited = new Set<string>();

            // Act
            const scene = resolveSystemDialogue('town', {}, visited);

            // Assert
            expect(scene).not.toBeNull();
            expect(scene?.id).toBe('intro_town');
            expect(scene?.mode).toBe('system');
            expect(scene?.badge).toBe('Novo Sistema');
            expect(scene?.title).toBe(SYSTEM_INTRO_DIALOGUES.town.title);
            expect(scene?.lines.length).toBeGreaterThan(0);
        });

        it('deve retornar null na primeira visita para um sistema desconhecido ou inválido', () => {
            // Arrange
            const visited = new Set<string>();

            // Act & Assert
            expect(resolveSystemDialogue('unknown_modal', {}, visited)).toBeNull();
            expect(resolveSystemDialogue('', {}, visited)).toBeNull();
        });
    });

    describe('resolveSystemDialogue - contextual revisits', () => {
        it('deve reagir a Mercado em Boom e Crash após primeira visita', () => {
            // Arrange
            const visited = new Set(['market']);

            // Act
            const boomScene = resolveSystemDialogue('market', { marketTrend: { type: 'boom' } }, visited);
            const crashScene = resolveSystemDialogue('market', { marketTrend: { type: 'crash' } }, visited);
            const neutralScene = resolveSystemDialogue('market', { marketTrend: { type: 'flat' } }, visited);

            // Assert
            expect(boomScene?.id).toBe('ctx_market_boom');
            expect(boomScene?.emotion).toBe('happy');
            expect(crashScene?.id).toBe('ctx_market_crash');
            expect(crashScene?.emotion).toBe('serious');
            expect(neutralScene).toBeNull();
        });

        it('deve lembrar de erguer a Prefeitura quando ausente na Vila', () => {
            // Arrange
            const visited = new Set(['town']);

            // Act
            const missingHall = resolveSystemDialogue('town', { buildings: [] }, visited);
            const hasHall = resolveSystemDialogue(
                'town',
                { buildings: [{ id: 'town_hall', level: 1 }] },
                visited
            );

            // Assert
            expect(missingHall?.id).toBe('ctx_town_no_hall');
            expect(missingHall?.emotion).toBe('serious');
            expect(hasHall).toBeNull();
        });

        it('deve avisar quando Jardim tem colheita pronta e quando Backrooms tem pouca Água', () => {
            // Arrange
            const visited = new Set(['garden', 'backrooms']);

            // Act
            const gardenScene = resolveSystemDialogue(
                'garden',
                { gardenPlots: [{ growth: 100 }] },
                visited
            );
            const backroomsScene = resolveSystemDialogue(
                'backrooms',
                { backroomsResources: { almondWater: 1 } },
                visited
            );

            // Assert
            expect(gardenScene?.id).toBe('ctx_garden_ready');
            expect(gardenScene?.emotion).toBe('happy');
            expect(backroomsScene?.id).toBe('ctx_backrooms_low_water');
            expect(backroomsScene?.emotion).toBe('serious');
        });

        it('deve lidar defensivamente com estado nulo ou indefinido', () => {
            // Arrange
            const visited = new Set(['market', 'garden', 'galaxy']);

            // Act & Assert
            expect(() => resolveSystemDialogue('market', null, visited)).not.toThrow();
            expect(() => resolveSystemDialogue('garden', undefined, visited)).not.toThrow();
            expect(resolveSystemDialogue('galaxy', null, visited)).toBeNull();
        });
    });

    describe('storyChapterToScene', () => {
        it('deve converter um StoryChapter em AriaDialogueScene de modo story', () => {
            // Arrange
            const chapter = STORY_CHAPTERS[0];

            // Act
            const scene = storyChapterToScene(chapter, STORY_CHAPTERS.length);

            // Assert
            expect(scene.id).toBe(chapter.id);
            expect(scene.mode).toBe('story');
            expect(scene.title).toBe(chapter.title);
            expect(scene.lines).toEqual(chapter.dialogueLines);
            expect(scene.objectiveDescription).toBe(chapter.objectiveDescription);
            expect(scene.targetModal).toBe(chapter.targetModal);
        });
    });
});
