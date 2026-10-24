import { describe, it, expect } from 'vitest';
import {
    equipCursedRelic,
    unequipCursedRelic,
    purifyCursedRelic,
    calculateCursedCombatStats,
    canHealFromSkills,
    calculateSelfDamageOnAttack,
    CURSED_RELICS_CATALOG,
    type CursedRelic
} from '../../engine/cursedRelics';
import type { Stats } from '../../engine/types';

describe('Cursed Relics Engine (Extreme Risk vs. High Reward)', () => {
    const baseStats: Stats = {
        attack: 100,
        defense: 50,
        hp: 1000,
        maxHp: 1000,
        mp: 100,
        maxMp: 100,
        speed: 20
    };

    describe('equipCursedRelic & unequipCursedRelic', () => {
        it('should equip cursed relic and enforce slot limits (Happy Path)', () => {
            // Arrange
            let equipped: CursedRelic[] = [];
            const r1 = CURSED_RELICS_CATALOG.chalice_of_eternal_hunger;
            const r2 = CURSED_RELICS_CATALOG.mantle_of_the_berserker;

            // Act: Equip up to maxSlots = 2
            equipped = equipCursedRelic(equipped, r1, 2);
            equipped = equipCursedRelic(equipped, r2, 2);

            // Assert
            expect(equipped).toHaveLength(2);
            expect(equipped[0].id).toBe('chalice_of_eternal_hunger');
            expect(equipped[1].id).toBe('mantle_of_the_berserker');
        });

        it('should throw error when exceeding maximum slots (Exception Handling)', () => {
            // Arrange
            const equipped: CursedRelic[] = [
                CURSED_RELICS_CATALOG.chalice_of_eternal_hunger,
                CURSED_RELICS_CATALOG.mantle_of_the_berserker
            ];
            const r3 = CURSED_RELICS_CATALOG.hourglass_of_the_martyr;

            // Act & Assert (Exceeds maxSlots = 2)
            expect(() => equipCursedRelic(equipped, r3, 2)).toThrow('Cannot equip more than 2');
        });

        it('should throw error when equipping duplicate relic (Exception Handling)', () => {
            // Arrange
            const equipped: CursedRelic[] = [CURSED_RELICS_CATALOG.chalice_of_eternal_hunger];

            // Act & Assert
            expect(() => equipCursedRelic(equipped, CURSED_RELICS_CATALOG.chalice_of_eternal_hunger, 2)).toThrow(
                'already equipped'
            );
        });

        it('should unequip relic by id (Happy Path)', () => {
            // Arrange
            const equipped: CursedRelic[] = [CURSED_RELICS_CATALOG.chalice_of_eternal_hunger];

            // Act
            const updated = unequipCursedRelic(equipped, 'chalice_of_eternal_hunger');

            // Assert
            expect(updated).toHaveLength(0);
        });
    });

    describe('purifyCursedRelic', () => {
        it('should halve the curse penalty while preserving divine boon (Happy Path)', () => {
            // Arrange
            const relic = CURSED_RELICS_CATALOG.hourglass_of_the_martyr; // penaltyValue 0.50

            // Act (Purify with 10 void tears, cost is 5)
            const { purifiedRelic, remainingVoidTears } = purifyCursedRelic(relic, 10, 5);

            // Assert
            expect(purifiedRelic.purified).toBe(true);
            expect(purifiedRelic.curse.penaltyValue).toBe(0.25); // 0.50 * 0.5 = 0.25
            expect(purifiedRelic.boon.cooldownReduction).toBe(0.60); // Boon preserved
            expect(remainingVoidTears).toBe(5);
        });

        it('should throw error if already purified or tears are insufficient (Exception Handling)', () => {
            // Arrange
            const relic = { ...CURSED_RELICS_CATALOG.hourglass_of_the_martyr, purified: true };

            // Act & Assert
            expect(() => purifyCursedRelic(relic, 10, 5)).toThrow('already purified');
            expect(() => purifyCursedRelic(CURSED_RELICS_CATALOG.chalice_of_eternal_hunger, 2, 5)).toThrow(
                'Insufficient Void Tears'
            );
        });
    });

    describe('Combat Rules: calculateCursedCombatStats, canHealFromSkills, calculateSelfDamageOnAttack', () => {
        it('should apply attack boon and maxHp penalty to combat stats (Happy Path)', () => {
            // Arrange (Chalice: 3x attack; Hourglass: -50% maxHp)
            const equipped: CursedRelic[] = [
                CURSED_RELICS_CATALOG.chalice_of_eternal_hunger,
                CURSED_RELICS_CATALOG.hourglass_of_the_martyr
            ];

            // Act
            const modified = calculateCursedCombatStats(baseStats, equipped);

            // Assert
            expect(modified.attack).toBe(300); // 100 * 3
            expect(modified.maxHp).toBe(500); // 1000 * 0.5
            expect(modified.hp).toBe(500);
        });

        it('should deny skill healing when Chalice of Eternal Hunger is equipped (Rule Restriction)', () => {
            // Arrange & Act
            const cannotHeal = canHealFromSkills([CURSED_RELICS_CATALOG.chalice_of_eternal_hunger]);
            const canHeal = canHealFromSkills([CURSED_RELICS_CATALOG.hourglass_of_the_martyr]);

            // Assert
            expect(cannotHeal).toBe(false);
            expect(canHeal).toBe(true);
        });

        it('should compute self-damage drain percentage per hit for Mantle of Berserker (Rule Restriction)', () => {
            // Arrange (Mantle drains 3% of current HP per hit)
            const equipped = [CURSED_RELICS_CATALOG.mantle_of_the_berserker];

            // Act
            const drainAt1000Hp = calculateSelfDamageOnAttack(equipped, 1000);
            const drainAtZeroHp = calculateSelfDamageOnAttack(equipped, 0);

            // Assert
            expect(drainAt1000Hp).toBe(30); // 3% of 1000 = 30
            expect(drainAtZeroHp).toBe(0);
        });
    });
});
