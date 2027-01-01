import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GardenPlot, LogEntry, Resources, SeedType } from '../engine/types';
import { SEEDS } from '../engine/types';
import type { IndustryState } from './useIndustry';
import { SEED_HERBS, harvestPlot, tickGarden } from '../engine/garden';
import { INDUSTRY_ITEMS } from '../engine/industry';
import type { IndustryEra } from '../engine/industryEras';
import { getDroneLock } from '../engine/industryMachines';
import {
    DEFAULT_LAYER_AUTOMATION_CONFIG, hydrateLayerAutomationConfig,
    type LayerAutomationConfig, type LayerAutomationToggleKey
} from '../engine/layerAutomation';
import {
    DRONE_SPECS, createStorageHub, createSupplyRoute, simulateLogisticsTick,
    type DroneTier, type LogisticsDrone
} from '../engine/logisticsNetwork';

/** Uma viagem de drone (capacidade × velocidade) leva 10s de jogo. */
export const TRIP_SECONDS = 10;
export const MAX_DRONES = 20;
export const MAX_STORAGE_LEVEL = 9;
/** Upgrade do Starlight que acelera a frota. */
export const DRONE_SPEED_UPGRADE_ID = 'drone_overdrive';
export const DRONE_SPEED_PER_LEVEL = 0.2;
export const DRONE_SPEED_MAX_LEVEL = 5;

export const getStarlightDroneBonus = (upgrades: Record<string, number>): number =>
    Math.max(0, Math.min(DRONE_SPEED_MAX_LEVEL, upgrades[DRONE_SPEED_UPGRADE_ID] || 0)) * DRONE_SPEED_PER_LEVEL;

export interface LogisticsCost {
    gold: number;
    items: Record<string, number>;
}

export const DRONE_CATALOG: Record<DroneTier, { name: string; emoji: string; cost: LogisticsCost }> = {
    mk1: { name: 'Drone Mk1', emoji: '🚁', cost: { gold: 20_000, items: { iron_gear: 10, basic_circuit: 5 } } },
    mk2: { name: 'Drone Mk2', emoji: '🛩️', cost: { gold: 100_000, items: { electric_engine: 5, advanced_circuit: 10 } } },
    mk3_starlight: { name: 'Drone Mk3 Starlight', emoji: '🛸', cost: { gold: 500_000, items: { advanced_circuit: 30, processing_unit: 10 } } }
};
const DRONE_TIERS = Object.keys(DRONE_CATALOG) as DroneTier[];

type MineResource = 'copper' | 'iron' | 'mithril' | 'herbs';
type StoreRef = { store: 'resources'; key: MineResource } | { store: 'industry'; key: string };

interface HubDef {
    name: string;
    emoji: string;
    ref: StoreRef;
    /** Capacidade no nível 0 do armazém; só limita entregas de drones */
    capacity: number;
    /** Estoque que os drones nunca retiram */
    reserve: number;
}

export const LOGISTICS_HUBS = {
    copper: { name: 'Mina/Forja: Cobre', emoji: '🟠', ref: { store: 'resources', key: 'copper' }, capacity: 2000, reserve: 100 },
    iron: { name: 'Mina/Forja: Ferro', emoji: '⚪', ref: { store: 'resources', key: 'iron' }, capacity: 2000, reserve: 100 },
    copper_ore: { name: 'Indústria: Minério de Cobre', emoji: '🪨', ref: { store: 'industry', key: 'copper_ore' }, capacity: 1000, reserve: 0 },
    iron_ore: { name: 'Indústria: Minério de Ferro', emoji: '🪨', ref: { store: 'industry', key: 'iron_ore' }, capacity: 1000, reserve: 0 },
    copper_ingot: { name: 'Indústria: Placa de Cobre', emoji: '🧱', ref: { store: 'industry', key: 'copper_ingot' }, capacity: 1000, reserve: 20 },
    iron_ingot: { name: 'Indústria: Placa de Ferro', emoji: '🧱', ref: { store: 'industry', key: 'iron_ingot' }, capacity: 1000, reserve: 20 },
    steel_plate: { name: 'Indústria: Placa de Aço', emoji: '💳', ref: { store: 'industry', key: 'steel_plate' }, capacity: 1000, reserve: 20 },
    mithril: { name: 'Forja: Mithril', emoji: '🔷', ref: { store: 'resources', key: 'mithril' }, capacity: 200, reserve: 0 },
    herbs: { name: 'Vila: Ervas', emoji: '🌿', ref: { store: 'resources', key: 'herbs' }, capacity: 1000, reserve: 0 }
} as const satisfies Record<string, HubDef>;
export type LogisticsHubId = keyof typeof LOGISTICS_HUBS;

