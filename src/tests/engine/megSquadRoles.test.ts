import { describe, it, expect } from 'vitest';
import {
    INITIAL_BACKROOMS_OUTPOST, createRandomExplorer, simulateBackroomsTick,
    type BackroomsClass, type BackroomsExplorer, type BackroomsSimulationOptions
} from '../../engine/backrooms';
import { applyMegAutomation } from '../../engine/megEras';
import { getResearchBlock } from '../../engine/megContainment';
import {
    LAPLACE_RESCUE_MULT, advanceRescues, assignPost, describeAgentStatus, findFreeAgent, findPostedAgent, getFrontSector, getLossChance,
    getLostQueue, getPost, getRescueDuration, getRescueSpeed, getSectorOverview, getSectorYield, getStudiedCost, needsEmergencyRescue,
    postLegacyGuards, rollGain, sanitizeSquad, sanitizeStudy, sendToRest, startEmergencyRescue, surveySquads
} from '../../engine/megSquadRoles';

const NEVER = () => 0.999999;
const ALWAYS = () => 0;
const NO_RESOURCES = { scrap: 0, almondWater: 0, anomalyParts: 0 };

const agent = (id: string, role: BackroomsClass, over: Partial<BackroomsExplorer> = {}): BackroomsExplorer =>
    ({ ...createRandomExplorer(1, role), id, name: id, ...over });
const inField = (id: string, role: BackroomsClass, sector = 'sec_1', over: Partial<BackroomsExplorer> = {}) =>
    agent(id, role, { status: 'exploring', assignedLevel: sector, ...over });
const lostAgent = (id: string, role: BackroomsClass, over: Partial<BackroomsExplorer> = {}) =>
    agent(id, role, { status: 'lost', hp: 0, sanity: 0, returnSector: 'sec_1', lostAt: 1, rescueProgress: 0, ...over });
const byId = (list: BackroomsExplorer[], id: string) => list.find(e => e.id === id)!;

const tick = (squad: BackroomsExplorer[], over: BackroomsSimulationOptions & { seconds?: number; floor?: number; bossHp?: number | null } = {}) => {
    const { seconds = 1, floor = 1, bossHp = null, ...options } = over;
    return simulateBackroomsTick(squad, INITIAL_BACKROOMS_OUTPOST, NO_RESOURCES, [], seconds, floor, bossHp, false,
        { random: NEVER, now: () => 42, noclipEnabled: false, ...options });
};
const rescue = (squad: BackroomsExplorer[], deltaSeconds: number, laplaceActive = false) =>
    advanceRescues(squad, { deltaSeconds, laplaceActive });

