import { describe, it, expect } from 'vitest';
import {
    LAPLACE_DISCOVERY_BEATS,
    LAPLACE_DISCOVERY_STORAGE_KEY,
    hasSeenLaplaceDiscovery,
    markLaplaceDiscoverySeen,
    shouldAutoShowLaplaceDiscovery,
} from '../../engine/laplaceDiscovery';

const createMockStorage = (initial: Record<string, string> = {}) => {
    const map = new Map<string, string>(Object.entries(initial));
    return {
        getItem: (key: string) => map.get(key) ?? null,
        setItem: (key: string, value: string) => {
            map.set(key, value);
        },
    };
};

describe('laplaceDiscovery (AAA)', () => {
    it('defines 5 ordered atmospheric beats with valid moods and non-empty text', () => {
        // Arrange
        const expectedPhases = ['static', 'flashlight', 'silhouette', 'reveal', 'recruit'];
        const validMoods = new Set(['neutral', 'happy', 'serious', 'surprised']);

        // Act
        const phases = LAPLACE_DISCOVERY_BEATS.map((b) => b.phase);

        // Assert
        expect(phases).toEqual(expectedPhases);
        for (const beat of LAPLACE_DISCOVERY_BEATS) {
            expect(beat.text.trim().length).toBeGreaterThan(10);
            expect(beat.speaker.trim().length).toBeGreaterThan(0);
            expect(validMoods.has(beat.mood)).toBe(true);
        }
    });

    it('auto-shows discovery only at floor 20+ when not yet marked as seen', () => {
        // Arrange
        const storage = createMockStorage();

        // Act & Assert - before floor 20
        expect(shouldAutoShowLaplaceDiscovery(19, storage)).toBe(false);
        expect(hasSeenLaplaceDiscovery(storage)).toBe(false);

        // Act & Assert - at floor 20 unseen
        expect(shouldAutoShowLaplaceDiscovery(20, storage)).toBe(true);

        // Act - mark seen
        markLaplaceDiscoverySeen(storage);

        // Assert - no longer auto-shows
        expect(storage.getItem(LAPLACE_DISCOVERY_STORAGE_KEY)).toBe('1');
        expect(hasSeenLaplaceDiscovery(storage)).toBe(true);
        expect(shouldAutoShowLaplaceDiscovery(20, storage)).toBe(false);
    });

    it('handles null and throwing storage safely without throwing', () => {
        // Arrange
        const throwingStorage = {
            getItem: () => {
                throw new Error('blocked');
            },
            setItem: () => {
                throw new Error('quota exceeded');
            },
        };

        // Act & Assert
        expect(hasSeenLaplaceDiscovery(null)).toBe(false);
        expect(hasSeenLaplaceDiscovery(throwingStorage)).toBe(false);
        expect(() => markLaplaceDiscoverySeen(null)).not.toThrow();
        expect(() => markLaplaceDiscoverySeen(throwingStorage)).not.toThrow();
        expect(shouldAutoShowLaplaceDiscovery(20, throwingStorage)).toBe(true);
    });
});
