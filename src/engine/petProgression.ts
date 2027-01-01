import type { Pet } from './types';

export interface PetLevelUpResult {
    pet: Pet;
    levelsGained: number;
}

export interface CombatPetXpAwardResult {
    updatedPets: Pet[];
    leveledUp: Array<{ id: string; name: string; newLevel: number }>;
}

const createBaseStats = (pet: Pet) =>
    pet.stats
        ? { ...pet.stats }
        : { attack: 0, hp: 0, maxHp: 0, mp: 0, maxMp: 0, defense: 0, magic: 0, speed: 0 };

/**
 * Applies XP to a single pet and handles single/multi level-ups safely.
 */
export function applyPetXp(pet: Pet, xpGain: number): PetLevelUpResult {
    if (!Number.isFinite(xpGain) || xpGain <= 0) {
        return { pet, levelsGained: 0 };
    }

    const amount = Math.floor(xpGain);
    if (amount <= 0) {
        return { pet, levelsGained: 0 };
    }

    let newXp = (Number.isFinite(pet.xp) ? pet.xp : 0) + amount;
    let newLevel = Number.isFinite(pet.level) && pet.level >= 1 ? pet.level : 1;
    let newMaxXp = Number.isFinite(pet.maxXp) && pet.maxXp > 0 ? pet.maxXp : 100;
    const newStats = createBaseStats(pet);
    let levelsGained = 0;

    while (newXp >= newMaxXp) {
        newLevel += 1;
        levelsGained += 1;
        newXp -= newMaxXp;
        newMaxXp = Math.max(1, Math.floor(newMaxXp * 1.5));
        newStats.attack = (newStats.attack || 0) + 1;
        newStats.maxHp = (newStats.maxHp || 0) + 5;
        newStats.hp = (newStats.hp || 0) + 5;
        newStats.defense = (newStats.defense || 0) + 1;
    }

    return {
        pet: {
            ...pet,
            level: newLevel,
            xp: newXp,
            maxXp: newMaxXp,
            stats: newStats,
        },
        levelsGained,
    };
}

/**
 * Awards combat XP to all pets assigned to combat (or unassigned).
 */
export function awardCombatPetsXp(pets: Pet[], xpGain: number): CombatPetXpAwardResult {
    if (!Array.isArray(pets) || pets.length === 0 || !Number.isFinite(xpGain) || Math.floor(xpGain) <= 0) {
        return { updatedPets: Array.isArray(pets) ? pets : [], leveledUp: [] };
    }

    const leveledUp: Array<{ id: string; name: string; newLevel: number }> = [];
    let changed = false;

    const updatedPets = pets.map(p => {
        if (p.assignment && p.assignment !== 'combat') {
            return p;
        }
        const { pet: nextPet, levelsGained } = applyPetXp(p, xpGain);
        changed = true;
        if (levelsGained > 0) {
            leveledUp.push({ id: nextPet.id, name: nextPet.name, newLevel: nextPet.level });
        }
        return nextPet;
    });

    return {
        updatedPets: changed ? updatedPets : pets,
        leveledUp,
    };
}

/** Volta o pet ao nível 1 sem mexer na espécie, raridade ou genética: desfaz só o que `applyPetXp` somou. */
export function resetPetLevel(pet: Pet): Pet {
    const levels = Number.isFinite(pet.level) ? Math.max(0, Math.floor(pet.level) - 1) : 0;
    const next: Pet = { ...pet, level: 1, xp: 0, maxXp: 100 * Math.max(1, pet.fusionCount || 1) };
    if (levels === 0 || !pet.stats) return next;
    const maxHp = Math.max(1, (pet.stats.maxHp || 0) - 5 * levels);
    next.stats = {
        ...pet.stats,
        attack: Math.max(1, (pet.stats.attack || 0) - levels),
        defense: Math.max(0, (pet.stats.defense || 0) - levels),
        maxHp,
        hp: maxHp
    };
    return next;
}