describe('Guarda: linha de frente e escolta', () => {
    it('só guardas avançam o andar', () => {
        // Arrange
        const others = [inField('p', 'scientist'), inField('e', 'scout')];
        // Act
        const without = tick(others);
        const withGuard = tick([...others, inField('g', 'soldier')]);
        // Assert
        expect(without.progressGained).toBe(0);
        expect(withGuard.progressGained).toBeCloseTo(0.7, 5);
    });

    it('rende mais na frente de avanço do que em setor já vencido', () => {
        const front = tick([inField('g', 'soldier', 'sec_2')], { floor: 20 }).progressGained;
        const rear = tick([inField('g', 'soldier', 'sec_1')], { floor: 20 }).progressGained;
        expect(rear).toBeGreaterThan(0);
        expect(front).toBeGreaterThan(rear * 2);
    });

    it('só guardas ferem o chefe', () => {
        const fight = (role: BackroomsClass) => tick([inField('a', role)], { floor: 15, bossHp: 500, random: ALWAYS }).bossHpDamage;
        expect(fight('soldier')).toBeGreaterThan(0);
        expect(fight('scientist')).toBe(0);
        expect(fight('scout')).toBe(0);
    });

    it('a escolta corta a chance de um colega se perder', () => {
        const alone = [inField('p', 'scientist', 'sec_6')];
        const escorted = [...alone, inField('g', 'soldier', 'sec_6')];
        const chance = (squad: BackroomsExplorer[]) => getLossChance(squad[0], 'sec_6', surveySquads(squad).get('sec_6'), 60);
        expect(chance(escorted)).toBeLessThan(chance(alone) * 0.2);
    });

    it('guarda em outro setor ou descansando não escolta', () => {
        const researcher = inField('p', 'scientist', 'sec_2');
        for (const guard of [inField('g', 'soldier', 'sec_1'), agent('g', 'soldier', { status: 'resting', returnSector: 'sec_2' })]) {
            const sector = getSectorOverview([researcher, guard], 20).find(s => s.level.id === 'sec_2')!;
            expect(sector.escorted).toBe(false);
        }
    });

    it('se perde quando a vida zera em setor perigoso', () => {
        const guard = inField('g', 'soldier', 'sec_6', { hp: 1 });
        const lost = tick([guard], { floor: 80 }).updatedExplorers[0];
        expect(lost).toMatchObject({ status: 'lost', returnSector: 'sec_6', lostAt: 42, rescueProgress: 0 });
    });

    it('a escolta traz de volta o colega esgotado', () => {
        const squad = [inField('p', 'scientist', 'sec_1', { sanity: 0.01 }), inField('g', 'soldier')];
        expect(byId(tick(squad).updatedExplorers, 'p')).toMatchObject({ status: 'resting', returnSector: 'sec_1' });
        expect(byId(tick([squad[0]]).updatedExplorers, 'p').status).toBe('lost');
    });
});

describe('Pesquisador: coleta e estudo', () => {
    it('coleta recursos e gera estudo', () => {
        const out = tick([inField('p', 'scientist')], { seconds: 60 });
        expect(out.gainedResources.scrap).toBeGreaterThan(0);
        expect(out.studyGained).toBeCloseTo(1.2, 5);
    });

    it('guardas e exploradores não fazem o trabalho dele', () => {
        const out = tick([inField('g', 'soldier'), inField('e', 'scout')], { seconds: 60 });
        expect(out.gainedResources.scrap).toBe(0);
        expect(out.studyGained).toBe(0);
    });

    it('rende mais a cada setor mais fundo', () => {
        const yields = ['sec_1', 'sec_2', 'sec_3', 'sec_4', 'sec_5', 'sec_6', 'sec_7'].map(id => getSectorYield(id).multiplier);
        expect([...yields].sort((a, b) => a - b)).toEqual(yields);
        expect(yields[6]).toBeGreaterThan(yields[0] * 5);
    });

    it('sem guarda se perde no sorteio que a escolta evita', () => {
        // Arrange: um valor entre a chance com e sem escolta
        const researcher = inField('p', 'scientist', 'sec_6', { equipment: { flashlight: 0, suit: 3, tracker: 0 } });
        const guard = inField('g', 'soldier', 'sec_6', { equipment: { flashlight: 0, suit: 3, tracker: 0 } });
        const risky = { floor: 80, random: () => 0.001 };
        // Act
        const alone = tick([researcher], risky).updatedExplorers;
        const escorted = tick([researcher, guard], risky).updatedExplorers;
        // Assert
        expect(byId(alone, 'p').status).toBe('lost');
        expect(byId(escorted, 'p').status).toBe('exploring');
    });

    it('herói não se perde', () => {
        const hero = inField('h', 'scientist', 'sec_7', { heroId: 'h2' });
        expect(getLossChance(hero, 'sec_7', undefined, 999)).toBe(0);
        expect(tick([{ ...hero, hp: 0.1 }], { floor: 95 }).updatedExplorers[0]).toMatchObject({ status: 'resting', returnSector: 'sec_7' });
    });

    it('o estudo barateia a próxima tecnologia, sem deixá-la de graça', () => {
        const cost = { scrap: 100, almondWater: 1, anomalyParts: 0 };
        expect(getStudiedCost(cost, 0)).toEqual(cost);
        expect(getStudiedCost(cost, 100)).toEqual({ scrap: 50, almondWater: 1, anomalyParts: 0 });
        const tech = { id: 't', name: 'T', description: '', effectText: '', era: '', minFloor: 1, creatureId: 'rat', cost };
        const state = { floor: 1, resources: { scrap: 60, almondWater: 1, anomalyParts: 0 }, unlockedTechs: [], contained: [{ id: 'rat' }] as never };
        expect(getResearchBlock(tech, state)).toContain('insuficientes');
        expect(getResearchBlock(tech, { ...state, study: 100 })).toBeNull();
    });
});

