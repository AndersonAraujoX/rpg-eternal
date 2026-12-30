import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { TowerModal } from '../../components/modals/TowerModal';

describe('TowerModal (AAA)', () => {
    it('renders nothing when isOpen is false', () => {
        // Arrange & Act
        const { container } = render(
            <TowerModal
                isOpen={false}
                onClose={vi.fn()}
                tower={{ active: false, floor: 5, maxFloor: 10 }}
                actions={{ enterTower: vi.fn(), prestigeTower: vi.fn() }}
                starlight={0}
            />
        );

        // Assert
        expect(container.firstChild).toBeNull();
    });

    it('shows clear Mundo Normal vs Torre comparison, updated 1,35x rule, and triggers actions', () => {
        // Arrange
        const enterTower = vi.fn();
        const prestigeTower = vi.fn();
        const onClose = vi.fn();

        render(
            <TowerModal
                isOpen
                onClose={onClose}
                tower={{ active: false, floor: 25, maxFloor: 30 }}
                actions={{ enterTower, prestigeTower }}
                starlight={12}
            />
        );

        // Assert
        const comparison = screen.getByTestId('tower-vs-world-comparison');
        expect(comparison).toHaveTextContent('Mundo Normal (Chefe Nv.)');
        expect(comparison).toHaveTextContent('Farm contínuo, história e recursos');
        expect(comparison).toHaveTextContent('Torre da Eternidade (Andar)');
        expect(comparison).toHaveTextContent('Prova de build e desbloqueio de Eras');
        expect(screen.getByText(/1,35x a vida do anterior/i)).toBeInTheDocument();

        // Act
        fireEvent.click(screen.getByRole('button', { name: /ENTRAR NA TORRE/i }));
        fireEvent.click(screen.getByRole('button', { name: /REINICIAR A TORRE/i }));

        // Assert
        expect(enterTower).toHaveBeenCalledTimes(1);
        expect(prestigeTower).toHaveBeenCalledTimes(1);
        expect(onClose).toHaveBeenCalledTimes(2);
    });
});
