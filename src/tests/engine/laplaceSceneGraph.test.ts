import { describe, it, expect } from 'vitest';
import sceneTreeJson from '../../data/laplaceSceneTree.json';
import {
    LAPLACE_SCENE_TREE,
    getLaplacePhaseVisualTargets,
    listSceneNodeNames,
    type SceneTreeNode,
} from '../../engine/laplaceSceneGraph';
import type { LaplaceDiscoveryPhase } from '../../engine/laplaceDiscovery';

describe('laplaceSceneGraph (AAA)', () => {
    it('contains every required Steam-Era 3D scene graph node and matches laplaceSceneTree.json', () => {
        // Arrange
        const requiredNodes = [
            'LaplaceDiscoveryScene',
            'MainCamera',
            'AmbientLight',
            'CorridorGroup',
            'Floor',
            'Ceiling',
            'LeftWall',
            'RightWall',
            'StoneArches',
            'ChalkEquations',
            'DoorPivot',
            'DoorLeaf',
            'PartyGroup',
            'Scout1',
            'OilLanternMesh',
            'LanternSpotLight',
            'LanternPointLight',
            'Scout2',
            'Scout3',
            'DustParticles',
            'LaplaceGroup',
            'LaplaceBillboard',
            'ContactShadow',
        ];

        // Act
        const tsNames = listSceneNodeNames(LAPLACE_SCENE_TREE);
        const jsonNames = listSceneNodeNames(sceneTreeJson as SceneTreeNode);

        // Assert
        for (const name of requiredNodes) {
            expect(tsNames).toContain(name);
            expect(jsonNames).toContain(name);
        }
        expect(tsNames).toEqual(jsonNames);
        expect(LAPLACE_SCENE_TREE.meta?.era).toBe('steam');
    });

    it('preserves all 3 real RGBA cutout assets on LaplaceBillboard metadata', () => {
        // Arrange
        const laplaceGroup = LAPLACE_SCENE_TREE.children?.find((c) => c.name === 'LaplaceGroup');
        const billboard = laplaceGroup?.children?.find((c) => c.name === 'LaplaceBillboard');

        // Act & Assert
        expect(billboard).toBeDefined();
        expect(billboard?.meta?.transparent).toBe(true);
        expect(billboard?.meta?.alphaTest).toBe(0.05);
        expect(billboard?.meta?.depthWrite).toBe(true);
        expect(billboard?.meta?.surprisedAsset).toBe('src/assets/npc/laplace_meg_surprised_cutout.webp');
        expect(billboard?.meta?.neutralAsset).toBe('src/assets/npc/laplace_meg_cutout.webp');
        expect(billboard?.meta?.happyAsset).toBe('src/assets/npc/laplace_meg_happy_cutout.webp');
    });

    it('progresses camera dolly-in, door opening, lantern, and Laplace silhouette->reveal->recruit across all 5 phases', () => {
        // Arrange
        const phases: LaplaceDiscoveryPhase[] = ['echoes', 'lantern', 'silhouette', 'reveal', 'recruit'];

        // Act
        const targets = phases.map((p) => getLaplacePhaseVisualTargets(p));
        const [echoes, lantern, silhouette, reveal, recruit] = targets;

        // Assert: dolly-in (camera Z strictly decreases across phases)
        expect(echoes.cameraPos[2]).toBeGreaterThan(lantern.cameraPos[2]);
        expect(lantern.cameraPos[2]).toBeGreaterThan(silhouette.cameraPos[2]);
        expect(silhouette.cameraPos[2]).toBeGreaterThan(reveal.cameraPos[2]);
        expect(reveal.cameraPos[2]).toBeGreaterThan(recruit.cameraPos[2]);

        // Assert: echoes -> hidden party & Laplace
        expect(echoes.partyVisible).toBe(false);
        expect(echoes.laplaceVisible).toBe(false);

        // Assert: lantern -> walking scouts + lantern sweep
        expect(lantern.partyVisible).toBe(true);
        expect(lantern.partyWalking).toBe(true);
        expect(lantern.lanternSweep).toBe(true);

        // Assert: silhouette -> dark surprised cutout
        expect(silhouette.laplaceVisible).toBe(true);
        expect(silhouette.laplaceMood).toBe('surprised');
        expect(silhouette.laplaceBrightness).toBeLessThan(0.1);
        expect(silhouette.laplaceOpacity).toBe(0.7);
        expect(silhouette.laplaceScale).toBe(0.9);

        // Assert: reveal -> door opens further, full brightness neutral cutout
        expect(reveal.doorAngleY).toBeGreaterThan(silhouette.doorAngleY);
        expect(reveal.laplaceMood).toBe('neutral');
        expect(reveal.laplaceBrightness).toBe(1);
        expect(reveal.laplaceOpacity).toBe(1);
        expect(reveal.laplaceScale).toBe(1);

        // Assert: recruit -> happy cutout, brightest lantern
        expect(recruit.laplaceMood).toBe('happy');
        expect(recruit.lanternIntensity).toBeGreaterThanOrEqual(reveal.lanternIntensity);
    });

    it('falls back safely to echoes targets for undefined or invalid phase inputs', () => {
        // Arrange & Act
        const fromUndefined = getLaplacePhaseVisualTargets(undefined);
        const fromInvalid = getLaplacePhaseVisualTargets('unknown_phase' as LaplaceDiscoveryPhase);

        // Assert
        expect(fromUndefined.phase).toBe('echoes');
        expect(fromInvalid.phase).toBe('echoes');
    });

    it('handles leaf nodes without children cleanly in listSceneNodeNames', () => {
        // Arrange
        const leaf: SceneTreeNode = { name: 'SingleLeaf', type: 'Mesh' };

        // Act
        const names = listSceneNodeNames(leaf);

        // Assert
        expect(names).toEqual(['SingleLeaf']);
    });
});
