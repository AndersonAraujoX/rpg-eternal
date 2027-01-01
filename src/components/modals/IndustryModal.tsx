import React, { useState } from 'react';
import { Settings, Swords, Zap, Package, Beaker, Plus, Trash2, Cpu, Rocket, CheckCircle2, Lock, Play, ClipboardList, ShieldAlert, Wrench, X, Layers, ChevronDown, ChevronUp } from 'lucide-react';
import { MACHINES, RECIPES, INDUSTRY_ITEMS, FACTORIO_TECHS, RESEARCH_SPEED_BONUS, countMachines, getBoostedLines, getLineEffects, getMachinePrice, getPowerDraw, type LineStatus, type MachineInfo, type MachineNode, type TechNode } from '../../engine/industry';
import {
    INDUSTRY_BLUEPRINTS,
    deployBlueprint,
    evaluateBlueprint,
    filterVisibleInventory,
    filterVisibleTechs
} from '../../engine/industryBlueprints';
import type { IndustryState } from '../../hooks/useIndustry';
import {
    DRONE_CATALOG, LOGISTICS_ROUTES, MAX_DRONES, MAX_STORAGE_LEVEL, ROUTE_STATUS_LABELS,
    formatLogisticsCost, getDroneCost, getStorageCost, type Logistics
} from '../../hooks/useLogistics';
import { DRONE_SPECS, type DroneTier } from '../../engine/logisticsNetwork';
import { getLineFix, getRecipeLockText, type LineFix, type RecipeAccess } from '../../engine/industryDiagnosis';
import { MAX_ROCKET_BONUSES, ROCKET_SPEED_BONUS, SPACE_PRODUCTIVITY_BONUS, SPACE_TECH_ID, getRocketSpeed, getTechPoints } from '../../engine/industryProgress';
import { MAX_FLEET_LAUNCHES, ROCKET_FLEET_BONUS, ROCKET_REWARDS, getRocketFleetMult } from '../../engine/rocketRewards';
import { ORDER_CLIENTS, getOrder, type IndustryOrder, type OrderClient, type OrderReward } from '../../engine/industryOrders';
import { AirQualityPanel } from '../industry/AirQualityPanel';
import { FactoryFlowMap } from '../industry/FactoryFlowMap';
import { formatAirSpeed, getAirBand } from '../../engine/pollution';
import { ArsenalPanel } from '../industry/ArsenalPanel';
import type { ArsenalLineId } from '../../engine/arsenal';
import { OrdersPanel } from '../industry/OrdersPanel';
import { LinePriorityPicker, LineStatusRow } from '../industry/LineStatusRow';
import { BeaconTargets } from '../industry/BeaconTargets';
import { ModuleSlots } from '../industry/ModuleSlots';
import { describeLock, getDroneLock, getMachineLock } from '../../engine/industryMachines';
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
        changeModules?: (nodeId: string, moduleId: string, delta: number) => void;
        startResearch: (techId: string) => void;
        buildRocketPart: () => void;
        launchRocket: () => boolean;
        setBeltTier: (tier: 'yellow' | 'red' | 'blue') => void;
        setInserterTier: (tier: 'basic' | 'fast' | 'stack') => void;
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

