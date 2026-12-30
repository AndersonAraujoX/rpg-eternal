import React, { useState } from 'react';
import { X, Globe, Star, Rocket, Zap, Package } from 'lucide-react';
import type { GalaxySector, Spaceship } from '../../engine/types';
import type { FusionLoops } from '../../hooks/useFusionLoops';
import { DREADNOUGHT_TECH_ID, MAX_FLEET_SIZE, SECTORS, SHIP_BLUEPRINTS, SPACE_ORES } from '../../engine/spaceFleet';
import { isSectorVisible } from '../../engine/galaxy';
import { computeCosmicCycleSummary, type CosmicCycleSummary } from '../../engine/cosmicCycle';
import { ArmadaPanel } from '../frontier/FrontierPanels';
import type { MegFrontier } from '../../hooks/useMegFrontier';

interface GalaxyModalProps {
    isOpen: boolean;
    onClose: () => void;
    galaxy: GalaxySector[];
    onConquer: (id: string) => void;
    partyPower: number;
    starlightUpgrades: Record<string, number>;
    spaceship: Spaceship;
    onUpgradeShip: (part: 'shields' | 'engine' | 'scanners') => void;
    towerFloor: number;
    voidAscensions: number;
    onAscend: () => void;
    onPreparePlanetaryRun: (sector: GalaxySector) => void;
    fusionLoops?: FusionLoops;
    industryInventory?: Record<string, number>;
    /** Pesquisas da M.E.G.; sem a lista, nada fica oculto nem travado */
    megTechs?: string[];
    megFrontier?: MegFrontier;
    cosmicCycle?: CosmicCycleSummary;
    onOpenStarForge?: () => void;
}

