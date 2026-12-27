import type { Building } from './types';

export type EraId = 'tower' | 'town' | 'backrooms' | 'industry' | 'galaxy';

export const ERA_ORDER: readonly EraId[] = [
    'tower',
    'town',
    'backrooms',
    'industry',
    'galaxy'
] as const;

export const INDUSTRY_GATE_TECHS: readonly string[] = [
    'dimensional_science_pack',
    'tech_automation_1',
    'alchemical_distill'
] as const;

export const GALAXY_GATE_TECHS: readonly string[] = [
    'space_warp',
    'space_tech'
] as const;

export interface HardGateState {
    bossLevel?: number;
    highestFloor?: number;
    voidAscensions?: number;
    buildings?: Array<Pick<Building, 'id' | 'level'>>;
    backroomsUnlockedTechs?: string[];
    backroomsFloor?: number;
    industryUnlocked?: boolean;
    industryInventory?: Record<string, number>;
    outerSpaceUnlocked?: boolean;
}

export interface HardGateProgress {
    current: number;
    max: number;
    percentage: number;
}

export interface HardGateDefinition {
    era: EraId;
    name: string;
    icon: string;
    requires: EraId | null;
    requirementText: string;
    navigationTarget: string;
    checkMilestone: (state: HardGateState) => boolean;
    getProgress: (state: HardGateState) => HardGateProgress;
}

export interface EvaluatedHardGate {
    era: EraId;
    name: string;
    icon: string;
    requires: EraId | null;
    requirementText: string;
    navigationTarget: string;
    prerequisiteUnlocked: boolean;
    milestoneMet: boolean;
    unlocked: boolean;
    status: 'unlocked' | 'in_progress' | 'locked';
    progress: HardGateProgress;
}

export interface NextGateRequirement {
    era: EraId;
    name: string;
    icon: string;
    requires: EraId | null;
    requirementText: string;
    navigationTarget: string;
    progress: HardGateProgress;
}

const safeNonNegative = (value: unknown): number => {
    if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
    return Math.max(0, value);
};

export const clampPercentage = (value: number): number => {
    if (!Number.isFinite(value)) return 0;
    return Math.max(0, Math.min(100, Math.floor(value)));
};

const makeProgress = (rawCurrent: number, rawMax: number): HardGateProgress => {
    const max = Math.max(1, safeNonNegative(rawMax));
    const current = Math.max(0, Math.min(max, safeNonNegative(rawCurrent)));
    const percentage = clampPercentage((current / max) * 100);
    return { current, max, percentage };
};

const hasBuilding = (state: HardGateState, id: string): boolean => {
    if (!Array.isArray(state.buildings)) return false;
    return state.buildings.some(b => Boolean(b) && b.id === id && safeNonNegative(b.level) > 0);
};

const hasAnyTech = (state: HardGateState, techIds: readonly string[]): boolean => {
    if (!Array.isArray(state.backroomsUnlockedTechs)) return false;
    return state.backroomsUnlockedTechs.some(t => techIds.includes(t));
};

/**
 * Definição canônica da espinha principal de progressão:
 * Torre → Vila → Backrooms → Indústria → Galáxia.
 */
export const HARD_GATES: readonly HardGateDefinition[] = [
    {
        era: 'tower',
        name: 'Torre da Eternidade',
        icon: '🏰',
        requires: null,
        requirementText: 'Disponível no início',
        navigationTarget: 'tower',
        checkMilestone: () => true,
        getProgress: () => ({ current: 1, max: 1, percentage: 100 })
    },
    {
        era: 'town',
        name: 'Vila da Aliança',
        icon: '🏡',
        requires: 'tower',
        requirementText: 'Alcançar Andar 10 na Torre ou Chefe Nv. 10',
        navigationTarget: 'town',
        checkMilestone: (state) => {
            const floor = safeNonNegative(state.highestFloor);
            const boss = safeNonNegative(state.bossLevel);
            return floor >= 10 || boss >= 10;
        },
        getProgress: (state) => {
            const floor = safeNonNegative(state.highestFloor);
            const boss = safeNonNegative(state.bossLevel);
            return makeProgress(Math.max(floor, boss), 10);
        }
    },
    {
        era: 'backrooms',
        name: 'Backrooms (M.E.G.)',
        icon: '🏢',
        requires: 'town',
        requirementText: 'Vila Ativa + Chefe Nv. 30 ou Posto M.E.G.',
        navigationTarget: 'backrooms',
        checkMilestone: (state) => {
            const boss = safeNonNegative(state.bossLevel);
            return boss >= 30 || hasBuilding(state, 'backrooms_manager');
        },
        getProgress: (state) => {
            if (hasBuilding(state, 'backrooms_manager')) {
                return { current: 30, max: 30, percentage: 100 };
            }
            return makeProgress(safeNonNegative(state.bossLevel), 30);
        }
    },
    {
        era: 'industry',
        name: 'Complexo Industrial',
        icon: '🏭',
        requires: 'backrooms',
        requirementText: 'Backrooms Ativas + Tech M.E.G., Prédio Industrial ou Andar 50',
        navigationTarget: 'industry',
        checkMilestone: (state) => {
            return (
                state.industryUnlocked === true ||
                hasBuilding(state, 'industry') ||
                hasAnyTech(state, INDUSTRY_GATE_TECHS) ||
                safeNonNegative(state.highestFloor) >= 50
            );
        },
        getProgress: (state) => {
            if (
                state.industryUnlocked === true ||
                hasBuilding(state, 'industry') ||
                hasAnyTech(state, INDUSTRY_GATE_TECHS)
            ) {
                return { current: 50, max: 50, percentage: 100 };
            }
            return makeProgress(safeNonNegative(state.highestFloor), 50);
        }
    },
    {
        era: 'galaxy',
        name: 'Conquista Galáctica',
        icon: '🪐',
        requires: 'industry',
        requirementText: 'Indústria Ativa + Dobra Espacial (Space Tech) ou Chefe Nv. 100',
        navigationTarget: 'galaxy',
        checkMilestone: (state) => {
            return (
                state.outerSpaceUnlocked === true ||
                hasAnyTech(state, GALAXY_GATE_TECHS) ||
                safeNonNegative(state.bossLevel) >= 100
            );
        },
        getProgress: (state) => {
            if (state.outerSpaceUnlocked === true || hasAnyTech(state, GALAXY_GATE_TECHS)) {
                return { current: 100, max: 100, percentage: 100 };
            }
            return makeProgress(safeNonNegative(state.bossLevel), 100);
        }
    }
] as const;

