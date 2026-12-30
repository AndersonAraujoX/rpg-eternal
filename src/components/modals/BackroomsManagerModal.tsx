import React, { useState, useEffect } from 'react';
import { X, Wrench, UserPlus, Compass, Zap, Award, Activity, Radio, AlertTriangle, Skull, CheckCircle2, Sparkles, Tv, Layers, Globe, Lock, Droplets, Bug, FlaskConical, Gem } from 'lucide-react';
import type { 
    BackroomsClass, BackroomsExplorer, BackroomsOutpost, BackroomsResources, ContainedEntity, SectorModules, NoclipEvent 
} from '../../engine/backrooms';
import { 
    BACKROOMS_LEVELS, BACKROOMS_ENTITIES, BACKROOMS_RESEARCHES, NOCLIP_LEVELS, EXPLORER_TALENTS, 
    getTransitionBoss, isSectorStabilized 
} from '../../engine/backrooms';
import { MEG_ROLE_LABELS, getFeatureFloor, getMegEra, getProfession, isComputerEra, isMegFeatureUnlocked } from '../../engine/megEras';
import { NO_GUILD, getMegGate, suggestMegNextStep, type MegGuildStatus } from '../../engine/megAdvisor';
import { MegEraPanel } from '../backrooms/MegEraPanel';
import { describeContainment, planContainment } from '../../engine/megContainment';
import { MegHeroSlots } from '../backrooms/MegHeroSlots';
import type { MegHeroSource } from '../../engine/megHeroes';
import { NpcInstructorWidget } from '../NpcInstructorWidget';
import { BackroomsTechTree } from '../backrooms/BackroomsTechTree';
import { DeepDivePanel } from '../frontier/FrontierPanels';
import type { MegFrontier } from '../../hooks/useMegFrontier';
import { BackroomsMilestones } from '../backrooms/BackroomsMilestones';
import { LaplaceCampPanel } from '../backrooms/LaplaceCampPanel';
import { LaplaceDiscoveryCutscene } from '../backrooms/LaplaceDiscoveryCutscene';
import {
    markLaplaceDiscoverySeen,
    shouldAutoShowLaplaceDiscovery,
} from '../../engine/laplaceDiscovery';
import laplaceLeaderImg from '../../assets/npc/laplace_meg_leader.webp';
import {
    LAPLACE_UNLOCK_FLOOR,
    createInitialLaplaceState,
    getLaplaceStage,
    isLaplaceUnlocked,
    type LaplaceAidId,
    type LaplaceState,
} from '../../engine/megLaplace';
import {
    BackroomsQuickGuide,
    GEAR_META,
    getGearUpgradeCost,
} from './BackroomsQuickGuide';
import type { LiminalMarketHook } from '../../hooks/useLiminalMarket';

interface BackroomsManagerModalProps {
    isOpen: boolean;
    onClose: () => void;
    explorers: BackroomsExplorer[];
    heroes?: MegHeroSource[];
    outpost: BackroomsOutpost;
    resources: BackroomsResources;
    logs: string[];
    unlockedTechs?: string[];
    floor: number;
    floorProgress: number;
    bossHp: number | null;
    containedEntities?: ContainedEntity[];
    sectorModules?: Record<string, SectorModules>;
    activeNoclipEvent?: NoclipEvent | null;
    dimensionalInstability?: number;
    laplaceState?: LaplaceState;
    heroPower?: number;
    guildStatus?: MegGuildStatus;
    onNavigate?: (target: 'guild' | 'guild_war') => void;
    actions: {
        recruitExplorer: (role?: BackroomsClass) => void;
        enlistMegHero?: (hero: MegHeroSource) => void;
        dismissMegHero?: (heroId: string) => void;
        sendExplorer: (explorerId: string, levelId: string) => void;
        recallExplorer: (explorerId: string) => void;
        restExplorer: (explorerId: string) => void;
        useAlmondWater: (explorerId: string) => void;
        upgradeOutpost: (upgradeId: keyof BackroomsOutpost) => void;
        craftGear: (explorerId: string, gearType: 'flashlight' | 'suit' | 'tracker') => void;
        researchTech?: (techId: string) => void;
        captureEntity?: (entityId: string) => boolean | void;
        resolveNoclip?: (choice: 'enter' | 'ignore') => void;
        upgradeSectorModule?: (sectorId: string, moduleType: keyof SectorModules) => boolean | void;
        sealDimensionalRift?: (method: 'scrap' | 'heroCombat') => boolean | void;
        unlockExplorerTalent?: (explorerId: string, talentId: string) => boolean | void;
        requestLaplaceAid?: (aidId: LaplaceAidId) => boolean | void;
    };
    currentTutorialIndex?: number;
    liminalMarket?: LiminalMarketHook;
    megFrontier?: MegFrontier;
    isSoundOn?: boolean;
}