describe('Explorador: reconhecimento', () => {
    it('reduz a perda de sanidade e o risco do setor', () => {
        const researcher = inField('p', 'scientist', 'sec_2');
        const scout = inField('e', 'scout', 'sec_2');
        const loss = (squad: BackroomsExplorer[]) => 100 - byId(tick(squad, { floor: 20, seconds: 10 }).updatedExplorers, 'p').sanity;
        const chance = (squad: BackroomsExplorer[]) => getLossChance(researcher, 'sec_2', surveySquads(squad).get('sec_2'), 60);
        expect(loss([researcher, scout])).toBeLessThan(loss([researcher]));
        expect(chance([researcher, scout])).toBeLessThan(chance([researcher]));
    });

    it('acha água e descobre mais salas secretas que os outros', () => {
        const roll = { random: () => 0.005, noclipEnabled: true };
        expect(tick([inField('e', 'scout')], roll).gainedResources.almondWater).toBe(1);
        expect(tick([inField('e', 'scout')], roll).noclipTriggered).toBeTruthy();
        expect(tick([inField('g', 'soldier')], roll).noclipTriggered).toBeNull();
    });
});

describe('Resgate automático', () => {
    it('o explorador larga o setor, acha o colega e volta ao posto', () => {
        // Arrange
        const squad = [inField('e', 'scout'), lostAgent('p', 'scientist')];
        // Act
        const started = rescue(squad, 30);
        const finished = rescue(started.explorers, 30);
        // Assert
        expect(byId(started.explorers, 'e')).toMatchObject({ status: 'rescuing', rescueTargetId: 'p', returnSector: 'sec_1' });
        expect(describeAgentStatus(byId(started.explorers, 'e'), started.explorers)).toBe('Resgatando p 50%');
        expect(byId(finished.explorers, 'e')).toMatchObject({ status: 'exploring', assignedLevel: 'sec_1' });
        expect(byId(finished.explorers, 'p')).toMatchObject({ status: 'resting', hp: 30, sanity: 30, returnSector: 'sec_1' });
        expect(finished.logs).toHaveLength(1);
    });

    it('o resgatado descansa e retoma o setor sozinho', () => {
        const resting = agent('p', 'scientist', { status: 'resting', hp: 99.9, sanity: 99.9, returnSector: 'sec_1' });
        const { updatedExplorers } = tick([resting]);
        expect(applyMegAutomation([resting], updatedExplorers, 1).explorers[0]).toMatchObject({ status: 'exploring', assignedLevel: 'sec_1' });
    });

    it('explorador sem setor ou descansando também é chamado', () => {
        for (const scout of [agent('e', 'scout'), agent('e', 'scout', { status: 'resting', hp: 5 })]) {
            expect(byId(rescue([scout, lostAgent('g', 'soldier')], 1).explorers, 'e').status).toBe('rescuing');
        }
    });

    it('nunca se perde nem se cansa em resgate', () => {
        const rescuer = agent('e', 'scout', { status: 'rescuing', rescueTargetId: 'p', hp: 1, sanity: 1, returnSector: 'sec_7' });
        const after = tick([rescuer, lostAgent('p', 'scientist')], { floor: 95, seconds: 600, random: ALWAYS }).updatedExplorers[0];
        expect(after).toEqual(rescuer);
    });

    it('atende a fila na ordem em que as pessoas sumiram', () => {
        // Arrange
        const squad = [lostAgent('novo', 'soldier', { lostAt: 20 }), lostAgent('antigo', 'scientist', { lostAt: 10 }), inField('e', 'scout')];
        // Act
        const first = rescue(squad, 60).explorers;
        const second = rescue(first, 1).explorers;
        // Assert
        expect(getLostQueue(squad).map(e => e.id)).toEqual(['antigo', 'novo']);
        expect(byId(first, 'antigo').status).toBe('resting');
        expect(byId(first, 'novo').status).toBe('lost');
        expect(byId(second, 'e').rescueTargetId).toBe('novo');
    });

    it('dois exploradores buscam pessoas diferentes e o terceiro segue no setor', () => {
        const squad = [inField('a', 'scout'), inField('b', 'scout'), inField('c', 'scout'), lostAgent('x', 'soldier'), lostAgent('y', 'soldier')];
        const after = rescue(squad, 1).explorers;
        expect(new Set(after.map(e => e.rescueTargetId).filter(Boolean))).toEqual(new Set(['x', 'y']));
        expect(after.filter(e => e.status === 'exploring')).toHaveLength(1);
    });

    it('demora mais em setor fundo e menos com nível, rastreador e Laplace', () => {
        const rookie = agent('e', 'scout');
        const veteran = { ...rookie, level: 5, equipment: { ...rookie.equipment, tracker: 2 } };
        expect(getRescueDuration('sec_7')).toBeGreaterThan(getRescueDuration('sec_1'));
        expect(getRescueSpeed(veteran, false)).toBeGreaterThan(getRescueSpeed(rookie, false));
        expect(getRescueSpeed(rookie, true)).toBeCloseTo(getRescueSpeed(rookie, false) * LAPLACE_RESCUE_MULT, 5);
    });

    it('libera o explorador se quem ele buscava já voltou', () => {
        const rescuer = agent('e', 'scout', { status: 'rescuing', rescueTargetId: 'p', returnSector: 'sec_1' });
        expect(byId(rescue([rescuer, inField('p', 'scientist')], 1).explorers, 'e')).toMatchObject({ status: 'exploring', assignedLevel: 'sec_1' });
    });

    it('sem perdidos devolve a mesma lista', () => {
        const squad = [inField('e', 'scout')];
        expect(rescue(squad, 1).explorers).toBe(squad);
    });
});

