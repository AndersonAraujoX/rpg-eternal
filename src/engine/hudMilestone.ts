import { canBuildIndustry, hasBuilding } from './accessRules';
import { generateAriaAdvice } from './ariaAdvisor';
import { getNextEraPackageMilestone, type GameStateForUnlocks } from './features';
import type { EraId } from './hardGates';
import {
    LAPLACE_AIDS,
    LAPLACE_AID_IDS,
    getLaplaceAidRemainingMs,
    isLaplaceUnlocked,
    resolveLaplaceMood,
} from './megLaplace';

export interface HudEraObjective {
    era: EraId | 'completed';
    title: string;
    requirementText: string;
    progressPct: number;
    progressLabel: string;
    targetModal: string;
    actionLabel: string;
}

export interface HudTacticalObjective {
    advisor: 'ella' | 'laplace';
    title: string;
    detail: string;
    targetModal: string;
    actionLabel: string;
    priority: 'high' | 'medium' | 'low';
}

export interface HudMilestoneSnapshot {
    eraObjective: HudEraObjective;
    tacticalObjective: HudTacticalObjective;
}

const safeNonNeg = (value: unknown, fallback = 0): number =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : fallback;

const getEraNavigation = (
    era: EraId,
    unlockState: GameStateForUnlocks
): { targetModal: string; actionLabel: string } => {
    switch (era) {
        case 'town':
            return { targetModal: 'tower', actionLabel: 'Ir à Torre' };
        case 'backrooms':
            return { targetModal: 'town', actionLabel: 'Ir à Vila' };
        case 'industry':
            if (hasBuilding(unlockState, 'backrooms_manager') && !canBuildIndustry(unlockState)) {
                return { targetModal: 'backrooms', actionLabel: 'Pesquisar M.E.G.' };
            }
            return { targetModal: 'town', actionLabel: 'Construir na Vila' };
        case 'galaxy':
            return { targetModal: 'backrooms', actionLabel: 'Dobra M.E.G.' };
        case 'tower':
        default:
            return { targetModal: 'tower', actionLabel: 'Ir à Torre' };
    }
};

export function resolveHudMilestone(
    gameState: any,
    nowMs: number = Date.now(),
    currentTutorialIndex: number = 0
): HudMilestoneSnapshot {
    const safeState = gameState && typeof gameState === 'object' ? gameState : {};

    const unlockState: GameStateForUnlocks = {
        bossLevel: safeNonNeg(safeState.recordBossLevel ?? safeState.bossLevel ?? safeState.boss?.level, 0),
        highestFloor: safeNonNeg(safeState.highestFloor ?? safeState.tower?.maxFloor, 1),
        voidAscensions: safeNonNeg(safeState.voidAscensions, 0),
        buildings: Array.isArray(safeState.buildings) ? safeState.buildings : [],
        outerSpaceUnlocked: Boolean(safeState.outerSpaceUnlocked),
        riftsUnlocked: Boolean(
            safeState.riftsUnlocked ||
            (Array.isArray(safeState.backroomsUnlockedTechs) && safeState.backroomsUnlockedTechs.includes('rift_tech'))
        ),
        backroomsUnlockedTechs: Array.isArray(safeState.backroomsUnlockedTechs) ? safeState.backroomsUnlockedTechs : [],
        backroomsFloor: safeNonNeg(safeState.backroomsFloor, 1),
        industryUnlocked: Boolean(safeState.industryUnlocked),
    };

    const nextEra = getNextEraPackageMilestone(unlockState);
    const eraObjective: HudEraObjective = nextEra
        ? {
            era: nextEra.era,
            title: nextEra.gate.name,
            requirementText: nextEra.gate.requirementText,
            progressPct: nextEra.gate.progress.percentage,
            progressLabel: `${nextEra.gate.progress.current}/${nextEra.gate.progress.max}`,
            ...getEraNavigation(nextEra.era, unlockState),
        }
        : {
            era: 'completed',
            title: 'Todas as 5 Eras Liberadas',
            requirementText: 'Expanda Galáxia, Fendas e Luz Estelar',
            progressPct: 100,
            progressLabel: '5/5',
            targetModal: 'galaxy',
            actionLabel: 'Abrir Galáxia',
        };

    // Consult Ella (ariaAdvisor)
    const ellaAdvice = generateAriaAdvice(safeState, currentTutorialIndex);
    const topEllaAction = ellaAdvice.tacticalActions?.[0] ?? null;

    // Consult Laplace (megLaplace) when unlocked
    let laplaceObjective: HudTacticalObjective | null = null;
    const backroomsFloor = safeNonNeg(safeState.backroomsFloor, 1);
    const explorers = Array.isArray(safeState.backroomsExplorers) ? safeState.backroomsExplorers : [];
    const instability = safeNonNeg(safeState.dimensionalInstability, 0);
    const laplaceState = safeState.laplaceState && typeof safeState.laplaceState === 'object'
        ? safeState.laplaceState
        : { cooldowns: {} };

    if (isLaplaceUnlocked(backroomsFloor)) {
        const mood = resolveLaplaceMood({
            floor: backroomsFloor,
            dimensionalInstability: instability,
            explorers,
        });

        if (mood === 'serious') {
            laplaceObjective = {
                advisor: 'laplace',
                title: 'Alerta de Laplace (M.E.G.)',
                detail: 'Equipe ou membrana liminar precisa de estabilização.',
                targetModal: 'backrooms',
                actionLabel: 'Abrir M.E.G.',
                priority: 'high',
            };
        } else if (explorers.length > 0) {
            const readyAid = LAPLACE_AID_IDS.find(
                (aidId) => getLaplaceAidRemainingMs(laplaceState, aidId, nowMs) === 0
            );
            if (readyAid) {
                laplaceObjective = {
                    advisor: 'laplace',
                    title: `Apoio pronto: ${LAPLACE_AIDS[readyAid].title}`,
                    detail: LAPLACE_AIDS[readyAid].description,
                    targetModal: 'backrooms',
                    actionLabel: 'Usar Apoio',
                    priority: 'medium',
                };
            }
        }
    }

    // Arbitration: urgent Laplace alert -> high-priority Ella -> ready Laplace aid -> top Ella -> fallback primary
    let tacticalObjective: HudTacticalObjective;
    if (laplaceObjective && laplaceObjective.priority === 'high') {
        tacticalObjective = laplaceObjective;
    } else if (topEllaAction && topEllaAction.priority === 'high') {
        tacticalObjective = {
            advisor: 'ella',
            title: topEllaAction.title,
            detail: topEllaAction.description,
            targetModal: topEllaAction.targetModal || 'tower',
            actionLabel: topEllaAction.actionLabel || 'Abrir',
            priority: topEllaAction.priority,
        };
    } else if (laplaceObjective && laplaceObjective.priority === 'medium') {
        tacticalObjective = laplaceObjective;
    } else if (topEllaAction) {
        tacticalObjective = {
            advisor: 'ella',
            title: topEllaAction.title,
            detail: topEllaAction.description,
            targetModal: topEllaAction.targetModal || 'tower',
            actionLabel: topEllaAction.actionLabel || 'Abrir',
            priority: topEllaAction.priority,
        };
    } else {
        tacticalObjective = {
            advisor: 'ella',
            title: ellaAdvice.primaryObjective.title,
            detail: ellaAdvice.primaryObjective.description,
            targetModal: ellaAdvice.primaryObjective.targetModal || 'tower',
            actionLabel: ellaAdvice.primaryObjective.actionLabel || 'Abrir',
            priority: 'medium',
        };
    }

    return { eraObjective, tacticalObjective };
}
