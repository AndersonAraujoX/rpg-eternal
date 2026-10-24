import { describe, it, expect } from 'vitest';
import {
    createDungeonGrid,
    movePlayerGrid,
    updateFogOfWar,
    type DungeonGridState
} from '../../engine/tacticalDungeonGrid';

describe('2D Tactical Dungeon Grid Engine (Retro Crawler + Fog of War)', () => {
    describe('createDungeonGrid', () => {
        it('should initialize a bounded grid with entrance at (1,1) and stairs (Happy Path)', () => {
            // Arrange & Act
            const grid = createDungeonGrid(6, 6, 1, () => 0.5);

            // Assert
            expect(grid.width).toBe(6);
            expect(grid.height).toBe(6);
            expect(grid.playerPosition).toEqual({ x: 1, y: 1 });
            expect(grid.tiles[0][0].type).toBe('wall'); // Outer wall
            expect(grid.tiles[1][1].type).toBe('floor');
            expect(grid.tiles[1][1].visited).toBe(true);
            expect(grid.tiles[4][4].type).toBe('stairs_down');
            expect(grid.floorCompleted).toBe(false);
        });

        it('should clamp grid dimensions to minimum 4x4 (Edge Case)', () => {
            // Arrange & Act
            const smallGrid = createDungeonGrid(2, 2, 1);

            // Assert
            expect(smallGrid.width).toBe(4);
            expect(smallGrid.height).toBe(4);
        });
    });

    describe('movePlayerGrid', () => {
        it('should move player to adjacent floor tile and reveal fog of war (Happy Path)', () => {
            // Arrange
            let grid = createDungeonGrid(6, 6, 1);
            // Ensure tile (2, 1) is floor
            grid.tiles[1][2] = { x: 2, y: 1, type: 'floor', explored: true, visited: false, cleared: false };

            // Act
            const { newState, message } = movePlayerGrid(grid, 'right', ['Warrior']);

            // Assert
            expect(newState.playerPosition).toEqual({ x: 2, y: 1 });
            expect(newState.tiles[1][2].visited).toBe(true);
            expect(message).toContain('avançou pelos corredores');
        });

        it('should block movement when hitting a stone wall (Constraint / Edge Case)', () => {
            // Arrange
            let grid = createDungeonGrid(6, 6, 1);
            grid.tiles[1][2] = { x: 2, y: 1, type: 'wall', explored: true, visited: false, cleared: false };

            // Act
            const { newState, message } = movePlayerGrid(grid, 'right');

            // Assert
            expect(newState.playerPosition).toEqual({ x: 1, y: 1 }); // Did not move
            expect(message).toContain('parede de pedra');
        });

        it('should disarm traps without taking damage when Rogue is present (Class Synergy)', () => {
            // Arrange
            let grid = createDungeonGrid(6, 6, 1);
            grid.tiles[1][2] = { x: 2, y: 1, type: 'trap', explored: true, visited: false, cleared: false };

            // Act (Move with Rogue)
            const { newState, message } = movePlayerGrid(grid, 'right', ['Rogue']);

            // Assert
            expect(newState.partyHp).toBe(500); // No damage taken
            expect(message).toContain('Ladino da equipe desarmou');
        });

        it('should deal trap damage to party when no Rogue is present (Edge Case)', () => {
            // Arrange
            let grid = createDungeonGrid(6, 6, 1);
            grid.tiles[1][2] = { x: 2, y: 1, type: 'trap', explored: true, visited: false, cleared: false };

            // Act (Move without Rogue)
            const { newState, message } = movePlayerGrid(grid, 'right', ['Warrior']);

            // Assert
            expect(newState.partyHp).toBeLessThan(500); // Damage taken
            expect(message).toContain('Armadilha ativada');
        });

        it('should complete floor when stepping on stairs_down (Happy Path)', () => {
            // Arrange
            let grid = createDungeonGrid(6, 6, 1);
            grid.tiles[1][2] = { x: 2, y: 1, type: 'stairs_down', explored: true, visited: false, cleared: false };

            // Act
            const { newState, message } = movePlayerGrid(grid, 'right');

            // Assert
            expect(newState.floorCompleted).toBe(true);
            expect(message).toContain('Escadarias para o próximo andar alcançadas');
        });
    });
});
