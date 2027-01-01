import { describe, it, expect } from 'vitest';
import {
    getLaplaceIndustryAdvice,
    type LaplaceIndustrySnapshot,
} from '../../engine/laplaceIndustryAdvisor';

const makeSnapshot = (
    overrides: Partial<LaplaceIndustrySnapshot> = {}
): LaplaceIndustrySnapshot => ({
    backroomsFloor: 24,
    powerEfficiency: 1,
    powerConsumed: 100,
    nodesCount: 4,
    slowLines: 0,
    readyOrders: 0,
    eraStep: null,
    nextEraTitle: 'Era Nuclear',
    rocketPartsBuilt: 0,
    rocketsLaunched: 0,
    era: 1,
    hasActiveBreach: false,
    lineIndex: 0,
    ...overrides,
});

describe('laplaceIndustryAdvisor (AAA)', () => {
    it('returns null when snapshot is null/undefined or Laplace is not yet unlocked (< floor 20)', () => {
        // Arrange & Act
        const fromNull = getLaplaceIndustryAdvice(null);
        const fromUndefined = getLaplaceIndustryAdvice(undefined);
        const beforeUnlock = getLaplaceIndustryAdvice(makeSnapshot({ backroomsFloor: 19 }));
        const invalidFloor = getLaplaceIndustryAdvice(makeSnapshot({ backroomsFloor: Number.NaN }));

        // Assert
        expect(fromNull).toBeNull();
        expect(fromUndefined).toBeNull();
        expect(beforeUnlock).toBeNull();
        expect(invalidFloor).toBeNull();
    });

    it('prioritizes critical SCP breach above all other factory conditions', () => {
        // Arrange
        const snap = makeSnapshot({
            hasActiveBreach: true,
            powerEfficiency: 0.4,
            slowLines: 3,
            rocketPartsBuilt: 100,
        });

        // Act
        const advice = getLaplaceIndustryAdvice(snap);

        // Assert
        expect(advice).not.toBeNull();
        expect(advice?.severity).toBe('critical');
        expect(advice?.mood).toBe('serious');
        expect(advice?.actionTarget).toBe('scp_site');
    });

    it('warns on power deficit before slow lines or ready orders', () => {
        // Arrange
        const snap = makeSnapshot({
            powerConsumed: 150,
            powerEfficiency: 0.65,
            slowLines: 2,
            readyOrders: 1,
        });

        // Act
        const advice = getLaplaceIndustryAdvice(snap);

        // Assert
        expect(advice?.severity).toBe('warning');
        expect(advice?.mood).toBe('serious');
        expect(advice?.headline).toContain('65%');
        expect(advice?.actionTarget).toBe('open_power');
    });

    it('detects slow lines, rocket ready, ready orders, era project, and empty factory in priority order', () => {
        // Arrange & Act
        const slow = getLaplaceIndustryAdvice(makeSnapshot({ slowLines: 2 }));
        const rocket = getLaplaceIndustryAdvice(makeSnapshot({ rocketPartsBuilt: 100 }));
        const orders = getLaplaceIndustryAdvice(makeSnapshot({ readyOrders: 2 }));
        const [advance, deliver, blueprint] = (['advance', 'deliver', 'blueprint'] as const).map(eraStep => getLaplaceIndustryAdvice(makeSnapshot({ eraStep })));
        const emptyFactory = getLaplaceIndustryAdvice(makeSnapshot({ nodesCount: 0, powerConsumed: 0 }));

        // Assert
        expect(slow?.actionTarget).toBe('factory');
        expect(rocket?.actionTarget).toBe('research');
        expect(rocket?.mood).toBe('happy');
        expect(orders?.actionTarget).toBe('orders');
        expect(orders?.mood).toBe('happy');
        expect([advance, deliver, blueprint].map(a => a?.actionTarget)).toEqual(['factory', 'factory', undefined]);
        expect(advance?.headline).toContain('Era Nuclear');
        expect(emptyFactory?.actionTarget).toBe('factory');
        expect(emptyFactory?.mood).toBe('neutral');
    });

    it('rotates steady-state lines with lineIndex and upgrades stage from survivor (20) to director (23+)', () => {
        // Arrange
        const survivorSnap = makeSnapshot({ backroomsFloor: 20, lineIndex: 0 });
        const directorSnap = makeSnapshot({ backroomsFloor: 25, rocketsLaunched: 1, lineIndex: 1 });
        const negativeIdxSnap = makeSnapshot({ backroomsFloor: 25, lineIndex: -2 });

        // Act
        const survivorAdvice = getLaplaceIndustryAdvice(survivorSnap);
        const directorAdvice = getLaplaceIndustryAdvice(directorSnap);
        const negativeAdvice = getLaplaceIndustryAdvice(negativeIdxSnap);

        // Assert
        expect(survivorAdvice?.stage).toBe('survivor');
        expect(survivorAdvice?.mood).toBe('neutral');
        expect(directorAdvice?.stage).toBe('director');
        expect(directorAdvice?.mood).toBe('happy');
        expect(survivorAdvice?.message).not.toBe(directorAdvice?.message);
        expect(negativeAdvice?.message).toBeTruthy();
    });
});
