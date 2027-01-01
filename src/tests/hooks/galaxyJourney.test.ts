import { act, renderHook } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_GALAXY, calculateGalaxyBuffs } from '../../engine/galaxy';
import { INITIAL_SPACESHIP } from '../../engine/initialData';
import type { Spaceship } from '../../engine/types';
import { INITIAL_FUSION_STATE, hydrateFusionState, useFusionLoops, type FusionLoopsContext } from '../../hooks/useFusionLoops';
import { useGalaxy } from '../../hooks/useGalaxy';
import { useGame } from '../../hooks/useGame';

const SAVE_KEY = 'rpg_eternal_save_v6';
const MINUTE = 60_000;

beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

/** Nave pronta para qualquer setor */
const READY_SHIP: Spaceship = { ...INITIAL_SPACESHIP, fuel: 1e6, maxFuel: 1e6, parts: { ...INITIAL_SPACESHIP.parts, engine: 8, shields: 5 } };

/** Mapa e Frota ligados como no jogo, sem o resto */
const useJourney = (rocketsLaunched: number) => {
    const [starlight, setStarlight] = useState(0);
    const noop = vi.fn();
    const map = useGalaxy(INITIAL_GALAXY, [], READY_SHIP, 0, noop, noop);
    const fleet = useFusionLoops({
        gold: 1e9, souls: 0, voidMatter: 0, pets: [], partyPower: 1e12, weather: 'Clear', townProsperity: 0, marketTrendType: 'stable', surplusSellMultiplier: 1,
        spaceship: map.spaceship, setSpaceship: map.setSpaceship, galaxy: map.galaxy, megTechs: ['cosmic_radar'], rocketsLaunched,
        industryInventory: { steel_plate: 1e6 }, backroomsResources: {}, rng: () => 0.99, gainStarlight: (n: number) => setStarlight(v => v + n),
        setGold: noop, setSouls: noop, setVoidMatter: noop, setHeroes: noop, setBackroomsResources: noop, setIndustryState: noop, addLog: noop
    } as unknown as FusionLoopsContext);
    return { map, fleet, starlight };
};
type Journey = ReturnType<typeof useJourney>;
const conquer = (result: { current: Journey }, ids: string[]) => ids.forEach(id =>
    act(() => { expect(result.current.map.attackSector(id, { partyPower: 1e12, megTechs: ['cosmic_radar'] }), id).not.toBeNull(); }));
const owned = (result: { current: Journey }) => result.current.map.galaxy.filter(s => s.isOwned).length;

describe('jornada da Galáxia', () => {
    it('conquista, minera sem cliques e acende o Farol da Singularidade', () => {
        const { result, rerender } = renderHook(({ rockets }) => useJourney(rockets), { initialProps: { rockets: 0 } });
        const completeStage = () => { let done = null as unknown; act(() => { done = result.current.fleet.completeProjectStage(); }); return done; };

        // Etapa 1: seis setores e os minérios que eles mesmos rendem
        conquer(result, ['g1', 'g11', 'g2', 'g12', 'g3', 'g13']);
        expect(completeStage()).toBeNull();
        for (const sector of ['g2', 'g13']) {
            act(() => result.current.fleet.buildShip('corvette'));
            act(() => { vi.advanceTimersByTime(10); });
            act(() => result.current.fleet.dispatchShip(result.current.fleet.state.ships.at(-1)!.id, sector));
        }
        act(() => result.current.fleet.setFleetAutoRenew(true));
        const fuelBefore = result.current.map.spaceship.fuel;
        act(() => { vi.advanceTimersByTime(30 * MINUTE); });
        const { spaceOres, missions, ships } = result.current.fleet.state;
        expect(spaceOres.starlight_ore).toBeGreaterThanOrEqual(2000);
        expect(spaceOres.void_alloy).toBeGreaterThanOrEqual(1000);
        expect(missions).toHaveLength(2);
        expect(ships.every(s => s.isBusy)).toBe(true);
        expect(result.current.map.spaceship.fuel).toBeLessThan(fuelBefore);
        act(() => result.current.fleet.deliverProjectOres());
        expect(completeStage()).toMatchObject({ stage: 1 });

        // Etapa 2: doze setores e dez foguetes
        conquer(result, ['g4', 'g5', 'g6', 'g7', 'g14', 'g15']);
        expect(owned(result)).toBe(12);
        expect(completeStage()).toBeNull();
        rerender({ rockets: 10 });
        expect(completeStage()).toMatchObject({ stage: 2 });

        // Etapa 3: os dois últimos lugares
        conquer(result, ['g10']);
        expect(completeStage()).toBeNull();
        conquer(result, ['g18']);
        expect(completeStage()).toMatchObject({ stage: 3 });
        expect(completeStage()).toBeNull();

        // Tudo isso sobrevive a salvar e carregar
        expect(hydrateFusionState(JSON.parse(JSON.stringify(result.current.fleet.state)))).toEqual(JSON.parse(JSON.stringify(result.current.fleet.state)));
        expect(calculateGalaxyBuffs(result.current.map.galaxy).goldMult).toBeCloseTo(0.25);
    });
});

