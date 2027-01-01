import React, { useState } from 'react';
import { Settings, Swords, Zap, Package, FlaskConical, Plus, Trash2, Cpu, Rocket, Lock, ClipboardList, ShieldAlert, ShoppingCart, X, Layers, List, Workflow, ChevronDown, ChevronUp } from 'lucide-react';
import { MACHINES, RECIPES, INDUSTRY_ITEMS, SPACE_TECH, countMachines, getExpandPrice, getLineEffects, getMachinePrice, getNodeMachine, getUpgradeParts, getUpgradePrice, hasParts, type LineStatus, type MachineInfo, type MachineNode, type MachineParts } from '../../engine/industry';
import {
    INDUSTRY_BLUEPRINTS,
    deployBlueprint,
    evaluateBlueprint,
    filterVisibleInventory
} from '../../engine/industryBlueprints';
import type { IndustryState } from '../../hooks/useIndustry';
import {
    DRONE_CATALOG, LOGISTICS_ROUTES, MAX_DRONES, MAX_STORAGE_LEVEL, ROUTE_STATUS_LABELS,
    formatLogisticsCost, getDroneCost, getStorageCost, type Logistics
} from '../../hooks/useLogistics';
import { DRONE_SPECS, type DroneTier } from '../../engine/logisticsNetwork';
import { GENERATOR_RECIPES, getLineFix, getRecipeLockText, type LineFix, type RecipeAccess } from '../../engine/industryDiagnosis';
import { LAST_ERA, getAdvanceBlock, getBlueprintEra, getEraTitle, getNextProject, getQuotaLines, type IndustryEra } from '../../engine/industryEras';
import { MAX_ROCKET_BONUSES, ROCKET_SPEED_BONUS, SPACE_PRODUCTIVITY_BONUS, getRocketSpeed, getSpaceTechPoints } from '../../engine/industryProgress';
import { MAX_FLEET_LAUNCHES, ROCKET_FLEET_BONUS, ROCKET_REWARDS, getRocketFleetMult } from '../../engine/rocketRewards';
import { ORDER_CLIENTS, getOrder, type IndustryOrder, type OrderClient, type OrderReward } from '../../engine/industryOrders';
import { AirQualityPanel } from '../industry/AirQualityPanel';
import { EraProjectPanel } from '../industry/EraProjectPanel';
import { FactoryColumns } from '../industry/FactoryColumns';
import { ItemBadge } from '../industry/ItemBadge';
import { LineCard } from '../industry/LineCard';
import { PriceTag } from '../industry/PriceTag';
import { PowerGridMeter } from '../industry/PowerGridMeter';
import { ArsenalPanel } from '../industry/ArsenalPanel';
import type { ArsenalLineId } from '../../engine/arsenal';
import { OrdersPanel } from '../industry/OrdersPanel';
import { LineStatusRow } from '../industry/LineStatusRow';
import { TierUpgrade } from '../industry/TierUpgrade';
import { ModuleSlots } from '../industry/ModuleSlots';
import { getDroneLock, getMachineLock } from '../../engine/industryMachines';
import { INITIAL_SCP_STATE, checkScpUnlockCondition } from '../../engine/scpFoundation';
import { LaplaceIndustryAdvisor } from '../industry/LaplaceIndustryAdvisor';
import type { LaplaceIndustryActionTarget } from '../../engine/laplaceIndustryAdvisor';
import type { LaplaceVoiceCuePlayer } from '../../engine/laplaceVoiceCue';

export type IndustryTab = 'factory' | 'orders' | 'arsenal' | 'research' | 'logistics';

interface IndustryModalProps {
    /** Aba mostrada ao abrir */
    initialTab?: IndustryTab;
    isOpen: boolean;
    onClose: () => void;
    industryState: IndustryState & {
        metrics: any;
        addNode: (machineId: string, recipeId?: string) => void;
        removeNode: (nodeId: string) => void;
        updateNode: (nodeId: string, updates: Partial<MachineNode>) => void;
        setLineModule?: (nodeId: string, moduleId: string | null) => void;
        upgradeNode?: (nodeId: string) => void;
        /** Gasta as peças de uma compra; `false` se faltar alguma */
        spendParts?: (parts: MachineParts) => boolean;
        buildSilo?: () => void;
        shrinkNode?: (nodeId: string) => void;
        deliverQuota?: () => void;
        advanceToNextEra?: (blueprintEra: IndustryEra) => void;
        buildRocketPart: () => void;
        launchRocket: () => boolean;
        deliverOrder?: (order: IndustryOrder, access: RecipeAccess) => boolean;
        skipOrder?: (client: OrderClient, access: RecipeAccess) => void;
        toggleArsenal?: (id: ArsenalLineId) => void;
    };
    gold: number;
    buyMachine: (cost: number, execute: () => void) => void;
    assignedPet?: any;
    costReduction?: number;
    /** Quem já pode fazer encomendas */
    orderClients?: Record<OrderClient, boolean>;
    onOrderReward?: (reward: OrderReward) => void;
    /** Entrega o que o foguete dá fora da fábrica: combustível, Luz Estelar e Frota */
    onRocketLaunched?: (previousLaunches: number) => void;
    backroomsFloor?: number;
    backroomsUnlockedTechs?: string[];
    /** As câmaras ficam no Terminal M.E.G.; aqui só há o atalho */
    onOpenScpSite?: () => void;
    /** Há heróis lutando: o Arsenal só gasta itens nesse caso */
    fighting?: boolean;
    /** Rede de drones; sem ela a aba Logística não aparece */
    logistics?: Logistics;
    isSoundOn?: boolean;
    laplaceVoicePlayer?: Pick<LaplaceVoiceCuePlayer, 'playCue' | 'stop'>;
}

