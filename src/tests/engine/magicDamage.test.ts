import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getDamageStat, isMagicClass } from '../../engine/classes';
import { processCombatTurn } from '../../engine/combat';
import { INITIAL_BOSS, INITIAL_HEROES } from '../../engine/initialData';
import type { Boss, Hero } from '../../engine/types';

const boss = { ...INITIAL_BOSS, stats: { ...INITIAL_BOSS.stats, hp: 1e9, maxHp: 1e9 } } as Boss;
const hit = (cls: string, attack: number, magic: number) => {
    const hero = {
        ...INITIAL_HEROES[0], class: cls, unlocked: true, assignment: 'combat', element: 'neutral', skills: [],
        stats: { ...INITIAL_HEROES[0].stats, attack, magic }
    } as Hero;
    return processCombatTurn([hero], boss, 1, 0, false, [], 1000).totalDmg;
};

describe('dano mágico em chefes', () => {
    beforeEach(() => { vi.spyOn(Math, 'random').mockReturnValue(0.9); });
    afterEach(() => { vi.restoreAllMocks(); });

    it('mago bate com Magia, inclusive evoluído', () => {
        expect(hit('Mage', 5, 1000)).toBe(hit('Warrior', 1000, 0));
        expect(hit('Archmage', 5, 1000)).toBe(hit('Mage', 5, 1000));
    });

    it('mago com mais Ataque não perde dano', () => {
        expect(hit('Mage', 1000, 5)).toBe(hit('Warrior', 1000, 5));
    });

    it('classe física ignora Magia', () => {
        expect(hit('Warrior', 100, 1000)).toBe(hit('Warrior', 100, 0));
        expect(getDamageStat('Warlord', { attack: 1, magic: 9 })).toBe('attack');
    });

    it('reconhece as classes mágicas', () => {
        expect(['Lich', 'Virtuoso', 'Sage'].every(isMagicClass)).toBe(true);
        expect(['Assassin', 'Paladin', 'Miner'].some(isMagicClass)).toBe(false);
    });
});