export type LogisticsRouteId = 'mine_copper' | 'mine_iron' | 'forge_copper' | 'forge_iron' | 'forge_mithril' | 'garden_harvest';

interface RouteDef {
    name: string;
    /** `garden` colhe canteiros maduros em vez de esvaziar um hub */
    from: LogisticsHubId | 'garden';
    to: LogisticsHubId;
    /** Conversão de um lote: `give` unidades da origem viram `get` do destino */
    give: number;
    get: number;
    priority: number;
    cost: LogisticsCost;
}

export const LOGISTICS_ROUTES: Record<LogisticsRouteId, RouteDef> = {
    garden_harvest: { name: 'Jardim → Vila (colheita)', from: 'garden', to: 'herbs', give: 1, get: 1, priority: 5, cost: { gold: 15_000, items: { iron_gear: 10 } } },
    mine_copper: { name: 'Mina → Indústria (cobre)', from: 'copper', to: 'copper_ore', give: 1, get: 1, priority: 4, cost: { gold: 10_000, items: { iron_gear: 20 } } },
    mine_iron: { name: 'Mina → Indústria (ferro)', from: 'iron', to: 'iron_ore', give: 1, get: 1, priority: 4, cost: { gold: 10_000, items: { iron_gear: 20 } } },
    forge_mithril: { name: 'Indústria → Forja (aço em mithril)', from: 'steel_plate', to: 'mithril', give: 20, get: 1, priority: 3, cost: { gold: 100_000, items: { iron_gear: 50, steel_plate: 50 } } },
    forge_copper: { name: 'Indústria → Forja (cobre)', from: 'copper_ingot', to: 'copper', give: 1, get: 1, priority: 2, cost: { gold: 25_000, items: { iron_gear: 30 } } },
    forge_iron: { name: 'Indústria → Forja (ferro)', from: 'iron_ingot', to: 'iron', give: 1, get: 1, priority: 2, cost: { gold: 25_000, items: { iron_gear: 30 } } }
};
export const LOGISTICS_ROUTE_IDS = (Object.keys(LOGISTICS_ROUTES) as LogisticsRouteId[])
    .sort((a, b) => LOGISTICS_ROUTES[b].priority - LOGISTICS_ROUTES[a].priority);

const MAX_HARVEST = Math.max(...Object.values(SEEDS).map(s => s.harvestYield.max));

export interface LogisticsRouteState {
    active: boolean;
    /** Fração do próximo lote já percorrida (0 a 1); não representa itens */
    progress: number;
    /** Total entregue no destino */
    delivered: number;
}

export interface LogisticsState {
    drones: Record<DroneTier, number>;
    /** Só rotas já construídas */
    routes: Partial<Record<LogisticsRouteId, LogisticsRouteState>>;
    storageLevel: number;
    /** Replanta a mesma semente (pagando o ouro dela) após a colheita automática */
    autoReplant: boolean;
    /** Configuração opcional de automação de camadas (retrocompatível com saves antigos) */
    layerAutomation?: LayerAutomationConfig;
}

