import { describe, expect, it } from 'vitest';
import {
    SHIP_BLUEPRINTS, assembleShip, dispatchFleetMission, findMissionSite, getMiningSite, getArmadaEscort, getHazardPayout, getMissionRisk,
    previewMission, refitShip, type SpaceMiningShip
} from '../../engine/spaceFleet';
import { calculateHazardYield, INITIAL_GALAXY } from '../../engine/galaxy';

const build = (id: string): SpaceMiningShip => {
    const bp = SHIP_BLUEPRINTS.find(b => b.id === id)!;
    return assembleShip(id, bp.name, bp.hull, bp.engine, bp.tool);
};
const [scout, corvette, dreadnought] = ['scout', 'corvette', 'dreadnought'].map(build);
const sector = (level: string) => INITIAL_GALAXY.map(getMiningSite).find(s => s.hazardLevel === level)!;

describe('identidade dos cascos', () => {
    it('Batedor é o mais rápido, Couraçado o que mais carrega, Corveta fica no meio', () => {
        expect(scout.speedMultiplier).toBeGreaterThan(corvette.speedMultiplier);
        expect(corvette.speedMultiplier).toBeGreaterThan(dreadnought.speedMultiplier);
        expect(dreadnought.cargoCapacity).toBeGreaterThan(5 * corvette.cargoCapacity);
        expect(corvette.cargoCapacity).toBeGreaterThan(scout.cargoCapacity);
    });

    it('nenhum casco vence em tudo no mesmo setor: o Batedor rende mais Luz Estelar por hora, o Couraçado mais minério', () => {
        const perHour = (ship: SpaceMiningShip) => {
            const p = previewMission(ship, sector('extreme'), { shields: 5 });
            return {
                ore: (p.ore * (1 - p.risk) + p.oreIfHit * p.risk) * 3600 / p.seconds,
                starlight: p.starlight * (1 - p.risk) * 3600 / p.seconds
            };
        };
        const [s, c, d] = [scout, corvette, dreadnought].map(perHour);
        expect(s.starlight).toBeGreaterThan(c.starlight);
        expect(c.starlight).toBeGreaterThan(d.starlight);
        expect(d.ore).toBeGreaterThan(c.ore);
        expect(c.ore).toBeGreaterThan(s.ore);
    });

    it('o Batedor e os Escudos reduzem o risco, sem nunca zerá-lo', () => {
        const extreme = sector('extreme');
        expect(getMissionRisk(extreme, 'scout_chassis')).toBeCloseTo(0.24);
        expect(getMissionRisk(extreme, 'dreadnought_chassis')).toBeCloseTo(0.75);
        expect(getMissionRisk(extreme, 'corvette_chassis', 3)).toBeCloseTo(0.42);
        expect(getMissionRisk(extreme, 'corvette_chassis', 999)).toBeCloseTo(0.12);
        expect(getMissionRisk(extreme, 'corvette_chassis', -4)).toBeCloseTo(0.6);
    });

    it('o sorteio acontece na partida e respeita o limite do risco', () => {
        const go = (roll: number) => dispatchFleetMission(corvette, sector('high'), 0, 100, { rng: () => roll }).mission;
        expect(go(0.39)).toMatchObject({ hazardHit: true, hazardsAvoided: 0 });
        expect(go(0.4)).toMatchObject({ hazardHit: false, hazardsAvoided: 1 });
    });

    it('perigo alto e extremo pagam mais; quem é atingido perde o prêmio; missão antiga volta ilesa', () => {
        expect(getHazardPayout(sector('low'), false)).toEqual({ oreMult: 1, starlight: 0 });
        expect(getHazardPayout(sector('extreme'), false).oreMult).toBeGreaterThan(getHazardPayout(sector('high'), false).oreMult);
        expect(getHazardPayout(sector('extreme'), true)).toEqual({ oreMult: 0.5, starlight: 0 });
        expect(getHazardPayout(sector('high'), undefined)).toEqual({ oreMult: 1.5, starlight: 3 });
        expect(getHazardPayout(undefined, undefined)).toEqual({ oreMult: 1, starlight: 0 });
    });

    it('o setor extremo paga mais por segundo que o alto, mesmo de Couraçado com os Escudos mínimos', () => {
        const expected = (level: string, shields: number) => {
            const p = previewMission(dreadnought, sector(level), { shields });
            return (p.ore * (1 - p.risk) + p.oreIfHit * p.risk) / p.seconds;
        };
        expect(expected('extreme', 5)).toBeGreaterThan(expected('high', 4));
    });

    it('os seis primeiros setores rendem os dois minérios que o Farol pede', () => {
        const first = [...INITIAL_GALAXY].sort((a, b) => a.difficulty - b.difficulty).slice(0, 6).map(s => getMiningSite(s).oreType);
        expect(new Set(first)).toEqual(new Set(['starlight_ore', 'void_alloy']));
    });

    it('missões de saves antigos nos quatro cinturões continuam valendo', () => {
        expect(['sector_alpha_belt', 'sector_nebula_chasm', 'sector_singularity_rim', 'sector_collapse_core']
            .map(id => findMissionSite(id, INITIAL_GALAXY)?.hazardLevel)).toEqual(['low', 'medium', 'high', 'extreme']);
        expect(findMissionSite('inexistente', INITIAL_GALAXY)).toBeUndefined();
    });

    it('nave de save antigo recebe os números novos e continua em missão; dado quebrado fica como está', () => {
        const old = { ...dreadnought, cargoCapacity: 1000, speedMultiplier: 3.5, isBusy: true };
        expect(refitShip(old)).toEqual({ ...dreadnought, isBusy: true });
        const broken = { id: 'x', name: 'X', hull: 'desconhecido' } as unknown as SpaceMiningShip;
        expect(refitShip(broken)).toBe(broken);
    });

    it('só Couraçado parado na base reforça a Armada', () => {
        expect(getArmadaEscort([])).toBe(1);
        expect(getArmadaEscort([scout, corvette])).toBe(1);
        expect(getArmadaEscort([dreadnought, { ...dreadnought, isBusy: true }, dreadnought])).toBeCloseTo(1.2);
    });

    it('setores conquistados de perigo alto e extremo rendem Luz Estelar e Platina', () => {
        const own = (...ids: string[]) => INITIAL_GALAXY.map(s => ({ ...s, isOwned: ids.includes(s.id) }));
        expect(calculateHazardYield(own('g1', 'g7', 'g8'))).toEqual({ starlight: 0, platinum: 0 });
        expect(calculateHazardYield(own('g9', 'g10'))).toEqual({ starlight: 4, platinum: 4 });
    });
});
