import { describe, it, expect } from 'vitest';
import {
    advanceRift,
    applyRiftBlessing,
    applyRiftEventChoice,
    computeRiftFloorRewards,
    createRiftParty,
    getRiftFoe,
    resolveRiftFloor,
} from '../../engine/riftRun';
import { INITIAL_HEROES } from '../../engine/initialData';
import type { Hero, RiftBlessing, RiftState } from '../../engine/types';

const none: RiftBlessing = { id: 'x', name: 'X', description: '', rarity: 'common', icon: '', effect: s => ({ ...s }) };
const party = () => createRiftParty(INITIAL_HEROES);
const start = (): RiftState => ({ active: true, floor: 1, blessings: [], tempHeroes: party(), maxFloor: 1 });

describe('combate da Fenda', () => {
    it('leva só heróis liberados e em combate, com vida cheia', () => {
        const heroes = INITIAL_HEROES.map((h, i): Hero => i === 0 ? { ...h, stats: { ...h.stats, hp: 1 } } : h);
        const team = createRiftParty(heroes);
        expect(team.every(h => h.unlocked && h.assignment === 'combat')).toBe(true);
        expect(team[0].stats.hp).toBe(team[0].stats.maxHp);
        expect(heroes[0].stats.hp).toBe(1);
    });

    it('vence o primeiro andar e avança', () => {
        const { state, result } = advanceRift(start(), none, () => 0.5);
        expect(result.wiped).toBe(false);
        expect(state).toMatchObject({ active: true, floor: 2, maxFloor: 2 });
    });

    it('herói morre e continua morto nos andares seguintes', () => {
        const team = party();
        team[0] = { ...team[0], stats: { ...team[0].stats, hp: 1 } };
        const first = resolveRiftFloor(team, 1, () => 0);
        expect(first.fallen).toEqual([team[0].id]);
        expect(first.party[0]).toMatchObject({ isDead: true });
        const second = resolveRiftFloor(first.party, 1, () => 0);
        expect(second.party[0].isDead).toBe(true);
        expect(second.party[0].stats.hp).toBe(0);
    });

    it('termina a corrida quando todos caem, sem tocar nos heróis reais', () => {
        const { state, result } = advanceRift({ ...start(), floor: 60 }, none, () => 0.5);
        expect(result.wiped).toBe(true);
        expect(state.active).toBe(false);
        expect(state.floor).toBe(60);
        expect(INITIAL_HEROES.some(h => h.isDead)).toBe(false);
    });

    it('acaba mesmo com heróis absurdamente fortes ou stats estranhos', () => {
        const tank = party().map(h => ({ ...h, stats: { ...h.stats, hp: 1e9, maxHp: 1e9, defense: 1e9, attack: 0, magic: 0 } }));
        expect(resolveRiftFloor(tank, 50, () => 0.5).wiped).toBe(true);
        expect(resolveRiftFloor([], 1).wiped).toBe(true);
    });

    it('a bênção não levanta quem caiu nem passa da vida máxima', () => {
        const [b] = party();
        const a = { ...b, id: 'caido' };
        const out = applyRiftBlessing([{ ...a, isDead: true }, b], { ...none, effect: s => ({ ...s, hp: s.hp + 999 }) });
        expect(out[0].isDead).toBe(true);
        expect(out[1].stats.hp).toBe(b.stats.maxHp);
    });

    it('velocidade reduz o dano sofrido', () => {
        const lost = (speed: number) => {
            const team = party().map(h => ({ ...h, stats: { ...h.stats, hp: 1e6, maxHp: 1e6, speed } }));
            return 1e6 - resolveRiftFloor(team, 12, () => 0.5).party[0].stats.hp;
        };
        const slow = resolveRiftFloor(party().map(h => ({ ...h, stats: { ...h.stats, speed: 0 } })), 3, () => 0.5);
        const fast = resolveRiftFloor(party().map(h => ({ ...h, stats: { ...h.stats, speed: 300 } })), 3, () => 0.5);
        expect(fast.party[0].stats.hp).toBeGreaterThan(slow.party[0].stats.hp);
        expect(lost(300)).toBeLessThanOrEqual(lost(0));
    });

    it('os inimigos ficam mais fortes a cada andar', () => {
        expect(getRiftFoe(10).attack).toBeGreaterThan(getRiftFoe(1).attack);
    });
});

describe('applyRiftEventChoice & computeRiftFloorRewards (AAA)', () => {
    it('heals alive heroes by 25% capped at maxHp and keeps dead heroes dead', () => {
        // Arrange
        const base = party();
        const aliveHero: Hero = { ...base[0], stats: { ...base[0].stats, hp: 10, maxHp: 100 } };
        const deadHero: Hero = { ...base[0], id: 'dead-ally', isDead: true, stats: { ...base[0].stats, hp: 0, maxHp: 100 } };

        // Act
        const res = applyRiftEventChoice([aliveHero, deadHero], { text: 'Beber', effect: 'heal' });

        // Assert
        expect(res.grantedRelic).toBeNull();
        expect(res.party[0].stats.hp).toBe(35);
        expect(res.party[1].isDead).toBe(true);
        expect(res.party[1].stats.hp).toBe(0);
    });

    it('grants a temporary relic on gain_relic and clamps HP >= 1 on sacrifice_for_relic', () => {
        // Arrange
        const team = party();
        team[0] = { ...team[0], stats: { ...team[0].stats, hp: 1, maxHp: 100 } };

        // Act
        const granted = applyRiftEventChoice(team, { text: 'Relíquia', effect: 'gain_relic' }, () => 0);
        const sacrificed = applyRiftEventChoice(team, { text: 'Sacrificar', effect: 'sacrifice_for_relic' }, () => 0);

        // Assert
        expect(granted.grantedRelic?.source).toBe('relic');
        expect(granted.party[0].stats.attack).toBeGreaterThan(team[0].stats.attack);
        expect(sacrificed.grantedRelic?.source).toBe('relic');
        expect(sacrificed.party[0].stats.hp).toBeGreaterThanOrEqual(1);
        expect(sacrificed.party[0].isDead).toBe(false);
    });

    it('handles pass, null option, and empty party safely without mutating', () => {
        // Arrange
        const team = party();

        // Act
        const passed = applyRiftEventChoice(team, { text: 'Passar', effect: 'pass' });
        const missing = applyRiftEventChoice(team, null);
        const empty = applyRiftEventChoice([], { text: 'Relíquia', effect: 'gain_relic' });

        // Assert
        expect(passed.grantedRelic).toBeNull();
        expect(missing.grantedRelic).toBeNull();
        expect(empty.party).toEqual([]);
        expect(empty.grantedRelic).toBeNull();
    });

    it('computes main-spine floor rewards and returns zeros for invalid floors', () => {
        // Arrange & Act
        const f1 = computeRiftFloorRewards(1);
        const f10 = computeRiftFloorRewards(10);
        const zero = computeRiftFloorRewards(0);
        const neg = computeRiftFloorRewards(-3);
        const nan = computeRiftFloorRewards(Number.NaN);

        // Assert
        expect(f1.gold).toBeGreaterThan(0);
        expect(f1.riftFragments).toBeGreaterThanOrEqual(1);
        expect(f10.gold).toBeGreaterThan(f1.gold);
        expect(f10.riftFragments).toBeGreaterThan(f1.riftFragments);
        expect(zero).toEqual({ gold: 0, riftFragments: 0 });
        expect(neg).toEqual({ gold: 0, riftFragments: 0 });
        expect(nan).toEqual({ gold: 0, riftFragments: 0 });
    });
});