/** Frota como era salva antes de ela usar o Mapa Estelar */
const oldShip = { id: 'ship_1', name: 'Batedor 1', hull: 'scout_chassis', engine: 'chemical_thruster', tool: 'plasma_cutter', cargoCapacity: 100, miningRatePerSecond: 2, fuelCostPerMission: 10, speedMultiplier: 1, isBusy: true };
const oldMission = (over = {}) => ({
    id: 'mission_old', shipId: 'ship_1', sectorId: 'sector_alpha_belt', oreType: 'starlight_ore', durationSeconds: 50,
    startedAt: Date.now() - 60 * MINUTE, elapsedSeconds: 20, completed: false, collectedOre: 40, hazardsAvoided: 0, claimed: false, ...over
});
const save = (over: Record<string, unknown>) => localStorage.setItem(SAVE_KEY, JSON.stringify({ gold: 1000, heroes: [], ...over }));
const load = () => {
    const hook = renderHook(() => useGame());
    act(() => { vi.advanceTimersByTime(3000); });
    return hook.result;
};

describe('saves antigos no jogo inteiro', () => {
    it('setores conquistados, Frota em viagem e nave continuam valendo', () => {
        const galaxy = INITIAL_GALAXY.slice(0, 15).map(s => ({
            ...s, name: `Old ${s.id}`, difficulty: 1000, reward: { type: 'gold', value: 100 }, isOwned: ['g1', 'g5', 'g11'].includes(s.id)
        }));
        save({ galaxy, spaceship: { ...INITIAL_SPACESHIP, level: 4, parts: { ...INITIAL_SPACESHIP.parts, engine: 4 } }, fusionState: { ships: [oldShip], missions: [oldMission()], spaceOres: { starlight_ore: 7 } } });
        const result = load();
        expect(result.current.galaxy.filter(s => s.isOwned).map(s => s.id).sort()).toEqual(['g1', 'g11', 'g5']);
        expect(result.current.galaxy).toHaveLength(INITIAL_GALAXY.length);
        expect(result.current.galaxy.find(s => s.id === 'g5')).toEqual({ ...INITIAL_GALAXY.find(s => s.id === 'g5'), isOwned: true });
        expect(result.current.spaceship).toMatchObject({ level: 4, parts: { engine: 4 } });

        const { fusion } = result.current;
        expect(fusion.state.missions[0]).toMatchObject({ id: 'mission_old', completed: true });
        expect(fusion.state.fleetAutoRenew).toBe(INITIAL_FUSION_STATE.fleetAutoRenew);
        expect(fusion.state.galaxyProject).toEqual({ stage: 0, delivered: {} });
        act(() => fusion.claimMission('mission_old'));
        expect(result.current.fusion.state.spaceOres.starlight_ore).toBeGreaterThan(7);
        expect(result.current.fusion.state.ships[0].isBusy).toBe(false);
    });

    it('nave principal salva sem peças novas recebe os valores de fábrica', () => {
        save({ spaceship: { name: 'Explorador I', level: 2, fuel: 40, parts: { engine: 3, scanners: null } } });
        expect(load().current.spaceship).toEqual({ ...INITIAL_SPACESHIP, level: 2, fuel: 40, parts: { ...INITIAL_SPACESHIP.parts, engine: 3 } });
    });

    it('galáxia danificada não impede o resto do save de carregar', () => {
        save({ galaxy: { g1: true }, spaceship: 'quebrada', fusionState: { spaceOres: { void_alloy: 9 } } });
        const result = load();
        expect(result.current.galaxy).toHaveLength(INITIAL_GALAXY.length);
        expect(result.current.spaceship.parts.engine).toBe(INITIAL_SPACESHIP.parts.engine);
        expect(result.current.fusion.state.spaceOres.void_alloy).toBe(9);
    });
});

describe('Frota danificada no save', () => {
    it.each([
        ['ocupada sem missão', { ships: [oldShip], missions: [] }],
        ['missão em lugar que não existe', { ships: [oldShip], missions: [oldMission({ sectorId: 'sumiu' })] }],
        ['missão sem horário de partida', { ships: [oldShip], missions: [oldMission({ startedAt: null })] }]
    ])('%s: a nave volta a ficar livre', (_, saved) => {
        const state = hydrateFusionState(saved);
        expect(state.missions).toEqual([]);
        expect(state.ships).toMatchObject([{ id: 'ship_1', isBusy: false }]);
    });

    it('entradas vazias e missões sem nave são descartadas', () => {
        const state = hydrateFusionState({ ships: [null, oldShip], missions: [null, oldMission(), oldMission({ id: 'dupla' }), oldMission({ id: 'órfã', shipId: 'x' })] });
        expect(state.ships).toHaveLength(1);
        expect(state.missions.map(m => m.id)).toEqual(['mission_old']);
        expect(state.ships[0].isBusy).toBe(true);
    });
});
