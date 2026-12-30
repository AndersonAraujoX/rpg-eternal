import { describe, expect, it } from 'vitest';
import { resolveCombatModePresentation } from '../../engine/combatModeLabels';

describe('combatModeLabels (AAA)', () => {
    it('distinguishes Normal World (Chefe Nv.) from Tower of Eternity (Andar)', () => {
        // Arrange & Act
        const world = resolveCombatModePresentation({ towerActive: false, bossLevel: 42, towerFloor: 15 });
        const tower = resolveCombatModePresentation({ towerActive: true, bossLevel: 42, towerFloor: 15 });

        // Assert
        expect(world.mode).toBe('world');
        expect(world.modeName).toBe('Mundo Normal');
        expect(world.progressLabel).toBe('Chefe Nv. 42');
        expect(world.headerBadge).toBe('Mundo · Chefe 42');
        expect(world.roleSummary).toContain('Farm contínuo');

        expect(tower.mode).toBe('tower');
        expect(tower.modeName).toBe('Torre da Eternidade');
        expect(tower.progressLabel).toBe('Andar 15');
        expect(tower.headerBadge).toBe('Torre · Andar 15');
        expect(tower.roleSummary).toContain('Prova de build');
    });

    it('prioritizes tower, then void, then dungeon, then world', () => {
        // Arrange & Act & Assert
        expect(resolveCombatModePresentation({ voidActive: true, bossLevel: 10 }).mode).toBe('void');
        expect(resolveCombatModePresentation({ dungeonActive: true, bossLevel: 10 }).mode).toBe('dungeon');
        expect(resolveCombatModePresentation({ towerActive: true, voidActive: true, dungeonActive: true, towerFloor: 7 }).mode).toBe('tower');
    });

    it('sanitizes invalid, negative, zero, and decimal floor/boss values to >= 1', () => {
        // Arrange & Act
        const invalidWorld = resolveCombatModePresentation({ bossLevel: Number.NaN });
        const negTower = resolveCombatModePresentation({ towerActive: true, towerFloor: -4 });
        const decimalWorld = resolveCombatModePresentation({ bossLevel: 12.9 });

        // Assert
        expect(invalidWorld.progressLabel).toBe('Chefe Nv. 1');
        expect(negTower.progressLabel).toBe('Andar 1');
        expect(decimalWorld.progressLabel).toBe('Chefe Nv. 12');
    });
});
