import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { EraMilestoneHudBar } from '../../components/EraMilestoneHudBar';
import type { HudMilestoneSnapshot } from '../../engine/hudMilestone';
import { LAPLACE_THEME_STORAGE_KEY, saveLaplaceThemeSelection } from '../../engine/laplaceTheme';

const baseSnapshot: HudMilestoneSnapshot = {
    eraObjective: {
        era: 'backrooms',
        title: 'Limiar (M.E.G.)',
        requirementText: 'Construir o Posto M.E.G. na Vila',
        progressPct: 60,
        progressLabel: '18/30',
        targetModal: 'town',
        actionLabel: 'Ir à Vila',
    },
    tacticalObjective: {
        advisor: 'laplace',
        title: 'Alerta de Laplace (M.E.G.)',
        detail: 'Equipe precisa de estabilização.',
        targetModal: 'backrooms',
        actionLabel: 'Abrir M.E.G.',
        priority: 'high',
    },
};

describe('EraMilestoneHudBar (AAA)', () => {
    beforeEach(() => {
        window.localStorage.removeItem(LAPLACE_THEME_STORAGE_KEY);
    });

    it('renders Era milestone, progress, and Laplace/Ella tactical objective with direct click navigation', () => {
        // Arrange
        const onNavigate = vi.fn();

        // Act
        render(<EraMilestoneHudBar snapshot={baseSnapshot} onNavigate={onNavigate} />);

        // Assert - content
        expect(screen.getByTestId('hud-era-milestone')).toHaveTextContent('Limiar (M.E.G.)');
        expect(screen.getByTestId('hud-era-milestone')).toHaveTextContent('18/30');
        expect(screen.getByTestId('hud-tactical-objective')).toHaveTextContent('Laplace');
        expect(screen.getByTestId('hud-tactical-objective')).toHaveTextContent('Alerta de Laplace (M.E.G.)');

        // Act - click both direct navigation buttons
        fireEvent.click(screen.getByTestId('hud-era-action-btn'));
        fireEvent.click(screen.getByTestId('hud-tactical-action-btn'));

        // Assert
        expect(onNavigate).toHaveBeenNthCalledWith(1, 'town');
        expect(onNavigate).toHaveBeenNthCalledWith(2, 'backrooms');
    });

    it('renders Ella advisor pill and clamps invalid progress percentage safely', () => {
        // Arrange
        const ellaSnapshot: HudMilestoneSnapshot = {
            eraObjective: {
                ...baseSnapshot.eraObjective,
                progressPct: Number.NaN,
            },
            tacticalObjective: {
                advisor: 'ella',
                title: 'Subir a Torre',
                detail: 'Derrote o próximo chefe.',
                targetModal: 'tower',
                actionLabel: 'Ir à Torre',
                priority: 'medium',
            },
        };

        // Act
        render(<EraMilestoneHudBar snapshot={ellaSnapshot} onNavigate={vi.fn()} />);

        // Assert
        expect(screen.getByTestId('hud-tactical-objective')).toHaveTextContent('Ella');
        expect(screen.getByTestId('hud-tactical-objective')).toHaveTextContent('Subir a Torre');
        expect(screen.queryByTestId('hud-laplace-portrait')).toBeNull();
    });

    it('shows Laplace themed portrait in the HUD and reacts live to theme change events', () => {
        // Arrange
        render(<EraMilestoneHudBar snapshot={baseSnapshot} onNavigate={vi.fn()} backroomsFloor={23} />);
        const portraitContainer = screen.getByTestId('hud-laplace-portrait');
        const initialSrc = (portraitContainer.querySelector('img') as HTMLImageElement).getAttribute('src');
        expect(portraitContainer).toHaveAttribute('data-laplace-theme', 'steampunk');

        // Act
        act(() => {
            saveLaplaceThemeSelection('cyberpunk');
        });

        // Assert
        const updatedSrc = (portraitContainer.querySelector('img') as HTMLImageElement).getAttribute('src');
        expect(portraitContainer).toHaveAttribute('data-laplace-theme', 'cyberpunk');
        expect(updatedSrc).toBeTruthy();
        expect(updatedSrc).not.toBe(initialSrc);
    });
});
