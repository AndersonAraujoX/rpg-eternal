import React, { useState } from 'react';
import { X, Globe, Rocket, Package } from 'lucide-react';
import type { GalaxySector, Spaceship } from '../../engine/types';
import { getFleetSpeed, type FusionLoops } from '../../hooks/useFusionLoops';
import {
    DREADNOUGHT_TECH_ID, ENGINE_LABELS, HULL_PROFILES, MAX_FLEET_SIZE, SECTORS, SHIP_BLUEPRINTS, SPACE_ORES, TOOL_LABELS,
    assembleShip, getOreMult, previewMission, type SectorHazard
} from '../../engine/spaceFleet';
import { WARP_TECH_ID, getRocketFleetMult } from '../../engine/rocketRewards';
import { isSectorVisible } from '../../engine/galaxy';
import type { GalaxyProjectDefinition } from '../../engine/galaxyProject';
import { FuelPanel } from '../galaxy/FuelPanel';
import { GalaxyProjectPanel } from '../galaxy/GalaxyProjectPanel';
import { computeCosmicCycleSummary, type CosmicCycleSummary } from '../../engine/cosmicCycle';
import { getJumpRange } from '../../engine/sectorRequirements';
import { GalaxyMap } from '../galaxy/GalaxyMap';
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
    onPreparePlanetaryRun: (sector: GalaxySector) => void;
    fusionLoops?: FusionLoops;
    industryInventory?: Record<string, number>;
    /** Pesquisas da M.E.G.; sem a lista, nada fica oculto nem travado */
    megTechs?: string[];
    /** Foguetes lançados pela Indústria: cada um melhora a Frota */
    rocketsLaunched?: number;
    megFrontier?: MegFrontier;
    cosmicCycle?: CosmicCycleSummary;
    onOpenStarForge?: () => void;
    onOpenIndustry?: () => void;
    /** Uma etapa do Farol terminou: o jogo conta a história */
    onProjectStage?: (stage: GalaxyProjectDefinition) => void;
}

const HAZARD_LABELS: Record<SectorHazard, string> = { low: 'Baixo', medium: 'Médio', high: 'Alto', extreme: 'Extremo' };


