import React, { useState } from 'react';
import { Flame, Globe, Swords, X } from 'lucide-react';
import type { GalaxySector, Spaceship } from '../../engine/types';
import type { FusionLoops } from '../../hooks/useFusionLoops';
import type { MegFrontier } from '../../hooks/useMegFrontier';
import { isSectorVisible } from '../../engine/galaxy';
import type { GalaxyProjectDefinition } from '../../engine/galaxyProject';
import { computeCosmicCycleSummary, type CosmicCycleSummary } from '../../engine/cosmicCycle';
import { ArmadaPanel } from '../frontier/FrontierPanels';
import { GalaxyMapTab, type ShipPart } from '../galaxy/GalaxyMapTab';
import { StarForgePanel, type StarForgePanelProps } from '../galaxy/StarForgePanel';

export type GalaxyTab = 'map' | 'forge' | 'armada';

interface GalaxyModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialTab?: GalaxyTab;
    galaxy: GalaxySector[];
    onConquer: (id: string) => void;
    partyPower: number;
    starlightUpgrades: Record<string, number>;
    spaceship: Spaceship;
    onUpgradeShip: (part: ShipPart) => void;
    fusionLoops?: FusionLoops;
    industryInventory?: Record<string, number>;
    /** Pesquisas da M.E.G.; sem a lista, nada fica oculto nem travado */
    megTechs?: string[];
    /** Foguetes lançados pela Indústria: cada um melhora a Frota */
    rocketsLaunched?: number;
    megFrontier?: MegFrontier;
    cosmicCycle?: CosmicCycleSummary;
    starForge?: Omit<StarForgePanelProps, 'cosmicCycle'>;
    onOpenIndustry?: () => void;
    onProjectStage?: (stage: GalaxyProjectDefinition) => void;
}

const pct = (v: number) => `+${Math.round(v * 100)}%`;

export const GalaxyModal: React.FC<GalaxyModalProps> = ({
    isOpen, onClose, initialTab = 'map', galaxy, onConquer, partyPower, starlightUpgrades, spaceship, onUpgradeShip,
    fusionLoops, industryInventory, megTechs, rocketsLaunched = 0, megFrontier, cosmicCycle, starForge, onOpenIndustry, onProjectStage
}) => {
    const [tab, setTab] = useState<GalaxyTab>(initialTab);

    if (!isOpen || !galaxy) return null;

    const summary = cosmicCycle ?? computeCosmicCycleSummary({
        galaxy, megTechs, ships: fusionLoops?.state.ships, missions: fusionLoops?.state.missions
    });
    const tabs = [
        { id: 'map' as const, label: 'Mapa & Frota', icon: Globe, show: true },
        { id: 'forge' as const, label: 'Forja Estelar', icon: Flame, show: Boolean(starForge) },
        { id: 'armada' as const, label: 'Armada', icon: Swords, show: Boolean(megFrontier) }
    ].filter(t => t.show);

    return (
        <div data-place="eternity" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-2 sm:p-4 tabular-nums">
            <div className="bg-stone-900 border border-stone-700 rounded w-full max-w-6xl h-[92vh] flex flex-col relative overflow-hidden">
                <div className="flex items-center justify-between gap-3 px-4 pt-3 bg-stone-900">
                    <h2 className="text-xl font-bold text-stone-100">Galáxia</h2>
                    <button aria-label="Fechar" onClick={onClose} className="p-2 text-stone-400 hover:text-stone-100 transition-colors">
                        <X size={22} />
                    </button>
                </div>
                <div role="tablist" aria-label="Galáxia" className="flex gap-1 px-2 sm:px-4 border-b border-stone-700 overflow-x-auto">
                    {tabs.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            role="tab"
                            aria-selected={tab === id}
                            data-testid={`galaxy-tab-${id}`}
                            onClick={() => setTab(id)}
                            className={`flex items-center gap-2 min-h-[44px] px-3 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${tab === id ? 'border-amber-600 text-stone-100' : 'border-transparent text-stone-400 hover:text-stone-100'}`}
                        >
                            <Icon size={16} aria-hidden className="hidden sm:block" /> {label}
                        </button>
                    ))}
                </div>

                <div data-testid="galaxy-buffs-bar" className="px-4 py-2 bg-stone-950 border-b border-stone-700 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-300">
                    <span>Setores <b className="text-stone-100">{summary.sectorsOwned}/{summary.totalSectors}</b></span>
                    <span>Dano <b className="text-stone-100">{pct(summary.buffs.damageBonus)}</b></span>
                    <span>Ouro <b className="text-stone-100">{pct(summary.buffs.goldBonus)}</b></span>
                    <span>XP <b className="text-stone-100">{pct(summary.buffs.xpBonus)}</b></span>
                    <span>Fábrica <b className="text-stone-100">{pct(summary.buffs.miningSpeedBonus)}</b></span>
                </div>

                <div className="flex-1 min-h-0">
                    {tab === 'forge' && starForge ? (
                        <div className="p-4 sm:p-6 h-full overflow-y-auto"><StarForgePanel {...starForge} cosmicCycle={summary} /></div>
                    ) : tab === 'armada' && megFrontier ? (
                        <div className="p-4 sm:p-6 h-full overflow-y-auto"><ArmadaPanel frontier={megFrontier} /></div>
                    ) : (
                        <GalaxyMapTab
                            sectors={megTechs ? galaxy.filter(s => isSectorVisible(s, megTechs)) : galaxy}
                            galaxy={galaxy}
                            partyPower={partyPower}
                            starlightScanner={starlightUpgrades['galaxy_scanner'] || 0}
                            spaceship={spaceship}
                            onConquer={onConquer}
                            onUpgradeShip={onUpgradeShip}
                            fusionLoops={fusionLoops}
                            steelPlates={Math.floor(industryInventory?.steel_plate || 0)}
                            megTechs={megTechs}
                            rocketsLaunched={rocketsLaunched}
                            onOpenIndustry={onOpenIndustry}
                            onProjectStage={onProjectStage}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};
