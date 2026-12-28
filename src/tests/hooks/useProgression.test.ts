import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
    ERA_ORDER,
    clampPercentage,
    evaluateHardGates,
    evaluateHardGatesList,
    getNextGateRequirement,
    getOverallSpineProgress,
    isEraUnlocked,
    type HardGateState
} from '../../engine/hardGates';
import {
    useProgression,
    type BackroomsResourcesSlice,
    type ProgressionContext
} from '../../hooks/useProgression';
import type { Building } from '../../engine/types';
import type { TutorialStep } from '../../data/npcTutorial';

const makeBuilding = (id: string, level: number): Building => ({
    id,
    name: id,
    description: '',
    level,
    maxLevel: 10,
    cost: 100,
    costScaling: 1.5,
    bonus: '',
    effectValue: 0,
    currency: 'gold',
    emoji: '🏢'
});

const applyUpdater = <T,>(mockFn: ReturnType<typeof vi.fn>, initial: T, callIndex = 0): T => {
    const arg = mockFn.mock.calls[callIndex][0];
    return typeof arg === 'function' ? (arg as (prev: T) => T)(initial) : arg;
};

const makeContext = (overrides: Partial<ProgressionContext> = {}) => {
    const setCurrentTutorialIndex = vi.fn();
    const setGold = vi.fn();
    const setSouls = vi.fn();
    const setBuildings = vi.fn();
    const setBackroomsResources = vi.fn();
    const addLog = vi.fn();

    const ctx: ProgressionContext = {
        gateState: { highestFloor: 1, bossLevel: 1 },
        currentTutorialIndex: 0,
        gold: 0,
        souls: 0,
        buildings: [makeBuilding('backrooms_manager', 0)],
        backroomsUnlockedTechs: [],
        backroomsFloor: 1,
        setCurrentTutorialIndex,
        setGold,
        setSouls,
        setBuildings,
        setBackroomsResources,
        addLog,
        ...overrides
    };

    return {
        ctx,
        setCurrentTutorialIndex,
        setGold,
        setSouls,
        setBuildings,
        setBackroomsResources,
        addLog
    };
};

