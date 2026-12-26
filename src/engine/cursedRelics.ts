/**
 * Cursed Relics Engine (Extreme Risk vs. High Reward)
 * Forbidden artifacts altering fundamental combat rules, with curse purification mechanics.
 */

import type { Stats } from './types';

export type CurseRestriction = 
    | 'no_skill_healing'    // Skills cannot heal; only lifesteal works
    | 'self_damage_on_hit'  // Each basic attack drains % of current HP
    | 'reduced_max_hp'      // Maximum HP reduced by %
    | 'volatile_mana';      // MP costs doubled

export interface CursedRelic {
    id: string;
    name: string;
    description: string;
    icon: string;
    boon: {
        attackMultiplier?: number;       // e.g. 3.0 for +200% attack
        critDamageMultiplier?: number;   // e.g. 2.5 for +150% crit damage
        cooldownReduction?: number;      // e.g. 0.50 for -50% cooldowns
        attackSpeedMultiplier?: number;
    };
    curse: {
        restriction: CurseRestriction;
        penaltyValue: number; // e.g. 0.03 for 3% HP drain, or 0.50 for -50% HP
        description: string;
    };
    purified: boolean;
}

export const CURSED_RELICS_CATALOG: Record<string, CursedRelic> = {
    chalice_of_eternal_hunger: {
        id: 'chalice_of_eternal_hunger',
        name: 'Cálice da Fome Eterna',
        description: '+200% de Dano de Ataque, mas cura por habilidades é anulada (apenas Roubo de Vida funciona).',
        icon: '🩸',
        boon: { attackMultiplier: 3.0 },
        curse: {
            restriction: 'no_skill_healing',
            penaltyValue: 1.0,
            description: 'Cura por magias de Paladino/Clérigo é reduzida a 0.'
        },
        purified: false
    },
    mantle_of_the_berserker: {
        id: 'mantle_of_the_berserker',
        name: 'Manto do Berserker Carmesim',
        description: '+150% de Dano Crítico e +50% Velocidade de Ataque, mas cada golpe drena 3% do HP atual.',
        icon: '🦹',
        boon: { critDamageMultiplier: 2.5, attackSpeedMultiplier: 1.5 },
        curse: {
            restriction: 'self_damage_on_hit',
            penaltyValue: 0.03,
            description: 'Drena 3% da vida atual a cada ataque efetuado.'
        },
        purified: false
    },
    hourglass_of_the_martyr: {
        id: 'hourglass_of_the_martyr',
        name: 'Ampulheta do Mártir Cósmico',
        description: '-60% de Cooldowns de Habilidade, mas a Vida Máxima da equipe é reduzida pela metade.',
        icon: '⏳',
        boon: { cooldownReduction: 0.60 },
        curse: {
            restriction: 'reduced_max_hp',
            penaltyValue: 0.50,
            description: 'Reduz a Vida Máxima da equipe em 50%.'
        },
        purified: false
    }
};

/**
 * Equips a cursed relic into active relic slots with capacity check.
 */
export const equipCursedRelic = (
    equippedRelics: CursedRelic[],
    relic: CursedRelic,
    maxSlots: number = 2
): CursedRelic[] => {
    if (equippedRelics.some(r => r.id === relic.id)) {
        throw new Error(`Cursed relic ${relic.name} is already equipped.`);
    }
    if (equippedRelics.length >= maxSlots) {
        throw new Error(`Cannot equip more than ${maxSlots} cursed relics simultaneously.`);
    }

    return [...equippedRelics, relic];
};

/**
 * Unequips a cursed relic by its identifier.
 */
export const unequipCursedRelic = (
    equippedRelics: CursedRelic[],
    relicId: string
): CursedRelic[] => {
    return equippedRelics.filter(r => r.id !== relicId);
};

/**
 * Purifies a cursed relic using Void Tears, cutting its penalty in half while preserving the divine boon.
 */
export const purifyCursedRelic = (
    relic: CursedRelic,
    voidTearsAvailable: number,
    cost: number = 5
): { purifiedRelic: CursedRelic; remainingVoidTears: number } => {
    if (relic.purified) {
        throw new Error('Relic is already purified.');
    }
    if (voidTearsAvailable < cost) {
        throw new Error(`Insufficient Void Tears: requires ${cost}, has ${voidTearsAvailable}.`);
    }

    const purifiedPenalty = +(relic.curse.penaltyValue * 0.5).toFixed(4);

    return {
        purifiedRelic: {
            ...relic,
            purified: true,
            curse: {
                ...relic.curse,
                penaltyValue: purifiedPenalty,
                description: `${relic.curse.description} (Purificado: Penalidade reduzida em 50%)`
            }
        },
        remainingVoidTears: voidTearsAvailable - cost
    };
};

