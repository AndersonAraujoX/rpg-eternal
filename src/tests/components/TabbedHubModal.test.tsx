import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { TabbedHubModal } from '../../components/modals/TabbedHubModal';

describe('TabbedHubModal', () => {
    it('renderiza título, abas e conteúdo da aba ativa', () => {
        // Arrange
        render(
            <TabbedHubModal
                isOpen
                title="Diário de Aventura"
                subtitle="Missões e títulos"
                testIdPrefix="journal-hub"
                tabs={[
                    { id: 'quests', label: 'Missões' },
                    { id: 'daily', label: 'Diárias' }
                ]}
                activeTab="quests"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                renderTab={(tab) => <div data-testid={`content-${tab}`}>{tab}</div>}
            />
        );

        // Assert
        expect(screen.getByText('Diário de Aventura')).toBeInTheDocument();
        expect(screen.getByTestId('journal-hub-tab-quests')).toBeInTheDocument();
        expect(screen.getByTestId('journal-hub-tab-daily')).toBeInTheDocument();
        expect(screen.getByTestId('content-quests')).toBeInTheDocument();
    });

    it('chama onSelectTab ao trocar de aba e onClose ao fechar', () => {
        // Arrange
        const onSelectTab = vi.fn();
        const onClose = vi.fn();

        render(
            <TabbedHubModal
                isOpen
                title="Códice"
                testIdPrefix="codex-hub"
                tabs={[
                    { id: 'leaderboard', label: 'Rank' },
                    { id: 'stats', label: 'Status' }
                ]}
                activeTab="leaderboard"
                onSelectTab={onSelectTab}
                onClose={onClose}
                renderTab={() => <div />}
            />
        );

        // Act
        fireEvent.click(screen.getByTestId('codex-hub-tab-stats'));
        fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));

        // Assert
        expect(onSelectTab).toHaveBeenCalledWith('stats');
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('não renderiza quando isOpen é false', () => {
        // Arrange
        const { container } = render(
            <TabbedHubModal
                isOpen={false}
                title="Oculto"
                tabs={[{ id: 'a', label: 'A' }]}
                activeTab="a"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                renderTab={() => <div>x</div>}
            />
        );

        // Assert
        expect(container.firstChild).toBeNull();
    });
});
