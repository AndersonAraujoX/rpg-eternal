import { useCallback, useEffect, useMemo, useRef, type Dispatch, type SetStateAction } from 'react';
import {
    clampPercentage,
    evaluateHardGates,
    evaluateHardGatesList,
    getNextGateRequirement,
    getOverallSpineProgress,
    isEraUnlocked,
    type EraId,
    type EvaluatedHardGate,
    type HardGateState,
    type NextGateRequirement
} from '../engine/hardGates';
import { TUTORIAL_STEPS, type TutorialProgressInfo, type TutorialStep } from '../data/npcTutorial';
import type { Building, LogEntry } from '../engine/types';

export interface BackroomsResourcesSlice {
    scrap: number;
    almondWater: number;
    anomalyParts: number;
}

export interface ProgressionContext {
    /** Estado usado para avaliar os Hard Gates da espinha principal */
    gateState: HardGateState | null | undefined;
    /** Índice atual do tutorial da Aria */
    currentTutorialIndex: number;
    /** Estado adicional para validação das etapas do tutorial */
    gold?: number;
    souls?: number;
    buildings?: Building[];
    backroomsUnlockedTechs?: string[];
    backroomsFloor?: number;
    /** Callbacks de mutação injetados (DI) */
    setCurrentTutorialIndex: Dispatch<SetStateAction<number>>;
    setGold?: Dispatch<SetStateAction<number>>;
    setSouls?: Dispatch<SetStateAction<number>>;
    setBuildings?: Dispatch<SetStateAction<Building[]>>;
    setBackroomsResources?: Dispatch<SetStateAction<BackroomsResourcesSlice>>;
    addLog?: (message: string, type?: LogEntry['type']) => void;
}

export interface ProgressionOptions {
    /** Permite injetar steps customizados em testes unitários */
    tutorialSteps?: readonly TutorialStep[];
}

export interface TutorialAdvanceResult {
    advanced: boolean;
    completedStepId?: string;
    nextIndex: number;
    error?: string;
}

export interface UseProgressionReturn {
    gates: Record<EraId, EvaluatedHardGate>;
    gatesList: EvaluatedHardGate[];
    nextGate: NextGateRequirement | null;
    spineProgress: number;
    checkEraUnlocked: (era: EraId) => boolean;
    currentTutorialIndex: number;
    currentTutorialStep: TutorialStep | null;
    tutorialProgress: TutorialProgressInfo | null;
    isTutorialComplete: boolean;
    checkAndAdvanceTutorial: () => TutorialAdvanceResult;
    advanceTutorial: () => number;
}

const normalizeTutorialIndex = (index: number, maxLength: number): number => {
    if (!Number.isFinite(index)) return 0;
    return Math.max(0, Math.min(maxLength, Math.floor(index)));
};

/**
 * Hook desacoplado de controle de progressão da espinha principal:
 * - Avalia Hard Gates (`Torre → Vila → Backrooms → Indústria → Galáxia`)
 * - Expõe próximo gargalo e progresso percentual limitado em [0, 100]
 * - Gerencia avanço seguro de `currentTutorialIndex` via DI
 */