describe('hardGates engine', () => {
    it('deve desbloquear a cadeia completa em ordem no caminho feliz', () => {
        // Arrange
        const fullState: HardGateState = {
            highestFloor: 50,
            bossLevel: 100,
            buildings: [
                makeBuilding('backrooms_manager', 1),
                makeBuilding('industry', 1)
            ],
            backroomsUnlockedTechs: ['alchemical_distill', 'space_warp'],
            industryUnlocked: true,
            outerSpaceUnlocked: true
        };

        // Act
        const gates = evaluateHardGates(fullState);
        const list = evaluateHardGatesList(fullState);
        const nextGate = getNextGateRequirement(fullState);
        const overall = getOverallSpineProgress(fullState);

        // Assert
        for (const era of ERA_ORDER) {
            expect(gates[era].unlocked).toBe(true);
            expect(gates[era].status).toBe('unlocked');
            expect(gates[era].progress.percentage).toBe(100);
            expect(isEraUnlocked(era, fullState)).toBe(true);
        }
        expect(list.map(g => g.era)).toEqual([...ERA_ORDER]);
        expect(nextGate).toBeNull();
        expect(overall).toBe(100);
    });

    it('deve bloquear estritamente eras futuras quando o pré-requisito falta', () => {
        // Arrange: todas as flags de eras avançadas ligadas, mas sem alcançar Andar 10 / Chefe 10 (Vila)
        const skipAttemptState: HardGateState = {
            highestFloor: 5,
            bossLevel: 5,
            buildings: [
                makeBuilding('backrooms_manager', 1),
                makeBuilding('industry', 1)
            ],
            backroomsUnlockedTechs: ['dimensional_science_pack', 'space_warp'],
            industryUnlocked: true,
            outerSpaceUnlocked: true
        };

        // Act
        const gates = evaluateHardGates(skipAttemptState);
        const nextGate = getNextGateRequirement(skipAttemptState);

        // Assert
        expect(gates.tower.unlocked).toBe(true);
        expect(gates.town.unlocked).toBe(false);
        expect(gates.town.status).toBe('in_progress');
        expect(gates.backrooms.unlocked).toBe(false);
        expect(gates.backrooms.milestoneMet).toBe(true);
        expect(gates.backrooms.prerequisiteUnlocked).toBe(false);
        expect(gates.backrooms.status).toBe('locked');
        expect(gates.backrooms.progress.percentage).toBe(0);
        expect(gates.industry.unlocked).toBe(false);
        expect(gates.galaxy.unlocked).toBe(false);
        expect(isEraUnlocked('galaxy', skipAttemptState)).toBe(false);
        expect(nextGate?.era).toBe('town');
    });

    it('deve bloquear Indústria e Galáxia mesmo com Chefe 100 se Backrooms não estiver desbloqueada', () => {
        // Arrange
        const townOnlyState: HardGateState = {
            highestFloor: 10,
            bossLevel: 10,
            industryUnlocked: true,
            outerSpaceUnlocked: true
        };

        // Act
        const gates = evaluateHardGates(townOnlyState);
        const nextGate = getNextGateRequirement(townOnlyState);

        // Assert
        expect(gates.tower.unlocked).toBe(true);
        expect(gates.town.unlocked).toBe(true);
        expect(gates.backrooms.unlocked).toBe(false);
        expect(gates.backrooms.status).toBe('in_progress');
        expect(gates.industry.unlocked).toBe(false);
        expect(gates.industry.status).toBe('locked');
        expect(gates.galaxy.unlocked).toBe(false);
        expect(gates.galaxy.status).toBe('locked');
        expect(nextGate?.era).toBe('backrooms');
    });

    it('deve avançar o gargalo sequencialmente de tower até galaxy', () => {
        // Arrange
        const s1: HardGateState = { highestFloor: 1, bossLevel: 1 };
        const s2: HardGateState = { highestFloor: 10, bossLevel: 10 };
        const s3: HardGateState = { highestFloor: 10, bossLevel: 30, buildings: [makeBuilding('backrooms_manager', 1)] };
        const s4: HardGateState = { highestFloor: 50, bossLevel: 30, buildings: [makeBuilding('backrooms_manager', 1), makeBuilding('industry', 1)] };

        // Act
        const g1 = getNextGateRequirement(s1);
        const g2 = getNextGateRequirement(s2);
        const g3 = getNextGateRequirement(s3);
        const g4 = getNextGateRequirement(s4);

        // Assert
        expect(g1?.era).toBe('town');
        expect(g2?.era).toBe('backrooms');
        expect(g3?.era).toBe('industry');
        expect(g4?.era).toBe('galaxy');
    });

    it('deve lidar defensivamente com estado nulo, indefinido ou parcial', () => {
        // Arrange
        const nullState = null;
        const undefinedState = undefined;
        const partialState: HardGateState = {
            buildings: undefined,
            backroomsUnlockedTechs: undefined
        };

        // Act
        const fromNull = evaluateHardGates(nullState);
        const fromUndef = evaluateHardGates(undefinedState);
        const fromPartial = evaluateHardGates(partialState);

        // Assert
        for (const gates of [fromNull, fromUndef, fromPartial]) {
            expect(gates.tower.unlocked).toBe(true);
            expect(gates.town.unlocked).toBe(false);
            expect(gates.town.progress.percentage).toBe(0);
            expect(gates.galaxy.unlocked).toBe(false);
        }
        expect(getNextGateRequirement(nullState)?.era).toBe('town');
        expect(getOverallSpineProgress(nullState)).toBe(20); // Apenas tower (1/5 = 20%)
    });

    it('deve limitar progresso percentual estritamente em [0, 100] mesmo com valores extremos ou inválidos', () => {
        // Arrange
        const negativeAndNaNState: HardGateState = {
            highestFloor: -50,
            bossLevel: Number.NaN
        };
        const infiniteFloorState: HardGateState = {
            highestFloor: Number.POSITIVE_INFINITY,
            bossLevel: 9999999
        };
        const hugeFiniteState: HardGateState = {
            highestFloor: 9999999,
            bossLevel: 9999999,
            buildings: [makeBuilding('backrooms_manager', 1), makeBuilding('industry', 1)],
            outerSpaceUnlocked: true
        };

        // Act
        const negGates = evaluateHardGates(negativeAndNaNState);
        const infGates = evaluateHardGates(infiniteFloorState);
        const hugeGates = evaluateHardGates(hugeFiniteState);
        const negOverall = getOverallSpineProgress(negativeAndNaNState);
        const hugeOverall = getOverallSpineProgress(hugeFiniteState);

        // Assert
        expect(clampPercentage(-25)).toBe(0);
        expect(clampPercentage(150)).toBe(100);
        expect(clampPercentage(Number.NaN)).toBe(0);
        expect(clampPercentage(Number.POSITIVE_INFINITY)).toBe(0);
        expect(negGates.town.progress.percentage).toBe(0);
        expect(negOverall).toBeGreaterThanOrEqual(0);
        expect(negOverall).toBeLessThanOrEqual(100);
        // Infinity é sanitizado defensivamente para 0, mantendo industry bloqueada
        expect(infGates.industry.unlocked).toBe(false);
        expect(infGates.galaxy.progress.percentage).toBe(0);
        // Valores finitos gigantes limitam-se em 100% em toda a cadeia
        expect(hugeGates.town.progress.percentage).toBe(100);
        expect(hugeGates.industry.progress.percentage).toBe(100);
        expect(hugeGates.galaxy.progress.percentage).toBe(100);
        expect(hugeOverall).toBe(100);
    });
});

