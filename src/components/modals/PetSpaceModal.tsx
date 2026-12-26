import React, { useState } from 'react';
import { Heart, Sword, Shield, Star, Zap, PawPrint, TrendingUp, RefreshCw, Coins } from 'lucide-react';
import type { Pet } from '../../engine/types';
import type { BackroomsResources } from '../../engine/backrooms';
import type { FusionLoops } from '../../hooks/useFusionLoops';
import { getLiveGenomes, REINFORCE_ANOMALY_COST, STABILIZE_SEDATIVE_COST } from '../../hooks/useFusionLoops';
import { CATALOG_GENES, GENE_ANOMALY_COST, calculateSiteStability, type GeneClassification } from '../../engine/geneHacking';
import { SEDATIVE_ITEM_ID } from '../../engine/containmentBreach';
import { formatNumber } from '../../utils';

interface PetSpaceModalProps {
    isOpen: boolean;
    onClose: () => void;
    pets: Pet[];
    gold: number;
    souls: number;
    autoFeedPets?: boolean;
    onToggleAutoFeed?: () => void;
    onFeedGold: (petId: string) => void;
    onFeedSouls: (petId: string) => void;
    onAssignPet: (petId: string, assignment: 'combat' | 'industry' | 'expedition') => void;
    onBreed: () => void;
    fusionLoops?: FusionLoops;
    backroomsResources?: BackroomsResources;
    industryInventory?: Record<string, number>;
}

const CONTAINMENT_BADGE_STYLE: Record<GeneClassification, string> = {
    Safe: 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300',
    Euclid: 'bg-amber-950/60 border-amber-500/60 text-amber-300',
    Keter: 'bg-red-950/60 border-red-500/60 text-red-300',
};

const RARITY_STYLE: Record<string, string> = {
    legendary: 'text-orange-400 border-orange-600 bg-orange-950/30',
    chimera: 'text-fuchsia-400 border-fuchsia-600 bg-fuchsia-950/30',
    epic: 'text-purple-400 border-purple-600 bg-purple-950/30',
    rare: 'text-blue-400 border-blue-600 bg-blue-950/30',
    common: 'text-gray-400 border-gray-600 bg-gray-800',
};

