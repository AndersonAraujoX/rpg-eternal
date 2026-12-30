import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { EmpireFlowPanel } from '../../components/EmpireFlowPanel';

describe('EmpireFlowPanel (AAA)', () => {
    it('renders all 5 empire eras, highlights bottleneck, and triggers navigation CTA', () => {
        // Arrange
        const onNavigate = vi.fn();

        render(
            <EmpireFlowPanel
                input={{
                    highestFloor: 60,
                    bossLevel: 60,
                    buildings: [
                        { id: 'backrooms_manager', level: 1 },
                        { id: 'industry', level: 1 },
                    ],
                    scrap: 0,
                    industryPowerDeficit: false,
                }}
                onNavigate={onNavigate}
            />
        );

        // Assert
        expect(screen.getByTestId('empire-flow-panel')).toHaveTextContent('Fluxo do Império');
        expect(screen.getByTestId('empire-flow-node-town')).toHaveAttribute('data-status', 'active');
        expect(screen.getByTestId('empire-flow-node-backrooms')).toHaveAttribute('data-status', 'bottleneck');
        expect(screen.getByTestId('empire-flow-node-industry')).toHaveAttribute('data-status', 'active');
        expect(screen.getByTestId('empire-flow-node-galaxy')).toHaveAttribute('data-status', 'locked');
        expect(screen.getByTestId('empire-flow-node-starlight')).toHaveAttribute('data-status', 'locked');
        expect(screen.getByTestId('empire-flow-bottleneck')).toHaveTextContent('Falta Sucata do M.E.G.');

        // Act
        fireEvent.click(screen.getByTestId('empire-flow-cta'));

        // Assert
        expect(onNavigate).toHaveBeenCalledWith('backrooms');
    });

    it('handles missing input safely and hides CTA when onNavigate is omitted', () => {
        // Arrange & Act
        render(<EmpireFlowPanel input={null} />);

        // Assert
        expect(screen.getByTestId('empire-flow-bottleneck')).toHaveTextContent('Liberar a Vila');
        expect(screen.queryByTestId('empire-flow-cta')).not.toBeInTheDocument();
    });
});
