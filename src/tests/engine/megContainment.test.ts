import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
    BACKROOMS_ENTITIES, BACKROOMS_RESEARCHES, INITIAL_BACKROOMS_EXPLORERS, INITIAL_BACKROOMS_RESOURCES,
    createRandomExplorer, type BackroomsClass, type BackroomsExplorer
} from '../../engine/backrooms';
import { applyContainmentToll, getResearchBlock, planContainment } from '../../engine/megContainment';
import { useBackrooms } from '../../hooks/useBackrooms';

const creature = (id: string) => BACKROOMS_ENTITIES.find(e => e.id === id)!;
const tech = (id: string) => BACKROOMS_RESEARCHES.find(t => t.id === id)!;
const crew = (...roles: BackroomsClass[]) => roles.map((r, i) => ({ ...createRandomExplorer(1, r), id: `p${i}` }));
const rich = { scrap: 9999, almondWater: 999, anomalyParts: 999, liminalFluid: 99, voidAlloy: 0 };
const [warrior] = INITIAL_BACKROOMS_EXPLORERS;

describe('Criaturas abrem as tecnologias', () => {
    it('toda tecnologia estuda uma criatura que já apareceu, e toda criatura libera algo', () => {
        for (const t of BACKROOMS_RESEARCHES) expect(creature(t.creatureId).minFloor, t.id).toBeLessThanOrEqual(t.minFloor);
        for (const c of BACKROOMS_ENTITIES) expect(BACKROOMS_RESEARCHES.some(t => t.creatureId === c.id), c.id).toBe(true);
    });

    it('explica o bloqueio: andar, criatura, recursos', () => {
        const base = { floor: 20, resources: rich, unlockedTechs: [], contained: [creature('lime_gargoyle')] };
        const steam = tech('steam_engine');
        expect(getResearchBlock(steam, base)).toBeNull();
        expect(getResearchBlock(steam, { ...base, floor: 15 })).toContain('andar 16');
        expect(getResearchBlock(steam, { ...base, contained: [] })).toContain('Gárgula de Cal');
        expect(getResearchBlock(steam, { ...base, resources: INITIAL_BACKROOMS_RESOURCES })).toContain('insuficientes');
        expect(getResearchBlock(steam, { ...base, unlockedTechs: ['steam_engine'] })).toContain('já foi');
    });

    it('começo do jogo: contém o Rato-Rei e pesquisa a primeira tecnologia com o que tem mais 10 de sucata', () => {
        const { result: r } = renderHook(() => useBackrooms());
        act(() => r.current.setBackroomsResources(p => ({ ...p, scrap: 20 })));
        act(() => r.current.researchTech('alchemical_distill'));
        expect(r.current.backroomsUnlockedTechs).toEqual([]);
        act(() => { expect(r.current.captureEntity('crypt_rat')).toBe(true); });
        act(() => r.current.researchTech('alchemical_distill'));
        expect(r.current.backroomsUnlockedTechs).toEqual(['alchemical_distill']);
        expect(r.current.backroomsExplorers.filter(e => e.status === 'resting')).toHaveLength(1);
        expect(r.current.backroomsExplorers.find(e => e.heroId)?.status).toBe('idle');
    });
});

describe('Equipe de contenção', () => {
    it('herói não conta, nem gente ferida, descansando ou perdida', () => {
        const rat = creature('crypt_rat');
        expect(planContainment(rat, [warrior]).ready).toBe(false);
        const [p] = crew('scout');
        for (const over of [{ hp: 40 }, { sanity: 40 }, { status: 'resting' }, { status: 'lost' }] as Partial<BackroomsExplorer>[]) {
            expect(planContainment(rat, [{ ...p, ...over }]).ready).toBe(false);
        }
        expect(planContainment(rat, [p]).ready).toBe(true);
    });

    it('exige número e funções conforme o perigo', () => {
        expect(planContainment(creature('hound'), crew('scout', 'scout')).missing).toEqual(['Guarda']);
        expect(planContainment(creature('hound'), crew('scout', 'soldier')).ready).toBe(true);
        expect(planContainment(creature('smiler'), crew('soldier')).missing).toEqual(['Pesquisador', '1 pessoa']);
        const plan = planContainment(creature('partygoer'), crew('scout', 'scientist', 'soldier', 'scout', 'soldier'));
        expect(plan.ready).toBe(true);
        expect(plan.team).toHaveLength(4);
    });

    it('sem equipe nada é gasto', () => {
        const { result: r } = renderHook(() => useBackrooms());
        act(() => { r.current.setBackroomsResources(rich); r.current.setBackroomsFloor(12); });
        act(() => { expect(r.current.captureEntity('hound')).toBe(false); });
        expect(r.current.backroomsResources).toEqual(rich);
        expect(r.current.containedEntities).toEqual([]);
    });

    it('o grupo volta ferido, descansa e lembra o setor; guarda apanha menos', () => {
        const team = crew('soldier', 'scientist', 'scout', 'scout').map(e => ({ ...e, hp: 50, sanity: 50, status: 'exploring' as const, assignedLevel: 'sec_1' }));
        const after = applyContainmentToll(creature('partygoer'), team, [...team, warrior]);
        for (const e of after.slice(0, 4)) {
            expect(e).toMatchObject({ status: 'resting', returnSector: 'sec_1', assignedLevel: null });
            expect(e.hp).toBeGreaterThan(0);
        }
        expect(after[0].hp).toBeGreaterThan(after[2].hp);
        expect(after[1].sanity).toBeGreaterThan(after[2].sanity);
        expect(after[4]).toBe(warrior);
    });
});