export const INITIAL_LOGISTICS_STATE: LogisticsState = {
    drones: { mk1: 0, mk2: 0, mk3_starlight: 0 },
    routes: {},
    storageLevel: 0,
    autoReplant: true
};

const asRecord = (value: unknown): Record<string, unknown> =>
    value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};

const asCount = (value: unknown, max: number): number =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : 0;

/** Aceita saves antigos, parciais ou corrompidos: o que não for reconhecido volta ao valor inicial. */
export const hydrateLogisticsState = (saved: unknown): LogisticsState => {
    const raw = asRecord(saved);
    const rawDrones = asRecord(raw.drones);
    const rawRoutes = asRecord(raw.routes);

    const drones = { ...INITIAL_LOGISTICS_STATE.drones };
    let slots = MAX_DRONES;
    for (const tier of [...DRONE_TIERS].reverse()) {
        drones[tier] = asCount(rawDrones[tier], slots);
        slots -= drones[tier];
    }

    const routes: LogisticsState['routes'] = {};
    for (const id of LOGISTICS_ROUTE_IDS) {
        const route = rawRoutes[id];
        if (!route || typeof route !== 'object') continue;
        const { active, progress, delivered } = route as Record<string, unknown>;
        routes[id] = {
            active: active === true,
            progress: typeof progress === 'number' && progress >= 0 && progress < 1 ? progress : 0,
            delivered: asCount(delivered, Number.MAX_SAFE_INTEGER)
        };
    }

    const hydrated: LogisticsState = {
        drones,
        routes,
        storageLevel: asCount(raw.storageLevel, MAX_STORAGE_LEVEL),
        autoReplant: typeof raw.autoReplant === 'boolean' ? raw.autoReplant : INITIAL_LOGISTICS_STATE.autoReplant
    };
    if (raw.layerAutomation !== undefined) {
        hydrated.layerAutomation = hydrateLayerAutomationConfig(raw.layerAutomation);
    }
    return hydrated;
};

export const getDroneCost = (tier: DroneTier, owned: number): LogisticsCost => ({
    gold: Math.floor(DRONE_CATALOG[tier].cost.gold * (1 + owned * 0.25)),
    items: DRONE_CATALOG[tier].cost.items
});

export const getStorageCost = (level: number): LogisticsCost => ({
    gold: 25_000 * (level + 1),
    items: { steel_plate: 50 * (level + 1) }
});

export const formatLogisticsCost = (cost: LogisticsCost): string => [
    `${cost.gold.toLocaleString()} Ouro`,
    ...Object.entries(cost.items).map(([id, n]) => `${n} ${INDUSTRY_ITEMS.find(i => i.id === id)?.name || id}`)
].join(' + ');

const canPay = (cost: LogisticsCost, gold: number, inventory: Record<string, number>): boolean =>
    gold >= cost.gold && Object.entries(cost.items).every(([id, n]) => (inventory[id] || 0) >= n);

export type RouteStatus = 'locked' | 'off' | 'no_drones' | 'source_empty' | 'target_full' | 'no_power' | 'waiting_drone' | 'running';

export const ROUTE_STATUS_LABELS: Record<RouteStatus, string> = {
    locked: 'Rota não construída',
    off: 'Desligada',
    no_drones: 'Parada: nenhum drone na frota',
    source_empty: 'Parada: origem vazia (ou na reserva mínima)',
    target_full: 'Parada: destino cheio',
    no_power: 'Parada: sem energia excedente na Indústria',
    waiting_drone: 'Parada: todos os drones estão em outras rotas',
    running: 'Em operação'
};

export interface RouteReport {
    id: LogisticsRouteId;
    status: RouteStatus;
    drones: number;
    /** Unidades por segundo que os drones alocados conseguem entregar (canteiros/s no Jardim) */
    ratePerSecond: number;
}

export interface LogisticsStocks {
    resources: Resources;
    inventory: Record<string, number>;
    plots: GardenPlot[];
}

