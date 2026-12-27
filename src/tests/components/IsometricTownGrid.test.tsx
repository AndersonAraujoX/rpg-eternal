import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { IsometricTownGrid } from '../../components/IsometricTownGrid';
import type { Building } from '../../engine/types';

function makeBuilding(id: string, name: string, level: number, placed = false, x?: number, y?: number): Building {
    return {
        id,
        name,
        description: '',
        emoji: '🏠',
        level,
        cost: 100,
        width: 1,
        height: 1,
        placed,
        x,
        y,
        effect: { type: 'gold', value: 0 },
    } as Building;
}

describe('IsometricTownGrid - Town NPCs (AAA Pattern)', () => {
    beforeEach(() => {
        vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
        vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should render strolling citizen NPCs scaled by population and buildings', () => {
        // Arrange
        const buildings = [
            makeBuilding('town_hall', 'Prefeitura', 1, true, 0, 0),
            makeBuilding('forge_workshop', 'Forja', 2, true, 2, 0),
        ];

        // Act
        render(
            <IsometricTownGrid
                buildings={buildings}
                gold={1000}
                selectedBuildingId={null}
                placeBuilding={vi.fn()}
                onTileClick={vi.fn()}
                onBuildingClick={vi.fn()}
                population={605}
            />
        );

        // Assert
        const npcs = screen.getAllByTestId(/^town-npc-citizen-/);
        expect(npcs.length).toBe(9);
        expect(screen.getByRole('button', { name: /Conversar com Ferreiro/i })).toBeInTheDocument();
    });

    it('should display a dialogue bubble when clicking a citizen NPC', () => {
        // Arrange
        render(
            <IsometricTownGrid
                buildings={[makeBuilding('town_hall', 'Prefeitura', 1, true, 0, 0)]}
                gold={500}
                selectedBuildingId={null}
                placeBuilding={vi.fn()}
                onTileClick={vi.fn()}
                onBuildingClick={vi.fn()}
                population={100}
            />
        );

        // Act
        const npc = screen.getAllByTestId(/^town-npc-citizen-/)[0];
        const id = npc.getAttribute('data-testid')!.replace('town-npc-', '');
        expect(screen.queryByTestId(`town-npc-bubble-${id}`)).toBeNull();
        fireEvent.click(npc);

        // Assert
        const bubble = screen.getByTestId(`town-npc-bubble-${id}`);
        expect(bubble).toBeInTheDocument();
        expect(bubble.textContent?.length).toBeGreaterThan(0);
    });
});