export const PetSpaceModal: React.FC<PetSpaceModalProps> = ({
    isOpen, onClose, pets, gold, souls, autoFeedPets = false, onToggleAutoFeed, onFeedGold, onFeedSouls, onAssignPet, onBreed,
    fusionLoops, backroomsResources, industryInventory
}) => {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'details' | 'genes'>('details');
    if (!isOpen) return null;

    const pet = selectedId ? (pets.find(p => p.id === selectedId) ?? pets[0]) : pets[0];
    const genome = pet && fusionLoops ? fusionLoops.state.petGenomes[pet.id] : undefined;
    const anomalyParts = backroomsResources?.anomalyParts ?? 0;
    const panaceaCount = industryInventory?.['panacea_pill'] ?? 0;
    const sedativeCount = industryInventory?.[SEDATIVE_ITEM_ID] ?? 0;
    const canStabilize = Boolean(genome && genome.stability < 100 && (panaceaCount >= 1 || sedativeCount >= STABILIZE_SEDATIVE_COST));
    const canReinforce = Boolean(fusionLoops && anomalyParts >= REINFORCE_ANOMALY_COST && fusionLoops.state.reinforcement < 50);

    // Aggregate stats from all pets (uses Stats object)
    const totalStats = pets.reduce((acc, p) => {
        acc.attack = (acc.attack || 0) + (p.stats?.attack || 0);
        acc.maxHp = (acc.maxHp || 0) + (p.stats?.maxHp || 0);
        acc.defense = (acc.defense || 0) + (p.stats?.defense || 0);
        acc.magic = (acc.magic || 0) + (p.stats?.magic || 0);
        return acc;
    }, {} as Record<string, number>);

    return (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4">
            <div className="bg-gray-900 border-2 border-purple-700/60 rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="p-4 bg-gradient-to-r from-purple-950/50 to-gray-900 border-b border-purple-800/40 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <h2 className="text-xl font-bold text-purple-300 flex items-center gap-2">
                            <PawPrint className="w-6 h-6" /> Espaço Pet
                            <span className="text-sm text-gray-400 font-normal">({pets.length} pets)</span>
                        </h2>
                        {onToggleAutoFeed && (
                            <button
                                onClick={onToggleAutoFeed}
                                className={`px-2.5 py-1 rounded text-[10px] font-bold border transition-all flex items-center gap-1 ${
                                    autoFeedPets
                                        ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                                        : 'bg-gray-800 border-gray-700 text-gray-400'
                                }`}
                                title="Alimentação Automática (-100 Ouro/s)"
                            >
                                <Zap size={11} className={autoFeedPets ? 'text-emerald-400' : ''} />
                                Auto-Feed: {autoFeedPets ? 'ON' : 'OFF'}
                            </button>
                        )}
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-lg font-bold">×</button>
                </div>

                <div className="flex overflow-hidden" style={{ maxHeight: '70vh' }}>
                    {/* Pet list */}
                    <div className="w-40 border-r border-gray-800 overflow-y-auto overflow-x-hidden custom-scroll p-2 space-y-1 shrink-0">
                        {pets.length === 0 && (
                            <p className="text-gray-600 text-xs text-center p-4">Sem pets</p>
                        )}
                        {pets.map(p => (
                            <button
                                key={p.id}
                                onClick={() => setSelectedId(p.id)}
                                className={`w-full p-2 rounded border text-left transition-all ${p.id === (selectedId ?? pets[0]?.id)
                                    ? 'border-purple-500 bg-purple-900/30'
                                    : `${RARITY_STYLE[p.rarity] || RARITY_STYLE.common} hover:brightness-110`
                                    }`}
                            >
                                <div className="text-xl text-center">{p.emoji || '🐾'}</div>
                                <div className="text-xs font-bold text-white truncate">{p.name}</div>
                                <div className="text-[10px] text-gray-400">Lv{p.level} · {p.rarity} {p.element ? `· ${p.element.toUpperCase()}` : ''}</div>
                                {p.assignment && p.assignment !== 'combat' && (
                                    <div className="text-[9px] text-orange-400 bg-black/45 px-1 py-0.5 rounded text-center mt-1 font-bold">
                                        {p.assignment === 'industry' ? '🏭 Indústria' : '🗺️ Expedição'}
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Detail + aggregate */}
                    <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scroll p-4 space-y-4">
                        {/* Internal Section Tabs */}
                        <div className="flex gap-2 border-b border-gray-800 pb-2">
                            <button
                                type="button"
                                onClick={() => setActiveTab('details')}
                                className={`px-3 py-1 rounded text-xs font-bold border transition-all ${
                                    activeTab === 'details'
                                        ? 'bg-purple-700 border-purple-500 text-white'
                                        : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
                                }`}
                            >
                                🐾 Detalhes
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('genes')}
                                className={`px-3 py-1 rounded text-xs font-bold border transition-all ${
                                    activeTab === 'genes'
                                        ? 'bg-cyan-700 border-cyan-500 text-white'
                                        : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
                                }`}
                            >
                                🧬 Gene-Hacking
                            </button>
                        </div>

                        {activeTab === 'genes' ? (
                            <div className="space-y-3">
                                {!fusionLoops ? (
                                    <div className="bg-gray-800/60 border border-gray-700 rounded-lg p-4 text-center text-xs text-gray-400">
                                        Laboratório de Gene-Hacking indisponível.
                                    </div>
                                ) : !pet ? (
                                    <div className="bg-gray-800/60 border border-gray-700 rounded-lg p-6 text-center text-xs text-gray-400">
                                        Selecione ou invoque um pet para modificar seu genoma.
                                    </div>
                                ) : (
                                    <>
                                        {/* Genome Summary */}
                                        <div className="bg-gray-800/80 border border-gray-700 rounded-lg p-3 space-y-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-2xl">{pet.emoji || '🐾'}</span>
                                                    <div>
                                                        <div className="font-bold text-white text-sm">{pet.name}</div>
                                                        <div className="text-[10px] text-gray-400 font-mono">
                                                            Peças de Anomalia: {anomalyParts} · Reforço: {fusionLoops.state.reinforcement}/50 · Sítio: {Math.round(calculateSiteStability(getLiveGenomes(fusionLoops.state, pets), fusionLoops.state.reinforcement))}% estável
                                                        </div>
                                                    </div>
                                                </div>
                                                <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${CONTAINMENT_BADGE_STYLE[genome?.containmentClass ?? 'Safe']}`}>
                                                    {genome?.containmentClass ?? 'Safe'}
                                                </span>
                                            </div>

                                            <div>
                                                <div className="flex justify-between text-[11px] mb-1">
                                                    <span className="text-gray-400">Estabilidade</span>
                                                    <span className="font-mono font-bold text-white">
                                                        {Math.round(genome?.stability ?? 100)}%
                                                    </span>
                                                </div>
                                                <div className="h-2 bg-gray-900 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full transition-all ${
                                                            (genome?.stability ?? 100) <= 30
                                                                ? 'bg-red-500'
                                                                : (genome?.stability ?? 100) <= 60
                                                                    ? 'bg-amber-500'
                                                                    : 'bg-emerald-500'
                                                        }`}
                                                        style={{ width: `${Math.max(0, Math.min(100, genome?.stability ?? 100))}%` }}
                                                    />
                                                </div>
                                                {genome?.isBreached && (
                                                    <div className="text-[11px] text-red-400 font-bold mt-1">
                                                        🚨 Em Brecha de Contenção! Estabilize antes de injetar novos genes.
                                                    </div>
                                                )}
                                            </div>

                                            {/* Spliced Genes List */}
                                            <div className="text-[10px] text-gray-400 uppercase font-bold pt-1">Genes Ativos</div>
                                            {genome && genome.splicedGenes.length > 0 ? (
                                                <div className="flex flex-wrap gap-1.5">
                                                    {genome.splicedGenes.map(g => (
                                                        <span
                                                            key={g.id}
                                                            className={`px-2 py-0.5 rounded border text-[10px] font-bold ${CONTAINMENT_BADGE_STYLE[g.classification]}`}
                                                        >
                                                            {g.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-xs text-gray-500 italic">Nenhum gene injetado.</div>
                                            )}

                                            {/* Genome Actions */}
                                            <div className="grid grid-cols-3 gap-2 pt-2">
                                                <button
                                                    type="button"
                                                    disabled={!canStabilize}
                                                    onClick={() => fusionLoops.stabilizePet(pet.id)}
                                                    className="py-1.5 px-2 rounded text-[11px] font-bold border border-emerald-600/60 bg-emerald-900/40 text-emerald-200 hover:bg-emerald-800/60 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                                >
                                                    Estabilizar
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={!genome || genome.splicedGenes.length === 0}
                                                    onClick={() => fusionLoops.purgeGenes(pet.id)}
                                                    className="py-1.5 px-2 rounded text-[11px] font-bold border border-red-600/60 bg-red-900/40 text-red-200 hover:bg-red-800/60 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                                >
                                                    Purgar Genes
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={!canReinforce}
                                                    onClick={() => fusionLoops.reinforceContainment()}
                                                    className="py-1.5 px-2 rounded text-[11px] font-bold border border-cyan-600/60 bg-cyan-900/40 text-cyan-200 hover:bg-cyan-800/60 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                                >
                                                    Reforçar ({REINFORCE_ANOMALY_COST})
                                                </button>
                                            </div>
                                            <div className="text-[10px] text-gray-500">
                                                Estabilizar usa 1 Pílula Panaceia ({panaceaCount}) ou {STABILIZE_SEDATIVE_COST} Sedativos ({sedativeCount}).
                                            </div>
                                        </div>

                                        {/* Gene Catalog */}
                                        <div className="space-y-2">
                                            <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Catálogo de Genes</div>
                                            {Object.values(CATALOG_GENES).map(gene => {
                                                const cost = GENE_ANOMALY_COST[gene.classification];
                                                const alreadySpliced = Boolean(genome?.splicedGenes.some(g => g.id === gene.id));
                                                const canSplice = !alreadySpliced && !genome?.isBreached && anomalyParts >= cost;

                                                return (
                                                    <div key={gene.id} className="bg-gray-800/70 border border-gray-700 rounded-lg p-2.5 flex items-center justify-between gap-2">
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                                <span className="text-xs font-bold text-white">{gene.name}</span>
                                                                <span className={`px-1.5 py-0.2 rounded border text-[9px] font-bold uppercase ${CONTAINMENT_BADGE_STYLE[gene.classification]}`}>
                                                                    {gene.classification}
                                                                </span>
                                                            </div>
                                                            <p className="text-[10px] text-gray-400 mt-0.5">{gene.description}</p>
                                                            <div className="text-[10px] font-mono text-gray-500 mt-0.5">
                                                                Custo: {cost} Peças · Estabilidade: -{gene.stabilityCost}
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            disabled={!canSplice}
                                                            onClick={() => fusionLoops.spliceGene(pet.id, gene.id)}
                                                            className="px-2.5 py-1.5 rounded text-[11px] font-bold border border-cyan-500/60 bg-cyan-800/60 text-cyan-100 hover:bg-cyan-700 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 transition-all"
                                                        >
                                                            {alreadySpliced ? 'Injetado' : 'Injetar'}
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </>
                                )}
                            </div>
                        ) : (
                        <>
                        {/* Selected pet detail */}
                        {pet ? (
                            <div className={`p-3 rounded-lg border ${RARITY_STYLE[pet.rarity] || RARITY_STYLE.common}`}>
                                <div className="flex items-start gap-3">
                                    <span className="text-4xl">{pet.emoji || '🐾'}</span>
                                    <div className="flex-1">
                                        <div className="font-bold text-white text-base">{pet.name}</div>
                                        <div className="text-xs text-gray-400">{pet.rarity} · Nível {pet.level} {pet.element ? `· Elemento: ${pet.element.toUpperCase()}` : ''}</div>
                                        {pet.bonus && <div className="text-xs text-green-400 mt-0.5">{pet.bonus}</div>}
                                        {pet.assignment && pet.assignment !== 'combat' && (
                                            <div className="text-xs font-bold text-orange-400 mt-0.5">
                                                Atribuição: {pet.assignment === 'industry' ? '🏭 Indústria' : '🗺️ Expedição'}
                                            </div>
                                        )}
                                        {/* XP bar */}
                                        <div className="mt-1.5 h-1.5 bg-gray-700 rounded-full overflow-hidden w-full">
                                            <div
                                                className="h-full bg-purple-500 transition-all"
                                                style={{ width: `${Math.min(100, (pet.xp / pet.maxXp) * 100)}%` }}
                                            />
                                        </div>
                                        <div className="text-[10px] text-gray-500 mt-0.5">{formatNumber(pet.xp)}/{formatNumber(pet.maxXp)} XP</div>
                                    </div>
                                </div>

                                {/* Pet stats */}
                                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                                    {[
                                        { label: 'ATQ', val: pet.stats.attack, icon: '⚔️' },
                                        { label: 'HP', val: pet.stats.maxHp, icon: '❤️' },
                                        { label: 'DEF', val: pet.stats.defense, icon: '🛡️' },
                                        { label: 'MAG', val: pet.stats.magic, icon: '✨' },
                                    ].map(({ label, val, icon }) => (
                                        <div key={label} className="flex items-center gap-1 text-gray-300">
                                            <span>{icon}</span> {label}: <span className="text-white font-bold ml-auto">{formatNumber(val || 0)}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Feed buttons */}
                                <div className="mt-3 flex gap-2">
                                    <button
                                        onClick={() => onFeedGold(pet.id)}
                                        disabled={gold < 100}
                                        className="flex-1 py-1.5 text-xs font-bold rounded border border-yellow-700/60 bg-yellow-900/30 text-yellow-300 hover:bg-yellow-900/60 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1 transition-all"
                                    >
                                        <Coins className="w-3 h-3" /> 100 Ouro
                                    </button>
                                    <button
                                        onClick={() => onFeedSouls(pet.id)}
                                        disabled={souls < 100}
                                        className="flex-1 py-1.5 text-xs font-bold rounded border border-purple-700/60 bg-purple-900/30 text-purple-300 hover:bg-purple-900/60 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1 transition-all"
                                    >
                                        <Star className="w-3 h-3" /> 100 Almas (×3 XP)
                                    </button>
                                </div>

                                {/* Special Assignment */}
                                <div className="mt-3 bg-black/40 p-2.5 rounded-lg border border-gray-800 space-y-2">
                                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Designação Especial</div>
                                    <div className="grid grid-cols-3 gap-2">
                                        <button
                                            onClick={() => onAssignPet(pet.id, 'combat')}
                                            className={`py-1 rounded text-xs font-bold border transition-all ${(!pet.assignment || pet.assignment === 'combat')
                                                ? 'bg-red-950/40 border-red-500 text-red-300'
                                                : 'bg-stone-900/60 border-stone-850 text-stone-400 hover:text-stone-300'
                                            }`}
                                        >
                                            ⚔️ Combate
                                        </button>
                                        <button
                                            onClick={() => onAssignPet(pet.id, 'industry')}
                                            className={`py-1 rounded text-xs font-bold border transition-all ${pet.assignment === 'industry'
                                                ? 'bg-orange-950/40 border-orange-500 text-orange-300'
                                                : 'bg-stone-900/60 border-stone-850 text-stone-400 hover:text-stone-300'
                                            }`}
                                            title="Requer elemento FOGO para bônus de velocidade"
                                        >
                                            🏭 Indústria
                                        </button>
                                        <button
                                            onClick={() => onAssignPet(pet.id, 'expedition')}
                                            className={`py-1 rounded text-xs font-bold border transition-all ${pet.assignment === 'expedition'
                                                ? 'bg-amber-950/40 border-amber-500 text-amber-300'
                                                : 'bg-stone-900/60 border-stone-850 text-stone-400 hover:text-stone-300'
                                            }`}
                                            title="Raros/Chimeras reduzem tempo e aumentam Mithril"
                                        >
                                            🗺️ Expedição
                                        </button>
                                    </div>
                                    {pet.assignment === 'industry' && pet.element !== 'fire' && (
                                        <div className="text-[9px] text-orange-500 text-center font-bold">
                                            ⚠️ Este pet não é do elemento Fogo! Não dará bônus de velocidade na Indústria.
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center text-gray-600 py-8">
                                <PawPrint className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                <p className="text-sm">Sem pets. Invoque na Taverna!</p>
                            </div>
                        )}

                        {/* Aggregate bonuses */}
                        {pets.length > 0 && (
                            <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
                                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Bônus Total de Todos os Pets</div>
                                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                                    {[
                                        { label: 'Ataque', val: totalStats.attack, icon: <Sword className="w-3 h-3 text-red-400" /> },
                                        { label: 'Vida', val: totalStats.maxHp, icon: <Heart className="w-3 h-3 text-pink-400" /> },
                                        { label: 'Defesa', val: totalStats.defense, icon: <Shield className="w-3 h-3 text-blue-400" /> },
                                        { label: 'Magia', val: totalStats.magic, icon: <Zap className="w-3 h-3 text-purple-400" /> },
                                    ].map(({ label, val, icon }) => (
                                        <div key={label} className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-1 text-gray-300">{icon} {label}</div>
                                            <span className="font-bold text-white">{val ? `+${formatNumber(val)}` : '—'}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-2 text-[10px] text-gray-600 text-center">
                                    <TrendingUp className="w-3 h-3 inline mr-1" />
                                    Aplicado passivamente ao grupo
                                </div>
                            </div>
                        )}

                        {/* Fusion button */}
                        {pets.length >= 2 && (
                            <button
                                onClick={onBreed}
                                className="w-full py-2 rounded-lg bg-purple-800 hover:bg-purple-700 text-white font-bold text-sm flex items-center justify-center gap-2 border border-purple-600 transition-all hover:scale-105"
                            >
                                <RefreshCw className="w-4 h-4" /> Abrir Fusão de Pets
                            </button>
                        )}
                        </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
