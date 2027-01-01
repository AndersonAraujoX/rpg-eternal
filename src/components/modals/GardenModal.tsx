import { rarityLabel } from '../../utils/labels';
import React, { useState, useEffect } from 'react';
import { X, Sprout, Lock, Zap } from 'lucide-react';
import type { GardenPlot, SeedType, Resources, Rune, Item } from '../../engine/types';
import { SEEDS } from '../../engine/types';
import { plantSeed, harvestPlot, unlockPlot, UNLOCK_COSTS, tickGarden, SEED_HERBS } from '../../engine/garden';

interface GardenModalProps {
    isOpen: boolean;
    onClose: () => void;
    plots: GardenPlot[];
    setPlots: (plots: GardenPlot[]) => void;
    resources: Resources;
    setResources: React.Dispatch<React.SetStateAction<Resources>>;
    gold: number;
    setGold: (g: number) => void;
    gardenSpeedMult?: number;
    // ── Sinergia L5-1: Void Overgrowth ─────────────────────────────
    voidOvergrowthActive?: boolean;
    setVoidOvergrowthActive?: (v: boolean) => void;
    voidHarvestRuneFragments?: boolean;
    voidHarvestRareMinerals?: boolean;
    onVoidHarvest?: (runeFragment: Rune, rareMaterial: Item) => void;
    onHerbHarvested?: (herbId: string, amount: number) => void;
    /** Posto de trabalho do Jardim */
    children?: React.ReactNode;
    embedded?: boolean;
}

