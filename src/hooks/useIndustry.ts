import { useState, useEffect, useCallback, useRef } from 'react';
import { INDUSTRY_MODULES, LAB_ID, MACHINES, SPACE_TECH, hasParts, getMaxTier, getModuleCapacity, mergeLines, type LineStatus, type MachineNode, type MachineParts } from '../engine/industry';
import {
    INITIAL_SCP_STATE,
    simulateScpTick,
    transmuteWithScp914,
    resolveContainmentBreach
} from '../engine/scpFoundation';
import { refundEarlyLabs, upgradeSavedFactory } from '../engine/industrySave';
import { advanceEra, deliverToQuota, resolveSavedEra, sanitizeQuotaDelivery, type IndustryEra } from '../engine/industryEras';
import { getPerksFromTechs, isFactoryPerk, type FactoryPerkId } from '../engine/factoryBonuses';
import { advanceIndustry, type IndustryOfflineReport, type IndustryProgress } from '../engine/industryProgress';
import { advanceOrder, sanitizeOrders, type IndustryOrder, type OrderClient, type OrdersState } from '../engine/industryOrders';
import { INITIAL_ARSENAL, getArsenalRate, ARSENAL_LINES, sanitizeArsenal, supplyArsenal, toggleArsenalLine, type ArsenalLineId } from '../engine/arsenal';
import { sanitizeSmog } from '../engine/pollution';
import { ROCKET_REWARDS } from '../engine/rocketRewards';
import type { RecipeAccess } from '../engine/industryDiagnosis';
import type { ScpFoundationState, Scp914Mode, Scp914Result } from '../engine/types';

const INDUSTRY_SAVE_KEY = 'rpg_eternal_industry';
const MAIN_SAVE_KEY = 'rpg_eternal_save_v6';

/** Plantas que a M.E.G. já tinha quando o save ainda não conhecia as eras. */
const readSavedMegTechs = (): string[] => {
    try {
        const techs: unknown = JSON.parse(localStorage.getItem(MAIN_SAVE_KEY) ?? '{}')?.backroomsUnlockedTechs;
        return Array.isArray(techs) ? techs.filter((id): id is string => typeof id === 'string') : [];
    } catch {
        return [];
    }
};

