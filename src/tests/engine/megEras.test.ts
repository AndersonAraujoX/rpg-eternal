import { describe, it, expect } from 'vitest';
import {
    BACKROOMS_ENTITIES, BACKROOMS_LEVELS, INITIAL_BACKROOMS_EXPLORERS, INITIAL_BACKROOMS_OUTPOST,
    captureEntity, createRandomExplorer, simulateBackroomsTick, type BackroomsExplorer, type BackroomsResources
} from '../../engine/backrooms';
import {
    MEG_ERAS, applyMegAutomation, getMegEra, getNextMegEra, isMegFeatureUnlocked, migrateExplorersToEra
} from '../../engine/megEras';

const rich: BackroomsResources = { scrap: 999, almondWater: 99, anomalyParts: 99, liminalFluid: 99, voidAlloy: 0 };
const agent = (over: Partial<BackroomsExplorer> = {}): BackroomsExplorer => ({ ...createRandomExplorer(1, 'scout'), ...over });

describe('eras da M.E.G.', () => {
    it('acompanham o começo de cada setor', () => {
        expect(MEG_ERAS.map(e => e.minFloor)).toEqual(BACKROOMS_LEVELS.map(l => l.minFloor));
        expect(getMegEra(15).id).toBe('medieval');
        expect(getMegEra(16).id).toBe('steam');
        expect(getMegEra(NaN).id).toBe('medieval');
        expect(getNextMegEra(1)?.id).toBe('steam');
        expect(getNextMegEra(100)).toBeNull();
    });

    it('liberam mecânicas modernas em ordem', () => {
        expect(isMegFeatureUnlocked('fortifications', 15)).toBe(false);
        expect(isMegFeatureUnlocked('fortifications', 16)).toBe(true);
        expect(isMegFeatureUnlocked('noclip', 30)).toBe(false);
        expect(isMegFeatureUnlocked('temporalAnchor', 91)).toBe(true);
    });

    it('recrutam a função escolhida com a profissão da época', () => {
        for (const role of ['scout', 'soldier', 'scientist'] as const) {
            const medieval = createRandomExplorer(1, role);
            expect(medieval).toMatchObject({ classType: role, eraId: 'medieval', emoji: MEG_ERAS[0].professions[role].emoji });
            expect(createRandomExplorer(80, role).eraId).toBe('space');
        }
    });

    it('migram saves antigos sem mexer em quem já tem era', () => {
        const { eraId: _era, ...old } = agent({ name: 'Gordon Freeman' });
        const [early] = migrateExplorersToEra([old], 5);
        expect(early.eraId).toBe('medieval');
        expect(early.name).not.toBe('Gordon Freeman');
        expect(migrateExplorersToEra([old], 50)[0]).toMatchObject({ eraId: 'digital', name: 'Gordon Freeman' });
        expect(migrateExplorersToEra([early], 95)[0]).toBe(early);
    });
});

describe('automação por era', () => {
    const before = agent({ status: 'exploring', assignedLevel: 'sec_1' });
    const weak = { ...before, hp: 20 };

    it('recua com 10% no começo e com 25% a partir da Era Digital', () => {
        expect(applyMegAutomation([before], [weak], 45).explorers[0].status).toBe('exploring');
        expect(applyMegAutomation([before], [{ ...before, hp: 10 }], 45).explorers[0]).toMatchObject({ status: 'resting', returnSector: 'sec_1' });
        expect(applyMegAutomation([before], [weak], 46).explorers[0]).toMatchObject({ status: 'resting', returnSector: 'sec_1' });
    });

    it('volta ao setor depois de descansar em qualquer era, se tiver posto', () => {
        const resting = { ...before, status: 'resting' as const, assignedLevel: null, returnSector: 'sec_1' };
        const rested = { ...resting, status: 'idle' as const };
        expect(applyMegAutomation([resting], [{ ...rested, returnSector: null }], 61).explorers[0].status).toBe('idle');
        expect(applyMegAutomation([resting], [rested], 1).explorers[0]).toMatchObject({ status: 'exploring', assignedLevel: 'sec_1' });
    });

    it('a âncora temporal impede que alguém se perca', () => {
        const lost = { ...before, status: 'lost' as const, hp: 0 };
        expect(applyMegAutomation([before], [lost], 90).explorers[0].status).toBe('lost');
        expect(applyMegAutomation([before], [lost], 91).explorers[0].status).toBe('resting');
    });
});

describe('criaturas por andar', () => {
    it('tem 10 criaturas novas com efeito em campo e ids únicos', () => {
        expect(BACKROOMS_ENTITIES).toHaveLength(16);
        expect(BACKROOMS_ENTITIES.filter(e => e.field)).toHaveLength(10);
        expect(new Set(BACKROOMS_ENTITIES.map(e => e.id)).size).toBe(16);
        BACKROOMS_LEVELS.forEach((l, i) => {
            const end = BACKROOMS_LEVELS[i + 1]?.minFloor ?? 101;
            expect(BACKROOMS_ENTITIES.some(e => e.minFloor >= l.minFloor && e.minFloor < end)).toBe(true);
        });
    });

    it('só podem ser capturadas a partir do andar delas', () => {
        expect(captureEntity('soot_golem', rich, [], 17).success).toBe(false);
        expect(captureEntity('soot_golem', rich, [], 18).success).toBe(true);
    });

    it('aceleram o progresso de verdade', () => {
        const team = INITIAL_BACKROOMS_EXPLORERS.map(e => ({ ...e, status: 'exploring' as const, assignedLevel: 'sec_1' }));
        const run = (ids: string[]) => simulateBackroomsTick(team, INITIAL_BACKROOMS_OUTPOST, rich, [], 1, 1, null, false, {
            containedEntities: BACKROOMS_ENTITIES.filter(e => ids.includes(e.id)), noclipEnabled: false
        }).progressGained;
        expect(run(['gear_spider'])).toBeCloseTo(run([]) * 1.1, 5);
    });
});
