import { heroClassLabel } from '../../utils/labels';
import { UiIcon } from '../common/UiIcon';
import { DEITY_OFFERING, canPayItems } from '../../engine/factoryBonuses';
import React, { useState } from 'react';
import { Home, Hammer, Info, Lock, ArrowLeft, Trash2, Landmark, Sun, Leaf, Orbit, CloudRain, Eclipse, Waves, Snowflake, ThermometerSun } from 'lucide-react';
import type { Building } from '../../engine/types';
import { formatNumber } from '../../utils';
import { getBuildingUpgradeCost } from '../../engine/marketDynamics';
import { FEATURES_LIST } from '../../engine/features';
import { IsometricTownGrid } from '../IsometricTownGrid';
import { calculateTownMetrics, autoOrganizeTown } from '../../engine/townEngine';
import { CURSE_NAMES } from '../../engine/offices';
import { PANTHEON_BONUS_PERCENT, getPantheonBonus, getPantheonTotals, type PantheonBonus } from '../../engine/pantheon';

const PANTHEON_BONUS_LABELS: Record<PantheonBonus, { type: string; color: string }> = {
    defense: { type: 'Defesa Global', color: 'text-yellow-400' },
    attack: { type: 'Ataque Global', color: 'text-red-400' },
    speed: { type: 'Velocidade Global', color: 'text-stone-200' },
    lifesteal: { type: 'Vampirismo Global', color: 'text-stone-200' },
    maxHp: { type: 'HP Máximo Global', color: 'text-emerald-400' },
    gold: { type: 'Ouro Ganho', color: 'text-yellow-400' }
};

interface TownModalProps {
    isOpen: boolean;
    onClose: () => void;
    buildings: Building[];
    gold: number;
    upgradeBuilding: (id: string) => void;
    tower?: import('../../engine/types').Tower;
    openIndustry?: () => void;
    openForge?: () => void;
    openFishing?: () => void;
    openAlchemy?: () => void;
    openExpeditions?: () => void;
    openGarden?: () => void;
    // New props for pantheon:
    heroes: import('../../engine/types').Hero[];
    monuments: (string | null)[];
    enshrineHero: (slotIndex: number, heroId: string | null) => void;
    // Deity system
    patronDeity: string | null;
    deityLevel: number;
    deityFavor: number;
    deityEnergy: number;
    pledgeDeity: (deityId: string | null) => void;
    offerToDeity: (offeringType: 'souls' | 'divinity' | 'high_tier_industry') => void;
    souls: number;
    divinity: number;
    hasDonatedHighTierIndustry?: boolean;
    industryInventory?: Record<string, number>;
    openRunes?: () => void;
    invokeWeather: (weather: import('../../engine/weather').WeatherType) => void;
    resources: import('../../engine/types').Resources;
    bossLevel?: number;
    backroomsUnlockedTechs?: string[];
    voidAscensions?: number;
    openBackrooms?: () => void;
    openGuild?: () => void;
    openMarket?: () => void;
    openPetSpace?: () => void;
    /** Postos de trabalho do Altar, do Santuário e do Panteão */
    initialView?: 'overview' | 'pantheon' | 'deities' | 'sanctuary';
    officePanels?: Record<'altar' | 'sanctuary' | 'pantheon', React.ReactNode>;
    setBuildings?: React.Dispatch<React.SetStateAction<import('../../engine/types').Building[]>>;
    /** Crash do mercado barateia as obras */
    buildingCostMult?: number;
}

