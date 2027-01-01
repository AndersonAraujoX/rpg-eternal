import type { FakePlayer } from '../../engine/playerSimulation';
import { describe, it, expect } from 'vitest';
import { applyTerritoryUpgrade, repairTerritoryUpgradeCost } from '../../engine/guildWar';
import {
    HERO_RESPAWN_SECONDS, canBesiege, getCompanionStrength, getSiegeCost, getSiegeOdds, getSiegeReward, initGuildWarMobaBattle, restoreMobaBattle,
    simulateGuildWarMobaTick, type GuildWarMobaState
} from '../../engine/guildWarMoba';
import type { Hero, Territory } from '../../engine/types';

const territory = (patch: Partial<Territory> = {}): Territory => ({
    id: 't1', name: 'Vale', description: '', owner: 'Xang', difficulty: 1000, level: 1, upgradeCost: 2000,
    bonus: { type: 'gold', value: 0.1 }, coordinates: { x: 0, y: 0 }, ...patch
});

const hero = (id: string, cls: string, stats: Partial<Hero['stats']>): Hero =>
    ({ id, name: id, emoji: '', class: cls, isDead: false, stats: { maxHp: 1000, attack: 100, magic: 10, defense: 50, speed: 10, ...stats } }) as unknown as Hero;

const PARTY = [
    hero('a', 'Warrior', {}), hero('b', 'Mage', { attack: 10, magic: 120 }), hero('c', 'Rogue', {}),
    hero('d', 'Healer', { attack: 10, magic: 90 }), hero('e', 'Ranger', {})
];

const winRate = (power: number, difficulty: number, battles = 40, party = PARTY): number => {
    let wins = 0;
    for (let i = 0; i < battles; i++) {
        let state = initGuildWarMobaBattle(territory({ difficulty }), party, [], 'G', power);
        while (state.battleActive) state = simulateGuildWarMobaTick(state, 1);
        if (state.winner === 'allied') wins++;
    }
    return wins / battles;
};

describe('cerco: força dos dois lados', () => {
    it('a força dos rivais vem do território e não cresce com a do jogador', () => {
        const rivalHp = (power: number) => {
            const state = initGuildWarMobaBattle(territory(), PARTY, [], 'G', power);
            return state.towers.find(t => t.id === 'rival-tower-mid')!.maxHp;
        };
        const strongest = 1000 * 1.2 * 0.9;
        expect(rivalHp(100)).toBeLessThanOrEqual(strongest);
        expect(rivalHp(1_000_000)).toBeLessThanOrEqual(strongest);
    });

    it('ficar mais forte ajuda no mesmo território', () => {
        // A taxa real fica perto de 9%; a folga cobre a sorte de só 40 batalhas
        expect(winRate(500, 1000)).toBeLessThan(0.3);
        expect(winRate(5000, 1000)).toBeGreaterThan(0.9);
    });

    it('bombardear o território ajuda em vez de atrapalhar', () => {
        expect(winRate(600, 1000)).toBeLessThan(0.4);
        expect(winRate(600, 120)).toBeGreaterThan(0.9);
    });

    it('com um herói só, ele disputa a bandeira e a força continua valendo', () => {
        const solo = PARTY.slice(0, 1);
        const allies = initGuildWarMobaBattle(territory(), solo, [], 'G', 1000).units.filter(u => u.side === 'allied');
        expect(new Set(allies.map(u => u.lane))).toEqual(new Set(['top', 'mid', 'bot']));
        expect(allies.find(u => u.type === 'hero')!.lane).toBe('mid');
        expect(winRate(5000, 1000, 40, solo)).toBeGreaterThan(0.9);
    });

    it('heróis mágicos lutam com a Magia', () => {
        const units = initGuildWarMobaBattle(territory(), PARTY, [], 'G', 1000).units;
        const attack = (id: string) => units.find(u => u.id === `ally-hero-${id}` || u.name === id)!.attack;
        expect(attack('b')).toBeGreaterThan(attack('a'));
    });
});

describe('cerco: renascimento', () => {
    it('o campeão rival espera tanto quanto o aliado', () => {
        const base = initGuildWarMobaBattle(territory(), PARTY, [], 'G', 1000);
        const ally = base.units.find(u => u.side === 'allied' && u.lane === 'top')!;
        const rival = base.units.find(u => u.side === 'rival' && u.lane === 'top')!;
        let state: GuildWarMobaState = { ...base, units: [{ ...ally, position: 50 }, { ...rival, position: 51, hp: 1 }] };
        state = simulateGuildWarMobaTick(state, 1);
        const dead = () => state.units.find(u => u.id === rival.id)!;
        expect(dead()).toMatchObject({ isDead: true, respawnTimer: HERO_RESPAWN_SECONDS });
        state = simulateGuildWarMobaTick(state, 1);
        expect(dead().isDead).toBe(true);
    });
});

describe('cerco: regras e prêmios', () => {
    it('não sitia território próprio nem oceano', () => {
        expect(canBesiege(territory())).toBe(true);
        expect(canBesiege(territory({ owner: 'player' }))).toBe(false);
        expect(canBesiege(territory({ owner: 'Ocean' }))).toBe(false);
        expect(canBesiege(undefined)).toBe(false);
    });

    it('a vitória sempre paga mais que o cerco custou', () => {
        for (const difficulty of [1, 500, 12345]) expect(getSiegeReward(difficulty).gold).toBe(getSiegeCost({ difficulty }) * 3);
    });

    it('a chance mostrada cresce com o poder', () => {
        expect([400, 700, 1000, 1300, 3000].map(p => getSiegeOdds(p, 1000))).toEqual(['Suicida', 'Baixa', 'Moderada', 'Alta', 'Garantida']);
    });
});

