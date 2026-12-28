import { describe, it, expect } from 'vitest';
import { applyPetXp, awardCombatPetsXp } from '../../engine/petProgression';
import type { Pet } from '../../engine/types';

function makePet(overrides: Partial<Pet> = {}): Pet {
    return {
        id: 'pet_1',
        name: 'Slime Dourado',
        type: 'pet',
        bonus: '+Ouro',
        emoji: '🦠',
        isDead: false,
        level: 1,
        xp: 0,
        maxXp: 100,
        rarity: 'rare',
        stats: { attack: 2, hp: 10, maxHp: 10, mp: 0, maxMp: 0, defense: 1, magic: 0, speed: 10 },
        ...overrides,
    };
}

describe('petProgression (AAA Pattern)', () => {
    describe('applyPetXp - Happy Path', () => {
        it('should accumulate XP without leveling up when below maxXp', () => {
            // Arrange
            const pet = makePet({ xp: 10, maxXp: 100 });

            // Act
            const { pet: next, levelsGained } = applyPetXp(pet, 40);

            // Assert
            expect(levelsGained).toBe(0);
            expect(next.level).toBe(1);
            expect(next.xp).toBe(50);
            expect(next.maxXp).toBe(100);
            expect(next.stats).toEqual(pet.stats);
        });

        it('should handle single and multiple level-ups scaling maxXp and stats', () => {
            // Arrange (lv1->lv2 costs 100 -> next maxXp 150; lv2->lv3 costs 150 -> next maxXp 225)
            const pet = makePet({ level: 1, xp: 0, maxXp: 100 });

            // Act
            const { pet: next, levelsGained } = applyPetXp(pet, 280);

            // Assert
            expect(levelsGained).toBe(2);
            expect(next.level).toBe(3);
            expect(next.xp).toBe(30); // 280 - 100 - 150
            expect(next.maxXp).toBe(225);
            expect(next.stats.attack).toBe(4); // 2 + 2
            expect(next.stats.maxHp).toBe(20); // 10 + 10
            expect(next.stats.hp).toBe(20); // 10 + 10
            expect(next.stats.defense).toBe(3); // 1 + 2
        });
    });

    describe('awardCombatPetsXp - Happy Path', () => {
        it('should award XP only to combat and unassigned pets and track level-ups', () => {
            // Arrange
            const combatPet = makePet({ id: 'p_combat', name: 'Lobo', assignment: 'combat', xp: 80, maxXp: 100 });
            const defaultPet = makePet({ id: 'p_default', name: 'Olho', assignment: undefined, xp: 0, maxXp: 100 });
            const industryPet = makePet({ id: 'p_ind', name: 'Golem', assignment: 'industry', xp: 0, maxXp: 100 });
            const expPet = makePet({ id: 'p_exp', name: 'Falcão', assignment: 'expedition', xp: 0, maxXp: 100 });

            // Act
            const result = awardCombatPetsXp([combatPet, defaultPet, industryPet, expPet], 50);

            // Assert
            expect(result.updatedPets[0].level).toBe(2);
            expect(result.updatedPets[0].xp).toBe(30);
            expect(result.updatedPets[1].level).toBe(1);
            expect(result.updatedPets[1].xp).toBe(50);
            expect(result.updatedPets[2]).toBe(industryPet);
            expect(result.updatedPets[3]).toBe(expPet);
            expect(result.leveledUp).toEqual([{ id: 'p_combat', name: 'Lobo', newLevel: 2 }]);
        });
    });

    describe('Edge Cases', () => {
        it('should safely ignore zero, negative, or NaN XP and empty pet list', () => {
            // Arrange
            const pet = makePet();

            // Act & Assert
            expect(applyPetXp(pet, 0)).toEqual({ pet, levelsGained: 0 });
            expect(applyPetXp(pet, -50)).toEqual({ pet, levelsGained: 0 });
            expect(applyPetXp(pet, Number.NaN)).toEqual({ pet, levelsGained: 0 });
            expect(awardCombatPetsXp([], 100)).toEqual({ updatedPets: [], leveledUp: [] });
            expect(awardCombatPetsXp([pet], 0).updatedPets).toEqual([pet]);
        });

        it('should handle pet with zero maxXp or missing stats without infinite loop', () => {
            // Arrange
            const brokenPet = makePet({ maxXp: 0, stats: undefined as unknown as Pet['stats'] });

            // Act
            const { pet: next, levelsGained } = applyPetXp(brokenPet, 120);

            // Assert
            expect(levelsGained).toBe(1);
            expect(next.level).toBe(2);
            expect(next.xp).toBe(20);
            expect(next.maxXp).toBe(150);
            expect(next.stats.attack).toBe(1);
            expect(next.stats.maxHp).toBe(5);
        });
    });
});
