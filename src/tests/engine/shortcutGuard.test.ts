import { describe, it, expect } from 'vitest';
import {
    isDestinationUnlocked,
    getLockedDestinationsMap,
    resolveKeyboardShortcut,
    type ModalAccessState,
} from '../../engine/shortcutGuard';
import type { Building } from '../../engine/types';

function makeBuilding(id: string, level: number): Building {
    return {
        id,
        name: id,
        description: '',
        level,
        cost: 0,
        effect: { type: 'gold', value: 0 },
    } as Building;
}

const earlyState: ModalAccessState = {
    bossLevel: 1,
    highestFloor: 1,
    voidAscensions: 0,
    buildings: [],
    outerSpaceUnlocked: false,
    riftsUnlocked: false,
    industryUnlocked: false,
};

describe('shortcutGuard (AAA Pattern)', () => {
    describe('isDestinationUnlocked - Happy Path', () => {
        it('should always unlock core starter destinations', () => {
            // Arrange
            const alwaysOpen = [
                'tower',
                'tavern',
                'inventory',
                'shop',
                'journey',
                'bestiary',
                'help',
                'achievements',
                'aria',
            ];

            // Act & Assert
            for (const dest of alwaysOpen) {
                expect(isDestinationUnlocked(dest, earlyState)).toEqual({ unlocked: true });
            }
        });

        it('should unlock arena only at Tower floor 15 or Boss level 15', () => {
            // Arrange
            const floor15State: ModalAccessState = { ...earlyState, highestFloor: 15, bossLevel: 1 };
            const boss15State: ModalAccessState = { ...earlyState, highestFloor: 1, bossLevel: 15 };

            // Act & Assert
            expect(isDestinationUnlocked('arena', earlyState).unlocked).toBe(false);
            expect(isDestinationUnlocked('arena', earlyState).reason).toContain('Andar 15');
            expect(isDestinationUnlocked('arena', floor15State)).toEqual({ unlocked: true });
            expect(isDestinationUnlocked('arena', boss15State)).toEqual({ unlocked: true });
        });

        it('should lock market until market_hall building is built in Town', () => {
            // Arrange
            const withMarketState: ModalAccessState = {
                ...earlyState,
                buildings: [makeBuilding('market_hall', 1)],
            };

            // Act & Assert
            expect(isDestinationUnlocked('market', earlyState).unlocked).toBe(false);
            expect(isDestinationUnlocked('market', earlyState).reason).toContain('Mercado Central');
            expect(isDestinationUnlocked('market', withMarketState)).toEqual({ unlocked: true });
        });

        it('should unlock progression-gated destinations when requirements are met', () => {
            // Arrange
            const lateState: ModalAccessState = {
                bossLevel: 150,
                highestFloor: 220,
                voidAscensions: 3,
                buildings: [
                    makeBuilding('guild_hall', 1),
                    makeBuilding('backrooms_manager', 1),
                    makeBuilding('breeding_center', 1),
                    makeBuilding('rune_sanctuary', 1),
                    makeBuilding('industry', 1),
                    makeBuilding('market_hall', 1),
                ],
                outerSpaceUnlocked: true,
                riftsUnlocked: true,
                industryUnlocked: true,
            };
            const destinations = [
                'town',
                'dungeon',
                'forge',
                'fishing',
                'alchemy',
                'garden',
                'guild',
                'guild_war',
                'backrooms',
                'pet_space',
                'runes',
                'industry',
                'industry_scp',
                'galaxy',
                'star_forge',
                'rifts',
                'world_boss',
                'boss_rush',
                'elemental_resonance',
                'void_infusion',
                'starlight',
                'relic_chamber',
                'prestige',
            ];

            // Act & Assert
            for (const dest of destinations) {
                expect(isDestinationUnlocked(dest, lateState).unlocked).toBe(true);
            }
        });

        it('should unlock industry via industryUnlocked flag even without building', () => {
            // Arrange
            const state: ModalAccessState = { ...earlyState, industryUnlocked: true };

            // Act
            const result = isDestinationUnlocked('industry', state);

            // Assert
            expect(result.unlocked).toBe(true);
        });
    });

    describe('isDestinationUnlocked - Edge Cases & Locked State', () => {
        it('should lock all gated destinations at initial game state', () => {
            // Arrange
            const gated = [
                'guild',
                'guild_war',
                'backrooms',
                'runes',
                'town',
                'dungeon',
                'forge',
                'fishing',
                'alchemy',
                'garden',
                'rifts',
                'world_boss',
                'boss_rush',
                'elemental_resonance',
                'void_infusion',
                'starlight',
                'relic_chamber',
                'galaxy',
                'star_forge',
                'prestige',
                'pet_space',
                'industry',
                'industry_scp',
            ];

            // Act & Assert
            for (const dest of gated) {
                const res = isDestinationUnlocked(dest, earlyState);
                expect(res.unlocked).toBe(false);
                expect(res.reason).toBeTruthy();
            }
        });

        it('should handle missing/undefined buildings safely without throwing', () => {
            // Arrange
            const state: ModalAccessState = {
                bossLevel: 1,
                highestFloor: 1,
                voidAscensions: 0,
                buildings: undefined,
                outerSpaceUnlocked: false,
            };

            // Act
            const result = isDestinationUnlocked('guild', state);

            // Assert
            expect(result.unlocked).toBe(false);
            expect(result.reason).toContain('Sede da Guilda');
        });

        it('should reject empty or unknown destinations safely', () => {
            // Arrange & Act
            const emptyRes = isDestinationUnlocked('', earlyState);
            const spaceRes = isDestinationUnlocked('   ', earlyState);
            const unknownRes = isDestinationUnlocked('secret_debug_room', earlyState);

            // Assert
            expect(emptyRes).toEqual({ unlocked: false, reason: 'Destino desconhecido.' });
            expect(spaceRes).toEqual({ unlocked: false, reason: 'Destino desconhecido.' });
            expect(unknownRes).toEqual({ unlocked: false, reason: 'Destino desconhecido.' });
        });
    });

    describe('getLockedDestinationsMap', () => {
        it('should include only locked destinations with their reasons', () => {
            // Arrange
            const state: ModalAccessState = {
                ...earlyState,
                bossLevel: 10,
                buildings: [makeBuilding('guild_hall', 1)],
            };

            // Act
            const map = getLockedDestinationsMap(['tower', 'town', 'guild', 'backrooms'], state);

            // Assert
            expect(map).toEqual({
                backrooms: 'Requer Posto Avançado M.E.G. na Vila.',
            });
        });
    });

    describe('resolveKeyboardShortcut', () => {
        it('should ignore shortcuts when Ctrl, Meta, or Alt modifiers are pressed', () => {
            // Arrange & Act & Assert
            expect(resolveKeyboardShortcut('r', { ctrlKey: true })).toBeNull();
            expect(resolveKeyboardShortcut('g', { altKey: true })).toBeNull();
            expect(resolveKeyboardShortcut('s', { metaKey: true })).toBeNull();
        });

        it('should resolve escape, aria, and case-insensitive toggle shortcuts', () => {
            // Arrange & Act & Assert
            expect(resolveKeyboardShortcut('Escape')).toEqual({ action: 'escape' });
            expect(resolveKeyboardShortcut('Esc')).toEqual({ action: 'escape' });
            expect(resolveKeyboardShortcut('J')).toEqual({ action: 'aria' });
            expect(resolveKeyboardShortcut('G')).toEqual({ action: 'toggle', destination: 'guild' });
            expect(resolveKeyboardShortcut('b')).toEqual({ action: 'toggle', destination: 'backrooms' });
            expect(resolveKeyboardShortcut('W')).toEqual({ action: 'toggle', destination: 'guild_war' });
            expect(resolveKeyboardShortcut('x')).toBeNull();
            expect(resolveKeyboardShortcut('')).toBeNull();
        });
    });
});