export interface IndustryState extends IndustryProgress {
    /** O Silo é uma obra única: sem ele não há foguete */
    siloBuilt?: boolean;
    rocketPartsBuilt?: number;
    scpFoundation?: ScpFoundationState;
    orders?: OrdersState;
    /** Ouro das máquinas que saíram do jogo, à espera de ser devolvido */
    refund?: number;
    /** Bônus que um save antigo já tinha por possuir o item, ou ter feito a pesquisa, antes das eras */
    keptPerks?: FactoryPerkId[];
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
            era: 0,
            quotaDelivered: {},
            rocketPartsBuilt: 0,
            rocketsLaunched: 0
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
                        const kept: unknown[] = Array.isArray(parsed.keptPerks) ? parsed.keptPerks : [];
                        safeState.keptPerks = [...new Set([...kept.filter(isFactoryPerk), ...upgraded.keptPerks])];
                        safeState.refund = upgraded.refund + Math.max(0, Number(parsed.refund) || 0);
                    }

                    // Saves de antes das eras: as pesquisas viram a era equivalente e os bônus delas ficam
                    const techs: string[] = Array.isArray(parsed.unlockedTechs)
                        ? parsed.unlockedTechs.filter((id: unknown): id is string => typeof id === 'string') : [];
                    const era = resolveSavedEra(parsed.era, {
                        unlockedTechs: techs, nodes: safeState.nodes, megTechs: readSavedMegTechs(),
                        rocketsLaunched: Number(parsed.rocketsLaunched) || 0, rocketPartsBuilt: Number(parsed.rocketPartsBuilt) || 0
                    });
                    safeState.era = era;
                    safeState.quotaDelivered = sanitizeQuotaDelivery(parsed.quotaDelivered, era);
                    safeState.keptPerks = [...new Set([...(safeState.keptPerks ?? []), ...getPerksFromTechs(techs)])];
                    Object.assign(safeState, refundEarlyLabs({ nodes: safeState.nodes, inventory: safeState.inventory, refund: safeState.refund ?? 0 }, era));

                    // Antes a pesquisa espacial ficava concluída, sem efeito; agora conta como o nível 1
                    safeState.spaceProductivityLevel = Math.max(0, Math.floor(Number(parsed.spaceProductivityLevel) || 0)) || (techs.includes(SPACE_TECH.id) ? 1 : 0);
                    safeState.spaceProgress = Math.max(0, Number(parsed.spaceProgress ?? parsed.researchProgress?.[SPACE_TECH.id]) || 0);
                    safeState.orders = sanitizeOrders(parsed.orders);
                    safeState.arsenal = sanitizeArsenal(parsed.arsenal);
                    safeState.smog = sanitizeSmog(parsed.smog);
                    safeState.tickSpeed = Number(parsed.tickSpeed) > 0 ? Number(parsed.tickSpeed) : 1;
                    safeState.tickCostReduction = Number(parsed.tickCostReduction) > 0 ? Number(parsed.tickCostReduction) : 0;

                    safeState.rocketPartsBuilt = typeof parsed.rocketPartsBuilt === 'number' ? parsed.rocketPartsBuilt : 0;
                    safeState.rocketsLaunched = typeof parsed.rocketsLaunched === 'number' ? parsed.rocketsLaunched : 0;
                    // Quem já montava o foguete antes de o Silo ser cobrado fica com ele
                    safeState.siloBuilt = parsed.siloBuilt === true || (safeState.rocketPartsBuilt ?? 0) > 0 || (safeState.rocketsLaunched ?? 0) > 0;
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

    /** Retira uma máquina da linha; os módulos que não cabem mais voltam ao estoque. */
    const shrinkNode = useCallback((nodeId: string) => {
        setState(prev => {
            const node = prev.nodes.find(n => n.id === nodeId);
            if (!node || node.count <= 1) return prev;
            const smaller = { ...node, count: node.count - 1 };
            const installed = node.modules ?? [];
            const kept = installed.slice(0, getModuleCapacity(smaller));
            const inventory = { ...prev.inventory };
            installed.slice(kept.length).forEach(id => { inventory[id] = (inventory[id] || 0) + 1; });
            return { ...prev, inventory, nodes: prev.nodes.map(n => n.id === nodeId ? { ...smaller, modules: kept } : n) };
        });
    }, []);

    /** Entrega ao projeto da próxima era o que houver no estoque. */
    const deliverQuota = useCallback(() => setState(deliverToQuota), []);

    /** Não faz nada se faltar parte da cota ou a planta da M.E.G. */
    const advanceToNextEra = useCallback((blueprintEra: IndustryEra) => setState(prev => advanceEra(prev, blueprintEra)), []);

    /** Gasta as peças de uma compra. `false` se o estoque não bastar, mesmo num clique duplo no mesmo quadro. */
    const spendParts = useCallback((parts: MachineParts): boolean => {
        if (!hasParts(parts, stateRef.current.inventory)) return false;
        const pay = (inventory: Record<string, number>) => ({
            ...inventory,
            ...Object.fromEntries(Object.entries(parts).map(([id, amount]) => [id, Math.max(0, (inventory[id] || 0) - amount)]))
        });
        stateRef.current = { ...stateRef.current, inventory: pay(stateRef.current.inventory) };
        setState(prev => ({ ...prev, inventory: pay(prev.inventory) }));
        return true;
    }, []);

    const buildSilo = useCallback(() => setState(prev => ({ ...prev, siloBuilt: true })), []);

    const buildRocketPart = useCallback(() => {
        setState(prev => {
            const currentParts = prev.rocketPartsBuilt || 0;
            if (!prev.siloBuilt || currentParts >= 100) return prev;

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
        shrinkNode,
        deliverQuota,
        advanceToNextEra,
        spendParts,
        buildSilo,
        buildRocketPart,
        launchRocket,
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
