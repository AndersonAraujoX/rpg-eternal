import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { UnlockMilestoneToast } from '../../components/UnlockMilestoneToast';

describe('UnlockMilestoneToast (AAA)', () => {
    it('renders nothing when notice is null', () => {
        // Arrange & Act
        const { container } = render(<UnlockMilestoneToast notice={null} onDismiss={vi.fn()} />);

        // Assert
        expect(container.firstChild).toBeNull();
    });

    it('renders milestone details and triggers onOpenJourney and onDismiss callbacks', () => {
        // Arrange
        const onDismiss = vi.fn();
        const onOpenJourney = vi.fn();

        render(
            <UnlockMilestoneToast
                notice={{
                    id: 'relic_chamber',
                    name: 'Câmara de Relíquias',
                    description: 'Equipe artefatos antigos que alteram as regras do jogo.',
                    eraLabel: 'Vila',
                }}
                onDismiss={onDismiss}
                onOpenJourney={onOpenJourney}
            />
        );

        // Act
        const toast = screen.getByTestId('unlock-milestone-toast');
        fireEvent.click(screen.getByRole('button', { name: /Ver Jornada/i }));
        fireEvent.click(screen.getByRole('button', { name: 'Dispensar' }));

        // Assert
        expect(toast).toHaveTextContent('Novo Marco Desbloqueado');
        expect(toast).toHaveTextContent('Câmara de Relíquias');
        expect(toast).toHaveTextContent('Vila');
        expect(onOpenJourney).toHaveBeenCalledTimes(1);
        expect(onDismiss).toHaveBeenCalledTimes(2);
    });
});
