import { describe, it, expect } from 'vitest';
import { resolveHudMilestone } from '../../engine/hudMilestone';

const building = (id: string, level = 1) => ({
    id,
    name: id,
    description: '',
    level,
    cost: 0,
    effect: { type: 'gold', value: 0 },
});

describe('resolveHudMilestone (AAA)', () => {
    it('returns Town as next Era milestone and Ella tactical objective in early game', () => {
        // Arrange
        const earlyState = {
            bossLevel: 3,
            highestFloor: 4,
            voidAscensions: 0,
            buildings: [],
            outerSpaceUnlocked: false,
            backroomsFloor: 1,
            backroomsExplorers: [],
            backroomsUnlockedTechs: [],
        };

        // Act
        const snapshot = resolveHudMilestone(earlyState, 1000, 0);

        // Assert
        expect(snapshot.eraObjective.era).toBe('town');
        expect(snapshot.eraObjective.targetModal).toBe('tower');
        expect(snapshot.eraObjective.progressPct).toBe(40);
        expect(snapshot.tacticalObjective.advisor).toBe('ella');
        expect(snapshot.tacticalObjective.targetModal.length).toBeGreaterThan(0);
    });

    it('surfaces high-priority Laplace alert when Backrooms team is critical or instability is high', () => {
        // Arrange
        const backroomsState = {
            bossLevel: 35,
            highestFloor: 35,
            voidAscensions: 0,
            buildings: [building('backrooms_manager')],
            outerSpaceUnlocked: false,
            backroomsFloor: 24,
            dimensionalInstability: 80,
            backroomsExplorers: [
                { id: 'e1', name: 'Agente', hp: 10, maxHp: 100, sanity: 20, maxSanity: 100, benched: false },
            ],
            backroomsUnlockedTechs: [],
            laplaceState: { cooldowns: {} },
            ariaMissions: [],
            gold: 100,
        };

        // Act
        const snapshot = resolveHudMilestone(backroomsState, 5000, 99);

        // Assert
        expect(snapshot.tacticalObjective.advisor).toBe('laplace');
        expect(snapshot.tacticalObjective.priority).toBe('high');
        expect(snapshot.tacticalObjective.targetModal).toBe('backrooms');
        expect(snapshot.tacticalObjective.title).toContain('Laplace');
    });

    it('returns completed Era state when all 5 Eras are unlocked', () => {
        // Arrange
        const endgameState = {
            bossLevel: 200,
            highestFloor: 250,
            voidAscensions: 5,
            buildings: [building('backrooms_manager'), building('industry')],
            outerSpaceUnlocked: true,
            riftsUnlocked: true,
            industryUnlocked: true,
            backroomsUnlockedTechs: ['space_warp'],
            backroomsFloor: 50,
            backroomsExplorers: [],
        };

        // Act
        const snapshot = resolveHudMilestone(endgameState, 5000, 99);

        // Assert
        expect(snapshot.eraObjective.era).toBe('completed');
        expect(snapshot.eraObjective.progressPct).toBe(100);
        expect(snapshot.eraObjective.targetModal).toBe('galaxy');
    });

    it('handles null, undefined, and corrupt inputs safely without throwing', () => {
        // Arrange & Act
        const fromNull = resolveHudMilestone(null);
        const fromUndef = resolveHudMilestone(undefined);
        const fromCorrupt = resolveHudMilestone({
            bossLevel: Number.NaN,
            highestFloor: -50,
            backroomsFloor: Number.NaN,
            buildings: 'not-an-array',
            backroomsExplorers: null,
        });

        // Assert
        expect(fromNull.eraObjective.era).toBe('town');
        expect(fromUndef.eraObjective.era).toBe('town');
        expect(fromCorrupt.eraObjective.progressPct).toBe(0);
        expect(fromCorrupt.tacticalObjective.advisor).toBe('ella');
    });
});