describe('Resgate de Emergência', () => {
    const stranded = [lostAgent('e', 'scout', { lostAt: 1 }), lostAgent('p', 'scientist', { lostAt: 2 })];

    it('só existe quando há perdidos e nenhum explorador', () => {
        expect(needsEmergencyRescue(stranded)).toBe(true);
        expect(needsEmergencyRescue([...stranded, agent('novo', 'scout')])).toBe(false);
        expect(needsEmergencyRescue([inField('g', 'soldier')])).toBe(false);
        const free = [...stranded, agent('novo', 'scout')];
        expect(startEmergencyRescue(free)).toBe(free);
    });

    it('sem o pedido ninguém volta; com ele, um por vez e mais devagar', () => {
        // Arrange
        const requested = startEmergencyRescue(stranded);
        // Act
        const idle = rescue(stranded, 9999).explorers;
        const at60 = rescue(requested, 60).explorers;
        const at180 = rescue(at60, 121).explorers;
        // Assert
        expect(idle.every(e => e.status === 'lost')).toBe(true);
        expect(byId(at60, 'e').rescueProgress).toBeCloseTo(33.3, 1);
        expect(byId(at60, 'p').rescueProgress).toBe(0);
        expect(byId(at180, 'e').status).toBe('resting');
        expect(byId(at180, 'p').status).toBe('lost');
    });

    it('um explorador recrutado continua a busca de onde ela parou', () => {
        const halfway = [lostAgent('p', 'scientist', { emergencyRescue: true, rescueProgress: 50 }), agent('e', 'scout')];
        expect(byId(rescue(halfway, 31).explorers, 'p').status).toBe('resting');
    });
});

