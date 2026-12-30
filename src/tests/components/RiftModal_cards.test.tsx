import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { RiftModal } from '../../components/modals/RiftModal';
import type { MonsterCard } from '../../engine/types';

const sampleCards: MonsterCard[] = [
    { id: 'slime', monsterName: 'Slime', count: 4, stat: 'attack', value: 0.1 },
    { id: 'golem', monsterName: 'Golem', count: 2, stat: 'defense', value: 0.2 },
];

describe('RiftModal absorbed card synergy (AAA)', () => {
    it('displays deck resonance, collection bonuses, and allows holographic alloy fusion when available', () => {
        // Arrange
        const fuseMechanizedCards = vi.fn();

        // Act
        render(
            <RiftModal
                isOpen
                onClose={vi.fn()}
                riftState={null}
                startRift={vi.fn()}
                selectBlessing={vi.fn()}
                exitRift={vi.fn()}
                gameStats={{ highestRiftFloor: 3 }}
                cards={sampleCards}
                industryInventory={{ Holographic_Alloys: 2 }}
                mechanizedCardsFused={false}
                fuseMechanizedCards={fuseMechanizedCards}
                collectionBonus={{ cardHpBonus: 0.15, cardLootBonus: 0.08 }}
            />
        );

        const panel = screen.getByTestId('rift-deck-resonance');
        const fuseBtn = screen.getByRole('button', { name: /Fundir Cartas/i });
        fireEvent.click(fuseBtn);

        // Assert
        expect(panel).toHaveTextContent('2 carta(s) · 6 cópia(s) · Foco em Ataque');
        expect(panel).toHaveTextContent('HP do Deck: +15%');
        expect(panel).toHaveTextContent('Loot do Deck: +8%');
        expect(fuseBtn).toBeEnabled();
        expect(fuseMechanizedCards).toHaveBeenCalledTimes(1);
    });

    it('disables fusion button without Holographic_Alloys and shows active badge after fusion', () => {
        // Arrange
        const { rerender } = render(
            <RiftModal
                isOpen
                onClose={vi.fn()}
                riftState={null}
                startRift={vi.fn()}
                selectBlessing={vi.fn()}
                exitRift={vi.fn()}
                gameStats={{}}
                cards={[]}
                industryInventory={{}}
                mechanizedCardsFused={false}
                fuseMechanizedCards={vi.fn()}
            />
        );

        // Assert - disabled without alloy
        expect(screen.getByRole('button', { name: /Fundir Cartas \(Liga: 0\/1\)/i })).toBeDisabled();

        // Act - rerender after fusion
        rerender(
            <RiftModal
                isOpen
                onClose={vi.fn()}
                riftState={null}
                startRift={vi.fn()}
                selectBlessing={vi.fn()}
                exitRift={vi.fn()}
                gameStats={{}}
                cards={sampleCards}
                industryInventory={{}}
                mechanizedCardsFused={true}
                fuseMechanizedCards={vi.fn()}
            />
        );

        // Assert - badge active
        expect(screen.getByTestId('rift-holo-active')).toHaveTextContent('HP +10% Ativo');
    });
});
