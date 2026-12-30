import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EconomyHubModal, type EconomyHubSummary, type EconomyTabId } from '../../components/modals/EconomyHubModal';

const defaultSummary: EconomyHubSummary = {
    gold: 12500,
    souls: 45,
    marketTrendLabel: 'Alta Forte',
    marketTrendTone: 'positive',
    affordableOffersCount: 3,
    opportunityText: 'Mercado em Alta: Venda excedentes com bônus!',
};

describe('EconomyHubModal', () => {
    it('does not render when isOpen is false', () => {
        // Arrange & Act
        const { container } = render(
            <EconomyHubModal
                isOpen={false}
                activeTab="shop"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                summary={defaultSummary}
                renderTab={tab => <div>{tab}</div>}
            />
        );

        // Assert
        expect(container.firstChild).toBeNull();
    });

    it('renders top bar indicators and switches between tabs via tabs and chips', () => {
        // Arrange
        const onSelectTab = vi.fn();
        render(
            <EconomyHubModal
                isOpen
                activeTab="shop"
                onSelectTab={onSelectTab}
                onClose={vi.fn()}
                summary={defaultSummary}
                renderTab={(tab: EconomyTabId) => <div data-testid="economy-content">Aba: {tab}</div>}
            />
        );

        // Assert indicators
        expect(screen.getByTestId('economy-summary-bar')).toBeInTheDocument();
        expect(screen.getByTestId('economy-chip-gold')).toHaveTextContent(/Ouro:/);
        expect(screen.getByTestId('economy-chip-souls')).toHaveTextContent('Almas: 45');
        expect(screen.getByTestId('economy-chip-offers')).toHaveTextContent('Ofertas: 3');
        expect(screen.getByTestId('economy-chip-opportunity')).toHaveTextContent('Alta Forte');
        expect(screen.getByTestId('economy-content')).toHaveTextContent('Aba: shop');

        // Act
        fireEvent.click(screen.getByTestId('economy-tab-market'));
        fireEvent.click(screen.getByTestId('economy-chip-souls'));
        fireEvent.click(screen.getByTestId('economy-chip-opportunity'));

        // Assert
        expect(onSelectTab).toHaveBeenNthCalledWith(1, 'market');
        expect(onSelectTab).toHaveBeenNthCalledWith(2, 'shop');
        expect(onSelectTab).toHaveBeenNthCalledWith(3, 'market');
    });

    it('hides locked market tab and opportunity chips when showLockedSystems is false', () => {
        // Arrange & Act
        render(
            <EconomyHubModal
                isOpen
                activeTab="shop"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                summary={defaultSummary}
                lockedTabs={{ market: 'Requer Mercado Central na Vila.' }}
                showLockedSystems={false}
                renderTab={tab => <div>{tab}</div>}
            />
        );

        // Assert
        expect(screen.queryByTestId('economy-tab-market')).not.toBeInTheDocument();
        expect(screen.queryByTestId('economy-chip-offers')).not.toBeInTheDocument();
        expect(screen.queryByTestId('economy-chip-opportunity')).not.toBeInTheDocument();
        expect(screen.getByTestId('economy-tab-shop')).toBeInTheDocument();
    });

    it('shows locked market controls disabled with tooltip when showLockedSystems is true', () => {
        // Arrange
        const onSelectTab = vi.fn();
        render(
            <EconomyHubModal
                isOpen
                activeTab="shop"
                onSelectTab={onSelectTab}
                onClose={vi.fn()}
                summary={defaultSummary}
                lockedTabs={{ market: 'Requer Mercado Central na Vila.' }}
                showLockedSystems
                renderTab={tab => <div>{tab}</div>}
            />
        );

        // Act
        const marketTab = screen.getByTestId('economy-tab-market');
        const opportunityChip = screen.getByTestId('economy-chip-opportunity');
        fireEvent.click(marketTab);
        fireEvent.click(opportunityChip);

        // Assert
        expect(marketTab).toBeDisabled();
        expect(marketTab).toHaveAttribute('title', 'Requer Mercado Central na Vila.');
        expect(opportunityChip).toBeDisabled();
        expect(opportunityChip).toHaveAttribute('title', 'Requer Mercado Central na Vila.');
        expect(onSelectTab).not.toHaveBeenCalled();
    });

    it('closes on close button click and Escape key', () => {
        // Arrange
        const onClose = vi.fn();
        render(
            <EconomyHubModal
                isOpen
                activeTab="shop"
                onSelectTab={vi.fn()}
                onClose={onClose}
                summary={defaultSummary}
                renderTab={tab => <div>{tab}</div>}
            />
        );

        // Act
        fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
        fireEvent.keyDown(window, { key: 'Escape' });

        // Assert
        expect(onClose).toHaveBeenCalledTimes(2);
    });
});