export const GardenModal: React.FC<GardenModalProps> = ({
    isOpen, onClose, plots, setPlots, resources, setResources, gold, setGold,
    gardenSpeedMult = 1.0,
    voidOvergrowthActive = false,
    setVoidOvergrowthActive,
    voidHarvestRuneFragments = false,
    voidHarvestRareMinerals = false,
    onVoidHarvest,
    onHerbHarvested,
    children,
    embedded = false,
}) => {
    const [selectedSeed, setSelectedSeed] = useState<SeedType>('moonleaf');
    const [lastVoidReward, setLastVoidReward] = useState<string | null>(null);

    // Multiplicador de tempo: Void Overgrowth dobra o tempo de maturação (reduz velocidade)
    const effectiveSpeedMult = voidOvergrowthActive
        ? gardenSpeedMult / 2.0  // metade da velocidade = tempo dobrado
        : gardenSpeedMult;

    useEffect(() => {
        if (!isOpen) return;
        const interval = setInterval(() => {
            setPlots(tickGarden(plots, Date.now(), effectiveSpeedMult));
        }, 1000);
        return () => clearInterval(interval);
    }, [isOpen, plots, setPlots, effectiveSpeedMult]);

    if (!isOpen) return null;

    const handlePlant = (index: number) => {
        const { newPlots, cost, success } = plantSeed(plots, index, selectedSeed, gold);
        if (success) {
            setPlots(newPlots);
            setGold(gold - cost);
        }
    };

    const handleHarvest = (index: number) => {
        const harvestedSeed = plots[index]?.seed;
        const { newPlots, yieldAmount, success } = harvestPlot(plots, index);
        if (success) {
            setPlots(newPlots);
            setResources(prev => ({ ...prev, herbs: (prev.herbs || 0) + yieldAmount }));
            if (harvestedSeed && onHerbHarvested) {
                const herb = SEED_HERBS[harvestedSeed];
                if (herb) onHerbHarvested(herb.id, yieldAmount);
            }

            // ── Sinergia L5-1: Void Overgrowth — recompensas especiais ──
            if (voidOvergrowthActive && (voidHarvestRuneFragments || voidHarvestRareMinerals)) {
                // Gerar fragmento de Runa de tier alto (Épico ou Lendário)
                const rarities: Array<'epic' | 'legendary'> = ['epic', 'epic', 'legendary'];
                const rarity = rarities[Math.floor(Math.random() * rarities.length)];
                const runeFragment: Rune = {
                    id: `void-rune-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                    name: `Fragmento Rúnico do Vazio`,
                    stat: 'attack',
                    value: rarity === 'legendary' ? 25 : 15,
                    emoji: '☢️',
                    rarity,
                    description: `Fragmento Rúnico corrompido pelo Vazio. ${rarity === 'legendary' ? 'LENDÁRIO!' : 'Épico.'}`,
                };

                // Gerar minério raro para a Forja
                const mineralItem: Item = {
                    id: `void-mineral-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                    name: 'Minério do Vazio',
                    type: 'material',
                    rarity: 'epic',
                    value: 500,
                    emoji: '🌑',
                };

                if (onVoidHarvest) {
                    onVoidHarvest(runeFragment, mineralItem);
                }

                setLastVoidReward(`Colheita do Vazio! +${runeFragment.name} (${rarityLabel(rarity)}) & Minério do Vazio!`);
                setTimeout(() => setLastVoidReward(null), 4000);

                // Desativar Void Overgrowth após a colheita
                if (setVoidOvergrowthActive) {
                    setVoidOvergrowthActive(false);
                }
            }
        }
    };

    const handleUnlock = (index: number) => {
        const { newPlots, cost, success } = unlockPlot(plots, index, gold);
        if (success) {
            setPlots(newPlots);
            setGold(gold - cost);
        }
    };

    const content = (
        <div className={embedded ? 'w-full relative' : `bg-stone-900 border rounded p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto relative ${voidOvergrowthActive ? 'border-amber-600' : 'border-stone-700'}`}>
            {!embedded && (
                <button aria-label="Fechar" onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-stone-100"><X size={24} /></button>
            )}

                <h2 className={`text-2xl font-bold text-stone-100 mb-4 flex items-center gap-2
                    ${voidOvergrowthActive
                        ? ''
                        : ''}`}>
                    {voidOvergrowthActive ? <Zap className="text-stone-200" /> : <Sprout className="text-emerald-400" />}
                    {voidOvergrowthActive ? 'O Jardim Corrompido' : 'O Grande Jardim'}
                </h2>

                {/* Void Overgrowth Status Banner */}
                {voidOvergrowthActive && (
                    <div className="mb-4 p-3 bg-stone-900 border border-stone-700 rounded">
                        <div className="flex items-center gap-2 text-stone-200 font-bold text-sm mb-1">
                            <Zap size={14} />
                            <span>CRESCIMENTO DO VAZIO ATIVO</span>
                        </div>
                        <p className="text-xs text-stone-200">
                            O Vazio corrompeu o solo! A maturação está <span className="text-red-400 font-bold">2x mais lenta</span>,
                            mas a próxima colheita garantirá um <span className="text-yellow-400 font-bold">Fragmento Rúnico</span> e um
                            <span className="text-stone-200 font-bold"> Minério do Vazio</span>.
                        </p>
                    </div>
                )}

                {/* Void Harvest Reward Notification */}
                {lastVoidReward && (
                    <div className="mb-4 p-3 bg-stone-900 border border-amber-600 rounded">
                        <p className="text-stone-200 text-sm font-bold text-center">{lastVoidReward}</p>
                    </div>
                )}

                {children}

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Seed Selector */}
                    <div className="bg-stone-800 p-4 rounded border border-stone-700 col-span-1">
                        <h3 className="text-lg font-bold text-stone-100 mb-4">Bolsa de Sementes</h3>
                        <div className="space-y-3">
                            {(Object.keys(SEEDS) as SeedType[]).map((seedKey) => {
                                const seed = SEEDS[seedKey];
                                return (
                                    <button
                                        key={seed.id}
                                        onClick={() => setSelectedSeed(seed.id)}
                                        className={`w-full p-3 rounded border text-left transition-colors flex items-center gap-3 ${selectedSeed === seed.id ? 'bg-stone-900 border-emerald-500' : 'bg-stone-800 border-stone-700 hover:border-stone-600'}`}
                                    >
                                        <div className="text-2xl">{seed.emoji}</div>
                                        <div>
                                            <div className="font-bold text-stone-200">{seed.name}</div>
                                            <div className="text-xs text-yellow-400">{seed.cost} Ouro</div>
                                            {voidOvergrowthActive && (
                                                <div className="text-xs text-stone-200 mt-0.5">
                                                    {Math.round(seed.growthTime * 2)}s (Vazio)
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="mt-6 p-3">
                            <div className="text-xs text-stone-400 tabular-nums">RECURSOS</div>
                            <div className="flex justify-between items-center mt-1">
                                <span className="text-emerald-400">Ervas: {resources.herbs}</span>
                                <span className="text-yellow-400">Ouro {gold}</span>
                            </div>
                        </div>
                    </div>

                    {/* Garden Grid */}
                    <div className="col-span-3 grid grid-cols-3 gap-4">
                        {plots.map((plot, i) => {
                            if (!plot.unlocked) {
                                return (
                                    <div key={i} className="aspect-square bg-stone-950 rounded border-2 border-dashed border-stone-700 flex flex-col items-center justify-center p-4 group relative overflow-hidden">
                                        <Lock className="text-stone-400 mb-2" size={32} />
                                        <div className="text-stone-400 font-bold mb-2">Canteiro Bloqueado</div>
                                        <button
                                            onClick={() => handleUnlock(i)}
                                            className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold rounded transition-colors"
                                        >
                                            Liberar ({UNLOCK_COSTS[i]}g)
                                        </button>
                                    </div>
                                );
                            }

                            return (
                                <div key={i} className={`aspect-square rounded border relative overflow-hidden flex flex-col items-center justify-center group hover:opacity-90 transition-colors
                                    ${voidOvergrowthActive
                                        ? 'bg-stone-900 border-stone-700'
                                        : 'bg-stone-800 border-stone-700 hover:bg-stone-800'}`}>
                                    {plot.seed ? (
                                        <>
                                            {/* Growth Bar */}
                                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-stone-700">
                                                <div
                                                    className={`h-full transition-all duration-1000 ${plot.growth >= 100
                                                ? 'bg-emerald-500' : 'bg-amber-600'}`}
                                                    style={{ width: `${plot.growth}%` }}
                                                />
                                            </div>

                                            {/* Plant Visual */}
                                            <div className="text-5xl mb-2 transform transition-transform" style={{ transform: `scale(${0.5 + (plot.growth / 200)})` }}>
                                                {voidOvergrowthActive
                                                    ? (plot.growth >= 100 ? '🌑' : '☢️')
                                                    : (plot.growth >= 100 ? SEEDS[plot.seed].emoji : '🌱')}
                                            </div>

                                            <div className={`text-xs tabular-nums mb-2 ${voidOvergrowthActive ? 'text-stone-200' : 'text-stone-400'}`}>
                                                {plot.growth >= 100 ? (voidOvergrowthActive ? 'Corrompida!' : 'Pronta!') : `${Math.floor(plot.growth)}%`}
                                            </div>

                                            {plot.growth >= 100 ? (
                                                <button
                                                    onClick={() => handleHarvest(i)}
                                                    className={`px-4 py-1 text-xs font-bold rounded bg-amber-600 hover:bg-amber-500 text-stone-950`}
                                                >
                                                    {voidOvergrowthActive ? 'Colher' : 'Colher'}
                                                </button>
                                            ) : (
                                                <div className={`text-[10px] ${voidOvergrowthActive ? 'text-stone-300' : 'text-stone-400'}`}>
                                                    {voidOvergrowthActive ? 'Corrompendo...' : 'Crescendo...'}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <div className="w-16 h-16 rounded-full border-2 border-dashed border-stone-600 flex items-center justify-center mb-2">
                                                <div className="w-12 h-12 bg-stone-700 rounded-full" />
                                            </div>
                                            <button
                                                onClick={() => handlePlant(i)}
                                                disabled={gold < SEEDS[selectedSeed].cost}
                                                className={`px-3 py-1 text-xs font-bold rounded transition-colors ${gold >= SEEDS[selectedSeed].cost ? 'bg-amber-600 hover:bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-500 cursor-not-allowed'}`}
                                            >
                                                Plantar {SEEDS[selectedSeed].name.replace('Semente de ', '')}
                                            </button>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="town" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 tabular-nums">
            {content}
        </div>
    );
};