describe('melhoria de território', () => {
    it('cada nível custa 2,5 vezes o anterior', () => {
        let t = territory();
        const costs = [t.upgradeCost];
        for (let i = 0; i < 3; i++) { t = applyTerritoryUpgrade(t); costs.push(t.upgradeCost); }
        expect(costs).toEqual([2000, 5000, 12500, 31250]);
    });

    it('conserta o custo inflado dos saves antigos e não toca nos níveis certos', () => {
        expect(repairTerritoryUpgradeCost(territory({ level: 3, upgradeCost: 31250 })).upgradeCost).toBe(12500);
        expect(repairTerritoryUpgradeCost(territory({ level: 4, upgradeCost: 488281 })).upgradeCost).toBe(31250);
        expect(repairTerritoryUpgradeCost(territory({ level: 2, upgradeCost: 5000 })).upgradeCost).toBe(5000);
    });
});

describe('batalha salva', () => {
    it('volta de um save e continua de onde parou', () => {
        const state = simulateGuildWarMobaTick(initGuildWarMobaBattle(territory(), PARTY, [], 'G', 1000), 1);
        const restored = restoreMobaBattle(JSON.parse(JSON.stringify(state)))!;
        expect(simulateGuildWarMobaTick(restored, 1).tickCount).toBe(2);
    });

    it('ignora batalha encerrada ou dados estragados', () => {
        const state = initGuildWarMobaBattle(territory(), PARTY, [], 'G', 1000);
        for (const bad of [undefined, null, 5, {}, { ...state, battleActive: false }, { ...state, units: null }]) expect(restoreMobaBattle(bad)).toBeNull();
    });
});

describe('membros da guilda na batalha', () => {
    const champion = (name: string, power: number) => ({ name, emoji: '🥊', power, role: 'attack' as const });

    it('três membros lutam mesmo com a equipe cheia, um por rota, e os campeões vêm primeiro', () => {
        const guild = { members: 10, champions: [champion('Fraca', 10), champion('Forte', 1e6)] };
        const members = initGuildWarMobaBattle(territory(), PARTY, [], 'G', 1000, guild).units.filter(u => u.side === 'allied' && u.type === 'guild_bot');
        expect(members.map(u => u.name)).toEqual(['Forte', 'Fraca', 'Guarda da Guilda 1']);
        expect(new Set(members.map(u => u.lane)).size).toBe(3);
    });

    it('campeão que também está no ranking da Arena não luta em dobro', () => {
        const bots = Array.from({ length: 4 }, (_, i) => ({ id: `b${i}`, name: 'Rex', avatar: '🐺', power: 10 })) as unknown as FakePlayer[];
        const guild = { members: 2, champions: [champion('Rex', 5000)] };
        const members = initGuildWarMobaBattle(territory(), PARTY, bots, 'G', 1000, guild).units.filter(u => u.side === 'allied' && u.type === 'guild_bot');
        expect(members.map(u => u.name)).toEqual(['Rex', 'Guarda da Guilda 1', 'Guarda da Guilda 2']);
    });

    it('os rivais têm o mesmo número de lutadores', () => {
        for (const n of [1, 3, 5]) {
            const { units } = initGuildWarMobaBattle(territory(), PARTY.slice(0, n), [], 'G', 1000);
            expect(units.filter(u => u.side === 'rival')).toHaveLength(units.filter(u => u.side === 'allied').length);
        }
    });

    it('guilda maior e campeões fortes deixam os membros mais fortes, até um limite', () => {
        const small = getCompanionStrength({ members: 1 });
        expect(getCompanionStrength(null)).toBe(small);
        expect(getCompanionStrength({ members: 30 })).toBeGreaterThan(small);
        expect(getCompanionStrength({ members: 1, champions: [champion('A', 1e6)] })).toBeGreaterThan(small);
        expect(getCompanionStrength({ members: 1e9, champions: Array.from({ length: 10 }, (_, i) => champion(`c${i}`, 1e99)) })).toBeLessThanOrEqual(1.1);
    });
});

describe('torre derrubada', () => {
    it.each(['allied', 'rival'] as const)('vale uma vez só, mesmo com vários golpes do lado %s no mesmo segundo', side => {
        const start = initGuildWarMobaBattle(territory(), PARTY, [], 'G', 1000);
        const foe = side === 'allied' ? 'rival' : 'allied';
        const tower = start.towers.find(t => t.side === foe && t.lane === 'top' && !t.isNexus)!;
        const next = simulateGuildWarMobaTick({
            ...start, prepLeft: 0,
            towers: start.towers.map(t => (t.id === tower.id ? { ...t, hp: 1 } : t)),
            units: start.units.filter(u => u.side === side).map(u => ({ ...u, lane: 'top' as const, position: tower.position }))
        }, 1);
        expect(side === 'allied' ? next.alliedScore : next.rivalScore).toBe(500);
        expect(new Set(next.warLogs.map(l => l.id)).size).toBe(next.warLogs.length);
    });
});

describe('ninguém cai em um golpe', () => {
    it.each([[1000, 1000], [1000, 50_000], [40, 5000]])('poder %i contra território %i: ninguém perde mais que 12% da vida por segundo', (power, difficulty) => {
        let state = initGuildWarMobaBattle(territory({ difficulty }), PARTY, [], 'G', power);
        while (state.battleActive) {
            const next = simulateGuildWarMobaTick(state, 1);
            for (const before of state.units.filter(u => u.type !== 'minion' && !u.isDead)) {
                const after = next.units.find(u => u.id === before.id)!;
                expect(before.hp - after.hp).toBeLessThanOrEqual(Math.ceil(before.maxHp * 0.12));
            }
            state = next;
        }
    });
});
