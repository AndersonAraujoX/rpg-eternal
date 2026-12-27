import { describe, it, expect } from 'vitest';
import {
    STORY_CHAPTERS,
    INITIAL_STORY_TUTORIAL_STATE,
    resolveStoryProgress,
    hydrateStoryTutorialState
} from '../../data/storyTutorial';

describe('storyTutorial data & narrative order (AAA)', () => {
    it('deve possuir 12 capítulos divididos corretamente nos 4 Atos', () => {
        // Arrange & Act
        const act1 = STORY_CHAPTERS.filter(c => c.act === 1);
        const act2 = STORY_CHAPTERS.filter(c => c.act === 2);
        const act3 = STORY_CHAPTERS.filter(c => c.act === 3);

        // Assert
        expect(STORY_CHAPTERS).toHaveLength(12);
        expect(STORY_CHAPTERS.filter(c => c.act === 4)).toHaveLength(4);
        expect(STORY_CHAPTERS.map(c => c.chapterNumber)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
        expect(act1).toHaveLength(3);
        expect(act2).toHaveLength(2);
        expect(act3).toHaveLength(3);
        expect(act1[2].id).toBe('cap_3_town_hall');
        expect(act2[0].id).toBe('cap_4_tower_reveal');
    });

    it('não deve mencionar a Torre nos diálogos do Ato I (só após a Prefeitura no Ato II)', () => {
        // Arrange
        const act1Chapters = STORY_CHAPTERS.filter(c => c.act === 1);
        const towerReveal = STORY_CHAPTERS.find(c => c.id === 'cap_4_tower_reveal')!;

        // Act
        const act1MentionsTower = act1Chapters.some(ch => {
            const combined = [ch.title, ch.dialogue, ch.objectiveDescription, ch.hint, ...ch.dialogueLines].join(' ');
            return /torre/i.test(combined);
        });

        // Assert
        expect(act1MentionsTower).toBe(false);
        expect(towerReveal.act).toBe(2);
        expect(towerReveal.dialogue).toMatch(/Torre da Eternidade/i);
    });

    it('deve exigir Prefeitura no Capítulo 3 e permitir avanço retroativo em saves antigos', () => {
        // Arrange
        const advancedSave = {
            gold: 50000,
            boss: { level: 15 },
            heroes: [{ id: 'h1', unlocked: true }, { id: 'h2', unlocked: true }],
            highestFloor: 10,
            buildings: [{ id: 'town_hall', level: 1 }, { id: 'backrooms_manager', level: 1 }],
            gameStats: { itemsForged: 1 },
            backroomsUnlockedTechs: ['alchemical_distill'],
            backroomsFloor: 16,
            guild: { totalContribution: 10000 },
            territories: [{ owner: 'player' }]
        };

        // Act
        const result = resolveStoryProgress(0, advancedSave);

        // Assert
        expect(result.nextIndex).toBe(STORY_CHAPTERS.length);
        expect(result.newlyCompleted).toHaveLength(12);
    });

    it('Ato IV segue Sede, liderança, território e Era do Vapor nessa ordem', () => {
        const base = {
            gold: 50000, boss: { level: 15 }, heroes: [{ unlocked: true }, { unlocked: true }], highestFloor: 10,
            buildings: [{ id: 'town_hall', level: 1 }, { id: 'barracks', level: 1 }, { id: 'backrooms_manager', level: 1 }],
            backroomsUnlockedTechs: ['alchemical_distill'], backroomsFloor: 15, guild: null as unknown, territories: [{ owner: 'Xang' }]
        };
        const nextId = (s: unknown) => STORY_CHAPTERS[resolveStoryProgress(0, s).nextIndex]?.id;

        expect(nextId(base)).toBe('cap_9_guild_hall');
        const hall = { ...base, buildings: [...base.buildings, { id: 'guild_hall', level: 1 }] };
        expect(nextId(hall)).toBe('cap_10_guild_leader');
        expect(nextId({ ...hall, guild: { totalContribution: 9999 } })).toBe('cap_10_guild_leader');
        const leader = { ...hall, guild: { totalContribution: 10000 } };
        expect(nextId(leader)).toBe('cap_11_first_territory');
        const owner = { ...leader, territories: [{ owner: 'player' }] };
        expect(nextId(owner)).toBe('cap_12_steam_age');
        expect(nextId({ ...owner, backroomsFloor: 16 })).toBeUndefined();
        // Quem passou do selo antes desta regra não precisa voltar para dominar o primeiro território
        expect(nextId({ ...leader, backroomsFloor: 40 })).toBeUndefined();
    });

    it('deve parar no Capítulo 3 quando o jogador tem heróis mas ainda não ergueu a Prefeitura', () => {
        // Arrange
        const preTownHallState = {
            gold: 2000,
            boss: { level: 5 },
            heroes: [{ id: 'h1', unlocked: true }, { id: 'h2', unlocked: true }],
            buildings: [],
            highestFloor: 1
        };

        // Act
        const result = resolveStoryProgress(0, preTownHallState);

        // Assert
        expect(result.nextIndex).toBe(2);
        expect(STORY_CHAPTERS[result.nextIndex].id).toBe('cap_3_town_hall');
    });

    it('deve hidratar defensivamente saves nulos, inválidos ou com índice fora do limite', () => {
        // Arrange & Act
        const fromNull = hydrateStoryTutorialState(null);
        const fromBadType = hydrateStoryTutorialState('corrompido');
        const fromOverflow = hydrateStoryTutorialState({
            currentChapterIndex: 999,
            seenCutsceneIds: ['cap_1_encounter', 'cap_1_encounter', 42],
            completedChapterIds: ['cap_1_encounter', null]
        });

        // Assert
        expect(fromNull).toEqual(INITIAL_STORY_TUTORIAL_STATE);
        expect(fromBadType).toEqual(INITIAL_STORY_TUTORIAL_STATE);
        expect(fromOverflow.currentChapterIndex).toBe(STORY_CHAPTERS.length);
        expect(fromOverflow.seenCutsceneIds).toEqual(['cap_1_encounter']);
        expect(fromOverflow.completedChapterIds).toEqual(['cap_1_encounter']);
    });

    it('deve tolerar estado nulo em checkCondition e calculateProgress sem lançar exceção', () => {
        // Arrange & Act & Assert
        for (const ch of STORY_CHAPTERS) {
            expect(ch.checkCondition(null)).toBe(false);
            const prog = ch.calculateProgress(undefined);
            expect(prog.percentage).toBeGreaterThanOrEqual(0);
            expect(prog.percentage).toBeLessThanOrEqual(100);
        }
    });
});
