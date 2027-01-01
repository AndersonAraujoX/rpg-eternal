import { monsterLabel, statLabel } from '../../utils/labels';
import React from 'react';
import { BookOpen, Skull, Layers, X, HelpCircle } from 'lucide-react';
import { MONSTERS } from '../../engine/bestiary';
import type { MonsterCard } from '../../engine/types';
import { formatBridgePercent } from '../../engine/collectionBridges';
import type { CollectionBridgeBonuses } from '../../engine/collectionBridges';

interface BestiaryModalProps {
    isOpen: boolean;
    onClose: () => void;
    monsterKills: Record<string, number>;
    cards: MonsterCard[];
    collectionBonus?: Partial<CollectionBridgeBonuses>;
    embedded?: boolean;
}

export const BestiaryModal: React.FC<BestiaryModalProps> = ({ isOpen, onClose, monsterKills, cards, collectionBonus, embedded = false }) => {
    if (!isOpen) return null;

    const totalKills = Object.values(monsterKills).reduce((a, b) => a + b, 0);
    const discoveredCount = Object.keys(monsterKills).length;
    const completionPercentage = Math.round((discoveredCount / MONSTERS.length) * 100);

    const content = (
        <div className={embedded ? 'w-full flex flex-col relative overflow-hidden' : 'bg-stone-900 border-2 border-stone-700 w-full max-w-4xl max-h-[90vh] flex flex-col rounded relative overflow-hidden'}>

                {/* Cabeçalho */}
                <div className="bg-stone-900 p-6 border-b border-stone-700 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="bg-stone-900 p-3 rounded border border-amber-600">
                            <BookOpen className="text-stone-200" size={32} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold text-stone-100">Bestiário</h2>
                            <p className="text-stone-200 text-sm tabular-nums flex items-center gap-3">
                                <span>Descobertos: {discoveredCount}/{MONSTERS.length} ({completionPercentage}%)</span>
                                <span className="w-1 h-1 bg-amber-500 rounded-full"></span>
                                <span>Total Abatido: {totalKills}</span>
                            </p>
                        </div>
                    </div>
                    <button aria-label="Fechar" onClick={onClose} className="text-stone-200 hover:text-stone-100 p-2 hover:bg-stone-800 rounded transition-colors">
                        <X size={28} />
                    </button>
                </div>

                {collectionBonus && (
                    <div className="bg-stone-950/80 px-6 py-2 border-b border-stone-700 flex flex-wrap items-center gap-4 text-xs tabular-nums">
                        <span className="text-stone-400 font-semibold uppercase tracking-wide">Bônus Passivo Ativo:</span>
                        <span className="text-emerald-400 font-bold">
                            Dano (Bestiário): {formatBridgePercent(collectionBonus.bestiaryDamageBonus)}
                        </span>
                    </div>
                )}

                {/* Conteúdo */}
                <div className="overflow-y-auto p-6 custom-scrollbar text-yellow-400 flex-1 bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')]">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {MONSTERS.map((monster) => {
                            const kills = monsterKills[monster.name] || 0;
                            const isDiscovered = kills > 0;
                            const card = cards.find(c => c.monsterName === monster.name);
                            const hasCard = !!card;

                            return (
                                <div
                                    key={monster.name}
                                    className={`
                                        relative group p-4 rounded border-2 transition-colors duration-300
                                        ${isDiscovered
                                            ? 'bg-stone-800 border-stone-700 hover:border-amber-600 hover:bg-stone-800'
                                            : 'bg-stone-900 border-stone-700 opacity-60 grayscale'
                                        }
                                    `}
                                >
                                    {/* Visual do Monstro */}
                                    <div className="flex flex-col items-center mb-3">
                                        <div className={`
                                            w-16 h-16 flex items-center justify-center text-4xl bg-stone-900 rounded-full mb-2
                                            ${isDiscovered ? 'border border-stone-600' : 'border border-stone-700 text-stone-400'}
                                        `}>
                                            {isDiscovered ? monster.emoji : '?'}
                                        </div>
                                        <h3 className={`font-bold text-lg text-center ${isDiscovered ? 'text-stone-100' : 'text-stone-400'}`}>
                                            {isDiscovered ? monsterLabel(monster.name) : 'Desconhecido'}
                                        </h3>
                                    </div>

                                    {/* Estatísticas */}
                                    {isDiscovered ? (
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between items-center bg-stone-900 rounded px-2 py-1">
                                                <span className="text-stone-400 flex items-center gap-1"><Skull size={12} /> Abates</span>
                                                <span className="text-stone-100 tabular-nums">{kills}</span>
                                            </div>

                                            {/* Status da Carta */}
                                            <div className={`
                                                flex justify-between items-center rounded px-2 py-1 border
                                                ${hasCard
                                                    ? 'bg-stone-900 border-stone-700 text-stone-200'
                                                    : 'bg-stone-900 border-stone-700 text-stone-400'}
                                            `}>
                                                <span className="flex items-center gap-1 text-xs">
                                                    <Layers size={12} /> Carta
                                                </span>
                                                {hasCard ? (
                                                    <span className="font-bold text-xs bg-amber-600 text-stone-950 px-1.5 rounded">Nv {card.count}</span>
                                                ) : (
                                                    <span className="text-[10px]">Não Encontrada</span>
                                                )}
                                            </div>

                                            {hasCard && (
                                                <div className="text-[10px] text-center text-stone-200 mt-1">
                                                    +{Math.round(card.value * 100 * card.count)}% {statLabel(card.stat)}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="text-center text-stone-400 text-xs py-4 flex flex-col items-center gap-1">
                                            <HelpCircle size={16} />
                                            <span>Derrote para desbloquear</span>
                                        </div>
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
        <div data-place="book" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 tabular-nums">
            {content}
        </div>
    );
};
