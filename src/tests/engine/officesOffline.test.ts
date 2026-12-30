import { describe, expect, it } from 'vitest';
import { applyFavor, createOfficesState, type OfficeId, type OfficesState } from '../../engine/offices';
import { describeOfflineOffices, simulateOfflineOffices, type OfflineInput } from '../../engine/officesOffline';
import { INITIAL_GARDEN } from '../../engine/garden';
import { INITIAL_HEROES } from '../../engine/initialData';
import { EXPEDITIONS, type Hero } from '../../engine/types';

const NOW = 1_800_000_000_000;
const HOUR = 3600;
const hero = (cls: string, over: Partial<Hero> = {}): Hero =>
    ({ ...INITIAL_HEROES.find(h => h.class === cls)!, unlocked: true, level: 1, fatigue: 0, assignment: 'office', ...over });

const setup = (posts: Partial<Record<OfficeId, Hero[]>>, over: Partial<OfflineInput> = {}, settings: Partial<OfficesState['settings']> = {}): OfflineInput => {
    const offices = createOfficesState();
    Object.entries(posts).forEach(([id, staff]) => {
        offices[id as OfficeId].slots = [staff![0]?.id ?? null, staff![1]?.id ?? null];
    });
    offices.settings = { ...offices.settings, ...settings };
    return {
        seconds: HOUR, now: NOW, offices, heroes: [...Object.values(posts).flat(), ...(over.heroes ?? [])], gold: 1e6, souls: 0, divinity: 0,
        ores: { copper: 0, iron: 0 }, herbSpecies: {}, gardenPlots: INITIAL_GARDEN, gardenSpeedMult: 1, passiveFishing: false,
        activeExpeditions: [], petTripReduction: 0, monuments: [null, null, null], patronDeity: null, deityLevel: 1,
        ...over, ...(over.heroes ? { heroes: [...Object.values(posts).flat(), ...over.heroes] } : {})
    };
};