/**
 * Calculates modified combat stats factoring in active boons and max HP penalties.
 */
export const calculateCursedCombatStats = (
    baseStats: Stats,
    equippedRelics: CursedRelic[]
): Stats => {
    let attackMultiplier = 1.0;
    let maxHpMultiplier = 1.0;

    for (const relic of equippedRelics) {
        if (relic.boon.attackMultiplier) {
            attackMultiplier *= relic.boon.attackMultiplier;
        }
        if (relic.curse.restriction === 'reduced_max_hp') {
            maxHpMultiplier *= (1 - relic.curse.penaltyValue);
        }
    }

    const modifiedHp = Math.max(1, Math.floor(baseStats.maxHp * maxHpMultiplier));

    return {
        ...baseStats,
        attack: Math.floor(baseStats.attack * attackMultiplier),
        maxHp: modifiedHp,
        hp: Math.min(baseStats.hp, modifiedHp)
    };
};

/**
 * Checks whether skill healing is permitted under current cursed restrictions.
 */
export const canHealFromSkills = (equippedRelics: CursedRelic[]): boolean => {
    return !equippedRelics.some(r => r.curse.restriction === 'no_skill_healing');
};

/**
 * Calculates self-inflicted damage per basic attack based on active curses.
 */
export const calculateSelfDamageOnAttack = (
    equippedRelics: CursedRelic[],
    currentHp: number
): number => {
    let totalDrainPct = 0;

    for (const relic of equippedRelics) {
        if (relic.curse.restriction === 'self_damage_on_hit') {
            totalDrainPct += relic.curse.penaltyValue;
        }
    }

    if (totalDrainPct <= 0 || currentHp <= 0) return 0;
    return Math.max(1, Math.floor(currentHp * totalDrainPct));
};

/** Custo de desbloqueio (Almas) e de purificação (Matéria do Vazio) na Câmara de Relíquias. */
export const CURSED_RELIC_UNLOCK_SOULS = 2500;
export const CURSED_RELIC_PURIFY_VOID_MATTER = 25;

export interface CursedCombatProfile {
    attackMult: number;
    critDamageBonus: number;
    attackSpeedBonus: number;
    /** Somado à taxa de recarga: -60% de cooldown equivale a recarregar 2.5x mais rápido (+1.5). */
    cooldownRateBonus: number;
    maxHpMult: number;
    skillHealMult: number;
    /** Regeneração natural restante. O pacto a suspende; purificar devolve metade. */
    naturalRegenMult: number;
}

/**
 * Consolida as relíquias equipadas para um herói.
 *
 * Heróis são imortais, então a maldição só custa algo se perder HP doer: as bênçãos
 * escalam com a vitalidade (HP atual / máximo) e a regeneração natural é suspensa.
 */
export const resolveCursedCombatProfile = (
    equippedRelics: CursedRelic[],
    vitality: number = 1
): CursedCombatProfile => {
    const v = Math.max(0, Math.min(1, vitality));
    const profile: CursedCombatProfile = {
        attackMult: 1,
        critDamageBonus: 0,
        attackSpeedBonus: 0,
        cooldownRateBonus: 0,
        maxHpMult: 1,
        skillHealMult: 1,
        naturalRegenMult: 1
    };

    for (const { boon, curse, purified } of equippedRelics) {
        if (boon.attackMultiplier) profile.attackMult *= 1 + (boon.attackMultiplier - 1) * v;
        if (boon.critDamageMultiplier) profile.critDamageBonus += (boon.critDamageMultiplier - 1) * v;
        if (boon.attackSpeedMultiplier) profile.attackSpeedBonus += (boon.attackSpeedMultiplier - 1) * v;
        if (boon.cooldownReduction) profile.cooldownRateBonus += (1 / (1 - boon.cooldownReduction) - 1) * v;
        if (curse.restriction === 'reduced_max_hp') profile.maxHpMult *= 1 - curse.penaltyValue;
        if (curse.restriction === 'no_skill_healing') profile.skillHealMult *= 1 - curse.penaltyValue;
        profile.naturalRegenMult = Math.min(profile.naturalRegenMult, purified ? 0.5 : 0);
    }

    return profile;
};
