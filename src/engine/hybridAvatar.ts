/**
 * Hybrid Avatar Engine (Hero + Pet + Relic Symbiosis)
 * Transcendent endgame fusion uniting Hero Classes, Pet Chimeras, and Ancient Relics.
 */

import { getBaseClass } from './classes';
import type { Stats } from './types';

export type AvatarAffinity = 'solar_crusader' | 'void_stalker' | 'aether_archon' | 'abyssal_titan' | 'chronos_wanderer';

export interface FusionComponentHero {
    id: string;
    name: string;
    class: string;
    stats: Stats;
    level: number;
}

export interface FusionComponentPet {
    id: string;
    name: string;
    stats: Stats;
    generation: number;
}

export interface FusionComponentRelic {
    id: string;
    name: string;
    multiplier: number; // e.g. 1.25 for +25% stat scale
    rarity: string;
    bonusAura: string;
}

export interface HybridAvatar {
    id: string;
    name: string;
    title: string;
    affinity: AvatarAffinity;
    heroId: string;
    petId: string;
    relicId: string;
    tier: number;
    combinedStats: Stats;
    uniqueAura: string;
    isAscended: boolean;
}

/**
 * Determines avatar affinity based on hero class and relic attributes.
 */
export const determineAvatarAffinity = (heroClass: string): AvatarAffinity => {
    switch (getBaseClass(heroClass).toLowerCase()) {
        case 'warrior':
        case 'paladin':
            return 'solar_crusader';
        case 'rogue':
        case 'assassin':
            return 'void_stalker';
        case 'mage':
        case 'sorcerer':
        case 'warlock':
            return 'aether_archon';
        default:
            return 'abyssal_titan';
    }
};

/**
 * Fuses a Hero, a Chimera Pet, and an Ancient Relic into a Transcendent Hybrid Avatar.
 */
export const fuseHybridAvatar = (
    hero: FusionComponentHero,
    pet: FusionComponentPet,
    relic: FusionComponentRelic
): HybridAvatar => {
    if (!hero || !hero.id || !hero.stats) {
        throw new Error('Valid Hero is required for avatar fusion.');
    }
    if (!pet || !pet.id || !pet.stats) {
        throw new Error('Valid Pet is required for avatar fusion.');
    }
    if (!relic || !relic.id || !relic.multiplier) {
        throw new Error('Valid Relic is required for avatar fusion.');
    }

    const affinity = determineAvatarAffinity(hero.class);
    const tier = Math.max(1, Math.floor(hero.level / 50) + (pet.generation || 1));
    const relicMult = Math.max(1.0, relic.multiplier);

    // Calculate synergistic stats: Hero (70%) + Pet (50%) amplified by Relic multiplier
    const calc = (hVal: number, pVal: number) => 
        Math.floor((hVal * 1.0 + pVal * 0.5) * relicMult);

    const combinedStats: Stats = {
        attack: calc(hero.stats.attack, pet.stats.attack),
        magic: calc(hero.stats.magic, pet.stats.magic),
        defense: calc(hero.stats.defense, pet.stats.defense),
        hp: calc(hero.stats.hp, pet.stats.hp),
        maxHp: calc(hero.stats.maxHp, pet.stats.maxHp),
        mp: calc(hero.stats.mp, pet.stats.mp),
        maxMp: calc(hero.stats.maxMp, pet.stats.maxMp),
        speed: Math.max(hero.stats.speed, pet.stats.speed)
    };

    const titleMap: Record<AvatarAffinity, string> = {
        solar_crusader: 'Cruzado Solar Primordial',
        void_stalker: 'Predador Espectral do Vazio',
        aether_archon: 'Arcanista do Éter Cósmico',
        abyssal_titan: 'Colosso das Profundezas',
        chronos_wanderer: 'Andarilho Temporal'
    };

    return {
        id: `avatar_${hero.id}_${Date.now()}`,
        name: `${hero.name} & ${pet.name}`,
        title: titleMap[affinity],
        affinity,
        heroId: hero.id,
        petId: pet.id,
        relicId: relic.id,
        tier,
        combinedStats,
        uniqueAura: `${relic.bonusAura} + Ressonância Quimérica Nvl ${tier}`,
        isAscended: true
    };
};

/**
 * Calculates bonus combat multipliers when an Avatar is present in the party.
 */
export const calculateAvatarPartyBonus = (avatar: HybridAvatar): { attackBonus: number; defenseBonus: number; critChanceBonus: number } => {
    if (!avatar.isAscended) {
        return { attackBonus: 0, defenseBonus: 0, critChanceBonus: 0 };
    }

    const scaling = avatar.tier * 0.05; // +5% per tier
    return {
        attackBonus: +(0.15 + scaling).toFixed(3),
        defenseBonus: +(0.10 + scaling).toFixed(3),
        critChanceBonus: +(0.05 + scaling * 0.5).toFixed(3)
    };
};
