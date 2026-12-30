import { describe, it, expect } from 'vitest';
import {
    STORY_CHAPTERS,
    INITIAL_STORY_TUTORIAL_STATE,
    resolveStoryProgress,
    hydrateStoryTutorialState
} from '../../data/storyTutorial';

describe('storyTutorial data & narrative order (AAA)', () => {
    it('deve possuir 23 capítulos divididos corretamente nos 7 Atos', () => {
        // Arrange & Act
        const actCounts = [1, 2, 3, 4, 5, 6, 7].map(
            act => STORY_CHAPTERS.filter(c => c.act === act).length
        );

        // Assert
        expect(STORY_CHAPTERS).toHaveLength(23);
        expect(actCounts).toEqual([3, 3, 3, 4, 3, 3, 4]);
        expect(STORY_CHAPTERS.map(c => c.chapterNumber)).toEqual(
            Array.from({ length: 23 }, (_, idx) => idx + 1)
        );
        expect(STORY_CHAPTERS[2].id).toBe('cap_3_town_hall');
        expect(STORY_CHAPTERS[3].id).toBe('cap_4_tower_reveal');
        expect(STORY_CHAPTERS[5].id).toBe('cap_5b_first_rebirth');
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

    it('deve exigir Prefeitura no Capítulo 3 e permitir avanço retroativo em saves completos', () => {
        // Arrange
        const advancedSave = {
            gold: 50000,
            boss: { level: 160 },
            heroes: [{ id: 'h1', unlocked: true }, { id: 'h2', unlocked: true }],
            highestFloor: 220,
            buildings: [
                { id: 'town_hall', level: 1 },
                { id: 'backrooms_manager', level: 1 },
                { id: 'guild_hall', level: 1 },
                { id: 'industry', level: 3 }
            ],
            gameStats: { itemsForged: 1 },
            backroomsUnlockedTechs: ['alchemical_distill', 'dimensional_pack', 'rift_tech', 'tech_black_market'],
            backroomsFloor: 75,
            guild: { totalContribution: 10000 },
            territories: [{ owner: 'player' }],
            outerSpaceUnlocked: true,
            voidAscensions: 1,
            scpUnlocked: true
        };

        // Act
        const result = resolveStoryProgress(0, advancedSave);

        // Assert
        expect(result.nextIndex).toBe(STORY_CHAPTERS.length);
        expect(result.newlyCompleted).toHaveLength(23);
    });

    it('Ato IV segue Sede, liderança, território, Era do Vapor e leva ao Ato V', () => {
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
        expect(nextId({ ...owner, backroomsFloor: 16 })).toBe('cap_13_industry_awakening');
        // Quem passou do selo antes desta regra não precisa voltar para dominar o primeiro território
        expect(nextId({ ...leader, backroomsFloor: 40 })).toBe('cap_13_industry_awakening');
    });

    it('Atos V, VI e VII avançam em sequência da Indústria até a Ascensão', () => {
        // Arrange
        const afterAct4 = {
            gold: 50000,
            boss: { level: 50 },
            heroes: [{ unlocked: true }, { unlocked: true }],
            highestFloor: 50,
            buildings: [
                { id: 'town_hall', level: 1 },
                { id: 'barracks', level: 1 },
                { id: 'backrooms_manager', level: 1 },
                { id: 'guild_hall', level: 1 }
            ],
            backroomsUnlockedTechs: ['alchemical_distill'],
            backroomsFloor: 16,
            guild: { totalContribution: 10000 },
            territories: [{ owner: 'player' }],
            outerSpaceUnlocked: false,
            voidAscensions: 0
        };
        const nextId = (s: unknown) => STORY_CHAPTERS[resolveStoryProgress(0, s).nextIndex]?.id;

        // Act & Assert
        expect(nextId(afterAct4)).toBe('cap_13_industry_awakening');

        const s13 = { ...afterAct4, buildings: [...afterAct4.buildings, { id: 'industry', level: 1 }] };
        expect(nextId(s13)).toBe('cap_14_electric_frontier');

        const s14 = { ...s13, backroomsFloor: 31 };
        expect(nextId(s14)).toBe('cap_15_site19_containment');

        const s15 = { ...s14, scpUnlocked: true };
        expect(nextId(s15)).toBe('cap_16_temporal_rifts');

        const s16 = { ...s15, highestFloor: 120 };
        expect(nextId(s16)).toBe('cap_17_world_titan');

        const s17 = { ...s16, boss: { level: 150 } };
        expect(nextId(s17)).toBe('cap_18_liminal_era7');

        const s18 = { ...s17, backroomsUnlockedTechs: [...s17.backroomsUnlockedTechs, 'tech_black_market'] };
        expect(nextId(s18)).toBe('cap_19_outer_space');

        const s19 = { ...s18, outerSpaceUnlocked: true };
        expect(nextId(s19)).toBe('cap_19b_steel_fleet');

        const s19b = { ...s19, fusionState: { ships: [{ id: 's1' }] } };
        expect(nextId(s19b)).toBe('cap_19c_star_forge');

        const s19c = { ...s19b, starForgeDailyUses: 1 };
        expect(nextId(s19c)).toBe('cap_20_eternal_ascension');

        const s20 = { ...s19c, voidAscensions: 1 };
        expect(nextId(s20)).toBeUndefined();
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

    it('Atos V, VI e VII apontam botões de ação para telas já liberadas durante o capítulo', () => {
        // Arrange
        const find = (id: string) => STORY_CHAPTERS.find(c => c.id === id)!;

        // Act & Assert
        expect(find('cap_5b_first_rebirth').targetModal).toBe('prestige');
        expect(find('cap_13_industry_awakening').targetModal).toBe('town');
        expect(find('cap_16_temporal_rifts').targetModal).toBe('tower');
        expect(find('cap_17_world_titan').targetModal).toBe('tavern');
        expect(find('cap_19_outer_space').targetModal).toBe('backrooms');
        expect(find('cap_19b_steel_fleet').targetModal).toBe('galaxy');
        expect(find('cap_19c_star_forge').targetModal).toBe('star_forge');
        expect(find('cap_20_eternal_ascension').targetModal).toBe('tower');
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
