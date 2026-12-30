import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
    IncursionsHubModal,
    IncursionsDungeonLobby,
    type IncursionsSummary,
} from '../../components/modals/IncursionsHubModal';

const baseSummary: IncursionsSummary = {
    keys: 3,
    dungeonTokens: 45,
    highestRiftFloor: 18,
    riftFragments: 120,
    dungeonActive: true,
    riftActive: false,
};

describe('IncursionsHubModal (AAA)', () => {
    it('renders all 3 modes with reward highlights, summary bar, and switches tabs cleanly', () => {
        // Arrange
        const onSelectTab = vi.fn();
        const onClose = vi.fn();
        const renderTab = vi.fn((tab) => <div data-testid="active-incursion-content">{tab}</div>);

        // Act
        render(
            <IncursionsHubModal
                isOpen
                activeTab="rifts"
                onSelectTab={onSelectTab}
                onClose={onClose}
                summary={baseSummary}
                renderTab={renderTab}
            />
        );

        // Assert - mode cards and reward highlights
        const riftsCard = screen.getByTestId('incursion-tab-rifts');
        const dungeonCard = screen.getByTestId('incursion-tab-dungeon');
        const masteryCard = screen.getByTestId('incursion-tab-mastery');
        expect(riftsCard).toHaveTextContent('Bênçãos · Fragmentos · Combustível Espacial');
        expect(dungeonCard).toHaveTextContent('Chaves · Baús · Tesouros · Fichas');
        expect(masteryCard).toHaveTextContent('Visão · XP · Saque · Desarme');

        // Assert - summary bar
        const summary = screen.getByTestId('incursions-summary-bar');
        expect(summary).toHaveTextContent('Chaves: 3');
        expect(summary).toHaveTextContent('Fichas: 45');
        expect(summary).toHaveTextContent('Recorde Fenda: 18');
        expect(summary).toHaveTextContent('Frag. Fenda: 120');
        expect(summary).toHaveTextContent('Masmorra Ativa');
        expect(screen.getByTestId('active-incursion-content')).toHaveTextContent('rifts');

        // Act - switch tab & close
        fireEvent.click(dungeonCard);
        fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));

        // Assert
        expect(onSelectTab).toHaveBeenCalledWith('dungeon');
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('hides locked modes by default and shows disabled locked card when showLockedSystems is true', () => {
        // Arrange
        const onSelectTab = vi.fn();
        const { rerender } = render(
            <IncursionsHubModal
                isOpen
                activeTab="dungeon"
                onSelectTab={onSelectTab}
                onClose={vi.fn()}
                summary={baseSummary}
                lockedTabs={{ rifts: 'Requer Andar 120 na Torre.' }}
                showLockedSystems={false}
                renderTab={() => null}
            />
        );

        // Assert - hidden by default
        expect(screen.queryByTestId('incursion-tab-rifts')).toBeNull();

        // Act - dev mode enabled
        rerender(
            <IncursionsHubModal
                isOpen
                activeTab="dungeon"
                onSelectTab={onSelectTab}
                onClose={vi.fn()}
                summary={baseSummary}
                lockedTabs={{ rifts: 'Requer Andar 120 na Torre.' }}
                showLockedSystems={true}
                renderTab={() => null}
            />
        );

        const lockedBtn = screen.getByTestId('incursion-tab-rifts');
        fireEvent.click(lockedBtn);

        // Assert
        expect(lockedBtn).toBeDisabled();
        expect(lockedBtn).toHaveAttribute('title', 'Requer Andar 120 na Torre.');
        expect(onSelectTab).not.toHaveBeenCalled();
    });

    it('returns null when closed and sanitizes NaN/negative summary values', () => {
        // Arrange
        const { container, rerender } = render(
            <IncursionsHubModal
                isOpen={false}
                activeTab="rifts"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                summary={baseSummary}
                renderTab={() => <div>content</div>}
            />
        );

        // Assert - closed
        expect(container.firstChild).toBeNull();

        // Act - reopen with invalid numbers
        rerender(
            <IncursionsHubModal
                isOpen
                activeTab="rifts"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                summary={{
                    keys: Number.NaN,
                    dungeonTokens: -5,
                    highestRiftFloor: Number.POSITIVE_INFINITY,
                    riftFragments: -20,
                    dungeonActive: false,
                    riftActive: false,
                }}
                renderTab={() => null}
            />
        );

        // Assert - sanitized to zero
        const summary = screen.getByTestId('incursions-summary-bar');
        expect(summary).toHaveTextContent('Chaves: 0');
        expect(summary).toHaveTextContent('Fichas: 0');
        expect(summary).toHaveTextContent('Recorde Fenda: 0');
        expect(summary).toHaveTextContent('Frag. Fenda: 0');
    });

    it('IncursionsDungeonLobby disables enter without keys and triggers actions when available', () => {
        // Arrange
        const onEnterDungeon = vi.fn();
        const onOpenTactical = vi.fn();
        const { rerender } = render(
            <IncursionsDungeonLobby
                keys={0}
                onEnterDungeon={onEnterDungeon}
                onOpenTactical={onOpenTactical}
            />
        );

        // Assert - disabled with 0 keys
        expect(screen.getByTestId('incursions-enter-dungeon-btn')).toBeDisabled();

        // Act - rerender with keys
        rerender(
            <IncursionsDungeonLobby
                keys={2}
                onEnterDungeon={onEnterDungeon}
                onOpenTactical={onOpenTactical}
            />
        );

        fireEvent.click(screen.getByTestId('incursions-enter-dungeon-btn'));
        fireEvent.click(screen.getByTestId('incursions-open-tactical-btn'));

        // Assert
        expect(onEnterDungeon).toHaveBeenCalledTimes(1);
        expect(onOpenTactical).toHaveBeenCalledTimes(1);
    });
});
