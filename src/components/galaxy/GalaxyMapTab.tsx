import React from 'react';
import { Rocket } from 'lucide-react';
import type { GalaxySector, Spaceship } from '../../engine/types';
import type { FusionLoops } from '../../hooks/useFusionLoops';
import type { GalaxyProjectDefinition } from '../../engine/galaxyProject';
import { WARP_TECH_ID } from '../../engine/rocketRewards';
import { getJumpRange } from '../../engine/sectorRequirements';
import { SPACE_ORES, getMiningSite } from '../../engine/spaceFleet';
import { FuelPanel } from './FuelPanel';
import { GalaxyMap } from './GalaxyMap';
import { GalaxyProjectPanel } from './GalaxyProjectPanel';
import { FleetPanel } from './FleetPanel';

export type ShipPart = 'shields' | 'engine' | 'scanners';

interface GalaxyMapTabProps {
    /** Só os que o jogador já pode ver */
    sectors: GalaxySector[];
    /** Todos: o Projeto Final cita setores ainda ocultos */
    galaxy: GalaxySector[];
    partyPower: number;
    starlightScanner: number;
    spaceship: Spaceship;
    onConquer: (id: string) => void;
    onUpgradeShip: (part: ShipPart) => void;
    fusionLoops?: FusionLoops;
    steelPlates: number;
    megTechs?: string[];
    rocketsLaunched: number;
    onOpenIndustry?: () => void;
    /** Uma etapa do Farol terminou: o jogo conta a história */
    onProjectStage?: (stage: GalaxyProjectDefinition) => void;
}

const PARTS: { id: ShipPart; name: string; effect: string }[] = [
    { id: 'shields', name: 'Escudos', effect: 'Setores perigosos e -15% de risco da Frota' },
    { id: 'engine', name: 'Motor', effect: '+25 ly de alcance' },
    { id: 'scanners', name: 'Scanners', effect: '-10% no Poder exigido' }
];

const num = (v: number) => Math.floor(v).toLocaleString('pt-BR');

const Gauge: React.FC<{ label: string; value: number; max: number; low: number; regen: string }> = ({ label, value, max, low, regen }) => (
    <div className="flex-1 min-w-[130px]" title={regen}>
        <div className="flex justify-between text-xs text-stone-300">
            <span>{label}</span><span className={value < low ? 'text-red-400' : 'text-stone-100'}>{Math.floor(value)}/{max}</span>
        </div>
        <div className="mt-1 h-1.5 bg-stone-700 overflow-hidden">
            <div className={value < low ? 'h-full bg-red-600' : 'h-full bg-amber-600'} style={{ width: `${Math.min(100, (value / Math.max(1, max)) * 100)}%` }} />
        </div>
    </div>
);

const HangarBar: React.FC<React.PropsWithChildren<Pick<GalaxyMapTabProps, 'spaceship' | 'onUpgradeShip'>>> = ({ spaceship, onUpgradeShip, children }) => (
    <section aria-label="Hangar" data-testid="galaxy-hangar" className="bg-stone-800 border border-stone-700 rounded p-3 space-y-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2"><Rocket size={16} aria-hidden /> Hangar</h3>
            <Gauge label="Combustível" value={spaceship.fuel} max={spaceship.maxFuel} low={10} regen="Regenera 5 a cada 5s" />
            <Gauge label="Casco" value={spaceship.hull} max={spaceship.maxHull} low={20} regen="Regenera 2 a cada 5s" />
            <span className="text-xs text-stone-300">Alcance <b className="text-stone-100">{getJumpRange(spaceship)} ly</b></span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {PARTS.map(p => (
                <button
                    key={p.id}
                    onClick={() => onUpgradeShip(p.id)}
                    aria-label={`Melhorar ${p.name}`}
                    className="text-left px-3 py-2 rounded border border-stone-700 bg-stone-900 hover:border-amber-600 transition-colors"
                >
                    <span className="flex justify-between gap-2 text-xs font-bold text-stone-100">
                        <span>{p.name} {spaceship.parts[p.id]}</span>
                        <span className="text-amber-400">{num((spaceship.parts[p.id] + 1) * 5000)} ouro</span>
                    </span>
                    <span className="block text-xs text-stone-400">{p.effect}</span>
                </button>
            ))}
        </div>
        <details>
            <summary className="cursor-pointer text-xs text-stone-300 hover:text-stone-100">Como o combustível é gasto e recuperado</summary>
            <div className="mt-2">{children}</div>
        </details>
    </section>
);

export const GalaxyMapTab: React.FC<GalaxyMapTabProps> = ({
    sectors, galaxy, partyPower, starlightScanner, spaceship, onConquer, onUpgradeShip, fusionLoops, steelPlates, megTechs, rocketsLaunched, onOpenIndustry, onProjectStage
}) => {
    const ships = fusionLoops?.state.ships ?? [];
    const miners: Record<string, number> = {};
    for (const m of fusionLoops?.state.missions ?? []) miners[m.sectorId] = (miners[m.sectorId] ?? 0) + 1;

    const renderMining = (sector: GalaxySector) => {
        if (!fusionLoops) return null;
        const site = getMiningSite(sector);
        const ready = ships.find(s => !s.isBusy && s.fuelCostPerMission <= spaceship.fuel);
        return (
            <div className="space-y-2 text-xs">
                <p className="text-zinc-400">
                    Minério para a Frota: <b className="text-zinc-200">{SPACE_ORES[site.oreType]?.name}</b>, riqueza {site.richnessMultiplier.toLocaleString('pt-BR')}x
                </p>
                {sector.isOwned && (
                    <button
                        type="button"
                        onClick={() => ready && fusionLoops.dispatchShip(ready.id, sector.id)}
                        disabled={!ready}
                        className="w-full min-h-[40px] px-3 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold disabled:bg-zinc-800 disabled:text-zinc-400 disabled:cursor-not-allowed"
                    >
                        {ready ? `Enviar ${ready.name} para minerar`
                            : ships.length === 0 ? 'Construa uma nave para minerar'
                                : ships.every(s => s.isBusy) ? 'Todas as naves estão em missão' : 'Combustível insuficiente'}
                    </button>
                )}
            </div>
        );
    };

    return (
        <div className="p-3 sm:p-4 h-full overflow-y-auto space-y-3">
            <HangarBar spaceship={spaceship} onUpgradeShip={onUpgradeShip}>
                <FuelPanel spaceship={spaceship} hasWarp={megTechs?.includes(WARP_TECH_ID) ?? false} rocketsLaunched={rocketsLaunched} onOpenIndustry={onOpenIndustry} />
            </HangarBar>
            <div data-testid="galaxy-map" className="md:h-[560px] border border-stone-700 rounded overflow-hidden">
                <GalaxyMap
                    sectors={sectors}
                    spaceship={spaceship}
                    partyPower={partyPower}
                    starlightScanner={starlightScanner}
                    megTechs={megTechs}
                    miners={miners}
                    onConquer={sector => onConquer(sector.id)}
                    renderSectorActions={renderMining}
                />
            </div>
            {fusionLoops && (
                <FleetPanel
                    fusionLoops={fusionLoops}
                    sectors={[...sectors].sort((a, b) => a.difficulty - b.difficulty)}
                    fuel={spaceship.fuel}
                    shields={spaceship.parts.shields}
                    steelPlates={steelPlates}
                    megTechs={megTechs}
                    rocketsLaunched={rocketsLaunched}
                />
            )}
            {fusionLoops && (
                <section aria-label="Projeto Final" className="bg-stone-800 border border-stone-700 rounded p-4">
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
                </section>
            )}
        </div>
    );
};