const LogisticsPanel: React.FC<{ logistics: Logistics; era: IndustryEra; megTechs: string[] }> = ({ logistics, era, megTechs }) => {
    const { state, hubs, reports, power, starlightBonus, automationMult, canAfford } = logistics;
    const tiers = Object.keys(DRONE_CATALOG) as DroneTier[];
    const droneCount = tiers.reduce((sum, tier) => sum + state.drones[tier], 0);
    const storageCost = getStorageCost(state.storageLevel);
    const storageMaxed = state.storageLevel >= MAX_STORAGE_LEVEL;
    const buttonClass = 'bg-stone-900 hover:bg-stone-700 text-stone-100 text-[11px] font-bold px-3 py-1.5 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed';

    return (
        <div className="space-y-5 tabular-nums" data-testid="logistics-panel">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="bg-stone-900 border border-stone-700 rounded p-3">
                    <div className="text-stone-400">Frota</div>
                    <div className="text-stone-100 font-bold">{droneCount}/{MAX_DRONES} drones</div>
                </div>
                <div className="bg-stone-900 border border-stone-700 rounded p-3">
                    <div className="text-stone-400">Energia dos drones</div>
                    <div className={`font-bold ${power.availableMW > 0 && power.efficiency >= 1 ? 'text-emerald-400' : 'text-stone-200'}`}>
                        {power.usedMW.toFixed(1)} / {power.availableMW.toFixed(1)} MW excedentes
                    </div>
                </div>
                <div className="bg-stone-900 border border-stone-700 rounded p-3">
                    <div className="text-stone-400">Bônus Starlight</div>
                    <div className="text-stone-200 font-bold">+{Math.round(starlightBonus * 100)}% velocidade</div>
                </div>
                <div className="bg-stone-900 border border-stone-700 rounded p-3">
                    <div className="text-stone-400">Automação (Doutrina)</div>
                    <div className={`font-bold ${automationMult < 1 ? 'text-red-400' : 'text-stone-100'}`}>{Math.round(automationMult * 100)}%</div>
                </div>
            </div>

            <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-stone-400">Rotas de Suprimento:</h4>
                {reports.map(({ id, status, drones, ratePerSecond }) => {
                    const def = LOGISTICS_ROUTES[id];
                    const route = state.routes[id];
                    const isGarden = def.from === 'garden';
                    return (
                        <div key={id} data-testid={`logistics-route-${id}`} className="bg-stone-900 border border-stone-700 rounded p-3 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <div className="text-sm font-bold text-sky-400">{def.name}</div>
                                <div className="text-[10px] text-stone-400">
                                    {isGarden ? 'Colhe canteiros maduros' : `Conversão: ${def.give} → ${def.get}`}
                                    {route && ` • Entregue: ${route.delivered.toLocaleString()}`}
                                </div>
                                <div className={`text-[11px] font-bold ${status === 'running' ? 'text-emerald-400' : route?.active ? 'text-stone-200' : 'text-stone-400'}`}>
                                    {ROUTE_STATUS_LABELS[status]}
                                    {status === 'running' && ` • ${drones} drone(s) • até ${ratePerSecond.toFixed(2)} ${isGarden ? 'canteiros' : 'un.'}/s`}
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {isGarden && route && (
                                    <label className="text-[11px] text-stone-300 flex items-center gap-1.5">
                                        <input type="checkbox" checked={state.autoReplant} onChange={logistics.toggleAutoReplant} />
                                        Replantar (paga a semente)
                                    </label>
                                )}
                                {route ? (
                                    <button onClick={() => logistics.toggleRoute(id)} className={buttonClass}>
                                        {route.active ? 'Desligar' : 'Ligar'}
                                    </button>
                                ) : (
                                    <>
                                        <span className="text-[10px] text-yellow-400">{formatLogisticsCost(def.cost)}</span>
                                        <button onClick={() => logistics.openRoute(id)} disabled={!canAfford(def.cost)} className={buttonClass}>
                                            Criar rota
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-stone-400">Hangar de Drones:</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {tiers.map(tier => {
                        const spec = DRONE_SPECS[tier];
                        const cost = getDroneCost(tier, state.drones[tier]);
                        const lock = getDroneLock(tier, era, megTechs);
                        return (
                            <div key={tier} className="bg-stone-900 border border-stone-700 rounded p-3 space-y-1.5">
                                <div className="text-sm font-bold text-stone-100">{DRONE_CATALOG[tier].name} × {state.drones[tier]}</div>
                                <div className="text-[10px] text-stone-400">Carga {spec.capacity} • Velocidade {spec.speed} • {spec.energyUsage} MW</div>
                                <div className="text-[10px] text-yellow-400">{formatLogisticsCost(cost)}</div>
                                {lock && <div className="text-[10px] text-stone-300 flex items-center gap-1"><Lock size={10} className="shrink-0" /> {lock}</div>}
                                <button
                                    data-testid={`logistics-build-${tier}`}
                                    onClick={() => logistics.buildDrone(tier)}
                                    disabled={Boolean(lock) || droneCount >= MAX_DRONES || !canAfford(cost)}
                                    className={buttonClass}
                                >
                                    Construir
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-stone-400">Hubs de Estoque (Armazém Nv. {state.storageLevel}):</h4>
                    <div className="flex items-center gap-2">
                        {!storageMaxed && <span className="text-[10px] text-yellow-400">{formatLogisticsCost(storageCost)}</span>}
                        <button onClick={logistics.upgradeStorage} disabled={storageMaxed || !canAfford(storageCost)} className={buttonClass}>
                            {storageMaxed ? 'Armazém no máximo' : 'Ampliar armazém'}
                        </button>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {hubs.map(hub => (
                        <div key={hub.id} className="bg-stone-900 border border-stone-700 rounded p-3 text-[11px]">
                            <div className="flex justify-between gap-2">
                                <span className="text-stone-300">{hub.name}</span>
                                <span className="text-stone-100 font-bold">{Math.floor(hub.stock).toLocaleString()}/{hub.capacity.toLocaleString()}</span>
                            </div>
                            <div className="h-1.5 bg-stone-800 rounded overflow-hidden mt-1.5">
                                <div className="h-full bg-sky-500" style={{ width: `${Math.min(100, (hub.stock / hub.capacity) * 100)}%` }} />
                            </div>
                            {hub.reserve > 0 && <div className="text-[10px] text-stone-400 mt-1">Reserva mínima: {hub.reserve}</div>}
                        </div>
                    ))}
                </div>
                <p className="text-[10px] text-stone-400">A capacidade limita só as entregas dos drones; o que você já tem nunca é descartado.</p>
            </div>
        </div>
    );
};

export const IndustryModal: React.FC<IndustryModalProps> = ({ 
    isOpen, 
    onClose, 
    initialTab = 'factory',
    industryState, 
    gold, 
    buyMachine: payGold,
    assignedPet, 
    costReduction = 0, 
    orderClients = { town: true, guild: false, meg: false },
    onOrderReward,
    onRocketLaunched,
    backroomsFloor = 1,
    backroomsUnlockedTechs = [],
    onOpenScpSite,
    fighting = false,
    logistics,
    isSoundOn = true,
    laplaceVoicePlayer,
}) => {
    const [activeTab, setActiveTab] = useState<IndustryTab>(initialTab);
    const [lineView, setLineView] = useState<'list' | 'flow'>('list');
    const [showPowerDrawer, setShowPowerDrawer] = useState(false);
    const [showAllInventory, setShowAllInventory] = useState(false);
    const [showAdvancedMachines, setShowAdvancedMachines] = useState(true);
    const [itemFilter, setItemFilter] = useState<'all' | 'raw' | 'intermediate' | 'science' | 'advanced'>('all');
    const [launchMessage, setLaunchMessage] = useState<string | null>(null);

    if (!isOpen) return null;

    const { 
        nodes, 
        inventory, 
        metrics, 
        era = 0,
        rocketPartsBuilt = 0, 
        rocketsLaunched = 0, 
        addNode, 
        removeNode, 
        updateNode, 
        setLineModule,
        upgradeNode,
        spendParts,
        buildSilo,
        siloBuilt = rocketPartsBuilt > 0 || rocketsLaunched > 0,
        shrinkNode,
        deliverQuota,
        advanceToNextEra,
        buildRocketPart, 
        launchRocket
    } = industryState;

    const scpFoundation = industryState.scpFoundation || INITIAL_SCP_STATE;
    const isScpUnlocked = Boolean(
        scpFoundation.unlocked ||
        checkScpUnlockCondition({ nodes, era }, [], backroomsFloor)
    );

    const spaceLevel = industryState.spaceProductivityLevel ?? 0;
    const spacePoints = getSpaceTechPoints(spaceLevel);
    const spaceProgress = industryState.spaceProgress ?? 0;

    const formatRate = (val: number) => {
        if (Math.abs(val) < 0.01) return '0.0/s';
        return `${val > 0 ? '+' : ''}${val.toFixed(1)}/s`;
    };

    const handleLaunch = () => {
        const success = launchRocket();
        if (success) {
            onRocketLaunched?.(rocketsLaunched);
            setLaunchMessage('Foguete em órbita! As recompensas abaixo foram entregues.');
            setTimeout(() => setLaunchMessage(null), 6000);
        }
    };

    // Uma trava só por máquina e receita: a era que a fábrica construiu
    const recipeAccess = { era };
    const isRecipeUnlocked = (recipeId: string) => getRecipeLockText(recipeId, recipeAccess) === null;

    const lineNodes = nodes.filter(n => {
        const type = MACHINES.find(m => m.id === n.machineId)?.type;
        return type && type !== 'generator' && type !== 'silo';
    });
    const readyOrders = ORDER_CLIENTS.filter(client => {
        const order = orderClients[client] ? getOrder(client, industryState.orders, recipeAccess) : null;
        return order !== null && (inventory[order.itemId] || 0) >= order.amount;
    }).length;
    const blueprintEra = getBlueprintEra(backroomsUnlockedTechs);
    const tickSpeed = industryState.tickSpeed ?? 1;
    const realFlow = Object.fromEntries(Object.entries(metrics.flowPerSecond ?? {}).map(([id, rate]) => [id, (rate as number) * tickSpeed]));
    const advanceBlock = getAdvanceBlock(industryState, blueprintEra);
    const eraStep = advanceBlock === null ? 'advance' as const
        : advanceBlock === 'blueprint' ? 'blueprint' as const
        : advanceBlock === 'quota' && getQuotaLines(industryState).every(line => line.eta.status === 'done') ? 'deliver' as const : null;
    const nextProject = getNextProject(era);
    const stalledArsenal = (industryState.arsenal?.enabled ?? []).filter(id => !industryState.arsenal?.running.includes(id)).length;
    /** Toda compra passa por aqui: confere ouro e peças antes de gastar qualquer um dos dois. */
    const buyMachine = (cost: number, execute: () => void, parts: MachineParts = {}) => {
        if (gold < cost) return;
        if (Object.keys(parts).length > 0 && !spendParts?.(parts)) return;
        payGold(cost, execute);
    };
    const canPay = (machine: MachineInfo) => gold >= priceOf(machine) && hasParts(machine.parts, inventory);
    const priceOf = (machine: MachineInfo) => getMachinePrice(machine, countMachines(nodes, machine.id));
    const lineStatus: Record<string, LineStatus> = metrics.lineStatus ?? {};
    const diagnosis = { ...recipeAccess, nodes, lineStatus, inventory, gold };
    const slowLines = nodes.filter(n => ['input', 'power'].includes(lineStatus[n.id]?.reason)).length;
    const applyFix = (fix: Exclude<LineFix, { kind: 'blocked' }>) => buyMachine(fix.cost, () => (
        fix.kind === 'expand' ? updateNode(fix.nodeId, { count: fix.count }) : addNode(fix.machineId, fix.recipeId)
    ), fix.parts);

    const purifier = MACHINES.find(m => m.id === 'air_purifier')!;
    const purifierLock = getMachineLock(purifier.id, era);
    const purifierLine = nodes.find(n => n.machineId === purifier.id);
    const buyPurifier = () => buyMachine(priceOf(purifier), () => purifierLine
        ? updateNode(purifierLine.id, { count: purifierLine.count + 1 })
        : addNode(purifier.id, 'clean_air'), purifier.parts);
    const smog = industryState.smog ?? 0;

    const silo = MACHINES.find(m => m.id === 'rocket_silo')!;
    const siloLock = siloBuilt ? null : getMachineLock(silo.id, era);
    const hasGenerator = nodes.some(n => MACHINES.find(m => m.id === n.machineId)?.type === 'generator');
    const visibleInventoryItems = filterVisibleInventory(
        INDUSTRY_ITEMS,
        inventory,
        metrics.flowPerSecond || {},
        { showAll: showAllInventory, category: itemFilter }
    );
    return (
        <div data-place="industry" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 w-full max-w-6xl h-[88vh] p-4 rounded flex flex-col">
                {/* Header */}
                <div className="flex flex-wrap items-center gap-3 mb-4 border-b border-stone-700 pb-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="bg-stone-900 p-2 rounded border border-stone-700">
                            <Cpu className="text-stone-200 w-7 h-7" />
                        </div>
                        <div>
                            <h2 className="text-lg sm:text-2xl font-bold text-stone-200 tabular-nums flex items-center gap-2">
                                COMPLEXO INDUSTRIAL
                            </h2>
                            <p className="text-xs text-stone-400 tabular-nums">{getEraTitle(era)}</p>
                        </div>
                    </div>

                    <div className="order-3 sm:order-2 w-full sm:w-auto flex flex-wrap items-center gap-2 sm:gap-3">
                        {assignedPet && (
                            <div className="text-[11px] leading-tight text-stone-400">
                                <span className="block">Pet Operário: <span className="font-bold text-stone-100">{assignedPet.name}</span></span>
                                <span className="block text-emerald-400">
                                    {assignedPet.element === 'fire' ? `+${(assignedPet.level * 2)}% Velocidade` : 'Sem Bônus (Não é Fogo)'}
                                </span>
                            </div>
                        )}
                        <button
                            data-testid="toggle-power-drawer"
                            onClick={() => {
                                if (activeTab !== 'factory') {
                                    setActiveTab('factory');
                                    setShowPowerDrawer(true);
                                } else {
                                    setShowPowerDrawer(prev => !prev);
                                }
                            }}
                            className={`px-3 py-1.5 rounded border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                                showPowerDrawer && activeTab === 'factory'
                                    ? 'bg-amber-600 text-stone-950 border-amber-500'
                                    : 'bg-stone-800 hover:bg-stone-700 border-stone-600 text-stone-200'
                            }`}
                        >
                            <Zap size={14} aria-hidden /> Geradores
                        </button>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Fechar"
                        className="order-2 sm:order-3 bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-300 px-3.5 py-1.5 rounded font-bold text-sm transition-colors"
                    >
                        <X size={16} aria-hidden />
                    </button>
                    <div className="order-4 w-full">
                        <PowerGridMeter generated={metrics.powerGenerated} consumed={metrics.powerConsumed} efficiency={metrics.powerEfficiency} smog={smog} />
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 mb-3">
                    <button 
                        onClick={() => setActiveTab('factory')} 
                        className={`px-4 py-2 rounded font-bold text-xs flex items-center gap-2 transition-colors ${activeTab === 'factory' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400 hover:bg-stone-700'}`}
                    >
                        <Settings size={16} /> Fábrica
                    </button>
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={`px-4 py-2 rounded font-bold text-xs flex items-center gap-2 transition-colors ${activeTab === 'orders' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400 hover:bg-stone-700'}`}
                    >
                        <ClipboardList size={16} aria-hidden /> Encomendas
                        {readyOrders > 0 && activeTab !== 'orders' && (
                            <span className="bg-amber-600 text-stone-950 text-[10px] px-1.5 rounded">{readyOrders === 1 ? '1 pronta' : `${readyOrders} prontas`}</span>
                        )}
                    </button>
                    <button
                        data-testid="industry-arsenal-tab-btn"
                        onClick={() => setActiveTab('arsenal')}
                        className={`px-4 py-2 rounded font-bold text-xs flex items-center gap-2 transition-colors ${activeTab === 'arsenal' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400 hover:bg-stone-700'}`}
                    >
                        <Swords size={16} aria-hidden /> Arsenal
                        {fighting && stalledArsenal > 0 && activeTab !== 'arsenal' && (
                            <span className="bg-red-700 text-stone-100 text-[10px] px-1.5 rounded">{stalledArsenal === 1 ? '1 parada' : `${stalledArsenal} paradas`}</span>
                        )}
                    </button>
                    <button 
                        onClick={() => setActiveTab('research')} 
                        className={`px-4 py-2 rounded font-bold text-xs flex items-center gap-2 transition-colors relative ${activeTab === 'research' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400 hover:bg-stone-700'}`}
                    >
                        <Rocket size={16} aria-hidden /> Foguete
                        {rocketPartsBuilt >= 100 && (
                            <span className="bg-amber-600 text-stone-950 text-[10px] font-bold px-1.5 rounded">PRONTO</span>
                        )}
                    </button>
                    {logistics && (
                        <button
                            data-testid="industry-logistics-tab-btn"
                            onClick={() => setActiveTab('logistics')}
                            className={`px-4 py-2 rounded font-bold text-xs flex items-center gap-2 transition-colors ${activeTab === 'logistics' ? 'bg-sky-600 text-stone-100' : 'bg-stone-800 text-stone-400 hover:bg-stone-700'}`}
                        >
                            Logística
                        </button>
                    )}
                    <button 
                        data-testid="industry-scp-tab-btn"
                        onClick={onOpenScpSite}
                        disabled={!isScpUnlocked || !onOpenScpSite}
                        title={isScpUnlocked ? "Abre o Sítio-19 no Terminal M.E.G., em Contenção & Anomalias" : "Requer uma era construída ou ao menos 1 Máquina Operacional"}
                        className={`px-4 py-2 rounded font-bold text-xs flex items-center gap-2 transition-colors relative ${
                            !isScpUnlocked
                                ? 'bg-stone-900 text-stone-500 border border-stone-700 cursor-not-allowed opacity-60'
                                : 'bg-stone-800 text-red-400 border border-red-800 hover:bg-red-950 hover:text-red-200'
                        }`}
                    >
                        <ShieldAlert size={16} className={isScpUnlocked ? 'text-red-400' : 'text-stone-400'} />
                        <span>Sítio-19 (M.E.G.)</span>
                        {!isScpUnlocked && <Lock size={12} className="text-stone-400" />}
                        {isScpUnlocked && scpFoundation.activeBreach && (
                            <span className="w-2 h-2 rounded-full bg-red-500" />
                        )}
                    </button>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto bg-stone-950 p-4 rounded border border-stone-700 custom-scrollbar">
                    <LaplaceIndustryAdvisor
                        snapshot={{
                            backroomsFloor,
                            powerEfficiency: metrics.powerEfficiency ?? 1,
                            powerConsumed: metrics.powerConsumed ?? 0,
                            nodesCount: nodes.length,
                            slowLines,
                            readyOrders,
                            eraStep,
                            nextEraTitle: nextProject?.title ?? null,
                            rocketPartsBuilt,
                            rocketsLaunched,
                            era,
                            hasActiveBreach: Boolean(isScpUnlocked && scpFoundation.activeBreach),
                        }}
                        isSoundOn={isSoundOn}
                        voicePlayer={laplaceVoicePlayer}
                        onNavigate={(target: LaplaceIndustryActionTarget) => {
                            if (target === 'open_power') {
                                setActiveTab('factory');
                                setShowPowerDrawer(true);
                            } else if (target === 'scp_site') {
                                if (isScpUnlocked) onOpenScpSite?.();
                            } else {
                                setActiveTab(target);
                            }
                        }}
                    />

                    {/* ── TAB 1: FÁBRICA (BLUEPRINTS + ESTOQUE ATIVO + MODO AVANÇADO) ── */}
                    {activeTab === 'factory' && (
                        <div className="space-y-5">
                            {costReduction > 0 && (
                                <div className="bg-stone-900 border border-stone-700 text-stone-200 px-4 py-2 rounded flex items-center justify-between text-xs tabular-nums">
                                    <span>Bônus do Museu Ativo: -{(costReduction * 100).toFixed(0)}% de custo de insumos para armas de cerco!</span>
                                </div>
                            )}

                            {/* Matriz Energética (Drawer inline acionado pelo cabeçalho) */}
                            {showPowerDrawer && (
                                <div data-testid="industry-power-drawer" className="bg-stone-900 border border-stone-700 rounded p-4 space-y-4">
                                    <div className="flex items-center justify-between border-b border-stone-700 pb-2">
                                        <div className="flex items-center gap-2 text-xs font-bold text-stone-200">
                                            <Zap size={14} className="text-amber-500" aria-hidden />
                                            <span>Matriz Energética & Geradores</span>
                                        </div>
                                        <span className="text-[11px] text-stone-400 tabular-nums">
                                            Saldo: {(metrics.powerGenerated - metrics.powerConsumed).toFixed(0)} MW
                                        </span>
                                    </div>

                                    <div className="flex gap-2 overflow-x-auto pb-1">
                                        {MACHINES.filter(m => m.type === 'generator').map(machine => {
                                            const lock = getMachineLock(machine.id, era);
                                            return (
                                                <button
                                                    key={machine.id}
                                                    onClick={() => buyMachine(priceOf(machine), () => addNode(machine.id, GENERATOR_RECIPES[machine.id]), machine.parts)}
                                                    className="bg-stone-950 border border-stone-700 p-2.5 rounded min-w-[180px] flex-1 flex flex-col items-center hover:bg-stone-800 hover:border-amber-600 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                                                    data-testid={`buy-machine-${machine.id}`}
                                                    disabled={Boolean(lock) || !canPay(machine)}
                                                >
                                                    <div className="text-xs font-bold text-emerald-400 text-center">{machine.name}</div>
                                                    <div className="text-[10px] text-stone-400 mt-1 text-center leading-tight">{machine.description}</div>
                                                    {lock ? (
                                                        <div className="text-[10px] text-stone-300 mt-1 text-center leading-tight max-w-[130px]"><Lock size={10} className="inline mr-1" />{lock}</div>
                                                    ) : (
                                                        <PriceTag price={priceOf(machine)} parts={machine.parts} gold={gold} inventory={inventory} />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {nodes.some(n => MACHINES.find(mc => mc.id === n.machineId)?.type === 'generator') && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                            {nodes.filter(n => MACHINES.find(mc => mc.id === n.machineId)?.type === 'generator').map(node => {
                                                const machine = MACHINES.find(m => m.id === node.machineId);
                                                const currentRecipe = RECIPES.find(r => r.id === node.recipeId);
                                                if (!machine) return null;

                                                return (
                                                    <div key={node.id} className="bg-stone-950 border border-stone-700 rounded p-3 flex flex-col justify-between">
                                                        <div>
                                                            <div className="flex justify-between items-start mb-1.5">
                                                                <div>
                                                                    <div className="font-bold text-xs text-emerald-400">{machine.name}</div>
                                                                    <div className="text-[10px] text-stone-400 tabular-nums">Unidades: <span className="text-stone-100 font-bold">{node.count}</span></div>
                                                                </div>
                                                                <button onClick={() => removeNode(node.id)} className="text-red-400 hover:text-red-300 p-1" aria-label="Remover gerador">
                                                                    <Trash2 size={14} />
                                                                </button>
                                                            </div>
                                                            {currentRecipe && (
                                                                <div className="text-[10px] tabular-nums space-y-0.5 mb-2">
                                                                    <div className="text-emerald-400 font-bold">Geração: +{Math.abs(currentRecipe.powerDraw) * node.count} MW</div>
                                                                    {Object.keys(currentRecipe.inputs).length > 0 ? (
                                                                        <div className="text-stone-400 truncate">
                                                                            Consumo: {Object.entries(currentRecipe.inputs).map(([id, am]) => {
                                                                                const rate = ((am / currentRecipe.time) * node.count).toFixed(2);
                                                                                const item = INDUSTRY_ITEMS.find(i => i.id === id);
                                                                                return `${rate}/s ${item?.name || id}`;
                                                                            }).join(', ')}
                                                                        </div>
                                                                    ) : (
                                                                        <div className="text-stone-300">Combustível: Limpo</div>
                                                                    )}
                                                                </div>
                                                            )}
                                                            {lineStatus[node.id]?.reason === 'input' && (
                                                                <div className="mb-2"><LineStatusRow status={lineStatus[node.id]} fix={getLineFix(node.id, diagnosis)} gold={gold} inventory={inventory} onFix={applyFix} /></div>
                                                            )}
                                                        </div>
                                                        <button
                                                            onClick={() => buyMachine(priceOf(machine), () => updateNode(node.id, { count: node.count + 1 }), machine.parts)}
                                                            disabled={Boolean(getMachineLock(machine.id, era)) || !canPay(machine)}
                                                            className="w-full bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 text-[11px] py-1.5 rounded flex items-center justify-center gap-1 tabular-nums font-bold transition-colors disabled:opacity-70"
                                                        >
                                                            <Plus size={12} /> Adicionar Unidade <PriceTag price={priceOf(machine)} parts={machine.parts} gold={gold} inventory={inventory} />
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            <EraProjectPanel
                                factory={industryState}
                                blueprintEra={blueprintEra}
                                flowPerSecond={realFlow}
                                onDeliver={() => deliverQuota?.()}
                                onAdvance={() => advanceToNextEra?.(blueprintEra)}
                            />

                            {/* Linhas em produção: cartões para mexer ou colunas para achar o gargalo */}
                            {nodes.length > 0 && (
                                <section data-testid="industry-lines-section" className="bg-stone-900 border border-stone-700 rounded p-4 space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-700 pb-2">
                                        <div className="flex flex-wrap items-baseline gap-x-2">
                                            <h3 className="text-xs font-bold text-stone-200">Linhas de Produção</h3>
                                            <span className="text-[11px] text-stone-400 tabular-nums">({nodes.length})</span>
                                            {slowLines > 0 && (
                                                <span className="text-[11px] text-amber-400 font-bold tabular-nums">{slowLines === 1 ? '1 linha lenta' : `${slowLines} linhas lentas`}</span>
                                            )}
                                        </div>
                                        <div role="group" aria-label="Modo de exibição" className="flex overflow-hidden rounded border border-stone-600">
                                            {([['list', 'Lista', List], ['flow', 'Fluxo', Workflow]] as const).map(([id, label, Icon]) => (
                                                <button
                                                    key={id} type="button" data-testid={`line-view-${id}`} aria-pressed={lineView === id} onClick={() => setLineView(id)}
                                                    className={`flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold transition-colors ${lineView === id ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'}`}
                                                >
                                                    <Icon size={13} aria-hidden /> {label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {lineView === 'flow' ? (
                                        <FactoryColumns
                                            nodes={nodes}
                                            lineStatus={lineStatus}
                                            researchItems={era === LAST_ERA ? Object.keys(SPACE_TECH.cost) : undefined}
                                            arsenal={industryState.arsenal}
                                            inventory={inventory}
                                            gold={gold}
                                            getFix={id => getLineFix(id, diagnosis)}
                                            onFix={applyFix}
                                        />
                                    ) : lineNodes.length === 0 ? (
                                        <p className="text-[11px] text-stone-400">Só há geradores por enquanto. Eles ficam em Geradores, no topo.</p>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 items-start">
                                            {lineNodes.map(node => {
                                                const machine = getNodeMachine(node);
                                                return (
                                                    <LineCard
                                                        key={node.id}
                                                        node={node}
                                                        status={lineStatus[node.id]}
                                                        fix={getLineFix(node.id, diagnosis)}
                                                        gold={gold}
                                                        inventory={inventory}
                                                        expandPrice={getExpandPrice(node, nodes)}
                                                        locked={getMachineLock(node.machineId, era, node.tier) !== null}
                                                        recipes={RECIPES.filter(r => r.machineType === machine?.type && (isRecipeUnlocked(r.id) || r.id === node.recipeId))}
                                                        onFix={applyFix}
                                                        onExpand={() => buyMachine(getExpandPrice(node, nodes), () => updateNode(node.id, { count: node.count + 1 }), machine?.parts)}
                                                        onShrink={() => shrinkNode?.(node.id)}
                                                        onRemove={() => removeNode(node.id)}
                                                        onRecipe={recipeId => updateNode(node.id, { recipeId })}
                                                    >
                                                        <ModuleSlots
                                                            node={node}
                                                            effects={getLineEffects(node)}
                                                            inventory={inventory}
                                                            onChange={moduleId => setLineModule?.(node.id, moduleId)}
                                                        />
                                                        <TierUpgrade
                                                            node={node}
                                                            price={getUpgradePrice(node, nodes)}
                                                            lock={getMachineLock(node.machineId, era, (node.tier ?? 1) + 1)}
                                                            gold={gold}
                                                            inventory={inventory}
                                                            onUpgrade={cost => buyMachine(cost, () => upgradeNode?.(node.id), getUpgradeParts(node))}
                                                        />
                                                    </LineCard>
                                                );
                                            })}
                                        </div>
                                    )}
                                </section>
                            )}

                            {/* Seção 1: Linhas Prontas (Blueprints 1-Clique) */}
                            <section data-testid="industry-blueprints-section" className="bg-stone-900 border border-stone-700 rounded p-4 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-700 pb-2">
                                    <div className="flex items-center gap-2">
                                        <Layers size={15} className="text-amber-500" aria-hidden />
                                        <h3 className="text-xs font-bold text-stone-200">Linhas Prontas (1 Clique)</h3>
                                    </div>
                                    <span className="text-[11px] text-stone-400">
                                        Compra e configura máquinas e receitas automaticamente
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {INDUSTRY_BLUEPRINTS.map(bp => {
                                        const evaluation = evaluateBlueprint(bp, { gold, era, nodes, inventory });
                                        const firstLock = evaluation.missingLocks[0];
                                        return (
                                            <div key={bp.id} className="bg-stone-950 border border-stone-700 rounded p-3 flex flex-col justify-between gap-2.5">
                                                <div className="space-y-1.5">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="text-xs font-bold text-stone-100 leading-tight">{bp.name}</div>
                                                        <span className="text-[10px] font-bold text-stone-300 border border-stone-700 bg-stone-900 px-1.5 py-0.5 rounded shrink-0">
                                                            {bp.rpgTarget}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-stone-400 leading-snug">{bp.description}</p>
                                                    <div className="flex items-center justify-between text-[10px] tabular-nums pt-1 border-t border-stone-800">
                                                        <span className={evaluation.netMW >= 0 ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                                                            {evaluation.netMW >= 0 ? `+${evaluation.netMW}` : evaluation.netMW} MW
                                                        </span>
                                                        <PriceTag price={evaluation.totalCost} parts={evaluation.parts} gold={gold} inventory={inventory} />
                                                    </div>
                                                    {firstLock && (
                                                        <div className="text-[10px] text-stone-300 flex items-center gap-1">
                                                            <Lock size={10} className="shrink-0" aria-hidden />
                                                            <span>{firstLock}</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <button
                                                    data-testid={`deploy-blueprint-${bp.id}`}
                                                    onClick={() => deployBlueprint(bp, { buyMachine, addNode }, { gold, era, nodes, inventory })}
                                                    disabled={!evaluation.canBuild}
                                                    className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[11px] py-1.5 rounded transition-colors disabled:bg-stone-800 disabled:text-stone-500 disabled:cursor-not-allowed"
                                                >
                                                    Montar Linha
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>

                            {/* Seção 2: Estoque Ativo (Progressivo) */}
                            <section data-testid="industry-active-inventory" className="bg-stone-900 border border-stone-700 rounded p-4 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-700 pb-2">
                                    <div className="flex items-center gap-2">
                                        <Package size={15} className="text-stone-300" aria-hidden />
                                        <h3 className="text-xs font-bold text-stone-200">
                                            {showAllInventory ? 'Catálogo Completo de Estoque' : 'Estoque Ativo'}
                                        </h3>
                                        <span className="text-[10px] text-stone-400 tabular-nums">
                                            ({visibleInventoryItems.length} / {INDUSTRY_ITEMS.length} itens)
                                        </span>
                                    </div>
                                    <button
                                        data-testid="toggle-full-inventory"
                                        onClick={() => setShowAllInventory(prev => !prev)}
                                        className="px-2.5 py-1 rounded border border-stone-600 bg-stone-800 hover:bg-stone-700 text-stone-200 text-[11px] font-bold transition-colors"
                                    >
                                        {showAllInventory ? 'Apenas Ativos' : 'Catálogo Completo'}
                                    </button>
                                </div>

                                {showAllInventory && (
                                    <div className="flex flex-wrap gap-2">
                                        {([
                                            { id: 'all', label: 'Todos os Itens' },
                                            { id: 'raw', label: 'Minérios & Brutos' },
                                            { id: 'intermediate', label: 'Intermediários' },
                                            { id: 'science', label: 'Pacotes de Ciência' },
                                            { id: 'advanced', label: 'Avançados & Módulos' }
                                        ] as const).map(f => (
                                            <button
                                                key={f.id}
                                                onClick={() => setItemFilter(f.id)}
                                                className={`px-3 py-1 rounded text-xs tabular-nums font-bold transition-colors ${
                                                    itemFilter === f.id ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400 hover:bg-stone-700'
                                                }`}
                                            >
                                                {f.label}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                                    {visibleInventoryItems.map(item => {
                                        const amount = inventory[item.id] || 0;
                                        const rate = metrics.flowPerSecond[item.id] || 0;
                                        return (
                                            <div key={item.id} className="bg-stone-950 p-2.5 rounded border border-stone-700 flex flex-col items-center justify-between">
                                                <ItemBadge itemId={item.id} withIcon />
                                                <div className="mt-1 font-bold text-stone-200 text-[11px] text-center line-clamp-1" aria-hidden>{item.name}</div>
                                                <div className="text-stone-100 tabular-nums text-sm font-bold my-0.5">{Math.floor(amount).toLocaleString()}</div>
                                                <div className={`text-[10px] tabular-nums font-bold px-1.5 py-0.5 rounded ${
                                                    rate > 0 ? 'text-emerald-400' : rate < 0 ? 'text-red-400' : 'text-stone-400'
                                                }`}>
                                                    {formatRate(rate)}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>

                            {/* Seção 3: Máquinas avulsas */}
                            <section data-testid="industry-advanced-section" className="bg-stone-900 border border-stone-700 rounded p-4 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-700 pb-2">
                                    <div className="flex items-center gap-2">
                                        <ShoppingCart size={15} className="text-stone-300" aria-hidden />
                                        <h3 className="text-xs font-bold text-stone-200">Comprar Máquinas Avulsas</h3>
                                    </div>
                                    <button
                                        data-testid="toggle-advanced-mode"
                                        onClick={() => setShowAdvancedMachines(prev => !prev)}
                                        className="px-2.5 py-1 rounded border border-stone-600 bg-stone-800 hover:bg-stone-700 text-stone-200 text-[11px] font-bold flex items-center gap-1 transition-colors"
                                    >
                                        {showAdvancedMachines ? (
                                            <><ChevronUp size={13} aria-hidden /> Recolher</>
                                        ) : (
                                            <><ChevronDown size={13} aria-hidden /> Expandir</>
                                        )}
                                    </button>
                                </div>

                                {showAdvancedMachines && (
                                    <div className="space-y-4">
                                        {/* Machines Purchase Bar */}
                                        <div className="space-y-1.5">
                                            <p className="text-[11px] text-stone-400">As 5 primeiras de cada tipo e nível têm preço fixo; cada máquina igual a mais custa 5% acima da anterior. A partir da Era do Vapor, as máquinas também gastam peças feitas pela própria fábrica.</p>
                                            <p data-testid="auto-priority" className="text-[11px] text-stone-400">Quando falta material, a ordem é automática: Geradores, Arsenal, Pesquisa e depois o resto.</p>
                                            <p className="text-[11px] text-stone-400">
                                                As máquinas básicas já vêm prontas. Cada era construída abre de uma vez as máquinas e receitas dela.
                                                {!hasGenerator && ` A Fornalha Mk1 funciona a lenha; montadoras precisam de energia: abra Geradores no topo.`}
                                            </p>
                                            <div className="flex gap-2 overflow-x-auto pb-2">
                                                {MACHINES.filter(m => m.type !== 'generator' && m.type !== 'silo' && m.type !== 'purifier').map(machine => {
                                                    const lock = getMachineLock(machine.id, era);
                                                    return (
                                                    <button
                                                        key={machine.id}
                                                        onClick={() => buyMachine(priceOf(machine), () => addNode(machine.id), machine.parts)}
                                                        className="bg-stone-950 border border-stone-700 p-2 rounded min-w-[130px] flex flex-col items-center hover:bg-stone-800 hover:border-amber-600 transition-colors disabled:opacity-70 disabled:cursor-not-allowed group"
                                                        data-testid={`buy-machine-${machine.id}`}
                                                        disabled={Boolean(lock) || !canPay(machine)}
                                                    >
                                                        <div className="text-[11px] font-bold text-stone-200 text-center leading-tight">{machine.name}</div>
                                                        {lock ? (
                                                            <div className="text-[10px] text-stone-300 mt-1 text-center leading-tight max-w-[130px]"><Lock size={10} className="inline mr-1" />{lock}</div>
                                                        ) : (
                                                            <PriceTag price={priceOf(machine)} parts={machine.parts} gold={gold} inventory={inventory} />
                                                        )}
                                                    </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </section>

                            {nodes.length > 0 && (
                                <AirQualityPanel
                                    smog={smog}
                                    emission={metrics.emission ?? 0}
                                    cleaning={metrics.cleaning ?? 0}
                                    purifiers={countMachines(nodes, purifier.id)}
                                    price={priceOf(purifier)}
                                    parts={purifier.parts}
                                    gold={gold}
                                    inventory={inventory}
                                    lockText={purifierLock}
                                    onBuyPurifier={buyPurifier}
                                />
                            )}
                        </div>
                    )}

                    {/* ── LOGÍSTICA ───────────────────────────────────────────────── */}
                    {activeTab === 'orders' && (
                        <OrdersPanel
                            orders={industryState.orders}
                            access={recipeAccess}
                            inventory={inventory}
                            flowPerSecond={metrics.flowPerSecond || {}}
                            openClients={orderClients}
                            onDeliver={order => { if (industryState.deliverOrder?.(order, recipeAccess)) onOrderReward?.(order.reward); }}
                            onSkip={client => industryState.skipOrder?.(client, recipeAccess)}
                        />
                    )}

                    {activeTab === 'arsenal' && (
                        <ArsenalPanel
                            arsenal={industryState.arsenal}
                            inventory={inventory}
                            netPerSecond={itemId => (metrics.flowPerSecond?.[itemId] || 0) * (industryState.tickSpeed ?? 1)}
                            access={recipeAccess}
                            fighting={fighting}
                            onToggle={id => industryState.toggleArsenal?.(id)}
                        />
                    )}

                    {activeTab === 'logistics' && logistics && <LogisticsPanel logistics={logistics} era={era} megTechs={backroomsUnlockedTechs} />}

                    {/* ── TAB 2: FOGUETE ────────────────────────────────── */}
                    {activeTab === 'research' && (
                        <div className="max-w-3xl mx-auto space-y-6 py-2">
                            {launchMessage && (
                                <div className="bg-stone-900 border border-stone-700 text-stone-200 px-4 py-3 rounded text-center tabular-nums font-bold text-sm">
                                    {launchMessage}
                                </div>
                            )}

                            <div className="bg-stone-900 border border-stone-700 rounded p-6 flex flex-col items-center text-center">
                                <div className="p-4 mb-3">
                                    <Rocket className="text-stone-200 w-12 h-12" />
                                </div>
                                <h3 className="text-2xl font-bold text-stone-200 tabular-nums">SILO DE LANÇAMENTO ORBITAL</h3>
                                <p className="text-xs text-stone-400 max-w-md mt-1">
                                    Monte as 100 peças, coloque o satélite e lance. O foguete fortalece a fábrica, a Frota e a sua conta de uma vez.
                                </p>

                                <div className="w-full mt-6 p-4 space-y-3">
                                    <div className="flex justify-between text-xs tabular-nums font-bold">
                                        <span className="text-stone-300">Estrutura do Foguete:</span>
                                        <span className="text-stone-200">{rocketPartsBuilt} / 100 Peças ({rocketPartsBuilt}%)</span>
                                    </div>
                                    <div className="w-full bg-stone-950 rounded h-4 border border-stone-700 overflow-hidden">
                                        <div 
                                            className="bg-amber-600 h-full transition-all duration-300"
                                            style={{ width: `${rocketPartsBuilt}%` }}
                                        />
                                    </div>

                                    <div className="flex justify-between items-center text-xs tabular-nums pt-2 border-t border-stone-700 text-stone-400">
                                        <span>Satélites em Estoque: <strong className="text-stone-100">{(inventory['satellite'] || 0)}</strong></span>
                                        <span>Total de Foguetes Lançados: <strong className="text-stone-200">{rocketsLaunched}</strong></span>
                                    </div>
                                </div>

                                <div className="w-full mt-5 text-left" data-testid="rocket-rewards">
                                    <h4 className="text-xs font-bold text-stone-300 mb-2">Cada lançamento entrega</h4>
                                    <dl className="divide-y divide-stone-700 border-y border-stone-700 text-xs tabular-nums">
                                        {([
                                            ['Combustível Espacial', `Tanque da nave cheio e +${ROCKET_REWARDS.fuelCapacity} de capacidade`, null],
                                            ['Ciência Cósmica', `+${ROCKET_REWARDS.science.toLocaleString('pt-BR')}`, null],
                                            ['Luz Estelar', `+${ROCKET_REWARDS.firstStarlight} no primeiro foguete, +${ROCKET_REWARDS.starlight} nos seguintes`, null],
                                            ['Frota na Galáxia', `+${Math.round(ROCKET_FLEET_BONUS * 100)}% de velocidade e de minério`, getRocketFleetMult(rocketsLaunched)],
                                            ['Fábrica', `+${Math.round(ROCKET_SPEED_BONUS * 100)}% de velocidade`, getRocketSpeed(rocketsLaunched)]
                                        ] as Array<[string, string, number | null]>).map(([name, reward, total]) => (
                                            <div key={name} className="flex flex-wrap justify-between gap-x-4 py-2">
                                                <dt className="text-stone-400">{name}</dt>
                                                <dd className="text-stone-100">
                                                    {reward}
                                                    {total !== null && <span className="text-stone-400"> (hoje +{Math.round((total - 1) * 100)}%)</span>}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                    <p className="text-[10px] text-stone-400 mt-2">O bônus da Frota soma até {MAX_FLEET_LAUNCHES} foguetes, e o da fábrica até {MAX_ROCKET_BONUSES}. As outras recompensas vêm em todo lançamento.</p>
                                </div>

                                {siloLock && (
                                    <p className="text-xs text-stone-300 mt-4 flex items-center gap-1.5"><Lock size={12} /> Silo bloqueado. {siloLock}</p>
                                )}
                                {!siloBuilt && !siloLock && (
                                    <button
                                        data-testid="build-silo"
                                        onClick={() => buyMachine(silo.cost.gold, () => buildSilo?.(), silo.parts)}
                                        disabled={!canPay(silo)}
                                        className="mt-5 flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded border border-amber-600 bg-stone-800 py-3 text-xs font-bold text-stone-100 transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        Construir o Silo <PriceTag price={silo.cost.gold} parts={silo.parts} gold={gold} inventory={inventory} />
                                    </button>
                                )}
                                <div className="flex gap-3 w-full mt-5">
                                    <button
                                        onClick={buildRocketPart}
                                        disabled={
                                            !siloBuilt ||
                                            rocketPartsBuilt >= 100 || 
                                            (inventory['low_density_structure'] || 0) < 1 || 
                                            (inventory['rocket_fuel'] || 0) < 1 || 
                                            (inventory['rocket_control_unit'] || 0) < 1
                                        }
                                        className="flex-1 bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-xs py-3 rounded tabular-nums font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        +1 Peça de Foguete (1 Estrutura + 1 Combustível + 1 Controle)
                                    </button>

                                    <button
                                        onClick={handleLaunch}
                                        disabled={rocketPartsBuilt < 100 || (inventory['satellite'] || 0) < 1}
                                        className="flex-1 bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs py-3 rounded tabular-nums font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        <Rocket size={16} /> LANÇAR FOGUETE COM SATÉLITE
                                    </button>
                                </div>
                            </div>

                            <section data-testid="space-research" className="bg-stone-900 border border-stone-700 rounded p-4 space-y-2 text-xs tabular-nums">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <h3 className="flex items-center gap-2 font-bold text-stone-200"><FlaskConical size={15} aria-hidden /> {SPACE_TECH.name}</h3>
                                    <span className="text-stone-300">Nível {spaceLevel}: +{Math.round(spaceLevel * SPACE_PRODUCTIVITY_BONUS * 100)}% de produtos</span>
                                </div>
                                <p className="text-[11px] text-stone-400">{SPACE_TECH.description}</p>
                                <div className="h-2.5 overflow-hidden rounded border border-stone-700 bg-stone-950" role="meter" aria-label="Progresso da Produtividade Espacial" aria-valuemin={0} aria-valuemax={spacePoints} aria-valuenow={Math.floor(spaceProgress)}>
                                    <div className="h-full bg-amber-600" style={{ width: `${Math.min(100, (spaceProgress / spacePoints) * 100)}%` }} />
                                </div>
                                <div className="flex flex-wrap justify-between gap-x-4 text-[11px] text-stone-400">
                                    <span>{Math.floor(spaceProgress).toLocaleString('pt-BR')} / {spacePoints.toLocaleString('pt-BR')} pontos. Cada ponto gasta 1 Ciência Cósmica ({Math.floor(inventory.science_white || 0).toLocaleString('pt-BR')} no estoque).</span>
                                    <span>
                                        {era < LAST_ERA ? 'Abre na Era do Foguete'
                                            : metrics.labsActiveCount > 0 ? `${metrics.labsActiveCount} ${metrics.labsActiveCount === 1 ? 'laboratório trabalhando' : 'laboratórios trabalhando'}`
                                            : nodes.some(n => n.machineId === 'research_lab') ? 'Laboratório parado' : 'Construa um Laboratório na aba Fábrica'}
                                    </span>
                                </div>
                            </section>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
