import type { LaplaceDiscoveryPhase } from './laplaceDiscovery';
import type { LaplaceMood } from './megLaplace';

export type SceneNodeKind =
    | 'Scene'
    | 'PerspectiveCamera'
    | 'AmbientLight'
    | 'Group'
    | 'Mesh'
    | 'SpotLight'
    | 'PointLight'
    | 'Points'
    | 'Billboard';

export interface SceneTreeNode {
    name: string;
    type: SceneNodeKind;
    position?: [number, number, number];
    rotation?: [number, number, number];
    scale?: [number, number, number];
    meta?: Record<string, string | number | boolean>;
    children?: SceneTreeNode[];
}

export interface LaplacePhaseVisualTargets {
    phase: LaplaceDiscoveryPhase;
    cameraPos: [number, number, number];
    cameraLookAt: [number, number, number];
    partyPosZ: number;
    partyVisible: boolean;
    partyWalking: boolean;
    lanternIntensity: number;
    lanternSweep: boolean;
    lanternTarget: [number, number, number];
    doorAngleY: number;
    chalkOpacity: number;
    dustOpacity: number;
    laplaceVisible: boolean;
    laplaceBrightness: number;
    laplaceOpacity: number;
    laplaceScale: number;
    laplaceMood: LaplaceMood;
    shadowOpacity: number;
}

export const LAPLACE_SCENE_TREE: SceneTreeNode = {
    name: 'LaplaceDiscoveryScene',
    type: 'Scene',
    meta: { background: '#141210', fogColor: '#171412', fogDensity: 0.085, era: 'steam' },
    children: [
        { name: 'MainCamera', type: 'PerspectiveCamera', position: [0, 1.65, 6.2] },
        { name: 'AmbientLight', type: 'AmbientLight', meta: { color: '#44403c', intensity: 0.45 } },
        {
            name: 'CorridorGroup',
            type: 'Group',
            children: [
                { name: 'Floor', type: 'Mesh', position: [0, 0, -2], meta: { color: '#171412' } },
                { name: 'Ceiling', type: 'Mesh', position: [0, 4.2, -2], meta: { color: '#0c0a09' } },
                { name: 'LeftWall', type: 'Mesh', position: [-3.2, 2.1, -2], meta: { color: '#292524' } },
                { name: 'RightWall', type: 'Mesh', position: [3.2, 2.1, -2], meta: { color: '#292524' } },
                { name: 'StoneArches', type: 'Group', meta: { count: 4 } },
                { name: 'ChalkEquations', type: 'Group', meta: { formulas: 'Σ(x)=Δt | Andar XX | ∂ψ/∂t | Arco VII' } },
                { name: 'DoorPivot', type: 'Group', position: [0.35, 0, -6.4], children: [{ name: 'DoorLeaf', type: 'Mesh' }] },
            ],
        },
        {
            name: 'PartyGroup',
            type: 'Group',
            position: [-1.2, 0, 4.4],
            children: [
                {
                    name: 'Scout1',
                    type: 'Group',
                    position: [0.55, 0, 0],
                    children: [
                        { name: 'OilLanternMesh', type: 'Mesh', position: [0.42, 1.35, -0.35], meta: { color: '#fbbf24' } },
                        { name: 'LanternSpotLight', type: 'SpotLight', position: [0.42, 1.35, -0.4], meta: { color: '#fbbf24' } },
                        { name: 'LanternPointLight', type: 'PointLight', position: [0.42, 1.35, -0.3], meta: { color: '#f59e0b' } },
                    ],
                },
                { name: 'Scout2', type: 'Group', position: [-0.25, 0, 0.45] },
                { name: 'Scout3', type: 'Group', position: [-0.85, 0, 0.9] },
            ],
        },
        { name: 'DustParticles', type: 'Points', meta: { count: 70, color: '#fde68a' } },
        {
            name: 'LaplaceGroup',
            type: 'Group',
            position: [0.95, 0, -5.2],
            children: [
                {
                    name: 'LaplaceBillboard',
                    type: 'Billboard',
                    position: [0, 1.38, 0],
                    meta: {
                        transparent: true,
                        alphaTest: 0.05,
                        depthWrite: true,
                        surprisedAsset: 'src/assets/npc/laplace_meg_surprised_cutout.webp',
                        neutralAsset: 'src/assets/npc/laplace_meg_cutout.webp',
                        happyAsset: 'src/assets/npc/laplace_meg_happy_cutout.webp',
                    },
                },
                { name: 'ContactShadow', type: 'Mesh', position: [0, 0.02, 0] },
            ],
        },
    ],
};

