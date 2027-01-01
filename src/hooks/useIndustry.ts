import { useState, useEffect, useCallback, useRef } from 'react';
import { FACTORIO_TECHS, INDUSTRY_MODULES, LAB_ID, MACHINES, getMaxTier, getModuleCapacity, mergeLines, type LineStatus, type MachineNode } from '../engine/industry';
import {
    INITIAL_SCP_STATE,
    simulateScpTick,
    transmuteWithScp914,
    resolveContainmentBreach
} from '../engine/scpFoundation';
import { upgradeSavedFactory } from '../engine/industrySave';
import { SPACE_TECH_ID, advanceIndustry, type IndustryOfflineReport, type IndustryProgress } from '../engine/industryProgress';
import { advanceOrder, sanitizeOrders, type IndustryOrder, type OrderClient, type OrdersState } from '../engine/industryOrders';
import { INITIAL_ARSENAL, getArsenalRate, ARSENAL_LINES, sanitizeArsenal, supplyArsenal, toggleArsenalLine, type ArsenalLineId, type ArsenalState } from '../engine/arsenal';
import { sanitizeSmog } from '../engine/pollution';
import { ROCKET_REWARDS } from '../engine/rocketRewards';
import type { RecipeAccess } from '../engine/industryDiagnosis';
import type { ScpFoundationState, Scp914Mode, Scp914Result } from '../engine/types';

const INDUSTRY_SAVE_KEY = 'rpg_eternal_industry';

export interface IndustryState extends IndustryProgress {
    rocketPartsBuilt?: number;
    selectedBeltTier?: 'yellow' | 'red' | 'blue';
    selectedInserterTier?: 'basic' | 'fast' | 'stack';
    scpFoundation?: ScpFoundationState;
    orders?: OrdersState;
    /** Ouro das máquinas que saíram do jogo, à espera de ser devolvido */
    refund?: number;
    /** Bônus do último segundo com o jogo aberto; valem também para o tempo fora */
    tickSpeed?: number;
    tickCostReduction?: number;
    /** Produção do tempo fora, para o aviso de volta. Não é salva. */
    offlineReport?: IndustryOfflineReport | null;
}