const LogisticsPanel: React.FC<{ logistics: Logistics; megTechs: string[] }> = ({ logistics, megTechs }) => {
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
                        const lock = getDroneLock(tier, megTechs);
                        return (
                            <div key={tier} className="bg-stone-900 border border-stone-700 rounded p-3 space-y-1.5">
                                <div className="text-sm font-bold text-stone-100">{DRONE_CATALOG[tier].emoji} {DRONE_CATALOG[tier].name} × {state.drones[tier]}</div>
                                <div className="text-[10px] text-stone-400">Carga {spec.capacity} • Velocidade {spec.speed} • {spec.energyUsage} MW</div>
                                <div className="text-[10px] text-yellow-400">{formatLogisticsCost(cost)}</div>
                                {lock && <div className="text-[10px] text-stone-300 flex items-center gap-1"><Lock size={10} className="shrink-0" /> {describeLock(lock)}</div>}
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
                                <span className="text-stone-300">{hub.emoji} {hub.name}</span>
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

/** Nome do que a receita entrega; geradores não têm produto, só energia. */
const getRecipeProduct = (recipeId: string): string => {
    const recipe = RECIPES.find(r => r.id === recipeId);
    const product = INDUSTRY_ITEMS.find(i => i.id === Object.keys(recipe?.outputs ?? {})[0]);
    return product?.name ?? recipe?.name ?? recipeId;
};

export const IndustryModal: React.FC<IndustryModalProps> = ({ 
    isOpen, 
    onClose, 
    initialTab = 'factory',
    industryState, 
    gold, 
    buyMachine, 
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
    const [researchSubTab, setResearchSubTab] = useState<'tree' | 'rocket'>('tree');
    const [showPowerDrawer, setShowPowerDrawer] = useState(false);
    const [showAllInventory, setShowAllInventory] = useState(false);
    const [showAdvancedMachines, setShowAdvancedMachines] = useState(true);
    const [showFutureTechs, setShowFutureTechs] = useState(false);
    const [itemFilter, setItemFilter] = useState<'all' | 'raw' | 'intermediate' | 'science' | 'advanced'>('all');
    const [launchMessage, setLaunchMessage] = useState<string | null>(null);

    if (!isOpen) return null;

    const { 
        nodes, 
        inventory, 
        metrics, 
        unlockedTechs = [], 
        activeResearch, 
        researchProgress = {}, 
        rocketPartsBuilt = 0, 
        rocketsLaunched = 0, 
        addNode, 
        removeNode, 
        updateNode, 
        changeModules,
        startResearch, 
        buildRocketPart, 
        launchRocket
    } = industryState;

    const scpFoundation = industryState.scpFoundation || INITIAL_SCP_STATE;
    const isScpUnlocked = Boolean(
        scpFoundation.unlocked ||
        checkScpUnlockCondition({ nodes, unlockedTechs }, [], backroomsFloor)
    );

    const activeTech = activeResearch ? FACTORIO_TECHS.find(t => t.id === activeResearch) : null;
    const activeProgress = activeTech ? (researchProgress[activeTech.id] || 0) : 0;
    const spaceLevel = industryState.spaceProductivityLevel ?? 0;
    const activePoints = activeTech ? getTechPoints(activeTech, spaceLevel) : 0;
    const activePercent = activeTech ? Math.min(100, (activeProgress / activePoints) * 100) : 0;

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

    // Uma trava só por receita: o marco da M.E.G. ou o andar do Limiar
    const recipeAccess = { megTechs: backroomsUnlockedTechs, backroomsFloor };
    const isRecipeUnlocked = (recipeId: string) => getRecipeLockText(recipeId, recipeAccess) === null;

    const readyOrders = ORDER_CLIENTS.filter(client => {
        const order = orderClients[client] ? getOrder(client, industryState.orders, recipeAccess) : null;
        return order !== null && (inventory[order.itemId] || 0) >= order.amount;
    }).length;
    const stalledArsenal = (industryState.arsenal?.enabled ?? []).filter(id => !industryState.arsenal?.running.includes(id)).length;
    const boostedLines = getBoostedLines(nodes);
    const priceOf = (machine: MachineInfo) => getMachinePrice(machine, countMachines(nodes, machine.id));
    const lineStatus: Record<string, LineStatus> = metrics.lineStatus ?? {};
    const diagnosis = { ...recipeAccess, nodes, lineStatus, inventory, gold };
    const slowLines = nodes.filter(n => ['input', 'power'].includes(lineStatus[n.id]?.reason)).length;
    const applyFix = (fix: Exclude<LineFix, { kind: 'blocked' }>) => buyMachine(fix.cost, () => (
        fix.kind === 'expand' ? updateNode(fix.nodeId, { count: fix.count }) : addNode(fix.machineId, fix.recipeId)
    ));

    const purifier = MACHINES.find(m => m.id === 'air_purifier')!;
    const purifierLock = getMachineLock(purifier.id, backroomsUnlockedTechs);
    const purifierLine = nodes.find(n => n.machineId === purifier.id);
    const buyPurifier = () => buyMachine(priceOf(purifier), () => purifierLine
        ? updateNode(purifierLine.id, { count: purifierLine.count + 1 })
        : addNode(purifier.id, 'clean_air'));
    const smog = industryState.smog ?? 0;

    const siloLock = rocketPartsBuilt > 0 || rocketsLaunched > 0 ? null : getMachineLock('rocket_silo', backroomsUnlockedTechs);
    const hasGenerator = nodes.some(n => MACHINES.find(m => m.id === n.machineId)?.type === 'generator');
    const visibleInventoryItems = filterVisibleInventory(
        INDUSTRY_ITEMS,
        inventory,
        metrics.flowPerSecond || {},
        { showAll: showAllInventory, category: itemFilter }
    );
    const visibleTechs = filterVisibleTechs(
        FACTORIO_TECHS,
        unlockedTechs,
        activeResearch,
        showFutureTechs
    );
    const hiddenTechCount = FACTORIO_TECHS.length - visibleTechs.length;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 tabular-nums">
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
                            <p className="text-xs text-stone-400 tabular-nums">Automação • Petroquímica • Pesquisa • Foguete Espacial</p>
                        </div>
                    </div>

                    <div className="order-3 sm:order-2 w-full sm:w-auto flex flex-wrap items-center gap-2 sm:gap-3">
                        {assignedPet && (
                            <div className="bg-stone-950 px-3 py-1.5 rounded border border-stone-700 flex flex-col items-center min-w-[130px] justify-center">
                                <span className="text-[10px] text-stone-200 font-bold tabular-nums">Pet Operário</span>
                                <span className="text-xs font-bold text-stone-100 flex items-center gap-1 mt-0.5">
                                    {assignedPet.emoji} {assignedPet.name}
                                </span>
                                <span className="text-[10px] text-emerald-400 font-bold">
                                    {assignedPet.element === 'fire' 
                                        ? `+${(assignedPet.level * 2)}% Velocidade` 
                                        : 'Sem Bônus (Não é Fogo)'}
                                </span>
                            </div>
                        )}
                        <div className="bg-stone-950 px-3 py-1.5 rounded border border-stone-700 flex flex-col items-center flex-1 sm:flex-none sm:min-w-[110px]">
                            <span className="text-[10px] text-stone-400 tabular-nums">Geração</span>
                            <span className="text-emerald-400 font-bold tabular-nums text-sm">{metrics.powerGenerated.toFixed(0)} MW</span>
                        </div>
                        <div className="bg-stone-950 px-3 py-1.5 rounded border border-stone-700 flex flex-col items-center flex-1 sm:flex-none sm:min-w-[110px]">
                            <span className="text-[10px] text-stone-400 tabular-nums">Consumo</span>
                            <span className="text-red-400 font-bold tabular-nums text-sm">{metrics.powerConsumed.toFixed(0)} MW</span>
                        </div>
                        <div className="bg-stone-950 px-3 py-1.5 rounded border border-stone-700 flex flex-col items-center flex-1 sm:flex-none sm:min-w-[110px]">
                            <span className="text-[10px] text-stone-400 tabular-nums">Eficiência</span>
                            <span className={`font-bold tabular-nums text-sm ${(metrics.powerEfficiency * 100) < 100 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                                {(metrics.powerEfficiency * 100).toFixed(1)}%
                            </span>
                        </div>
                        <div data-testid="industry-air" title={`Fumaça no ar: ${Math.round(smog)}%`} className="bg-stone-950 px-3 py-1.5 rounded border border-stone-700 flex flex-col items-center flex-1 sm:flex-none sm:min-w-[110px]">
                            <span className="text-[10px] text-stone-400 whitespace-nowrap">{getAirBand(smog).label}</span>
                            <span className={`font-bold text-sm whitespace-nowrap ${getAirBand(smog).textClass}`}>{formatAirSpeed(getAirBand(smog).speed)}</span>
                        </div>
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
                        <Beaker size={16} /> Pesquisa & Foguete
                        {activeTech && (
                            <span className="w-2 h-2 rounded-full bg-amber-500" />
                        )}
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
                        title={isScpUnlocked ? "Abre o Sítio-19 no Terminal M.E.G., em Contenção & Anomalias" : "Requer Automação I ou ao menos 1 Máquina Operacional"}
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
                            activeResearch: activeResearch ?? null,
                            rocketPartsBuilt,
                            rocketsLaunched,
                            unlockedTechsCount: unlockedTechs.length,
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
                                            const lock = getMachineLock(machine.id, backroomsUnlockedTechs);
                                            return (
                                                <button
                                                    key={machine.id}
                                                    onClick={() => buyMachine(priceOf(machine), () => {
                                                        const genRecipe = RECIPES.find(r => r.machineType === 'generator' && (
                                                            (machine.id === 'water_wheel' && r.id === 'gen_water') ||
                                                            (machine.id === 'steam_engine' && r.id === 'gen_steam') ||
                                                            (machine.id === 'solar_panel' && r.id === 'gen_solar') ||
                                                            (machine.id === 'nuclear_reactor' && r.id === 'gen_nuclear') ||
                                                            (machine.id === 'antimatter_reactor' && r.id === 'gen_antimatter')
                                                        ));
                                                        addNode(machine.id, genRecipe?.id);
                                                    })}
                                                    className="bg-stone-950 border border-stone-700 p-2.5 rounded min-w-[148px] flex flex-col items-center hover:bg-stone-800 hover:border-amber-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                                    data-testid={`buy-machine-${machine.id}`}
                                                    disabled={Boolean(lock) || gold < priceOf(machine)}
                                                >
                                                    <div className="text-xs font-bold text-emerald-400 text-center">{machine.name}</div>
                                                    {lock ? (
                                                        <div className="text-[10px] text-stone-300 mt-1 text-center leading-tight max-w-[130px]"><Lock size={10} className="inline mr-1" />{describeLock(lock)}</div>
                                                    ) : (
                                                        <div className="text-[10px] text-yellow-400 tabular-nums mt-1 font-bold">{priceOf(machine).toLocaleString('pt-BR')}g</div>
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
                                                                <div className="mb-2"><LineStatusRow status={lineStatus[node.id]} fix={getLineFix(node.id, diagnosis)} gold={gold} onFix={applyFix} /></div>
                                                            )}
                                                        </div>
                                                        <button
                                                            onClick={() => buyMachine(priceOf(machine), () => updateNode(node.id, { count: node.count + 1 }))}
                                                            disabled={Boolean(getMachineLock(machine.id, backroomsUnlockedTechs)) || gold < priceOf(machine)}
                                                            className="w-full bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 text-[11px] py-1.5 rounded flex items-center justify-center gap-1 tabular-nums font-bold transition-colors disabled:opacity-40"
                                                        >
                                                            <Plus size={12} /> Adicionar Unidade ({priceOf(machine).toLocaleString('pt-BR')}g)
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            {nodes.length > 0 && (
                                <>
                                    <FactoryFlowMap
                                        nodes={nodes}
                                        lineStatus={lineStatus}
                                        researchItems={activeTech ? Object.keys(activeTech.cost) : undefined}
                                        arsenal={industryState.arsenal}
                                        inventory={inventory}
                                        gold={gold}
                                        getFix={id => getLineFix(id, diagnosis)}
                                        onFix={applyFix}
                                    />
                                    <AirQualityPanel
                                        smog={smog}
                                        emission={metrics.emission ?? 0}
                                        cleaning={metrics.cleaning ?? 0}
                                        purifiers={countMachines(nodes, purifier.id)}
                                        price={priceOf(purifier)}
                                        gold={gold}
                                        lockText={purifierLock ? describeLock(purifierLock) : null}
                                        onBuyPurifier={buyPurifier}
                                    />
                                </>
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
                                        const evaluation = evaluateBlueprint(bp, { gold, megUnlockedTechs: backroomsUnlockedTechs, nodes });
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
                                                        <span className="text-yellow-400 font-bold">
                                                            {evaluation.totalCost.toLocaleString()}g
                                                        </span>
                                                    </div>
                                                    {firstLock && (
                                                        <div className="text-[10px] text-stone-300 flex items-center gap-1">
                                                            <Lock size={10} className="shrink-0" aria-hidden />
                                                            <span>{describeLock(firstLock)}</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <button
                                                    data-testid={`deploy-blueprint-${bp.id}`}
                                                    onClick={() => deployBlueprint(bp, { buyMachine, addNode }, { gold, megUnlockedTechs: backroomsUnlockedTechs, nodes })}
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
                                                <div className="font-bold text-stone-200 text-[11px] text-center line-clamp-1">{item.name}</div>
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

                            {/* Seção 3: Modo Avançado (Máquinas & Linhas Ativas Individuais) */}
                            <section data-testid="industry-advanced-section" className="bg-stone-900 border border-stone-700 rounded p-4 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-700 pb-2">
                                    <div className="flex items-center gap-2">
                                        <Wrench size={15} className="text-stone-300" aria-hidden />
                                        <h3 className="text-xs font-bold text-stone-200">Modo Avançado: Máquinas & Linhas Ativas</h3>
                                        <span className="text-[10px] text-stone-400 tabular-nums">({nodes.length} linhas)</span>
                                        {slowLines > 0 && (
                                            <span className="text-[11px] text-amber-400 font-bold tabular-nums">{slowLines === 1 ? '1 linha lenta' : `${slowLines} linhas lentas`}</span>
                                        )}
                                    </div>
                                    <button
                                        data-testid="toggle-advanced-mode"
                                        onClick={() => setShowAdvancedMachines(prev => !prev)}
                                        className="px-2.5 py-1 rounded border border-stone-600 bg-stone-800 hover:bg-stone-700 text-stone-200 text-[11px] font-bold flex items-center gap-1 transition-colors"
                                    >
                                        {showAdvancedMachines ? (
                                            <><ChevronUp size={13} aria-hidden /> Recolher Modo Avançado</>
                                        ) : (
                                            <><ChevronDown size={13} aria-hidden /> Expandir Modo Avançado</>
                                        )}
                                    </button>
                                </div>

                                {showAdvancedMachines && (
                                    <div className="space-y-4">
                                        {/* Machines Purchase Bar */}
                                        <div className="space-y-1.5">
                                            <div className="text-xs font-bold text-stone-400 tabular-nums">Comprar Novas Instalações:</div>
                                            <p className="text-[11px] text-stone-400">As 5 primeiras de cada tipo têm preço fixo; cada máquina igual a mais custa 5% acima da anterior.</p>
                                            <p className="text-[11px] text-stone-400">
                                                As máquinas básicas já vêm prontas. Cada marco da M.E.G. libera de uma vez as máquinas e receitas da época.
                                                {!hasGenerator && ` A Fornalha de Pedra funciona a lenha; montadoras precisam de energia: abra Geradores no topo.`}
                                            </p>
                                            <div className="flex gap-2 overflow-x-auto pb-2">
                                                {MACHINES.filter(m => m.type !== 'generator' && m.type !== 'silo' && m.type !== 'purifier').map(machine => {
                                                    const lock = getMachineLock(machine.id, backroomsUnlockedTechs);
                                                    return (
                                                    <button
                                                        key={machine.id}
                                                        onClick={() => buyMachine(priceOf(machine), () => addNode(machine.id))}
                                                        className="bg-stone-950 border border-stone-700 p-2 rounded min-w-[130px] flex flex-col items-center hover:bg-stone-800 hover:border-amber-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed group"
                                                        data-testid={`buy-machine-${machine.id}`}
                                                        disabled={Boolean(lock) || gold < priceOf(machine)}
                                                    >
                                                        <div className="text-[11px] font-bold text-stone-200 text-center leading-tight">{machine.name}</div>
                                                        {lock ? (
                                                            <div className="text-[10px] text-stone-300 mt-1 text-center leading-tight max-w-[130px]"><Lock size={10} className="inline mr-1" />{describeLock(lock)}</div>
                                                        ) : (
                                                            <div className="text-[10px] text-yellow-400 tabular-nums mt-1 font-bold">{priceOf(machine).toLocaleString('pt-BR')}g</div>
                                                        )}
                                                    </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Active Nodes Grid */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                                            {nodes.filter(n => {
                                                const m = MACHINES.find(mc => mc.id === n.machineId);
                                                return m && m.type !== 'generator' && m.type !== 'silo';
                                            }).map(node => {
                                                const machine = MACHINES.find(m => m.id === node.machineId);
                                                const currentRecipe = RECIPES.find(r => r.id === node.recipeId);
                                                const compatibleRecipes = RECIPES.filter(r => 
                                                    r.machineType === machine?.type &&
                                                    (isRecipeUnlocked(r.id) || r.id === node.recipeId)
                                                );

                                                if (!machine) return null;

                                                return (
                                                    <div key={node.id} className="bg-stone-950 border border-stone-700 rounded p-3.5 flex flex-col justify-between">
                                                        <div>
                                                            <div className="flex justify-between items-start mb-2">
                                                                <div>
                                                                    <div className="font-bold text-sm text-stone-200">{machine.name}</div>
                                                                    <div className="text-[10px] text-stone-400 tabular-nums">Linhas Ativas: <span className="text-stone-100 font-bold">{node.count}</span></div>
                                                                </div>
                                                                <button onClick={() => removeNode(node.id)} className="text-red-400 hover:text-red-300 p-1 transition-colors" aria-label="Remover linha">
                                                                    <Trash2 size={15} />
                                                                </button>
                                                            </div>

                                                            {machine.type === 'beacon' ? (
                                                                <BeaconTargets node={node} nodes={nodes} onChange={targets => updateNode(node.id, { targets })} />
                                                            ) : <div className="pt-1">
                                                                <div className="text-[10px] text-stone-400 mb-1 tabular-nums">Receita de Produção:</div>
                                                                <select
                                                                    value={node.recipeId}
                                                                    onChange={(e) => updateNode(node.id, { recipeId: e.target.value })}
                                                                    className="w-full bg-stone-900 text-xs text-stone-200 border border-stone-700 rounded p-1 mb-2 tabular-nums focus:border-amber-600 outline-none"
                                                                >
                                                                    <option value="">-- Parado --</option>
                                                                    {compatibleRecipes.map(r => (
                                                                        <option key={r.id} value={r.id}>{r.name} ({r.time}s)</option>
                                                                    ))}
                                                                </select>

                                                                {currentRecipe && (
                                                                    <div className="text-[10px] space-y-1 tabular-nums">
                                                                        {getPowerDraw(currentRecipe, machine) > 0 ? (
                                                                            <div className="text-red-400 font-bold">Gasto no ritmo máximo: {Math.round(currentRecipe.powerDraw * node.count * getLineEffects(node, false).power)} MW</div>
                                                                        ) : (
                                                                            <div className="text-emerald-400 font-bold">Gasto Elétrico: 0 MW (Autônomo)</div>
                                                                        )}
                                                                        {Object.keys(currentRecipe.inputs).length > 0 && (
                                                                            <div className="text-stone-400 truncate">
                                                                                In: {Object.entries(currentRecipe.inputs).map(([id, am]) => {
                                                                                    const item = INDUSTRY_ITEMS.find(i => i.id === id);
                                                                                    return `${am * node.count} ${item?.name || id}`;
                                                                                }).join(', ')}
                                                                            </div>
                                                                        )}
                                                                        <div className="text-emerald-400 font-bold truncate">
                                                                            Out: {machine.cleaningPerSecond ? `-${machine.cleaningPerSecond * node.count} de fumaça/s` : Object.entries(currentRecipe.outputs).map(([id, am]) => {
                                                                                const item = INDUSTRY_ITEMS.find(i => i.id === id);
                                                                                return `${am * node.count} ${item?.name || id}`;
                                                                            }).join(', ')}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                                <LineStatusRow status={lineStatus[node.id]} fix={getLineFix(node.id, diagnosis)} gold={gold} onFix={applyFix} />
                                                                {currentRecipe && Object.keys(currentRecipe.inputs).length > 0 && (
                                                                    <LinePriorityPicker value={node.priority} onChange={priority => updateNode(node.id, { priority })} />
                                                                )}
                                                                <ModuleSlots
                                                                    node={node}
                                                                    effects={getLineEffects(node, boostedLines.has(node.id))}
                                                                    inventory={inventory}
                                                                    onChange={(moduleId, delta) => changeModules?.(node.id, moduleId, delta)}
                                                                />
                                                                {boostedLines.has(node.id) && <p className="mt-1.5 text-[11px] text-stone-300">Acelerada pela Baliza (+20%)</p>}
                                                            </div>}
                                                        </div>

                                                        <div className="mt-3">
                                                            <button
                                                                onClick={() => buyMachine(priceOf(machine), () => updateNode(node.id, { count: node.count + 1 }))}
                                                                disabled={Boolean(getMachineLock(machine.id, backroomsUnlockedTechs)) || gold < priceOf(machine)}
                                                                className="w-full bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 text-xs py-1.5 rounded flex items-center justify-center gap-1 tabular-nums font-bold transition-colors disabled:opacity-40"
                                                            >
                                                                <Plus size={13} /> Expandir Linha (+1 Linha por {priceOf(machine).toLocaleString('pt-BR')}g)
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </section>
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

                    {activeTab === 'logistics' && logistics && <LogisticsPanel logistics={logistics} megTechs={backroomsUnlockedTechs} />}

                    {/* ── TAB 2: PESQUISA & FOGUETE ────────────────────────────────── */}
                    {activeTab === 'research' && (
                        <div className="space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-700 pb-3">
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setResearchSubTab('tree')}
                                        className={`px-3.5 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                                            researchSubTab === 'tree'
                                                ? 'bg-amber-600 text-stone-950'
                                                : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                                        }`}
                                    >
                                        <Beaker size={14} aria-hidden /> Melhorias
                                    </button>
                                    <button
                                        onClick={() => setResearchSubTab('rocket')}
                                        className={`px-3.5 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                                            researchSubTab === 'rocket'
                                                ? 'bg-amber-600 text-stone-950'
                                                : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                                        }`}
                                    >
                                        <Rocket size={14} aria-hidden /> Silo de Foguete ({rocketPartsBuilt}/100)
                                    </button>
                                </div>
                                {researchSubTab === 'tree' && (hiddenTechCount > 0 || showFutureTechs) && (
                                    <button
                                        data-testid="toggle-future-techs"
                                        onClick={() => setShowFutureTechs(prev => !prev)}
                                        className="px-3 py-1.5 rounded border border-stone-600 bg-stone-800 hover:bg-stone-700 text-stone-200 text-[11px] font-bold transition-colors"
                                    >
                                        {showFutureTechs ? 'Ocultar Tiers Futuros' : `Mostrar Tiers Futuros (+${hiddenTechCount})`}
                                    </button>
                                )}
                            </div>

                            {researchSubTab === 'tree' && (
                                <div className="space-y-6">
                                    {/* Active Research Progress */}
                                    <div className="bg-stone-900 border border-stone-700 rounded p-4">
                                        <div className="flex justify-between items-center mb-2">
                                            <div className="flex items-center gap-2">
                                                <Beaker className="text-stone-200 w-5 h-5" />
                                                <span className="font-bold text-sm text-stone-200 tabular-nums">
                                                    {activeTech ? `PESQUISA ATIVA: ${activeTech.name}` : 'NENHUMA PESQUISA SELECIONADA'}
                                                </span>
                                            </div>
                                            <div className="text-xs tabular-nums text-stone-400">
                                                {metrics.labsActiveCount > 0 ? (
                                                    <span className="text-emerald-400 font-bold">{metrics.labsActiveCount} Laboratório(s) em Operação</span>
                                                ) : (
                                                    <span className="text-stone-200 font-bold">Construa Laboratórios para pesquisar!</span>
                                                )}
                                            </div>
                                        </div>

                                        {activeTech && (
                                            <div className="space-y-2">
                                                <div className="w-full h-3.5 bg-stone-950 border border-stone-700 rounded overflow-hidden">
                                                    <div 
                                                        className="bg-amber-600 h-full transition-all duration-300"
                                                        style={{ width: `${activePercent}%` }}
                                                    />
                                                </div>
                                                <div className="flex justify-between text-xs tabular-nums text-stone-400">
                                                    <span>{activeProgress.toFixed(1)} / {activePoints} Pontos ({activePercent.toFixed(1)}%)</span>
                                                    <span>Consumo por ponto: {Object.keys(activeTech.cost).map(sci => {
                                                        const item = INDUSTRY_ITEMS.find(i => i.id === sci);
                                                        return `1 ${item?.name || sci}`;
                                                    }).join(' + ')}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Tech Tree Grid */}
                                    <div className="space-y-2">
                                        <div className="text-xs font-bold text-stone-400 tabular-nums">Melhorias de produção ({visibleTechs.length}/{FACTORIO_TECHS.length})</div>
                                        <p className="text-xs text-stone-400">O laboratório deixa a fábrica mais rápida e não bloqueia nenhuma receita. Máquinas e receitas novas vêm dos marcos da M.E.G.</p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                                            {visibleTechs.map(tech => {
                                                const isUnlocked = unlockedTechs.includes(tech.id);
                                                const isCurrent = activeResearch === tech.id;
                                                const hasPrereqs = tech.prerequisites.every(p => unlockedTechs.includes(p));
                                                const progress = researchProgress[tech.id] || 0;
                                                const points = getTechPoints(tech, spaceLevel);
                                                const percent = Math.min(100, (progress / points) * 100);

                                                return (
                                                    <div 
                                                        key={tech.id} 
                                                        className={`rounded p-3.5 border flex flex-col justify-between transition-colors ${
                                                            isUnlocked 
                                                                ? 'bg-stone-900 border-stone-700' 
                                                                : isCurrent 
                                                                ? 'bg-stone-900 border-amber-600' 
                                                                : hasPrereqs 
                                                                ? 'bg-stone-900 border-stone-700' 
                                                                : 'bg-stone-950 border-stone-700 opacity-60'
                                                        }`}
                                                    >
                                                        <div>
                                                            <div className="flex justify-between items-start mb-1.5">
                                                                <div>
                                                                    <div className="font-bold text-sm text-stone-200">{tech.name}</div>
                                                                    <div className="text-[10px] text-stone-400 tabular-nums">Tier {tech.tier}</div>
                                                                </div>
                                                                {isUnlocked ? (
                                                                    <span className="text-emerald-400 text-xs flex items-center gap-1 tabular-nums font-bold">
                                                                        <CheckCircle2 size={14} /> Concluída
                                                                    </span>
                                                                ) : isCurrent ? (
                                                                    <span className="text-amber-500 text-xs flex items-center gap-1 tabular-nums font-bold">
                                                                        <Play size={12} /> Pesquisando
                                                                    </span>
                                                                ) : !hasPrereqs ? (
                                                                    <span className="text-stone-400 text-xs flex items-center gap-1 tabular-nums">
                                                                        <Lock size={12} /> Bloqueado
                                                                    </span>
                                                                ) : null}
                                                            </div>

                                                            <p className="text-xs text-stone-400 mb-2 leading-relaxed">{tech.description}</p>
                                                            
                                                            <div className="text-[10px] text-stone-200 tabular-nums font-bold mb-2">
                                                                {tech.bonusDescription ?? `+${Math.round(RESEARCH_SPEED_BONUS * 100)}% em: ${tech.boostedRecipes.map(getRecipeProduct).join(', ')}`}
                                                            </div>

                                                            <div className="bg-stone-950 p-2 rounded border border-stone-700 text-[10px] tabular-nums text-stone-400 space-y-1 mb-3">
                                                                {tech.id === SPACE_TECH_ID && spaceLevel > 0 && (
                                                                    <div className="text-stone-200">Nível {spaceLevel}: +{Math.round(spaceLevel * SPACE_PRODUCTIVITY_BONUS * 100)}% de produtos</div>
                                                                )}
                                                                <div>Custo: {Object.entries(tech.cost).map(([sci, base]) => {
                                                                    const am = tech.id === SPACE_TECH_ID ? points : base;
                                                                    const item = INDUSTRY_ITEMS.find(i => i.id === sci);
                                                                    return `${am} ${item?.name || sci}`;
                                                                }).join(' + ')}</div>
                                                                {!isUnlocked && progress > 0 && (
                                                                    <div className="text-stone-200">Progresso: {progress.toFixed(0)}/{points} ({percent.toFixed(0)}%)</div>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {!isUnlocked && hasPrereqs && !isCurrent && (
                                                            <button
                                                                onClick={() => startResearch(tech.id)}
                                                                className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs py-1.5 rounded flex items-center justify-center gap-1 tabular-nums transition-colors"
                                                            >
                                                                <Play size={12} /> Iniciar Pesquisa
                                                            </button>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {researchSubTab === 'rocket' && (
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
                                            <p className="text-xs text-stone-300 mt-4 flex items-center gap-1.5"><Lock size={12} /> Silo bloqueado. {describeLock(siloLock)}</p>
                                        )}
                                        <div className="flex gap-3 w-full mt-5">
                                            <button
                                                onClick={buildRocketPart}
                                                disabled={
                                                    Boolean(siloLock) ||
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
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