describe('ganhos offline dos Ofícios', () => {
    it('sem ninguém nos postos nada acontece', () => {
        const res = simulateOfflineOffices(setup({}));
        expect(res).toMatchObject({ fish: 0, seedGold: 0, trips: [], sale: null, offerings: { souls: 0, divinity: 0 } });
        expect(res.gardenPlots).toBe(INITIAL_GARDEN);
        expect(describeOfflineOffices(res, 0, NOW)).toEqual([]);
    });

    it('a pesca rende como no jogo aberto, e o reserva evita as pausas de descanso', () => {
        const alone = simulateOfflineOffices(setup({ fishing: [hero('Fisherman')] }, { seconds: 8 * HOUR }));
        const pair = simulateOfflineOffices(setup({ fishing: [hero('Fisherman'), hero('Pirate')] }, { seconds: 8 * HOUR }));
        expect(pair.fish).toBe(960); // 2 por minuto
        expect(alone.fish).toBeLessThan(960);
        expect(alone.fish).toBeGreaterThan(800);
        expect(alone.offices.fishing.produced).toBe(alone.fish);
        expect(Object.values(pair.fishSpecies).reduce((a, b) => a! + b!, 0)).toBeLessThanOrEqual(pair.fish);
    });

    it('o jardineiro colhe várias vezes, paga as sementes e deixa os canteiros plantados', () => {
        const res = simulateOfflineOffices(setup({ garden: [hero('Druid')] }));
        expect(Object.values(res.herbs).reduce((a, b) => a + b, 0)).toBeGreaterThan(50);
        expect(res.seedGold).toBeGreaterThan(0);
        expect(res.gardenPlots.filter(p => p.seed).length).toBeGreaterThan(0);
        expect(res.gardenPlots.every(p => p.plantedAt <= NOW)).toBe(true);
        expect(simulateOfflineOffices(setup({ garden: [hero('Druid')] }, { gold: 100 })).seedGold).toBe(0);
    });

    it('as expedições se repetem sem se sobrepor e só a última pode estar a caminho', () => {
        const free = hero('Mage', { assignment: 'none' });
        const { trips } = simulateOfflineOffices(setup({ expeditions: [hero('Ranger')] }, { heroes: [free] }));
        expect(trips.length).toBeGreaterThanOrEqual(11);
        trips.slice(1).forEach((t, i) => expect(t.startTime!).toBeGreaterThanOrEqual(trips[i].startTime! + trips[i].duration * 1000));
        expect(trips.filter(t => t.startTime! + t.duration * 1000 > NOW).length).toBeLessThanOrEqual(1);
        expect(trips[0].heroIds).toEqual([free.id]);
    });

    it('espera a expedição que já estava em andamento', () => {
        const traveler = hero('Mage', { assignment: 'expedition' });
        const active = { ...EXPEDITIONS[0], heroIds: [traveler.id], startTime: NOW - 100_000, duration: 300 };
        const base = setup({ expeditions: [hero('Ranger')] }, { heroes: [traveler], activeExpeditions: [active], seconds: 90 });
        expect(simulateOfflineOffices(base).trips).toEqual([]);
    });

    it('as oferendas param na reserva', () => {
        const input = setup({ altar: [hero('Paladin'), hero('Templar')] }, { souls: 23000, patronDeity: 'gaya', seconds: 8 * HOUR }, {
            offerings: { souls: { enabled: true, reserve: 5000 }, divinity: { enabled: false, reserve: 0 } }
        });
        expect(simulateOfflineOffices(input).offerings).toEqual({ souls: 3, divinity: 0 });
        expect(simulateOfflineOffices({ ...input, patronDeity: null }).offerings.souls).toBe(0);
    });

    it('acalma até zerar e o cansaço fica entre 0 e 100', () => {
        const res = simulateOfflineOffices(setup({ sanctuary: [hero('Healer')] }, { heroes: [hero('Warrior', { insanity: 40, assignment: 'combat' })] }));
        expect(res.calmed).toEqual({ h1: 40 });
        Object.values(res.fatigue).forEach(f => { expect(f).toBeGreaterThanOrEqual(0); expect(f).toBeLessThanOrEqual(100); });
        expect(describeOfflineOffices(res, 0, NOW)).toEqual(['Santuário: -40 de insanidade.']);
    });

    it('vende só o que passa da reserva', () => {
        const res = simulateOfflineOffices(setup({ market: [hero('Rogue'), hero('Bard')] }, { ores: { copper: 600, iron: 50 }, seconds: 200 * HOUR }));
        expect(res.sale).toMatchObject({ copper: 500, iron: 0, withPriest: false });
    });

    it('12 horas com tudo ligado calculam rápido', () => {
        const posts = {
            fishing: [hero('Fisherman')], garden: [hero('Druid')], expeditions: [hero('Ranger')], market: [hero('Rogue')],
            altar: [hero('Paladin')], sanctuary: [hero('Healer')], pantheon: [hero('Sage')]
        };
        const started = performance.now();
        simulateOfflineOffices(setup(posts, { seconds: 12 * HOUR, patronDeity: 'gaya', heroes: [hero('Mage', { assignment: 'none', insanity: 90 })] }));
        expect(performance.now() - started).toBeLessThan(1000);
    });

    it('o favor sobe quantos níveis pagar', () => {
        expect(applyFavor(1, 500, 499)).toEqual({ level: 1, favor: 999 });
        expect(applyFavor(1, 0, 3500)).toEqual({ level: 3, favor: 500 });
    });

    it('minera o minério configurado na Forja offline e reporta no resumo (AAA)', () => {
        // Arrange
        const input = setup(
            { forge: [hero('Blacksmith'), hero('Miner')] },
            { seconds: HOUR },
            { forgeOre: 'iron' }
        );

        // Act
        const res = simulateOfflineOffices(input);
        const lines = describeOfflineOffices(res, 0, NOW);

        // Assert: 2/min base * 2 (ideal) * 60 min = 240 ferro
        expect(res.oresMined.iron).toBe(240);
        expect(res.oresMined.copper).toBe(0);
        expect(lines).toContain('Forja: +240 ferro.');
    });

    it('prepara sedativos na Alquimia offline quando há ingredientes e para quando acabam (AAA)', () => {
        // Arrange
        const enough = setup(
            { alchemy: [hero('Alchemist'), hero('Sage')] },
            { seconds: HOUR, resources: { herbs: 24, fish: 10 } },
            { alchemyPotionId: 'pot_sedative' }
        );
        const empty = setup(
            { alchemy: [hero('Alchemist')] },
            { seconds: HOUR, resources: { herbs: 0, fish: 0 } },
            { alchemyPotionId: 'pot_sedative' }
        );

        // Act
        const resEnough = simulateOfflineOffices(enough);
        const resEmpty = simulateOfflineOffices(empty);

        // Assert: limitado pelas ervas (24 / 8 = 3 sedativos)
        expect(resEnough.sedativesBrewed).toBe(3);
        expect(resEnough.alchemySpent).toEqual({ herbs: 24, fish: 6 });
        expect(describeOfflineOffices(resEnough, 0, NOW)).toContain('Alquimia: +3 sedativo(s) alquímico(s).');
        expect(resEmpty.sedativesBrewed).toBe(0);
        expect(describeOfflineOffices(resEmpty, 0, NOW)).toEqual([]);
    });
});
