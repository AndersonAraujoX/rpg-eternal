import { describe, expect, it } from 'vitest';
import { canBuildIndustry, canOpenGalaxy, type AccessRuleState } from '../../engine/accessRules';
import { getDungeonReward, getMasteryCost } from '../../engine/dungeonRewards';
import { HARD_GATES } from '../../engine/hardGates';
import { gainHeroXp, getHeroMaxXp, resetHero } from '../../engine/heroProgression';
import { INITIAL_HEROES } from '../../engine/initialData';
import { getProgressionNodeById } from '../../engine/progressionTree';
import { resolveSavedAscensions } from '../../engine/saveMigration';
import { isDestinationUnlocked } from '../../engine/shortcutGuard';

const b = (...ids: string[]) => ids.map(id => ({ id, level: 1 })) as any[];

describe('Árvore, portões e trava real concordam', () => {
    const pairs = [['guilds', 'guild'], ['backroom', 'backrooms'], ['industry', 'industry'], ['galaxy', 'galaxy']] as const;
    const states: AccessRuleState[] = [];
    for (const bossLevel of [1, 10, 30, 100, 200]) for (const highestFloor of [10, 50, 80, 200])
        for (const buildings of [[], b('guild_hall'), b('backrooms_manager'), b('backrooms_manager', 'industry')])
            for (const outerSpaceUnlocked of [false, true]) for (const backroomsUnlockedTechs of [[], ['alchemical_distill'], ['space_tech']])
                states.push({ bossLevel, highestFloor, buildings, outerSpaceUnlocked, backroomsUnlockedTechs });

    it.each(pairs)('nó %s abre exatamente quando o destino %s abre', (nodeId, destination) => {
        const node = getProgressionNodeById(nodeId)!;
        for (const s of states) {
            const real = isDestinationUnlocked(destination, { voidAscensions: 0, ...s } as any).unlocked;
            expect(node.checkUnlocked(s as any), JSON.stringify(s)).toBe(real);
            if (!real) expect(node.getProgress(s as any).percentage).toBeLessThan(100);
        }
    });

    it.each(['backrooms', 'industry', 'galaxy'] as const)('marco %s segue a trava real', era => {
        const gate = HARD_GATES.find(g => g.era === era)!;
        for (const s of states) {
            expect(gate.checkMilestone(s)).toBe(isDestinationUnlocked(era, { voidAscensions: 0, ...s } as any).unlocked);
        }
    });

    it('Espaço Sideral não abre sem Indústria, por mais forte que seja o chefe', () => {
        expect(canOpenGalaxy({ bossLevel: 500 }).unlocked).toBe(false);
        expect(canOpenGalaxy({ bossLevel: 50, buildings: b('industry') }).unlocked).toBe(false);
        expect(canOpenGalaxy({ bossLevel: 100, buildings: b('industry') }).unlocked).toBe(true);
    });

    it('Indústria depende do M.E.G.', () => {
        expect(canBuildIndustry({ highestFloor: 200 })).toBe(false);
        expect(canBuildIndustry({ highestFloor: 50, buildings: b('backrooms_manager') })).toBe(true);
        expect(canBuildIndustry({ highestFloor: 10, buildings: b('backrooms_manager'), backroomsUnlockedTechs: ['alchemical_distill'] })).toBe(true);
    });
});

describe('Progressão dos heróis', () => {
    it('a curva cresce sempre e mantém o começo original', () => {
        expect([1, 2, 3].map(getHeroMaxXp)).toEqual([100, 150, 225]);
        for (let l = 1; l < 120; l++) expect(getHeroMaxXp(l + 1)).toBeGreaterThan(getHeroMaxXp(l));
    });

    it('sobe vários níveis de uma vez, ignorando maxXp adulterado ou ausente', () => {
        expect(gainHeroXp({ level: 1, xp: 0, statPoints: 0 }, 260)).toEqual({ level: 3, xp: 10, maxXp: 225, statPoints: 10 });
        expect(gainHeroXp({ level: 20, xp: 0, maxXp: 100, statPoints: 0 }, 500).level).toBe(20);
    });

    it('reinício devolve atributos de fábrica e paga os pontos do nível inicial', () => {
        const template = INITIAL_HEROES[0];
        const grown = { ...template, level: 40, unlocked: true, assignment: 'combat' as const, stats: { ...template.stats, attack: 9999 } };
        expect(resetHero(grown, template)).toMatchObject({ level: 1, xp: 0, maxXp: 100, statPoints: 0, unlocked: true, stats: template.stats });
        expect(resetHero(grown, template, 5).statPoints).toBe(20);
    });
});

describe('Save e Masmorra', () => {
    it('save antigo recupera Ascensões pela Divindade obtida e gasta', () => {
        expect(resolveSavedAscensions({ divinity: 2, constellations: [{ level: 3, cost: 1 }] })).toBe(5);
        expect(resolveSavedAscensions({ buildings: [{ id: 'breeding_center', level: 1 }] })).toBe(1);
        expect(resolveSavedAscensions({ voidAscensions: 0, divinity: 9 })).toBe(0);
        expect(resolveSavedAscensions({})).toBe(0);
    });

    it('inimigos rendem XP e Fichas, e a Maestria pesa', () => {
        const mob = { name: 'x', level: 2, hp: 1, maxHp: 1, damage: 1, type: 'mob' as const, xp: 20 };
        const mastery = { explorerLevel: 0, slayerLevel: 5, looterLevel: 2, trapSenseLevel: 0 };
        expect(getDungeonReward({ type: 'enemy', level: 2, mob }, mastery)).toMatchObject({ xp: 40, tokens: 1 });
        expect(getDungeonReward({ type: 'chest', level: 2 }, mastery).itemChance).toBeCloseTo(0.4);
        expect(getMasteryCost(1)).toBe(15);
    });
});
