import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
    BackroomsQuickGuide,
    getGearUpgradeCost,
    TAB_DESCRIPTIONS,
} from '../../../components/modals/BackroomsQuickGuide';

describe('BackroomsQuickGuide & Helpers (AAA Pattern)', () => {
    describe('BackroomsQuickGuide component', () => {
        it('should show contextual description for the active tab and start expanded on early floors', () => {
            // Arrange & Act
            render(<BackroomsQuickGuide activeTab="exploradores" currentFloor={1} />);

            // Assert
            expect(screen.getByText(/Esquadrão:/i)).toBeInTheDocument();
            expect(screen.getByText(TAB_DESCRIPTIONS.exploradores.summary)).toBeInTheDocument();
            expect(screen.getByTestId('backrooms-quick-guide-steps')).toBeInTheDocument();
            expect(screen.getByTestId('toggle-backrooms-guide').getAttribute('aria-expanded')).toBe('true');
        });

        it('should start collapsed on higher floors and toggle steps visibility on click', () => {
            // Arrange
            render(<BackroomsQuickGuide activeTab="techTree" currentFloor={10} />);

            // Assert initial collapsed state
            expect(screen.getByText(/Tech Tree:/i)).toBeInTheDocument();
            expect(screen.queryByTestId('backrooms-quick-guide-steps')).toBeNull();

            // Act 1: expand
            const toggleBtn = screen.getByTestId('toggle-backrooms-guide');
            fireEvent.click(toggleBtn);

            // Assert 1
            expect(screen.getByTestId('backrooms-quick-guide-steps')).toBeInTheDocument();
            expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');

            // Act 2: collapse
            fireEvent.click(toggleBtn);

            // Assert 2
            expect(screen.queryByTestId('backrooms-quick-guide-steps')).toBeNull();
            expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
        });

        it('should render safe fallback summary for unknown or empty activeTab', () => {
            // Arrange & Act
            render(<BackroomsQuickGuide activeTab="unknown_tab" currentFloor={5} />);

            // Assert
            expect(screen.getByText(/Terminal M\.E\.G\.:/i)).toBeInTheDocument();
            expect(screen.getByTestId('backrooms-quick-guide')).toBeInTheDocument();
        });
    });

    describe('getGearUpgradeCost', () => {
        it('should return expected scrap costs for upgradeable levels 0, 1, and 2', () => {
            // Arrange & Act & Assert
            expect(getGearUpgradeCost(0)).toBe(15);
            expect(getGearUpgradeCost(1)).toBe(30);
            expect(getGearUpgradeCost(2)).toBe(45);
        });

        it('should return null when gear is maxed out or level is invalid', () => {
            // Arrange & Act & Assert
            expect(getGearUpgradeCost(3)).toBeNull();
            expect(getGearUpgradeCost(5)).toBeNull();
            expect(getGearUpgradeCost(-1)).toBeNull();
            expect(getGearUpgradeCost(Number.NaN)).toBeNull();
        });
    });
});