export interface LogisticsEnvironment {
    powerAvailableMW: number;
    starlightBonus: number;
    automationMult: number;
}

export interface LogisticsPlan {
    reports: RouteReport[];
    /** Lotes inteiros a transferir */
    lots: Partial<Record<LogisticsRouteId, number>>;
    progress: Partial<Record<LogisticsRouteId, number>>;
    powerUsedMW: number;
    /** 0 a 1; abaixo de 1 a energia limita a velocidade */
    efficiency: number;
}

const getCapacity = (hubId: LogisticsHubId, storageLevel: number): number =>
    LOGISTICS_HUBS[hubId].capacity * (1 + storageLevel);

const readStock = (ref: StoreRef, stocks: LogisticsStocks): number =>
    (ref.store === 'resources' ? stocks.resources[ref.key] : stocks.inventory[ref.key]) || 0;

const isRipe = (plot: GardenPlot): boolean => Boolean(plot.seed) && plot.growth >= 100;

/**
 * Planeja um tick sem alterar nada. Cada rota vira uma rede do motor em que os
 * hubs contam lotes: é isso que permite converter recursos sem criar frações.
 */
export const planLogistics = (
    state: LogisticsState,
    stocks: LogisticsStocks,
    env: LogisticsEnvironment,
    deltaSeconds = 1
): LogisticsPlan => {
    // Cópia de trabalho: uma rota enxerga o que a anterior moveu neste mesmo tick
    const stock = Object.fromEntries(
        Object.entries(LOGISTICS_HUBS).map(([id, hub]) => [id, readStock(hub.ref, stocks)])
    ) as Record<LogisticsHubId, number>;
    const ripePlots = stocks.plots.filter(isRipe).length;

    const measure = (id: LogisticsRouteId) => {
        const def = LOGISTICS_ROUTES[id];
        const available = def.from === 'garden'
            ? ripePlots
            : Math.floor((stock[def.from] - LOGISTICS_HUBS[def.from].reserve) / def.give);
        // A colheita é sorteada: só decola se o melhor resultado couber no hub
        const lotSize = def.from === 'garden' ? MAX_HARVEST : def.get;
        const free = Math.floor((getCapacity(def.to, state.storageLevel) - stock[def.to]) / lotSize);
        return { available: Math.max(0, available), free: Math.max(0, free) };
    };

    const fleet: LogisticsDrone[] = [...DRONE_TIERS].reverse().flatMap(tier =>
        Array.from({ length: state.drones[tier] }, (_, i) => ({
            id: `${tier}_${i}`,
            tier,
            capacity: DRONE_SPECS[tier].capacity,
            speed: DRONE_SPECS[tier].speed,
            energyUsagePerSecond: DRONE_SPECS[tier].energyUsage,
            status: 'idle' as const
        }))
    );

    const status = {} as Record<LogisticsRouteId, RouteStatus>;
    const ready: LogisticsRouteId[] = [];
    for (const id of LOGISTICS_ROUTE_IDS) {
        const route = state.routes[id];
        const { available, free } = measure(id);
        status[id] = !route ? 'locked'
            : !route.active ? 'off'
                : fleet.length === 0 ? 'no_drones'
                    : available <= 0 ? 'source_empty'
                        : free <= 0 ? 'target_full'
                            : env.powerAvailableMW <= 0 ? 'no_power'
                                : 'running';
        if (status[id] === 'running') ready.push(id);
    }

    // Drones são repartidos em rodízio, começando pela rota de maior prioridade
    const assigned = Object.fromEntries(ready.map(id => [id, [] as LogisticsDrone[]])) as Record<LogisticsRouteId, LogisticsDrone[]>;
    if (ready.length > 0) fleet.forEach((drone, i) => assigned[ready[i % ready.length]].push(drone));

    const draw = (drones: LogisticsDrone[]) => drones.reduce((sum, d) => sum + d.energyUsagePerSecond, 0);
    const required = ready.length > 0 ? draw(fleet) : 0;
    const efficiency = required > 0 ? Math.min(1, env.powerAvailableMW / required) : 1;

    const plan: LogisticsPlan = { reports: [], lots: {}, progress: {}, powerUsedMW: required * efficiency, efficiency };
    for (const id of LOGISTICS_ROUTE_IDS) {
        const def = LOGISTICS_ROUTES[id];
        const drones = assigned[id] || [];
        if (status[id] === 'running' && drones.length === 0) status[id] = 'waiting_drone';

        const lotsPerSecond = drones.reduce((sum, d) => sum + d.capacity * d.speed, 0)
            * (1 + env.starlightBonus) * env.automationMult * efficiency / TRIP_SECONDS;
        plan.reports.push({ id, status: status[id], drones: drones.length, ratePerSecond: lotsPerSecond * def.get });
        if (status[id] !== 'running') continue;

        const { available, free } = measure(id);
        if (available <= 0 || free <= 0) continue;
        const { itemsMoved } = simulateLogisticsTick({
            hubs: {
                from: createStorageHub('from', def.name, id, available, 0, available, available),
                to: createStorageHub('to', def.name, id, free)
            },
            // O motor usa um drone por rota: cada drone ganha a sua faixa
            routes: drones.map(d => createSupplyRoute(d.id, 'from', 'to', id, def.priority)),
            drones,
            availablePowerMW: draw(drones) * efficiency,
            starlightSpeedBonus: env.starlightBonus
        }, deltaSeconds * env.automationMult / TRIP_SECONDS);

        const total = (state.routes[id]?.progress || 0) + (itemsMoved[id] || 0);
        // O épsilon evita perder um lote para o arredondamento de 0,1 + 0,2
        const lots = Math.min(available, free, Math.floor(total + 1e-9));
        plan.lots[id] = lots;
        plan.progress[id] = Math.max(0, Math.min(total - lots, 0.999999));
        if (def.from !== 'garden') {
            stock[def.from] -= lots * def.give;
            stock[def.to] += lots * def.get;
        }
    }
    return plan;
};

