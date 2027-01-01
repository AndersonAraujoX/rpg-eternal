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
                industryInventory={{ processing_unit: 3 }}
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

    it('disables fusion button without Processing Units and shows active badge after fusion', () => {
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

        // Assert - disabled without units
        expect(screen.getByRole('button', { name: /Fundir Cartas \(Unidades de Processamento: 0\/3\)/i })).toBeDisabled();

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

    it('renders planetary expedition banner and resolves floor 3 dilemma before blessings', () => {
        // Arrange
        const resolveRiftEvent = vi.fn();
        const activeFloor3State = {
            active: true,
            floor: 3,
            blessings: [],
            tempHeroes: [
                {
                    id: 'h1',
                    name: 'Guerreiro',
                    emoji: '🛡️',
                    isDead: false,
                    stats: { hp: 80, maxHp: 100, mp: 10, maxMp: 10, attack: 15, defense: 10, magic: 5, speed: 8 },
                } as any,
            ],
            maxFloor: 3,
        };

        // Act
        render(
            <RiftModal
                isOpen
                onClose={vi.fn()}
                riftState={activeFloor3State}
                startRift={vi.fn()}
                selectBlessing={vi.fn()}
                exitRift={vi.fn()}
                gameStats={{}}
                resolveRiftEvent={resolveRiftEvent}
                planetaryExpedition={{
                    sectorId: 'sec-1',
                    sectorName: 'Kepler-42',
                    biome: 'nebula',
                    sectorLevel: 45,
                }}
            />
        );

        // Assert - banner and dilemma panel visible
        expect(screen.getByTestId('rift-planetary-banner')).toHaveTextContent('Kepler-42');
        expect(screen.getByTestId('rift-event-panel')).toHaveTextContent('Fonte Misteriosa');

        // Act - choose an option
        fireEvent.click(screen.getByRole('button', { name: /Beber da água/i }));

        // Assert - event resolved and transitioned to blessing selection
        expect(resolveRiftEvent).toHaveBeenCalledWith(expect.objectContaining({ effect: 'heal' }));
        expect(screen.queryByTestId('rift-event-panel')).toBeNull();
        expect(screen.getByText(/Escolha uma bênção para lutar o andar 3/i)).toBeInTheDocument();
    });
});
