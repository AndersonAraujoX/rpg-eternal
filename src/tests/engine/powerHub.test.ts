import { describe, expect, it } from 'vitest';
import { computePowerHubSummary, getPowerHubLockedTabs } from '../../engine/powerHub';
import type { ModalAccessState } from '../../engine/shortcutGuard';

describe('powerHub', () => {
    describe('computePowerHubSummary', () => {
        it('calculates cross-system totals accurately for happy path', () => {
            // Arrange
            const input = {
                resources: { copper: 120, iron: 45, mithril: 10 },
                runes: [{ id: 'r1' }, { id: 'r2' }, { id: 'r3' }],
                elementalEssences: { fire: 12, water: 8, dark: 5 },
                voidMatter: 77,
                equippedRelics: ['relic_a', 'relic_b'],
                equippedCursedRelicIds: ['cursed_1'],
                maxCursedSlots: 2,
            };

            // Act
            const result = computePowerHubSummary(input);

            // Assert
            expect(result).toEqual({
                oresCount: 175,
                runesCount: 3,
                essencesCount: 25,
                voidMatter: 77,
                equippedRelicsCount: 3,
                maxRelicsSlots: 4,
            });
        });

        it('returns safe zeroes for null or undefined input', () => {
            // Arrange & Act
            const resultNull = computePowerHubSummary(null);
            const resultUndefined = computePowerHubSummary(undefined);

            // Assert
            const expected = {
                oresCount: 0,
                runesCount: 0,
                essencesCount: 0,
                voidMatter: 0,
                equippedRelicsCount: 0,
                maxRelicsSlots: 2,
            };
            expect(resultNull).toEqual(expected);
            expect(resultUndefined).toEqual(expected);
        });

        it('clamps negative or invalid numeric values and filters empty relic slots', () => {
            // Arrange
            const input = {
                resources: { copper: -50, iron: Number.NaN, mithril: 3.9 },
                runes: null,
                elementalEssences: { fire: -4, light: 6.7 },
                voidMatter: -10,
                equippedRelics: ['relic_a', '', null, undefined],
                equippedCursedRelicIds: [],
                maxCursedSlots: -1,
            };

            // Act
            const result = computePowerHubSummary(input);

            // Assert
            expect(result).toEqual({
                oresCount: 3,
                runesCount: 0,
                essencesCount: 6,
                voidMatter: 0,
                equippedRelicsCount: 1,
                maxRelicsSlots: 2,
            });
        });
    });

    describe('getPowerHubLockedTabs', () => {
        it('locks progression tabs at early game while keeping class_mastery unlocked', () => {
            // Arrange
            const access: ModalAccessState = {
                bossLevel: 1,
                highestFloor: 1,
                voidAscensions: 0,
                buildings: [],
                outerSpaceUnlocked: false,
            };

            // Act
            const locked = getPowerHubLockedTabs(access);

            // Assert
            expect(locked.class_mastery).toBeUndefined();
            expect(locked.forge).toMatch(/20/);
            expect(locked.runes).toMatch(/Santuário de Runas/i);
            expect(locked.elemental_resonance).toMatch(/150/);
            expect(locked.void_infusion).toMatch(/1 Ascensão.*120/i);
            expect(locked.relic_chamber).toMatch(/50/);
        });

        it('unlocks partial progression tabs when requirements are met', () => {
            // Arrange
            const access: ModalAccessState = {
                bossLevel: 30,
                highestFloor: 25,
                voidAscensions: 0,
                buildings: [{ id: 'rune_sanctuary', level: 1, name: 'Santuário de Runas' } as never],
                outerSpaceUnlocked: false,
            };

            // Act
            const locked = getPowerHubLockedTabs(access);

            // Assert
            expect(locked.forge).toBeUndefined();
            expect(locked.runes).toBeUndefined();
            expect(locked.class_mastery).toBeUndefined();
            expect(locked.elemental_resonance).toBeDefined();
            expect(locked.void_infusion).toBeDefined();
            expect(locked.relic_chamber).toBeDefined();
        });

        it('unlocks all tabs at late game', () => {
            // Arrange
            const access: ModalAccessState = {
                bossLevel: 300,
                highestFloor: 250,
                voidAscensions: 5,
                buildings: [{ id: 'rune_sanctuary', level: 1, name: 'Santuário de Runas' } as never],
                outerSpaceUnlocked: true,
            };

            // Act
            const locked = getPowerHubLockedTabs(access);

            // Assert
            expect(locked).toEqual({});
        });
    });
});
