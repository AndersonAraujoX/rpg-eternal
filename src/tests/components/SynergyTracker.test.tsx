import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SynergyTracker } from '../../components/SynergyTracker';
import {
    GLOBAL_SYNERGY_DEFINITIONS,
    aggregateProtocolEffects,
    type GlobalSynergy,
} from '../../engine/globalSynergies';

const makeProtocol = (id: GlobalSynergy['id']): GlobalSynergy => ({
    ...GLOBAL_SYNERGY_DEFINITIONS.find(d => d.id === id)!,
    isActive: true,
});

describe('SynergyTracker', () => {
    it('renders slot counter, impact badges, and toggles protocol selection', () => {
        // Arrange
        const p1 = makeProtocol('protocol_war_banquet');
        const p2 = makeProtocol('protocol_ghost_fleet');
        const onToggleProtocol = vi.fn().mockReturnValue({ nextEquipped: [p1.id, p2.id], changed: true });

        render(
            <SynergyTracker
                activeSynergies={[]}
                globalSynergies={[p1]}
                availableProtocols={[p1, p2]}
                protocolSlotLimit={2}
                protocolEffects={aggregateProtocolEffects([p1])}
                onToggleProtocol={onToggleProtocol}
                onClose={vi.fn()}
            />
        );

        // Assert
        expect(screen.getByTestId('protocol-slot-counter')).toHaveTextContent('1/2 slots');
        expect(screen.getByTestId('protocol-summary-badges')).toHaveTextContent('+18% DPS');
        expect(screen.getByTestId('protocol-toggle-protocol_war_banquet')).toHaveTextContent('Ativo');
        expect(screen.getByTestId('protocol-toggle-protocol_ghost_fleet')).toHaveTextContent('Equipar');

        // Act
        fireEvent.click(screen.getByTestId('protocol-toggle-protocol_ghost_fleet'));

        // Assert
        expect(onToggleProtocol).toHaveBeenCalledWith('protocol_ghost_fleet');
    });

    it('shows inline error when slot toggle is rejected', () => {
        // Arrange
        const p1 = makeProtocol('protocol_war_banquet');
        const p2 = makeProtocol('protocol_ghost_fleet');
        const onToggleProtocol = vi.fn().mockReturnValue({
            nextEquipped: [p1.id],
            changed: false,
            error: 'Limite de 1 slots atingido. Desequipe um protocolo antes.',
        });

        render(
            <SynergyTracker
                activeSynergies={[]}
                globalSynergies={[p1]}
                availableProtocols={[p1, p2]}
                protocolSlotLimit={1}
                onToggleProtocol={onToggleProtocol}
                onClose={vi.fn()}
            />
        );

        // Act
        fireEvent.click(screen.getByTestId('protocol-toggle-protocol_ghost_fleet'));

        // Assert
        expect(screen.getByRole('alert')).toHaveTextContent(/Limite de 1 slots/i);
    });

    it('disables protocol toggle buttons while swap is locked in special combat', () => {
        // Arrange
        const p1 = makeProtocol('protocol_war_banquet');
        const onToggleProtocol = vi.fn();

        render(
            <SynergyTracker
                activeSynergies={[]}
                globalSynergies={[p1]}
                availableProtocols={[p1]}
                protocolSlotLimit={2}
                isProtocolSwapLocked
                onToggleProtocol={onToggleProtocol}
                onClose={vi.fn()}
            />
        );

        // Assert
        expect(screen.getByText(/Troca bloqueada durante combate especial/i)).toBeInTheDocument();
        expect(screen.getByTestId('protocol-toggle-protocol_war_banquet')).toBeDisabled();
    });
});