export function useProgression(
    ctx: ProgressionContext,
    options: ProgressionOptions = {}
): UseProgressionReturn {
    const ctxRef = useRef(ctx);
    const optionsRef = useRef(options);

    useEffect(() => {
        ctxRef.current = ctx;
        optionsRef.current = options;
    });

    const steps = options.tutorialSteps ?? TUTORIAL_STEPS;
    const safeGateState: HardGateState = useMemo(
        () => (ctx.gateState && typeof ctx.gateState === 'object' ? ctx.gateState : {}),
        [ctx.gateState]
    );

    const gates = useMemo(() => evaluateHardGates(safeGateState), [safeGateState]);
    const gatesList = useMemo(() => evaluateHardGatesList(safeGateState), [safeGateState]);
    const nextGate = useMemo(() => getNextGateRequirement(safeGateState), [safeGateState]);
    const spineProgress = useMemo(() => getOverallSpineProgress(safeGateState), [safeGateState]);

    const safeTutorialIndex = normalizeTutorialIndex(ctx.currentTutorialIndex, steps.length);
    const isTutorialComplete = safeTutorialIndex >= steps.length;
    const currentTutorialStep = isTutorialComplete ? null : (steps[safeTutorialIndex] ?? null);

    const tutorialProgress = useMemo<TutorialProgressInfo | null>(() => {
        if (!currentTutorialStep || !currentTutorialStep.calculateProgress) {
            return null;
        }
        try {
            const fullState = {
                gold: ctx.gold ?? 0,
                souls: ctx.souls ?? 0,
                buildings: ctx.buildings ?? safeGateState.buildings ?? [],
                backroomsUnlockedTechs:
                    ctx.backroomsUnlockedTechs ?? safeGateState.backroomsUnlockedTechs ?? [],
                backroomsFloor: ctx.backroomsFloor ?? safeGateState.backroomsFloor ?? 1
            };
            const raw = currentTutorialStep.calculateProgress(fullState);
            const max = Math.max(1, Number.isFinite(raw.max) ? raw.max : 1);
            const current = Math.max(0, Math.min(max, Number.isFinite(raw.current) ? raw.current : 0));
            return {
                ...raw,
                current,
                max,
                percentage: clampPercentage(raw.percentage)
            };
        } catch {
            return { current: 0, max: 1, label: 'Indisponível', percentage: 0 };
        }
    }, [
        currentTutorialStep,
        ctx.gold,
        ctx.souls,
        ctx.buildings,
        ctx.backroomsUnlockedTechs,
        ctx.backroomsFloor,
        safeGateState.buildings,
        safeGateState.backroomsUnlockedTechs,
        safeGateState.backroomsFloor
    ]);

    const checkEraUnlocked = useCallback((era: EraId): boolean => {
        return isEraUnlocked(era, ctxRef.current.gateState);
    }, []);

    const advanceTutorial = useCallback((): number => {
        const currentSteps = optionsRef.current.tutorialSteps ?? TUTORIAL_STEPS;
        const currentIdx = normalizeTutorialIndex(ctxRef.current.currentTutorialIndex, currentSteps.length);
        const nextIdx = Math.min(currentSteps.length, currentIdx + 1);

        if (nextIdx !== currentIdx) {
            ctxRef.current.setCurrentTutorialIndex(prev => {
                const safePrev = normalizeTutorialIndex(prev, currentSteps.length);
                return Math.min(currentSteps.length, safePrev + 1);
            });
        }

        return nextIdx;
    }, []);

    const checkAndAdvanceTutorial = useCallback((): TutorialAdvanceResult => {
        const currentCtx = ctxRef.current;
        const currentSteps = optionsRef.current.tutorialSteps ?? TUTORIAL_STEPS;
        const safeIdx = normalizeTutorialIndex(currentCtx.currentTutorialIndex, currentSteps.length);

        if (safeIdx >= currentSteps.length) {
            return { advanced: false, nextIndex: currentSteps.length };
        }

        const currentStep = currentSteps[safeIdx];
        if (!currentStep) {
            return { advanced: false, nextIndex: safeIdx, error: 'Etapa de tutorial inválida.' };
        }

        const gateObj =
            currentCtx.gateState && typeof currentCtx.gateState === 'object'
                ? currentCtx.gateState
                : {};

        const fullState = {
            gold: currentCtx.gold ?? 0,
            souls: currentCtx.souls ?? 0,
            buildings: currentCtx.buildings ?? gateObj.buildings ?? [],
            backroomsUnlockedTechs:
                currentCtx.backroomsUnlockedTechs ?? gateObj.backroomsUnlockedTechs ?? [],
            backroomsFloor: currentCtx.backroomsFloor ?? gateObj.backroomsFloor ?? 1
        };

        try {
            if (!currentStep.checkCondition(fullState)) {
                return { advanced: false, nextIndex: safeIdx };
            }

            const reward = currentStep.reward ?? {};
            if (reward.gold && currentCtx.setGold) {
                currentCtx.setGold(g => g + reward.gold!);
            }
            if (reward.souls && currentCtx.setSouls) {
                currentCtx.setSouls(s => s + reward.souls!);
            }
            if (
                (reward.backroomsScrap || reward.almondWater || reward.anomalyParts) &&
                currentCtx.setBackroomsResources
            ) {
                currentCtx.setBackroomsResources(prev => ({
                    ...prev,
                    scrap: prev.scrap + (reward.backroomsScrap ?? 0),
                    almondWater: prev.almondWater + (reward.almondWater ?? 0),
                    anomalyParts: prev.anomalyParts + (reward.anomalyParts ?? 0)
                }));
            }

            if (currentStep.unlocksFeature === 'backrooms_manager' && currentCtx.setBuildings) {
                currentCtx.setBuildings(prev =>
                    prev.map(b =>
                        b.id === 'backrooms_manager' && b.level === 0 ? { ...b, level: 1 } : b
                    )
                );
                currentCtx.addLog?.(
                    '🏢 Posto Avançado M.E.G. foi estabelecido e a aba das Backrooms está desbloqueada!',
                    'achievement'
                );
            }

            const nextIndex = Math.min(currentSteps.length, safeIdx + 1);
            currentCtx.setCurrentTutorialIndex(prev => {
                const safePrev = normalizeTutorialIndex(prev, currentSteps.length);
                return Math.min(currentSteps.length, safePrev + 1);
            });

            currentCtx.addLog?.(
                `📢 NPC ${currentStep.npcName}: Objetivo concluído! Recebeu recompensas.`,
                'success'
            );

            return {
                advanced: true,
                completedStepId: currentStep.id,
                nextIndex
            };
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Erro desconhecido ao avançar tutorial.';
            currentCtx.addLog?.(`⚠️ Falha ao verificar tutorial: ${message}`, 'info');
            return { advanced: false, nextIndex: safeIdx, error: message };
        }
    }, []);

    return {
        gates,
        gatesList,
        nextGate,
        spineProgress,
        checkEraUnlocked,
        currentTutorialIndex: safeTutorialIndex,
        currentTutorialStep,
        tutorialProgress,
        isTutorialComplete,
        checkAndAdvanceTutorial,
        advanceTutorial
    };
}
