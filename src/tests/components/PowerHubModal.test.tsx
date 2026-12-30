import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PowerHubModal, type PowerHubSummary, type PowerTabId } from '../../components/modals/PowerHubModal';

const defaultSummary: PowerHubSummary = {
    oresCount: 250,
    runesCount: 7,
    essencesCount: 42,
    voidMatter: 120,
    equippedRelicsCount: 2,
    maxRelicsSlots: 3,
};

describe('PowerHubModal', () => {
    it('does not render when isOpen is false', () => {
        // Arrange & Act
        const { container } = render(
            <PowerHubModal
                isOpen={false}
                activeTab="forge"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                summary={defaultSummary}
                renderTab={tab => <div>{tab}</div>}
            />
        );

        // Assert
        expect(container.firstChild).toBeNull();
    });

    it('renders cross-system summary bar and switches tabs via tabs and summary chips', () => {
        // Arrange
        const onSelectTab = vi.fn();
        render(
            <PowerHubModal
                isOpen
                activeTab="forge"
                onSelectTab={onSelectTab}
                onClose={vi.fn()}
                summary={defaultSummary}
                renderTab={(tab: PowerTabId) => <div data-testid="active-content">Conteúdo: {tab}</div>}
            />
        );

        // Assert initial summary bar
        expect(screen.getByTestId('power-summary-bar')).toBeInTheDocument();
        expect(screen.getByTestId('power-chip-forge')).toHaveTextContent('Minérios: 250');
        expect(screen.getByTestId('power-chip-runes')).toHaveTextContent('Runas: 7');
        expect(screen.getByTestId('power-chip-elemental_resonance')).toHaveTextContent('Essências: 42');
        expect(screen.getByTestId('power-chip-void_infusion')).toHaveTextContent('Matéria do Vazio: 120');
        expect(screen.getByTestId('power-chip-relic_chamber')).toHaveTextContent('Relíquias: 2/3');
        expect(screen.getByTestId('active-content')).toHaveTextContent('Conteúdo: forge');

        // Act: switch via tab
        fireEvent.click(screen.getByTestId('power-tab-class_mastery'));
        // Act: switch via summary chip
        fireEvent.click(screen.getByTestId('power-chip-void_infusion'));

        // Assert
        expect(onSelectTab).toHaveBeenNthCalledWith(1, 'class_mastery');
        expect(onSelectTab).toHaveBeenNthCalledWith(2, 'void_infusion');
    });

    it('hides locked tabs and chips when showLockedSystems is false', () => {
        // Arrange & Act
        render(
            <PowerHubModal
                isOpen
                activeTab="class_mastery"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                summary={defaultSummary}
                lockedTabs={{
                    void_infusion: 'Requer 1 Ascensão ou Andar 120 na Torre.',
                    relic_chamber: 'Requer Andar 50 na Torre.',
                }}
                showLockedSystems={false}
                renderTab={tab => <div>{tab}</div>}
            />
        );

        // Assert
        expect(screen.queryByTestId('power-tab-void_infusion')).not.toBeInTheDocument();
        expect(screen.queryByTestId('power-chip-void_infusion')).not.toBeInTheDocument();
        expect(screen.queryByTestId('power-tab-relic_chamber')).not.toBeInTheDocument();
        expect(screen.getByTestId('power-tab-class_mastery')).toBeInTheDocument();
    });

    it('shows locked tabs and chips disabled with requirement tooltip when showLockedSystems is true', () => {
        // Arrange
        const onSelectTab = vi.fn();
        render(
            <PowerHubModal
                isOpen
                activeTab="class_mastery"
                onSelectTab={onSelectTab}
                onClose={vi.fn()}
                summary={defaultSummary}
                lockedTabs={{
                    void_infusion: 'Requer 3 Ascensões do Vazio.',
                }}
                showLockedSystems
                renderTab={tab => <div>{tab}</div>}
            />
        );

        // Act
        const lockedTab = screen.getByTestId('power-tab-void_infusion');
        const lockedChip = screen.getByTestId('power-chip-void_infusion');
        fireEvent.click(lockedTab);
        fireEvent.click(lockedChip);

        // Assert
        expect(lockedTab).toBeDisabled();
        expect(lockedTab).toHaveAttribute('title', 'Requer 3 Ascensões do Vazio.');
        expect(lockedChip).toBeDisabled();
        expect(lockedChip).toHaveAttribute('title', 'Requer 3 Ascensões do Vazio.');
        expect(onSelectTab).not.toHaveBeenCalled();
    });

    it('closes on close button click and Escape key press', () => {
        // Arrange
        const onClose = vi.fn();
        render(
            <PowerHubModal
                isOpen
                activeTab="forge"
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