describe('Alocação por setor', () => {
    it('aloca, tira e respeita quem descansa ou está perdido', () => {
        const free = agent('a', 'soldier');
        expect(assignPost(free, 'sec_1')).toMatchObject({ status: 'exploring', assignedLevel: 'sec_1' });
        expect(assignPost(inField('a', 'soldier'), null)).toMatchObject({ status: 'idle', assignedLevel: null });
        expect(assignPost({ ...free, status: 'resting' }, 'sec_2')).toMatchObject({ status: 'resting', returnSector: 'sec_2' });
        const lost = lostAgent('b', 'soldier');
        expect(assignPost(lost, 'sec_2')).toBe(lost);
        expect(getPost(sendToRest(inField('a', 'soldier', 'sec_2')))).toBe('sec_2');
    });

    it('escolhe quem está livre e mais inteiro', () => {
        const squad = [agent('fraco', 'soldier', { hp: 10 }), agent('bom', 'soldier'), inField('ocupado', 'soldier')];
        expect(findFreeAgent(squad, 'soldier')?.id).toBe('bom');
        expect(findFreeAgent(squad, 'scout')).toBeNull();
        expect(findPostedAgent(squad, 'soldier', 'sec_1')?.id).toBe('ocupado');
        expect(findPostedAgent(squad, 'soldier', 'sec_2')).toBeNull();
    });

    it('resume setor vazio, frente, perdidos e risco', () => {
        const empty = getSectorOverview([], 1);
        expect(empty).toHaveLength(7);
        expect(empty[0]).toMatchObject({ unlocked: true, isFront: true, posted: { soldier: 0, scientist: 0, scout: 0 }, lost: 0, escorted: false });
        expect(empty[1].unlocked).toBe(false);
        const busy = getSectorOverview([inField('p', 'scientist', 'sec_6'), lostAgent('x', 'scout', { returnSector: 'sec_6' })], 80)[5];
        expect(busy).toMatchObject({ lost: 1, risk: 'high', isFront: true });
        expect(busy.posted).toMatchObject({ scientist: 1, scout: 0 });
    });

    it('quem chega ao limite recua sozinho e guarda o posto', () => {
        const before = inField('g', 'soldier');
        const after = applyMegAutomation([before], [{ ...before, hp: 9 }], 1).explorers[0];
        expect(after).toMatchObject({ status: 'resting', returnSector: 'sec_1' });
    });

    it('ninguém em campo não gera nada', () => {
        const out = tick([]);
        expect(out).toMatchObject({ progressGained: 0, bossHpDamage: 0, studyGained: 0, instabilityDelta: 0, updatedExplorers: [] });
    });
});