describe('useProgression hook', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('deve expor gates, próximo gargalo, progresso e checagem de desbloqueio no caminho feliz', () => {
        // Arrange
        const gateState: HardGateState = {
            highestFloor: 20,
            bossLevel: 15
        };
        const { ctx } = makeContext({ gateState, currentTutorialIndex: 0 });

        // Act
        const { result } = renderHook(() => useProgression(ctx));

        // Assert
        expect(result.current.checkEraUnlocked('tower')).toBe(true);
        expect(result.current.checkEraUnlocked('town')).toBe(true);
        expect(result.current.checkEraUnlocked('backrooms')).toBe(false);
        expect(result.current.nextGate?.era).toBe('backrooms');
        expect(result.current.nextGate?.progress.percentage).toBe(50); // boss 15 / 30
        expect(result.current.spineProgress).toBeGreaterThanOrEqual(0);
        expect(result.current.spineProgress).toBeLessThanOrEqual(100);
        expect(result.current.isTutorialComplete).toBe(false);
        expect(result.current.currentTutorialStep?.id).toBe('gold_accumulation');
    });

    it('deve avançar currentTutorialIndex e aplicar recompensas quando o objetivo for cumprido', () => {
        // Arrange
        const {
            ctx,
            setCurrentTutorialIndex,
            setGold,
            setBuildings,
            setBackroomsResources,
            addLog
        } = makeContext({
            gold: 40000,
            currentTutorialIndex: 0,
            buildings: [makeBuilding('backrooms_manager', 0)]
        });
        const { result } = renderHook(() => useProgression(ctx));

        // Act
        let outcome = { advanced: false, nextIndex: 0 } as ReturnType<typeof result.current.checkAndAdvanceTutorial>;
        act(() => {
            outcome = result.current.checkAndAdvanceTutorial();
        });

        // Assert
        expect(outcome.advanced).toBe(true);
        expect(outcome.completedStepId).toBe('gold_accumulation');
        expect(outcome.nextIndex).toBe(1);
        expect(applyUpdater(setGold, 40000)).toBe(45000);
        expect(applyUpdater<BackroomsResourcesSlice>(setBackroomsResources, {
            scrap: 0,
            almondWater: 0,
            anomalyParts: 0
        })).toEqual({
            scrap: 20,
            almondWater: 0,
            anomalyParts: 0
        });
        const updatedBuildings = applyUpdater<Building[]>(setBuildings, [makeBuilding('backrooms_manager', 0)]);
        expect(updatedBuildings[0].level).toBe(1);
        expect(applyUpdater(setCurrentTutorialIndex, 0)).toBe(1);
        expect(addLog).toHaveBeenCalledTimes(2);
    });

    it('não deve avançar o tutorial quando a condição ainda não foi atendida', () => {
        // Arrange
        const { ctx, setCurrentTutorialIndex, setGold } = makeContext({
            gold: 500,
            currentTutorialIndex: 0
        });
        const { result } = renderHook(() => useProgression(ctx));

        // Act
        let outcome = { advanced: true, nextIndex: 1 } as ReturnType<typeof result.current.checkAndAdvanceTutorial>;
        act(() => {
            outcome = result.current.checkAndAdvanceTutorial();
        });

        // Assert
        expect(outcome.advanced).toBe(false);
        expect(outcome.nextIndex).toBe(0);
        expect(setCurrentTutorialIndex).not.toHaveBeenCalled();
        expect(setGold).not.toHaveBeenCalled();
    });

    it('deve limitar advanceTutorial e normalizar índices fora do intervalo [0, total]', () => {
        // Arrange
        const { ctx, setCurrentTutorialIndex } = makeContext({
            currentTutorialIndex: 999
        });
        const { result } = renderHook(() => useProgression(ctx));

        // Act
        let nextIdx = -1;
        act(() => {
            nextIdx = result.current.advanceTutorial();
        });

        // Assert
        expect(result.current.isTutorialComplete).toBe(true);
        expect(result.current.currentTutorialStep).toBeNull();
        expect(nextIdx).toBe(3);
        expect(setCurrentTutorialIndex).not.toHaveBeenCalled();
    });

    it('deve tratar exceções em checkCondition e calculateProgress sem quebrar o hook', () => {
        // Arrange
        const brokenStep: TutorialStep = {
            id: 'broken_step',
            npcName: 'Aria',
            dialogue: 'Teste de erro',
            objectiveDescription: 'Falha controlada',
            checkCondition: () => {
                throw new Error('condição quebrada');
            },
            calculateProgress: () => {
                throw new Error('progresso quebrado');
            },
            reward: {}
        };
        const { ctx, setCurrentTutorialIndex, addLog } = makeContext({
            currentTutorialIndex: 0
        });
        const { result } = renderHook(() => useProgression(ctx, { tutorialSteps: [brokenStep] }));

        // Act
        let outcome = { advanced: true, nextIndex: 1 } as ReturnType<typeof result.current.checkAndAdvanceTutorial>;
        act(() => {
            outcome = result.current.checkAndAdvanceTutorial();
        });

        // Assert
        expect(result.current.tutorialProgress).toEqual({
            current: 0,
            max: 1,
            label: 'Indisponível',
            percentage: 0
        });
        expect(outcome.advanced).toBe(false);
        expect(outcome.error).toBe('condição quebrada');
        expect(setCurrentTutorialIndex).not.toHaveBeenCalled();
        expect(addLog).toHaveBeenCalledWith(expect.stringContaining('condição quebrada'), 'info');
    });

    it('deve limitar tutorialProgress em [0, 100] mesmo se calculateProgress retornar valor fora do limite', () => {
        // Arrange
        const outOfBoundsStep: TutorialStep = {
            id: 'oob_step',
            npcName: 'Aria',
            dialogue: 'Teste de limite',
            objectiveDescription: 'Progresso acima de 100',
            checkCondition: () => false,
            calculateProgress: () => ({
                current: 500,
                max: 100,
                label: '500%',
                percentage: 500
            }),
            reward: {}
        };
        const { ctx } = makeContext({ currentTutorialIndex: 0 });

        // Act
        const { result } = renderHook(() => useProgression(ctx, { tutorialSteps: [outOfBoundsStep] }));

        // Assert
        expect(result.current.tutorialProgress).toEqual({
            current: 100,
            max: 100,
            label: '500%',
            percentage: 100
        });
    });
});
