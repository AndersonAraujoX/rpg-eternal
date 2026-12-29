import { getBaseClass } from './classes';
import type { Hero } from './types';

export type PantheonBonus = 'defense' | 'attack' | 'speed' | 'lifesteal' | 'maxHp' | 'gold';

/** Bônus de cada estátua, em pontos percentuais. */
export const PANTHEON_BONUS_PERCENT = 10;

const BONUS_CLASSES: Record<PantheonBonus, string[]> = {
    defense: ['Warrior', 'Paladin', 'Templar'],
    attack: ['Mage', 'Sorcerer', 'Sage', 'Illusionist'],
    speed: ['Rogue', 'Ninja', 'Assassin', 'Ranger', 'Dragoon', 'Samurai', 'Berserker'],
    lifesteal: ['Warlock', 'Necromancer', 'Druid', 'Alchemist'],
    maxHp: ['Healer', 'Bard', 'Monk', 'Viking'],
    gold: ['Blacksmith', 'Miner', 'Fisherman', 'Pirate', 'Engineer']
};

const BONUS_BY_CLASS = new Map((Object.entries(BONUS_CLASSES) as [PantheonBonus, string[]][])
    .flatMap(([bonus, classes]) => classes.map(cls => [cls, bonus] as const)));

/** Todo herói evolui no nível 50, bem antes de despertar: vale o bônus da classe original. */
export const getPantheonBonus = (heroClass: string): PantheonBonus | null =>
    BONUS_BY_CLASS.get(getBaseClass(heroClass)) ?? null;

/** Soma, em pontos percentuais, os bônus das estátuas de heróis despertos. */
export function getPantheonTotals(monuments: (string | null)[], heroes: Hero[]): Record<PantheonBonus, number> {
    const totals: Record<PantheonBonus, number> = { defense: 0, attack: 0, speed: 0, lifesteal: 0, maxHp: 0, gold: 0 };
    monuments.forEach(id => {
        const hero = id ? heroes.find(h => h.id === id) : undefined;
        const bonus = hero?.isAwakened ? getPantheonBonus(hero.class) : null;
        if (bonus) totals[bonus] += PANTHEON_BONUS_PERCENT;
    });
    return totals;
}