export interface LogisticsContext {
    gold: number;
    resources: Resources;
    gardenPlots: GardenPlot[];
    /** Velocidade do Jardim (divindade, techs, sinergias); padrão 1 */
    gardenSpeedMult?: number;
    industryInventory: Record<string, number>;
    /** Energia que sobra na Indústria: metrics.powerGenerated − metrics.powerConsumed */
    powerAvailableMW: number;
    starlightUpgrades: Record<string, number>;
    /** DoctrineEffects.automationMult da doutrina atual */
    automationMult: number;
    setGold: React.Dispatch<React.SetStateAction<number>>;
    setResources: React.Dispatch<React.SetStateAction<Resources>>;
    setGardenPlots: React.Dispatch<React.SetStateAction<GardenPlot[]>>;
    setIndustryState?: React.Dispatch<React.SetStateAction<IndustryState>>;
    /** Credita a espécie da erva para a culinária (fusion.addHerbSpecies) */
    addHerbSpecies?: (herbId: string, amount: number) => void;
    addLog: (message: string, type?: LogEntry['type']) => void;
    /** Pesquisas da M.E.G. e era da fábrica; sem a era, nenhum drone é travado */
    megTechs?: string[];
    industryEra?: IndustryEra;
}

const applyDeltas = <T extends object>(base: T, deltas: Record<string, number>): T => {
    const next = { ...base } as Record<string, number>;
    for (const [key, delta] of Object.entries(deltas)) next[key] = Math.max(0, (next[key] || 0) + delta);
    return next as T;
};

const getEnvironment = (
    c: Pick<LogisticsContext, 'powerAvailableMW' | 'starlightUpgrades' | 'automationMult'>
): LogisticsEnvironment => ({
    powerAvailableMW: Math.max(0, c.powerAvailableMW || 0),
    starlightBonus: getStarlightDroneBonus(c.starlightUpgrades),
    automationMult: Math.max(0, c.automationMult)
});