export const GalaxyModal: React.FC<GalaxyModalProps> = ({
    isOpen, onClose, galaxy, onConquer, partyPower, starlightUpgrades, spaceship, onUpgradeShip,
    onPreparePlanetaryRun, fusionLoops, industryInventory, megTechs, rocketsLaunched = 0, megFrontier,
    cosmicCycle, onOpenStarForge, onOpenIndustry, onProjectStage
}) => {
    const [view, setView] = useState<'map' | 'hangar' | 'fleet' | 'armada' | 'project'>('map');
    const [shipTargetSectors, setShipTargetSectors] = useState<Record<string, string>>({});

    const steelPlates = Math.floor(industryInventory?.steel_plate || 0);
    const fleetShips = fusionLoops?.state.ships ?? [];
    const fleetMissions = fusionLoops?.state.missions ?? [];
    const shields = spaceship.parts.shields;
    const techs = megTechs ?? [];
    const hasWarp = techs.includes(WARP_TECH_ID);
    const fleetFull = fleetShips.length >= MAX_FLEET_SIZE;

    if (!isOpen || !galaxy) return null;

    const visibleSectors = megTechs ? galaxy.filter(s => isSectorVisible(s, megTechs)) : galaxy;
    const cycleSummary = cosmicCycle ?? computeCosmicCycleSummary({
        galaxy,
        megTechs,
        ships: fleetShips,
        missions: fleetMissions
    });

    const maxRange = getJumpRange(spaceship);

    const partNames: Record<string, string> = {
        shields: 'Escudos',
        engine: 'Motor',
        scanners: 'Scanners'
    };

    const partDescriptions: Record<string, string> = {
        shields: 'Abre setores perigosos e corta o risco das missões da Frota (-15%/nível)',
        engine: 'Aumenta o alcance de salto (+25 ly/nível)',
        scanners: 'Reduz o poder exigido pelos setores (-10% por melhoria)'
    };

    return (
        <div data-place="eternity" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 tabular-nums">
            <div className="bg-stone-900 border border-stone-700 rounded w-full max-w-4xl h-[80vh] flex flex-col relative overflow-hidden">
                {/* Header */}
                <div className="flex flex-wrap justify-between items-center gap-3 p-4 pr-12 border-b border-stone-700 bg-stone-900 z-10">
                    <div className="flex flex-wrap gap-2 text-sm">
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
                        {fusionLoops && (
                            <button
                                onClick={() => setView('project')}
                                className={`flex items-center gap-2 px-4 py-2 rounded ${view === 'project' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'}`}
                            >
                                Projeto Final
                            </button>
                        )}
                    </div>

                    <div className="text-sm tabular-nums text-stone-400 flex gap-4">
                        <span title="Combustível"><span className={`${spaceship.fuel < 10 ? 'text-red-400' : 'text-stone-200'}`}>Combustível {spaceship.fuel}/{spaceship.maxFuel}</span></span>
                        <span title="Casco"><span className={`${spaceship.hull < 20 ? 'text-red-400' : 'text-emerald-400'}`}>Casco {spaceship.hull}/{spaceship.maxHull}</span></span>
                        <span>Alcance: <span className="text-stone-200">{maxRange} ly</span></span>
                    </div>
                    <button aria-label="Fechar" onClick={onClose} className="absolute top-4 right-3 text-stone-400 hover:text-stone-100 transition-colors">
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
                            <strong className="text-stone-200">+{Math.round((cycleSummary.starForgeSynergy.fleetPerfectBonus + cycleSummary.starForgeSynergy.projectPerfectBonus) * 100)}% Perf.</strong>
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
                        <GalaxyMap
                            sectors={visibleSectors}
                            spaceship={spaceship}
                            partyPower={partyPower}
                            starlightScanner={starlightUpgrades['galaxy_scanner'] || 0}
                            megTechs={megTechs}
                            onConquer={sector => { onConquer(sector.id); onPreparePlanetaryRun(sector); }}
                            onExplore={onPreparePlanetaryRun}
                        />
                    ) : view === 'hangar' ? (
                        <div className="p-8 h-full bg-stone-900 overflow-y-auto">
                            <h3 className="text-2xl font-bold text-stone-200 mb-6 flex items-center gap-2">
                                <Rocket /> Hangar da Nave
                            </h3>

                            {/* Ship Status */}
                            <div className="bg-stone-800 border border-stone-700 p-4 rounded mb-6 flex gap-6">
                                <div className="flex-1">
                                    <div className="text-sm text-stone-400 mb-1">Casco</div>
                                    <div className="w-full bg-stone-700 rounded h-4">
                                        <div className={`h-4 rounded transition-all ${spaceship.hull > 50 ? 'bg-emerald-500' : spaceship.hull > 20 ? 'bg-yellow-400' : 'bg-red-600'}`} style={{ width: `${(spaceship.hull / spaceship.maxHull) * 100}%` }}></div>
                                    </div>
                                    <div className="text-xs text-stone-400 mt-1">{spaceship.hull}/{spaceship.maxHull} (regenera +2/5s)</div>
                                </div>
                            </div>

                            <div className="mb-6">
                                <FuelPanel spaceship={spaceship} hasWarp={hasWarp} rocketsLaunched={rocketsLaunched} onOpenIndustry={onOpenIndustry} />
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
                                </div>
                            </div>

                            <FuelPanel spaceship={spaceship} hasWarp={hasWarp} rocketsLaunched={rocketsLaunched} onOpenIndustry={onOpenIndustry} />

                            {/* Build Ships */}
                            <section>
                                <h4 className="text-sm font-bold text-stone-200 mb-3">Construir Naves</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {SHIP_BLUEPRINTS.map(bp => {
                                        const hasSteel = steelPlates >= bp.steelCost;
                                        const locked = bp.id === 'dreadnought' && megTechs !== undefined && !megTechs.includes(DREADNOUGHT_TECH_ID);
                                        const stats = assembleShip(bp.id, bp.name, bp.hull, bp.engine, bp.tool);
                                        const risk = Math.round((HULL_PROFILES[bp.hull].hazard - 1) * 100);
                                        const canBuild = !fleetFull && hasSteel && !locked;
                                        return (
                                            <div key={bp.id} className="bg-stone-800 border border-stone-700 rounded p-4 flex flex-col justify-between gap-3">
                                                <div>
                                                    <div className="font-bold text-stone-100 text-base">{bp.name}</div>
                                                    <p className="text-xs text-stone-300 mt-1">{HULL_PROFILES[bp.hull].role}</p>
                                                    <dl className="text-[11px] mt-2 grid grid-cols-2 gap-x-3 gap-y-0.5 text-stone-400 tabular-nums">
                                                        <dt>Velocidade</dt><dd className="text-right text-stone-100">{stats.speedMultiplier}x</dd>
                                                        <dt>Carga</dt><dd className="text-right text-stone-100">{stats.cargoCapacity.toLocaleString('pt-BR')}</dd>
                                                        <dt>Risco</dt><dd className={`text-right ${risk < 0 ? 'text-emerald-400' : risk > 0 ? 'text-red-400' : 'text-stone-100'}`}>{risk === 0 ? 'normal' : `${risk > 0 ? '+' : ''}${risk}%`}</dd>
                                                        <dt>Por missão</dt><dd className="text-right text-stone-100">{stats.fuelCostPerMission} comb.</dd>
                                                    </dl>
                                                    <p className="text-[11px] text-stone-400 mt-1">{ENGINE_LABELS[bp.engine]} · {TOOL_LABELS[bp.tool]}</p>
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
                                <p className="text-xs text-stone-400 mb-3">
                                    Nave atingida perde metade da carga. Setores de perigo Alto e Extremo pagam muito mais Platina e dão Luz Estelar a quem volta ileso.
                                    {' '}Escudos nível {shields}: melhore no Hangar para correr menos risco.
                                </p>
                                {fleetShips.length === 0 ? (
                                    <div className="text-center py-6 text-xs text-stone-400 bg-stone-800 rounded border border-stone-700">
                                        Nenhuma nave construída ainda. Construa seu primeiro Batedor acima.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {fleetShips.map(ship => {
                                            const selectedSectorId = shipTargetSectors[ship.id] || SECTORS[0].id;
                                            const target = SECTORS.find(s => s.id === selectedSectorId) ?? SECTORS[0];
                                            const preview = previewMission(ship, target, {
                                                shields, speedMult: getFleetSpeed(fusionLoops.state.doctrine, techs, rocketsLaunched),
                                                oreMult: getOreMult(techs) * getRocketFleetMult(rocketsLaunched)
                                            });
                                            const riskPct = Math.round(preview.risk * 100);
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
                                                                Combustível: {ship.fuelCostPerMission} por missão
                                                            </span>
                                                        </div>
                                                        {!ship.isBusy && (
                                                            <p data-testid={`preview-${ship.id}`} className="text-xs text-stone-300 mt-2 tabular-nums">
                                                                {preview.seconds} s · {preview.ore.toLocaleString('pt-BR')} {SPACE_ORES[target.oreType]?.name}
                                                                {preview.starlight > 0 && ` e ${preview.starlight} Luz Estelar`}
                                                                {' · '}
                                                                <span className={riskPct >= 30 ? 'text-red-400' : riskPct >= 15 ? 'text-amber-400' : 'text-emerald-400'}>
                                                                    {riskPct}% de chance de voltar só com {preview.oreIfHit.toLocaleString('pt-BR')}
                                                                </span>
                                                            </p>
                                                        )}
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
                                                                        {sector.name} ({SPACE_ORES[sector.oreType]?.name || sector.oreType}, perigo {HAZARD_LABELS[sector.hazardLevel].toLowerCase()})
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
                                                            {mission.completed && mission.hazardHit && (
                                                                <div className="text-xs text-red-400">Atingida no caminho: metade da carga se perdeu.</div>
                                                            )}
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
                    ) : view === 'project' && fusionLoops ? (
                        <div className="p-6 h-full bg-stone-900 overflow-y-auto">
                            <GalaxyProjectPanel
                                project={fusionLoops.state.galaxyProject}
                                galaxy={galaxy}
                                rocketsLaunched={rocketsLaunched}
                                megTechs={megTechs}
                                spaceOres={fusionLoops.state.spaceOres}
                                onDeliver={fusionLoops.deliverProjectOres}
                                onComplete={() => {
                                    const done = fusionLoops.completeProjectStage();
                                    if (done) onProjectStage?.(done);
                                }}
                            />
                        </div>
                    ) : view === 'armada' && megFrontier ? (
                        <div className="p-6 h-full bg-stone-900 overflow-y-auto"><ArmadaPanel frontier={megFrontier} /></div>
                    ) : (
                        // FALLBACK FOR OTHER VIEWS
                        <div className="p-8">...</div>
                    )}
                </div>
            </div>
        </div>
    );
};