const PHASE_VISUAL_TARGETS: Record<LaplaceDiscoveryPhase, LaplacePhaseVisualTargets> = {
    echoes: {
        phase: 'echoes',
        cameraPos: [0, 1.7, 6.4],
        cameraLookAt: [0.2, 1.35, -5.2],
        partyPosZ: 7.4,
        partyVisible: false,
        partyWalking: false,
        lanternIntensity: 0.4,
        lanternSweep: false,
        lanternTarget: [0.2, 1.4, -5.2],
        doorAngleY: 0.35,
        chalkOpacity: 0.05,
        dustOpacity: 0.0,
        laplaceVisible: false,
        laplaceBrightness: 0.02,
        laplaceOpacity: 0.0,
        laplaceScale: 0.9,
        laplaceMood: 'surprised',
        shadowOpacity: 0.0,
    },
    lantern: {
        phase: 'lantern',
        cameraPos: [-0.15, 1.65, 5.4],
        cameraLookAt: [0.3, 1.35, -5.2],
        partyPosZ: 2.8,
        partyVisible: true,
        partyWalking: true,
        lanternIntensity: 18,
        lanternSweep: true,
        lanternTarget: [-1.2, 1.6, -4.5],
        doorAngleY: 0.42,
        chalkOpacity: 0.65,
        dustOpacity: 0.55,
        laplaceVisible: false,
        laplaceBrightness: 0.02,
        laplaceOpacity: 0.0,
        laplaceScale: 0.9,
        laplaceMood: 'surprised',
        shadowOpacity: 0.0,
    },
    silhouette: {
        phase: 'silhouette',
        cameraPos: [0.1, 1.6, 4.3],
        cameraLookAt: [0.8, 1.38, -5.2],
        partyPosZ: 1.5,
        partyVisible: true,
        partyWalking: true,
        lanternIntensity: 24,
        lanternSweep: false,
        lanternTarget: [0.95, 1.45, -5.2],
        doorAngleY: 0.62,
        chalkOpacity: 0.72,
        dustOpacity: 0.65,
        laplaceVisible: true,
        laplaceBrightness: 0.04,
        laplaceOpacity: 0.7,
        laplaceScale: 0.9,
        laplaceMood: 'surprised',
        shadowOpacity: 0.45,
    },
    reveal: {
        phase: 'reveal',
        cameraPos: [0.35, 1.55, 2.7],
        cameraLookAt: [0.95, 1.42, -5.2],
        partyPosZ: 1.15,
        partyVisible: true,
        partyWalking: false,
        lanternIntensity: 34,
        lanternSweep: false,
        lanternTarget: [0.95, 1.48, -5.2],
        doorAngleY: 1.18,
        chalkOpacity: 0.85,
        dustOpacity: 0.75,
        laplaceVisible: true,
        laplaceBrightness: 1.0,
        laplaceOpacity: 1.0,
        laplaceScale: 1.0,
        laplaceMood: 'neutral',
        shadowOpacity: 0.65,
    },
    recruit: {
        phase: 'recruit',
        cameraPos: [0.48, 1.52, 2.05],
        cameraLookAt: [0.95, 1.45, -5.2],
        partyPosZ: 0.95,
        partyVisible: true,
        partyWalking: false,
        lanternIntensity: 38,
        lanternSweep: false,
        lanternTarget: [0.95, 1.5, -5.2],
        doorAngleY: 1.28,
        chalkOpacity: 0.9,
        dustOpacity: 0.75,
        laplaceVisible: true,
        laplaceBrightness: 1.0,
        laplaceOpacity: 1.0,
        laplaceScale: 1.0,
        laplaceMood: 'happy',
        shadowOpacity: 0.7,
    },
};

export const getLaplacePhaseVisualTargets = (
    phase?: LaplaceDiscoveryPhase
): LaplacePhaseVisualTargets => {
    if (phase && phase in PHASE_VISUAL_TARGETS) {
        return PHASE_VISUAL_TARGETS[phase];
    }
    return PHASE_VISUAL_TARGETS.echoes;
};

export const listSceneNodeNames = (node: SceneTreeNode = LAPLACE_SCENE_TREE): string[] => {
    const names = [node.name];
    if (Array.isArray(node.children)) {
        for (const child of node.children) {
            names.push(...listSceneNodeNames(child));
        }
    }
    return names;
};