export function useIndustry() {
    const [state, setState] = useState<IndustryState>(() => {
        const defaultState: IndustryState = {
            inventory: { 'gold': 0 },
            nodes: [],
            unlockedTechs: [],
            activeResearch: null,
            researchProgress: {},
            rocketPartsBuilt: 0,
            rocketsLaunched: 0,
            selectedBeltTier: 'yellow',
            selectedInserterTier: 'basic'
        };

        const saved = localStorage.getItem(INDUSTRY_SAVE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);

                if (parsed && typeof parsed === 'object') {
                    const safeState: IndustryState = { ...defaultState };

                    // Validate inventory
                    if (parsed.inventory && typeof parsed.inventory === 'object') {
                        safeState.inventory = {};
                        for (const [key, value] of Object.entries(parsed.inventory)) {
                            if (typeof key === 'string' && typeof value === 'number') {
                                safeState.inventory[key] = value;
                            }
                        }
                        if (typeof safeState.inventory['gold'] !== 'number') {
                            safeState.inventory['gold'] = 0;
                        }
                    }

                    // Validate nodes
                    if (Array.isArray(parsed.nodes)) {
                        const nodes: MachineNode[] = parsed.nodes.filter(
                            (node: any) =>
                                node && typeof node === 'object' &&
                                typeof node.id === 'string' &&
                                typeof node.machineId === 'string' &&
                                typeof node.recipeId === 'string' &&
                                typeof node.count === 'number'
                        ).map((node: any) => ({
                            id: String(node.id),
                            machineId: String(node.machineId),
                            recipeId: String(node.recipeId),
                            count: Number(node.count),
                            ...(node.modules !== undefined ? { modules: Array.isArray(node.modules) ? node.modules.map(String) : [] } : {}),
                            ...(Number(node.tier) > 1 ? { tier: Number(node.tier) } : {})
                        }));
                        const upgraded = upgradeSavedFactory(nodes, safeState.inventory);
                        safeState.nodes = upgraded.nodes;
                        safeState.inventory = upgraded.inventory;
                        safeState.refund = upgraded.refund + Math.max(0, Number(parsed.refund) || 0);
                    }

                    // Validate unlockedTechs
                    if (Array.isArray(parsed.unlockedTechs)) {
                        safeState.unlockedTechs = parsed.unlockedTechs
                            .filter((tech: any) => typeof tech === 'string')
                            .map(String);
                    }

                    // Antes a pesquisa espacial ficava concluída, sem efeito; agora conta como o nível 1
                    const hadSpaceTech = safeState.unlockedTechs.includes(SPACE_TECH_ID);
                    safeState.unlockedTechs = safeState.unlockedTechs.filter(id => id !== SPACE_TECH_ID);
                    safeState.spaceProductivityLevel = Math.max(0, Math.floor(Number(parsed.spaceProductivityLevel) || 0)) || (hadSpaceTech ? 1 : 0);
                    safeState.orders = sanitizeOrders(parsed.orders);
                    safeState.arsenal = sanitizeArsenal(parsed.arsenal);
                    safeState.smog = sanitizeSmog(parsed.smog);
                    safeState.tickSpeed = Number(parsed.tickSpeed) > 0 ? Number(parsed.tickSpeed) : 1;
                    safeState.tickCostReduction = Number(parsed.tickCostReduction) > 0 ? Number(parsed.tickCostReduction) : 0;

                    safeState.activeResearch = typeof parsed.activeResearch === 'string' ? parsed.activeResearch : null;
                    safeState.researchProgress = parsed.researchProgress && typeof parsed.researchProgress === 'object' ? parsed.researchProgress : {};
                    safeState.rocketPartsBuilt = typeof parsed.rocketPartsBuilt === 'number' ? parsed.rocketPartsBuilt : 0;
                    safeState.rocketsLaunched = typeof parsed.rocketsLaunched === 'number' ? parsed.rocketsLaunched : 0;
                    safeState.selectedBeltTier = ['yellow', 'red', 'blue'].includes(parsed.selectedBeltTier) ? parsed.selectedBeltTier : 'yellow';
                    safeState.selectedInserterTier = ['basic', 'fast', 'stack'].includes(parsed.selectedInserterTier) ? parsed.selectedInserterTier : 'basic';
                    safeState.scpFoundation = parsed.scpFoundation && typeof parsed.scpFoundation === 'object'
                        ? parsed.scpFoundation
                        : INITIAL_SCP_STATE;

                    return safeState;
                }
            } catch (e) {
                console.error("Failed to parse industry save", e);
            }
        }
        return defaultState;
    });

    // To display real-time metrics in the UI
    const [metrics, setMetrics] = useState({
        powerGenerated: 0,
        powerConsumed: 0,
        powerEfficiency: 1.0,
        flowPerSecond: {} as Record<string, number>,
        labsActiveCount: 0,
        emission: 0,
        cleaning: 0,
        lineStatus: {} as Record<string, LineStatus>
    });

    useEffect(() => {
        localStorage.setItem(INDUSTRY_SAVE_KEY, JSON.stringify({ ...state, offlineReport: undefined }));
    }, [state]);

    const stateRef = useRef(state);
    useEffect(() => { stateRef.current = state; }, [state]);

    const addNode = useCallback((machineId: string, recipeId: string = '') => {
        setState(prev => {
            // Comprar de novo a mesma linha amplia a que já existe
            const same = recipeId || machineId === LAB_ID
                ? prev.nodes.find(n => n.machineId === machineId && n.recipeId === recipeId && (n.tier ?? 1) === 1)
                : undefined;
            return {
                ...prev,
                nodes: same
                    ? prev.nodes.map(n => n === same ? { ...n, count: n.count + 1 } : n)
                    : [...prev.nodes, { id: Math.random().toString(36).substring(2, 9), machineId, recipeId, count: 1, modules: [] }]
            };
        });
    }, []);

    const removeNode = useCallback((nodeId: string) => {
        setState(prev => {
            const removed = prev.nodes.find(n => n.id === nodeId);
            if (!removed) return prev;
            const inventory = { ...prev.inventory };
            removed.modules?.forEach(id => { inventory[id] = (inventory[id] || 0) + 1; });
            return {
                ...prev,
                inventory,
                nodes: prev.nodes.filter(n => n.id !== nodeId)
            };
        });
    }, []);

    /** Enche a linha com um tipo de módulo do estoque e devolve os que estavam nela; `null` só devolve. */
    const setLineModule = useCallback((nodeId: string, moduleId: string | null) => {
        setState(prev => {
            const node = prev.nodes.find(n => n.id === nodeId);
            if (!node || (moduleId !== null && !INDUSTRY_MODULES[moduleId])) return prev;
            const inventory = { ...prev.inventory };
            node.modules?.forEach(id => { inventory[id] = (inventory[id] || 0) + 1; });
            const amount = moduleId ? Math.min(Math.floor(inventory[moduleId] || 0), getModuleCapacity(node)) : 0;
            if (moduleId) inventory[moduleId] = (inventory[moduleId] || 0) - amount;
            const modules = Array<string>(amount).fill(moduleId ?? '');
            return { ...prev, inventory, nodes: prev.nodes.map(n => n.id === nodeId ? { ...n, modules } : n) };
        });
    }, []);

    /** Sobe a linha inteira um nível; se outra linha já faz o mesmo nesse nível, as duas viram uma. */
    const upgradeNode = useCallback((nodeId: string) => {
        setState(prev => {
            const node = prev.nodes.find(n => n.id === nodeId);
            const machine = MACHINES.find(m => m.id === node?.machineId);
            const tier = (node?.tier ?? 1) + 1;
            if (!machine || tier > getMaxTier(machine)) return prev;
            return { ...prev, nodes: mergeLines(prev.nodes.map(n => n.id === nodeId ? { ...n, tier } : n)) };
        });
    }, []);

    const clearRefund = useCallback(() => setState(prev => ({ ...prev, refund: 0 })), []);

    const updateNode = useCallback((nodeId: string, updates: Partial<MachineNode>) => {
        setState(prev => ({
            ...prev,
            nodes: prev.nodes.map(n => n.id === nodeId ? { ...n, ...updates } : n)
        }));
    }, []);

    const startResearch = useCallback((techId: string) => {
        setState(prev => {
            const tech = FACTORIO_TECHS.find(t => t.id === techId);
            if (!tech) return prev;
            // Check prerequisites
            const hasPrereqs = tech.prerequisites.every(p => prev.unlockedTechs.includes(p));
            if (!hasPrereqs && tech.prerequisites.length > 0) return prev;
            return {
                ...prev,
                activeResearch: techId
            };
        });
    }, []);

    const buildRocketPart = useCallback(() => {
        setState(prev => {
            const currentParts = prev.rocketPartsBuilt || 0;
            if (currentParts >= 100) return prev;

            const hasDensity = (prev.inventory['low_density_structure'] || 0) >= 1;
            const hasFuel = (prev.inventory['rocket_fuel'] || 0) >= 1;
            const hasControl = (prev.inventory['rocket_control_unit'] || 0) >= 1;

            if (!hasDensity || !hasFuel || !hasControl) return prev;

            return {
                ...prev,
                inventory: {
                    ...prev.inventory,
                    'low_density_structure': prev.inventory['low_density_structure'] - 1,
                    'rocket_fuel': prev.inventory['rocket_fuel'] - 1,
                    'rocket_control_unit': prev.inventory['rocket_control_unit'] - 1
                },
                rocketPartsBuilt: currentParts + 1
            };
        });
    }, []);

    const launchRocket = useCallback(() => {
        const { rocketPartsBuilt = 0, inventory } = stateRef.current;
        const success = rocketPartsBuilt >= 100 && (inventory['satellite'] || 0) >= 1;
        // Um clique duplo no mesmo quadro não pode pagar as recompensas de novo
        if (success) stateRef.current = { ...stateRef.current, rocketPartsBuilt: 0 };
        setState(prev => {
            const currentParts = prev.rocketPartsBuilt || 0;
            const hasSat = (prev.inventory['satellite'] || 0) >= 1;

            if (currentParts < 100 || !hasSat) return prev;

            return {
                ...prev,
                inventory: {
                    ...prev.inventory,
                    'satellite': prev.inventory['satellite'] - 1,
                    'science_white': (prev.inventory['science_white'] || 0) + ROCKET_REWARDS.science
                },
                rocketPartsBuilt: 0,
                rocketsLaunched: (prev.rocketsLaunched || 0) + 1
            };
        });
        return success;
    }, []);

    const setBeltTier = useCallback((tier: 'yellow' | 'red' | 'blue') => {
        setState(prev => ({ ...prev, selectedBeltTier: tier }));
    }, []);

    const setInserterTier = useCallback((tier: 'basic' | 'fast' | 'stack') => {
        setState(prev => ({ ...prev, selectedInserterTier: tier }));
    }, []);

    const toggleScpChamber = useCallback((anomalyId: string) => {
        setState(prev => {
            const scp = prev.scpFoundation || INITIAL_SCP_STATE;
            const updated = scp.anomalies.map(a =>
                a.id === anomalyId ? { ...a, active: !a.active } : a
            );
            return {
                ...prev,
                scpFoundation: {
                    ...scp,
                    anomalies: updated
                }
            };
        });
    }, []);

    const assignHeroToScp = useCallback((anomalyId: string, heroId: string | null) => {
        setState(prev => {
            const scp = prev.scpFoundation || INITIAL_SCP_STATE;
            const updated = scp.anomalies.map(a =>
                a.id === anomalyId ? { ...a, assignedHeroId: heroId } : a
            );
            return {
                ...prev,
                scpFoundation: {
                    ...scp,
                    anomalies: updated
                }
            };
        });
    }, []);

    const executeScp914 = useCallback((inputItemId: string, mode: Scp914Mode): Scp914Result => {
        let result: Scp914Result = {
            success: false,
            mode,
            inputItemId,
            message: 'Erro desconhecido ao acionar SCP-914.'
        };

        setState(prev => {
            const res = transmuteWithScp914(inputItemId, mode, prev.inventory);
            result = res.result;
            if (!res.result.success) return prev;

            const scp = prev.scpFoundation || INITIAL_SCP_STATE;
            const historyEntry = {
                inputItem: inputItemId,
                outputItem: res.result.outputItemId || 'unknown',
                mode,
                timestamp: Date.now()
            };

            return {
                ...prev,
                inventory: res.updatedInventory,
                scpFoundation: {
                    ...scp,
                    transmuterHistory: [historyEntry, ...(scp.transmuterHistory || []).slice(0, 9)]
                }
            };
        });

        return result;
    }, []);

    const respondToBreach = useCallback((
        anomalyId: string,
        method: 'blast_doors' | 'mtf_strike' | 'sedative',
        partyPower: number = 1000
    ): { success: boolean; message: string } => {
        let opResult = { success: false, message: 'Operação não executada.' };

        setState(prev => {
            const scp = prev.scpFoundation || INITIAL_SCP_STATE;
            const res = resolveContainmentBreach(scp, anomalyId, method, prev.inventory, partyPower);
            opResult = { success: res.success, message: res.message };

            if (!res.success) return prev;

            return {
                ...prev,
                inventory: res.updatedInventory,
                scpFoundation: res.updatedState
            };
        });

        return opResult;
    }, []);

    const unlockScpSite = useCallback(() => {
        setState(prev => {
            const scp = prev.scpFoundation || INITIAL_SCP_STATE;
            return {
                ...prev,
                scpFoundation: {
                    ...scp,
                    unlocked: true
                }
            };
        });
    }, []);

    const processTick = useCallback((deltaSeconds: number, costReduction: number = 0, fighting: boolean = false) => {
        setState(prev => {
            const { state: advanced, result } = advanceIndustry(prev, deltaSeconds, costReduction);

            // O Arsenal gasta por segundo de luta, sem os bônus de velocidade da fábrica
            const supply = supplyArsenal(prev.arsenal ?? INITIAL_ARSENAL, advanced.inventory, 1, fighting);
            const flowPerSecond = { ...result.flowPerSecond };
            ARSENAL_LINES.filter(line => supply.state.running.includes(line.id)).forEach(line => {
                flowPerSecond[line.itemId] = (flowPerSecond[line.itemId] || 0) - getArsenalRate(line) / deltaSeconds;
            });

            setMetrics({
                powerGenerated: result.powerGenerated,
                powerConsumed: result.powerConsumed,
                powerEfficiency: result.powerEfficiency,
                flowPerSecond,
                labsActiveCount: result.labsActiveCount,
                emission: result.emission,
                cleaning: result.cleaning,
                lineStatus: result.lineStatus
            });

            // Simulação SCP se desbloqueado
            let currentInv = supply.inventory;
            let updatedScpState = prev.scpFoundation;

            if (prev.scpFoundation && prev.scpFoundation.unlocked) {
                const scpRes = simulateScpTick(
                    prev.scpFoundation,
                    result.powerGenerated,
                    result.powerConsumed,
                    currentInv,
                    [],
                    deltaSeconds
                );
                updatedScpState = scpRes.updatedState;
                currentInv = scpRes.updatedInventory;
            }

            return {
                ...advanced,
                inventory: currentInv,
                arsenal: supply.state,
                scpFoundation: updatedScpState,
                tickSpeed: deltaSeconds,
                tickCostReduction: costReduction
            };
        });
    }, []);

    // Um clique duplo no mesmo quadro não pode pagar o mesmo pedido duas vezes
    const lastDelivery = useRef('');
    /** Tira os itens do estoque e passa ao próximo pedido. `false` se não havia o bastante. */
    const deliverOrder = useCallback((order: IndustryOrder, access: RecipeAccess): boolean => {
        const { inventory, orders } = stateRef.current;
        const key = `${order.client}:${orders?.[order.client]?.done ?? 0}`;
        if (lastDelivery.current === key || (inventory[order.itemId] || 0) < order.amount) return false;
        lastDelivery.current = key;
        setState(prev => ({
            ...prev,
            inventory: { ...prev.inventory, [order.itemId]: Math.max(0, (prev.inventory[order.itemId] || 0) - order.amount) },
            orders: advanceOrder(order.client, prev.orders, access, true)
        }));
        return true;
    }, []);

    const skipOrder = useCallback((client: OrderClient, access: RecipeAccess) => {
        setState(prev => ({ ...prev, orders: advanceOrder(client, prev.orders, access, false) }));
    }, []);

    const toggleArsenal = useCallback((id: ArsenalLineId) => {
        setState(prev => ({ ...prev, arsenal: toggleArsenalLine(prev.arsenal, id) }));
    }, []);

    return {
        ...state,
        metrics,
        addNode,
        removeNode,
        updateNode,
        setLineModule,
        upgradeNode,
        clearRefund,
        startResearch,
        buildRocketPart,
        launchRocket,
        setBeltTier,
        setInserterTier,
        toggleScpChamber,
        assignHeroToScp,
        executeScp914,
        respondToBreach,
        unlockScpSite,
        processTick,
        deliverOrder,
        skipOrder,
        toggleArsenal,
        setIndustryState: setState
    };
}
