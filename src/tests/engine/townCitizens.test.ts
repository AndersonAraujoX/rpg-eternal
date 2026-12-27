import { describe, it, expect } from 'vitest';
import {
    calculateCitizenCount,
    generateTownCitizens,
    stepTownCitizens,
    interactWithCitizen,
} from '../../engine/townCitizens';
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

describe('townCitizens (AAA Pattern)', () => {
    describe('calculateCitizenCount', () => {
        it('should scale citizen count with population within bounds', () => {
            // Arrange & Act & Assert
            expect(calculateCitizenCount(0)).toBe(3);
            expect(calculateCitizenCount(-100)).toBe(3);
            expect(calculateCitizenCount(605)).toBe(9);
            expect(calculateCitizenCount(999999)).toBe(10);
            expect(calculateCitizenCount(Number.NaN)).toBe(3);
        });
    });

    describe('generateTownCitizens', () => {
        it('should spawn role-appropriate NPCs for built town buildings', () => {
            // Arrange
            const buildings = [
                makeBuilding('forge_workshop', 2),
                makeBuilding('alchemy_lab', 1),
                makeBuilding('library', 1),
            ];
            const roads = [
                { x: 1, y: 2 },
                { x: 2, y: 2 },
                { x: 3, y: 4 },
            ];

            // Act
            const citizens = generateTownCitizens({
                population: 320,
                buildings,
                roadCoordinates: roads,
                rng: () => 0.5,
            });

            // Assert
            expect(citizens.length).toBe(6); // floor(320/80) + 2 = 6
            const roles = citizens.map(c => c.role);
            expect(roles).toContain('blacksmith');
            expect(roles).toContain('alchemist');
            expect(roles).toContain('scholar');
            expect(citizens.every(c => c.bubbleText === null)).toBe(true);
        });

        it('should fallback safely when roadCoordinates is empty and buildings is undefined', () => {
            // Arrange & Act
            const citizens = generateTownCitizens({
                population: 0,
                buildings: undefined,
                roadCoordinates: [],
                rng: () => 0,
            });

            // Assert
            expect(citizens).toHaveLength(3);
            expect(citizens[0].x).toBe(3);
            expect(citizens[0].y).toBe(4);
            expect(citizens[0].targetX).toBe(3);
            expect(citizens[0].targetY).toBe(4);
        });
    });

    describe('stepTownCitizens', () => {
        it('should move citizen toward target and eventually wait with dialogue', () => {
            // Arrange
            const citizen = generateTownCitizens({
                population: 0,
                roadCoordinates: [{ x: 0, y: 0 }, { x: 1, y: 0 }],
                rng: () => 0.9,
            })[0];
            const moving = { ...citizen, x: 0, y: 0, targetX: 1, targetY: 0, isWaiting: false };

            // Act 1: single step forward
            const [afterMove] = stepTownCitizens([moving], [{ x: 0, y: 0 }, { x: 1, y: 0 }], () => 0.1, 0.2);

            // Assert 1
            expect(afterMove.x).toBeCloseTo(0.2, 5);
            expect(afterMove.isWaiting).toBe(false);

            // Act 2: reach destination with dialogue roll passing (0.1 < 0.25)
            const [afterArrive] = stepTownCitizens(
                [{ ...afterMove, x: 0.95 }],
                [{ x: 0, y: 0 }, { x: 1, y: 0 }],
                () => 0.1,
                0.1
            );

            // Assert 2
            expect(afterArrive.x).toBe(1);
            expect(afterArrive.isWaiting).toBe(true);
            expect(afterArrive.bubbleText).toBeTruthy();
            expect(afterArrive.bubbleTimer).toBe(110);
        });

        it('should return empty array for empty input and keep state when speed <= 0', () => {
            // Arrange
            const citizens = generateTownCitizens({
                population: 0,
                roadCoordinates: [{ x: 2, y: 2 }],
                rng: () => 0,
            });

            // Act & Assert
            expect(stepTownCitizens([], [{ x: 2, y: 2 }])).toEqual([]);
            expect(stepTownCitizens(citizens, [{ x: 2, y: 2 }], () => 0, 0)).toBe(citizens);
            expect(stepTownCitizens(citizens, [{ x: 2, y: 2 }], () => 0, -1)).toBe(citizens);
        });
    });

    describe('interactWithCitizen', () => {
        it('should immediately trigger a role dialogue bubble and pause citizen', () => {
            // Arrange
            const citizen = generateTownCitizens({
                population: 100,
                buildings: [makeBuilding('forge_workshop', 1)],
                roadCoordinates: [{ x: 1, y: 1 }],
                rng: () => 0,
            })[0];

            // Act
            const talked = interactWithCitizen(citizen, () => 0);

            // Assert
            expect(talked.isWaiting).toBe(true);
            expect(talked.waitTimer).toBeGreaterThanOrEqual(90);
            expect(talked.bubbleText).toBeTruthy();
            expect(talked.bubbleTimer).toBe(140);
        });
    });
});
