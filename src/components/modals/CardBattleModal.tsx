import React, { useState } from 'react';
import { Swords, X, Layers, Trophy, Skull } from 'lucide-react';
import type { MonsterCard, CardOpponent, GameStats } from '../../engine/types';
import { simulateCardBattle } from '../../engine/cardBattle';
import type { BattleResult } from '../../engine/cardBattle';
import { NPC_DUELISTS } from '../../engine/initialData';
import { formatBridgePercent } from '../../engine/collectionBridges';
import type { CollectionBridgeBonuses } from '../../engine/collectionBridges';

interface CardBattleModalProps {
    isOpen: boolean;
    onClose: () => void;
    cards: MonsterCard[]; // Renamed from playerCards
    onWin: (opponentId: string, difficulty: number) => void;
    stats: GameStats;
    industryInventory?: Record<string, number>;
    mechanizedCardsFused?: boolean;
    fuseMechanizedCards?: () => void;
    collectionBonus?: Partial<CollectionBridgeBonuses>;
}

export const CardBattleModal: React.FC<CardBattleModalProps> = ({ 
    isOpen, 
    onClose, 
    cards, 
    onWin, 
    industryInventory, 
    mechanizedCardsFused, 
    fuseMechanizedCards,
    collectionBonus,
}) => {
    const [selectedOpponent, setSelectedOpponent] = useState<CardOpponent | null>(null);
    const [selectedDeck, setSelectedDeck] = useState<string[]>([]); // IDs
    const [battleResult, setBattleResult] = useState<BattleResult | null>(null);

    if (!isOpen) return null;

    const toggleCard = (id: string) => {
        if (selectedDeck.includes(id)) {
            setSelectedDeck(prev => prev.filter(c => c !== id));
        } else {
            if (selectedDeck.length < 3) {
                setSelectedDeck(prev => [...prev, id]);
            }
        }
    };

    const startBattle = () => {
        if (!selectedOpponent || selectedDeck.length !== 3) return;

        const deck = cards.filter(c => selectedDeck.includes(c.id));
        const result = simulateCardBattle(deck, selectedOpponent);

        setBattleResult(result);
        if (result.winner === 'player') {
            onWin(selectedOpponent.id, selectedOpponent.difficulty);
        }
    };

    const reset = () => {
        setBattleResult(null);
        setSelectedOpponent(null);
        setSelectedDeck([]);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 w-full max-w-4xl p-6 rounded relative max-h-[90vh] flex flex-col">
                <button onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-stone-100" aria-label="Fechar"><X size={16} aria-hidden /></button>

                <h2 className="text-3xl font-bold text-center mb-6 text-stone-200 flex items-center justify-center gap-3">
                    <Swords size={32} /> MONSTER DUEL
                </h2>

                {collectionBonus && (
                    <div className="mb-4 bg-stone-950/80 border border-stone-700 px-3 py-2 rounded flex flex-wrap items-center justify-center gap-4 text-xs tabular-nums">
                        <span className="text-stone-400 font-semibold uppercase tracking-wide">Bônus do Deck:</span>
                        <span className="text-emerald-400 font-bold">
                            HP: {formatBridgePercent(collectionBonus.cardHpBonus)}
                        </span>
                        <span className="text-amber-400 font-bold">
                            Loot: {formatBridgePercent(collectionBonus.cardLootBonus)}
                        </span>
                    </div>
                )}

                {/* L6-2: Impressão de Ligas Holográficas */}
                <div className="mb-4 bg-stone-900 border border-stone-700 p-3 rounded flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Layers size={20} aria-hidden />
                        <div>
                            <h4 className="font-bold text-stone-200 text-sm">Impressão de Ligas Holográficas</h4>
                            <p className="text-xs text-stone-400">
                                Funda cartas mecanizadas para injetar um modificador permanente de +10% de HP no baralho ativo de heróis.
                            </p>
                        </div>
                    </div>
                    <div>
                        {mechanizedCardsFused ? (
                            <span className="text-xs px-2.5 py-1 bg-stone-900 border border-stone-700 text-emerald-400 rounded font-bold flex items-center gap-1">
                                HP +10% Ativo
                            </span>
                        ) : (
                            <button
                                onClick={fuseMechanizedCards}
                                disabled={(industryInventory?.['Holographic_Alloys'] || 0) < 1}
                                className={`px-4 py-2 rounded font-bold text-xs transition-colors border ${
                                    (industryInventory?.['Holographic_Alloys'] || 0) >= 1
                                        ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500 cursor-pointer'
                                        : 'bg-stone-800 text-stone-500 border-stone-700 cursor-not-allowed'
                                }`}
                            >
                                Fundir Cartas (Liga: {industryInventory?.['Holographic_Alloys'] || 0}/1)
                            </button>
                        )}
                    </div>
                </div>

                {!battleResult ? (
                    <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* LEFT: Opponent Selection */}
                        <div className="bg-stone-950 p-4 rounded border border-stone-700">
                            <h3 className="text-xl font-bold text-stone-200 mb-4">Select Opponent</h3>
                            <div className="space-y-3">
                                {NPC_DUELISTS.map(npc => (
                                    <div
                                        key={npc.id}
                                        onClick={() => setSelectedOpponent(npc)}
                                        className={`p-3 rounded border cursor-pointer transition-colors flex items-center justify-between
                                            ${selectedOpponent?.id === npc.id ? 'bg-stone-900 border-amber-600' : 'bg-stone-800 border-stone-700 hover:bg-stone-700'}
                                        `}
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="text-2xl">{npc.avatar}</span>
                                            <div>
                                                <div className="font-bold text-stone-100">{npc.name}</div>
                                                <div className="text-xs text-stone-400">Dim. Level {npc.difficulty}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* RIGHT: Deck Selection */}
                        <div className="bg-stone-950 p-4 rounded border border-stone-700 flex flex-col">
                            <h3 className="text-xl font-bold text-stone-200 mb-4 flex justify-between">
                                <span>Select 3 Cards ({selectedDeck.length}/3)</span>
                            </h3>
                            <div className="flex-1 overflow-y-auto grid grid-cols-3 gap-2 pr-2 custom-scrollbar max-h-60">
                                {cards.map(card => (
                                    <div
                                        key={card.id}
                                        onClick={() => toggleCard(card.id)}
                                        className={`p-2 rounded border cursor-pointer text-center relative
                                            ${selectedDeck.includes(card.id) ? 'bg-stone-900 border-emerald-400' : 'bg-stone-800 border-stone-700 hover:bg-stone-700'}
                                        `}
                                    >
                                        <div className="text-2xl mb-1">{card.id}</div>
                                        <div className="text-xs font-bold text-stone-100 truncate">{card.monsterName}</div>
                                        <div className="text-[10px] text-stone-400">{card.stat}</div>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={startBattle}
                                disabled={!selectedOpponent || selectedDeck.length !== 3}
                                className={`mt-4 w-full py-3 rounded font-bold text-lg
                                    ${(!selectedOpponent || selectedDeck.length !== 3)
                                        ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                        : 'bg-amber-600 hover:bg-amber-500 text-stone-950'}
                                `}
                            >
                                START DUEL
                            </button>
                        </div>
                    </div>
                ) : (
                    // RESULT SCREEN
                    <div className="flex flex-col items-center justify-center text-center duration-300">
                        <div className="text-6xl mb-4">
                            {battleResult.winner === 'player' ? <Trophy size={32} aria-hidden /> : <Skull size={32} aria-hidden />}
                        </div>
                        <h3 className={`text-4xl font-bold mb-2 ${battleResult.winner === 'player' ? 'text-yellow-400' : 'text-red-400'}`}>
                            {battleResult.winner === 'player' ? 'VICTORY!' : 'DEFEAT!'}
                        </h3>
                        <div className="text-xl text-stone-300 mb-6">
                            Score: {battleResult.score.player} - {battleResult.score.opponent}
                        </div>

                        {/* Battle Log */}
                        <div className="w-full max-w-lg bg-stone-950 p-4 rounded text-left tabular-nums text-sm text-stone-300 h-48 overflow-y-auto custom-scrollbar mb-6 border border-stone-700">
                            {battleResult.logs.map((log, i) => (
                                <div key={i} className="mb-1">{log}</div>
                            ))}
                        </div>

                        <div className="flex gap-4">
                            <button onClick={reset} className="px-6 py-2 bg-stone-700 hover:bg-stone-600 rounded text-stone-100 font-bold">
                                Play Again
                            </button>
                            <button onClick={onClose} className="px-6 py-2 bg-amber-600 hover:bg-amber-500 rounded text-stone-950 font-bold">
                                Close
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
