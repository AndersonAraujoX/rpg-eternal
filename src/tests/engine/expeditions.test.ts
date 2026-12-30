import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    startExpedition,
    checkExpeditionCompletion,
    claimExpeditionRewards,
    getAvailableExpeditionHeroes,
    getEffectiveExpeditionDuration,
    getUnifiedExpeditionCatalog
} from '../../engine/expeditions';
import type { Expedition, Hero } from '../../engine/types';

describe('expeditions', () => {
    const mockHero1: Hero = {
        id: 'hero1', name: 'Hero 1', class: 'Warrior', emoji: '⚔️', unlocked: true, isDead: false,
        element: 'Fire', assignment: 'none', insanity: 0, level: 1, type: 'hero', stats: {
            hp: 10, maxHp: 10, mp: 0, maxMp: 0, attack: 1, defense: 1, speed: 1, magic: 1
        }
    };

    const mockHero2: Hero = {
        id: 'hero2', name: 'Hero 2', class: 'Mage', emoji: '🧙', unlocked: true, isDead: false,
        element: 'Water', assignment: 'none', insanity: 0, level: 1, type: 'hero', stats: {
            hp: 10, maxHp: 10, mp: 0, maxMp: 0, attack: 1, defense: 1, speed: 1, magic: 1
        }
    };

    describe('startExpedition', () => {
        it('should change assignment to expedition for assigned heroes', () => {
            const exp: Expedition = {
                id: 'exp1', name: 'Expedition 1', description: 'Desc', duration: 60, difficulty: 1,
                rewards: [], heroIds: ['hero1']
            };
            const heroes = [mockHero1, mockHero2];

            const result = startExpedition(exp, heroes);

            expect(result[0].id).toBe('hero1');
            expect(result[0].assignment).toBe('expedition');
            expect(result[1].id).toBe('hero2');
            expect(result[1].assignment).toBe('none'); // Unchanged
        });

        it('should not change anything if no heroes match', () => {
            const exp: Expedition = {
                id: 'exp1', name: 'Expedition 1', description: 'Desc', duration: 60, difficulty: 1,
                rewards: [], heroIds: ['hero3']
            };
            const heroes = [mockHero1, mockHero2];

            const result = startExpedition(exp, heroes);

            expect(result[0].assignment).toBe('none');
            expect(result[1].assignment).toBe('none');
        });
    });

    describe('checkExpeditionCompletion', () => {
        beforeEach(() => {
            vi.useFakeTimers();
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('should return false if expedition has no startTime', () => {
            const exp: Expedition = {
                id: 'exp1', name: 'Expedition 1', description: 'Desc', duration: 60, difficulty: 1,
                rewards: [], heroIds: []
            };

            expect(checkExpeditionCompletion(exp)).toBe(false);
        });

        it('should return false if time elapsed is less than duration', () => {
            const now = 1000000;
            vi.setSystemTime(now);

            const exp: Expedition = {
                id: 'exp1', name: 'Expedition 1', description: 'Desc', duration: 60, difficulty: 1,
                rewards: [], heroIds: [], startTime: now - 59000 // 59 seconds ago
            };

            expect(checkExpeditionCompletion(exp)).toBe(false);
        });

        it('should return true if time elapsed is greater than or equal to duration', () => {
            const now = 1000000;
            vi.setSystemTime(now);

            const exp: Expedition = {
                id: 'exp1', name: 'Expedition 1', description: 'Desc', duration: 60, difficulty: 1,
                rewards: [], heroIds: [], startTime: now - 60000 // 60 seconds ago
            };

            expect(checkExpeditionCompletion(exp)).toBe(true);
        });
    });

    describe('claimExpeditionRewards', () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('should generate rewards within the specified min and max', () => {
            const exp: Expedition = {
                id: 'exp1', name: 'Expedition 1', description: 'Desc', duration: 60, difficulty: 1,
                rewards: [
                    { type: 'gold', min: 10, max: 20 },
                    { type: 'xp', min: 5, max: 5 }
                ], heroIds: []
            };

            const rewards = claimExpeditionRewards(exp);

            expect(rewards.length).toBe(2);

            const goldReward = rewards.find(r => r.type === 'gold');
            expect(goldReward).toBeDefined();
            expect(goldReward!.amount).toBeGreaterThanOrEqual(10);
            expect(goldReward!.amount).toBeLessThanOrEqual(20);

            const xpReward = rewards.find(r => r.type === 'xp');
            expect(xpReward).toBeDefined();
            expect(xpReward!.amount).toBe(5);
        });

        it('should generate minimum rewards when Math.random() is 0', () => {
            vi.spyOn(Math, 'random').mockReturnValue(0);

            const exp: Expedition = {
                id: 'exp1', name: 'Expedition 1', description: 'Desc', duration: 60, difficulty: 1,
                rewards: [
                    { type: 'gold', min: 10, max: 20 }
                ], heroIds: []
            };

            const rewards = claimExpeditionRewards(exp);

            expect(rewards.length).toBe(1);
            expect(rewards[0]).toEqual({ type: 'gold', amount: 10 });
        });

        it('should generate maximum rewards when Math.random() is almost 1', () => {
            vi.spyOn(Math, 'random').mockReturnValue(0.99999999);

            const exp: Expedition = {
                id: 'exp1', name: 'Expedition 1', description: 'Desc', duration: 60, difficulty: 1,
                rewards: [
                    { type: 'gold', min: 10, max: 20 }
                ], heroIds: []
            };

            const rewards = claimExpeditionRewards(exp);

            expect(rewards.length).toBe(1);
            expect(rewards[0]).toEqual({ type: 'gold', amount: 20 });
        });

        it('should not include rewards with 0 amount', () => {
            const exp: Expedition = {
                id: 'exp1', name: 'Expedition 1', description: 'Desc', duration: 60, difficulty: 1,
                rewards: [
                    { type: 'gold', min: 0, max: 0 }
                ], heroIds: []
            };

            const rewards = claimExpeditionRewards(exp);

            expect(rewards.length).toBe(0);
        });

        it('should return empty array if expedition has no rewards', () => {
            const exp: Expedition = {
                id: 'exp1', name: 'Expedition 1', description: 'Desc', duration: 60, difficulty: 1,
                rewards: [], heroIds: []
            };

            const rewards = claimExpeditionRewards(exp);

            expect(rewards.length).toBe(0);
            expect(rewards).toEqual([]);
        });

        it('should not include rewards with negative amount', () => {
            const exp: Expedition = {
                id: 'exp1', name: 'Expedition 1', description: 'Desc', duration: 60, difficulty: 1,
                rewards: [
                    { type: 'gold', min: -10, max: -5 }
                ], heroIds: []
            };

            const rewards = claimExpeditionRewards(exp);

            expect(rewards.length).toBe(0);
        });
    });

    describe('getAvailableExpeditionHeroes', () => {
        it('should return unlocked living idle heroes sorted by attack descending', () => {
            // Arrange
            const weakIdle: Hero = { ...mockHero1, id: 'h_weak', stats: { ...mockHero1.stats, attack: 10 } };
            const strongIdle: Hero = { ...mockHero2, id: 'h_strong', stats: { ...mockHero2.stats, attack: 95 } };
            const busyMine: Hero = { ...mockHero1, id: 'h_mine', assignment: 'mine', stats: { ...mockHero1.stats, attack: 500 } };
            const busyCombat: Hero = { ...mockHero1, id: 'h_combat', assignment: 'combat', stats: { ...mockHero1.stats, attack: 500 } };
            const busyExpedition: Hero = { ...mockHero1, id: 'h_exp', assignment: 'expedition', stats: { ...mockHero1.stats, attack: 500 } };
            const busyOffice: Hero = { ...mockHero1, id: 'h_office', assignment: 'office', stats: { ...mockHero1.stats, attack: 500 } };
            const deadHero: Hero = { ...mockHero1, id: 'h_dead', isDead: true, stats: { ...mockHero1.stats, attack: 500 } };
            const lockedHero: Hero = { ...mockHero1, id: 'h_locked', unlocked: false, stats: { ...mockHero1.stats, attack: 500 } };

            // Act
            const result = getAvailableExpeditionHeroes([weakIdle, busyMine, busyCombat, busyExpedition, busyOffice, deadHero, lockedHero, strongIdle]);

            // Assert
            expect(result.map(h => h.id)).toEqual(['h_strong', 'h_weak']);
        });

        it('should return empty array for empty or null-like input', () => {
            // Arrange / Act / Assert
            expect(getAvailableExpeditionHeroes([])).toEqual([]);
            expect(getAvailableExpeditionHeroes(null as unknown as Hero[])).toEqual([]);
        });
    });

    describe('getEffectiveExpeditionDuration', () => {
        it('should apply reduction accurately for happy path', () => {
            // Arrange & Act
            const result = getEffectiveExpeditionDuration(300, 0.2);

            // Assert
            expect(result).toBe(240);
        });

        it('should clamp negative reduction to 0 and excessive reduction to 0.9 with 10s minimum', () => {
            // Arrange & Act & Assert
            expect(getEffectiveExpeditionDuration(300, -0.5)).toBe(300);
            expect(getEffectiveExpeditionDuration(300, 1.5)).toBe(30);
            expect(getEffectiveExpeditionDuration(15, 0.9)).toBe(10);
            expect(getEffectiveExpeditionDuration(Number.NaN, Number.NaN)).toBe(10);
        });
    });

    describe('getUnifiedExpeditionCatalog', () => {
        it('should unlock guild expeditions when player has a guild', () => {
            // Arrange & Act
            const catalog = getUnifiedExpeditionCatalog(true);

            // Assert
            expect(catalog.field.length).toBeGreaterThan(0);
            expect(catalog.guild.length).toBeGreaterThan(0);
            expect(catalog.guildLocked).toBe(false);
        });

        it('should lock guild expeditions when player has no guild', () => {
            // Arrange & Act
            const catalog = getUnifiedExpeditionCatalog(false);

            // Assert
            expect(catalog.field.length).toBeGreaterThan(0);
            expect(catalog.guild.length).toBeGreaterThan(0);
            expect(catalog.guildLocked).toBe(true);
        });
    });
});
