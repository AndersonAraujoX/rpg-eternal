import { describe, expect, it } from 'vitest';
import { getUnlocksState, type GameStateForUnlocks } from '../../engine/features';
import { detectNewlyUnlockedFeatures } from '../../engine/unlockNotifications';

const baseState: GameStateForUnlocks = {
    bossLevel: 1,
    highestFloor: 1,
    voidAscensions: 0,
    buildings: [],
    outerSpaceUnlocked: false,
    riftsUnlocked: false,
    industryUnlocked: false,
};

describe('rebalanced late-game unlocks & notifications (AAA)', () => {
    describe('rebalanced unlock gates', () => {
        it('unlocks relic_chamber at Tower floor 50 instead of 220', () => {
            // Arrange
            const floor49 = getUnlocksState({ ...baseState, highestFloor: 49 });
            const floor50 = getUnlocksState({ ...baseState, highestFloor: 50 });

            // Assert
            expect(floor49.relic_chamber).toBe(false);
            expect(floor50.relic_chamber).toBe(true);
        });

        it('unlocks breeding_center at Tower floor 30 or 1 Ascension', () => {
            // Arrange
            const floor29 = getUnlocksState({ ...baseState, highestFloor: 29, voidAscensions: 0 });
            const floor30 = getUnlocksState({ ...baseState, highestFloor: 30, voidAscensions: 0 });
            const asc1 = getUnlocksState({ ...baseState, highestFloor: 1, voidAscensions: 1 });

            // Assert
            expect(floor29.breeding_center).toBe(false);
            expect(floor30.breeding_center).toBe(true);
            expect(asc1.breeding_center).toBe(true);
        });

        it('unlocks void_infusion at 1 Ascension or Tower floor 120', () => {
            // Arrange
            const locked = getUnlocksState({ ...baseState, highestFloor: 119, voidAscensions: 0 });
            const byAscension = getUnlocksState({ ...baseState, highestFloor: 1, voidAscensions: 1 });
            const byFloor = getUnlocksState({ ...baseState, highestFloor: 120, voidAscensions: 0 });

            // Assert
            expect(locked.void_infusion).toBe(false);
            expect(byAscension.void_infusion).toBe(true);
            expect(byFloor.void_infusion).toBe(true);
        });
    });

    describe('detectNewlyUnlockedFeatures', () => {
        it('returns newly unlocked features transitioning from false to true with Portuguese era labels', () => {
            // Arrange
            const prev = { relic_chamber: false, void_infusion: false, breeding_center: true };
            const next = { relic_chamber: true, void_infusion: true, breeding_center: true };

            // Act
            const notices = detectNewlyUnlockedFeatures(prev, next);

            // Assert
            expect(notices.map(n => n.id)).toEqual(['void_infusion', 'relic_chamber']);
            expect(notices.find(n => n.id === 'relic_chamber')?.eraLabel).toBe('Vila');
            expect(notices.find(n => n.id === 'void_infusion')?.eraLabel).toBe('Indústria');
        });

        it('returns empty list on initial load (prevUnlocks null) or when inputs are empty', () => {
            // Arrange & Act & Assert
            expect(detectNewlyUnlockedFeatures(null, { relic_chamber: true })).toEqual([]);
            expect(detectNewlyUnlockedFeatures(undefined, { relic_chamber: true })).toEqual([]);
            expect(detectNewlyUnlockedFeatures({ relic_chamber: false }, null)).toEqual([]);
            expect(detectNewlyUnlockedFeatures({ relic_chamber: true }, { relic_chamber: true })).toEqual([]);
        });
    });
});
