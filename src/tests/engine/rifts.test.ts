import { describe, it, expect } from 'vitest';
import { CARD_TACTICAL_BLESSINGS, generateBlessings, getCardDeckRiftSummary } from '../../engine/rifts';
import type { MonsterCard, Stats } from '../../engine/types';

describe('generateBlessings', () => {
    it('should return exactly 3 blessings', () => {
        const blessings = generateBlessings(1);
        expect(blessings).toHaveLength(3);
    });

    it('should return unique blessings', () => {
        const blessings = generateBlessings(1);
        const ids = blessings.map(b => b.id);
        const uniqueIds = new Set(ids);
        expect(uniqueIds.size).toBe(3);
    });

    it('should return blessings that exist in the pool', () => {
        const blessings = generateBlessings(1);
        blessings.forEach(blessing => {
            expect(blessing).toHaveProperty('id');
            expect(blessing).toHaveProperty('name');
            expect(blessing).toHaveProperty('description');
            expect(blessing).toHaveProperty('rarity');
            expect(blessing).toHaveProperty('effect');
            expect(blessing).toHaveProperty('icon');
        });
    });

    describe('Blessing Effects', () => {
        const baseStats: Stats = {
            hp: 100, maxHp: 100,
            mp: 50, maxMp: 50,
            attack: 10, defense: 10,
            magic: 10, speed: 10
        };

        it('temporal_might increases attack by 20%', () => {
            // We need to find the blessing first, but generateBlessings is random.
            // Let's call it many times to find it, or mock math.random, or just
            // since BLESSINGS_POOL is not exported, we can just grab it by mocking Math.random.
            // Wait, we can't import BLESSINGS_POOL directly. But we can keep calling until we find it.
            let temporalMight;
            for (let i = 0; i < 100; i++) {
                const blessings = generateBlessings(1);
                temporalMight = blessings.find(b => b.id === 'temporal_might');
                if (temporalMight) break;
            }

            expect(temporalMight).toBeDefined();
            if (temporalMight) {
                const updatedStats = temporalMight.effect(baseStats);
                expect(updatedStats.attack).toBe(12); // 10 * 1.2 = 12
            }
        });

        it('singularity doubles all stats but sets hp and maxHp to 1', () => {
            let singularity;
            for (let i = 0; i < 100; i++) {
                const blessings = generateBlessings(1);
                singularity = blessings.find(b => b.id === 'singularity');
                if (singularity) break;
            }

            expect(singularity).toBeDefined();
            if (singularity) {
                const updatedStats = singularity.effect(baseStats);
                expect(updatedStats.attack).toBe(20);
                expect(updatedStats.defense).toBe(20);
                expect(updatedStats.magic).toBe(20);
                expect(updatedStats.speed).toBe(20);
                expect(updatedStats.hp).toBe(1);
                expect(updatedStats.maxHp).toBe(1);
            }
        });

        it('timeless_vitality increases maxHp and hp by 25%', () => {
             let timelessVitality;
            for (let i = 0; i < 100; i++) {
                const blessings = generateBlessings(1);
                timelessVitality = blessings.find(b => b.id === 'timeless_vitality');
                if (timelessVitality) break;
            }

            expect(timelessVitality).toBeDefined();
            if (timelessVitality) {
                const updatedStats = timelessVitality.effect(baseStats);
                expect(updatedStats.hp).toBe(125);
                expect(updatedStats.maxHp).toBe(125);
            }
        });

        it('applies absorbed card tactical blessings accurately', () => {
            // Arrange
            const vanguard = CARD_TACTICAL_BLESSINGS.find(b => b.id === 'deck_vanguard')!;
            const overclock = CARD_TACTICAL_BLESSINGS.find(b => b.id === 'holographic_overclock')!;
            const gambit = CARD_TACTICAL_BLESSINGS.find(b => b.id === 'starlight_gambit')!;

            // Act
            const vanguardStats = vanguard.effect(baseStats);
            const overclockStats = overclock.effect(baseStats);
            const gambitStats = gambit.effect(baseStats);

            // Assert
            expect(vanguardStats.attack).toBe(12);
            expect(vanguardStats.defense).toBe(11);
            expect(overclockStats.speed).toBe(12);
            expect(overclockStats.magic).toBe(12);
            expect(gambitStats.attack).toBe(14);
            expect(gambitStats.magic).toBe(14);
            expect(gambitStats.maxHp).toBe(120);
            expect(gambitStats.hp).toBe(120);
        });
    });

    describe('getCardDeckRiftSummary (AAA)', () => {
        it('returns empty summary for null, empty, or zero-copy card lists', () => {
            // Arrange
            const zeroCard: MonsterCard = { id: 'slime', monsterName: 'Slime', count: 0, stat: 'attack', value: 0.1 };
            const negCard: MonsterCard = { id: 'bat', monsterName: 'Bat', count: -2, stat: 'speed', value: 0.1 };

            // Act
            const emptySummary = getCardDeckRiftSummary([], false);
            const nullSummary = getCardDeckRiftSummary(null, false);
            const invalidSummary = getCardDeckRiftSummary([zeroCard, negCard], true);

            // Assert
            expect(emptySummary.uniqueCards).toBe(0);
            expect(emptySummary.totalCardCopies).toBe(0);
            expect(emptySummary.dominantStat).toBeNull();
            expect(emptySummary.holographicHpBonusPct).toBe(0);
            expect(nullSummary.uniqueCards).toBe(0);
            expect(invalidSummary.uniqueCards).toBe(0);
            expect(invalidSummary.holographicHpBonusPct).toBe(10);
        });

        it('computes dominant stat and copy count for collected cards', () => {
            // Arrange
            const cards: MonsterCard[] = [
                { id: 'slime', monsterName: 'Slime', count: 3, stat: 'attack', value: 0.1 },
                { id: 'goblin', monsterName: 'Goblin', count: 5, stat: 'defense', value: 0.1 },
                { id: 'orc', monsterName: 'Orc', count: 1, stat: 'attack', value: 0.1 },
            ];

            // Act
            const summary = getCardDeckRiftSummary(cards, true);

            // Assert
            expect(summary.uniqueCards).toBe(3);
            expect(summary.totalCardCopies).toBe(9);
            expect(summary.dominantStat).toBe('defense');
            expect(summary.holographicHpBonusPct).toBe(10);
            expect(summary.deckResonanceLabel).toContain('Defesa');
        });
    });
});
