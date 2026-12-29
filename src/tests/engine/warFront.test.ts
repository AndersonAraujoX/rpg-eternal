import { describe, expect, it } from 'vitest';
import { ASSAULT_WARNING_MS, tickClanAssault } from '../../engine/clanAssault';
import { getClanStyle } from '../../engine/clanStyles';
import { GUILD_CLANS } from '../../engine/guild';
import { generateGuildWarMap } from '../../engine/guildWar';
import { initGuildWarMobaBattle, simulateGuildWarMobaTick } from '../../engine/guildWarMoba';
import { countLinkedLands, getHops, getLinkBonus, getNeighbors, getReachableTargets, getTerritoryBonus, isReachable, mapDistanceSquared } from '../../engine/warFront';
import type { Hero, Territory } from '../../engine/types';

const land = (id: string, owner: Territory['owner'], x: number, difficulty = 1000): Territory => ({
    id, name: id, description: '', owner, difficulty, level: 1, upgradeCost: 0, bonus: { type: 'gold', value: 0.1 }, coordinates: { x, y: 0 }
});
/** Fila: a - b - c - d */
const row = (...owners: Territory['owner'][]) => owners.map((owner, i) => land('abcdefg'[i], owner, i * 3 - 9));

describe('fronteiras', () => {
    it('numa fila, só os lados são vizinhos', () => {
        const map = row('player', 'Xang', 'Kael', 'Yang');
        expect(getNeighbors(map).get('b')).toEqual(['a', 'c']);
        expect(getReachableTargets(map).map(t => t.id)).toEqual(['b']);
        expect(isReachable(map, 'd')).toBe(false);
    });

    it('sem terra nenhuma, desembarca em um dos três mais fracos', () => {
        const map = [land('a', 'Xang', -9, 900), land('b', 'Xang', -5, 100), land('c', 'Xang', 0, 500), land('d', 'Xang', 5, 300), land('sea', 'Ocean', 9, 1)];
        expect(getReachableTargets(map).map(t => t.id)).toEqual(['b', 'd', 'c']);
    });

    it('nenhum mapa tem terra isolada, nem os antigos com posições ao acaso', () => {
        for (let i = 0; i < 60; i++) {
            const map = generateGuildWarMap(10 ** (2 + i % 12));
            const scattered = map.map(t => ({ ...t, coordinates: { x: Math.floor(Math.random() * 21) - 10, y: Math.floor(Math.random() * 21) - 10 } }));
            for (const m of [map, scattered]) {
                const lands = m.filter(t => t.owner !== 'Ocean');
                expect(getHops(m, lands[0].id).size).toBe(lands.length);
            }
        }
    });
});

describe('mapa novo', () => {
    it('fica mais difícil longe do desembarque, tem os cinco clãs e não sobrepõe terras', () => {
        for (let i = 0; i < 30; i++) {
            const lands = generateGuildWarMap(1e5).filter(t => t.owner !== 'Ocean');
            const hops = getHops(lands, lands[0].id);
            const far = Math.max(...hops.values());
            const average = (list: Territory[]) => list.reduce((s, t) => s + t.difficulty, 0) / list.length;
            expect(average(lands.filter(t => hops.get(t.id) === far))).toBeGreaterThan(average(lands.filter(t => hops.get(t.id)! <= 1)));
            expect(GUILD_CLANS.every(c => lands.some(t => t.owner === c))).toBe(true);
            expect(getReachableTargets(lands)[0].id).toBe(lands[0].id);
            lands.forEach((a, k) => lands.slice(k + 1).forEach(b => expect(mapDistanceSquared(a.coordinates, b.coordinates)).toBeGreaterThan(30 ** 2)));
        }
    });
});

describe('terras ligadas', () => {
    it('cada vizinha da guilda soma 10%, até 30%', () => {
        const map = row('player', 'player', 'player', 'Yang');
        expect(countLinkedLands(map, 'b')).toBe(2);
        expect(getTerritoryBonus(map, map[1])).toBeCloseTo(0.12);
        expect(getTerritoryBonus(map, map[0])).toBeCloseTo(0.11);
        expect(getLinkBonus(9)).toBeCloseTo(0.3);
    });
});

describe('ataque de clã', () => {
    it('vem de um clã vizinho e só atinge a fronteira', () => {
        const map = row('player', 'player', 'Kael', 'Yang');
        for (let i = 0; i < 40; i++) {
            const { state } = tickClanAssault({ nextInMs: 1, assault: null }, 1000, map);
            expect(state.assault).toMatchObject({ territoryId: 'b', clan: 'Kael', remainingMs: ASSAULT_WARNING_MS });
        }
    });
});

describe('estilos dos clãs', () => {
    const hero = { id: 'h', name: 'h', emoji: '', class: 'Warrior', isDead: false, stats: { maxHp: 1000, attack: 100, magic: 0, defense: 50, speed: 10 } } as unknown as Hero;
    const start = (owner: Territory['owner']) => initGuildWarMobaBattle(land('t', owner, 0), [hero], [], 'G', 1000);

    it('cada clã tem o seu, e nenhum corre mais que a guilda', () => {
        expect(new Set(GUILD_CLANS.map(c => getClanStyle(c).name)).size).toBe(GUILD_CLANS.length);
        for (const clan of GUILD_CLANS) {
            const { units } = start(clan);
            const speed = (side: string) => Math.max(...units.filter(u => u.side === side).map(u => u.speed));
            expect(speed('rival'), clan).toBeLessThanOrEqual(speed('allied'));
        }
    });

    it('duelistas Yang voltam antes dos outros', () => {
        const ticksToReturn = (owner: Territory['owner']) => {
            const base = start(owner);
            let state = { ...base, units: base.units.filter(u => u.id === 'rival-champ-0').map(u => ({ ...u, isDead: true, hp: 0, respawnTimer: 10 })) };
            let ticks = 0;
            while (state.units[0].isDead) { state = simulateGuildWarMobaTick(state, 1); ticks++; }
            return ticks;
        };
        expect(ticksToReturn('Yang')).toBeLessThan(ticksToReturn('Xang'));
    });
});
