import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PowerHubModal, type PowerHubSummary, type PowerTabId } from '../../components/modals/PowerHubModal';

import type { PowerRecommendation } from '../../engine/powerAdvisor';

const recommendations: PowerRecommendation[] = [
    { id: 'relics', title: 'Slot de Relíquia vazio', reason: 'Motivo 1', estimatedImpactLabel: '+25% de Vida', targetDestination: 'relic_chamber', priority: 30 },
    { id: 'arsenal', title: 'Ligue uma linha do Arsenal Contínuo', reason: 'Motivo 2', estimatedImpactLabel: '+15% de dano', targetDestination: 'arsenal', priority: 20 },
    { id: 'protocols', title: 'Ative um Protocolo de Sinergia', reason: 'Motivo 3', estimatedImpactLabel: '1 slot livre', targetDestination: 'synergy_protocols', priority: 2 },
];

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

    describe('Onde investir agora', () => {
        beforeEach(() => localStorage.clear());

        const renderHub = (props: Partial<React.ComponentProps<typeof PowerHubModal>> = {}) => {
            const onSelectTab = vi.fn();
            const onOpenDestination = vi.fn();
            const view = render(
                <PowerHubModal
                    isOpen activeTab="forge" onSelectTab={onSelectTab} onClose={vi.fn()} summary={defaultSummary}
                    recommendations={recommendations} onOpenDestination={onOpenDestination}
                    renderTab={tab => <div>{tab}</div>} {...props}
                />
            );
            return { ...view, onSelectTab, onOpenDestination };
        };

        it('troca de aba dentro do hub e manda para fora o que não é aba', () => {
            // Arrange
            const { onSelectTab, onOpenDestination } = renderHub();

            // Act
            fireEvent.click(screen.getByRole('button', { name: /^Abrir Relíquias/ }));
            fireEvent.click(screen.getByRole('button', { name: /^Abrir Arsenal/ }));
            fireEvent.click(screen.getByRole('button', { name: /^Abrir Protocolos/ }));

            // Assert
            expect(onSelectTab.mock.calls).toEqual([['relic_chamber']]);
            expect(onOpenDestination.mock.calls).toEqual([['arsenal'], ['synergy_protocols']]);
        });

        it('troca o botão por "Nesta aba" quando a ação é na aba aberta', () => {
            // Arrange & Act
            renderHub({ activeTab: 'relic_chamber' });

            // Assert
            expect(screen.getByTestId('power-advice-relics')).toHaveTextContent('Nesta aba');
            expect(screen.queryByRole('button', { name: /^Abrir Relíquias/ })).not.toBeInTheDocument();
        });

        it('recolhe, mostra só a primeira ação e lembra a escolha', () => {
            // Arrange
            const { unmount } = renderHub();

            // Act
            fireEvent.click(screen.getByRole('button', { name: /Onde investir agora/ }));
            unmount();
            renderHub();

            // Assert
            const toggle = screen.getByRole('button', { name: /Onde investir agora/ });
            expect(toggle).toHaveAttribute('aria-expanded', 'false');
            expect(toggle).toHaveTextContent('Slot de Relíquia vazio');
            expect(screen.queryByTestId('power-advice-arsenal')).not.toBeInTheDocument();
        });

        it('explica quando não há nada a fazer', () => {
            // Arrange & Act
            renderHub({ recommendations: [] });

            // Assert
            expect(screen.getByTestId('power-advisor-empty')).toBeInTheDocument();
        });

        it('separa as abas em Base, Elemental & Vazio e Build, e some com bloco todo bloqueado', () => {
            // Arrange & Act
            renderHub({ lockedTabs: { relic_chamber: 'Requer Andar 50 na Torre.' } });

            // Assert
            const tabsOf = (id: string) => [...screen.getByTestId(`power-group-${id}`).querySelectorAll('[role=tab]')].map(t => t.textContent);
            expect(tabsOf('base')).toEqual(['Forja', 'Maestria']);
            expect(tabsOf('elemental')).toEqual(['Runas', 'Ressonância', 'Infusão']);
            expect(screen.queryByTestId('power-group-build')).not.toBeInTheDocument();
        });
    });
});
