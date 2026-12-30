import { describe, it, expect } from 'vitest';
import {
    FEATURES_LIST,
    getEraFeatureSummaries,
    getFeaturesByEra,
    getNextEraPackageMilestone,
    type GameStateForUnlocks,
} from '../../engine/features';
import { ERA_ORDER, HARD_GATES } from '../../engine/hardGates';

const makeState = (overrides: Partial<GameStateForUnlocks> = {}): GameStateForUnlocks => ({
    bossLevel: 1,
    highestFloor: 1,
    voidAscensions: 0,
    buildings: [],
    outerSpaceUnlocked: false,
    riftsUnlocked: false,
    backroomsUnlockedTechs: [],
    industryUnlocked: false,
    ...overrides,
});

const building = (id: string, level = 1) => ({
    id,
    name: id,
    description: '',
    level,
    cost: 0,
    effect: { type: 'gold', value: 0 },
} as any);

describe('5-Era Unlock Ruler (AAA)', () => {
    it('assigns every feature to a valid Era and covers all 5 Eras', () => {
        // Arrange
        const validEras = new Set(ERA_ORDER);

        // Act
        const byEra = getFeaturesByEra();

        // Assert
        expect(FEATURES_LIST.every((f) => validEras.has(f.era))).toBe(true);
        for (const era of ERA_ORDER) {
            expect(byEra[era].length).toBeGreaterThanOrEqual(1);
        }
        const totalGrouped = ERA_ORDER.reduce((sum, era) => sum + byEra[era].length, 0);
        expect(totalGrouped).toBe(FEATURES_LIST.length);
    });

    it('keeps unlockRequirementText aligned 1:1 with checkUnlocked and HARD_GATES', () => {
        // Arrange
        const byId = (id: string) => FEATURES_LIST.find((f) => f.id === id)!;
        const gateByEra = (era: string) => HARD_GATES.find((g) => g.era === era)!;

        const town = byId('town');
        const backrooms = byId('backrooms_manager');
        const industry = byId('industry');
        const outerSpace = byId('outer_space');

        // Assert - Town matches hardGate verbatim
        expect(town.unlockRequirementText).toBe(gateByEra('town').requirementText);
        expect(town.checkUnlocked(makeState({ highestFloor: 10 }))).toBe(true);
        expect(town.checkUnlocked(makeState({ bossLevel: 10 }))).toBe(true);
        expect(town.checkUnlocked(makeState({ highestFloor: 9, bossLevel: 9 }))).toBe(false);

        // Assert - Backrooms unlocks on bossLevel 30 OR building present
        expect(backrooms.unlockRequirementText).toContain('Chefe Nv. 30');
        expect(backrooms.unlockRequirementText).toContain('Posto M.E.G.');
        expect(backrooms.checkUnlocked(makeState({ bossLevel: 30 }))).toBe(true);
        expect(backrooms.checkUnlocked(makeState({ buildings: [building('backrooms_manager')] }))).toBe(true);
        expect(backrooms.checkUnlocked(makeState({ bossLevel: 29 }))).toBe(false);
        expect(gateByEra('backrooms').requirementText).toContain('Posto M.E.G.');

        // Assert - Industry reflects M.E.G. + tech/floor 50
        expect(industry.unlockRequirementText).toContain('Posto M.E.G.');
        expect(industry.checkUnlocked(makeState({ highestFloor: 100 }))).toBe(false);
        expect(industry.checkUnlocked(makeState({ buildings: [building('backrooms_manager')], highestFloor: 50 }))).toBe(true);

        // Assert - Outer space matches isGalaxyOpen (no misleading Chefe Nv. 100)
        expect(outerSpace.unlockRequirementText).toBe(gateByEra('galaxy').requirementText);
        expect(outerSpace.unlockRequirementText).not.toContain('Chefe Nv. 100');
        expect(outerSpace.checkUnlocked(makeState({ bossLevel: 100 }))).toBe(false);
        expect(outerSpace.checkUnlocked(makeState({ backroomsUnlockedTechs: ['space_warp'] }))).toBe(true);
        expect(outerSpace.checkUnlocked(makeState({ outerSpaceUnlocked: true }))).toBe(true);
    });

    it('reports next Era package milestone cleanly from Era 1 through all 5 Eras', () => {
        // Arrange
        const earlyState = makeState();
        const townOpenState = makeState({ highestFloor: 12, bossLevel: 12 });
        const allOpenState = makeState({
            highestFloor: 250,
            bossLevel: 200,
            voidAscensions: 5,
            buildings: [building('backrooms_manager'), building('industry')],
            backroomsUnlockedTechs: ['space_warp'],
            outerSpaceUnlocked: true,
            riftsUnlocked: true,
            industryUnlocked: true,
        });

        // Act
        const nextAtEarly = getNextEraPackageMilestone(earlyState);
        const nextAtTown = getNextEraPackageMilestone(townOpenState);
        const nextAtAll = getNextEraPackageMilestone(allOpenState);
        const summariesAtAll = getEraFeatureSummaries(allOpenState);

        // Assert
        expect(nextAtEarly?.era).toBe('town');
        expect(nextAtEarly?.upcomingFeatures.map((f) => f.id)).toContain('town');
        expect(nextAtEarly?.upcomingFeatures.map((f) => f.id)).toContain('guild_hall');

        expect(nextAtTown?.era).toBe('backrooms');
        expect(nextAtAll).toBeNull();
        expect(summariesAtAll.every((s) => s.unlockedCount === s.totalCount && s.nextLockedFeature === null)).toBe(true);
    });

    it('handles null, undefined, and NaN states safely without throwing', () => {
        // Arrange & Act
        const fromNull = getEraFeatureSummaries(null);
        const fromUndef = getNextEraPackageMilestone(undefined);
        const fromNaN = getEraFeatureSummaries(
            makeState({ bossLevel: Number.NaN, highestFloor: -10, voidAscensions: Number.POSITIVE_INFINITY })
        );

        // Assert
        expect(fromNull).toHaveLength(ERA_ORDER.length);
        expect(fromNull[0].era).toBe('tower');
        expect(fromNull[0].unlockedCount).toBe(fromNull[0].totalCount);
        expect(fromUndef?.era).toBe('town');
        expect(fromNaN[1].gate.unlocked).toBe(false);
    });
});
