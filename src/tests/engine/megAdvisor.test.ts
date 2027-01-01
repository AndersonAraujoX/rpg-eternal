import { describe, it, expect } from 'vitest';
import { BACKROOMS_ENTITIES, INITIAL_BACKROOMS_EXPLORERS, getTransitionBoss, type BackroomsExplorer } from '../../engine/backrooms';
import { generateGuildWarMap } from '../../engine/guildWar';
import {
    MEG_PASSAGES, NO_GUILD, countOwnedTerritories, findNewEntrances, getMegGate, getPassageFloors, migrateFoundEntrances, isMegPassageBlocked, suggestMegNextStep, toMegGuildStatus, type MegAdvisorState
} from '../../engine/megAdvisor';

const guild = (n: number) => ({ hasGuild: true, foundEntrances: n });
const team = (over: Partial<BackroomsExplorer> = {}) => INITIAL_BACKROOMS_EXPLORERS.map(e => ({ ...e, ...over }));
const exploring = team({ status: 'exploring', assignedLevel: 'sec_1' });
const poor = { scrap: 0, almondWater: 0, anomalyParts: 0 };
const suggest = (over: Partial<MegAdvisorState>) => suggestMegNextStep({
    floor: 1, floorProgress: 0, bossHp: null, explorers: exploring, resources: poor, unlockedTechs: [],
    containedEntities: [], dimensionalInstability: 0, guild: NO_GUILD, ...over
});

describe('passagens da M.E.G. e territórios', () => {
    it('barra só no fim do caminho conhecido e abre com a entrada descoberta', () => {
        expect(isMegPassageBlocked(14, NO_GUILD)).toBe(false);
        expect(isMegPassageBlocked(15, NO_GUILD)).toBe(true);
        // sair da guilda não esconde de novo o que já foi achado
        expect(isMegPassageBlocked(15, { hasGuild: false, foundEntrances: 1 })).toBe(false);
        expect(isMegPassageBlocked(15, guild(1))).toBe(false);
        expect(isMegPassageBlocked(23, guild(1))).toBe(true);
        expect(isMegPassageBlocked(100, NO_GUILD)).toBe(false);
        expect(getMegGate(91, guild(0))).toBeNull();
    });

    it('todo mapa de guerra comporta a maior exigência', () => {
        for (let i = 0; i < 100; i++) {
            expect(generateGuildWarMap(100).filter(t => t.owner !== 'Ocean').length).toBeGreaterThanOrEqual(MEG_PASSAGES.length);
        }
    });

    it('toda entrada e o último andar têm um chefe, e as entradas cobrem até o 100 sem buracos', () => {
        for (const floor of [...MEG_PASSAGES, 100]) expect(getTransitionBoss(floor)?.maxHp).toBeGreaterThan(0);
        expect(getTransitionBoss(16)).toBeNull();
        MEG_PASSAGES.forEach((_, i) => expect(getPassageFloors(i)!.from).toBe(MEG_PASSAGES[i] + 1));
        expect(getPassageFloors(MEG_PASSAGES.length - 1)).toEqual({ from: 91, to: 100 });
        expect(getPassageFloors(MEG_PASSAGES.length)).toBeNull();
    });

    it('cada território revela uma única entrada, mesmo reconquistado', () => {
        const land = [{ id: 'a', owner: 'player' }, { id: 'b', owner: 'Xang' }];
        expect(findNewEntrances([], land).map(t => t.id)).toEqual(['a']);
        expect(findNewEntrances(['a'], land)).toEqual([]);
    });

    it('save antigo mantém abertas as entradas já atravessadas', () => {
        expect(migrateFoundEntrances(undefined, 40)).toHaveLength(4);
        expect(isMegPassageBlocked(38, guild(migrateFoundEntrances(undefined, 39).length))).toBe(false);
        expect(migrateFoundEntrances(undefined, 15)).toEqual([]);
        expect(migrateFoundEntrances(['a', 'a', 3], 40)).toEqual(['a']);
    });

    it('conta só territórios do jogador', () => {
        expect(countOwnedTerritories([{ owner: 'player' }, { owner: 'Xang' }])).toBe(1);
        expect(countOwnedTerritories(undefined)).toBe(0);
    });
});