export const GalaxyModal: React.FC<GalaxyModalProps> = ({
    isOpen, onClose, galaxy, onConquer, partyPower, starlightUpgrades, spaceship, onUpgradeShip,
    towerFloor, voidAscensions, onAscend, onPreparePlanetaryRun, fusionLoops, industryInventory, megTechs, megFrontier,
    cosmicCycle, onOpenStarForge
}) => {
    const [selectedSector, setSelectedSector] = useState<GalaxySector | null>(null);
    const [view, setView] = useState<'map' | 'hangar' | 'fleet' | 'armada' | 'void'>('map');
    const [shipTargetSectors, setShipTargetSectors] = useState<Record<string, string>>({});

    const steelPlates = Math.floor(industryInventory?.steel_plate || 0);
    const fleetShips = fusionLoops?.state.ships ?? [];
    const fleetMissions = fusionLoops?.state.missions ?? [];
    const fleetFull = fleetShips.length >= MAX_FLEET_SIZE;

    const scannerLevel = starlightUpgrades['galaxy_scanner'] || 0;
    const getDifficulty = (base: number) => scannerLevel > 0 ? Math.floor(base * (1 - (scannerLevel * 0.1))) : base;

    // Helper for hazard level comparison
    const hazardMap: Record<string, number> = { 'safe': 1, 'low': 2, 'medium': 3, 'high': 4, 'extreme': 5 };
    const getHazardValue = (h?: string) => h ? hazardMap[h] || 1 : 1;

    if (!isOpen || !galaxy) return null;

    // Map coordinates to percentage (Assume range -100 to 100)
    // Setores profundos passam de ±100: ficam na borda em vez de sumir do mapa
    const toMap = (v: number) => Math.min(97, Math.max(3, 50 + v / 2));
    const mapX = toMap;
    const mapY = toMap;
    const visibleSectors = megTechs ? galaxy.filter(s => isSectorVisible(s, megTechs)) : galaxy;
    const cycleSummary = cosmicCycle ?? computeCosmicCycleSummary({
        galaxy,
        megTechs,
        ships: fleetShips,
        missions: fleetMissions
    });

    const getDistance = (s: GalaxySector) => Math.sqrt(s.x * s.x + s.y * s.y);
    const maxRange = spaceship.parts.engine * 25;

    const canConquer = (sector: GalaxySector) => {
        if (sector.isOwned) return false;
        if (getDistance(sector) > maxRange) return false;
        if (getHazardValue(sector.hazardLevel) > spaceship.parts.shields) return false;
        if (spaceship.fuel < 5) return false;
        if (spaceship.hull <= 0) return false;
        return true;
    };

    const getConquerLabel = (sector: GalaxySector) => {
        if (getDistance(sector) > maxRange) return 'FORA DE ALCANCE';
        if (getHazardValue(sector.hazardLevel) > spaceship.parts.shields) return 'PERIGO LETAL';
        if (spaceship.fuel < 5) return 'SEM COMBUSTÍVEL';
        if (spaceship.hull <= 0) return 'CASCO DESTRUÍDO';
        return 'CONQUISTAR';
    };

    const partNames: Record<string, string> = {
        shields: 'Escudos',
        engine: 'Motor',
        scanners: 'Scanners'
    };

    const partDescriptions: Record<string, string> = {
        shields: 'Aumenta resistência a zonas perigosas',
        engine: 'Aumenta o alcance de salto (+25 ly/nível)',
        scanners: 'Reduz dificuldade aparente dos setores (-10%/nível)'
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 tabular-nums">
            <div className="bg-stone-900 border border-stone-700 rounded w-full max-w-4xl h-[80vh] flex flex-col relative overflow-hidden">
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-stone-700 bg-stone-900 z-10">
                    <div className="flex gap-4">
                        <button
                            onClick={() => setView('map')}
                            className={`flex items-center gap-2 px-4 py-2 rounded ${view === 'map' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400 hover:text-stone-100'}`}
                        >
                            <Globe size={18} /> Mapa Estelar
                        </button>
                        <button
                            onClick={() => setView('hangar')}
                            className={`flex items-center gap-2 px-4 py-2 rounded ${view === 'hangar' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400 hover:text-stone-100'}`}
                        >
                            <Rocket size={18} /> Hangar
                        </button>
                        {fusionLoops && (
                            <button
                                onClick={() => setView('fleet')}
                                className={`flex items-center gap-2 px-4 py-2 rounded ${view === 'fleet' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400 hover:text-stone-100'}`}
                            >
                                Frota de Mineração
                            </button>
                        )}
                        {megFrontier && (
                            <button
                                onClick={() => setView('armada')}
                                className={`flex items-center gap-2 px-4 py-2 rounded ${view === 'armada' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'}`}
                            >
                                Armada
                            </button>
                        )}
                        <button
                            onClick={() => setView('void')}
                            className={`flex items-center gap-2 px-4 py-2 rounded ${view === 'void' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400 hover:text-stone-100'}`}
                        >
                            <Zap size={18} /> Ascensão do Vazio
                        </button>
                    </div>

                    <div className="text-sm tabular-nums text-stone-400 flex gap-4">
                        <span title="Combustível"><span className={`${spaceship.fuel < 10 ? 'text-red-400' : 'text-stone-200'}`}>Combustível {spaceship.fuel}/{spaceship.maxFuel}</span></span>
                        <span title="Casco"><span className={`${spaceship.hull < 20 ? 'text-red-400' : 'text-emerald-400'}`}>Casco {spaceship.hull}/{spaceship.maxHull}</span></span>
                        <span>Alcance: <span className="text-stone-200">{maxRange} ly</span></span>
                    </div>
                    <button aria-label="Fechar" onClick={onClose} className="text-stone-400 hover:text-stone-100 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Barra de Buffs Globais & Sinergia Cósmica */}
                <div
                    data-testid="galaxy-buffs-bar"
                    className="px-4 py-2 bg-stone-950 border-b border-stone-700 flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums"
                >
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-stone-300">
                        <span>Setores: <strong className="text-stone-100">{cycleSummary.sectorsOwned}/{cycleSummary.totalSectors}</strong></span>
                        <span>Dano: <strong className="text-emerald-400">+{Math.round(cycleSummary.buffs.damageBonus * 100)}%</strong></span>
                        <span>Ouro: <strong className="text-amber-400">+{Math.round(cycleSummary.buffs.goldBonus * 100)}%</strong></span>
                        <span>XP: <strong className="text-sky-400">+{Math.round(cycleSummary.buffs.xpBonus * 100)}%</strong></span>
                        <span>Mineração: <strong className="text-stone-100">+{Math.round(cycleSummary.buffs.miningSpeedBonus * 100)}%</strong></span>
                        <span className="text-stone-400">
                            Forja: <strong className="text-stone-200">+{cycleSummary.starForgeSynergy.galaxyQualityBonus} Qual.</strong> /{' '}
                            <strong className="text-stone-200">+{Math.round(cycleSummary.starForgeSynergy.fleetPerfectBonus * 100)}% Perf.</strong>
                        </span>
                    </div>
                    {onOpenStarForge && (
                        <button
                            data-testid="open-star-forge-btn"
                            onClick={onOpenStarForge}
                            className="px-3 py-1 rounded border border-amber-600 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[11px] transition-colors"
                        >
                            Forja Estelar
                        </button>
                    )}
                </div>

                {/* CONTENT */}
                <div className="flex-1 relative overflow-hidden">
                    {view === 'map' ? (
                        <div className="w-full h-full relative bg-stone-950 overflow-auto cursor-grab active:cursor-grabbing">
                            <div className="absolute inset-0 bg-stone-950"></div>
                            {/* Grid */}
                            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px]"></div>

                            {/* Range Circle */}
                            <div
                                className="absolute border border-stone-600 rounded-full pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
                                style={{
                                    left: '50%',
                                    top: '50%',
                                    width: `${maxRange * 4}%`, // Visual approximation
                                    height: `${maxRange * 4}%`
                                }}
                            ></div>

                            {/* Sectors */}
                            <div className="absolute inset-0">
                                {visibleSectors.map(sector => {
                                    const dist = getDistance(sector);
                                    const inRange = dist <= maxRange;
                                    const sectorHazard = getHazardValue(sector.hazardLevel);
                                    const hazardSafe = sectorHazard <= spaceship.parts.shields;

                                    return (
                                        <button
                                            key={sector.id}
                                            onClick={() => setSelectedSector(sector)}
                                            className={`absolute transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full transition-all duration-300 
                                                ${!inRange ? 'bg-stone-800 text-stone-500 opacity-50' :
                                                    sector.isOwned ? 'bg-emerald-500 text-emerald-400' :
                                                        !hazardSafe ? 'bg-red-600 text-stone-300' :
                                                            'bg-yellow-400 text-yellow-400'
                                                }`}
                                            style={{
                                                left: `${mapX(sector.x)}%`,
                                                top: `${mapY(sector.y)}%`
                                            }}
                                        >
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Selection Logic */}
                            {selectedSector && (
                                <div className="absolute bottom-4 left-4 right-4 bg-stone-900 border border-stone-700 p-4 rounded flex justify-between items-center duration-300">
                                    <div>
                                        <h3 className="text-xl font-bold text-stone-100 flex items-center gap-2">
                                            {selectedSector.type === 'star' ? <Star size={16} className="text-yellow-400" /> : <Globe size={16} className="text-stone-200" />}
                                            {selectedSector.name}
                                        </h3>
                                        <p className="text-stone-400 text-sm">{selectedSector.description}</p>
                                        <div className="flex gap-4 mt-2 text-sm flex-wrap">
                                            <span className={selectedSector.isOwned ? 'text-emerald-400' : 'text-red-400'}>
                                                {selectedSector.isOwned ? 'CONQUISTADO' : 'HOSTIL'}
                                            </span>
                                            <span className="text-stone-200">
                                                Dist: {Math.floor(getDistance(selectedSector))} ly
                                            </span>
                                            <span className="text-stone-400">
                                                Nível: {selectedSector.level}
                                            </span>
                                            {selectedSector.hazardLevel && (
                                                <span className={`${spaceship.parts.shields >= getHazardValue(selectedSector.hazardLevel) ? 'text-emerald-400' : 'text-stone-300 font-bold'}`}>
                                                    Perigo: {selectedSector.hazardLevel.toUpperCase()} {spaceship.parts.shields < getHazardValue(selectedSector.hazardLevel) && '(ESCUDOS FRACOS)'}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {!selectedSector.isOwned ? (
                                        canConquer(selectedSector) ? (
                                            <button
                                                onClick={() => { onConquer(selectedSector.id); onPreparePlanetaryRun(selectedSector); }}
                                                className="px-5 py-2.5 bg-red-700 hover:bg-red-600 text-stone-100 text-xs font-bold rounded transition-colors flex items-center gap-1.5"
                                            >
                                                Iniciar Conquista (Roguelike)
                                            </button>
                                        ) : (
                                            <button
                                                disabled={true}
                                                className="px-5 py-2.5 rounded text-xs font-bold bg-stone-800 text-stone-500 cursor-not-allowed whitespace-nowrap"
                                            >
                                                {getConquerLabel(selectedSector)}
                                            </button>
                                        )
                                    ) : (
                                        <button
                                            onClick={() => onPreparePlanetaryRun(selectedSector)}
                                            className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold rounded transition-colors flex items-center gap-1.5"
                                        >
                                            Incursão Planetária (Roguelike)
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : view === 'hangar' ? (
                        <div className="p-8 h-full bg-stone-900 overflow-y-auto">
                            <h3 className="text-2xl font-bold text-stone-200 mb-6 flex items-center gap-2">
                                <Rocket /> Hangar da Nave
                            </h3>

                            {/* Ship Status */}
                            <div className="bg-stone-800 border border-stone-700 p-4 rounded mb-6 flex gap-6">
                                <div className="flex-1">
                                    <div className="text-sm text-stone-400 mb-1">Combustível</div>
                                    <div className="w-full bg-stone-700 rounded h-4">
                                        <div className="bg-sky-500 h-4 rounded transition-all" style={{ width: `${(spaceship.fuel / spaceship.maxFuel) * 100}%` }}></div>
                                    </div>
                                    <div className="text-xs text-stone-400 mt-1">{spaceship.fuel}/{spaceship.maxFuel} (regenera +5/5s)</div>
                                </div>
                                <div className="flex-1">
                                    <div className="text-sm text-stone-400 mb-1">Casco</div>
                                    <div className="w-full bg-stone-700 rounded h-4">
                                        <div className={`h-4 rounded transition-all ${spaceship.hull > 50 ? 'bg-emerald-500' : spaceship.hull > 20 ? 'bg-yellow-400' : 'bg-red-600'}`} style={{ width: `${(spaceship.hull / spaceship.maxHull) * 100}%` }}></div>
                                    </div>
                                    <div className="text-xs text-stone-400 mt-1">{spaceship.hull}/{spaceship.maxHull} (regenera +2/5s)</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {(['shields', 'engine', 'scanners'] as const).map(part => (
                                    <div key={part} className="bg-stone-800 border border-stone-700 p-6 rounded">
                                        <h4 className="text-xl font-bold capitalize mb-1">{partNames[part]}</h4>
                                        <p className="text-xs text-stone-400 mb-3">{partDescriptions[part]}</p>
                                        <div className="text-sm text-stone-400 mb-4">
                                            Nível Atual: <span className="text-stone-200 font-bold">{spaceship.parts[part]}</span>
                                        </div>
                                        <button
                                            onClick={() => onUpgradeShip(part)}
                                            className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded transition-colors"
                                        >
                                            MELHORAR ({((spaceship.parts[part] + 1) * 5000).toLocaleString()} ouro)
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : view === 'fleet' && fusionLoops ? (
                        <div className="p-6 h-full bg-stone-900 overflow-y-auto space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h3 className="text-2xl font-bold text-stone-200 flex items-center gap-2">
                                    Frota de Mineração
                                </h3>
                                <div className="flex gap-3 text-xs tabular-nums">
                                    <span className="px-2.5 py-1 rounded bg-stone-800 border border-stone-700 text-stone-200">
                                        Frota: {fleetShips.length}/{MAX_FLEET_SIZE}
                                    </span>
                                    <span className="px-2.5 py-1 rounded bg-stone-800 border border-stone-700 text-stone-200">
                                        Placas de Aço: {steelPlates}
                                    </span>
                                    <span className="px-2.5 py-1 rounded bg-stone-800 border border-stone-700 text-stone-200">
                                        Combustível: {spaceship.fuel}
                                    </span>
                                </div>
                            </div>

                            {/* Build Ships */}
                            <section>
                                <h4 className="text-sm font-bold text-stone-200 mb-3">Construir Naves</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {SHIP_BLUEPRINTS.map(bp => {
                                        const hasSteel = steelPlates >= bp.steelCost;
                                        const locked = bp.id === 'dreadnought' && megTechs !== undefined && !megTechs.includes(DREADNOUGHT_TECH_ID);
                                        const canBuild = !fleetFull && hasSteel && !locked;
                                        return (
                                            <div key={bp.id} className="bg-stone-800 border border-stone-700 rounded p-4 flex flex-col justify-between gap-3">
                                                <div>
                                                    <div className="font-bold text-stone-100 text-base">{bp.name}</div>
                                                    <div className="text-[11px] text-stone-400 mt-1 space-y-0.5 tabular-nums">
                                                        <div>Chassi: {bp.hull}</div>
                                                        <div>Motor: {bp.engine}</div>
                                                        <div>Ferramenta: {bp.tool}</div>
                                                    </div>
                                                    <div className="mt-2 text-xs tabular-nums space-y-0.5">
                                                        <div className="text-yellow-400">Ouro: {bp.goldCost.toLocaleString()}</div>
                                                        <div className={hasSteel ? 'text-emerald-400' : 'text-red-400'}>
                                                            Placas de Aço: {bp.steelCost}
                                                        </div>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => fusionLoops.buildShip(bp.id)}
                                                    disabled={!canBuild}
                                                    className="w-full py-2 rounded bg-amber-600 hover:bg-amber-500 disabled:bg-stone-700 disabled:text-stone-950 text-stone-950 text-xs font-bold transition-colors"
                                                >
                                                    {locked ? 'Pesquise o Casco Hiper-Denso' : fleetFull ? 'Frota Cheia' : `Construir ${bp.name}`}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>

                            {/* Ships List */}
                            <section>
                                <h4 className="text-sm font-bold text-stone-200 mb-3">Naves da Frota</h4>
                                {fleetShips.length === 0 ? (
                                    <div className="text-center py-6 text-xs text-stone-400 bg-stone-800 rounded border border-stone-700">
                                        Nenhuma nave construída ainda. Construa seu primeiro Batedor acima.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {fleetShips.map(ship => {
                                            const selectedSectorId = shipTargetSectors[ship.id] || SECTORS[0].id;
                                            const hasFuel = spaceship.fuel >= ship.fuelCostPerMission;
                                            return (
                                                <div key={ship.id} className="bg-stone-800 border border-stone-700 rounded p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-bold text-stone-100">{ship.name}</span>
                                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ship.isBusy
                                                                ? 'bg-stone-900 text-stone-200 border border-stone-700'
                                                                : 'bg-stone-900 text-emerald-400 border border-stone-700'
                                                                }`}>
                                                                {ship.isBusy ? 'Em Missão' : 'Disponível'}
                                                            </span>
                                                        </div>
                                                        <div className="text-xs tabular-nums text-stone-400 mt-1 flex flex-wrap gap-3">
                                                            <span>Carga: {ship.cargoCapacity}</span>
                                                            <span>Mineração: {ship.miningRatePerSecond}/s</span>
                                                            <span>Velocidade: {ship.speedMultiplier}x</span>
                                                            <span className={hasFuel ? 'text-stone-200' : 'text-red-400'}>
                                                                Combustível: {ship.fuelCostPerMission}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    {!ship.isBusy && (
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            <select
                                                                aria-label={`Setor para ${ship.name}`}
                                                                value={selectedSectorId}
                                                                onChange={(e) => setShipTargetSectors(prev => ({ ...prev, [ship.id]: e.target.value }))}
                                                                className="bg-stone-900 border border-stone-700 rounded px-2 py-1.5 text-xs text-stone-200"
                                                            >
                                                                {SECTORS.map(sector => (
                                                                    <option key={sector.id} value={sector.id}>
                                                                        {sector.name} ({SPACE_ORES[sector.oreType]?.name || sector.oreType})
                                                                    </option>
                                                                ))}
                                                            </select>
                                                            <button
                                                                onClick={() => fusionLoops.dispatchShip(ship.id, selectedSectorId)}
                                                                disabled={!hasFuel}
                                                                className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 disabled:bg-stone-700 disabled:text-stone-950 text-stone-950 text-xs font-bold transition-colors"
                                                            >
                                                                Despachar
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>

                            {/* Active Missions */}
                            <section>
                                <h4 className="text-sm font-bold text-stone-200 mb-3">Missões Ativas</h4>
                                {fleetMissions.length === 0 ? (
                                    <div className="text-center py-6 text-xs text-stone-400 bg-stone-800 rounded border border-stone-700">
                                        Nenhuma missão em andamento.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {fleetMissions.map(mission => {
                                            const ship = fleetShips.find(s => s.id === mission.shipId);
                                            const sector = SECTORS.find(se => se.id === mission.sectorId);
                                            const oreMeta = SPACE_ORES[mission.oreType];
                                            const pct = mission.durationSeconds > 0
                                                ? Math.min(100, Math.round((mission.elapsedSeconds / mission.durationSeconds) * 100))
                                                : 100;
                                            return (
                                                <div key={mission.id} className="bg-stone-800 border border-stone-700 rounded p-4 space-y-2">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <div>
                                                            <div className="font-bold text-stone-100 text-sm">
                                                                {ship?.name || mission.shipId} → {sector?.name || mission.sectorId}
                                                            </div>
                                                            <div className="text-xs tabular-nums text-stone-400">
                                                                {oreMeta?.emoji} {oreMeta?.name || mission.oreType}: {mission.collectedOre} coletado • {Math.floor(mission.elapsedSeconds)}s / {mission.durationSeconds}s ({pct}%)
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => fusionLoops.claimMission(mission.id)}
                                                            disabled={!mission.completed || mission.claimed}
                                                            className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 disabled:bg-stone-700 disabled:text-stone-950 text-stone-950 text-xs font-bold flex items-center gap-1 transition-colors"
                                                        >
                                                            <Package size={14} /> Coletar Carga
                                                        </button>
                                                    </div>
                                                    <div className="w-full bg-stone-700 rounded h-2 overflow-hidden">
                                                        <div
                                                            className={`h-2 rounded transition-colors ${mission.completed ? 'bg-emerald-500' : 'bg-amber-600'}`}
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>
                        </div>
                    ) : view === 'armada' && megFrontier ? (
                        <div className="p-6 h-full bg-stone-900 overflow-y-auto"><ArmadaPanel frontier={megFrontier} /></div>
                    ) : view === 'void' ? (
                        <div className="p-12 flex flex-col items-center justify-center h-full bg-stone-950 text-center">
                            <h3 className="text-4xl font-bold text-stone-100 mb-4">Ascensão do Vazio</h3>
                            <p className="text-stone-400 max-w-lg mb-8">
                                Reinicie seu progresso atual para transcender o plano físico.
                                Ganhe <span className="text-stone-200 font-bold">Poder do Vazio</span> permanente e desbloqueie segredos cósmicos.
                            </p>

                            <div className="bg-stone-900 border border-stone-700 p-6 rounded mb-8 w-full max-w-md">
                                <div className="flex justify-between mb-2">
                                    <span className="text-stone-400">Nível do Vazio Atual:</span>
                                    <span className="text-stone-200 tabular-nums font-bold">{voidAscensions}</span>
                                </div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-stone-400">Andar da Torre Atual:</span>
                                    <span className={`${towerFloor >= 100 ? 'text-emerald-400' : 'text-red-400'} tabular-nums`}>{towerFloor}</span>
                                </div>
                                <div className="flex justify-between mb-4">
                                    <span className="text-stone-400">Andar Necessário:</span>
                                    <span className={`${towerFloor >= 100 ? 'text-emerald-400' : 'text-red-400'} tabular-nums`}>100</span>
                                </div>
                                <div className="text-sm text-stone-400 border-t border-stone-700 pt-3">
                                    A ascensão irá reiniciar: Ouro, Almas, Itens, Andar da Torre e Níveis dos Heróis.
                                    <br/><span className="text-stone-200 font-bold mt-1 block">Ganho: +1 Divindade, +1 Ascensão do Vazio</span>
                                </div>
                            </div>

                            <button
                                onClick={onAscend}
                                disabled={towerFloor < 100}
                                className={`px-12 py-4 rounded font-bold text-xl transition-colors 
                                    ${towerFloor >= 100
                                        ? 'bg-stone-900 text-stone-100'
                                        : 'bg-stone-800 text-stone-500 cursor-not-allowed border border-stone-700'}`}
                            >
                                {towerFloor >= 100 ? 'ASCENDER AO VAZIO' : `BLOQUEADO (Alcance Andar 100 — Atual: ${towerFloor})`}
                            </button>
                        </div>
                    ) : (
                        // FALLBACK FOR OTHER VIEWS
                        <div className="p-8">...</div>
                    )}
                </div>
            </div>
        </div>
    );
};

