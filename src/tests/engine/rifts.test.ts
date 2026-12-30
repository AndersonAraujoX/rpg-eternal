import { describe, it, expect } from 'vitest';
import {
    CARD_TACTICAL_BLESSINGS,
    RIFT_EVENTS_POOL,
    ROGUELIKE_RELIC_BLESSINGS,
    generateBlessings,
    getCardDeckRiftSummary,
    getRiftEventForFloor,
    pickRandomRelicBlessing,
} from '../../engine/rifts';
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

    describe('Migrated Roguelike Relics & Dilemma Events (AAA)', () => {
        const baseStats: Stats = {
            hp: 60, maxHp: 100,
            mp: 20, maxMp: 50,
            attack: 20, defense: 10,
            magic: 15, speed: 10
        };

        it('applies migrated temporary relic stat effects accurately', () => {
            // Arrange
            const sword = ROGUELIKE_RELIC_BLESSINGS.find(r => r.id === 'relic_rusty_sword')!;
            const shield = ROGUELIKE_RELIC_BLESSINGS.find(r => r.id === 'relic_iron_shield')!;
            const wand = ROGUELIKE_RELIC_BLESSINGS.find(r => r.id === 'relic_magic_wand')!;
            const ring = ROGUELIKE_RELIC_BLESSINGS.find(r => r.id === 'relic_life_ring')!;
            const hood = ROGUELIKE_RELIC_BLESSINGS.find(r => r.id === 'relic_ninja_hood')!;
            const clover = ROGUELIKE_RELIC_BLESSINGS.find(r => r.id === 'relic_clover')!;
            const feather = ROGUELIKE_RELIC_BLESSINGS.find(r => r.id === 'relic_phoenix_feather')!;

            // Act
            const afterSword = sword.effect(baseStats);
            const afterShield = shield.effect(baseStats);
            const afterWand = wand.effect(baseStats);
            const afterRing = ring.effect(baseStats);
            const afterHood = hood.effect(baseStats);
            const afterClover = clover.effect(baseStats);
            const afterFeather = feather.effect(baseStats);

            // Assert
            expect(ROGUELIKE_RELIC_BLESSINGS.every(r => r.source === 'relic')).toBe(true);
            expect(afterSword.attack).toBe(28);
            expect(afterShield.defense).toBe(16);
            expect(afterWand.magic).toBe(18);
            expect(afterWand.maxMp).toBe(60);
            expect(afterWand.mp).toBe(30);
            expect(afterRing.maxHp).toBe(120);
            expect(afterRing.hp).toBe(84);
            expect(afterHood.speed).toBe(12);
            expect(afterClover.attack).toBe(24);
            expect(afterClover.speed).toBe(11);
            expect(afterFeather.maxHp).toBe(135);
            expect(afterFeather.hp).toBe(135);
        });

        it('returns dilemma events only on positive multiples of 3 and cycles deterministically', () => {
            // Arrange & Act & Assert
            expect(getRiftEventForFloor(0)).toBeNull();
            expect(getRiftEventForFloor(-3)).toBeNull();
            expect(getRiftEventForFloor(Number.NaN)).toBeNull();
            expect(getRiftEventForFloor(1)).toBeNull();
            expect(getRiftEventForFloor(2)).toBeNull();
            expect(getRiftEventForFloor(4)).toBeNull();
            expect(getRiftEventForFloor(3)?.id).toBe(RIFT_EVENTS_POOL[0].id);
            expect(getRiftEventForFloor(6)?.id).toBe(RIFT_EVENTS_POOL[1].id);
            expect(getRiftEventForFloor(9)?.id).toBe(RIFT_EVENTS_POOL[2].id);
            expect(getRiftEventForFloor(12)?.id).toBe(RIFT_EVENTS_POOL[0].id);
        });

        it('clamps pickRandomRelicBlessing safely for out-of-range or NaN random values', () => {
            // Arrange & Act
            const low = pickRandomRelicBlessing(() => -5);
            const high = pickRandomRelicBlessing(() => 1.9);
            const nan = pickRandomRelicBlessing(() => Number.NaN);

            // Assert
            expect(low.id).toBe(ROGUELIKE_RELIC_BLESSINGS[0].id);
            expect(high.id).toBe(ROGUELIKE_RELIC_BLESSINGS[ROGUELIKE_RELIC_BLESSINGS.length - 1].id);
            expect(nan.id).toBe(ROGUELIKE_RELIC_BLESSINGS[0].id);
        });
    });
});
