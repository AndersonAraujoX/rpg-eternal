import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { INITIAL_GALAXY, calculateGalaxyBuffs, calculateGalaxyIncome, mergeGalaxy } from '../../engine/galaxy';
import { JUMP_FUEL_COST } from '../../engine/rocketRewards';
import { describeSectorYield } from '../../engine/sectorRequirements';
import { refineSpaceOreToStarFragments } from '../../engine/cosmicCycle';
import { INITIAL_SPACESHIP } from '../../engine/initialData';
import type { GalaxySector, Spaceship } from '../../engine/types';
import { useGalaxy } from '../../hooks/useGalaxy';

const ship: Spaceship = { ...INITIAL_SPACESHIP, parts: { ...INITIAL_SPACESHIP.parts, engine: 8, shields: 5 } };
const sector = (id: string) => INITIAL_GALAXY.find(s => s.id === id)!;

describe('economia da Galáxia', () => {
    it('nenhum setor paga ouro fixo e todos dizem o que rendem', () => {
        expect(INITIAL_GALAXY.filter(s => s.reward.type === 'gold')).toEqual([]);
        INITIAL_GALAXY.forEach(s => expect(describeSectorYield(s)).toMatch(/^\+\d/));
    });

    it('a dificuldade cresce junto com o nível, de 10 milhões a 20 bilhões', () => {
        const byLevel = [...INITIAL_GALAXY].sort((a, b) => a.level - b.level || a.difficulty - b.difficulty);
        expect(byLevel.map(s => s.difficulty)).toEqual([...INITIAL_GALAXY].map(s => s.difficulty).sort((a, b) => a - b));
        expect([byLevel[0].difficulty, byLevel.at(-1)?.difficulty]).toEqual([10_000_000, 20_000_000_000]);
    });

    it('setor sem recompensa, nulo ou com valor inválido não quebra os cálculos', () => {
        const broken = [
            null, undefined, { id: 'a', isOwned: true }, { id: 'b', isOwned: true, reward: null },
            { id: 'c', isOwned: true, reward: { type: 'global_gold', value: NaN } }, { ...sector('g1'), isOwned: true }
        ] as unknown as GalaxySector[];
        expect(calculateGalaxyBuffs(broken)).toEqual({ goldMult: 0.1, damageMult: 0, xpMult: 0, miningSpeed: 0 });
        expect(calculateGalaxyIncome(broken)).toEqual({ gold: 0, mithril: 0, souls: 0, starlight: 0, starFragments: 0 });
        [null, undefined, {}].forEach(g => expect(calculateGalaxyBuffs(g as unknown as GalaxySector[]).goldMult).toBe(0));
    });

    it('save antigo mantém a conquista e recebe a recompensa nova', () => {
        const old = { ...sector('g15'), isOwned: true, difficulty: 80000, reward: { type: 'gold', value: 1000 } } as GalaxySector;
        const noReward = { id: 'g5', isOwned: true } as GalaxySector;
        const merged = mergeGalaxy([old, noReward, null as unknown as GalaxySector]);
        expect(merged).toHaveLength(INITIAL_GALAXY.length);
        expect(merged.find(s => s.id === 'g15')).toEqual({ ...sector('g15'), isOwned: true });
        expect(merged.find(s => s.id === 'g5')).toEqual({ ...sector('g5'), isOwned: true });
    });

    it('refinar tudo usa só os lotes completos', () => {
        expect(refineSpaceOreToStarFragments('starlight_ore', { starlight_ore: 57 }, undefined, Infinity))
            .toMatchObject({ ok: true, oreSpent: 50, starFragmentsGained: 10, updatedOres: { starlight_ore: 7 } });
    });
});

describe('conquista de setores', () => {
    const setup = (spaceship = ship) => {
        const addLog = vi.fn();
        return { addLog, ...renderHook(() => useGalaxy(INITIAL_GALAXY, [], spaceship, 0, vi.fn(), addLog)) };
    };

    it('com tudo atendido toma o setor na hora, gasta o salto e as estrelas melhoram o Motor', () => {
        const { result } = setup();
        act(() => { expect(result.current.attackSector('g8', { partyPower: sector('g8').difficulty })?.id).toBe('g8'); });
        expect(result.current.galaxy.filter(s => s.isOwned).map(s => s.id)).toEqual(['g8']);
        expect(result.current.spaceship).toMatchObject({ fuel: 100 - JUMP_FUEL_COST, hull: 100, parts: { engine: 9 } });
        act(() => { expect(result.current.attackSector('g8', { partyPower: 1e12 })).toBeNull(); });
        expect(result.current.spaceship.fuel).toBe(100 - JUMP_FUEL_COST);
    });

    it('faltar qualquer requisito barra sem custo e diz o motivo', () => {
        const cases: [Partial<Spaceship>, string, number, RegExp][] = [
            [{}, 'g8', sector('g8').difficulty - 1, /falta Poder/],
            [{ parts: { ...ship.parts, engine: 1 } }, 'g8', 1e12, /falta Alcance/],
            [{ parts: { ...ship.parts, shields: 1 } }, 'g8', 1e12, /falta Escudos/],
            [{ fuel: 4 }, 'g1', 1e12, /falta Combustível/],
            [{ hull: 0 }, 'g1', 1e12, /falta Casco/]
        ];
        for (const [patch, id, partyPower, reason] of cases) {
            const before = { ...ship, ...patch };
            const { result, addLog } = setup(before);
            act(() => { expect(result.current.attackSector(id, { partyPower })).toBeNull(); });
            expect(result.current.galaxy.some(s => s.isOwned)).toBe(false);
            expect(result.current.spaceship).toEqual(before);
            expect(addLog).toHaveBeenCalledWith(expect.stringMatching(reason), 'error');
        }
    });

    it('o setor oculto exige o Radar Cósmico e a Dobra barateia o salto', () => {
        const { result } = setup();
        act(() => { expect(result.current.attackSector('g18', { partyPower: 1e12 })).toBeNull(); });
        act(() => { expect(result.current.attackSector('g18', { partyPower: 1e12, megTechs: ['cosmic_radar', 'space_warp'] })?.id).toBe('g18'); });
        expect(result.current.spaceship.fuel).toBe(98);
    });
});
