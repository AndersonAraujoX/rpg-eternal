import { describe, expect, it } from 'vitest';
import { migrateLegacySaveState, resolveSavedAscensions } from '../../engine/saveMigration';

describe('saveMigration (AAA)', () => {
    describe('migrateLegacySaveState - Happy Path', () => {
        it('migrates legacy Roguelike, CardBattle, Campfire, and Expedition fields safely', () => {
            // Arrange
            const legacySave = {
                gold: 50000,
                emberFragments: 12.9,
                roguelikeRun: { floor: 9 },
                roguelikeUpgrades: { ember_atk: 3, bad_val: -1, nan_val: Number.NaN, str_val: 'oops' },
                cardBattleState: { deck: ['slime'] },
                showRoguelike: true,
                showCardBattle: true,
                mechanizedCardsFused: 1,
                gameStats: { highestRiftFloor: 4 },
                riftState: {
                    active: 1,
                    floor: 3,
                    maxFloor: 2,
                    blessings: [{ id: 'temporal_might' }, null, { bad: true }],
                    tempHeroes: [{ id: 'h1' }, 'invalid'],
                },
                heroes: [
                    { id: 'h1', name: 'Guerreiro', assignment: 'campfire', fatigue: 80 },
                    { id: 'h2', name: 'Mago', assignment: 'mine', fatigue: 20 },
                ],
                activeExpeditions: [
                    { id: 'exp_1', name: 'Ruínas' },
                    null,
                    { name: 'Sem ID' },
                ],
            };

            // Act
            const migrated = migrateLegacySaveState(legacySave);

            // Assert
            expect(migrated.gold).toBe(50000);
            expect(migrated.emberFragments).toBe(12);
            expect(migrated.gameStats.highestRiftFloor).toBe(9);
            expect(migrated.roguelikeUpgrades).toEqual({ ember_atk: 3 });
            expect(migrated.mechanizedCardsFused).toBe(true);
            expect(migrated.riftState).toEqual({
                active: true,
                floor: 3,
                maxFloor: 3,
                blessings: [{ id: 'temporal_might' }],
                tempHeroes: [{ id: 'h1' }],
            });
            expect(migrated.heroes).toEqual([
                { id: 'h1', name: 'Guerreiro', assignment: 'combat', fatigue: 0 },
                { id: 'h2', name: 'Mago', assignment: 'mine', fatigue: 20 },
            ]);
            expect(migrated.activeExpeditions).toEqual([{ id: 'exp_1', name: 'Ruínas' }]);
            expect(migrated.roguelikeRun).toBeUndefined();
            expect(migrated.activeRoguelikeRun).toBeUndefined();
            expect(migrated.cardBattleState).toBeUndefined();
            expect(migrated.showRoguelike).toBeUndefined();
            expect(migrated.showCardBattle).toBeUndefined();
        });

        it('is idempotent when applied repeatedly', () => {
            // Arrange
            const legacySave = {
                roguelikeRun: { floor: 7 },
                emberFragments: 5,
                mechanizedCardsFused: true,
                heroes: [{ id: 'h1', assignment: 'campfire', fatigue: 50 }],
            };

            // Act
            const first = migrateLegacySaveState(legacySave);
            const second = migrateLegacySaveState(first);

            // Assert
            expect(second).toEqual(first);
        });
    });

    describe('migrateLegacySaveState - Edge Cases', () => {
        it('handles an empty save object without adding unnecessary fields', () => {
            // Arrange & Act
            const migrated = migrateLegacySaveState({});

            // Assert
            expect(migrated).toEqual({});
        });

        it('sanitizes negative or NaN values in emberFragments, roguelikeUpgrades, and riftState', () => {
            // Arrange
            const corruptFields = {
                emberFragments: Number.NaN,
                roguelikeUpgrades: 'not-an-object',
                riftState: { active: false, floor: -5, maxFloor: -1, blessings: null, tempHeroes: 'bad' },
                activeRoguelikeRun: { floor: 15 },
            };

            // Act
            const migrated = migrateLegacySaveState(corruptFields);

            // Assert
            expect(migrated.emberFragments).toBe(0);
            expect(migrated.roguelikeUpgrades).toEqual({});
            expect(migrated.riftState).toEqual({
                active: false,
                floor: 1,
                maxFloor: 1,
                blessings: [],
                tempHeroes: [],
            });
            expect(migrated.gameStats.highestRiftFloor).toBe(15);
            expect(migrated.activeRoguelikeRun).toBeUndefined();
        });

        it('does not mutate the input object', () => {
            // Arrange
            const original = {
                roguelikeRun: { floor: 5 },
                heroes: [{ id: 'h1', assignment: 'campfire', fatigue: 40 }],
            };

            // Act
            const migrated = migrateLegacySaveState(original);

            // Assert
            expect(original.roguelikeRun).toEqual({ floor: 5 });
            expect(original.heroes[0].assignment).toBe('campfire');
            expect(migrated.roguelikeRun).toBeUndefined();
            expect(migrated.heroes[0].assignment).toBe('combat');
        });
    });

    describe('migrateLegacySaveState - Error Handling', () => {
        it.each([null, undefined, [], 'corrupted', 42, true])(
            'throws Invalid save state for non-plain input: %s',
            (invalidInput) => {
                // Arrange & Act & Assert
                expect(() => migrateLegacySaveState(invalidInput)).toThrow('Invalid save state');
            }
        );
    });

    describe('resolveSavedAscensions', () => {
        it('returns saved voidAscensions when present and infers from legacy fields otherwise', () => {
            // Arrange & Act & Assert
            expect(resolveSavedAscensions({ voidAscensions: 4, divinity: 1 })).toBe(4);
            expect(
                resolveSavedAscensions({
                    divinity: 2,
                    constellations: [{ level: 3, cost: 1 }],
                })
            ).toBe(5);
            expect(
                resolveSavedAscensions({
                    buildings: [{ id: 'breeding_center', level: 1 }],
                })
            ).toBe(1);
            expect(resolveSavedAscensions({})).toBe(0);
        });
    });

    describe('Masmorra removida', () => {
        const oldSave = () => ({
            gold: 1000,
            keys: 2,
            boss: { level: 10 },
            resources: { copper: 7, dungeonTokens: 5 },
            dungeonActive: true,
            dungeonTimer: 30,
            dungeonState: { active: true },
            dungeonMastery: { explorerLevel: 2, slayerLevel: 0, looterLevel: 0, trapSenseLevel: 0 },
            expeditionModesState: { abyssal: null, grid: { grid: { goldLooted: 250 } }, daily: { date: 'x', abyssal: 1, grid: 2 } },
            dungeonFirstTickBuff: true,
        });

        it('converte fichas, maestria, chaves e a incursão aberta em Ouro uma única vez', () => {
            const migrated = migrateLegacySaveState(oldSave());

            // (5 fichas + 10 + 15 da maestria) x 50 x nível 10, 2 chaves x 250, entrada 1000 + saque 250
            expect(migrated.dungeonRefundGold).toBe(30 * 500 + 500 + 1250);
            expect(migrated.gold).toBe(1000 + 16750);
            expect(migrated.resources).toEqual({ copper: 7 });
            expect(migrated.expeditionModesState.grid).toBeUndefined();
            expect(migrated.overchargedComboBuff).toBe(true);
            for (const key of ['keys', 'dungeonActive', 'dungeonTimer', 'dungeonState', 'dungeonMastery', 'dungeonFirstTickBuff']) {
                expect(migrated).not.toHaveProperty(key);
            }

            const again = migrateLegacySaveState(migrated);
            expect(again.gold).toBe(migrated.gold);
            expect(again.dungeonRefundGold).toBeUndefined();
        });

        it('não quebra nem paga nada com valores inválidos', () => {
            const migrated = migrateLegacySaveState({
                gold: 10, keys: -3, resources: { dungeonTokens: Number.NaN }, dungeonMastery: 'x', expeditionModesState: { grid: null }
            });
            expect(migrated.gold).toBe(10);
            expect(migrated.dungeonRefundGold).toBeUndefined();
        });
    });
});
