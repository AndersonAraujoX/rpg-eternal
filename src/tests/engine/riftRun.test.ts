import { describe, it, expect } from 'vitest';
import { advanceRift, applyRiftBlessing, createRiftParty, getRiftFoe, resolveRiftFloor } from '../../engine/riftRun';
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
