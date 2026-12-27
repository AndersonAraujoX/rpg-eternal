import { describe, it, expect } from 'vitest';
import {
    COLLECTION_BRIDGE_CAPS,
    COLLECTION_BRIDGE_WEIGHTS,
    calculateBestiaryBridge,
    calculateCardBridge,
    calculateMuseumBridge,
    calculateCollectionBridges,
    formatBridgePercent,
} from '../../engine/collectionBridges';

describe('collectionBridges', () => {
    describe('calculateBestiaryBridge', () => {
        it('calcula bônus de dano e resumo corretamente no caminho feliz', () => {
            // Arrange
            const monsterKills = { Slime: 10, Goblin: 25, Dragon: 5 };
            const expectedTotalKills = 40;
            const expectedDiscovered = 3;
            const expectedBonus = Number(
                (
                    expectedDiscovered * COLLECTION_BRIDGE_WEIGHTS.bestiaryPerDiscovered +
                    Math.log10(1 + expectedTotalKills) * COLLECTION_BRIDGE_WEIGHTS.bestiaryKillsLogFactor
                ).toFixed(6),
            );

            // Act
            const result = calculateBestiaryBridge(monsterKills);

            // Assert
            expect(result.discoveredMonsters).toBe(expectedDiscovered);
            expect(result.totalKills).toBe(expectedTotalKills);
            expect(result.bestiaryDamageBonus).toBeCloseTo(expectedBonus, 6);
        });

        it('retorna zeros para mapa vazio, null ou undefined', () => {
            // Arrange & Act
            const emptyResult = calculateBestiaryBridge({});
            const nullResult = calculateBestiaryBridge(null);
            const undefinedResult = calculateBestiaryBridge(undefined);

            // Assert
            expect(emptyResult).toEqual({ bestiaryDamageBonus: 0, discoveredMonsters: 0, totalKills: 0 });
            expect(nullResult).toEqual({ bestiaryDamageBonus: 0, discoveredMonsters: 0, totalKills: 0 });
            expect(undefinedResult).toEqual({ bestiaryDamageBonus: 0, discoveredMonsters: 0, totalKills: 0 });
        });

        it('ignora abates negativos, zero, NaN e Infinity', () => {
            // Arrange
            const monsterKills = {
                Slime: 0,
                Rat: -15,
                Bat: Number.NaN,
                Spider: Number.POSITIVE_INFINITY,
                Ghost: Number.NEGATIVE_INFINITY,
            };

            // Act
            const result = calculateBestiaryBridge(monsterKills);

            // Assert
            expect(result).toEqual({ bestiaryDamageBonus: 0, discoveredMonsters: 0, totalKills: 0 });
        });

        it('respeita o cap máximo de dano com valores extremos', () => {
            // Arrange
            const monsterKills: Record<string, number> = {};
            for (let i = 0; i < 200; i += 1) {
                monsterKills[`Monster_${i}`] = 1_000_000;
            }

            // Act
            const result = calculateBestiaryBridge(monsterKills);

            // Assert
            expect(result.bestiaryDamageBonus).toBe(COLLECTION_BRIDGE_CAPS.bestiaryDamage);
        });
    });

    describe('calculateCardBridge', () => {
        it('calcula bônus de HP e Loot para cartas válidas no caminho feliz', () => {
            // Arrange
            const cards = [{ count: 2 }, { count: 5 }, { count: 3 }];
            const expectedUnique = 3;
            const expectedCopies = 10;
            const expectedHp = Number(
                (
                    expectedUnique * COLLECTION_BRIDGE_WEIGHTS.cardHpPerUnique +
                    Math.log10(1 + expectedCopies) * COLLECTION_BRIDGE_WEIGHTS.cardHpCopiesLogFactor
                ).toFixed(6),
            );
            const expectedLoot = Number(
                (
                    expectedUnique * COLLECTION_BRIDGE_WEIGHTS.cardLootPerUnique +
                    Math.log10(1 + expectedCopies) * COLLECTION_BRIDGE_WEIGHTS.cardLootCopiesLogFactor
                ).toFixed(6),
            );

            // Act
            const result = calculateCardBridge(cards);

            // Assert
            expect(result.uniqueCards).toBe(expectedUnique);
            expect(result.totalCardCopies).toBe(expectedCopies);
            expect(result.cardHpBonus).toBeCloseTo(expectedHp, 6);
            expect(result.cardLootBonus).toBeCloseTo(expectedLoot, 6);
        });

        it('retorna zeros para lista vazia, null ou undefined', () => {
            // Arrange & Act
            const emptyResult = calculateCardBridge([]);
            const nullResult = calculateCardBridge(null);
            const undefinedResult = calculateCardBridge(undefined);

            // Assert
            expect(emptyResult).toEqual({ cardHpBonus: 0, cardLootBonus: 0, uniqueCards: 0, totalCardCopies: 0 });
            expect(nullResult).toEqual({ cardHpBonus: 0, cardLootBonus: 0, uniqueCards: 0, totalCardCopies: 0 });
            expect(undefinedResult).toEqual({ cardHpBonus: 0, cardLootBonus: 0, uniqueCards: 0, totalCardCopies: 0 });
        });

        it('ignora entradas nulas, indefinidas ou com count inválido', () => {
            // Arrange
            const cards = [
                null,
                undefined,
                { count: 0 },
                { count: -3 },
                { count: Number.NaN },
                { count: Number.POSITIVE_INFINITY },
                { count: null },
                { count: 4 },
            ];

            // Act
            const result = calculateCardBridge(cards);

            // Assert
            expect(result.uniqueCards).toBe(1);
            expect(result.totalCardCopies).toBe(4);
            expect(result.cardHpBonus).toBeGreaterThan(0);
            expect(result.cardLootBonus).toBeGreaterThan(0);
        });

        it('respeita caps máximos de HP e Loot para coleções extremas', () => {
            // Arrange
            const cards = Array.from({ length: 500 }, () => ({ count: 100_000 }));

            // Act
            const result = calculateCardBridge(cards);

            // Assert
            expect(result.cardHpBonus).toBe(COLLECTION_BRIDGE_CAPS.cardHp);
            expect(result.cardLootBonus).toBe(COLLECTION_BRIDGE_CAPS.cardLoot);
        });
    });

    describe('calculateMuseumBridge', () => {
        it('calcula bônus de ouro e XP quando museumItems é número ou array', () => {
            // Arrange
            const itemsArray = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'e' }];
            const relicsCount = 4;

            // Act
            const fromNumber = calculateMuseumBridge(itemsArray.length, relicsCount);
            const fromArray = calculateMuseumBridge(itemsArray, relicsCount);

            // Assert
            expect(fromArray).toEqual(fromNumber);
            expect(fromNumber.museumItemsCount).toBe(5);
            expect(fromNumber.relicsCount).toBe(4);
            expect(fromNumber.museumGoldBonus).toBeCloseTo(0.05 + 0.12, 6);
            expect(fromNumber.museumXpBonus).toBeCloseTo(0.04 + 0.1, 6);
        });

        it('aplica soft-cap logarítmico acima do limiar linear', () => {
            // Arrange
            const atThreshold = calculateMuseumBridge(
                COLLECTION_BRIDGE_WEIGHTS.museumGoldItemSoftCap,
                COLLECTION_BRIDGE_WEIGHTS.museumGoldRelicSoftCap,
            );

            // Act
            const aboveThreshold = calculateMuseumBridge(
                COLLECTION_BRIDGE_WEIGHTS.museumGoldItemSoftCap + 10,
                COLLECTION_BRIDGE_WEIGHTS.museumGoldRelicSoftCap + 10,
            );

            // Assert
            const goldGain = aboveThreshold.museumGoldBonus - atThreshold.museumGoldBonus;
            const linearEquivalent =
                10 * COLLECTION_BRIDGE_WEIGHTS.museumGoldPerItem +
                10 * COLLECTION_BRIDGE_WEIGHTS.museumGoldPerRelic;
            expect(goldGain).toBeGreaterThan(0);
            expect(goldGain).toBeLessThan(linearEquivalent);
        });

        it('respeita caps máximos de ouro e XP com valores extremos', () => {
            // Arrange & Act
            const result = calculateMuseumBridge(1_000_000, 1_000_000);

            // Assert
            expect(result.museumGoldBonus).toBe(COLLECTION_BRIDGE_CAPS.museumGold);
            expect(result.museumXpBonus).toBe(COLLECTION_BRIDGE_CAPS.museumXp);
        });

        it('retorna zeros para entradas nulas, vazias, negativas ou NaN', () => {
            // Arrange & Act
            const nullResult = calculateMuseumBridge(null, null);
            const emptyResult = calculateMuseumBridge([], 0);
            const invalidResult = calculateMuseumBridge(-10, Number.NaN);

            // Assert
            expect(nullResult).toEqual({ museumGoldBonus: 0, museumXpBonus: 0, museumItemsCount: 0, relicsCount: 0 });
            expect(emptyResult).toEqual({ museumGoldBonus: 0, museumXpBonus: 0, museumItemsCount: 0, relicsCount: 0 });
            expect(invalidResult).toEqual({ museumGoldBonus: 0, museumXpBonus: 0, museumItemsCount: 0, relicsCount: 0 });
        });
    });

    describe('calculateCollectionBridges', () => {
        it('consolida todos os bônus e o resumo corretamente', () => {
            // Arrange
            const input = {
                monsterKills: { Slime: 12, Wolf: 8 },
                cards: [{ count: 1 }, { count: 2 }],
                museumItems: ['legendary_sword', 'ancient_crown'],
                relicsCount: 3,
            };

            // Act
            const bonuses = calculateCollectionBridges(input);

            // Assert
            expect(bonuses.bestiaryDamageBonus).toBeGreaterThan(0);
            expect(bonuses.cardHpBonus).toBeGreaterThan(0);
            expect(bonuses.cardLootBonus).toBeGreaterThan(0);
            expect(bonuses.museumGoldBonus).toBeGreaterThan(0);
            expect(bonuses.museumXpBonus).toBeGreaterThan(0);
            expect(bonuses.summary).toEqual({
                discoveredMonsters: 2,
                totalKills: 20,
                uniqueCards: 2,
                totalCardCopies: 3,
                museumItemsCount: 2,
                relicsCount: 3,
            });
        });

        it('suporta input nulo, indefinido ou vazio sem lançar exceção', () => {
            // Arrange & Act
            const fromNull = calculateCollectionBridges(null);
            const fromUndefined = calculateCollectionBridges(undefined);
            const fromEmpty = calculateCollectionBridges({});

            // Assert
            const expectedZero = {
                bestiaryDamageBonus: 0,
                cardHpBonus: 0,
                cardLootBonus: 0,
                museumGoldBonus: 0,
                museumXpBonus: 0,
                summary: {
                    discoveredMonsters: 0,
                    totalKills: 0,
                    uniqueCards: 0,
                    totalCardCopies: 0,
                    museumItemsCount: 0,
                    relicsCount: 0,
                },
            };
            expect(fromNull).toEqual(expectedZero);
            expect(fromUndefined).toEqual(expectedZero);
            expect(fromEmpty).toEqual(expectedZero);
        });
    });

    describe('formatBridgePercent', () => {
        it('formata valores decimais, inteiros e inválidos corretamente', () => {
            // Arrange & Act & Assert
            expect(formatBridgePercent(0)).toBe('+0%');
            expect(formatBridgePercent(0.15)).toBe('+15%');
            expect(formatBridgePercent(0.125)).toBe('+12.5%');
            expect(formatBridgePercent(-0.2)).toBe('+0%');
            expect(formatBridgePercent(Number.NaN)).toBe('+0%');
            expect(formatBridgePercent(null)).toBe('+0%');
            expect(formatBridgePercent(undefined)).toBe('+0%');
        });
    });
});
