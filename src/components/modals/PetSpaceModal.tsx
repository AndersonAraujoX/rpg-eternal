import { elementLabel, petBonusLabel, rarityLabel } from '../../utils/labels';
import { UiIcon } from '../common/UiIcon';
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
    embedded?: boolean;
    forcedTab?: 'details' | 'genes';
}

const CONTAINMENT_BADGE_STYLE: Record<GeneClassification, string> = {
    Safe: 'bg-stone-900 border-stone-700 text-emerald-400',
    Euclid: 'bg-stone-900 border-yellow-700 text-yellow-400',
    Keter: 'bg-red-950 border-red-800 text-red-400',
};

const RARITY_STYLE: Record<string, string> = {
    legendary: 'text-orange-400 border-orange-600 bg-orange-950/30',
    chimera: 'text-fuchsia-400 border-fuchsia-600 bg-fuchsia-950/30',
    epic: 'text-purple-400 border-purple-600 bg-purple-950/30',
    rare: 'text-blue-400 border-blue-600 bg-blue-950/30',
    common: 'text-stone-400 border-stone-600 bg-stone-800',
};

export const PetSpaceModal: React.FC<PetSpaceModalProps> = ({
    isOpen, onClose, pets, gold, souls, autoFeedPets = false, onToggleAutoFeed, onFeedGold, onFeedSouls, onAssignPet, onBreed,
    fusionLoops, backroomsResources, industryInventory, embedded = false, forcedTab
}) => {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [internalTab, setInternalTab] = useState<'details' | 'genes'>('details');
    if (!isOpen) return null;

    const activeTab = forcedTab ?? internalTab;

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

    const content = (
        <div className={embedded ? 'bg-stone-900 border border-stone-700 rounded w-full overflow-hidden' : 'bg-stone-900 border-2 border-stone-700 rounded w-full max-w-2xl overflow-hidden'}>
                {/* Header */}
                <div className="p-3 bg-stone-900 border-b border-stone-700 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                        {!embedded && (
                            <h2 className="text-xl font-bold text-stone-200 flex items-center gap-2">
                                <PawPrint className="w-6 h-6" /> Espaço Pet
                                <span className="text-sm text-stone-400 font-normal">({pets.length} pets)</span>
                            </h2>
                        )}
                        {onToggleAutoFeed && (
                            <button
                                onClick={onToggleAutoFeed}
                                className={`px-2.5 py-1 rounded text-[10px] font-bold border transition-colors flex items-center gap-1 ${
                                    autoFeedPets
                                        ? 'bg-stone-900 border-stone-700 text-emerald-400'
                                        : 'bg-stone-800 border-stone-700 text-stone-400'
                                }`}
                                title="Alimentação Automática (-100 Ouro/s)"
                            >
                                <Zap size={11} className={autoFeedPets ? 'text-emerald-400' : ''} />
                                Comida automática: {autoFeedPets ? 'Ligada' : 'Desligada'}
                            </button>
                        )}
                    </div>
                    {!embedded && (
                        <button aria-label="Fechar" onClick={onClose} className="text-stone-400 hover:text-stone-100 text-lg font-bold">×</button>
                    )}
                </div>

                {/* No celular a lista vira uma faixa no topo; dentro do hub, quem rola é o próprio hub */}
                <div className={`flex flex-col overflow-hidden sm:flex-row sm:max-h-[70vh] ${embedded ? '' : 'max-h-[70vh]'}`}>
                    {/* Pet list */}
                    <div data-testid="pet-list" className="flex gap-2 overflow-x-auto border-b border-stone-700 custom-scroll p-2 shrink-0 sm:w-40 sm:flex-col sm:gap-1 sm:overflow-x-hidden sm:overflow-y-auto sm:border-b-0 sm:border-r">
                        {pets.length === 0 && (
                            <p className="text-stone-400 text-xs text-center p-4">Sem pets</p>
                        )}
                        {pets.map(p => (
                            <button
                                key={p.id}
                                onClick={() => setSelectedId(p.id)}
                                aria-pressed={p.id === (selectedId ?? pets[0]?.id)}
                                className={`w-32 shrink-0 sm:w-full p-2 rounded border text-left transition-colors ${p.id === (selectedId ?? pets[0]?.id)
                                    ? 'border-amber-600 bg-stone-800'
                                    : `${RARITY_STYLE[p.rarity] || RARITY_STYLE.common} `
                                    }`}
                            >
                                <div className="text-xl flex justify-center"><UiIcon glyph={p.emoji || '🐾'} size={20} /></div>
                                <div className="text-xs font-bold text-stone-100 truncate">{p.name}</div>
                                <div className="text-[10px] text-stone-400">Nvl {p.level} · {rarityLabel(p.rarity)} {p.element ? `· ${elementLabel(p.element)}` : ''}</div>
                                {p.assignment && p.assignment !== 'combat' && (
                                    <div className="text-[10px] text-stone-200 bg-stone-950 px-1 py-0.5 rounded text-center mt-1 font-bold">
                                        {p.assignment === 'industry' ? 'Indústria' : 'Expedição'}
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Detail + aggregate */}
                    <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden custom-scroll p-3 sm:p-4 space-y-4">
                        {/* Internal Section Tabs */}
                        {!forcedTab && (
                            <div className="flex gap-2 border-b border-stone-700 pb-2">
                                <button
                                    type="button"
                                    onClick={() => setInternalTab('details')}
                                    className={`px-3 py-1 rounded text-xs font-bold border transition-colors ${
                                        activeTab === 'details'
                                            ? 'bg-amber-600 border-amber-500 text-stone-950'
                                            : 'bg-stone-800 border-stone-700 text-stone-400 hover:text-stone-100'
                                    }`}
                                >
                                    Detalhes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setInternalTab('genes')}
                                    className={`px-3 py-1 rounded text-xs font-bold border transition-colors ${
                                        activeTab === 'genes'
                                            ? 'bg-amber-600 border-amber-500 text-stone-950'
                                            : 'bg-stone-800 border-stone-700 text-stone-400 hover:text-stone-100'
                                    }`}
                                >
                                    Gene-Hacking
                                </button>
                            </div>
                        )}

                        {activeTab === 'genes' ? (
                            <div className="space-y-3">
                                {!fusionLoops ? (
                                    <div className="bg-stone-800 border border-stone-700 rounded p-4 text-center text-xs text-stone-400">
                                        Laboratório de Gene-Hacking indisponível.
                                    </div>
                                ) : !pet ? (
                                    <div className="bg-stone-800 border border-stone-700 rounded p-6 text-center text-xs text-stone-400">
                                        Selecione ou invoque um pet para modificar seu genoma.
                                    </div>
                                ) : (
                                    <>
                                        {/* Genome Summary */}
                                        <div className="bg-stone-800 border border-stone-700 rounded p-3 space-y-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <UiIcon glyph={pet.emoji || '🐾'} size={24} className="text-2xl" />
                                                    <div>
                                                        <div className="font-bold text-stone-100 text-sm">{pet.name}</div>
                                                        <div className="text-[10px] text-stone-400 tabular-nums">
                                                            Peças de Anomalia: {anomalyParts} · Reforço: {fusionLoops.state.reinforcement}/50 · Sítio: {Math.round(calculateSiteStability(getLiveGenomes(fusionLoops.state, pets), fusionLoops.state.reinforcement))}% estável
                                                        </div>
                                                    </div>
                                                </div>
                                                <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${CONTAINMENT_BADGE_STYLE[genome?.containmentClass ?? 'Safe']}`}>
                                                    {genome?.containmentClass ?? 'Safe'}
                                                </span>
                                            </div>

                                            <div>
                                                <div className="flex justify-between text-[11px] mb-1">
                                                    <span className="text-stone-400">Estabilidade</span>
                                                    <span className="tabular-nums font-bold text-stone-100">
                                                        {Math.round(genome?.stability ?? 100)}%
                                                    </span>
                                                </div>
                                                <div className="h-2 bg-stone-900 rounded overflow-hidden">
                                                    <div
                                                        className={`h-full transition-all ${
                                                            (genome?.stability ?? 100) <= 30
                                                                ? 'bg-red-500'
                                                                : (genome?.stability ?? 100) <= 60
                                                                    ? 'bg-amber-600'
                                                                    : 'bg-emerald-500'
                                                        }`}
                                                        style={{ width: `${Math.max(0, Math.min(100, genome?.stability ?? 100))}%` }}
                                                    />
                                                </div>
                                                {genome?.isBreached && (
                                                    <div className="text-[11px] text-red-400 font-bold mt-1">
                                                        Em Brecha de Contenção! Estabilize antes de injetar novos genes.
                                                    </div>
                                                )}
                                            </div>

                                            {/* Spliced Genes List */}
                                            <div className="text-[10px] text-stone-400 font-bold pt-1">Genes Ativos</div>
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
                                                <div className="text-xs text-stone-400">Nenhum gene injetado.</div>
                                            )}

                                            {/* Genome Actions */}
                                            <div className="grid grid-cols-3 gap-2 pt-2">
                                                <button
                                                    type="button"
                                                    disabled={!canStabilize}
                                                    onClick={() => fusionLoops.stabilizePet(pet.id)}
                                                    className="py-1.5 px-2 rounded text-[11px] font-bold border border-stone-700 bg-stone-900 text-emerald-200 hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                                >
                                                    Estabilizar
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={!genome || genome.splicedGenes.length === 0}
                                                    onClick={() => fusionLoops.purgeGenes(pet.id)}
                                                    className="py-1.5 px-2 rounded text-[11px] font-bold border border-red-800 bg-red-950 text-red-200 hover:bg-red-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                                >
                                                    Purgar Genes
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={!canReinforce}
                                                    onClick={() => fusionLoops.reinforceContainment()}
                                                    className="py-1.5 px-2 rounded text-[11px] font-bold border border-stone-700 bg-stone-900 text-stone-200 hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                                >
                                                    Reforçar ({REINFORCE_ANOMALY_COST})
                                                </button>
                                            </div>
                                            <div className="text-[10px] text-stone-400">
                                                Estabilizar usa 1 Pílula Panaceia ({panaceaCount}) ou {STABILIZE_SEDATIVE_COST} Sedativos ({sedativeCount}).
                                            </div>
                                        </div>

                                        {/* Gene Catalog */}
                                        <div className="space-y-2">
                                            <div className="text-xs font-bold text-stone-200">Catálogo de Genes</div>
                                            {Object.values(CATALOG_GENES).map(gene => {
                                                const cost = GENE_ANOMALY_COST[gene.classification];
                                                const alreadySpliced = Boolean(genome?.splicedGenes.some(g => g.id === gene.id));
                                                const canSplice = !alreadySpliced && !genome?.isBreached && anomalyParts >= cost;

                                                return (
                                                    <div key={gene.id} className="bg-stone-800 border border-stone-700 rounded p-2.5 flex items-center justify-between gap-2">
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                                <span className="text-xs font-bold text-stone-100">{gene.name}</span>
                                                                <span className={`px-1.5 py-0.2 rounded border text-[10px] font-bold ${CONTAINMENT_BADGE_STYLE[gene.classification]}`}>
                                                                    {gene.classification}
                                                                </span>
                                                            </div>
                                                            <p className="text-[10px] text-stone-400 mt-0.5">{gene.description}</p>
                                                            <div className="text-[10px] tabular-nums text-stone-400 mt-0.5">
                                                                Custo: {cost} Peças · Estabilidade: -{gene.stabilityCost}
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            disabled={!canSplice}
                                                            onClick={() => fusionLoops.spliceGene(pet.id, gene.id)}
                                                            className="px-2.5 py-1.5 rounded text-[11px] font-bold border border-stone-700 bg-stone-800 text-stone-100 hover:bg-stone-700 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 transition-colors"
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
                            <div className={`p-3 rounded border ${RARITY_STYLE[pet.rarity] || RARITY_STYLE.common}`}>
                                <div className="flex items-start gap-3">
                                    <UiIcon glyph={pet.emoji || '🐾'} size={36} className="text-4xl" />
                                    <div className="flex-1">
                                        <div className="font-bold text-stone-100 text-base">{pet.name}</div>
                                        <div className="text-xs text-stone-400">{rarityLabel(pet.rarity)} · Nível {pet.level} {pet.element ? `· Elemento: ${elementLabel(pet.element)}` : ''}</div>
                                        {pet.bonus && <div className="text-xs text-emerald-400 mt-0.5">{petBonusLabel(pet.bonus)}</div>}
                                        {pet.assignment && pet.assignment !== 'combat' && (
                                            <div className="text-xs font-bold text-stone-200 mt-0.5">
                                                Atribuição: {pet.assignment === 'industry' ? 'Indústria' : 'Expedição'}
                                            </div>
                                        )}
                                        {/* XP bar */}
                                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-stone-400 tabular-nums">
                                            <span>{!pet.assignment || pet.assignment === 'combat' ? 'XP em combate' : 'XP acumulado'}</span>
                                            <span>Nv. {pet.level} · {formatNumber(pet.xp)}/{formatNumber(pet.maxXp)} XP</span>
                                        </div>
                                        <div className="mt-0.5 h-1.5 bg-stone-700 rounded overflow-hidden w-full">
                                            <div
                                                className="h-full bg-amber-600 transition-all"
                                                style={{ width: `${Math.min(100, pet.maxXp > 0 ? (pet.xp / pet.maxXp) * 100 : 0)}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Pet stats */}
                                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                                    {[
                                        { label: 'ATQ', val: pet.stats.attack },
                                        { label: 'HP', val: pet.stats.maxHp },
                                        { label: 'DEF', val: pet.stats.defense },
                                        { label: 'MAG', val: pet.stats.magic },
                                    ].map(({ label, val }) => (
                                        <div key={label} className="flex items-center gap-1 text-stone-300">
                                            {label}: <span className="text-stone-100 font-bold ml-auto">{formatNumber(val || 0)}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Feed buttons */}
                                <div className="mt-3 flex gap-2">
                                    <button
                                        onClick={() => onFeedGold(pet.id)}
                                        disabled={gold < 100}
                                        className="flex-1 py-1.5 text-xs font-bold rounded border border-stone-700 bg-stone-900 text-yellow-400 hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1 transition-colors"
                                    >
                                        <Coins className="w-3 h-3" /> 100 Ouro
                                    </button>
                                    <button
                                        onClick={() => onFeedSouls(pet.id)}
                                        disabled={souls < 100}
                                        className="flex-1 py-1.5 text-xs font-bold rounded border border-stone-700 bg-stone-900 text-stone-200 hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1 transition-colors"
                                    >
                                        <Star className="w-3 h-3" /> 100 Almas (×3 XP)
                                    </button>
                                </div>

                                {/* Special Assignment */}
                                <div className="mt-3 bg-stone-950 p-2.5 rounded border border-stone-700 space-y-2">
                                    <div className="text-[10px] text-stone-400 font-bold tabular-nums">Designação Especial</div>
                                    <div className="grid grid-cols-3 gap-2">
                                        <button
                                            onClick={() => onAssignPet(pet.id, 'combat')}
                                            className={`py-1 rounded text-xs font-bold border transition-colors ${(!pet.assignment || pet.assignment === 'combat')
                                                ? 'bg-red-950 border-red-500 text-red-400'
                                                : 'bg-stone-900 border-stone-700 text-stone-400 hover:text-stone-300'
                                            }`}
                                        >
                                            Combate
                                        </button>
                                        <button
                                            onClick={() => onAssignPet(pet.id, 'industry')}
                                            className={`py-1 rounded text-xs font-bold border transition-colors ${pet.assignment === 'industry'
                                                ? 'bg-stone-900 border-amber-600 text-stone-200'
                                                : 'bg-stone-900 border-stone-700 text-stone-400 hover:text-stone-300'
                                            }`}
                                            title="Requer elemento FOGO para bônus de velocidade"
                                        >
                                            Indústria
                                        </button>
                                        <button
                                            onClick={() => onAssignPet(pet.id, 'expedition')}
                                            className={`py-1 rounded text-xs font-bold border transition-colors ${pet.assignment === 'expedition'
                                                ? 'bg-stone-900 border-amber-600 text-stone-200'
                                                : 'bg-stone-900 border-stone-700 text-stone-400 hover:text-stone-300'
                                            }`}
                                            title="Raros/Chimeras reduzem tempo e aumentam Mithril"
                                        >
                                            Expedição
                                        </button>
                                    </div>
                                    {pet.assignment === 'industry' && pet.element !== 'fire' && (
                                        <div className="text-[10px] text-stone-300 text-center font-bold">
                                            Este pet não é do elemento Fogo! Não dará bônus de velocidade na Indústria.
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center text-stone-400 py-8">
                                <PawPrint className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                <p className="text-sm">Sem pets. Invoque na Taverna!</p>
                            </div>
                        )}

                        {/* Aggregate bonuses */}
                        {pets.length > 0 && (
                            <div className="bg-stone-800 rounded p-3 border border-stone-700">
                                <div className="text-xs font-bold text-stone-400 mb-2">Bônus Total de Todos os Pets</div>
                                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                                    {[
                                        { label: 'Ataque', val: totalStats.attack, icon: <Sword className="w-3 h-3 text-red-400" /> },
                                        { label: 'Vida', val: totalStats.maxHp, icon: <Heart className="w-3 h-3 text-stone-200" /> },
                                        { label: 'Defesa', val: totalStats.defense, icon: <Shield className="w-3 h-3 text-stone-200" /> },
                                        { label: 'Magia', val: totalStats.magic, icon: <Zap className="w-3 h-3 text-stone-200" /> },
                                    ].map(({ label, val, icon }) => (
                                        <div key={label} className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-1 text-stone-300">{icon} {label}</div>
                                            <span className="font-bold text-stone-100">{val ? `+${formatNumber(val)}` : '—'}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-2 text-[10px] text-stone-400 text-center">
                                    <TrendingUp className="w-3 h-3 inline mr-1" />
                                    Aplicado passivamente ao grupo
                                </div>
                            </div>
                        )}

                        {/* Fusion button */}
                        {pets.length >= 2 && (
                            <button
                                onClick={onBreed}
                                className="w-full py-2 rounded bg-stone-800 hover:bg-stone-700 text-stone-100 font-bold text-sm flex items-center justify-center gap-2 border border-stone-700 transition-colors"
                            >
                                <RefreshCw className="w-4 h-4" /> Abrir Fusão de Pets
                            </button>
                        )}
                        </>
                        )}
                    </div>
                </div>
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="wilds" className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 tabular-nums">
            {content}
        </div>
    );
};
