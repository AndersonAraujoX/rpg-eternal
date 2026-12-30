import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { PortalResetModal } from '../../components/modals/PortalResetModal';
import { INITIAL_BUILDINGS } from '../../data/buildings';
import { INITIAL_HEROES } from '../../engine/initialData';

describe('PortalResetModal melhorias (AAA)', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('deve exibir checklist Mantém vs Reinicia e marcos de Ascensão', () => {
        // Arrange & Act
        render(
            <PortalResetModal
                isOpen
                soulsGained={50}
                currentSouls={100}
                voidAscensions={1}
                onConfirm={vi.fn()}
                onCancel={vi.fn()}
            />
        );

        // Assert
        expect(screen.getByTestId('portal-reset-checklist')).toBeInTheDocument();
        expect(screen.getByText('Você mantém')).toBeInTheDocument();
        expect(screen.getByText('Reinicia')).toBeInTheDocument();
        expect(screen.getByText(/\+50% sobre suas Almas atuais/)).toBeInTheDocument();
        expect(screen.getByText('Ascensão 1')).toBeInTheDocument();
    });

    it('deve permitir preservar Prédios + Herói juntos quando Ascensão >= 1', () => {
        // Arrange
        const onConfirm = vi.fn();
        const buildings = [{ ...INITIAL_BUILDINGS[0], level: 3 }];
        const heroes = [{ ...INITIAL_HEROES[0], unlocked: true, level: 12 }];

        render(
            <PortalResetModal
                isOpen
                voidAscensions={1}
                hasRealityAnchor
                extraBuildingSlots={1}
                buildings={buildings}
                heroes={heroes}
                onConfirm={onConfirm}
                onCancel={vi.fn()}
            />
        );

        // Act
        fireEvent.click(screen.getByTestId('portal-preserve-both'));
        fireEvent.click(screen.getByText(new RegExp(buildings[0].name)));
        fireEvent.click(screen.getByText(new RegExp(heroes[0].name)));
        fireEvent.click(screen.getByText('Atravessar Portal'));
        act(() => {
            vi.advanceTimersByTime(3000);
        });

        // Assert
        expect(onConfirm).toHaveBeenCalledWith([buildings[0].id], heroes[0].id, undefined);
    });
});