describe('Saves antigos e entradas inválidas', () => {
    it('carrega um save sem os campos novos sem perder ninguém', () => {
        // Arrange: formato anterior aos papéis
        const legacy = [
            { id: 'a', name: 'Ana', classType: 'scout', emoji: 'x', hp: 50, maxHp: 120, sanity: 60, maxSanity: 120, status: 'exploring', assignedLevel: 'sec_1', equipment: { flashlight: 1, suit: 2, tracker: 3 }, level: 3, xp: 10, talents: ['scout_light_step'] },
            { id: 'b', name: 'Bia', classType: 'scientist', emoji: 'y', hp: 0, maxHp: 100, sanity: 0, maxSanity: 100, status: 'lost', assignedLevel: null, equipment: { flashlight: 0, suit: 0, tracker: 0 } }
        ];
        // Act
        const squad = sanitizeSquad(legacy, 10);
        const later = rescue(squad, 60).explorers;
        // Assert
        expect(squad[0]).toMatchObject(legacy[0]);
        expect(squad[1]).toMatchObject({ status: 'lost', lostAt: 0, rescueProgress: 0 });
        expect(byId(later, 'b').status).toBe('resting');
    });

    it('é estável: limpar duas vezes dá o mesmo resultado', () => {
        const once = sanitizeSquad([inField('e', 'scout'), lostAgent('p', 'scientist')], 1);
        expect(sanitizeSquad(JSON.parse(JSON.stringify(once)), 1)).toEqual(once);
    });

    it('descarta lixo e conserta valores impossíveis', () => {
        expect(sanitizeSquad(null, 1)).toEqual([]);
        expect(sanitizeSquad({}, 1)).toEqual([]);
        const [fixed, ...rest] = sanitizeSquad([null, 3, {}, { id: '' }, { id: 'z', classType: 'mago', hp: NaN, maxHp: -5, sanity: 'x', status: 'voando', assignedLevel: 'sec_9', talents: 'a', equipment: { suit: 99 } }, { id: 'z' }], undefined);
        expect(rest).toHaveLength(0);
        expect(fixed).toMatchObject({ classType: 'scout', status: 'idle', assignedLevel: null, hp: 1, maxHp: 1, sanity: 100, talents: [], equipment: { flashlight: 0, suit: 3, tracker: 0 } });
    });

    it('tira de setor fechado e solta resgate sem alvo', () => {
        const squad = sanitizeSquad([inField('g', 'soldier', 'sec_5'), agent('e', 'scout', { status: 'rescuing', rescueTargetId: 'fantasma', returnSector: 'sec_1' })], 5);
        expect(squad[0]).toMatchObject({ status: 'idle', assignedLevel: null });
        expect(squad[1]).toMatchObject({ status: 'exploring', assignedLevel: 'sec_1' });
    });

    it('guardas parados assumem a frente de uma expedição antiga sem guardas', () => {
        const old = [inField('e', 'scout', 'sec_1'), inField('p', 'scientist', 'sec_2'), agent('g', 'soldier')];
        expect(byId(postLegacyGuards(old), 'g')).toMatchObject({ status: 'exploring', assignedLevel: 'sec_2' });
        const allIdle = [agent('e', 'scout'), agent('g', 'soldier')];
        expect(postLegacyGuards(allIdle)).toBe(allIdle);
    });

    it('números inválidos não quebram as contas', () => {
        expect(rollGain(NaN, NEVER)).toBe(0);
        expect(rollGain(2.5, ALWAYS)).toBe(3);
        expect(sanitizeStudy('abc')).toBe(0);
        expect(sanitizeStudy(900)).toBe(100);
        expect(getFrontSector(NaN).id).toBe('sec_1');
        expect(getLossChance(inField('p', 'scientist'), 'nada', undefined, 10)).toBe(0);
        expect(byId(rescue([inField('e', 'scout'), lostAgent('p', 'scientist')], NaN).explorers, 'p').rescueProgress).toBe(0);
    });
});

describe('Talentos do esquadrão', () => {
    it('fazem o que a descrição promete', () => {
        // Passos Leves: metade do dano ambiental
        const env = (talents: string[]) => 100 - tick([inField('e', 'scout', 'sec_3', { talents })], { floor: 31 }).updatedExplorers[0].hp;
        expect(env(['scout_light_step'])).toBeCloseTo(env([]) / 2, 5);
        // Tiro de Precisão: +75% no chefe
        const boss = (talents: string[]) => tick([inField('g', 'soldier', 'sec_1', { talents })], { floor: 15, bossHp: 500, random: ALWAYS }).bossHpDamage;
        expect(boss(['soldier_precision_shot'])).toBe(Math.floor(boss([]) * 1.75));
        // Escudo Mental: protege o colega de setor
        const sanity = (talents: string[]) => byId(tick([inField('p', 'scientist'), inField('g', 'soldier', 'sec_1', { talents })], { seconds: 10 }).updatedExplorers, 'p').sanity;
        expect(sanity(['soldier_mental_shield'])).toBeGreaterThan(sanity([]));
    });
});
