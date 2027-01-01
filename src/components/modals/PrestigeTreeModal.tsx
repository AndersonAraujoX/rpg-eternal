import React from 'react';
import { UiIcon } from '../common/UiIcon';
import { X, Star, Lock, ChevronRight } from 'lucide-react';
import { formatNumber } from '../../utils';
import { PRESTIGE_NODES, getPrestigeNodeCost } from '../../data/prestige.constants';
import type { PrestigeNode } from '../../data/prestige.constants';

interface PrestigeTreeModalProps {
    isOpen: boolean;
    onClose: () => void;
    souls: number;
    prestigeNodes: Record<string, number>;
    onBuyNode: (nodeId: string) => void;
    /** Renderiza o conteúdo embutido dentro do EternityHubModal */
    embedded?: boolean;
}

export const PrestigeTreeModal: React.FC<PrestigeTreeModalProps> = ({ isOpen, onClose, souls, prestigeNodes, onBuyNode, embedded = false }) => {
    if (!isOpen) return null;

    const getLevel = (id: string) => prestigeNodes[id] || 0;
    const isUnlocked = (node: PrestigeNode) => !node.requires || getLevel(node.requires) >= 1;
    const isMaxed = (node: PrestigeNode) => getLevel(node.id) >= node.maxLevel;
    const nodeCost = (node: PrestigeNode) => getPrestigeNodeCost(node, getLevel(node.id));

    const rows = [0, 1, 2, 3, 4];

    const cardContent = (
        <div className={embedded ? 'bg-stone-900 border border-stone-700 rounded w-full tabular-nums' : 'bg-stone-900 border-2 border-stone-700 rounded w-full max-w-2xl max-h-[90vh] overflow-y-auto'}>
            <div className={`${embedded ? 'bg-stone-900' : 'sticky top-0 bg-stone-900 z-10'} p-4 border-b border-stone-700 flex items-center justify-between`}>
                <div>
                    <h2 className="text-stone-200 text-xl font-bold flex items-center gap-2">Árvore de Poder Eterno</h2>
                    <p className="text-xs text-stone-400 mt-0.5">Custo aumenta com cada nível. Permanece entre renascimentos.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-stone-950 border border-stone-700 px-3 py-1 rounded text-stone-200 font-bold flex items-center gap-1">
                        <Star size={14} /> {formatNumber(souls)} Almas
                    </div>
                    {!embedded && (
                        <button aria-label="Fechar" onClick={onClose} className="text-stone-400 hover:text-stone-100"><X size={20} /></button>
                    )}
                </div>
            </div>

                <div className="p-6 space-y-6">
                    {rows.map(row => {
                        const rowNodes = PRESTIGE_NODES.filter(n => n.row === row).sort((a, b) => a.col - b.col);
                        return (
                            <div key={row}>
                                <div className="flex justify-center gap-4 flex-wrap">
                                    {rowNodes.map(node => {
                                        const level = getLevel(node.id);
                                        const unlocked = isUnlocked(node);
                                        const maxed = isMaxed(node);
                                        const cost = nodeCost(node);
                                        const affordable = souls >= cost;

                                        return (
                                            <div key={node.id}
                                                className={`relative bg-stone-800 rounded border-2 p-4 w-44 transition-colors ${maxed ? 'border-yellow-500 bg-stone-900' : unlocked ? 'border-stone-700 hover:border-stone-500' : 'border-stone-700 opacity-60'}`}
                                            >
                                                {/* Level dots */}
                                                <div className="flex gap-0.5 mb-2 justify-center flex-wrap">
                                                    {Array.from({ length: node.maxLevel }, (_, i) => (
                                                        <div key={i} className={`w-2 h-2 rounded-full ${i < level ? 'bg-amber-600' : 'bg-stone-600'}`} />
                                                    ))}
                                                </div>

                                                <div className="text-center">
                                                    <UiIcon glyph={node.icon} size={24} className="mx-auto mb-1" />
                                                    <div className="text-stone-100 font-bold text-sm">{node.name}</div>
                                                    <div className="text-stone-400 text-xs mt-0.5 h-8 overflow-hidden">{node.description}</div>
                                                    <div className="text-stone-200 font-bold text-sm mt-1">{node.effect}</div>
                                                    <div className="text-xs text-stone-400 mt-0.5">Nível {level}/{node.maxLevel}</div>
                                                </div>

                                                <div className="mt-3">
                                                    {maxed ? (
                                                        <div className="text-center text-yellow-400 font-bold text-xs py-1 border border-stone-700 rounded bg-stone-900">MÁXIMO</div>
                                                    ) : !unlocked ? (
                                                        <div className="text-center text-stone-400 text-xs py-1 flex items-center justify-center gap-1"><Lock size={10} /> Bloqueado</div>
                                                    ) : (
                                                        <button
                                                            onClick={() => onBuyNode(node.id)}
                                                            disabled={!affordable}
                                                            className={`w-full py-1.5 rounded text-sm font-bold flex items-center justify-center gap-1 transition-colors ${affordable ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 border border-amber-500' : 'bg-stone-800 text-stone-500 cursor-not-allowed'}`}
                                                        >
                                                            <Star size={10} /> {formatNumber(cost)} Almas
                                                        </button>
                                                    )}
                                                </div>

                                                {/* Next cost preview */}
                                                {!maxed && unlocked && level > 0 && (
                                                    <div className="text-[10px] text-center text-stone-400 mt-1 flex items-center justify-center gap-1">
                                                        <ChevronRight size={10} />
                                                        Próx: {formatNumber(getPrestigeNodeCost(node, level + 1))}
                                                    </div>
                                                )}

                                                {node.requires && unlocked && (
                                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-stone-300 text-xs">▲</div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                                {row < 3 && <div className="flex justify-center mt-3 text-stone-300 text-xl">↓</div>}
                            </div>
                        );
                    })}
                </div>
            </div>
    );

    if (embedded) return cardContent;

    return (
        <div data-place="eternity" className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 tabular-nums">
            {cardContent}
        </div>
    );
};
