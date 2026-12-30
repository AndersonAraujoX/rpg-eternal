import { describe, it, expect } from 'vitest';
import { FEATURES_LIST } from '../../engine/features';
import type { GameStateForUnlocks } from '../../engine/features';

describe('Developer Unlock Galaxy and Unified Rift Portal Integration', () => {
    it('removes duplicate roguelike_mode and unlocks unified rifts via floor, riftsUnlocked, or outerSpaceUnlocked', () => {
        // Arrange
        const duplicateRoguelike = FEATURES_LIST.find(f => f.id === 'roguelike_mode');
        const riftsFeature = FEATURES_LIST.find(f => f.id === 'rifts');
        const baseLocked: GameStateForUnlocks = {
            bossLevel: 10,
            highestFloor: 50,
            voidAscensions: 0,
            buildings: [],
            outerSpaceUnlocked: false,
            riftsUnlocked: false,
        };

        // Act & Assert
        expect(duplicateRoguelike).toBeUndefined();
        expect(riftsFeature).toBeDefined();
        if (!riftsFeature) return;

        expect(riftsFeature.checkUnlocked(baseLocked)).toBe(false);
        expect(riftsFeature.getProgress(baseLocked).percentage).toBeLessThan(100);

        const byFloor: GameStateForUnlocks = { ...baseLocked, highestFloor: 120 };
        expect(riftsFeature.checkUnlocked(byFloor)).toBe(true);
        expect(riftsFeature.getProgress(byFloor).percentage).toBe(100);

        const byMeg: GameStateForUnlocks = { ...baseLocked, riftsUnlocked: true };
        expect(riftsFeature.checkUnlocked(byMeg)).toBe(true);
        expect(riftsFeature.getProgress(byMeg).percentage).toBe(100);

        const byDevSpace: GameStateForUnlocks = { ...baseLocked, outerSpaceUnlocked: true };
        expect(riftsFeature.checkUnlocked(byDevSpace)).toBe(true);
        expect(riftsFeature.getProgress(byDevSpace).percentage).toBe(100);
    });
});
