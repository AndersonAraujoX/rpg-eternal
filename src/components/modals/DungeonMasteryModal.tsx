
import React from 'react';
import { Skull, Search, Hand, Eye, X } from 'lucide-react';
import type { DungeonMastery } from '../../engine/types';
import { getMasteryCost } from '../../engine/dungeonRewards';

interface DungeonMasteryModalProps {
    isOpen: boolean;
    onClose: () => void;
    mastery: DungeonMastery;
    tokens: number;
    buyUpgrade: (type: keyof DungeonMastery) => void;
    /** Renderiza o conteúdo embutido dentro do IncursionsHubModal */
    embedded?: boolean;
}

export const DungeonMasteryModal: React.FC<DungeonMasteryModalProps> = ({ isOpen, onClose, mastery, tokens, buyUpgrade, embedded = false }) => {
    if (!isOpen) return null;

    const upgrades = [
        { id: 'explorerLevel', name: 'Explorador', icon: <Eye size={20} />, desc: '+1 casa de visão na névoa por nível.' },
        { id: 'slayerLevel', name: 'Exterminador', icon: <Skull size={20} />, desc: '+20% de XP dos inimigos da masmorra por nível.' },
        { id: 'looterLevel', name: 'Saqueador', icon: <Hand size={20} />, desc: '+5% de chance de item nos baús por nível.' },
        { id: 'trapSenseLevel', name: 'Sentido de Armadilha', icon: <Search size={20} />, desc: '+10% de chance de desarmar armadilhas por nível.' },
    ];

    const content = (
        <div className={embedded ? 'bg-stone-900 border border-stone-700 rounded p-6 w-full max-w-lg mx-auto relative tabular-nums' : 'bg-stone-900 border border-stone-700 rounded p-6 w-full max-w-md relative'}>
            {!embedded && (
                <button onClick={onClose} className="absolute top-2 right-2 text-stone-400 hover:text-stone-100" aria-label="Fechar"><X size={16} aria-hidden /></button>
            )}

                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-stone-200">Maestria da Masmorra</h2>
                    <p className="text-stone-400 text-sm">Fichas vêm de baús, inimigos e saídas da masmorra.</p>
                    <div className="mt-2 text-yellow-400 tabular-nums text-lg font-bold">
                        {tokens} Fichas
                    </div>
                </div>

                <div className="space-y-4">
                    {upgrades.map(u => {
                        const level = mastery[u.id as keyof DungeonMastery];
                        const cost = getMasteryCost(level);
                        const canBuy = tokens >= cost;

                        return (
                            <div key={u.id} className="bg-stone-800 p-3 rounded flex justify-between items-center border border-stone-700">
                                <div className="flex items-center gap-3">
                                    <div className="text-stone-200">{u.icon}</div>
                                    <div>
                                        <div className="font-bold text-stone-200">{u.name} <span className="text-stone-400 text-xs">Nv {level}</span></div>
                                        <div className="text-xs text-stone-400">{u.desc}</div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => buyUpgrade(u.id as keyof DungeonMastery)}
                                    disabled={!canBuy}
                                    className={`px-3 py-1 rounded text-sm font-bold ${canBuy ? 'bg-amber-600 hover:bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                        }`}
                                >
                                    {cost} Fichas
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
    );

    if (embedded) return content;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 tabular-nums">
            {content}
        </div>
    );
};