describe('sugestão do próximo passo', () => {
    it('perigos vêm antes de tudo', () => {
        expect(suggest({ dimensionalInstability: 85, floor: 15, floorProgress: 100 }).id).toBe('instability');
    });

    it('explica o bloqueio e aponta para guilda ou guerra', () => {
        expect(suggest({ floor: 15, floorProgress: 100 })).toMatchObject({ id: 'gate_blocked', target: 'guild' });
        const s = suggest({ floor: 45, floorProgress: 100, guild: guild(3) });
        expect(s).toMatchObject({ target: 'guild_war' });
        expect(s.text).toContain('Conquiste mais 2 territórios para achar a entrada dos andares 46 a 53');
    });

    it('pede a doação antes de mandar para a guerra quem ainda não lidera', () => {
        const status = toMegGuildStatus({ totalContribution: 4000 }, []);
        const s = suggest({ floor: 15, floorProgress: 100, guild: status });
        expect(s.target).toBe('guild');
        expect(s.text).toContain('6.000');
        expect(toMegGuildStatus({ totalContribution: 20000 }, []).missingContribution).toBe(0);
        expect(toMegGuildStatus(null, null)).toMatchObject({ hasGuild: false, foundEntrances: 0 });
    });

    it('avisa alguns andares antes', () => {
        expect(suggest({ floor: 11 }).id).toBe('gate_soon');
        expect(suggest({ floor: 10 }).id).not.toBe('gate_soon');
        expect(suggest({ floor: 11, guild: guild(1) }).id).not.toBe('gate_soon');
    });

    it('cuida da equipe', () => {
        expect(suggest({ explorers: team() }).id).toBe('send');
        expect(suggest({ explorers: team({ hp: 10 }) }).id).toBe('rest');
        expect(suggest({ explorers: team({ status: 'resting', hp: 10 }) }).id).toBe('wait_rest');
        expect(suggest({ explorers: exploring.map(e => ({ ...e, sanity: 10 })) }).id).toBe('recall');
        expect(suggest({ explorers: [], resources: { ...poor, scrap: 50 } }).id).toBe('recruit_first');
        expect(suggest({ explorers: [] }).id).toBe('no_scrap');
    });

    it('orienta papéis, escolta e resgate', () => {
        const [guard, scout, researcher] = exploring;
        const lost = { ...researcher, status: 'lost' as const, assignedLevel: null };
        expect(suggest({ explorers: [{ ...guard, status: 'idle', assignedLevel: null }, scout] }).id).toBe('no_guard');
        expect(suggest({ floor: 20, explorers: [guard, { ...researcher, assignedLevel: 'sec_2' }], guild: guild(3) }).id).toBe('escort');
        expect(suggest({ floor: 20, explorers: [guard], guild: guild(3) }).id).toBe('move_front');
        expect(suggest({ explorers: [guard, lost] }).id).toBe('emergency_rescue');
        expect(suggest({ explorers: [guard, lost], resources: { ...poor, scrap: 50 } }).id).toBe('recruit_scout');
        expect(suggest({ explorers: [guard, scout, lost] }).id).not.toMatch(/rescue|recruit_scout/);
    });

    it('sugere pesquisa, captura e, sem nada a fazer, seguir em frente', () => {
        const rat = BACKROOMS_ENTITIES.filter(e => e.id === 'crypt_rat');
        expect(suggest({ resources: { ...poor, scrap: 15 }, containedEntities: rat })).toMatchObject({ id: 'research', target: 'techTree' });
        expect(suggest({ resources: { ...poor, scrap: 15, almondWater: 1 } }).text).toContain('Rato-Rei');
        const heroOnly = exploring.filter(e => e.heroId);
        expect(suggest({ explorers: heroOnly, resources: { ...poor, almondWater: 1 } })).toMatchObject({ id: 'capture_team', target: 'exploradores' });
        expect(suggest({ resources: { ...poor, almondWater: 5, anomalyParts: 5 } })).toMatchObject({ id: 'capture', target: 'entidades' });
        expect(suggest({}).id).toBe('keep_going');
        expect(suggest({ floor: 95, explorers: team({ status: 'exploring', assignedLevel: 'sec_7' }) }).text).toContain('100');
    });
});
