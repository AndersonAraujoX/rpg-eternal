
import { heroClassNote, itemTypeLabel, monsterLabel, statLabel } from '../../utils/labels';
import { UiIcon } from '../common/UiIcon';
import { useState } from 'react';
import { X, Trophy, User, Ghost, Book, Search } from 'lucide-react';
import type { Hero, Pet, MonsterCard, Item, AncientRelic } from '../../engine/types';
import { INITIAL_HEROES, INITIAL_PET_DATA, ANCIENT_RELICS } from '../../engine/initialData';
import { MONSTERS } from '../../engine/bestiary';
import { formatBridgePercent } from '../../engine/collectionBridges';
import type { CollectionBridgeBonuses } from '../../engine/collectionBridges';

interface MuseumModalProps {
    onClose: () => void;
    heroes: Hero[];
    pets: Pet[];
    cards: MonsterCard[];
    items: Item[]; // Use inventory to check for Legendaries
    relics?: AncientRelic[];
    collectionBonus?: Partial<CollectionBridgeBonuses>;
    embedded?: boolean;
}

export function MuseumModal({ onClose, heroes, pets, cards, items, relics = [], collectionBonus, embedded = false }: MuseumModalProps) {
    const [activeTab, setActiveTab] = useState<'heroes' | 'pets' | 'cards' | 'artifacts' | 'champions' | 'relics'>('heroes');

    // Calculate Progress
    const totalHeroes = INITIAL_HEROES.length; // Approximate, assuming initial list is all unique base heroes
    const collectedHeroes = new Set(heroes.map(h => h.name)).size; // Unique names

    const totalPets = Object.keys(INITIAL_PET_DATA).length;
    const collectedPets = new Set(pets.map(p => p.type)).size; // Unique types

    const totalCards = MONSTERS.length;
    const collectedCards = cards.length;

    // For Artifacts/Legendaries, hard to track "Total" without a master list. 
    // Let's count collected Legendaries in inventory.
    const collectedLegendaries = items.filter(i => i.rarity === 'legendary').length;

    const renderProgress = (current: number, total: number | string) => {
        const percent = typeof total === 'number' ? Math.min(100, Math.floor((current / total) * 100)) : 0;
        return (
            <div className="flex items-center gap-2 text-xs mb-4">
                <span className="text-stone-400">Progresso:</span>
                <div className="flex-1 h-2 bg-stone-800 rounded overflow-hidden">
                    <div className="h-full bg-yellow-400 transition-all duration-1000" style={{ width: `${percent}%` }} />
                </div>
                <span className="text-yellow-400 font-bold">{current} / {total}</span>
            </div>
        );
    };

    const content = (
        <div className={embedded ? 'w-full flex flex-col relative' : 'bg-stone-900 border border-stone-700 rounded w-full max-w-4xl max-h-[85vh] flex flex-col relative'}>
            {!embedded && (
                <button aria-label="Fechar" onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-stone-100 z-10"><X className="w-6 h-6" /></button>
            )}

                {/* Header */}
                <div className="p-6 border-b border-stone-700">
                    <h2 className="text-2xl font-bold flex items-center gap-3 text-stone-100">
                        <Book className="w-8 h-8" />
                        O Museu
                    </h2>
                    <div className="text-xs text-stone-400 mt-1">A coleção das suas descobertas e conquistas pelos reinos.</div>
                    {collectionBonus && (
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs tabular-nums bg-stone-950/70 border border-stone-700 rounded px-3 py-1.5">
                            <span className="text-stone-400 font-semibold uppercase tracking-wide">Bônus Passivo:</span>
                            <span className="text-amber-400 font-bold">
                                Ouro: {formatBridgePercent(collectionBonus.museumGoldBonus)}
                            </span>
                            <span className="text-emerald-400 font-bold">
                                XP: {formatBridgePercent(collectionBonus.museumXpBonus)}
                            </span>
                        </div>
                    )}
                </div>

                {/* Tabs */}
                <div className="flex border-b border-stone-700">
                    <button onClick={() => setActiveTab('heroes')} className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${activeTab === 'heroes' ? 'text-yellow-400 border-b-2 border-yellow-500 bg-stone-800' : 'text-stone-400 hover:text-stone-300'}`}>
                        <User className="w-4 h-4" /> Salão dos Heróis
                    </button>
                    <button onClick={() => setActiveTab('pets')} className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${activeTab === 'pets' ? 'text-stone-200 border-b-2 border-stone-700 bg-stone-800' : 'text-stone-400 hover:text-stone-300'}`}>
                        <Ghost className="w-4 h-4" /> Mascotes
                    </button>
                    <button onClick={() => setActiveTab('cards')} className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${activeTab === 'cards' ? 'text-stone-200 border-b-2 border-stone-700 bg-stone-800' : 'text-stone-400 hover:text-stone-300'}`}>
                        <Search className="w-4 h-4" /> Biblioteca (Cartas)
                    </button>
                    <button onClick={() => setActiveTab('artifacts')} className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${activeTab === 'artifacts' ? 'text-stone-200 border-b-2 border-amber-600 bg-stone-800' : 'text-stone-400 hover:text-stone-300'}`}>
                        <Trophy className="w-4 h-4" /> Artefatos
                    </button>
                    <button onClick={() => setActiveTab('champions')} className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${activeTab === 'champions' ? 'text-yellow-400 border-b-2 border-yellow-400 bg-stone-800' : 'text-stone-400 hover:text-stone-300'}`}>
                        Hall da Fama
                    </button>
                    <button onClick={() => setActiveTab('relics')} className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${activeTab === 'relics' ? 'text-stone-200 border-b-2 border-amber-600 bg-stone-800' : 'text-stone-400 hover:text-stone-300'}`}>
                        Relíquias
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-auto p-6">

                    {activeTab === 'heroes' && (
                        <div>
                            {renderProgress(collectedHeroes, totalHeroes)}
                            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
                                {INITIAL_HEROES.map((h, idx) => {
                                    const isOwned = heroes.some(owned => owned.name === h.name);
                                    return (
                                        <div key={idx} className={`p-3 rounded border flex flex-col items-center gap-2 text-center transition-colors ${isOwned ? 'bg-stone-800 border-stone-600' : 'bg-stone-950 border-stone-700 grayscale opacity-50'}`}>
                                            <div className="text-2xl">{isOwned ? <User size={20} aria-hidden /> : '?'}</div>
                                            <div className="text-sm font-bold truncate w-full">{isOwned ? h.name : 'Desconhecido'}</div>
                                            <div className="text-[10px] text-stone-400">{heroClassNote(h)}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {activeTab === 'pets' && (
                        <div>
                            {renderProgress(collectedPets, totalPets)}
                            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
                                {Object.values(INITIAL_PET_DATA).map((p, idx) => {
                                    const isOwned = pets.some(owned => owned.type === p.type);
                                    return (
                                        <div key={idx} className={`p-3 rounded border flex flex-col items-center gap-2 text-center transition-colors ${isOwned ? 'bg-stone-900 border-stone-700' : 'bg-stone-950 border-stone-700 grayscale opacity-50'}`}>
                                            <div className="text-2xl">{isOwned ? p.emoji : '?'}</div>
                                            <div className="text-sm font-bold truncate w-full">{isOwned ? p.name : 'Desconhecido'}</div>
                                            <div className="text-[10px] text-stone-400">{p.ability}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {activeTab === 'cards' && (
                        <div>
                            <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                                {renderProgress(collectedCards, totalCards)}
                                <span className="px-2.5 py-1 bg-stone-950 border border-stone-700 text-stone-400 rounded text-[11px]">
                                    Cartas fortalecem as bênçãos das Fendas Temporais
                                </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                {MONSTERS.map((m, idx) => {
                                    // Match by monsterName
                                    const card = cards.find(c => c.monsterName === m.name);
                                    return (
                                        <div key={idx} className={`p-3 rounded border flex flex-col items-center gap-2 text-center relative overflow-hidden ${card ? 'bg-stone-900 border-stone-700' : 'bg-stone-950 border-stone-700 grayscale opacity-40'}`}>
                                            <div className="text-xl font-bold z-10">{card ? monsterLabel(m.name) : '???'}</div>
                                            {card && <div className="text-[10px] text-stone-200 z-10">{card.count}x • {statLabel(card.stat)} +{card.value}</div>}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {activeTab === 'artifacts' && (
                        <div>
                            {/* Use collectedLegendaries in UI */}
                            {renderProgress(collectedLegendaries, "?")}
                            <div className="text-xs text-stone-400 mb-4 bg-stone-800 p-2 rounded">
                                Itens Lendários que você tem agora.
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                {items.filter(i => i.rarity === 'legendary').length > 0 ? items.filter(i => i.rarity === 'legendary').map((item, idx) => (
                                    <div key={idx} className="p-3 rounded border border-amber-600 bg-stone-900 flex flex-col items-center text-center gap-2">
                                        <div className="text-sm font-bold text-stone-200">{item.name}</div>
                                        <div className="text-[10px] text-stone-200">{itemTypeLabel(item.type)}</div>
                                    </div>
                                )) : (
                                    <div className="col-span-full text-center text-stone-400 py-10">
                                        Nenhum artefato lendário descoberto ainda. Continue a aventura!
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'champions' && (() => {
                        const champions = heroes.filter(h => h.isAwakened);
                        return (
                            <div>
                                <div className="text-xs text-stone-400 mb-4 bg-stone-900 border border-stone-700 p-3 rounded flex items-center gap-2">
                                    <span>Heróis que transcenderam os limites mortais e alcançaram o <strong className="text-yellow-400">Despertar</strong>.</span>
                                </div>
                                {champions.length === 0 ? (
                                    <div className="text-center text-stone-400 py-16">
                                        Nenhum campeão ainda. Leve um herói ao Nível 100 para Despertar!
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {champions.map((h, i) => (
                                            <div key={h.id} className="relative bg-stone-900 border border-stone-700 rounded p-4 flex gap-4 items-center overflow-hidden">
                                                <div className="text-4xl z-10"><UiIcon glyph={h.emoji} size={36} /></div>
                                                <div className="flex-1 z-10">
                                                    <div className="font-bold text-yellow-400 text-lg">{h.name}</div>
                                                    <div className="text-xs text-yellow-400 font-semibold mb-1">{h.awakeningTitle ?? 'Desperto'} • {heroClassNote(h)}</div>
                                                    <div className="grid grid-cols-3 gap-1 text-[10px] text-stone-300">
                                                        <span>HP {Math.floor(h.stats.maxHp)}</span>
                                                        <span>ATQ {Math.floor(h.stats.attack)}</span>
                                                        <span>MAG {Math.floor(h.stats.magic)}</span>
                                                    </div>
                                                    {h.awakenedAt && (
                                                        <div className="text-[10px] text-stone-400 mt-1">
                                                            Despertou em: {new Date(h.awakenedAt).toLocaleDateString('pt-BR')}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="absolute top-2 right-2 text-yellow-400 text-xs font-bold">#{i + 1}</div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })()}

                    {activeTab === 'relics' && (
                        <div>
                            <div className="text-xs text-stone-400 mb-4 bg-stone-900 border border-stone-700 p-3 rounded flex items-center gap-2">
                                <span>Relíquias obtidas ao capturar territórios especiais no mapa de Guerra de Guildas (GvG). Concedem bônus permanentes.</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                {ANCIENT_RELICS.map((baseRelic) => {
                                    const owned = relics.find(r => r.id === baseRelic.id);
                                    const count = owned ? owned.count || 0 : 0;
                                    const isActive = count > 0;

                                    return (
                                        <div
                                            key={baseRelic.id}
                                            className={`p-4 rounded border flex flex-col items-center text-center gap-2 relative overflow-hidden transition-colors duration-300 ${
                                                isActive
                                                    ? 'bg-stone-900 border-amber-600 border-dashed'
                                                    : 'bg-stone-950 border-stone-700 opacity-50 grayscale'
                                            }`}
                                        >
                                            <div className="text-4xl mb-1">{baseRelic.emoji}</div>
                                            <div className="text-sm font-bold text-stone-200">{baseRelic.name}</div>
                                            <div className="text-xs text-stone-300 min-h-[32px]">{baseRelic.description}</div>
                                            <div className="text-xs tabular-nums font-bold mt-2">
                                                {isActive ? (
                                                    <span className="text-emerald-400">Ativa: x{count} ({baseRelic.id === 'relic_banner' ? `+${(count * 5)}% Defesa` : `-${(count * 10)}% Custo`})</span>
                                                ) : (
                                                    <span className="text-stone-400">Bloqueada</span>
                                                )}
                                            </div>
                                            <div className="text-[10px] text-stone-400 mt-1">
                                                Fonte: {
                                                    baseRelic.id === 'relic_banner' ? 'Fortaleza de Ferro (GvG)' :
                                                    baseRelic.id === 'relic_gear' ? 'Acampamento Titã (GvG)' :
                                                    'Criação da Cidade / Evento'
                                                }
                                            </div>
                                            {isActive && (
                                                <div className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full" />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                </div>
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="book" className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 tabular-nums">
            {content}
        </div>
    );
}
