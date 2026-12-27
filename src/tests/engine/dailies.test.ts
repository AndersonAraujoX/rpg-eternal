import { describe, it, expect } from 'vitest';
import {
    ONE_DAY_MS,
    LOGIN_REWARDS,
    checkDailyReset,
    generateDailyQuests,
    getLoginStreak,
    resolveLoginReward,
    advanceDailyQuests,
    claimDailyQuestReward,
} from '../../engine/dailies';
import type { DailyQuest } from '../../engine/types';

describe('dailies engine (AAA Pattern)', () => {
    describe('checkDailyReset', () => {
        it('should return false within 24h and true at or after 24h', () => {
            // Arrange
            const now = 10 * ONE_DAY_MS;

            // Act & Assert
            expect(checkDailyReset(now - ONE_DAY_MS + 1, now)).toBe(false);
            expect(checkDailyReset(now - ONE_DAY_MS, now)).toBe(true);
            expect(checkDailyReset(now - 2 * ONE_DAY_MS, now)).toBe(true);
        });

        it('should return true for missing or invalid lastReset', () => {
            // Arrange & Act & Assert
            expect(checkDailyReset(0, 1000)).toBe(true);
            expect(checkDailyReset(Number.NaN, 1000)).toBe(true);
        });
    });

    describe('getLoginStreak', () => {
        it('should keep same streak within 24h, increment between 24h-48h, cycle 7->1, and reset after 48h', () => {
            // Arrange
            const now = 10 * ONE_DAY_MS;

            // Act & Assert
            expect(getLoginStreak(now - 1000, 3, now)).toBe(3);
            expect(getLoginStreak(now - ONE_DAY_MS, 3, now)).toBe(4);
            expect(getLoginStreak(now - ONE_DAY_MS, 7, now)).toBe(1);
            expect(getLoginStreak(now - 2 * ONE_DAY_MS, 5, now)).toBe(1);
        });

        it('should return 1 for invalid lastLogin or streak < 1', () => {
            // Arrange & Act & Assert
            expect(getLoginStreak(0, 4, 10 * ONE_DAY_MS)).toBe(1);
            expect(getLoginStreak(9 * ONE_DAY_MS, 0, 10 * ONE_DAY_MS)).toBe(1);
            expect(getLoginStreak(9 * ONE_DAY_MS, Number.NaN, 10 * ONE_DAY_MS)).toBe(1);
        });
    });

    describe('generateDailyQuests', () => {
        it('should generate 3 unique quest types with Portuguese descriptions and zero progress', () => {
            // Arrange
            const fixedNow = 123456;
            const rng = () => 0;

            // Act
            const quests = generateDailyQuests(fixedNow, rng);

            // Assert
            expect(quests).toHaveLength(3);
            const types = new Set(quests.map(q => q.type));
            expect(types.size).toBe(3);
            for (const q of quests) {
                expect(q.current).toBe(0);
                expect(q.claimed).toBe(false);
                expect(q.id).toContain(String(fixedNow));
            }
        });
    });

    describe('resolveLoginReward', () => {
        it('should return matching reward for days 1..7 and fallback to day 1 out of bounds', () => {
            // Arrange & Act & Assert
            for (const reward of LOGIN_REWARDS) {
                expect(resolveLoginReward(reward.day)).toEqual(reward);
            }
            expect(resolveLoginReward(0)).toEqual(LOGIN_REWARDS[0]);
            expect(resolveLoginReward(99)).toEqual(LOGIN_REWARDS[0]);
            expect(resolveLoginReward(Number.NaN)).toEqual(LOGIN_REWARDS[0]);
        });
    });

    describe('advanceDailyQuests', () => {
        it('should increment matching quest progress capped at target and ignore claimed quests', () => {
            // Arrange
            const quests: DailyQuest[] = [
                { id: 'q1', description: 'Kill', type: 'kill', current: 40, target: 50, reward: { type: 'gold', amount: 500 }, claimed: false },
                { id: 'q2', description: 'Mine', type: 'mine', current: 10, target: 50, reward: { type: 'souls', amount: 10 }, claimed: true },
            ];

            // Act
            const updated = advanceDailyQuests(quests, { kill: 25, mine: 20 });

            // Assert
            expect(updated[0].current).toBe(50);
            expect(updated[1].current).toBe(10);
        });

        it('should return same array reference when no positive deltas apply', () => {
            // Arrange
            const quests: DailyQuest[] = [
                { id: 'q1', description: 'Kill', type: 'kill', current: 10, target: 50, reward: { type: 'gold', amount: 500 }, claimed: false },
            ];

            // Act
            const updated = advanceDailyQuests(quests, { kill: 0, craft: -5 });

            // Assert
            expect(updated).toBe(quests);
        });
    });

    describe('claimDailyQuestReward', () => {
        it('should mark completed quest as claimed and return its reward', () => {
            // Arrange
            const quests: DailyQuest[] = [
                { id: 'q1', description: 'Kill', type: 'kill', current: 50, target: 50, reward: { type: 'souls', amount: 20 }, claimed: false },
            ];

            // Act
            const res = claimDailyQuestReward(quests, 'q1');

            // Assert
            expect(res.updatedQuests[0].claimed).toBe(true);
            expect(res.reward).toEqual({ type: 'souls', amount: 20 });
        });

        it('should reject incomplete, already claimed, or missing quests', () => {
            // Arrange
            const quests: DailyQuest[] = [
                { id: 'q1', description: 'Kill', type: 'kill', current: 10, target: 50, reward: { type: 'gold', amount: 500 }, claimed: false },
                { id: 'q2', description: 'Mine', type: 'mine', current: 50, target: 50, reward: { type: 'souls', amount: 10 }, claimed: true },
            ];

            // Act & Assert
            expect(claimDailyQuestReward(quests, 'q1').reward).toBeNull();
            expect(claimDailyQuestReward(quests, 'q2').reward).toBeNull();
            expect(claimDailyQuestReward(quests, 'missing').reward).toBeNull();
            expect(claimDailyQuestReward(quests, '').reward).toBeNull();
        });
    });
});
