import { describe, it, expect } from 'vitest';
import {
    cookDish,
    applyDishBuff,
    tickCookingBuffs,
    calculateCookingModifiers,
    COOKING_RECIPES,
    type ActiveDishBuff
} from '../../engine/tavernCooking';

describe('Tavern Cooking Engine (Fishing + Garden + Feasts)', () => {
    describe('cookDish', () => {
        it('should successfully cook a recipe and deduct ingredients and gold (Happy Path)', () => {
            // Arrange
            const fishInv = { firefish: 5, salmon: 10 };
            const herbInv = { fireweed: 10, star_leaf: 5 };
            const gold = 2000;

            // Act (caldo_vulcanico: 2 firefish, 3 fireweed, 500 gold)
            const result = cookDish('caldo_vulcanico', fishInv, herbInv, gold);

            // Assert
            expect(result.recipe.id).toBe('caldo_vulcanico');
            expect(result.newFishInventory.firefish).toBe(3); // 5 - 2
            expect(result.newHerbInventory.fireweed).toBe(7); // 10 - 3
            expect(result.remainingGold).toBe(1500); // 2000 - 500
        });

        it('should throw an error for non-existent recipe (Exception Handling)', () => {
            // Arrange & Act & Assert
            expect(() => cookDish('invalid_dish', {}, {}, 1000)).toThrow('does not exist');
        });

        it('should throw an error if gold or ingredients are insufficient (Exception Handling)', () => {
            // Arrange
            const fishInv = { firefish: 1 }; // Requires 2
            const herbInv = { fireweed: 5 };
            const gold = 100; // Requires 500

            // Act & Assert
            expect(() => cookDish('caldo_vulcanico', fishInv, herbInv, gold)).toThrow('Insufficient gold');
            expect(() => cookDish('caldo_vulcanico', fishInv, herbInv, 1000)).toThrow('Insufficient fish');
            expect(() => cookDish('caldo_vulcanico', { firefish: 5 }, { fireweed: 1 }, 1000)).toThrow('Insufficient herbs');
        });
    });

    describe('applyDishBuff & tickCookingBuffs', () => {
        it('should add a new active buff and refresh existing buff expiration time (Happy Path)', () => {
            // Arrange
            const now = 1000000;
            const recipe = COOKING_RECIPES.caldo_vulcanico; // 7200s duration
            let buffs: ActiveDishBuff[] = [];

            // Act 1: Apply initial buff
            buffs = applyDishBuff(buffs, recipe, now);

            // Assert 1
            expect(buffs).toHaveLength(1);
            expect(buffs[0].recipeId).toBe('caldo_vulcanico');
            expect(buffs[0].expiresAt).toBe(now + 7200 * 1000);

            // Act 2: Refresh same buff at later time
            const later = now + 10000;
            buffs = applyDishBuff(buffs, recipe, later);

            // Assert 2: Still 1 buff, expiration refreshed
            expect(buffs).toHaveLength(1);
            expect(buffs[0].expiresAt).toBe(later + 7200 * 1000);
        });

        it('should remove expired buffs on tick (Edge Case)', () => {
            // Arrange
            const now = 5000000;
            const activeBuff: ActiveDishBuff = {
                id: 'b1',
                recipeId: 'r1',
                name: 'Old Buff',
                icon: '🍲',
                expiresAt: now - 1000, // Expired 1 second ago
                effects: { attackSpeedBonus: 0.2 }
            };
            const validBuff: ActiveDishBuff = {
                id: 'b2',
                recipeId: 'r2',
                name: 'Fresh Buff',
                icon: '🍱',
                expiresAt: now + 50000, // Still valid
                effects: { critDamageBonus: 0.3 }
            };

            // Act
            const updated = tickCookingBuffs([activeBuff, validBuff], now);

            // Assert
            expect(updated).toHaveLength(1);
            expect(updated[0].id).toBe('b2');
        });
    });

    describe('calculateCookingModifiers', () => {
        it('should aggregate cumulative bonuses across active feasts (Happy Path)', () => {
            // Arrange
            const buffs: ActiveDishBuff[] = [
                {
                    id: 'b1',
                    recipeId: 'caldo_vulcanico',
                    name: 'Caldo',
                    icon: '🍲',
                    expiresAt: Date.now() + 10000,
                    effects: { attackSpeedBonus: 0.25, immunityFreeze: true }
                },
                {
                    id: 'b2',
                    recipeId: 'banquete_abissal',
                    name: 'Banquete',
                    icon: '🍱',
                    expiresAt: Date.now() + 10000,
                    effects: { critDamageBonus: 0.35, goldDropMultiplier: 0.15 }
                }
            ];

            // Act
            const mods = calculateCookingModifiers(buffs);

            // Assert
            expect(mods.attackSpeedBonus).toBe(0.25);
            expect(mods.critDamageBonus).toBe(0.35);
            expect(mods.goldDropBonus).toBe(0.15);
            expect(mods.freezeImmune).toBe(true);
        });
    });
});
