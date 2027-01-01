import React, { useState } from 'react';
import { Package } from 'lucide-react';
import type { GalaxySector } from '../../engine/types';
import { getFleetSpeed, type FusionLoops } from '../../hooks/useFusionLoops';
import {
    AUTO_FUEL_RESERVE, DREADNOUGHT_TECH_ID, HULL_PROFILES, MAX_FLEET_SIZE, SHIP_BLUEPRINTS, SPACE_ORES, assembleShip, findMissionSite,
    getMiningSite, getOreMult, previewMission, type SectorHazard
} from '../../engine/spaceFleet';
import { getRocketFleetMult } from '../../engine/rocketRewards';

interface FleetPanelProps {
    fusionLoops: FusionLoops;
    /** Do mais fácil ao mais difícil */
    sectors: GalaxySector[];
    fuel: number;
    shields: number;
    steelPlates: number;
    megTechs?: string[];
    rocketsLaunched: number;
}

const HAZARD_LABELS: Record<SectorHazard, string> = { safe: 'seguro', low: 'baixo', medium: 'médio', high: 'alto', extreme: 'extremo' };

const action = 'min-h-[40px] px-3 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold disabled:bg-stone-700 disabled:text-stone-300 disabled:cursor-not-allowed transition-colors';

export const FleetPanel: React.FC<FleetPanelProps> = ({ fusionLoops, sectors, fuel, shields, steelPlates, megTechs, rocketsLaunched }) => {
    const { ships, missions, spaceOres, fleetAutoRenew } = fusionLoops.state;
    const [targets, setTargets] = useState<Record<string, string>>({});
    const owned = sectors.filter(s => s.isOwned);
    const techs = megTechs ?? [];
    const full = ships.length >= MAX_FLEET_SIZE;

    return (
        <section aria-label="Frota de Mineração" data-testid="galaxy-fleet" className="bg-stone-800 border border-stone-700 rounded p-4 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-stone-100">Frota de Mineração {ships.length}/{MAX_FLEET_SIZE}</h3>
                <label className="flex items-center gap-2 text-xs text-stone-200 cursor-pointer min-h-[40px]">
                    <input
                        type="checkbox"
                        checked={fleetAutoRenew}
                        onChange={e => fusionLoops.setFleetAutoRenew(e.target.checked)}
                        className="w-4 h-4 accent-amber-600"
                    />
                    Reenviar sozinha
                </label>
            </div>
            <p className="text-xs text-stone-400">
                {fleetAutoRenew
                    ? `Cada nave descarrega e volta ao seu setor. ${AUTO_FUEL_RESERVE} de combustível ficam guardados para conquistas.`
                    : 'Ligue para as naves descarregarem e voltarem a minerar sem você clicar.'}
                {rocketsLaunched > 0 && ` Foguetes da Indústria: +${Math.round((getRocketFleetMult(rocketsLaunched) - 1) * 100)}% de velocidade e de minério.`}
            </p>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-300">
                {Object.entries(SPACE_ORES).map(([id, ore]) => (
                    <span key={id}>{ore.name}: <b className="text-stone-100">{Math.floor(spaceOres[id] || 0).toLocaleString('pt-BR')}</b></span>
                ))}
            </div>

            {ships.length === 0 ? (
                <p className="text-xs text-stone-300">Nenhuma nave construída ainda. Comece por um Batedor.</p>
            ) : (
                <ul className="divide-y divide-stone-700 border-y border-stone-700">
                    {ships.map(ship => {
                        const mission = missions.find(m => m.shipId === ship.id);
                        const ownedRoute = owned.some(s => s.id === ship.route) ? ship.route : undefined;
                        // Com o reenvio ligado, a escolha é a rota da nave; desligado, só o destino do próximo envio
                        const target = fleetAutoRenew ? ownedRoute ?? '' : targets[ship.id] ?? ownedRoute ?? owned[0]?.id ?? '';
                        const site = owned.find(s => s.id === target);
                        const preview = !mission && site ? previewMission(ship, getMiningSite(site), {
                            shields, speedMult: getFleetSpeed(fusionLoops.state.doctrine, techs, rocketsLaunched),
                            oreMult: getOreMult(techs) * getRocketFleetMult(rocketsLaunched)
                        }) : null;
                        const risk = preview ? Math.round(preview.risk * 100) : 0;
                        const pct = mission ? Math.min(100, Math.round((mission.elapsedSeconds / Math.max(1, mission.durationSeconds)) * 100)) : 0;
                        const siteName = mission && (findMissionSite(mission.sectorId, sectors)?.name ?? mission.sectorId);
                        return (
                            <li key={ship.id} className="py-3 space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="text-sm font-bold text-stone-100">{ship.name}</div>
                                        <div className="text-xs text-stone-400">
                                            {mission
                                                ? mission.completed
                                                    ? `Voltou de ${siteName} com ${mission.collectedOre} de ${SPACE_ORES[mission.oreType]?.name}`
                                                    : `${siteName}: ${Math.ceil(mission.durationSeconds - mission.elapsedSeconds)}s restantes`
                                                : `Parada. Carga ${ship.cargoCapacity}, combustível ${ship.fuelCostPerMission}`}
                                        </div>
                                        {mission?.completed && mission.hazardHit && <div className="text-xs text-red-400">Atingida no caminho: metade da carga se perdeu.</div>}
                                    </div>
                                    {mission && !fleetAutoRenew && (
                                        <button onClick={() => fusionLoops.claimMission(mission.id)} disabled={!mission.completed} className={`${action} flex items-center gap-1`}>
                                            <Package size={14} aria-hidden /> Coletar Carga
                                        </button>
                                    )}
                                </div>
                                {mission && (
                                    <div className="h-1.5 bg-stone-700 overflow-hidden">
                                        <div className={`h-full ${mission.completed ? 'bg-emerald-500' : 'bg-amber-600'}`} style={{ width: `${pct}%` }} />
                                    </div>
                                )}
                                {owned.length === 0 ? (
                                    !mission && <p className="text-xs text-stone-300">Conquiste um setor no mapa para ter onde minerar.</p>
                                ) : (fleetAutoRenew || !mission) && (
                                    <div className="flex gap-2">
                                        <select
                                            aria-label={`Setor para ${ship.name}`}
                                            value={target}
                                            onChange={e => fleetAutoRenew
                                                ? fusionLoops.setShipRoute(ship.id, e.target.value || null)
                                                : setTargets(prev => ({ ...prev, [ship.id]: e.target.value }))}
                                            className="flex-1 min-w-0 min-h-[40px] bg-stone-900 border border-stone-700 rounded px-2 text-xs text-stone-100"
                                        >
                                            {fleetAutoRenew && <option value="">Sem rota: fica parada</option>}
                                            {owned.map(s => (
                                                <option key={s.id} value={s.id}>{s.name} ({SPACE_ORES[getMiningSite(s).oreType]?.name}, perigo {HAZARD_LABELS[getMiningSite(s).hazardLevel]})</option>
                                            ))}
                                        </select>
                                        {!fleetAutoRenew && (
                                            <button onClick={() => fusionLoops.dispatchShip(ship.id, target)} disabled={fuel < ship.fuelCostPerMission} className={action}>
                                                Despachar
                                            </button>
                                        )}
                                    </div>
                                )}
                                {preview && site && (
                                    <p data-testid={`preview-${ship.id}`} className="text-xs text-stone-300">
                                        {preview.seconds}s, {preview.ore.toLocaleString('pt-BR')} de {SPACE_ORES[getMiningSite(site).oreType]?.name}
                                        {preview.starlight > 0 && ` e ${preview.starlight} de Luz Estelar`}
                                        {risk > 0 && <span className={risk >= 30 ? 'text-red-400' : 'text-amber-400'}>{`. ${risk}% de chance de voltar só com ${preview.oreIfHit.toLocaleString('pt-BR')}`}</span>}
                                    </p>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}

            <div className="space-y-2">
                <div className="flex justify-between text-xs text-stone-300"><span className="font-bold">Construir nave</span><span>Placas de Aço: {steelPlates.toLocaleString('pt-BR')}</span></div>
                {SHIP_BLUEPRINTS.map(bp => {
                    const locked = bp.id === 'dreadnought' && megTechs !== undefined && !megTechs.includes(DREADNOUGHT_TECH_ID);
                    const stats = assembleShip(bp.id, bp.name, bp.hull, bp.engine, bp.tool);
                    const hazard = Math.round((HULL_PROFILES[bp.hull].hazard - 1) * 100);
                    return (
                        <div key={bp.id} className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 border-t border-stone-700 pt-2">
                            <div className="text-xs text-stone-400">
                                <b className="block text-sm text-stone-100">{bp.name}</b>
                                <span className="block text-stone-300">{HULL_PROFILES[bp.hull].role}</span>
                                <span className="block">Velocidade {stats.speedMultiplier.toLocaleString('pt-BR')}x, carga {stats.cargoCapacity.toLocaleString('pt-BR')}, combustível {stats.fuelCostPerMission}{hazard !== 0 && `, risco ${hazard > 0 ? '+' : ''}${hazard}%`}</span>
                                {bp.goldCost.toLocaleString('pt-BR')} ouro, <span className={steelPlates >= bp.steelCost ? '' : 'text-red-400'}>{bp.steelCost} placas</span>
                            </div>
                            <button
                                onClick={() => fusionLoops.buildShip(bp.id)}
                                disabled={full || locked || steelPlates < bp.steelCost}
                                className={`${action} shrink-0`}
                            >
                                {locked ? 'Pesquise o Casco Hiper-Denso' : full ? 'Frota Cheia' : `Construir ${bp.name}`}
                            </button>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};
