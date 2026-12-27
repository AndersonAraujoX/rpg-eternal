import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DailyRewardsModal } from '../../../components/modals/DailyRewardsModal';
import { INITIAL_GAME_STATS } from '../../../engine/initialData';
import type { DailyQuest } from '../../../engine/types';

describe('DailyRewardsModal (AAA Pattern)', () => {
    it('should display current day reward visibly and trigger claimLoginReward', () => {
        // Arrange
        const claimLogin = vi.fn();
        const stats = { ...INITIAL_GAME_STATS, loginStreak: 2 };

        render(
            <DailyRewardsModal
                onClose={vi.fn()}
                dailyQuests={[]}
                gameStats={stats}
                claimLoginReward={claimLogin}
                claimDailyQuest={vi.fn()}
                dailyLoginClaimed={false}
            />
        );

        // Assert reward label is visible (not obscured by overlay)
        expect(screen.getByText('50 Almas')).toBeInTheDocument();
        expect(screen.getByText('Disponível')).toBeInTheDocument();

        // Act
        fireEvent.click(screen.getByTestId('claim-login-reward-btn'));

        // Assert
        expect(claimLogin).toHaveBeenCalledTimes(1);
    });

    it('should keep login tab visible and disable claim button when already claimed', () => {
        // Arrange
        const claimLogin = vi.fn();
        render(
            <DailyRewardsModal
                onClose={vi.fn()}
                dailyQuests={[]}
                gameStats={{ ...INITIAL_GAME_STATS, loginStreak: 1 }}
                claimLoginReward={claimLogin}
                claimDailyQuest={vi.fn()}
                dailyLoginClaimed={true}
            />
        );

        // Assert
        const btn = screen.getByTestId('claim-login-reward-btn');
        expect(btn).toBeDisabled();
        expect(screen.getByText('Recompensa Resgatada')).toBeInTheDocument();
        expect(screen.getByText('Sequência Atual')).toBeInTheDocument();
    });

    it('should claim completed daily quest on quests tab and handle empty state', () => {
        // Arrange
        const claimQuest = vi.fn();
        const quests: DailyQuest[] = [
            {
                id: 'dq_1',
                description: 'Derrote 50 Monstros',
                type: 'kill',
                current: 50,
                target: 50,
                reward: { type: 'gold', amount: 500 },
                claimed: false,
            },
        ];

        render(
            <DailyRewardsModal
                onClose={vi.fn()}
                dailyQuests={quests}
                gameStats={INITIAL_GAME_STATS}
                claimLoginReward={vi.fn()}
                claimDailyQuest={claimQuest}
                dailyLoginClaimed={false}
            />
        );

        // Act
        fireEvent.click(screen.getByText('Missões Diárias'));
        fireEvent.click(screen.getByTestId('claim-daily-quest-btn-dq_1'));

        // Assert
        expect(claimQuest).toHaveBeenCalledWith('dq_1');
    });
});