/** Os canteiros guardam só a hora do plantio; sem o modal aberto ninguém atualiza `growth`. */
const getStocks = (
    c: Pick<LogisticsContext, 'resources' | 'industryInventory' | 'gardenPlots' | 'gardenSpeedMult'>, now: number
): LogisticsStocks => ({
    resources: c.resources,
    inventory: c.industryInventory,
    plots: now > 0 ? tickGarden(c.gardenPlots, now, c.gardenSpeedMult ?? 1) : c.gardenPlots
});

/**
 * Frota de drones que move os estoques reais entre Mina, Indústria, Forja e Vila.
 * O estado guarda só frota e rotas: os hubs são lidos do próprio jogo.
 */
export function useLogistics(ctx: LogisticsContext) {
    const [state, setState] = useState<LogisticsState>(INITIAL_LOGISTICS_STATE);
    const [now, setNow] = useState(0);
    const stateRef = useRef(state);
    const ctxRef = useRef(ctx);
    useEffect(() => { ctxRef.current = ctx; });

    // A ref é a fonte de verdade: cliques seguidos no mesmo render não gastam o recurso duas vezes.
    const commit = useCallback((next: LogisticsState) => {
        stateRef.current = next;
        setState(next);
    }, []);

    const patch = useCallback((changes: Partial<LogisticsState>) => {
        commit({ ...stateRef.current, ...changes });
    }, [commit]);

    const hydrate = useCallback((saved: unknown) => commit(hydrateLogisticsState(saved)), [commit]);

    const moveIndustry = useCallback((deltas: Record<string, number>) => {
        if (Object.keys(deltas).length === 0) return;
        const c = ctxRef.current;
        ctxRef.current = { ...c, industryInventory: applyDeltas(c.industryInventory, deltas) };
        c.setIndustryState?.(prev => ({ ...prev, inventory: applyDeltas(prev.inventory, deltas) }));
    }, []);

    const moveResources = useCallback((deltas: Record<string, number>) => {
        if (Object.keys(deltas).length === 0) return;
        const c = ctxRef.current;
        ctxRef.current = { ...c, resources: applyDeltas(c.resources, deltas) };
        c.setResources(prev => applyDeltas(prev, deltas));
    }, []);

    const spendGold = useCallback((amount: number) => {
        if (amount <= 0) return;
        const c = ctxRef.current;
        ctxRef.current = { ...c, gold: c.gold - amount };
        c.setGold(g => Math.max(0, g - amount));
    }, []);

    /** Debita ouro e itens; sem saldo, avisa no log e não cobra nada. */
    const pay = useCallback((cost: LogisticsCost): boolean => {
        const c = ctxRef.current;
        if (!c.setIndustryState || !canPay(cost, c.gold, c.industryInventory)) {
            c.addLog(`❌ Requer ${formatLogisticsCost(cost)}.`, 'error');
            return false;
        }
        spendGold(cost.gold);
        moveIndustry(Object.fromEntries(Object.entries(cost.items).map(([id, n]) => [id, -n])));
        return true;
    }, [moveIndustry, spendGold]);

    const buildDrone = useCallback((tier: DroneTier) => {
        const { megTechs = [], industryEra } = ctxRef.current;
        const lock = industryEra !== undefined ? getDroneLock(tier, industryEra, megTechs) : null;
        if (lock) {
            ctxRef.current.addLog(`❌ ${DRONE_CATALOG[tier].name}: ${lock}.`, 'error');
            return;
        }
        const { drones } = stateRef.current;
        const total = DRONE_TIERS.reduce((sum, t) => sum + drones[t], 0);
        if (total >= MAX_DRONES) {
            ctxRef.current.addLog(`❌ A frota comporta no máximo ${MAX_DRONES} drones.`, 'error');
            return;
        }
        if (!pay(getDroneCost(tier, drones[tier]))) return;
        patch({ drones: { ...drones, [tier]: drones[tier] + 1 } });
        ctxRef.current.addLog(`${DRONE_CATALOG[tier].emoji} ${DRONE_CATALOG[tier].name} entrou em serviço!`, 'success');
    }, [patch, pay]);

    const openRoute = useCallback((id: LogisticsRouteId) => {
        const { routes } = stateRef.current;
        const def = LOGISTICS_ROUTES[id];
        if (!def || routes[id] || !pay(def.cost)) return;
        patch({ routes: { ...routes, [id]: { active: true, progress: 0, delivered: 0 } } });
        ctxRef.current.addLog(`🚁 Rota aberta: ${def.name}.`, 'success');
    }, [patch, pay]);

    const toggleRoute = useCallback((id: LogisticsRouteId) => {
        const { routes } = stateRef.current;
        const route = routes[id];
        if (route) patch({ routes: { ...routes, [id]: { ...route, active: !route.active } } });
    }, [patch]);

    const upgradeStorage = useCallback(() => {
        const { storageLevel } = stateRef.current;
        if (storageLevel >= MAX_STORAGE_LEVEL || !pay(getStorageCost(storageLevel))) return;
        patch({ storageLevel: storageLevel + 1 });
    }, [patch, pay]);

    const toggleAutoReplant = useCallback(() => {
        patch({ autoReplant: !stateRef.current.autoReplant });
    }, [patch]);

    const toggleLayerAutomation = useCallback((key: LayerAutomationToggleKey) => {
        const current = stateRef.current.layerAutomation ?? DEFAULT_LAYER_AUTOMATION_CONFIG;
        patch({ layerAutomation: { ...current, [key]: !current[key] } });
    }, [patch]);

    const setDefaultAutoSeed = useCallback((defaultSeed?: SeedType) => {
        const current = stateRef.current.layerAutomation ?? DEFAULT_LAYER_AUTOMATION_CONFIG;
        patch({ layerAutomation: { ...current, defaultSeed } });
    }, [patch]);

    /** Colhe até `count` canteiros maduros e devolve as ervas obtidas. */
    const harvest = useCallback((plots: GardenPlot[], count: number, time: number): number => {
        const c = ctxRef.current;
        const changed = new Map<number, { before: GardenPlot; after: GardenPlot }>();
        let herbs = 0;
        let seedCost = 0;
        plots.forEach((plot, index) => {
            if (changed.size >= count || !plot.seed || !isRipe(plot)) return;
            const { newPlots, yieldAmount } = harvestPlot(plots, index);
            const price = SEEDS[plot.seed].cost;
            const replant = stateRef.current.autoReplant && c.gold - seedCost >= price;
            if (replant) seedCost += price;
            changed.set(plot.id, {
                before: plot,
                after: replant ? { ...newPlots[index], seed: plot.seed, plantedAt: time } : newPlots[index]
            });
            herbs += yieldAmount;
            c.addHerbSpecies?.(SEED_HERBS[plot.seed].id, yieldAmount);
        });

        const apply = (prev: GardenPlot[]) => prev.map(p => {
            const change = changed.get(p.id);
            return change && p.seed === change.before.seed && p.plantedAt === change.before.plantedAt ? change.after : p;
        });
        ctxRef.current = { ...ctxRef.current, gardenPlots: apply(c.gardenPlots) };
        c.setGardenPlots(apply);
        spendGold(seedCost);
        return herbs;
    }, [spendGold]);

    /** Avança a rede em 1 segundo. */
    const tick = useCallback((time: number = Date.now()) => {
        const s = stateRef.current;
        const c = ctxRef.current;
        if (!c.setIndustryState) return;
        const stocks = getStocks(c, time);
        const plan = planLogistics(s, stocks, getEnvironment(c));

        const deltas = { resources: {} as Record<string, number>, industry: {} as Record<string, number> };
        const add = (ref: StoreRef, amount: number) => {
            deltas[ref.store][ref.key] = (deltas[ref.store][ref.key] || 0) + amount;
        };
        const routes = { ...s.routes };
        for (const { id } of plan.reports) {
            const route = routes[id];
            const lots = plan.lots[id];
            if (!route || lots === undefined) continue;
            const def = LOGISTICS_ROUTES[id];
            let delivered = 0;
            if (lots > 0) {
                delivered = def.from === 'garden' ? harvest(stocks.plots, lots, time) : lots * def.get;
                if (def.from !== 'garden') add(LOGISTICS_HUBS[def.from].ref, -lots * def.give);
                add(LOGISTICS_HUBS[def.to].ref, delivered);
            }
            routes[id] = { ...route, progress: plan.progress[id] ?? 0, delivered: route.delivered + delivered };
        }
        if (Object.keys(plan.lots).length === 0) return;
        moveIndustry(deltas.industry);
        moveResources(deltas.resources);
        patch({ routes });
    }, [harvest, moveIndustry, moveResources, patch]);

    const isOperating = Object.values(state.routes).some(r => r?.active) && DRONE_TIERS.some(t => state.drones[t] > 0);
    useEffect(() => {
        if (!isOperating) return;
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [isOperating]);

    // O tick roda após o commit que o relógio provoca, e não dentro do setInterval: nesse ponto os
    // débitos já enfileirados pela Indústria foram aplicados e o ctx reflete o estoque de verdade.
    useEffect(() => {
        if (now > 0) tick(now);
    }, [now, tick]);

    const { gold, resources, industryInventory, gardenPlots, gardenSpeedMult, powerAvailableMW, starlightUpgrades, automationMult } = ctx;
    const env = useMemo(
        () => getEnvironment({ powerAvailableMW, starlightUpgrades, automationMult }),
        [powerAvailableMW, starlightUpgrades, automationMult]
    );
    const plan = useMemo(
        () => planLogistics(state, getStocks({ resources, industryInventory, gardenPlots, gardenSpeedMult }, now), env),
        [state, resources, industryInventory, gardenPlots, gardenSpeedMult, now, env]
    );
    const canAfford = useCallback(
        (cost: LogisticsCost) => canPay(cost, gold, industryInventory),
        [gold, industryInventory]
    );
    const hubs = useMemo(() => (Object.keys(LOGISTICS_HUBS) as LogisticsHubId[]).map(id => ({
        id,
        name: LOGISTICS_HUBS[id].name,
        emoji: LOGISTICS_HUBS[id].emoji,
        stock: readStock(LOGISTICS_HUBS[id].ref, { resources, inventory: industryInventory, plots: [] }),
        capacity: getCapacity(id, state.storageLevel),
        reserve: LOGISTICS_HUBS[id].reserve
    })), [resources, industryInventory, state.storageLevel]);

    const layerAutomation = state.layerAutomation ?? DEFAULT_LAYER_AUTOMATION_CONFIG;

    // Identidade estável: useGame memoiza o próprio retorno e pode depender deste objeto
    return useMemo(() => ({
        state,
        hydrate,
        tick,
        buildDrone,
        openRoute,
        toggleRoute,
        upgradeStorage,
        toggleAutoReplant,
        layerAutomation,
        toggleLayerAutomation,
        setDefaultAutoSeed,
        canAfford,
        hubs,
        reports: plan.reports,
        power: { availableMW: env.powerAvailableMW, usedMW: plan.powerUsedMW, efficiency: plan.efficiency },
        starlightBonus: env.starlightBonus,
        automationMult: env.automationMult
    }), [
        state, hydrate, tick, buildDrone, openRoute, toggleRoute, upgradeStorage, toggleAutoReplant,
        layerAutomation, toggleLayerAutomation, setDefaultAutoSeed, canAfford, hubs, plan, env
    ]);
}

export type Logistics = ReturnType<typeof useLogistics>;