export const TownModal: React.FC<TownModalProps> = ({
    isOpen,
    onClose,
    buildings,
    gold,
    upgradeBuilding,
    buildingCostMult = 1,
    tower,
    openIndustry,
    openForge,
    openFishing,
    openAlchemy,
    openExpeditions,
    openGarden,
    heroes,
    monuments,
    enshrineHero,
    patronDeity,
    deityLevel,
    deityFavor,
    deityEnergy,
    pledgeDeity,
    offerToDeity,
    souls,
    divinity,
    hasDonatedHighTierIndustry = false,
    industryInventory = {},
    openRunes,
    invokeWeather,
    resources,
    bossLevel = 0,
    backroomsUnlockedTechs = [],
    voidAscensions = 0,
    openBackrooms,
    openGuild,
    openMarket,
    openPetSpace,
    officePanels,
    initialView = 'overview',
    setBuildings
}) => {
    const [viewMode, setViewMode] = useState<'overview' | 'construction' | 'pantheon' | 'deities' | 'sanctuary'>(initialView);
    const [activeSlotToSelect, setActiveSlotToSelect] = useState<number | null>(null);

    // Layout States
    const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
    const [clickedBuildingId, setClickedBuildingId] = useState<string | null>(null);
    const [hoveredTile, setHoveredTile] = useState<{ x: number; y: number } | null>(null);

    const placeBuilding = (buildingId: string, x: number, y: number) => {
        if (!setBuildings) return;
        setBuildings(prev => prev.map(b => {
            if (b.id === buildingId) {
                return { ...b, x, y, placed: true };
            }
            return b;
        }));
        setSelectedBuildingId(null);
    };

    const removeBuilding = (buildingId: string) => {
        if (!setBuildings) return;
        setBuildings(prev => prev.map(b => {
            if (b.id === buildingId) {
                return { ...b, x: undefined, y: undefined, placed: false };
            }
            return b;
        }));
        setClickedBuildingId(null);
    };

    const getBuildingFeatureAction = (id: string) => {
        if (id === 'industry' && openIndustry) return () => { openIndustry(); onClose(); };
        if (id === 'forge_workshop' && openForge) return () => { openForge(); onClose(); };
        if (id === 'fishing_dock' && openFishing) return () => { openFishing(); onClose(); };
        if (id === 'alchemy_lab' && openAlchemy) return () => { openAlchemy(); onClose(); };
        if (id === 'expedition_post' && openExpeditions) return () => { openExpeditions(); onClose(); };
        if (id === 'mystic_garden' && openGarden) return () => { openGarden(); onClose(); };
        if (id === 'rune_sanctuary' && openRunes) return () => { openRunes(); onClose(); };
        if (id === 'altar_deities') return () => setViewMode('deities');
        if (id === 'pantheon') return () => setViewMode('pantheon');
        if (id === 'curse_sanctuary') return () => setViewMode('sanctuary');
        if (id === 'backrooms_manager' && openBackrooms) return () => { openBackrooms(); onClose(); };
        if (id === 'guild_hall' && openGuild) return () => { openGuild(); onClose(); };
        if (id === 'market_hall' && openMarket) return () => { openMarket(); onClose(); };
        if (id === 'breeding_center' && openPetSpace) return () => { openPetSpace(); onClose(); };
        return null;
    };

    if (!isOpen) return null;

    const costOf = (building: Building) => getBuildingUpgradeCost(building.cost, buildingCostMult);

    const visibleBuildings = buildings.filter(b => {
        if (b.id === 'celestial_observatory') {
            return (tower?.maxFloor || 0) >= 100;
        }
        if (b.id === 'industry') {
            return (tower?.maxFloor || 0) >= 50;
        }
        return true;
    });

    const getMonumentBonusDescription = (heroClass: string) => {
        const bonus = getPantheonBonus(heroClass);
        return bonus
            ? { ...PANTHEON_BONUS_LABELS[bonus], val: `+${PANTHEON_BONUS_PERCENT}%` }
            : { type: 'Sem bônus', val: '', color: 'text-stone-400' };
    };

    const activeBonuses = getPantheonTotals(monuments, heroes);
    const hasPantheon = Boolean(buildings.find(b => b.id === 'pantheon' && b.level > 0));
    const hasAltar = Boolean(buildings.find(b => b.id === 'altar_deities' && b.level > 0));
    const hasSanctuary = Boolean(buildings.find(b => b.id === 'curse_sanctuary' && b.level > 0));
    const hasTemple = hasPantheon || hasAltar || hasSanctuary;
    const isTempleView = viewMode === 'pantheon' || viewMode === 'deities' || viewMode === 'sanctuary';
    const defaultTempleView: 'pantheon' | 'deities' | 'sanctuary' = hasAltar ? 'deities' : hasPantheon ? 'pantheon' : 'sanctuary';

    return (
        <div data-place="town" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 transition-colors duration-500 tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 w-full max-w-6xl p-6 md:p-8 rounded relative max-h-[92vh] flex flex-col overflow-hidden">
                {/* Decorative Corner */}

                {/* Close Button */}
                <button
                    onClick={onClose}
                    aria-label="Fechar"
                    className="absolute top-6 right-6 text-stone-400 hover:text-stone-100 transition-colors duration-300 z-20"
                >
                    <svg xmlns="http://www.w3.org/2050/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* Header Section */}
                <div className="text-center mb-6 relative">
                    {viewMode !== 'overview' && (
                        <button
                            onClick={() => setViewMode('overview')}
                            className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center gap-2 text-stone-400 hover:text-stone-200 transition-colors text-sm font-bold"
                        >
                            <ArrowLeft size={18} /> Voltar ao Mapa
                        </button>
                    )}
                    <h2 className="text-stone-300 text-3xl md:text-4xl font-bold mb-1 flex items-center justify-center gap-3">
                        <Home size={32} className="text-stone-200" />
                        {viewMode === 'overview' ? 'PREFEITURA' : viewMode === 'construction' ? 'MODO CONSTRUÇÃO' : viewMode === 'pantheon' ? 'PANTEÃO DA ETERNIDADE' : viewMode === 'sanctuary' ? 'SANTUÁRIO' : 'ALTAR DOS DEUSES'}
                    </h2>
                    <p className="text-stone-400 text-xs font-semibold flex items-center justify-center gap-2">
                        <Info size={13} /> Expanda seu domínio urbano e conecte edifícios para prosperidade
                    </p>
                    <div className="mt-2.5 flex justify-center">
                        <div className="bg-stone-950 px-5 py-1.5 rounded border border-stone-700 text-stone-100 flex items-center gap-2.5">
                            <span className="text-xs text-stone-400">Tesouro da Cidade:</span>
                            <span className="tabular-nums font-bold text-yellow-400 text-sm">{formatNumber(gold)} Ouro</span>
                        </div>
                    </div>
                </div>

                {/* Navigation Tab Bar - Only visible if Town Hall is built */}
                {buildings.find(b => b.id === 'town_hall' && b.level > 0) && (
                    <div className="flex justify-center gap-2.5 mb-5 bg-stone-950 p-1.5 rounded border border-stone-700 max-w-2xl mx-auto z-20">
                        <button
                            onClick={() => { setViewMode('overview'); setClickedBuildingId(null); setSelectedBuildingId(null); }}
                            className={`flex items-center gap-2 px-4 py-2 rounded font-bold text-xs transition-colors duration-300 ${viewMode === 'overview' ? 'bg-amber-600 text-stone-950 font-bold' : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'}`}
                        >
                            Mapa da Vila
                        </button>
                        <button
                            onClick={() => { setViewMode('construction'); setClickedBuildingId(null); setSelectedBuildingId(null); }}
                            className={`flex items-center gap-2 px-4 py-2 rounded font-bold text-xs transition-colors duration-300 ${viewMode === 'construction' ? 'bg-amber-600 text-stone-950 font-bold' : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'}`}
                        >
                            Construção
                        </button>
                        {hasTemple && (
                            <button
                                data-testid="town-tab-temple"
                                onClick={() => {
                                    if (!isTempleView) setViewMode(defaultTempleView);
                                    setClickedBuildingId(null);
                                    setSelectedBuildingId(null);
                                }}
                                className={`flex items-center gap-2 px-4 py-2 rounded font-bold text-xs transition-colors duration-300 ${isTempleView ? 'bg-amber-600 text-stone-950 font-bold' : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'}`}
                            >
                                Templo
                            </button>
                        )}
                    </div>
                )}

                {/* Faixa de Resumo Sagrado + Sub-abas do Templo */}
                {isTempleView && (
                    <div
                        data-testid="temple-summary-bar"
                        className="mb-4 px-4 py-2.5 rounded bg-stone-950 border border-stone-700 flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums z-20"
                    >
                        <div className="flex flex-wrap gap-1.5">
                            {hasPantheon && (
                                <button
                                    data-testid="temple-subtab-pantheon"
                                    onClick={() => setViewMode('pantheon')}
                                    className={`px-3 py-1 rounded font-bold transition-colors ${viewMode === 'pantheon' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'}`}
                                >
                                    Panteão
                                </button>
                            )}
                            {hasAltar && (
                                <button
                                    data-testid="temple-subtab-deities"
                                    onClick={() => setViewMode('deities')}
                                    className={`px-3 py-1 rounded font-bold transition-colors ${viewMode === 'deities' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'}`}
                                >
                                    Altar dos Deuses
                                </button>
                            )}
                            {hasSanctuary && (
                                <button
                                    data-testid="temple-subtab-sanctuary"
                                    onClick={() => setViewMode('sanctuary')}
                                    className={`px-3 py-1 rounded font-bold transition-colors ${viewMode === 'sanctuary' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'}`}
                                >
                                    Santuário
                                </button>
                            )}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-[11px] text-stone-300">
                            <span>Divindade: <strong className="text-stone-100">{patronDeity ? `${patronDeity} Nv. ${deityLevel}` : 'Nenhuma'}</strong></span>
                            <span>Estátuas: <strong className="text-amber-400">{monuments.filter(Boolean).length}/{monuments.length}</strong></span>
                            <span>Energia: <strong className="text-emerald-400">{deityEnergy}%</strong></span>
                        </div>
                    </div>
                )}

                {buildingCostMult < 1 && (
                    <div role="status" className="mb-3 px-4 py-2 rounded bg-red-950 border border-red-800 text-xs text-red-200">
                        Crash no mercado: obras {Math.round((1 - buildingCostMult) * 100)}% mais baratas.
                    </div>
                )}

                {/* Content Section */}
                {viewMode === 'overview' && (
                    <div className="flex-1 flex flex-col min-h-0">
                        {(() => {
                            const townHall = buildings.find(b => b.id === 'town_hall');
                            if (!townHall) return null;

                            if (townHall.level === 0) {
                                // If Town Hall is not constructed, show the locked / initial build screen
                                const canAfford = gold >= costOf(townHall);
                                return (
                                    <div className="flex-1 flex items-center justify-center">
                                        <div className="max-w-md w-full relative group flex flex-col bg-stone-900 border-2 border-stone-700 rounded p-8">
                                            <div className="flex flex-col items-center text-center mb-8">
                                                <div className="text-7xl p-6 rounded border bg-stone-900 border-stone-700 mb-6 relative">
                                                    {townHall.emoji}
                                                </div>
                                                <h3 className="text-xl font-bold text-stone-100 mb-2">{townHall.name}</h3>
                                                <p className="text-stone-400 text-sm leading-relaxed max-w-sm">{townHall.description}</p>
                                            </div>
                                            <button
                                                onClick={() => upgradeBuilding(townHall.id)}
                                                disabled={!canAfford}
                                                className={`w-full py-3 rounded font-bold text-sm flex items-center justify-center gap-4 transition-colors
                                                    ${canAfford
                                                        ? 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                                                        : 'bg-stone-900 text-stone-500 cursor-not-allowed border border-stone-700'
                                                    }`}
                                            >
                                                <Hammer size={16} />
                                                Construir ({formatNumber(costOf(townHall))})
                                            </button>
                                        </div>
                                    </div>
                                );
                            }

                            // If Town Hall is constructed, show the town grid map
                            const unplacedBuildings = buildings.filter(b => b.level > 0 && !b.placed);
                            const clickedBuilding = clickedBuildingId ? buildings.find(b => b.id === clickedBuildingId) : null;
                            const isSelected = selectedBuildingId !== null;
                            const townMetrics = calculateTownMetrics(buildings, heroes);

                            const handleAutoOrganize = () => {
                                if (setBuildings) {
                                    const organized = autoOrganizeTown(buildings, 8);
                                    setBuildings(organized);
                                }
                            };

                            return (
                                <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0 items-stretch">
                                    {/* Left Area: Grid Map Viewport (Dedicated width, perfectly fits 400x400 map) */}
                                    <div className="w-full lg:w-[450px] flex-shrink-0 bg-stone-950 p-4 rounded border border-stone-700 flex flex-col items-center justify-between relative select-none">
                                        <div className="w-full flex justify-between items-center mb-3 px-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-stone-200 font-bold text-xs tabular-nums flex items-center gap-1">
                                                    Metrópole Viva
                                                </span>
                                                <span className="text-[10px] bg-stone-900 text-stone-200 border border-stone-700 px-2 py-0.5 rounded tabular-nums font-bold">
                                                    Pop: {formatNumber(townMetrics.population)}
                                                </span>
                                            </div>
                                            {setBuildings && (
                                                <button
                                                    onClick={handleAutoOrganize}
                                                    className="bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[11px] px-3 py-1.5 rounded flex items-center gap-1.5 transition-colors"
                                                    title="Organiza automaticamente os prédios da cidade em distritos com melhores sinergias"
                                                >
                                                    Auto-Organizar
                                                </button>
                                            )}
                                        </div>

                                        {isSelected && (
                                            <div className="absolute top-14 text-center text-xs text-emerald-400 font-bold z-30 bg-stone-950 px-4 py-1.5 rounded border border-stone-700">
                                                Colocando: {buildings.find(b => b.id === selectedBuildingId)?.name}. Clique em um lote do grid!
                                            </div>
                                        )}

                                        <div className="flex-1 flex items-center justify-center my-1">
                                            <IsometricTownGrid
                                                buildings={buildings}
                                                gold={gold}
                                                selectedBuildingId={selectedBuildingId}
                                                placeBuilding={placeBuilding}
                                                onTileClick={(x, y) => {
                                                    setViewMode('construction');
                                                }}
                                                onBuildingClick={(buildingId) => {
                                                    setClickedBuildingId(buildingId);
                                                }}
                                                heroes={heroes}
                                                population={townMetrics.population}
                                                onFountainClick={() => {
                                                    if (setBuildings) {
                                                        // Interactive fountain effect
                                                    }
                                                }}
                                            />
                                        </div>

                                        <div className="w-full flex justify-between items-center text-[10px] text-stone-400 tabular-nums pt-2 border-t border-stone-700 px-1">
                                            <span className="flex items-center gap-1 text-stone-200">
                                                Pavimentação: <strong className="text-stone-100">{{ dirt: 'terra batida', cobblestone: 'pedra rústica', stone_paved: 'pedra lavrada', imperial_marble: 'mármore imperial' }[townMetrics.roadTier]}</strong>
                                            </span>
                                            <span className="flex items-center gap-1 text-stone-400">
                                                Chafariz Central Ativo
                                            </span>
                                        </div>
                                    </div>

                                    {/* Right Area: Control Panel Sidebar & SimCity Dashboard */}
                                    <div className="flex-1 min-w-0 bg-stone-900 border border-stone-700 p-5 rounded flex flex-col justify-between overflow-y-auto max-h-[60vh] lg:max-h-none custom-scrollbar">
                                        {clickedBuilding ? (
                                            /* Details of a clicked building */
                                            <div className="flex flex-col h-full justify-between gap-4">
                                                <div className="space-y-4">
                                                    <div className="flex items-start gap-4">
                                                        <div className="text-5xl p-3 bg-stone-950 rounded border border-stone-700">{clickedBuilding.emoji}</div>
                                                        <div className="text-left">
                                                            <h4 className="text-lg font-bold text-stone-100">{clickedBuilding.name}</h4>
                                                            <span className="inline-block bg-stone-900 text-stone-200 text-[10px] px-2.5 py-0.5 rounded font-bold border border-stone-700">
                                                                NÍVEL {clickedBuilding.level}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <p className="text-xs text-stone-400 text-left leading-relaxed">{clickedBuilding.description}</p>

                                                    <div className="bg-stone-950 p-3 rounded border border-stone-700 space-y-2 text-left text-xs">
                                                        <div className="flex justify-between">
                                                            <span className="text-stone-400">Efeito Atual:</span>
                                                            <span className="text-emerald-400 font-bold">{(clickedBuilding.effectValue * clickedBuilding.level).toLocaleString()} ({clickedBuilding.bonus})</span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-stone-400">Localização:</span>
                                                            <span className="text-stone-300 tabular-nums">X: {clickedBuilding.x}, Y: {clickedBuilding.y}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col gap-2 mt-4">
                                                    {/* Access direct building feature if map link is available */}
                                                    {(() => {
                                                        const btnAction = getBuildingFeatureAction(clickedBuilding.id);
                                                        if (btnAction) {
                                                            return (
                                                                <button
                                                                    onClick={btnAction}
                                                                    className="w-full py-3 rounded font-bold text-xs flex items-center justify-center bg-amber-600 hover:bg-amber-500 text-stone-950 transition-colors"
                                                                >
                                                                    Acessar {clickedBuilding.name}
                                                                </button>
                                                            );
                                                        }
                                                        return null;
                                                    })()}

                                                    {/* Quick Upgrade Building */}
                                                    {(() => {
                                                        const isMax = clickedBuilding.level >= clickedBuilding.maxLevel;
                                                        const canAfford = gold >= costOf(clickedBuilding);
                                                        return (
                                                            <button
                                                                onClick={() => { upgradeBuilding(clickedBuilding.id); }}
                                                                disabled={isMax || !canAfford}
                                                                className={`w-full py-3 rounded font-bold text-xs flex items-center justify-center transition-colors
                                                                    ${isMax 
                                                                        ? 'bg-stone-800 text-stone-500 cursor-not-allowed border border-stone-700'
                                                                        : canAfford
                                                                            ? 'bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700'
                                                                            : 'bg-stone-950 text-stone-500 cursor-not-allowed border border-stone-700'
                                                                    }`}
                                                            >
                                                                {isMax ? 'Nível Máximo' : `Melhorar (${formatNumber(costOf(clickedBuilding))} Ouro)`}
                                                            </button>
                                                        );
                                                    })()}

                                                    {/* Reposition Building */}
                                                    <button
                                                        onClick={() => removeBuilding(clickedBuilding.id)}
                                                        className="w-full py-3 rounded font-bold text-xs flex items-center justify-center bg-stone-950 border border-stone-700 text-stone-400 hover:text-stone-200 transition-colors"
                                                    >
                                                        Mover Prédio
                                                    </button>

                                                    <button
                                                        onClick={() => setClickedBuildingId(null)}
                                                        className="w-full py-2.5 rounded font-bold text-xs flex items-center justify-center text-stone-400 hover:text-stone-400 transition-colors"
                                                    >
                                                        Voltar
                                                    </button>
                                                </div>
                                            </div>
                                        ) : selectedBuildingId ? (
                                            /* Active placement mode instructions */
                                            <div className="flex flex-col h-full justify-between text-left">
                                                <div className="space-y-4">
                                                    <h4 className="text-sm font-bold text-emerald-400">Modo Posicionamento</h4>
                                                    <p className="text-xs text-stone-400 leading-relaxed">
                                                        Você selecionou **{buildings.find(b => b.id === selectedBuildingId)?.name}** para colocar no mapa.
                                                    </p>
                                                    <div className="bg-stone-900 p-4 rounded border border-stone-700 text-xs text-emerald-400 leading-relaxed">
                                                        Clique em qualquer slot vazio do grid à esquerda para fixar a construção nessa coordenada.
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => setSelectedBuildingId(null)}
                                                    className="w-full py-3 rounded font-bold text-xs flex items-center justify-center bg-red-950 border border-red-800 text-red-400 hover:bg-red-950 transition-colors mt-6"
                                                >
                                                    Cancelar
                                                </button>
                                            </div>
                                        ) : (
                                            /* Sidebar showing SimCity town dashboard & unplaced buildings */
                                            <div className="flex flex-col h-full justify-between text-left gap-4">
                                                {/* SimCity Town Metrics Card */}
                                                <div className="bg-stone-950 p-4 rounded border border-stone-700 space-y-3">
                                                    <div className="flex justify-between items-center border-b border-stone-700 pb-2">
                                                        <span className="tabular-nums font-bold text-stone-200 text-[11px] flex items-center gap-1.5">
                                                            Gestão da Vila
                                                        </span>
                                                        <span className="text-[10px] bg-stone-900 text-emerald-400 font-bold px-2.5 py-0.5 rounded border border-stone-700">
                                                            {townMetrics.prosperity}% Prosperidade
                                                        </span>
                                                    </div>

                                                    {/* Prosperity Progress Bar */}
                                                    <div className="w-full bg-stone-900 rounded h-2 overflow-hidden border border-stone-700">
                                                        <div 
                                                            className="bg-amber-600 h-full rounded transition-all duration-500"
                                                            style={{ width: `${townMetrics.prosperity}%` }}
                                                        />
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                                                        <div className="p-2">
                                                            <div className="text-[10px] text-stone-400">População</div>
                                                            <div className="text-stone-100 font-bold">{formatNumber(townMetrics.population)} hab.</div>
                                                        </div>
                                                        <div className="p-2">
                                                            <div className="text-[10px] text-stone-400">Impostos</div>
                                                            <div className="text-yellow-400 font-bold">+{formatNumber(townMetrics.taxRatePerHour)}/h</div>
                                                        </div>
                                                    </div>

                                                    {/* Active Zoning Synergies */}
                                                    <div className="pt-1">
                                                        <div className="text-[10px] font-bold text-stone-400 mb-1.5 flex justify-between">
                                                            <span>Sinergias de Bairro</span>
                                                            <span className="text-emerald-400 tabular-nums font-bold">{townMetrics.activeSynergiesCount} / {townMetrics.synergies.length}</span>
                                                        </div>
                                                        <div className="space-y-1 max-h-24 overflow-y-auto custom-scrollbar pr-1">
                                                            {townMetrics.synergies.map(syn => (
                                                                <div 
                                                                    key={syn.id}
                                                                    className={`p-1.5 rounded text-[10px] flex items-center justify-between border ${
                                                                        syn.active 
                                                                            ? 'bg-stone-900 border-stone-700 text-emerald-400' 
                                                                            : 'bg-stone-950 border-stone-700 text-stone-400'
                                                                    }`}
                                                                    title={syn.description}
                                                                >
                                                                    <span className="truncate">{syn.name}</span>
                                                                    <span className="font-bold tabular-nums ml-1">
                                                                        {syn.active ? `+${Math.round(syn.bonusValue * 100)}%` : 'Inativo'}
                                                                    </span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Unplaced Buildings Section */}
                                                <div className="flex-1 flex flex-col min-h-0">
                                                    <h4 className="text-xs font-bold text-stone-400 border-b border-stone-700 pb-1.5 mb-2 flex justify-between items-center">
                                                        <span>Prédios por Posicionar</span>
                                                        <span className="text-[10px] text-stone-300 tabular-nums">({unplacedBuildings.length})</span>
                                                    </h4>
                                                    {unplacedBuildings.length === 0 ? (
                                                        <div className="text-xs text-stone-400 py-4 text-center bg-stone-950 rounded border border-stone-700">
                                                            Todos os prédios foram posicionados!
                                                        </div>
                                                    ) : (
                                                        <div className="flex-1 overflow-y-auto pr-1 space-y-2 custom-scrollbar max-h-36">
                                                            {unplacedBuildings.map(b => (
                                                                <div key={b.id} className="bg-stone-950 border border-stone-700 p-2 rounded flex items-center justify-between gap-2 group hover:border-stone-500 transition-colors">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="text-xl">{b.emoji}</span>
                                                                        <div>
                                                                            <div className="font-bold text-xs text-stone-200 group-hover:text-stone-200 transition-colors">{b.name}</div>
                                                                            <span className="text-[10px] text-stone-400 font-semibold">Lvl {b.level}</span>
                                                                        </div>
                                                                    </div>
                                                                    <button
                                                                        onClick={() => setSelectedBuildingId(b.id)}
                                                                        className="bg-amber-600 hover:bg-stone-700 text-stone-950 font-bold px-2 py-1 rounded text-[10px] transition-colors"
                                                                    >
                                                                        Colocar
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                )}

                {viewMode === 'construction' && (
                    <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
                            {visibleBuildings.filter(b => b.id !== 'town_hall').map(building => {
                                const isMax = building.level >= building.maxLevel;
                                const canAfford = gold >= costOf(building);
                                const isSpecial = building.id === 'guild_hall';

                                const featureDef = FEATURES_LIST.find(f => f.id === building.id);
                                const isBuildingUnlocked = !featureDef || featureDef.checkUnlocked({
                                    bossLevel,
                                    highestFloor: tower?.maxFloor || 1,
                                    voidAscensions,
                                    buildings,
                                    backroomsUnlockedTechs,
                                    outerSpaceUnlocked: false
                                });

                                return (
                                    <div
                                        key={building.id}
                                        className={`relative group flex flex-col bg-stone-900 border rounded p-6 transition-all duration-300 
                                        ${!isBuildingUnlocked
                                            ? 'border-red-800 bg-red-950 opacity-55'
                                            : isSpecial && building.level === 0
                                                ? 'border-stone-700 bg-stone-900'
                                                : 'border-stone-700 hover:border-stone-500'
                                        }`}
                                    >
                                        {/* Building Header */}
                                        <div className="flex gap-5 items-start mb-6">
                                            <div className={`text-5xl p-4 rounded border ${isSpecial && building.level === 0 ? 'bg-stone-900 border-stone-700' : 'bg-stone-800 border-stone-700'}`}>
                                                {building.emoji}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-center mb-1">
                                                    <h3 className="text-2xl font-bold text-stone-100 group-hover:text-stone-200 transition-colors">{building.name}</h3>
                                                    <span className="text-[10px] bg-stone-950 px-2 py-1 rounded border border-stone-700 text-stone-400 tabular-nums">
                                                        LVL {building.level} / {building.maxLevel}
                                                    </span>
                                                </div>
                                                <p className="text-stone-400 text-sm leading-relaxed">{building.description}</p>
                                            </div>
                                        </div>

                                        {/* Stats Panel */}
                                        <div className="mt-auto">
                                            <div className="bg-stone-950 rounded p-4 mb-5 border border-stone-700 space-y-2">
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-stone-400">Efeito atual</span>
                                                    <span className="text-emerald-400 font-bold bg-stone-900 px-2 py-0.5 rounded">
                                                        {building.level > 0 ? (building.effectValue * building.level).toLocaleString() : '---'}
                                                    </span>
                                                </div>
                                                <div className="w-full bg-stone-800 h-1.5 rounded overflow-hidden">
                                                    <div
                                                        className="bg-amber-600 h-full transition-all duration-1000"
                                                        style={{ width: `${(building.level / building.maxLevel) * 100}%` }}
                                                    />
                                                </div>
                                                <div className="text-[10px] text-stone-400 mt-1 flex justify-between">
                                                    <span>{building.bonus}</span>
                                                    {!isBuildingUnlocked && featureDef && (
                                                        <span className="text-red-400 flex items-center gap-1 font-bold">
                                                            <Lock size={10} /> Requer: {featureDef.unlockRequirementText}
                                                        </span>
                                                    )}
                                                    {isSpecial && building.level === 0 && isBuildingUnlocked && <span className="text-stone-200 flex items-center gap-1 font-bold"><Lock size={10} /> Desbloqueio Crítico</span>}
                                                </div>
                                            </div>

                                            {/* Action Button */}
                                            {building.id === 'industry' && building.level > 0 && openIndustry && (
                                                <button onClick={openIndustry} className="w-full mb-3 py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300 bg-amber-600 hover:bg-amber-500 text-stone-950">
                                                    Acessar Indústria
                                                </button>
                                            )}
                                            {building.id === 'forge_workshop' && building.level > 0 && openForge && (
                                                <button onClick={openForge} className="w-full mb-3 py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300 bg-amber-600 hover:bg-amber-500 text-stone-950">
                                                    <Hammer size={18} /> Acessar Forja
                                                </button>
                                            )}
                                            {building.id === 'market_hall' && building.level > 0 && openMarket && (
                                                <button onClick={openMarket} className="w-full mb-3 py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300 bg-amber-600 hover:bg-amber-500 text-stone-950">
                                                    Acessar Mercado
                                                </button>
                                            )}
                                            {building.id === 'fishing_dock' && building.level > 0 && openFishing && (
                                                <button onClick={openFishing} className="w-full mb-3 py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300 bg-amber-600 hover:bg-amber-500 text-stone-950">
                                                    Acessar Pesca
                                                </button>
                                            )}
                                            {building.id === 'alchemy_lab' && building.level > 0 && openAlchemy && (
                                                <button onClick={openAlchemy} className="w-full mb-3 py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300 bg-amber-600 hover:bg-amber-500 text-stone-950">
                                                    Acessar Alquimia
                                                </button>
                                            )}
                                            {building.id === 'expedition_post' && building.level > 0 && openExpeditions && (
                                                <button onClick={openExpeditions} className="w-full mb-3 py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300 bg-amber-600 hover:bg-amber-500 text-stone-950">
                                                    Acessar Expedições
                                                </button>
                                            )}
                                            {building.id === 'mystic_garden' && building.level > 0 && openGarden && (
                                                <button onClick={openGarden} className="w-full mb-3 py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300 bg-amber-600 hover:bg-amber-500 text-stone-950">
                                                    Acessar Jardim
                                                </button>
                                            )}
                                            {building.id === 'rune_sanctuary' && building.level > 0 && openRunes && (
                                                <button onClick={openRunes} className="w-full mb-3 py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300 bg-amber-600 hover:bg-amber-500 text-stone-950">
                                                    Acessar Santuário
                                                </button>
                                            )}
                                            {building.id === 'altar_deities' && building.level > 0 && (
                                                <button onClick={() => setViewMode('deities')} className="w-full mb-3 py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300 bg-amber-600 hover:bg-amber-500 text-stone-950">
                                                    Acessar Altar dos Deuses
                                                </button>
                                            )}
                                            {building.id === 'curse_sanctuary' && building.level > 0 && (
                                                <button onClick={() => setViewMode('sanctuary')} className="w-full mb-3 py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300 bg-amber-600 hover:bg-amber-500 text-stone-950">
                                                    Acessar Santuário
                                                </button>
                                            )}
                                            {building.id === 'pantheon' && building.level > 0 && (
                                                <button onClick={() => setViewMode('pantheon')} className="w-full mb-3 py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300 bg-amber-600 hover:bg-amber-500 text-stone-950">
                                                    Acessar Panteão
                                                </button>
                                            )}
                                            {building.id === 'backrooms_manager' && building.level > 0 && openBackrooms && (
                                                <button onClick={openBackrooms} className="w-full mb-3 py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300 bg-amber-600 hover:bg-amber-500 text-stone-950">
                                                    Acessar Limiar
                                                </button>
                                            )}
                                            <button
                                                onClick={() => isBuildingUnlocked && upgradeBuilding(building.id)}
                                                disabled={isMax || !canAfford || !isBuildingUnlocked}
                                                className={`w-full py-4 rounded font-bold text-sm flex items-center justify-center gap-3 transition-colors duration-300
                                                ${isMax
                                                        ? 'bg-stone-800 text-stone-400 cursor-default border border-stone-700'
                                                        : !isBuildingUnlocked
                                                            ? 'bg-red-950 text-red-400 border border-red-800 cursor-not-allowed'
                                                            : canAfford
                                                                ? 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                                                                : 'bg-stone-900 text-stone-500 cursor-not-allowed border border-stone-700'
                                                    }`}
                                            >
                                                {isMax ? (
                                                    <>MÁXIMO ALCANÇADO</>
                                                ) : !isBuildingUnlocked ? (
                                                    <span className="flex items-center gap-1">
                                                        <Lock size={12} /> BLOQUEADO
                                                    </span>
                                                ) : (
                                                    <>
                                                        <Hammer size={18} />
                                                        {building.level === 0 ? 'CONSTRUIR' : 'MELHORAR'} ({formatNumber(costOf(building))})
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {viewMode === 'sanctuary' && (
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
                        {officePanels?.sanctuary}
                        <h3 className="text-sm font-bold text-stone-100 mb-2">Heróis abalados</h3>
                        {heroes.some(h => h.unlocked && ((h.insanity || 0) > 0 || h.curses?.length)) ? (
                            <ul className="space-y-2">
                                {heroes.filter(h => h.unlocked && ((h.insanity || 0) > 0 || h.curses?.length)).map(h => (
                                    <li key={h.id} className="flex items-center justify-between gap-3 p-2 rounded border border-stone-700 bg-stone-950 text-xs">
                                        <span className="font-bold text-stone-100"><span aria-hidden className="inline-block align-middle"><UiIcon glyph={h.emoji} size={14} /></span> {h.name}</span>
                                        <span className="text-stone-300 tabular-nums">
                                            {[
                                                (h.insanity || 0) > 0 && `Insanidade ${Math.ceil(h.insanity)}%`,
                                                h.curses?.length && `Maldição: ${h.curses.map(c => CURSE_NAMES[c] ?? c).join(', ')}`
                                            ].filter(Boolean).join(' | ')}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-xs text-stone-400">Nenhum herói com insanidade ou maldição.</p>
                        )}
                    </div>
                )}

                {viewMode === 'pantheon' && (
                    <div className="flex-1 min-h-0 flex flex-col overflow-y-auto custom-scrollbar relative">
                        {officePanels?.pantheon}
                        {/* Summary of Active Bonuses */}
                        <div className="bg-stone-950 border border-stone-700 rounded p-4 mb-6 flex justify-around items-center gap-4 text-center">
                            <div>
                                <span className="block text-[10px] text-stone-400 font-bold">Ataque Global</span>
                                <span className="tabular-nums text-lg font-bold text-red-400">+{activeBonuses.attack}%</span>
                            </div>
                            <div className="h-8 w-px bg-stone-800" />
                            <div>
                                <span className="block text-[10px] text-stone-400 font-bold">Defesa Global</span>
                                <span className="tabular-nums text-lg font-bold text-yellow-400">+{activeBonuses.defense}%</span>
                            </div>
                            <div className="h-8 w-px bg-stone-800" />
                            <div>
                                <span className="block text-[10px] text-stone-400 font-bold">Velocidade Global</span>
                                <span className="tabular-nums text-lg font-bold text-stone-200">+{activeBonuses.speed}%</span>
                            </div>
                            <div className="h-8 w-px bg-stone-800" />
                            <div>
                                <span className="block text-[10px] text-stone-400 font-bold">Vampirismo Global</span>
                                <span className="tabular-nums text-lg font-bold text-stone-200">+{activeBonuses.lifesteal}%</span>
                            </div>
                            <div className="h-8 w-px bg-stone-800" />
                            <div>
                                <span className="block text-[10px] text-stone-400 font-bold">HP Máximo Global</span>
                                <span className="tabular-nums text-lg font-bold text-emerald-400">+{activeBonuses.maxHp}%</span>
                            </div>
                            <div className="h-8 w-px bg-stone-800" />
                            <div>
                                <span className="block text-[10px] text-stone-400 font-bold">Ouro Ganho</span>
                                <span className="tabular-nums text-lg font-bold text-yellow-400">+{activeBonuses.gold}%</span>
                            </div>
                        </div>

                        {/* Monument Slots Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-shrink-0 items-center justify-center py-4">
                            {[0, 1, 2].map(slotIndex => {
                                const heroId = monuments[slotIndex];
                                const hero = heroId ? heroes.find(h => h.id === heroId) : null;
                                const bonus = hero ? getMonumentBonusDescription(hero.class) : null;

                                return (
                                    <div
                                        key={slotIndex}
                                        className={`relative group flex flex-col items-center justify-center p-6 border rounded transition-all duration-300 min-h-[280px] h-full
                                            ${hero 
                                                ? 'border-stone-700 bg-stone-900 hover:border-amber-600' 
                                                : 'border-2 border-dashed border-stone-700 bg-stone-950 text-stone-400 hover:border-stone-700'
                                            }`}
                                    >
                                        <div className="absolute top-4 left-4 text-xs tabular-nums font-bold text-stone-400">
                                            MONUMENTO {slotIndex + 1}
                                        </div>

                                        {hero ? (
                                            <div className="flex flex-col items-center text-center w-full h-full justify-between pt-6">
                                                <div className="my-auto space-y-4">
                                                    {/* Glowing Avatar */}
                                                    <div className="relative inline-block">
                                                        <div className="text-6xl p-5 rounded bg-stone-900 border border-stone-700 select-none">
                                                            <UiIcon glyph={hero.emoji} size={60} />
                                                        </div>
                                                        
                                                    </div>

                                                    <div>
                                                        <h4 className="text-xl font-bold text-stone-100">{hero.name}</h4>
                                                        <p className="text-xs text-stone-400 font-semibold">{heroClassLabel(hero.class)} Desperto</p>
                                                    </div>

                                                    <div className="inline-flex items-center gap-2 bg-stone-950 px-4 py-2 rounded border border-stone-700">
                                                        <span className="text-xs text-stone-400 font-semibold">Bônus:</span>
                                                        <span className={`text-sm font-bold ${bonus?.color}`}>{bonus?.val} {bonus?.type}</span>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={() => enshrineHero(slotIndex, null)}
                                                    className="w-full mt-6 py-2.5 rounded font-bold text-xs flex items-center justify-center gap-2 bg-stone-800 hover:bg-red-950 hover:text-red-400 hover:border-red-800 text-stone-400 border border-stone-700 transition-colors duration-300"
                                                >
                                                    <Trash2 size={14} /> Remover Estátua
                                                </button>
                                            </div>
                                        ) : (
                                            <div
                                                onClick={() => setActiveSlotToSelect(slotIndex)}
                                                className="flex flex-col items-center justify-center cursor-pointer w-full h-full text-center hover:text-stone-300 transition-colors"
                                            >
                                                <div className="text-5xl mb-4 text-stone-400 group-hover:text-stone-300 transition-colors duration-300 select-none">
                                                    <Landmark size={32} aria-hidden />
                                                </div>
                                                <span className="text-sm font-bold block">Altar Vazio</span>
                                                <span className="text-[10px] text-stone-400 mt-1 max-w-[150px] mx-auto block">Clique para consagrar um Herói Desperto</span>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Hero Selection Overlay Drawer */}
                        {activeSlotToSelect !== null && (
                            <div className="absolute inset-0 bg-stone-950 z-40 rounded flex flex-col p-8 border border-stone-700">
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h3 className="text-2xl font-bold text-stone-300">Consagrar herói (slot {activeSlotToSelect + 1})</h3>
                                        <p className="text-stone-400 text-xs mt-1">Selecione um herói Awakened para erguer sua estátua e ativar o bônus passivo global.</p>
                                    </div>
                                    <button
                                        onClick={() => setActiveSlotToSelect(null)}
                                        className="text-stone-400 hover:text-stone-100 transition-colors font-bold text-sm bg-stone-900 px-4 py-2 rounded border border-stone-700"
                                    >
                                        Cancelar
                                    </button>
                                </div>

                                {/* List of Available Heroes */}
                                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                                    {(() => {
                                        const availableHeroes = heroes.filter(h => h.isAwakened && !monuments.includes(h.id));
                                        if (availableHeroes.length === 0) {
                                            return (
                                                <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-stone-700 rounded bg-stone-950">
                                                    <h4 className="text-stone-400 font-bold mb-2">Nenhum Herói Desperto Disponível</h4>
                                                    <p className="text-stone-400 text-xs max-w-md">
                                                        Apenas heróis com status de **Despertado** (Awakened) que não estejam em outros slots podem ser consagrados. Desperte heróis que atingiram o Nível 100 no menu de detalhes do herói.
                                                    </p>
                                                </div>
                                            );
                                        }

                                        return (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
                                                {availableHeroes.map(availableHero => {
                                                    const bonus = getMonumentBonusDescription(availableHero.class);
                                                    return (
                                                        <div
                                                            key={availableHero.id}
                                                            className="bg-stone-900 border border-stone-700 p-4 rounded flex items-center justify-between gap-4 hover:border-stone-500 transition-colors group"
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <div className="text-3xl bg-stone-950 p-2 rounded border border-stone-700 select-none">
                                                                    {availableHero.emoji}
                                                                </div>
                                                                <div>
                                                                    <div className="font-bold text-stone-100 group-hover:text-stone-200 transition-colors">
                                                                        {availableHero.name}
                                                                    </div>
                                                                    <div className="text-[10px] text-stone-400 font-semibold">
                                                                        {heroClassLabel(availableHero.class)} (Nv. {availableHero.level})
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-4">
                                                                <div className="text-right">
                                                                    <span className="text-[10px] text-stone-400 block font-semibold">Bônus</span>
                                                                    <span className={`text-xs font-bold ${bonus.color}`}>{bonus.val} {bonus.type}</span>
                                                                </div>
                                                                <button
                                                                    onClick={() => {
                                                                        enshrineHero(activeSlotToSelect, availableHero.id);
                                                                        setActiveSlotToSelect(null);
                                                                    }}
                                                                    className="bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold px-4 py-2 rounded text-xs transition-colors duration-300"
                                                                >
                                                                    Consagrar
                                                                </button>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {viewMode === 'deities' && (
                    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto custom-scrollbar">
                        {officePanels?.altar}
                        {/* ── Selection Mode (No Patron Chosen) ─────────────────── */}
                        {!patronDeity ? (
                            <div className="flex-shrink-0 flex flex-col justify-center pr-2">
                                <div className="text-center mb-6">
                                    <div className="inline-flex items-center gap-2 bg-stone-900 border border-stone-700 px-3 py-1 rounded text-[11px] tabular-nums font-bold text-stone-200 mb-2">
                                        Santuário Celestial
                                    </div>
                                    <h3 className="text-xl font-bold text-stone-100">
                                        ESCOLHA SEU DEUS PADROEIRO
                                    </h3>
                                    <p className="text-stone-400 text-xs max-w-xl mx-auto mt-1 leading-relaxed">
                                        Preste juramento solene a uma das entidades eternas. Cada divindade concede uma bênção passiva permanente, habilidades de combate devastadoras e rituais climáticos.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto w-full pb-2">
                                    {/* Aurelius */}
                                    <div className="relative bg-stone-900 border-2 border-stone-700 rounded p-5 flex flex-col justify-between hover:border-amber-600 transition-colors duration-300 group overflow-hidden">
                                        <div>
                                            <div className="relative flex justify-center mb-3">
                                                <div className="w-16 h-16 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-4xl transition-colors duration-300">
                                                    <Sun size={32} aria-hidden />
                                                </div>
                                                <span className="absolute -bottom-2 bg-stone-900 text-stone-200 text-[10px] tabular-nums font-bold px-2 py-0.5 rounded border border-stone-700">
                                                    SOL & FOGO
                                                </span>
                                            </div>
                                            <h4 className="text-xl font-bold text-stone-200 text-center mt-2">Aurelius</h4>
                                            <p className="text-stone-400 text-center text-[10px] font-bold mb-3">Pai do Sol Cósmico</p>

                                            <div className="space-y-2.5 text-xs text-stone-300">
                                                <div className="bg-stone-950 p-3 rounded border border-stone-700 text-left">
                                                    <span className="font-bold text-stone-200 text-[10px] tabular-nums block mb-0.5 flex items-center gap-1">
                                                        Bênção Passiva
                                                    </span>
                                                    <span className="text-stone-200 leading-tight block">
                                                        <strong className="text-stone-200">+15% Dano Global</strong> (+5%/Lvl) e <strong className="text-stone-200">+20% Eficácia GvG</strong>
                                                    </span>
                                                </div>
                                                <div className="bg-stone-950 p-3 rounded border border-stone-700 text-left">
                                                    <span className="font-bold text-stone-200 text-[10px] tabular-nums block mb-0.5 flex items-center gap-1">
                                                        Magia de Combate (100%)
                                                    </span>
                                                    <span className="text-stone-400 text-[11px] leading-tight block">
                                                        <strong className="text-stone-200">Meteoro Solar:</strong> Invoca chuva de fogo massiva baseada no ataque do grupo.
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => pledgeDeity('aurelius')}
                                            className="w-full mt-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded text-xs transition-colors duration-300"
                                        >
                                            Consagrar a Aurelius
                                        </button>
                                    </div>

                                    {/* Tenebris */}
                                    <div className="relative bg-stone-900 border-2 border-stone-700 rounded p-5 flex flex-col justify-between hover:border-stone-500 transition-colors duration-300 group overflow-hidden">
                                        <div>
                                            <div className="relative flex justify-center mb-3">
                                                <div className="w-16 h-16 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-4xl transition-colors duration-300">
                                                    <Orbit size={32} aria-hidden />
                                                </div>
                                                <span className="absolute -bottom-2 bg-stone-900 text-stone-200 text-[10px] tabular-nums font-bold px-2 py-0.5 rounded border border-stone-700">
                                                    VAZIO & ENTROPIA
                                                </span>
                                            </div>
                                            <h4 className="text-xl font-bold text-stone-200 text-center mt-2">Tenebris</h4>
                                            <p className="text-stone-400 text-center text-[10px] font-bold mb-3">Tecelão do Vazio</p>

                                            <div className="space-y-2.5 text-xs text-stone-300">
                                                <div className="bg-stone-950 p-3 rounded border border-stone-700 text-left">
                                                    <span className="font-bold text-stone-200 text-[10px] tabular-nums block mb-0.5 flex items-center gap-1">
                                                        Bênção Passiva
                                                    </span>
                                                    <span className="text-stone-200 leading-tight block">
                                                        <strong className="text-stone-200">+15% Roubo de Vida Global</strong> (+5%/Lvl) e sustentação cósmica
                                                    </span>
                                                </div>
                                                <div className="bg-stone-950 p-3 rounded border border-stone-700 text-left">
                                                    <span className="font-bold text-stone-200 text-[10px] tabular-nums block mb-0.5 flex items-center gap-1">
                                                        Magia de Combate (100%)
                                                    </span>
                                                    <span className="text-stone-400 text-[11px] leading-tight block">
                                                        <strong className="text-stone-200">Barreira Entrópica:</strong> Concede escudo e cura a equipe em 30% do HP Máx por nível.
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => pledgeDeity('tenebris')}
                                            className="w-full mt-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded text-xs transition-colors duration-300"
                                        >
                                            Consagrar a Tenebris
                                        </button>
                                    </div>

                                    {/* Gaya */}
                                    <div className="relative bg-stone-900 border-2 border-stone-700 rounded p-5 flex flex-col justify-between hover:border-emerald-400 transition-colors duration-300 group overflow-hidden">
                                        <div>
                                            <div className="relative flex justify-center mb-3">
                                                <div className="w-16 h-16 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-4xl transition-colors duration-300">
                                                    <Leaf size={32} aria-hidden />
                                                </div>
                                                <span className="absolute -bottom-2 bg-stone-900 text-emerald-400 text-[10px] tabular-nums font-bold px-2 py-0.5 rounded border border-stone-700">
                                                    TERRA & VIDA
                                                </span>
                                            </div>
                                            <h4 className="text-xl font-bold text-emerald-400 text-center mt-2">Gaya</h4>
                                            <p className="text-stone-400 text-center text-[10px] font-bold mb-3">Matriarca da Terra</p>

                                            <div className="space-y-2.5 text-xs text-stone-300">
                                                <div className="bg-stone-950 p-3 rounded border border-stone-700 text-left">
                                                    <span className="font-bold text-emerald-400 text-[10px] tabular-nums block mb-0.5 flex items-center gap-1">
                                                        Bênção Passiva
                                                    </span>
                                                    <span className="text-stone-200 leading-tight block">
                                                        <strong className="text-emerald-400">+15% HP, Ouro & Jardim</strong> (+5%/Lvl) para abundância contínua
                                                    </span>
                                                </div>
                                                <div className="bg-stone-950 p-3 rounded border border-stone-700 text-left">
                                                    <span className="font-bold text-emerald-400 text-[10px] tabular-nums block mb-0.5 flex items-center gap-1">
                                                        Magia de Combate (100%)
                                                    </span>
                                                    <span className="text-stone-400 text-[11px] leading-tight block">
                                                        <strong className="text-stone-200">Rejuvenescimento Telúrico:</strong> Cura e restaura 100% de HP e MP de toda a equipe.
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => pledgeDeity('gaya')}
                                            className="w-full mt-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded text-xs transition-colors duration-300"
                                        >
                                            Consagrar a Gaya
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* ── Active Patron Screen ─────────────────────────────── */
                            <div className="flex-shrink-0 flex flex-col gap-4 max-w-5xl mx-auto w-full pr-1.5">
                                {/* Top Grand Header Banner */}
                                {(() => {
                                    const isAurelius = patronDeity === 'aurelius';
                                    const isTenebris = patronDeity === 'tenebris';
                                    const deityName = isAurelius ? 'Aurelius' : isTenebris ? 'Tenebris' : 'Gaya';
                                    const deityTitle = isAurelius ? 'Pai do Sol Cósmico' : isTenebris ? 'Tecelão do Vazio Infinito' : 'Matriarca da Terra & Abundância';
                                    const DeityIcon = isAurelius ? Sun : isTenebris ? Orbit : Leaf;
                                    const favorPercent = Math.min(100, (deityFavor / (deityLevel * 1000)) * 100);

                                    return (
                                        <div className={`bg-stone-900 border-stone-700 border-2 rounded p-4 flex flex-col md:flex-row items-center justify-between gap-4 relative overflow-hidden`}>
                                            <div className="flex items-center gap-4 z-10">
                                                <div className="w-20 h-20 rounded bg-stone-950 border border-stone-700 flex items-center justify-center text-5xl">
                                                    <DeityIcon size={32} aria-hidden />
                                                </div>
                                                <div className="text-left">
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="text-2xl font-bold text-stone-100">{deityName}</h3>
                                                        <span className="bg-stone-900 text-stone-200 border border-stone-700 text-[10px] px-2.5 py-0.5 rounded tabular-nums font-bold">
                                                            Nível {deityLevel}
                                                        </span>
                                                    </div>
                                                    <p className="text-stone-400 text-xs tabular-nums font-bold mt-0.5">{deityTitle}</p>
                                                    <div className="flex items-center gap-2 mt-2">
                                                        <span className="text-[10px] text-stone-400 tabular-nums">Bônus por Nível:</span>
                                                        <span className="text-[10px] font-bold tabular-nums text-emerald-400 bg-stone-900 border border-stone-700 px-2 py-0.5 rounded">
                                                            +{(15 + (deityLevel - 1) * 5)}% Efeitos Ativos
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Dual Gauges: Favor & Energy */}
                                            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto z-10">
                                                {/* Favor Gauge */}
                                                <div className="bg-stone-950 border border-stone-700 p-3 rounded min-w-[200px] flex flex-col justify-between">
                                                    <div className="flex justify-between items-center text-xs mb-1">
                                                        <span className="text-stone-400 tabular-nums text-[10px] font-bold">Favor Divino</span>
                                                        <span className="text-stone-200 tabular-nums font-bold text-xs">{deityFavor} / {deityLevel * 1000}</span>
                                                    </div>
                                                    <div className="w-full bg-stone-950 h-2.5 rounded border border-stone-700 overflow-hidden">
                                                        <div
                                                            className="bg-amber-600 h-full rounded transition-all duration-300"
                                                            style={{ width: `${favorPercent}%` }}
                                                        />
                                                    </div>
                                                    <div className="text-[10px] tabular-nums text-stone-400 mt-1 text-right">{favorPercent.toFixed(1)}% para Nível {deityLevel + 1}</div>
                                                </div>

                                                {/* Energy Ultimate Gauge */}
                                                <div className="bg-stone-950 border border-stone-700 p-3 rounded min-w-[200px] flex flex-col justify-between">
                                                    <div className="flex justify-between items-center text-xs mb-1">
                                                        <span className="text-stone-400 tabular-nums text-[10px] font-bold flex items-center gap-1">
                                                            Magia de Combate
                                                        </span>
                                                        <span className="text-yellow-400 tabular-nums font-bold text-xs">{deityEnergy}%</span>
                                                    </div>
                                                    <div className="w-full bg-stone-950 h-2.5 rounded border border-stone-700 overflow-hidden relative">
                                                        <div
                                                            className="bg-yellow-400 h-full rounded transition-all duration-300"
                                                            style={{ width: `${deityEnergy}%` }}
                                                        />
                                                    </div>
                                                    <div className={`text-[10px] tabular-nums font-bold mt-1 text-right ${deityEnergy >= 100 ? 'text-stone-200' : 'text-stone-400'}`}>
                                                        {deityEnergy >= 100 ? 'Pronta' : 'Carregando'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })()}

                                {/* Main Grid: Left Side Buffs & Right Side Actions */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                    {/* Left: Active Buffs & Ultimate Spell Details */}
                                    <div className="lg:col-span-1 bg-stone-900 border border-stone-700 rounded p-4 flex flex-col justify-between">
                                        <div className="space-y-3">
                                            <div className="text-xs font-bold text-stone-200 tabular-nums flex items-center gap-1.5 border-b border-stone-700 pb-2">
                                                Bênçãos Ativas no Nível {deityLevel}
                                            </div>

                                            <div className="space-y-2 text-xs">
                                                {patronDeity === 'aurelius' && (
                                                    <>
                                                        <div className="bg-stone-950 p-2.5 rounded border border-stone-700 flex justify-between items-center text-left">
                                                            <span className="text-stone-300">Dano de Ataque Global</span>
                                                            <span className="text-stone-200 font-bold tabular-nums">+{15 + (deityLevel - 1) * 5}%</span>
                                                        </div>
                                                        <div className="bg-stone-950 p-2.5 rounded border border-stone-700 flex justify-between items-center text-left">
                                                            <span className="text-stone-300">Eficácia Bombardeio GvG</span>
                                                            <span className="text-yellow-400 font-bold tabular-nums">+20%</span>
                                                        </div>
                                                        <div className="bg-stone-900 p-2.5 rounded border border-stone-700 text-left text-[11px] text-stone-200">
                                                            <strong className="block text-stone-200 mb-0.5">Magia: Meteoro Solar</strong>
                                                            Causa dano massivo de fogo no boss com base no poder médio da equipe.
                                                        </div>
                                                    </>
                                                )}
                                                {patronDeity === 'tenebris' && (
                                                    <>
                                                        <div className="bg-stone-950 p-2.5 rounded border border-stone-700 flex justify-between items-center text-left">
                                                            <span className="text-stone-300">Roubo de Vida Global</span>
                                                            <span className="text-stone-200 font-bold tabular-nums">+{15 + (deityLevel - 1) * 5}%</span>
                                                        </div>
                                                        <div className="bg-stone-900 p-2.5 rounded border border-stone-700 text-left text-[11px] text-stone-200">
                                                            <strong className="block text-stone-200 mb-0.5">Magia: Barreira Entrópica</strong>
                                                            Gera um escudo protetor e cura {30 * deityLevel}% do HP Máximo em combate.
                                                        </div>
                                                    </>
                                                )}
                                                {patronDeity === 'gaya' && (
                                                    <>
                                                        <div className="bg-stone-950 p-2.5 rounded border border-stone-700 flex justify-between items-center text-left">
                                                            <span className="text-stone-300">HP Máximo Global</span>
                                                            <span className="text-emerald-400 font-bold tabular-nums">+{15 + (deityLevel - 1) * 5}%</span>
                                                        </div>
                                                        <div className="bg-stone-950 p-2.5 rounded border border-stone-700 flex justify-between items-center text-left">
                                                            <span className="text-stone-300">Ouro Ganho</span>
                                                            <span className="text-yellow-400 font-bold tabular-nums">+{15 + (deityLevel - 1) * 5}%</span>
                                                        </div>
                                                        <div className="bg-stone-950 p-2.5 rounded border border-stone-700 flex justify-between items-center text-left">
                                                            <span className="text-stone-300">Velocidade do Jardim</span>
                                                            <span className="text-emerald-400 font-bold tabular-nums">+{15 + (deityLevel - 1) * 5}%</span>
                                                        </div>
                                                        <div className="bg-stone-900 p-2.5 rounded border border-stone-700 text-left text-[11px] text-emerald-400">
                                                            <strong className="block text-emerald-400 mb-0.5">Magia: Rejuvenescimento Telúrico</strong>
                                                            Restaura 100% do HP e MP de toda a equipe instantaneamente.
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => {
                                                if (confirm('Tem certeza que deseja renegar seu deus? Todo o favor acumulado e nível serão zerados!')) {
                                                    pledgeDeity(null);
                                                }
                                            }}
                                            className="w-full mt-4 py-2 bg-red-950 hover:bg-red-950 border border-red-800 text-red-400 hover:text-red-200 tabular-nums text-[11px] font-bold rounded transition-colors"
                                        >
                                            Abandonar Deus Padroeiro
                                        </button>
                                    </div>

                                    {/* Center & Right: Offerings & Weather Rituals */}
                                    <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* Offerings Shrine */}
                                        <div className="bg-stone-900 border border-stone-700 rounded p-4 flex flex-col justify-between">
                                            <div>
                                                <div className="text-xs font-bold text-stone-200 tabular-nums border-b border-stone-700 pb-2 mb-3 flex items-center gap-1.5">
                                                    <span>TRIBUTOS E OFERENDAS</span>
                                                </div>

                                                <div className="space-y-2.5">
                                                    {/* Souls Offering */}
                                                    <div className="bg-stone-950 p-2.5 rounded border border-stone-700 flex items-center justify-between gap-2">
                                                        <div className="text-left">
                                                            <div className="text-[11px] font-bold text-stone-300">Almas de Monstros</div>
                                                            <div className="text-[10px] tabular-nums text-stone-200">+500 Favor (Possui: {formatNumber(souls)})</div>
                                                        </div>
                                                        <button
                                                            onClick={() => offerToDeity('souls')}
                                                            disabled={souls < 5000}
                                                            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded text-xs tabular-nums font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                                        >
                                                            Oferecer 5.000 Almas
                                                        </button>
                                                    </div>

                                                    {/* Divinity Offering */}
                                                    <div className="bg-stone-950 p-2.5 rounded border border-stone-700 flex items-center justify-between gap-2">
                                                        <div className="text-left">
                                                            <div className="text-[11px] font-bold text-stone-300">Divindade</div>
                                                            <div className="text-[10px] tabular-nums text-yellow-400">+500 Favor (Possui: {formatNumber(divinity)})</div>
                                                        </div>
                                                        <button
                                                            onClick={() => offerToDeity('divinity')}
                                                            disabled={divinity < 100}
                                                            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded text-xs tabular-nums font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                                        >
                                                            Oferecer 100 Divindade
                                                        </button>
                                                    </div>

                                                    {/* High-tier Industry Offering */}
                                                    <div className="bg-stone-950 p-2.5 rounded border border-stone-700 space-y-2">
                                                        <div className="flex justify-between items-center text-left">
                                                            <div className="text-[11px] font-bold text-stone-300">Devoção Tecnológica</div>
                                                            {hasDonatedHighTierIndustry ? (
                                                                <span className="text-emerald-400 tabular-nums text-[10px] font-bold bg-stone-900 border border-stone-700 px-2 py-0.5 rounded">
                                                                    Ativo (+25% Favor)
                                                                </span>
                                                            ) : (
                                                                <span className="text-stone-200 tabular-nums text-[10px] font-bold bg-stone-900 border border-stone-700 px-2 py-0.5 rounded">
                                                                    Pendente
                                                                </span>
                                                            )}
                                                        </div>
                                                        {hasDonatedHighTierIndustry ? (
                                                            <div className="text-[10px] text-emerald-400 p-2 text-left leading-tight">
                                                                Bênção ativada! Retribuição divina habilitada em combate.
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <div className="text-[10px] text-stone-400 text-left leading-tight">
                                                                    Doe {DEITY_OFFERING.amount} Unidades de Processamento da Indústria para ganhar +2000 de favor e aceleração permanente de +25%!
                                                                </div>
                                                                {(() => {
                                                                    if (canPayItems(industryInventory, DEITY_OFFERING)) {
                                                                        return (
                                                                            <button
                                                                                onClick={() => offerToDeity('high_tier_industry')}
                                                                                className="w-full py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded text-xs tabular-nums font-bold transition-colors"
                                                                            >
                                                                                Oferecer {DEITY_OFFERING.amount} Unidades de Processamento
                                                                            </button>
                                                                        );
                                                                    } else {
                                                                        return (
                                                                            <div className="text-[10px] text-stone-400 tabular-nums p-1.5 text-center">
                                                                                Estoque: {Math.floor(industryInventory?.[DEITY_OFFERING.itemId] || 0)}/{DEITY_OFFERING.amount}
                                                                            </div>
                                                                        );
                                                                    }
                                                                })()}
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Weather Rituals Panel */}
                                        <div className="bg-stone-900 border border-stone-700 rounded p-4 flex flex-col justify-between">
                                            <div>
                                                <div className="text-xs font-bold text-stone-200 tabular-nums border-b border-stone-700 pb-2 mb-3 flex items-center gap-1.5">
                                                    <span>Ritual do clima</span>
                                                </div>

                                                <div className="bg-stone-950 p-2.5 rounded border border-stone-700 mb-3 text-xs flex justify-between">
                                                    <span className="text-stone-400 tabular-nums">Ervas: <strong className={(resources.herbs || 0) >= 10 ? 'text-emerald-400' : 'text-red-400'}>{resources.herbs || 0}/10</strong></span>
                                                    <span className="text-stone-400 tabular-nums">Almas: <strong className={souls >= 100 ? 'text-emerald-400' : 'text-red-400'}>{formatNumber(souls)}/100</strong></span>
                                                </div>

                                                <div className="space-y-1.5 overflow-y-auto max-h-[190px] pr-1 custom-scrollbar">
                                                    {[
                                                        { type: 'Rain', icon: CloudRain, name: 'Estação das Chuvas', desc: '+50% Pesca / Água' },
                                                        { type: 'Eclipse', icon: Eclipse, name: 'Eclipse Solar', desc: 'Trevas & Guerra (+30% Ouro)' },
                                                        { type: 'Aurora', icon: Waves, name: 'Aurora Boreal', desc: 'Luz Celestial (+50% XP)' },
                                                        { type: 'Blizzard', icon: Snowflake, name: 'Nevasca Ártica', desc: 'Frio Extremo' },
                                                        { type: 'Heatwave', icon: ThermometerSun, name: 'Onda de Calor', desc: 'Fogo (+20% Ouro)' }
                                                    ].map(w => {
                                                        const hasResources = (resources.herbs || 0) >= 10 && souls >= 100;
                                                        return (
                                                            <div key={w.type} className="bg-stone-950 p-2 rounded border border-stone-700 flex items-center justify-between gap-2 text-xs">
                                                                <div className="flex items-center gap-2 text-left">
                                                                    <w.icon size={16} className="text-stone-400 flex-shrink-0" aria-hidden />
                                                                    <div>
                                                                        <div className="font-bold text-stone-200 text-[11px] leading-none">{w.name}</div>
                                                                        <div className="text-[10px] text-stone-400 tabular-nums mt-0.5">{w.desc}</div>
                                                                    </div>
                                                                </div>
                                                                <button
                                                                    onClick={() => invokeWeather(w.type as any)}
                                                                    disabled={!hasResources}
                                                                    className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded text-[10px] tabular-nums font-bold transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                                                >
                                                                    Invocar
                                                                </button>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Footer Section */}
                <div className="mt-4 pt-4 border-t border-stone-700 text-center">
                    <div className="inline-flex items-center gap-2 text-stone-400 text-xs bg-stone-900 px-4 py-2 rounded border border-stone-700">
                        <Info size={12} className="text-stone-300" />
                        Cada melhoria é permanente e afeta todos os heróis da guilda.
                    </div>
                </div>
            </div>
        </div>
    );
};