/**
 * Avalia estritamente todos os Hard Gates da espinha principal em ordem.
 * Uma era só é considerada desbloqueada se seu pré-requisito estiver desbloqueado
 * E seu próprio marco real estiver cumprido.
 */
export function evaluateHardGates(
    state: HardGateState | null | undefined
): Record<EraId, EvaluatedHardGate> {
    const safeState: HardGateState = state && typeof state === 'object' ? state : {};
    const evaluated = {} as Record<EraId, EvaluatedHardGate>;

    for (const def of HARD_GATES) {
        const prerequisiteUnlocked = def.requires ? evaluated[def.requires].unlocked : true;
        const milestoneMet = Boolean(def.checkMilestone(safeState));
        const unlocked = prerequisiteUnlocked && milestoneMet;

        const rawProgress = def.getProgress(safeState);
        const progress: HardGateProgress = prerequisiteUnlocked
            ? {
                current: Math.max(0, Math.min(rawProgress.max, safeNonNegative(rawProgress.current))),
                max: Math.max(1, safeNonNegative(rawProgress.max)),
                percentage: clampPercentage(rawProgress.percentage)
            }
            : {
                current: 0,
                max: Math.max(1, safeNonNegative(rawProgress.max)),
                percentage: 0
            };

        const status: EvaluatedHardGate['status'] = unlocked
            ? 'unlocked'
            : prerequisiteUnlocked
                ? 'in_progress'
                : 'locked';

        evaluated[def.era] = {
            era: def.era,
            name: def.name,
            icon: def.icon,
            requires: def.requires,
            requirementText: def.requirementText,
            navigationTarget: def.navigationTarget,
            prerequisiteUnlocked,
            milestoneMet,
            unlocked,
            status,
            progress
        };
    }

    return evaluated;
}

/**
 * Retorna os Hard Gates avaliados como lista ordenada na espinha principal.
 */
export function evaluateHardGatesList(
    state: HardGateState | null | undefined
): EvaluatedHardGate[] {
    const evaluated = evaluateHardGates(state);
    return ERA_ORDER.map(era => evaluated[era]);
}

/**
 * Verifica se uma era específica está estritamente desbloqueada (cadeia completa satisfeita).
 */
export function isEraUnlocked(
    era: EraId,
    state: HardGateState | null | undefined
): boolean {
    const evaluated = evaluateHardGates(state);
    return evaluated[era]?.unlocked ?? false;
}

/**
 * Retorna o próximo gargalo (gate bloqueado) da espinha principal, ou null se todas as eras estiverem abertas.
 */
export function getNextGateRequirement(
    state: HardGateState | null | undefined
): NextGateRequirement | null {
    const evaluated = evaluateHardGates(state);

    for (const era of ERA_ORDER) {
        const gate = evaluated[era];
        if (!gate.unlocked) {
            return {
                era: gate.era,
                name: gate.name,
                icon: gate.icon,
                requires: gate.requires,
                requirementText: gate.requirementText,
                navigationTarget: gate.navigationTarget,
                progress: gate.progress
            };
        }
    }

    return null;
}

/**
 * Calcula o percentual global de progresso da espinha principal, limitado a [0, 100].
 */
export function getOverallSpineProgress(
    state: HardGateState | null | undefined
): number {
    const list = evaluateHardGatesList(state);
    if (list.length === 0) return 0;

    const total = list.reduce((sum, gate) => sum + clampPercentage(gate.progress.percentage), 0);
    return clampPercentage(total / list.length);
}
