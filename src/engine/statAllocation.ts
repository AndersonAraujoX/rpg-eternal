import { getBaseClass } from './classes';
import type { Hero, Stats } from './types';

/** Gasta sozinho os pontos de atributo, seguindo a prioridade da classe original. */
export const autoAllocateHeroStats = (h: Hero): Hero => {
    if (!h.statPoints || h.statPoints <= 0) return h;

    const points = h.statPoints;
    const stats = { ...h.stats };
    // Sem isto, o herói evoluído cairia no ciclo genérico e perderia o foco da classe
    const cls = getBaseClass(h.class);

    let cycle: (keyof Stats)[] = [];

    if (['Warrior', 'Paladin', 'Templar'].includes(cls)) {
        cycle = ['maxHp', 'defense', 'maxHp', 'defense', 'attack'];
    } else if (['Mage', 'Sorcerer', 'Sage', 'Illusionist'].includes(cls)) {
        cycle = ['magic', 'speed', 'magic', 'maxHp', 'magic'];
    } else if (['Rogue', 'Ninja', 'Assassin', 'Ranger', 'Dragoon', 'Samurai', 'Berserker', 'hunter', 'Pirate'].includes(cls)) {
        cycle = ['attack', 'speed', 'attack', 'maxHp', 'attack'];
    } else if (['Warlock', 'Necromancer', 'Druid', 'Alchemist'].includes(cls)) {
        cycle = ['magic', 'attack', 'maxHp', 'defense', 'magic'];
    } else if (['Healer', 'cleric', 'Bard'].includes(cls)) {
        cycle = ['maxHp', 'defense', 'speed', 'maxHp', 'magic'];
    } else if (['Monk', 'Viking'].includes(cls)) {
        cycle = ['maxHp', 'defense', 'speed', 'maxHp', 'attack'];
    } else if (['Miner', 'Fisherman', 'Blacksmith', 'Engineer'].includes(cls)) {
        cycle = ['attack', 'maxHp', 'defense', 'speed', 'attack'];
    } else {
        cycle = ['attack', 'maxHp', 'defense', 'speed', 'attack'];
    }

    for (let i = 0; i < points; i++) {
        const stat = cycle[i % cycle.length];
        stats[stat] = (stats[stat] || 0) + 1;
        if (stat === 'maxHp') {
            stats.hp = (stats.hp || 0) + 1;
        }
        if (stat === 'maxMp') {
            stats.mp = (stats.mp || 0) + 1;
        }
    }

    return {
        ...h,
        statPoints: 0,
        stats
    };
};