export const BackroomsManagerModal: React.FC<BackroomsManagerModalProps> = ({
    isOpen, onClose, explorers: roster, heroes = [], outpost, resources, logs, unlockedTechs = [],
    floor, floorProgress, bossHp, containedEntities = [], sectorModules = {},
    activeNoclipEvent = null, dimensionalInstability = 0, laplaceState, heroPower = 50, guildStatus = NO_GUILD, onNavigate,
    actions, currentTutorialIndex, liminalMarket, megFrontier, isSoundOn = true
}) => {
    const [selectedLevelForExp, setSelectedLevelForExp] = useState<Record<string, string>>({});
    const [activeTab, setActiveTab] = useState<'exploradores' | 'entidades' | 'conquista' | 'noclip' | 'instabilidade' | 'techTree' | 'marcos' | 'contrabando' | 'deepDive' | 'laplace'>('exploradores');
    const resolvedLaplaceState = laplaceState ?? createInitialLaplaceState();
    const laplaceOpen = isLaplaceUnlocked(floor);
    const laplaceStage = getLaplaceStage(floor);
    const [showLaplaceDiscovery, setShowLaplaceDiscovery] = useState(false);

    useEffect(() => {
        if (isOpen && shouldAutoShowLaplaceDiscovery(floor)) {
            setShowLaplaceDiscovery(true);
        }
    }, [isOpen, floor]);
    const [bidAmounts, setBidAmounts] = useState<Record<string, string>>({});
    const [marketFeedback, setMarketFeedback] = useState<string | null>(null);
    const [enableCrt, setEnableCrt] = useState<boolean>(true);
    const [selectedTalentsExplorerId, setSelectedTalentsExplorerId] = useState<string | null>(null);

    // Support ESC key to exit Limiar
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' || e.key === 'Esc') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    // Heróis no banco guardam o progresso, mas não fazem parte da equipe
    const explorers = roster.filter(e => !e.benched).sort((a, b) => Number(!!b.heroId) - Number(!!a.heroId));
    const transitionBoss = getTransitionBoss(floor);
    const era = getMegEra(floor);
    const hasComputers = isComputerEra(floor);
    const suggestion = suggestMegNextStep({
        floor, floorProgress, bossHp, explorers, resources, unlockedTechs, containedEntities, dimensionalInstability, guild: guildStatus
    });
    const suggestionTarget = suggestion.target;
    const followSuggestion = () => {
        if (suggestionTarget === 'guild' || suggestionTarget === 'guild_war') onNavigate?.(suggestionTarget);
        else if (suggestionTarget) setActiveTab(suggestionTarget);
    };
    // O que já foi construído ou descoberto continua acessível em saves antigos
    const fortificationsOpen = isMegFeatureUnlocked('fortifications', floor) || Object.keys(sectorModules).length > 0;
    const noclipOpen = isMegFeatureUnlocked('noclip', floor) || activeNoclipEvent !== null;
    const sortedEntities = [...BACKROOMS_ENTITIES].sort((a, b) => a.minFloor - b.minFloor);

    return (
        <div 
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose();
                }
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4 overflow-y-auto tabular-nums"
        >
            {/* Main Terminal Container */}
            <div 
                className="bg-stone-950 border-2 sm:border-2 border-stone-700 rounded relative text-stone-300 flex flex-col tabular-nums w-full max-w-6xl h-[92vh] max-h-[92vh] my-auto overflow-hidden"
            >
                {/* CRT Scanline Effect */}
                {hasComputers && enableCrt && (
                    <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.22)_50%),linear-gradient(90deg,rgba(255,0,0,0.04),rgba(0,255,0,0.02),rgba(0,0,255,0.04))] bg-[size:100%_4px,6px_100%] opacity-40 z-50" />
                )}

                {/* Fixed Top Header Bar */}
                <div className="bg-stone-900 px-3 sm:px-4 py-2 sm:py-2.5 border-b-2 sm:border-b-4 border-amber-600 flex flex-wrap justify-between items-center gap-2 shrink-0 z-30">
                    <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded bg-stone-900 border border-amber-600 flex items-center justify-center text-sm sm:text-base">
                            <Compass size={16} aria-hidden />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-xs sm:text-sm font-bold text-stone-200">
                                    {era.headquarters}
                                </h2>
                                <span className="text-[10px] bg-red-950 text-red-400 border border-red-800 px-1.5 py-0.2 rounded font-bold">
                                    Classificado
                                </span>
                                {laplaceStage === 'director' && (
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('laplace')}
                                        className="flex items-center gap-1.5 bg-stone-950 hover:bg-stone-800 border border-purple-600 rounded px-1.5 py-0.5 text-[10px] font-bold text-purple-300 transition-colors"
                                        title="Diretor Laplace lidera as operações da M.E.G."
                                    >
                                        <img
                                            src={laplaceLeaderImg}
                                            alt="Diretor Laplace"
                                            className="w-4 h-4 rounded-sm object-cover object-top"
                                        />
                                        <span className="hidden md:inline">Diretor M.E.G.: Laplace</span>
                                    </button>
                                )}
                            </div>
                            <span className="text-[10px] text-stone-300 font-bold hidden sm:inline">
                                Major Explorer Group • Bestiário • Conquista • Fendas Dimensionais
                            </span>
                        </div>
                    </div>

                    {/* Resources & Status Display */}
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <div className="flex gap-1.5 text-xs font-bold flex-wrap">
                            <span className="bg-stone-950 px-2 py-0.5 rounded border border-amber-600 text-stone-200 flex items-center gap-1 text-[11px]" title="Sucata Metálica — usada para recrutar agentes, melhorar equipamentos e evoluir instalações">
                                <Wrench size={12} aria-hidden /> <span className="text-stone-400 font-normal hidden sm:inline">Sucata</span> <span className="text-stone-100 font-bold tabular-nums">{resources.scrap}</span>
                            </span>
                            <span className="bg-stone-950 px-2 py-0.5 rounded border border-emerald-600 text-emerald-400 flex items-center gap-1 text-[11px]" title="Água de Amêndoa — recupera HP e Sanidade dos agentes">
                                <Droplets size={12} aria-hidden /> <span className="text-stone-400 font-normal hidden sm:inline">Água</span> <span className="text-stone-100 font-bold tabular-nums">{resources.almondWater}</span>
                            </span>
                            <span className="bg-stone-950 px-2 py-0.5 rounded border border-stone-700 text-stone-200 flex items-center gap-1 text-[11px]" title="Peças de Anomalia — usadas na Tech Tree e captura de entidades">
                                <Bug size={12} aria-hidden /> <span className="text-stone-400 font-normal hidden sm:inline">Peças</span> <span className="text-stone-100 font-bold tabular-nums">{resources.anomalyParts}</span>
                            </span>
                            <span className="bg-stone-950 px-2 py-0.5 rounded border border-stone-700 text-stone-200 flex items-center gap-1 text-[11px]" title="Fluido Liminar — recurso exótico de salas secretas">
                                <FlaskConical size={12} aria-hidden /> <span className="text-stone-400 font-normal hidden sm:inline">Fluido</span> <span className="text-stone-100 font-bold tabular-nums">{resources.liminalFluid || 0}</span>
                            </span>
                            <span className="bg-stone-950 px-2 py-0.5 rounded border border-stone-700 text-stone-200 flex items-center gap-1 text-[11px]" title="Liga do Vazio — recurso cósmico avançado">
                                <Gem size={12} aria-hidden /> <span className="text-stone-400 font-normal hidden sm:inline">Liga</span> <span className="text-stone-100 font-bold tabular-nums">{resources.voidAlloy || 0}</span>
                            </span>
                            <span className={`px-2 py-0.5 rounded border flex items-center gap-1 text-[11px] tabular-nums ${
                                dimensionalInstability >= 80 
                                    ? 'bg-red-950 border-red-600 text-red-400' 
                                    : dimensionalInstability >= 40 
                                        ? 'bg-stone-900 border-yellow-600 text-yellow-400' 
                                        : 'bg-stone-900 border-emerald-600 text-emerald-400'
                            }`} title="Instabilidade da Membrana Dimensional (0% = Perfeita, 100% = Invasão Iminente)">
                                Instabilidade: <strong className="text-stone-100 font-bold">{dimensionalInstability.toFixed(0)}%</strong>
                            </span>
                        </div>

                        {/* CRT Effect Toggle Button */}
                        {hasComputers && <button 
                            onClick={() => setEnableCrt(prev => !prev)}
                            className={`p-1 sm:px-2 sm:py-1 rounded border text-[10px] flex items-center gap-1 transition-colors ${
                                enableCrt ? 'bg-stone-900 text-stone-200 border-amber-600' : 'bg-stone-950 text-stone-400 border-stone-700'
                            }`}
                            title="Alternar efeito de monitor CRT"
                        >
                            <Tv size={13} />
                            <span className="hidden md:inline">CRT</span>
                        </button>}

                        {/* Exit Button */}
                        <button 
                            onClick={onClose} 
                            className="bg-stone-900 hover:bg-stone-800 text-stone-100 px-3 sm:px-4 py-1 sm:py-1.5 rounded border border-stone-700 hover:border-stone-500 cursor-pointer flex items-center gap-1.5 text-xs font-bold transition-colors shrink-0"
                            title="Fechar (ESC)"
                        >
                            <X size={16} className="stroke-[3] text-stone-100" />
                            <span>FECHAR</span>
                            <span className="text-[10px] bg-red-950 px-1 py-0.2 rounded text-red-200 border border-red-800 tabular-nums">ESC</span>
                        </button>
                    </div>
                </div>

                {/* Fixed Terminal Navigation Tabs */}
                <div className="bg-stone-950 px-3 md:px-4 py-1.5 border-b border-stone-700 flex flex-wrap justify-between items-center gap-2 text-[10px] md:text-xs font-bold shrink-0 z-20 overflow-x-auto">
                    <div className="flex flex-wrap gap-1 md:gap-1.5">
                        <button
                            onClick={() => setActiveTab('exploradores')}
                            className={`px-2.5 py-1 rounded-t border-t-2 border-x-2 transition-colors flex items-center gap-1 ${
                                activeTab === 'exploradores'
                                    ? 'bg-amber-600 text-stone-950 border-amber-500 font-bold'
                                    : 'bg-transparent text-stone-300 border-stone-700 hover:border-stone-500'
                            }`}
                        >
                            <Radio size={12} /> [01] ESQUADRÃO ({explorers.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('entidades')}
                            className={`px-2.5 py-1 rounded-t border-t-2 border-x-2 transition-colors flex items-center gap-1 ${
                                activeTab === 'entidades'
                                    ? 'bg-amber-600 text-stone-950 border-amber-500 font-bold'
                                    : 'bg-transparent text-stone-300 border-stone-700 hover:border-stone-500'
                            }`}
                        >
                            <Skull size={12} /> [02] BESTIÁRIO ({containedEntities.length}/{BACKROOMS_ENTITIES.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('conquista')}
                            disabled={!fortificationsOpen}
                            title={fortificationsOpen ? undefined : `Disponível no andar ${getFeatureFloor('fortifications')}`}
                            className={`px-2.5 py-1 rounded-t border-t-2 border-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1 ${
                                activeTab === 'conquista'
                                    ? 'bg-amber-600 text-stone-950 border-amber-500 font-bold'
                                    : 'bg-transparent text-stone-300 border-stone-700 hover:border-stone-500'
                            }`}
                        >
                            {fortificationsOpen ? <Layers size={12} /> : <Lock size={12} />} [03] FORTIFICAÇÕES{fortificationsOpen ? '' : ` (ANDAR ${getFeatureFloor('fortifications')})`}
                        </button>
                        <button
                            onClick={() => setActiveTab('noclip')}
                            disabled={!noclipOpen}
                            title={noclipOpen ? undefined : `Disponível no andar ${getFeatureFloor('noclip')}`}
                            className={`px-2.5 py-1 rounded-t border-t-2 border-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1 ${
                                activeTab === 'noclip'
                                    ? 'bg-amber-600 text-stone-950 border-amber-500 font-bold'
                                    : 'bg-transparent text-stone-300 border-stone-700 hover:border-stone-500'
                            }`}
                        >
                            {noclipOpen ? <Globe size={12} /> : <Lock size={12} />} [04] SALAS SECRETAS{noclipOpen ? (activeNoclipEvent ? ' (1)' : '') : ` (ANDAR ${getFeatureFloor('noclip')})`}
                        </button>
                        <button
                            onClick={() => setActiveTab('instabilidade')}
                            className={`px-2.5 py-1 rounded-t border-t-2 border-x-2 transition-colors flex items-center gap-1 ${
                                activeTab === 'instabilidade'
                                    ? 'bg-red-600 text-stone-100 border-red-300 font-bold'
                                    : 'bg-transparent text-red-400 border-red-800 hover:border-red-800'
                            }`}
                        >
                            <AlertTriangle size={12} /> [05] FENDAS & VILA
                        </button>
                        <button
                            onClick={() => setActiveTab('techTree')}
                            className={`px-2.5 py-1 rounded-t border-t-2 border-x-2 transition-colors flex items-center gap-1 ${
                                activeTab === 'techTree'
                                    ? 'bg-amber-600 text-stone-950 border-amber-500 font-bold'
                                    : 'bg-transparent text-stone-300 border-stone-700 hover:border-stone-500'
                            }`}
                        >
                            <Zap size={12} /> [06] TECH TREE
                        </button>
                        <button
                            onClick={() => setActiveTab('marcos')}
                            className={`px-2.5 py-1 rounded-t border-t-2 border-x-2 transition-colors flex items-center gap-1 ${
                                activeTab === 'marcos'
                                    ? 'bg-amber-600 text-stone-950 border-amber-500 font-bold'
                                    : 'bg-transparent text-stone-300 border-stone-700 hover:border-stone-500'
                            }`}
                        >
                            <Award size={12} /> [07] MARCOS
                        </button>
                        {liminalMarket && (
                            <button
                                onClick={() => setActiveTab('contrabando')}
                                className={`px-2.5 py-1 rounded-t border-t-2 border-x-2 transition-colors flex items-center gap-1 ${
                                    activeTab === 'contrabando'
                                        ? 'bg-amber-600 text-stone-950 border-amber-500 font-bold'
                                        : 'bg-transparent text-stone-200 border-stone-700 hover:border-stone-500'
                                }`}
                            >
                                Contrabando
                            </button>
                        )}
                        {megFrontier && (
                            <button
                                onClick={() => setActiveTab('deepDive')}
                                className={`px-2.5 py-1 rounded-t border-t-2 border-x-2 transition-colors flex items-center gap-1 ${
                                    activeTab === 'deepDive'
                                        ? 'bg-amber-600 text-stone-950 border-amber-500 font-bold'
                                        : 'bg-transparent text-stone-200 border-stone-700 hover:border-stone-500'
                                }`}
                            >
                                Deep-Dive
                            </button>
                        )}
                        <button
                            data-testid="backrooms-tab-laplace"
                            onClick={() => setActiveTab('laplace')}
                            className={`px-2.5 py-1 rounded-t border-t-2 border-x-2 transition-colors flex items-center gap-1 ${
                                activeTab === 'laplace'
                                    ? 'bg-amber-600 text-stone-950 border-amber-500 font-bold'
                                    : laplaceOpen
                                        ? 'bg-transparent text-amber-300 border-amber-700/70 hover:border-amber-500'
                                        : 'bg-transparent text-stone-400 border-stone-700 hover:border-stone-500'
                            }`}
                        >
                            {laplaceOpen ? <Compass size={12} /> : <Lock size={12} />} [08] {laplaceStage === 'director' ? 'DIRETOR LAPLACE' : 'LAPLACE'}{laplaceOpen ? '' : ` (ANDAR ${LAPLACE_UNLOCK_FLOOR})`}
                        </button>
                    </div>

                    {/* Status: Depth & Progress */}
                    <div className="flex items-center gap-2 text-[10px] md:text-xs">
                        <span className="text-stone-200 font-bold">Andar:</span>
                        <span className="bg-stone-900 px-2 py-0.5 rounded border border-stone-700 text-stone-200 font-bold text-[11px]">
                            {floor}/100
                        </span>
                        <div className="w-24 sm:w-32 bg-stone-950 h-3 border border-stone-700 rounded overflow-hidden relative p-0.5">
                            <div 
                                className="bg-amber-600 h-full rounded transition-all duration-300"
                                style={{ width: `${Math.min(100, floorProgress)}%` }}
                            />
                            <span className="absolute inset-0 flex items-center justify-center text-[10px] text-stone-100 font-bold">
                                {floorProgress.toFixed(1)}%
                            </span>
                        </div>
                    </div>
                </div>

                {/* Body Container */}
                <div className="flex-1 min-h-0 overflow-y-auto custom-scroll bg-stone-950 flex flex-col z-10">
                    
                    {/* Active Noclip Event Pulsing Alert Banner */}
                    {activeNoclipEvent && (
                        <div className="bg-stone-900 border-b-2 border-amber-600 p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs tabular-nums text-stone-200 z-20">
                            <div className="flex items-center gap-2">
                                <div>
                                    <div className="font-bold text-stone-200 flex items-center gap-1.5">
                                        EVENTO DE NOCLIP EM ANDAMENTO!
                                    </div>
                                    <div className="text-[11px] text-stone-200">
                                        Uma falha na matriz revelou acesso imediato a: 
                                        <strong className="text-stone-100 ml-1">
                                            {NOCLIP_LEVELS.find(l => l.id === activeNoclipEvent.secretLevelId)?.name || 'Sala Secreta'}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                <button 
                                    onClick={() => actions.resolveNoclip && actions.resolveNoclip('enter')}
                                    className="bg-amber-600 hover:bg-amber-500 text-stone-950 px-3 py-1.5 rounded font-bold text-xs cursor-pointer transition-colors"
                                >
                                    Entrar na Sala Secreta
                                </button>
                                <button 
                                    onClick={() => actions.resolveNoclip && actions.resolveNoclip('ignore')}
                                    className="bg-stone-800 hover:bg-stone-700 text-stone-300 px-3 py-1.5 rounded font-bold text-xs cursor-pointer"
                                >
                                    Ignorar e Selar
                                </button>
                            </div>
                        </div>
                    )}

                    {laplaceOpen && resolvedLaplaceState.helpCount === 0 && activeTab === 'exploradores' && (
                        <div className="bg-stone-900 border-b border-amber-600/80 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-amber-300 font-semibold flex items-center gap-1.5">
                                <Compass size={14} aria-hidden />
                                Sobrevivente encontrado no {LAPLACE_UNLOCK_FLOOR}º andar: <strong>Laplace</strong> está pronto para ajudar o esquadrão.
                            </span>
                            <button
                                type="button"
                                onClick={() => setActiveTab('laplace')}
                                className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[11px] transition-colors"
                            >
                                Falar com Laplace
                            </button>
                        </div>
                    )}

                    {/* Critical Dimensional Rift Warning Banner */}
                    {dimensionalInstability >= 80 && (
                        <div className="bg-red-950 border-b-2 border-red-500 p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs tabular-nums text-red-200 z-20">
                            <div className="flex items-center gap-2">
                                <AlertTriangle size={22} className="text-red-400 shrink-0" />
                                <div>
                                    <div className="font-bold text-red-400 flex items-center gap-1.5">
                                        ALERTA: INVASÃO DE FENDA NA VILA IMINENTE!
                                    </div>
                                    <div className="text-[11px] text-red-400">
                                        Instabilidade dimensional em {dimensionalInstability.toFixed(0)}%. Entidades liminares estão prestes a romper a membrana e atacar a superfície!
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2 shrink-0 flex-wrap">
                                <button 
                                    onClick={() => actions.sealDimensionalRift && actions.sealDimensionalRift('scrap')}
                                    disabled={resources.scrap < 50 || resources.almondWater < 2}
                                    className={`px-3 py-1.5 rounded font-bold text-xs flex items-center gap-1 transition-colors ${
                                        resources.scrap >= 50 && resources.almondWater >= 2
                                            ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 cursor-pointer'
                                            : 'bg-stone-900 text-stone-500 border border-stone-700 cursor-not-allowed'
                                    }`}
                                    title="Gasta 50 Sucatas e 2 Águas de Amêndoa (-35% instabilidade)"
                                >
                                    Âncora de Sucata (-35%)
                                </button>
                                <button 
                                    onClick={() => actions.sealDimensionalRift && actions.sealDimensionalRift('heroCombat')}
                                    className="bg-red-600 hover:bg-red-500 text-stone-100 px-3 py-1.5 rounded font-bold text-xs cursor-pointer flex items-center gap-1"
                                    title="Envia heróis para derrotar os monstros da fenda (-50% instabilidade, concede Peças e Liga do Vazio)"
                                >
                                    Patrulha Militar (-50%)
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Boss Battle Conflict Banner */}
                    {bossHp !== null && transitionBoss && (
                        <div className="bg-red-950 border-b-2 border-red-800 p-3 flex flex-col gap-2 z-10 tabular-nums text-[10px] md:text-xs text-red-400">
                            <div className="flex justify-between items-center font-bold">
                                <span className="flex items-center gap-1.5 text-red-400 font-bold">
                                    <Skull size={14} /> CHEFE DA ENTRADA (Andar {floor})
                                </span>
                                <span className="px-2 py-0.5 border border-red-800 bg-red-950 text-[10px] rounded font-bold">
                                    Bloqueio de Setor
                                </span>
                            </div>
                            <p className="text-red-200">Armas e magias dos heróis não o ferem. Só a equipe da M.E.G. sabe enfrentá-lo.</p>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                <div className="font-bold text-red-200 flex items-center gap-1.5">
                                    <span>{transitionBoss.emoji}</span>
                                    <span>{transitionBoss.name}</span>
                                </div>
                                <div className="flex-1 flex items-center gap-2">
                                    <span className="text-[10px] font-bold">HP:</span>
                                    <div className="flex-1 bg-stone-950 h-3.5 border border-red-800 rounded overflow-hidden relative p-0.5">
                                        <div 
                                            className="bg-red-600 h-full rounded transition-all duration-300"
                                            style={{ width: `${Math.max(0, (bossHp / transitionBoss.maxHp) * 100)}%` }}
                                        />
                                        <span className="absolute inset-0 flex items-center justify-center text-[10px] text-stone-100 font-bold">
                                            {bossHp} / {transitionBoss.maxHp}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Sugestão do próximo passo, visível em todas as abas */}
                    <div data-testid="meg-suggestion" className="mx-3 md:mx-4 mt-3 bg-stone-900 border border-stone-700 rounded px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <p className="flex items-start gap-2 text-stone-200 min-w-0">
                            <Compass size={16} className="text-amber-500 flex-shrink-0" aria-hidden />
                            <span><strong className="text-stone-100">Próximo passo:</strong> {suggestion.text}</span>
                        </p>
                        {suggestionTarget && suggestionTarget !== activeTab && (
                            <button
                                onClick={followSuggestion}
                                className="px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                            >
                                {suggestionTarget === 'guild' ? 'Abrir Guilda' : suggestionTarget === 'guild_war' ? 'Abrir Guerra de Clãs' : 'Ir para lá'}
                            </button>
                        )}
                    </div>

                    {/* Contextual Didactic Guide */}
                    <BackroomsQuickGuide activeTab={activeTab} currentFloor={floor} />

                    {activeTab === 'exploradores' && <MegEraPanel floor={floor} gate={getMegGate(floor, guildStatus)} />}

                    {/* NPC Tutorial Widget */}
                    {currentTutorialIndex !== undefined && (
                        <NpcInstructorWidget currentTutorialIndex={currentTutorialIndex} />
                    )}

                    {/* TAB 1: Exploradores & Esquadrão */}
                    {activeTab === 'exploradores' && (
                        <div className="p-3 md:p-4 flex flex-col lg:flex-row gap-4">
                            {/* Column 1: Recruitment & Explorers list */}
                            <div className="flex-1 flex flex-col gap-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {/* Recruitment */}
                                    <div className="border-2 border-stone-700 bg-stone-900 p-3 rounded flex flex-col gap-2">
                                        <div className="flex justify-between items-center border-b border-stone-700 pb-1">
                                            <h3 className="text-xs font-bold text-stone-200 flex items-center gap-1">
                                                <UserPlus size={13} /> Recrutamento
                                            </h3>
                                            <span className="text-[10px] text-stone-300 tabular-nums">{era.recruitCost} sucata cada</span>
                                        </div>
                                        <p className="text-[10px] text-stone-300 leading-tight">
                                            Gente comum da {era.name} disposta a entrar. Escolha a função de cada pessoa.
                                        </p>
                                        <div className="flex flex-col gap-1.5">
                                            {(Object.keys(MEG_ROLE_LABELS) as BackroomsClass[]).map(role => {
                                                const canRecruit = resources.scrap >= era.recruitCost;
                                                return (
                                                    <button
                                                        key={role}
                                                        onClick={() => actions.recruitExplorer(role)}
                                                        disabled={!canRecruit}
                                                        aria-label={`Recrutar ${MEG_ROLE_LABELS[role].label}`}
                                                        className={`px-2.5 py-1.5 rounded border transition-colors flex items-center gap-2 text-left ${
                                                            canRecruit
                                                                ? 'bg-stone-950 border-amber-600 text-stone-100 hover:bg-stone-800 cursor-pointer'
                                                                : 'bg-stone-950 text-stone-500 border-stone-700 cursor-not-allowed'
                                                        }`}
                                                    >
                                                        <span className="text-lg" aria-hidden>{era.professions[role].emoji}</span>
                                                        <span className="flex flex-col leading-tight min-w-0">
                                                            <span className="text-xs font-bold">{MEG_ROLE_LABELS[role].label}</span>
                                                            <span className="text-[10px] text-stone-400">{era.professions[role].title}. {MEG_ROLE_LABELS[role].hint}</span>
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Infrastructure */}
                                    <div className="border-2 border-stone-700 bg-stone-900 p-3 rounded flex flex-col gap-2">
                                        <div className="flex justify-between items-center border-b border-stone-700 pb-1">
                                            <h3 className="text-xs font-bold text-stone-200 flex items-center gap-1">
                                                <Wrench size={13} /> Instalações do Posto
                                            </h3>
                                            <span className="text-[10px] text-stone-300">M.E.G. Base</span>
                                        </div>
                                        <div className="flex flex-col gap-2 text-[10px]">
                                            <div className="flex justify-between items-center gap-2 bg-stone-950 p-1.5 rounded border border-stone-700">
                                                <div className="flex flex-col min-w-0">
                                                    <span className="font-semibold text-stone-200">Refinaria (Nv {outpost.refinery})</span>
                                                    <span className="text-stone-400 leading-tight">Melhora a cura da Água de Amêndoa</span>
                                                </div>
                                                <button 
                                                    onClick={() => actions.upgradeOutpost('refinery')}
                                                    disabled={resources.scrap < (outpost.refinery + 1) * 20 || resources.anomalyParts < outpost.refinery * 2}
                                                    className="flex-shrink-0 px-2 py-1 rounded border border-amber-600 bg-stone-900 text-stone-200 text-[10px] hover:bg-stone-800 disabled:opacity-50 font-bold tabular-nums"
                                                >
                                                    {(outpost.refinery + 1) * 20} sucata, {outpost.refinery * 2} peças
                                                </button>
                                            </div>
                                            <div className="flex justify-between items-center gap-2 bg-stone-950 p-1.5 rounded border border-stone-700">
                                                <div className="flex flex-col min-w-0">
                                                    <span className="font-semibold text-stone-200">Dormitórios (Nv {outpost.quarters})</span>
                                                    <span className="text-stone-400 leading-tight">Acelera recuperação de Sanidade no descanso</span>
                                                </div>
                                                <button 
                                                    onClick={() => actions.upgradeOutpost('quarters')}
                                                    disabled={resources.scrap < (outpost.quarters + 1) * 20 || resources.anomalyParts < outpost.quarters * 2}
                                                    className="flex-shrink-0 px-2 py-1 rounded border border-amber-600 bg-stone-900 text-stone-200 text-[10px] hover:bg-stone-800 disabled:opacity-50 font-bold tabular-nums"
                                                >
                                                    {(outpost.quarters + 1) * 20} sucata, {outpost.quarters * 2} peças
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <MegHeroSlots
                                    explorers={explorers}
                                    heroes={heroes}
                                    unlockedTechs={unlockedTechs}
                                    onEnlist={actions.enlistMegHero}
                                    onDismiss={actions.dismissMegHero}
                                />

                                {/* Explorers List */}
                                <div className="flex flex-col gap-3">
                                    <div className="flex justify-between items-center border-b border-stone-700 pb-1">
                                        <h3 className="text-xs font-bold text-stone-200 flex items-center gap-1.5">
                                            <Radio size={13} /> Agentes do Esquadrão ({explorers.length})
                                        </h3>
                                        <span className="text-[10px] text-stone-300">Nível & Talentos Ativos</span>
                                    </div>
                                    
                                    {explorers.length === 0 ? (
                                        <div className="text-center py-6 text-xs text-stone-300 border border-dashed border-stone-700 rounded">
                                            Nenhum explorador contratado. Recrute agentes no painel acima!
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 gap-3 max-h-[44vh] overflow-y-auto pr-1 custom-scroll">
                                            {explorers.map(exp => {
                                                const isLost = exp.status === 'lost';
                                                const lvlSelected = selectedLevelForExp[exp.id] || (BACKROOMS_LEVELS[0]?.id || '');
                                                const expLevel = exp.level || 1;
                                                const nextXp = expLevel * 100;
                                                const currentXp = Math.floor(exp.xp || 0);
                                                const isTalentExpanded = selectedTalentsExplorerId === exp.id;
                                                const classTalents = EXPLORER_TALENTS.filter(t => t.classType === exp.classType);

                                                return (
                                                    <div 
                                                        key={exp.id} 
                                                        className={`border-2 p-3 rounded flex flex-col gap-2 bg-stone-950 transition-colors ${
                                                            isLost ? 'border-red-800 opacity-50 bg-red-950' : 'border-stone-700 hover:border-amber-600'
                                                        }`}
                                                    >
                                                        {/* Header Line */}
                                                        <div className="flex justify-between items-center text-xs">
                                                            <span className="font-bold flex items-center gap-1.5">
                                                                <span className="text-lg">{exp.emoji}</span>
                                                                <span className="text-stone-200 font-bold">{exp.name}</span>
                                                                <span className="text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded font-bold border border-stone-700">
                                                                    {[exp.heroId ? 'Herói' : getProfession(exp)?.title, MEG_ROLE_LABELS[exp.classType].label].filter(Boolean).join(' • ')}
                                                                </span>
                                                                <span className="text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded font-bold border border-stone-700">
                                                                    Nv. {expLevel}
                                                                </span>
                                                            </span>
                                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                                                exp.status === 'exploring' ? 'bg-stone-900 text-stone-200 border-stone-700' :
                                                                exp.status === 'resting' ? 'bg-stone-900 text-emerald-400 border-stone-700' :
                                                                exp.status === 'lost' ? 'bg-red-950 text-red-400 border-red-800 font-bold' : 'bg-stone-950 text-stone-300 border-stone-700'
                                                            }`}>
                                                                {exp.status === 'lost' ? 'Perdido' : exp.status === 'exploring' ? 'Explorando' : exp.status === 'resting' ? 'Descansando' : 'Ocioso'}
                                                            </span>
                                                        </div>

                                                        {/* XP Progress Bar */}
                                                        {!isLost && (
                                                            <div className="flex items-center gap-2 text-[10px] tabular-nums text-stone-200">
                                                                <span>XP:</span>
                                                                <div className="flex-1 bg-stone-950 h-2 rounded overflow-hidden border border-stone-700 p-0.5">
                                                                    <div className="bg-amber-600 h-full rounded transition-all duration-300" style={{ width: `${Math.min(100, (currentXp / nextXp) * 100)}%` }} />
                                                                </div>
                                                                <span>{currentXp}/{nextXp}</span>
                                                            </div>
                                                        )}

                                                        {/* HP & Sanity Bars */}
                                                        {!isLost && (
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] tabular-nums">
                                                                <div className="flex flex-col gap-0.5">
                                                                    <div className="flex justify-between text-red-400 font-bold">
                                                                        <span>HP: {Math.ceil(exp.hp)}/{exp.maxHp}</span>
                                                                        <span>{Math.round((exp.hp / exp.maxHp) * 100)}%</span>
                                                                    </div>
                                                                    <div className="w-full bg-stone-950 h-2 rounded overflow-hidden border border-red-800 p-0.5">
                                                                        <div className="bg-red-600 h-full rounded transition-all duration-300" style={{ width: `${(exp.hp / exp.maxHp) * 100}%` }} />
                                                                    </div>
                                                                </div>
                                                                <div className="flex flex-col gap-0.5">
                                                                    <div className="flex justify-between text-stone-200 font-bold">
                                                                        <span>Sanidade: {Math.ceil(exp.sanity)}/{exp.maxSanity}</span>
                                                                        <span>{Math.round((exp.sanity / exp.maxSanity) * 100)}%</span>
                                                                    </div>
                                                                    <div className="w-full bg-stone-950 h-2 rounded overflow-hidden border border-stone-700 p-0.5">
                                                                        <div className="bg-sky-500 h-full rounded transition-all duration-300" style={{ width: `${(exp.sanity / exp.maxSanity) * 100}%` }} />
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Gear bar & Talents Button */}
                                                        {!isLost && (
                                                            <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-950 p-2 rounded border border-stone-700 text-[10px] tabular-nums">
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {GEAR_META.map(gear => {
                                                                        const lvl = exp.equipment[gear.key];
                                                                        const cost = getGearUpgradeCost(lvl);
                                                                        const gearName = era.gear[gear.key];
                                                                        const eraLocked = cost !== null && lvl >= era.gearCap;
                                                                        const canUpgrade = cost !== null && !eraLocked && resources.scrap >= cost;
                                                                        return (
                                                                            <button
                                                                                key={gear.key}
                                                                                type="button"
                                                                                onClick={() => actions.craftGear(exp.id, gear.key)}
                                                                                disabled={!canUpgrade}
                                                                                title={`${gearName} (${gear.effect}): ${cost === null ? 'nível máximo' : eraLocked ? 'exige uma era mais moderna' : `melhorar por ${cost} sucata`}`}
                                                                                className="px-2 py-1 rounded border border-stone-700 bg-stone-900 hover:bg-stone-800 disabled:opacity-55 disabled:cursor-not-allowed text-left flex flex-col leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                                                            >
                                                                                <span className="font-semibold text-stone-200">
                                                                                    {gearName} {lvl}/3
                                                                                </span>
                                                                                <span className="text-[10px] text-stone-400">
                                                                                    {gear.effect} • {cost === null ? 'MÁX' : eraLocked ? 'próxima era' : `${cost} sucata`}
                                                                                </span>
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                                <button
                                                                    onClick={() => setSelectedTalentsExplorerId(isTalentExpanded ? null : exp.id)}
                                                                    className="px-2 py-1 rounded border border-amber-600 bg-stone-900 text-stone-200 font-bold hover:bg-stone-800 flex items-center gap-1 cursor-pointer"
                                                                >
                                                                    <Sparkles size={11} /> {isTalentExpanded ? 'Fechar Talentos' : `Talentos (${(exp.talents || []).length}/3)`}
                                                                </button>
                                                            </div>
                                                        )}

                                                        {/* Expandable Talent Tree Section */}
                                                        {!isLost && isTalentExpanded && (
                                                            <div className="bg-stone-950 p-2.5 rounded border border-stone-700 flex flex-col gap-2 text-[10px]">
                                                                <div className="text-[10px] font-bold text-stone-200 border-b border-stone-700 pb-1 flex justify-between">
                                                                    <span>Árvore de Especialização • {MEG_ROLE_LABELS[exp.classType].label}</span>
                                                                    <span className="text-stone-300">Nível do Agente: {expLevel}</span>
                                                                </div>
                                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                                                    {classTalents.map(tal => {
                                                                        const isUnlocked = (exp.talents || []).includes(tal.id);
                                                                        const canUnlock = expLevel >= tal.requiredLevel && !isUnlocked;

                                                                        return (
                                                                            <div key={tal.id} className={`p-2 rounded border flex flex-col justify-between gap-1.5 ${
                                                                                isUnlocked 
                                                                                    ? 'border-emerald-600 bg-stone-900 text-emerald-200' 
                                                                                    : canUnlock 
                                                                                        ? 'border-amber-600 bg-stone-900 text-stone-200' 
                                                                                        : 'border-stone-700 bg-stone-950 text-stone-500 opacity-60'
                                                                            }`}>
                                                                                <div>
                                                                                    <div className="font-bold text-[10px] flex items-center justify-between">
                                                                                        <span>{tal.name}</span>
                                                                                        <span className="text-[10px]">{tal.icon || <Zap size={12} aria-hidden />}</span>
                                                                                    </div>
                                                                                    <p className="text-[10px] leading-tight text-stone-300 mt-1">{tal.description}</p>
                                                                                </div>
                                                                                <div className="mt-1">
                                                                                    {isUnlocked ? (
                                                                                        <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                                                                                            <CheckCircle2 size={11} /> Desbloqueado
                                                                                        </span>
                                                                                    ) : (
                                                                                        <button
                                                                                            onClick={() => actions.unlockExplorerTalent && actions.unlockExplorerTalent(exp.id, tal.id)}
                                                                                            disabled={!canUnlock}
                                                                                            className={`w-full py-1 rounded text-[10px] font-bold border transition-colors ${
                                                                                                canUnlock 
                                                                                                    ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500 cursor-pointer' 
                                                                                                    : 'bg-stone-950 text-stone-500 border-stone-700 cursor-not-allowed'
                                                                                            }`}
                                                                                        >
                                                                                            {expLevel < tal.requiredLevel ? `Requer Nv. ${tal.requiredLevel}` : 'Desbloquear'}
                                                                                        </button>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Actions buttons */}
                                                        {!isLost && (
                                                            <div className="flex flex-wrap gap-2 mt-1 text-[10px]">
                                                                {exp.status === 'idle' && (
                                                                    <div className="flex items-center gap-1.5 w-full sm:w-auto">
                                                                        <select
                                                                            value={lvlSelected}
                                                                            onChange={(e) => setSelectedLevelForExp(prev => ({ ...prev, [exp.id]: e.target.value }))}
                                                                            className="bg-stone-950 border border-stone-700 text-stone-200 rounded p-1 text-[10px] focus:outline-none"
                                                                        >
                                                                            {BACKROOMS_LEVELS.map(l => (
                                                                                <option key={l.id} value={l.id} disabled={floor < l.minFloor}>{l.name}{floor < l.minFloor ? ' (não alcançado)' : ''}</option>
                                                                            ))}
                                                                        </select>
                                                                        <button
                                                                            onClick={() => actions.sendExplorer(exp.id, lvlSelected)}
                                                                            className="bg-amber-600 text-stone-950 border border-amber-500 hover:bg-amber-500 px-3 py-1 rounded font-bold cursor-pointer"
                                                                        >
                                                                            Explorar
                                                                        </button>
                                                                    </div>
                                                                )}

                                                                {exp.status === 'exploring' && (
                                                                    <button
                                                                        onClick={() => actions.recallExplorer(exp.id)}
                                                                        className="bg-stone-950 border border-stone-700 text-stone-200 hover:bg-stone-900 px-3 py-1 rounded text-[10px] font-bold cursor-pointer"
                                                                    >
                                                                        Chamar de Volta
                                                                    </button>
                                                                )}

                                                                {exp.status === 'resting' && (
                                                                    <button
                                                                        onClick={() => actions.recallExplorer(exp.id)}
                                                                        className="bg-stone-950 border border-emerald-500 text-emerald-400 hover:bg-stone-800 px-3 py-1 rounded text-[10px] font-bold cursor-pointer"
                                                                    >
                                                                        Despertar Agente
                                                                    </button>
                                                                )}

                                                                {exp.status === 'idle' && (
                                                                    <button
                                                                        onClick={() => actions.restExplorer(exp.id)}
                                                                        className="bg-stone-900 border border-emerald-600 text-emerald-400 hover:bg-stone-800 px-3 py-1 rounded text-[10px] font-bold cursor-pointer"
                                                                    >
                                                                        Mandar Descansar
                                                                    </button>
                                                                )}

                                                                {exp.sanity < exp.maxSanity && resources.almondWater >= 1 && (
                                                                    <button
                                                                        onClick={() => actions.useAlmondWater(exp.id)}
                                                                        className="bg-stone-950 border border-stone-700 text-stone-200 hover:bg-stone-900 px-3 py-1 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                                                                    >
                                                                        Beber Almond Water
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Column 2: Live feed log & Levels description */}
                            <div className="w-full md:w-80 flex flex-col gap-4">
                                <div className="border-2 border-amber-600 bg-stone-950 rounded p-3 flex flex-col gap-2 h-64 md:h-[42vh]">
                                    <div className="flex justify-between items-center text-[10px] font-bold text-stone-200 border-b border-stone-700 pb-1">
                                        <span className="flex items-center gap-1.5">
                                            <Radio size={12} className="text-stone-300" /> {hasComputers ? 'LIVE RADAR FEED' : 'Diário da expedição'}
                                        </span>
                                        {hasComputers && (
                                            <span className="flex items-center gap-1 text-emerald-400">
                                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> ONLINE
                                            </span>
                                        )}
                                    </div>
                                    
                                    <div className="flex-1 overflow-y-auto flex flex-col-reverse gap-1 text-[10px] tabular-nums leading-tight pr-1 custom-scroll">
                                        {logs.length === 0 ? (
                                            <div className="text-stone-300">Nenhum sinal detectado...</div>
                                        ) : (
                                            logs.map((log, idx) => (
                                                <div key={idx} className={`p-1 rounded ${
                                                    log.includes('⚠️') || log.includes('PERIGO') || log.includes('💀') ? 'text-red-400 bg-red-950' :
                                                    log.includes('🛡️') || log.includes('🧭') ? 'text-stone-200 bg-stone-900' :
                                                    log.includes('🧴') || log.includes('⛺') ? 'text-emerald-400 bg-stone-900' : 'text-stone-300'
                                                }`}>
                                                    {log}
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>

                                <div className="border border-stone-700 bg-stone-900 p-3 rounded flex flex-col gap-2 text-[10px] text-stone-300">
                                    <div className="font-bold text-stone-200 flex items-center gap-1 border-b border-stone-700 pb-1">
                                        <Compass size={13} /> Setores Liminares Conhecidos
                                    </div>
                                    <div className="flex flex-col gap-2 max-h-[22vh] overflow-y-auto pr-1 custom-scroll">
                                        {BACKROOMS_LEVELS.map(lvl => (
                                            <div key={lvl.id} className="border-b border-stone-700 pb-1.5 flex flex-col gap-0.5">
                                                <div className="font-bold text-stone-200 flex justify-between">
                                                    <span>{lvl.emoji} {lvl.name}</span>
                                                    <span className={`text-[10px] px-1.5 py-0.2 border rounded font-bold ${
                                                        lvl.dangerLevel === 'deadly' ? 'bg-red-950 text-red-400 border-red-800' :
                                                        lvl.dangerLevel === 'high' ? 'bg-stone-900 text-stone-200 border-stone-700' :
                                                        'bg-stone-900 text-stone-200 border-stone-700'
                                                    }`}>
                                                        {lvl.dangerLevel}
                                                    </span>
                                                </div>
                                                <p className="text-[10px] leading-relaxed text-stone-300">{lvl.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 2: Bestiário & Câmaras de Contenção */}
                    {activeTab === 'entidades' && (
                        <div className="p-3 md:p-4 flex flex-col gap-4">
                            <div className="border-b border-stone-700 pb-2 flex justify-between items-center flex-wrap gap-2">
                                <div>
                                    <h3 className="text-sm font-bold text-stone-200 flex items-center gap-2">
                                        <Skull size={16} /> Câmaras de Contenção & Bestiário M.E.G.
                                    </h3>
                                    <p className="text-[11px] text-stone-300">
                                        A equipe da M.E.G. enfrenta as criaturas; heróis não participam. O grupo volta ferido e descansa, e cada criatura contida libera o estudo de novas tecnologias.
                                    </p>
                                </div>
                                <div className="text-xs bg-stone-900 px-3 py-1 rounded border border-stone-700 text-stone-200 font-bold">
                                    Contidas: <strong className="text-stone-100">{containedEntities.length}</strong> / {BACKROOMS_ENTITIES.length}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                {sortedEntities.map(entity => {
                                    const isReached = floor >= entity.minFloor;
                                    const isContained = containedEntities.some(e => (e.entityId || e.id) === entity.id);
                                    const cost = entity.captureCost;
                                    const canAfford = isReached &&
                                        resources.almondWater >= cost.almondWater &&
                                        resources.anomalyParts >= cost.anomalyParts &&
                                        (!cost.liminalFluid || (resources.liminalFluid || 0) >= cost.liminalFluid);
                                    const plan = planContainment(entity, explorers);
                                    const studies = BACKROOMS_RESEARCHES.filter(t => t.creatureId === entity.id);

                                    return (
                                        <div 
                                            key={entity.id} 
                                            className={`border-2 p-3 rounded flex flex-col justify-between gap-3 transition-colors ${
                                                isContained 
                                                    ? 'border-emerald-500 bg-stone-900' 
                                                    : 'border-stone-700 bg-stone-950 hover:border-amber-600'
                                            }`}
                                        >
                                            <div className="flex flex-col gap-2">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-2xl">{entity.emoji}</span>
                                                        <div>
                                                            <h4 className="font-bold text-xs text-stone-200">{entity.name}</h4>
                                                            <span className="text-[10px] text-stone-400 tabular-nums">Andar {entity.minFloor}</span>
                                                        </div>
                                                    </div>
                                                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold border ${
                                                        (entity.threat || entity.danger) === 'extreme' || (entity.threat || entity.danger) === 'deadly' ? 'bg-red-950 text-red-400 border-red-800' :
                                                        (entity.threat || entity.danger) === 'high' ? 'bg-stone-900 text-stone-200 border-stone-700' :
                                                        'bg-stone-900 text-stone-200 border-stone-700'
                                                    }`}>
                                                        Ameaça: {entity.threat || entity.danger}
                                                    </span>
                                                </div>

                                                <p className="text-[10px] text-stone-300 leading-relaxed border-l-2 border-stone-700 pl-2">
                                                    "{entity.description}"
                                                </p>

                                                <div className="bg-stone-950 p-2 rounded border border-stone-700 flex flex-col gap-1 text-[10px]">
                                                    <span className="text-[10px] font-bold text-stone-200 flex items-center gap-1">
                                                        <Sparkles size={11} /> Sinergia Ativa:
                                                    </span>
                                                    <span className="text-emerald-400 font-medium leading-tight">
                                                        {entity.synergyEffect || entity.synergyBonusText}
                                                    </span>
                                                </div>

                                                <p className="text-[10px] text-stone-300 leading-snug">
                                                    <span className="font-bold text-stone-200">Libera o estudo de:</span> {studies.map(t => t.name).join(', ')}
                                                </p>
                                            </div>

                                            <div className="border-t border-stone-700 pt-2 flex flex-col gap-2">
                                                <div className="flex items-center justify-between text-[10px] text-stone-400">
                                                    <span>Custo de Contenção:</span>
                                                    <div className="flex gap-1.5 font-bold">
                                                        <span className="text-emerald-400">{cost.almondWater} água</span>
                                                        <span className="text-stone-200">{cost.anomalyParts} peças</span>
                                                        {cost.liminalFluid ? <span className="text-stone-200">{cost.liminalFluid} fluido</span> : null}
                                                    </div>
                                                </div>

                                                {!isContained && (
                                                    <div className="flex items-start justify-between gap-2 text-[10px] text-stone-400">
                                                        <span>Equipe:</span>
                                                        <span className="text-right text-stone-200">{describeContainment(entity)}</span>
                                                    </div>
                                                )}
                                                {!isContained && isReached && (
                                                    <p className={`text-[10px] ${plan.ready ? 'text-stone-300' : 'text-red-400'}`}>
                                                        {plan.ready ? `Vai: ${plan.team.map(e => e.name).join(', ')}` : `Falta em condições: ${plan.missing.join(', ')}`}
                                                    </p>
                                                )}

                                                {isContained ? (
                                                    <div className="bg-stone-900 border border-emerald-500 text-emerald-400 py-1.5 rounded text-center text-xs font-bold flex items-center justify-center gap-1.5">
                                                        <CheckCircle2 size={14} className="text-emerald-400" /> CÂMARA ATIVA & OPERACIONAL
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => actions.captureEntity && actions.captureEntity(entity.id)}
                                                        disabled={!canAfford || !plan.ready}
                                                        className={`w-full py-1.5 rounded text-xs font-bold border transition-colors flex items-center justify-center gap-1.5 ${
                                                            canAfford && plan.ready 
                                                                ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500 cursor-pointer' 
                                                                : 'bg-stone-950 text-stone-500 border-stone-700 cursor-not-allowed'
                                                        }`}
                                                    >
                                                        <Lock size={12} /> {isReached ? 'Conter Entidade' : `Aparece no andar ${entity.minFloor}`}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* TAB 3: Conquista de Andares & Fortificações */}
                    {activeTab === 'conquista' && (
                        <div className="p-3 md:p-4 flex flex-col gap-4">
                            <div className="border-b border-stone-700 pb-2">
                                <h3 className="text-sm font-bold text-stone-200 flex items-center gap-2">
                                    <Layers size={16} /> Fortificação & Conquista de Setores
                                </h3>
                                <p className="text-[11px] text-stone-300">
                                    Instale módulos de defesa e apoio nos setores liminares. Setores com 100% de progresso e módulos operam como postos fortificados.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                {BACKROOMS_LEVELS.map(lvl => {
                                    const mods = sectorModules[lvl.id] || { radioTower: 0, waterCondenser: 0, scrapBeacon: 0 };
                                    const stabilized = isSectorStabilized(lvl.id, sectorModules);

                                    return (
                                        <div key={lvl.id} className="border-2 border-stone-700 bg-stone-950 p-3 rounded flex flex-col gap-3">
                                            <div className="flex justify-between items-center border-b border-stone-700 pb-1.5">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl">{lvl.emoji}</span>
                                                    <div>
                                                        <h4 className="font-bold text-xs text-stone-200">{lvl.name}</h4>
                                                        <span className="text-[10px] text-stone-400">Perigo: {lvl.dangerLevel}</span>
                                                    </div>
                                                </div>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                                    stabilized 
                                                        ? 'bg-stone-900 text-emerald-400 border-emerald-600' 
                                                        : 'bg-stone-950 text-stone-400 border-stone-700'
                                                }`}>
                                                    {stabilized ? 'Setor Conquistado' : 'Operação Inicial'}
                                                </span>
                                            </div>

                                            {/* Modules List */}
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px]">
                                                {/* Radio Tower */}
                                                <div className="bg-stone-950 p-2 rounded border border-stone-700 flex flex-col justify-between gap-1.5">
                                                    <div>
                                                        <div className="font-bold text-stone-200 flex items-center justify-between">
                                                            <span>Rádio SOS</span>
                                                            <span className="text-stone-300 tabular-nums">Nv.{mods.radioTower}/3</span>
                                                        </div>
                                                        <p className="text-[10px] text-stone-400 mt-0.5">Evita perdição/morte de agentes no setor.</p>
                                                    </div>
                                                    <button
                                                        onClick={() => actions.upgradeSectorModule && actions.upgradeSectorModule(lvl.id, 'radioTower')}
                                                        disabled={mods.radioTower >= 3 || resources.scrap < 50 * (mods.radioTower + 1)}
                                                        className="w-full py-1 rounded bg-stone-900 hover:bg-stone-800 border border-amber-600 text-[10px] text-stone-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                                    >
                                                        {mods.radioTower >= 3 ? 'MAX' : `${50 * (mods.radioTower + 1)} sucata`}
                                                    </button>
                                                </div>

                                                {/* Water Condenser */}
                                                <div className="bg-stone-950 p-2 rounded border border-stone-700 flex flex-col justify-between gap-1.5">
                                                    <div>
                                                        <div className="font-bold text-stone-200 flex items-center justify-between">
                                                            <span>Condensador</span>
                                                            <span className="text-stone-300 tabular-nums">Nv.{mods.waterCondenser}/3</span>
                                                        </div>
                                                        <p className="text-[10px] text-stone-400 mt-0.5">Purifica Água de Amêndoa passiva.</p>
                                                    </div>
                                                    <button
                                                        onClick={() => actions.upgradeSectorModule && actions.upgradeSectorModule(lvl.id, 'waterCondenser')}
                                                        disabled={mods.waterCondenser >= 3 || resources.scrap < 35 * (mods.waterCondenser + 1)}
                                                        className="w-full py-1 rounded bg-stone-900 hover:bg-stone-800 border border-stone-700 text-[10px] text-stone-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                                    >
                                                        {mods.waterCondenser >= 3 ? 'MAX' : `${35 * (mods.waterCondenser + 1)} sucata`}
                                                    </button>
                                                </div>

                                                {/* Scrap Beacon */}
                                                <div className="bg-stone-950 p-2 rounded border border-stone-700 flex flex-col justify-between gap-1.5">
                                                    <div>
                                                        <div className="font-bold text-stone-200 flex items-center justify-between">
                                                            <span>Baliza</span>
                                                            <span className="text-stone-300 tabular-nums">Nv.{mods.scrapBeacon}/3</span>
                                                        </div>
                                                        <p className="text-[10px] text-stone-400 mt-0.5">+25% de sucata extraída por nível.</p>
                                                    </div>
                                                    <button
                                                        onClick={() => actions.upgradeSectorModule && actions.upgradeSectorModule(lvl.id, 'scrapBeacon')}
                                                        disabled={mods.scrapBeacon >= 3 || resources.scrap < 40 * (mods.scrapBeacon + 1)}
                                                        className="w-full py-1 rounded bg-stone-900 hover:bg-stone-800 border border-amber-600 text-[10px] text-stone-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                                    >
                                                        {mods.scrapBeacon >= 3 ? 'MAX' : `${40 * (mods.scrapBeacon + 1)} sucata`}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* TAB 4: Salas Secretas & Noclip */}
                    {activeTab === 'noclip' && (
                        <div className="p-3 md:p-4 flex flex-col gap-4">
                            <div className="border-b border-stone-700 pb-2">
                                <h3 className="text-sm font-bold text-stone-200 flex items-center gap-2">
                                    <Globe size={16} /> Arquivo de Salas Secretas & Noclip Dimensional
                                </h3>
                                <p className="text-[11px] text-stone-300">
                                    Falhas dimensionais (Noclip) abrem caminhos raros para níveis além da rota convencional. Risco elevado, recompensas supremas em recursos exóticos.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {NOCLIP_LEVELS.map(sec => (
                                    <div key={sec.id} className="border-2 border-stone-700 bg-stone-950 p-3 rounded flex flex-col justify-between gap-3">
                                        <div className="flex flex-col gap-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-2xl">{sec.emoji}</span>
                                                <div>
                                                    <h4 className="font-bold text-xs text-stone-200">{sec.name}</h4>
                                                    <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold border ${
                                                        (sec.hazardLevel || sec.danger) === 'critical' || (sec.hazardLevel || sec.danger) === 'deadly' ? 'bg-red-950 text-red-400 border-red-800' :
                                                        (sec.hazardLevel || sec.danger) === 'safe' || (sec.hazardLevel || sec.danger) === 'peaceful' ? 'bg-stone-900 text-emerald-400 border-stone-700' :
                                                        'bg-stone-900 text-stone-200 border-stone-700'
                                                    }`}>
                                                        Perigo: {sec.hazardLevel || sec.danger}
                                                    </span>
                                                </div>
                                            </div>
                                            <p className="text-[10px] text-stone-300 leading-relaxed">
                                                {sec.description}
                                            </p>
                                        </div>

                                        <div className="bg-stone-950 p-2 rounded border border-stone-700 text-[10px]">
                                            <div className="text-stone-200 font-bold mb-1">Recompensas Exóticas:</div>
                                            <div className="flex flex-wrap gap-1">
                                                {(sec.exoticDrops || []).map((d: string, i: number) => (
                                                    <span key={i} className="bg-stone-900 px-2 py-0.5 rounded border border-stone-700 text-stone-200 text-[10px]">
                                                        {d}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TAB 5: Instabilidade Dimensional & Invasões de Fenda */}
                    {activeTab === 'instabilidade' && (
                        <div className="p-3 md:p-4 flex flex-col gap-4">
                            <div className="border-b border-red-800 pb-2">
                                <h3 className="text-sm font-bold text-red-400 flex items-center gap-2">
                                    <AlertTriangle size={16} /> Matriz Dimensional & Fendas na Vila
                                </h3>
                                <p className="text-[11px] text-red-400">
                                    A exploração contínua do Limiar desgasta a membrana de contenção entre o labirinto e a superfície.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Membrane Meter */}
                                <div className="border-2 border-red-800 bg-stone-950 p-4 rounded flex flex-col gap-3">
                                    <div className="flex justify-between items-center text-xs font-bold">
                                        <span className="text-red-400">Status da Membrana Dimensional</span>
                                        <span className="tabular-nums text-stone-100 text-sm">{dimensionalInstability.toFixed(1)}%</span>
                                    </div>

                                    <div className="w-full bg-stone-950 h-4 rounded overflow-hidden border border-red-800 p-0.5">
                                        <div 
                                            className={`h-full rounded transition-all duration-500 ${
                                                dimensionalInstability >= 80 
                                                    ? 'bg-red-600' 
                                                    : dimensionalInstability >= 40 
                                                        ? 'bg-yellow-500' 
                                                        : 'bg-emerald-500'
                                            }`}
                                            style={{ width: `${Math.min(100, dimensionalInstability)}%` }}
                                        />
                                    </div>

                                    <div className="text-[10px] text-stone-300 leading-relaxed">
                                        {dimensionalInstability >= 80 ? (
                                            <span className="text-red-400 font-bold">
                                                ESTADO CRÍTICO: Fendas se abriram na Vila! Invasores atacam distritos terrestres até que a fenda seja selada.
                                            </span>
                                        ) : dimensionalInstability >= 40 ? (
                                            <span className="text-stone-200 font-medium">
                                                AVISO: Micro-tremores liminares detectados. Instabilidade moderada acumulada.
                                            </span>
                                        ) : (
                                            <span className="text-emerald-400 font-medium">
                                                ESTÁVEL: A membrana resiste sem fissuras visíveis.
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Sealing Actions */}
                                <div className="border-2 border-stone-700 bg-stone-950 p-4 rounded flex flex-col justify-between gap-3">
                                    <div>
                                        <h4 className="text-xs font-bold text-stone-200 mb-2">Protocolos de Estabilização</h4>
                                        <p className="text-[10px] text-stone-400 leading-relaxed mb-3">
                                            Selecione uma estratégia para reforçar a membrana e fechar brechas liminares:
                                        </p>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <button
                                            onClick={() => actions.sealDimensionalRift && actions.sealDimensionalRift('scrap')}
                                            disabled={resources.scrap < 50 || resources.almondWater < 2 || dimensionalInstability <= 0}
                                            className="p-2 rounded border border-amber-600 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-bold flex justify-between items-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                        >
                                            <span className="flex items-center gap-1.5">
                                                <Wrench size={13} /> Instalar Âncora de Sucata (-35%)
                                            </span>
                                            <span className="text-[10px] tabular-nums text-stone-200">50 sucata, 2 água</span>
                                        </button>

                                        <button
                                            onClick={() => actions.sealDimensionalRift && actions.sealDimensionalRift('heroCombat')}
                                            disabled={dimensionalInstability <= 0}
                                            className="p-2 rounded border border-red-600 bg-red-950 hover:bg-red-950 text-red-400 text-xs font-bold flex justify-between items-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                        >
                                            <span className="flex items-center gap-1.5">
                                                <Skull size={13} /> Despachar Patrulha da Guilda (-50%)
                                            </span>
                                            <span className="text-[10px] tabular-nums text-red-400">+2 peças / +1</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 6: Limiar Tech Tree */}
                    {activeTab === 'techTree' && (
                        <div className="p-3 md:p-4">
                            <BackroomsTechTree
                                floor={floor}
                                resources={resources}
                                unlockedTechs={unlockedTechs}
                                containedEntities={containedEntities}
                                onShowCreatures={() => setActiveTab('entidades')}
                                onResearchTech={(techId) => actions.researchTech && actions.researchTech(techId)}
                            />
                        </div>
                    )}

                    {/* TAB 7: Marcos & Sinergias Globais */}
                    {activeTab === 'marcos' && (
                        <div className="p-3 md:p-4">
                            <BackroomsMilestones
                                floor={floor}
                                isUnlocked={true}
                            />
                        </div>
                    )}

                    {activeTab === 'deepDive' && megFrontier && (
                        <div className="p-3 md:p-4"><DeepDivePanel frontier={megFrontier} /></div>
                    )}

                    {activeTab === 'laplace' && (
                        <div className="p-3 md:p-4">
                            <LaplaceCampPanel
                                floor={floor}
                                dimensionalInstability={dimensionalInstability}
                                explorers={explorers}
                                unlockedTechs={unlockedTechs}
                                laplaceState={resolvedLaplaceState}
                                onRequestAid={(aidId) => actions.requestLaplaceAid?.(aidId)}
                                isSoundOn={isSoundOn}
                                onReplayDiscovery={() => setShowLaplaceDiscovery(true)}
                            />
                        </div>
                    )}

                    {/* TAB 8: Mercado Negro & Contrabando */}
                    {activeTab === 'contrabando' && liminalMarket && (
                        <div className="p-3 md:p-4 flex flex-col gap-4">
                            <div className="border-b border-stone-700 pb-2 flex flex-wrap justify-between items-center gap-2">
                                <div>
                                    <h3 className="text-sm font-bold text-stone-200 flex items-center gap-2">
                                        Mercado Negro & Contrabando Liminar
                                    </h3>
                                    <p className="text-[11px] text-stone-200">
                                        Leilões clandestinos e comboios entre o Limiar e a Guerra de Guildas.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                                    <span className="bg-stone-900 border border-stone-700 text-stone-200 px-2.5 py-1 rounded">
                                        Marcas do Caos: <strong className="text-stone-100">{liminalMarket.state.chaosMarks}</strong>
                                    </span>
                                    <span className="bg-stone-900 border border-emerald-600 text-emerald-200 px-2.5 py-1 rounded">
                                        Defesa Guilda: <strong className="text-stone-100">+{(liminalMarket.state.guildDefenseBonus * 100).toFixed(0)}%</strong>
                                    </span>
                                </div>
                            </div>

                            {!liminalMarket.isBlackMarketUnlocked && (
                                <div className="bg-stone-900 border border-amber-600 text-stone-200 p-3 rounded text-xs">
                                    Pesquise <strong>"Rotas do Mercado Negro"</strong> (<code>tech_black_market</code>) na aba TECH TREE para liberar lances e despacho de comboios.
                                </div>
                            )}

                            {marketFeedback && (
                                <div className="bg-stone-900 border border-stone-700 text-stone-100 px-3 py-2 rounded text-xs flex justify-between items-center">
                                    <span>{marketFeedback}</span>
                                    <button
                                        onClick={() => setMarketFeedback(null)}
                                        className="text-stone-200 hover:text-stone-100 text-[10px] font-bold cursor-pointer"
                                    >
                                        OK
                                    </button>
                                </div>
                            )}

                            {/* Leilões Clandestinos */}
                            <div className="flex flex-col gap-2">
                                <h4 className="text-xs font-bold text-stone-200">Leilões Ativos</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {liminalMarket.state.auctions.map(auction => {
                                        const minNextBid = auction.currentBid + 1;
                                        const bidValue = Number(bidAmounts[auction.id] ?? minNextBid);
                                        const closed = auction.isWon || auction.timeLeftSeconds <= 0;
                                        const currencyLabel = auction.currency === 'gold' ? 'Ouro' : auction.currency === 'chaos_marks' ? 'Marcas' : 'Liga do Vazio';
                                        return (
                                            <div key={auction.id} className="border-2 border-stone-700 bg-stone-950 p-3 rounded flex flex-col justify-between gap-2">
                                                <div>
                                                    <div className="flex justify-between items-start gap-2">
                                                        <span className="font-bold text-xs text-stone-200">{auction.icon} {auction.name}</span>
                                                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold border ${
                                                            auction.isWon
                                                                ? 'bg-stone-900 text-emerald-400 border-stone-700'
                                                                : closed
                                                                    ? 'bg-stone-900 text-stone-400 border-stone-700'
                                                                    : 'bg-stone-900 text-stone-200 border-stone-700'
                                                        }`}>
                                                            {auction.isWon ? 'Vencido' : closed ? 'Encerrado' : `${Math.ceil(auction.timeLeftSeconds)}s`}
                                                        </span>
                                                    </div>
                                                    <p className="text-[10px] text-stone-400 mt-1">{auction.description}</p>
                                                </div>
                                                <div className="flex flex-wrap justify-between items-center text-[10px] bg-stone-950 p-2 rounded border border-stone-700 gap-2">
                                                    <span>Lance atual: <strong className="text-stone-200">{auction.currentBid} {currencyLabel}</strong></span>
                                                    <span className={auction.highestBidder === 'player' ? 'text-emerald-400 font-bold' : 'text-stone-400'}>
                                                        Maior: {auction.highestBidder === 'player' ? 'Você' : 'NPC'}
                                                    </span>
                                                </div>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="number"
                                                        min={minNextBid}
                                                        value={bidAmounts[auction.id] ?? String(minNextBid)}
                                                        disabled={closed || !liminalMarket.isBlackMarketUnlocked}
                                                        onChange={(e) => setBidAmounts(prev => ({ ...prev, [auction.id]: e.target.value }))}
                                                        className="w-28 bg-stone-950 border border-stone-700 rounded px-2 py-1 text-xs text-stone-100 disabled:opacity-40"
                                                    />
                                                    <button
                                                        disabled={closed || !liminalMarket.isBlackMarketUnlocked}
                                                        onClick={() => {
                                                            const res = liminalMarket.placeBid(auction.id, bidValue);
                                                            setMarketFeedback(res.message);
                                                        }}
                                                        className="flex-1 px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                                    >
                                                        Dar Lance
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Rotas de Comboio */}
                            <div className="flex flex-col gap-2">
                                <h4 className="text-xs font-bold text-stone-200">Rotas de Contrabando</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    {liminalMarket.convoyRoutes.map(route => (
                                        <div key={route.id} className="border-2 border-stone-700 bg-stone-950 p-3 rounded flex flex-col justify-between gap-2">
                                            <div>
                                                <div className="flex justify-between items-center gap-1">
                                                    <span className="font-bold text-xs text-stone-200">{route.name}</span>
                                                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold border ${
                                                        route.riskLevel === 'high'
                                                            ? 'bg-red-950 text-red-400 border-red-800'
                                                            : route.riskLevel === 'medium'
                                                                ? 'bg-stone-900 text-stone-200 border-stone-700'
                                                                : 'bg-stone-900 text-emerald-400 border-stone-700'
                                                    }`}>
                                                        Risco {route.riskLevel}
                                                    </span>
                                                </div>
                                                <div className="text-[10px] text-stone-400 mt-1">
                                                    Carga: {Object.entries(route.cargoRequired).map(([k, v]) => `${v}x ${k}`).join(', ')}
                                                </div>
                                                <div className="text-[10px] text-emerald-400 mt-1">
                                                    Recompensa: +{route.rewardChaosMarks} Marcas • +{route.rewardGold} Ouro • {route.durationSeconds}s
                                                </div>
                                            </div>
                                            <button
                                                disabled={!liminalMarket.isBlackMarketUnlocked}
                                                onClick={() => {
                                                    const res = liminalMarket.dispatchConvoy(route.id);
                                                    setMarketFeedback(res.message);
                                                }}
                                                className="w-full py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                            >
                                                Despachar Comboio
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Comboios Despachados */}
                            {liminalMarket.state.convoys.length > 0 && (
                                <div className="flex flex-col gap-2">
                                    <h4 className="text-xs font-bold text-stone-200">Comboios em Operação</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                        {liminalMarket.state.convoys.map(convoy => {
                                            const elapsed = Math.max(0, (Date.now() - convoy.dispatchedAt) / 1000);
                                            const ready = !convoy.completed && elapsed >= convoy.durationSeconds;
                                            const remaining = Math.max(0, Math.ceil(convoy.durationSeconds - elapsed));
                                            return (
                                                <div key={convoy.id} className="bg-stone-950 border border-stone-700 rounded p-2.5 flex justify-between items-center gap-2 text-[11px]">
                                                    <div>
                                                        <div className="font-bold text-stone-200">{convoy.name}</div>
                                                        <div className="text-[10px] text-stone-400">
                                                            {convoy.completed
                                                                ? convoy.intercepted
                                                                    ? 'Interceptado (50% resgatado)'
                                                                    : 'Concluído'
                                                                : ready
                                                                    ? 'Pronto para coleta!'
                                                                    : `Em trânsito (${remaining}s)`}
                                                        </div>
                                                    </div>
                                                    {!convoy.completed && (
                                                        <button
                                                            disabled={!ready}
                                                            onClick={() => {
                                                                const res = liminalMarket.claimConvoy(convoy.id);
                                                                setMarketFeedback(res.message);
                                                            }}
                                                            className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[10px] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                                        >
                                                            Coletar
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Fixed Bottom Status Footer */}
                <div className="bg-stone-950 px-4 py-2 border-t-2 border-stone-700 flex flex-wrap justify-between items-center gap-2 text-[10px] text-stone-300 tabular-nums shrink-0 z-30">
                    <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-emerald-400 font-bold">
                            <Activity size={12} /> {hasComputers ? 'SISTEMA OPERACIONAL M.E.G. ONLINE' : era.name}
                        </span>
                        <span className="text-stone-400 hidden sm:inline">•</span>
                        <span className="text-stone-300 hidden sm:inline">
                            Pressione <kbd className="bg-stone-950 border border-stone-700 px-1 py-0.2 rounded text-[10px] text-stone-200 font-bold">ESC</kbd> para fechar
                        </span>
                    </div>

                    <button
                        onClick={onClose}
                        className="bg-red-950 hover:bg-red-950 text-red-200 hover:text-stone-100 border-2 border-red-600 hover:border-red-400 px-3 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer ml-auto"
                        title="Sair do Limiar (ESC)"
                    >
                        <X size={14} className="text-red-400" /> Sair do Limiar [ESC]
                    </button>
                </div>
            </div>

            {showLaplaceDiscovery && (
                <LaplaceDiscoveryCutscene
                    isOpen={showLaplaceDiscovery}
                    isSoundOn={isSoundOn}
                    onComplete={() => {
                        markLaplaceDiscoverySeen();
                        setShowLaplaceDiscovery(false);
                        setActiveTab('laplace');
                    }}
                />
            )}
        </div>
    );
};
