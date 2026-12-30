import { describe, expect, it } from 'vitest';
import { diagnoseEmpireFlow } from '../../engine/empireFlow';

const b = (id: string, level = 1) => ({ id, level });

describe('empireFlow (AAA)', () => {
    it('identifies Town as the first bottleneck for a brand-new save', () => {
        // Arrange & Act
        const result = diagnoseEmpireFlow({ highestFloor: 1, bossLevel: 1, buildings: [] });

        // Assert
        expect(result.completedCount).toBe(0);
        expect(result.bottleneck.nodeId).toBe('town');
        expect(result.bottleneck.targetDestination).toBe('tower');
        expect(result.nodes.find(n => n.id === 'town')?.status).toBe('bottleneck');
    });

    it('identifies M.E.G. outpost step once Town is open', () => {
        // Arrange & Act
        const needsLevel = diagnoseEmpireFlow({ highestFloor: 15, bossLevel: 15, buildings: [] });
        const readyToBuild = diagnoseEmpireFlow({ highestFloor: 35, bossLevel: 35, buildings: [] });

        // Assert
        expect(needsLevel.bottleneck.nodeId).toBe('backrooms');
        expect(needsLevel.bottleneck.targetDestination).toBe('tower');
        expect(readyToBuild.bottleneck.nodeId).toBe('backrooms');
        expect(readyToBuild.bottleneck.targetDestination).toBe('town');
    });

    it('detects Industry power deficit and missing M.E.G. scrap bottlenecks', () => {
        // Arrange
        const base = {
            highestFloor: 60,
            bossLevel: 60,
            buildings: [b('backrooms_manager'), b('industry')],
            backroomsUnlockedTechs: ['dimensional_science_pack'],
        };

        // Act
        const powerDeficit = diagnoseEmpireFlow({ ...base, industryPowerDeficit: true, scrap: 50 });
        const missingScrap = diagnoseEmpireFlow({ ...base, industryPowerDeficit: false, scrap: 2 });

        // Assert
        expect(powerDeficit.bottleneck.nodeId).toBe('industry');
        expect(powerDeficit.bottleneck.targetDestination).toBe('industry');
        expect(powerDeficit.bottleneck.reason).toMatch(/energia/i);

        expect(missingScrap.bottleneck.nodeId).toBe('backrooms');
        expect(missingScrap.bottleneck.targetDestination).toBe('backrooms');
        expect(missingScrap.bottleneck.reason).toMatch(/Sucata do M\.E\.G\./i);
    });

    it('identifies Galaxy and Starlight progression and reports complete cycle when all Eras are active', () => {
        // Arrange
        const preGalaxy = diagnoseEmpireFlow({
            highestFloor: 80,
            bossLevel: 80,
            buildings: [b('backrooms_manager'), b('industry')],
            scrap: 100,
        });
        const preStarlight = diagnoseEmpireFlow({
            highestFloor: 120,
            bossLevel: 120,
            buildings: [b('backrooms_manager'), b('industry')],
            outerSpaceUnlocked: true,
            scrap: 100,
            starlight: 0,
        });
        const complete = diagnoseEmpireFlow({
            highestFloor: 200,
            bossLevel: 160,
            buildings: [b('backrooms_manager'), b('industry')],
            outerSpaceUnlocked: true,
            scrap: 100,
            starlight: 15,
        });

        // Assert
        expect(preGalaxy.bottleneck.nodeId).toBe('galaxy');
        expect(preStarlight.bottleneck.nodeId).toBe('starlight');
        expect(complete.completedCount).toBe(5);
        expect(complete.bottleneck.severity).toBe('ready');
    });

    it('handles null, undefined, and NaN inputs safely', () => {
        // Arrange & Act & Assert
        expect(diagnoseEmpireFlow(null).bottleneck.nodeId).toBe('town');
        expect(diagnoseEmpireFlow(undefined).nodes).toHaveLength(5);
        expect(diagnoseEmpireFlow({ highestFloor: Number.NaN, scrap: -10 }).bottleneck.nodeId).toBe('town');
        expect(
            diagnoseEmpireFlow({
                highestFloor: Number.POSITIVE_INFINITY,
                bossLevel: -5,
                starlight: Number.POSITIVE_INFINITY,
            }).bottleneck.nodeId
        ).toBe('town');
    });

    it('differentiates Industry research-needed vs ready-to-build and Galaxy push states', () => {
        // Arrange
        const industryNeedsResearch = diagnoseEmpireFlow({
            highestFloor: 35,
            bossLevel: 35,
            buildings: [b('backrooms_manager')],
            backroomsUnlockedTechs: [],
        });
        const industryReadyToBuild = diagnoseEmpireFlow({
            highestFloor: 50,
            bossLevel: 40,
            buildings: [b('backrooms_manager')],
            backroomsUnlockedTechs: [],
        });
        const galaxyNeedsResearch = diagnoseEmpireFlow({
            highestFloor: 80,
            bossLevel: 80,
            buildings: [b('backrooms_manager'), b('industry')],
            scrap: 50,
        });
        const galaxyReadyToPush = diagnoseEmpireFlow({
            highestFloor: 110,
            bossLevel: 100,
            buildings: [b('backrooms_manager'), b('industry')],
            scrap: 50,
        });

        // Assert
        expect(industryNeedsResearch.bottleneck.nodeId).toBe('industry');
        expect(industryNeedsResearch.bottleneck.targetDestination).toBe('backrooms');
        expect(industryReadyToBuild.bottleneck.nodeId).toBe('industry');
        expect(industryReadyToBuild.bottleneck.targetDestination).toBe('town');
        expect(galaxyNeedsResearch.bottleneck.nodeId).toBe('galaxy');
        expect(galaxyNeedsResearch.bottleneck.targetDestination).toBe('backrooms');
        expect(galaxyReadyToPush.bottleneck.nodeId).toBe('galaxy');
        expect(galaxyReadyToPush.bottleneck.targetDestination).toBe('galaxy');
    });
});
