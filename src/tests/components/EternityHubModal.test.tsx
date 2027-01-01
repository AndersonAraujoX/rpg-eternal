import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EternityAscensionOverview, EternityHubModal, EternityPortalOverview, type EternitySummary } from '../../components/modals/EternityHubModal';

const baseSummary: EternitySummary = {
    souls: 150,
    divinity: 25,
    voidMatter: 4,
    voidAscensions: 1,
    starlight: 12.5,
};

describe('EternityHubModal (AAA)', () => {
    it('renders all 3 progressive layers, all 6 tabs, and switches tabs cleanly', () => {
        // Arrange
        const onSelectTab = vi.fn();
        const onClose = vi.fn();
        const renderTab = vi.fn((tab) => <div data-testid="active-tab-content">{tab}</div>);

        // Act
        render(
            <EternityHubModal
                isOpen
                activeTab="prestige"
                onSelectTab={onSelectTab}
                onClose={onClose}
                summary={baseSummary}
                renderTab={renderTab}
            />
        );

        // Assert - layers
        expect(screen.getByTestId('eternity-layer-1')).toHaveTextContent('1. Renascer');
        expect(screen.getByTestId('eternity-layer-2')).toHaveTextContent('2. Ascender');
        expect(screen.getByTestId('eternity-layer-3')).toHaveTextContent('3. Luz Estelar');

        // Assert - tabs and summary
        expect(screen.getByTestId('eternity-tab-portal')).toBeEnabled();
        expect(screen.getByTestId('eternity-tab-prestige')).toBeEnabled();
        expect(screen.getByTestId('eternity-tab-void')).toBeEnabled();
        expect(screen.getByTestId('eternity-tab-stars')).toBeEnabled();
        expect(screen.getByTestId('eternity-tab-starlight')).toBeEnabled();
        expect(screen.getByTestId('eternity-summary-bar')).toHaveTextContent('150');
        expect(screen.getByTestId('eternity-summary-bar')).toHaveTextContent('12.50');
        expect(screen.getByTestId('active-tab-content')).toHaveTextContent('prestige');

        // Act - switch tab & close
        fireEvent.click(screen.getByTestId('eternity-tab-starlight'));
        fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));

        // Assert
        expect(onSelectTab).toHaveBeenCalledWith('starlight');
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('shows the next ascension milestone preview and completion message when all milestones are unlocked', () => {
        // Arrange
        const { rerender } = render(
            <EternityHubModal
                isOpen
                activeTab="portal"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                summary={{ ...baseSummary, voidAscensions: 0 }}
                renderTab={() => null}
            />
        );

        // Assert - asc 0
        expect(screen.getByTestId('eternity-next-milestone')).toHaveTextContent('Preservação Dupla');

        // Act - asc 4
        rerender(
            <EternityHubModal
                isOpen
                activeTab="portal"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                summary={{ ...baseSummary, voidAscensions: 4 }}
                renderTab={() => null}
            />
        );

        // Assert - asc 4
        expect(screen.getByTestId('eternity-next-milestone')).toHaveTextContent('Mestre das Doutrinas');

        // Act - asc 5
        rerender(
            <EternityHubModal
                isOpen
                activeTab="portal"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                summary={{ ...baseSummary, voidAscensions: 5 }}
                renderTab={() => null}
            />
        );

        // Assert - asc 5
        expect(screen.getByTestId('eternity-next-milestone')).toHaveTextContent('Todos os marcos de Ascensão ativos.');
    });

    it('hides locked tabs by default and shows disabled locked button when showLockedSystems is true', () => {
        // Arrange
        const onSelectTab = vi.fn();
        const { rerender } = render(
            <EternityHubModal
                isOpen
                activeTab="portal"
                onSelectTab={onSelectTab}
                onClose={vi.fn()}
                summary={baseSummary}
                lockedTabs={{ starlight: 'Requer Andar 180 na Torre.' }}
                showLockedSystems={false}
                renderTab={() => null}
            />
        );

        // Assert - hidden by default
        expect(screen.queryByTestId('eternity-tab-starlight')).toBeNull();
        expect(screen.getByTestId('eternity-layer-3')).toHaveTextContent('Bloqueado nesta fase');

        // Act - dev mode enabled
        rerender(
            <EternityHubModal
                isOpen
                activeTab="portal"
                onSelectTab={onSelectTab}
                onClose={vi.fn()}
                summary={baseSummary}
                lockedTabs={{ starlight: 'Requer Andar 180 na Torre.' }}
                showLockedSystems={true}
                renderTab={() => null}
            />
        );

        const lockedBtn = screen.getByTestId('eternity-tab-starlight');
        fireEvent.click(lockedBtn);

        // Assert - visible, disabled, with tooltip
        expect(lockedBtn).toBeDisabled();
        expect(lockedBtn).toHaveAttribute('title', 'Requer Andar 180 na Torre.');
        expect(onSelectTab).not.toHaveBeenCalled();
    });

    it('returns null when closed and sanitizes NaN/negative summary values', () => {
        // Arrange
        const { container, rerender } = render(
            <EternityHubModal
                isOpen={false}
                activeTab="portal"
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
            <EternityHubModal
                isOpen
                activeTab="portal"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                summary={{
                    souls: Number.NaN,
                    divinity: -10,
                    voidMatter: Number.POSITIVE_INFINITY,
                    voidAscensions: -2,
                    starlight: Number.NaN,
                }}
                renderTab={() => null}
            />
        );

        // Assert - sanitized to zero
        const summaryBar = screen.getByTestId('eternity-summary-bar');
        expect(summaryBar).toHaveTextContent('Almas: 0');
        expect(summaryBar).toHaveTextContent('Divindade: 0');
        expect(summaryBar).toHaveTextContent('Vazio: 0');
        expect(summaryBar).toHaveTextContent('Ascensões: 0');
        expect(summaryBar).toHaveTextContent('Luz Estelar: 0.00');
    });

    it('renders EternityPortalOverview with keep/reset checklist, milestones, and rebirth trigger', () => {
        // Arrange
        const onTriggerRebirth = vi.fn();

        // Act
        render(
            <EternityPortalOverview
                souls={42}
                voidAscensions={2}
                onTriggerRebirth={onTriggerRebirth}
            />
        );

        // Assert
        const checklist = screen.getByTestId('eternity-portal-checklist');
        expect(checklist).toHaveTextContent('Você mantém');
        expect(checklist).toHaveTextContent('Reinicia');
        expect(screen.getByTestId('eternity-milestones-list')).toHaveTextContent('Asc. 1 — Preservação Dupla');
        expect(screen.getByTestId('eternity-milestones-list')).toHaveTextContent('Próximo: Ascensão 3');

        // Act - click trigger
        fireEvent.click(screen.getByTestId('eternity-open-portal-btn'));

        // Assert
        expect(onTriggerRebirth).toHaveBeenCalledTimes(1);
    });
});

describe('EternityAscensionOverview', () => {
    it('só libera a Ascensão no Andar 100 e mostra a recompensa do andar atual', () => {
        const onTriggerAscension = vi.fn();
        const { rerender } = render(<EternityAscensionOverview towerFloor={40} voidAscensions={0} onTriggerAscension={onTriggerAscension} />);
        expect(screen.getByTestId('eternity-open-ascension-btn')).toBeDisabled();

        rerender(<EternityAscensionOverview towerFloor={130} voidAscensions={0} onTriggerAscension={onTriggerAscension} />);
        expect(screen.getByText(/\+13 Matéria do Vazio/)).toBeInTheDocument();
        expect(screen.getByTestId('eternity-ascension-checklist')).toHaveTextContent('Árvore Eterna');
        fireEvent.click(screen.getByTestId('eternity-open-ascension-btn'));
        expect(onTriggerAscension).toHaveBeenCalledTimes(1);
    });
});
