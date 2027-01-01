import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { PetsHubModal } from '../../components/modals/PetsHubModal';
import type { Pet } from '../../engine/types';

const makePet = (overrides: Partial<Pet> = {}): Pet => ({
    id: 'p1',
    name: 'Lobo Ígneo',
    emoji: '🐺',
    rarity: 'rare',
    level: 7,
    xp: 45,
    maxXp: 100,
    element: 'fire',
    assignment: 'combat',
    bonus: '+10% Ataque',
    stats: { hp: 50, maxHp: 50, mp: 0, maxMp: 0, attack: 12, defense: 6, magic: 4, speed: 8 },
    ...overrides,
} as Pet);

const makeBaseProps = (overrides: Record<string, any> = {}) => ({
    isOpen: true,
    activeTab: 'care' as const,
    onSelectTab: vi.fn(),
    onClose: vi.fn(),
    pets: [makePet(), makePet({ id: 'p2', name: 'Coruja Arcana', level: 4, assignment: 'industry' })],
    gold: 10_000,
    souls: 500,
    onFeedGold: vi.fn(),
    onFeedSouls: vi.fn(),
    onAssignPet: vi.fn(),
    breedPets: vi.fn(),
    ...overrides,
});

describe('PetsHubModal (AAA)', () => {
    it('renders nothing when isOpen is false', () => {
        // Arrange & Act
        const { container } = render(<PetsHubModal {...makeBaseProps({ isOpen: false })} />);

        // Assert
        expect(container.firstChild).toBeNull();
    });

    it('shows unified summary, combat XP bar, care actions and switches to breeding tab', () => {
        // Arrange
        const onSelectTab = vi.fn();
        const onFeedGold = vi.fn();
        const onAssignPet = vi.fn();

        render(<PetsHubModal {...makeBaseProps({ onSelectTab, onFeedGold, onAssignPet })} />);

        // Assert - unified summary & combat XP label
        const summary = screen.getByTestId('pets-hub-summary');
        expect(summary).toHaveTextContent('Mascotes: 2');
        expect(summary).toHaveTextContent('Em combate (ganhando XP): 1');
        expect(summary).toHaveTextContent('Maior nível: Nv. 7');
        expect(screen.getByText('XP em combate')).toBeInTheDocument();
        expect(screen.getByText(/Nv\. 7 · 45\/100 XP/)).toBeInTheDocument();

        // Act - feed & assign & open breeding
        fireEvent.click(screen.getByRole('button', { name: /100 Ouro/i }));
        fireEvent.click(screen.getByRole('button', { name: 'Expedição' }));
        fireEvent.click(screen.getByRole('button', { name: /Abrir Fusão de Pets/i }));

        // Assert
        expect(onFeedGold).toHaveBeenCalledWith('p1');
        expect(onAssignPet).toHaveBeenCalledWith('p1', 'expedition');
        expect(onSelectTab).toHaveBeenCalledWith('breeding');
    });

    it('renders Breeding and Gene-Hacking tabs inside the same hub and handles empty pets safely', () => {
        // Arrange
        const { rerender } = render(<PetsHubModal {...makeBaseProps({ activeTab: 'breeding' })} />);

        // Assert - breeding tab content
        expect(screen.getByText(/Funda dois pets para criar uma Quimera poderosa/i)).toBeInTheDocument();

        // Act - switch to genetics tab with empty pet list
        rerender(<PetsHubModal {...makeBaseProps({ activeTab: 'genetics', pets: [] })} />);

        // Assert
        const summary = screen.getByTestId('pets-hub-summary');
        expect(summary).toHaveTextContent('Mascotes: 0');
        expect(summary).toHaveTextContent('Maior nível: Nv. 0');
        expect(screen.getByText(/Sem pets/i)).toBeInTheDocument();
    });

    it('switches hub tabs via header tab buttons, triggers soul feed, auto-feed, and close callback', () => {
        // Arrange
        const onSelectTab = vi.fn();
        const onClose = vi.fn();
        const onFeedSouls = vi.fn();
        const onToggleAutoFeed = vi.fn();

        render(
            <PetsHubModal
                {...makeBaseProps({
                    onSelectTab,
                    onClose,
                    onFeedSouls,
                    onToggleAutoFeed,
                    autoFeedPets: false,
                })}
            />
        );

        // Act
        fireEvent.click(screen.getByTestId('pets-hub-tab-breeding'));
        fireEvent.click(screen.getByTestId('pets-hub-tab-genetics'));
        fireEvent.click(screen.getByRole('button', { name: /100 Almas/i }));
        fireEvent.click(screen.getByRole('button', { name: /Comida automática: Desligada/i }));
        fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));

        // Assert
        expect(onSelectTab).toHaveBeenCalledWith('breeding');
        expect(onSelectTab).toHaveBeenCalledWith('genetics');
        expect(onFeedSouls).toHaveBeenCalledWith('p1');
        expect(onToggleAutoFeed).toHaveBeenCalledTimes(1);
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});
