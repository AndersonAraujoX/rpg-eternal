import { rarityLabel, statLabel } from '../../utils/labels';
import React, { useState } from 'react';
import { UiIcon } from '../common/UiIcon';
import { Hammer, Zap, Gem, Sparkles, RefreshCw, X } from 'lucide-react';
import type { Item, Rune, Resources } from '../../engine/types';

interface RuneModalProps {
    isOpen: boolean;
    onClose: () => void;
    items: Item[];
    resources: Resources;
    souls: number;
    actions: {
        craftRune: () => void;
        socketRune: (itemId: string, runeId: string) => void;
        combineRunes: (runeIds: string[]) => void;
    };
    runes: Rune[]; // Inventory runes
    embedded?: boolean;
}

/** Runas antigas não têm símbolo gravado: usam a gema */
const RuneIcon: React.FC<{ glyph?: string; size?: number }> = ({ glyph, size = 14 }) => <UiIcon glyph={glyph || '💎'} size={size} />;

/** "Runa" é feminino: Rara, Épica, Lendária */
const runeRarity = (rarity: string | undefined): string => rarityLabel(rarity).replace(/o$/, 'a');

export const RuneModal: React.FC<RuneModalProps> = ({ isOpen, onClose, items, resources, souls, actions, runes, embedded = false }) => {
    const [activeTab, setActiveTab] = useState<'forge' | 'fusion'>('forge');
    const [selectedItem, setSelectedItem] = useState<Item | null>(null);
    const [selectedRune, setSelectedRune] = useState<Rune | null>(null);
    
    // Fusion state
    const [selectedFusionRunes, setSelectedFusionRunes] = useState<string[]>([]);

    if (!isOpen) return null;

    const CRAFT_COST = { mithril: 10, souls: 50 };
    const canCraft = resources.mithril >= CRAFT_COST.mithril && souls >= CRAFT_COST.souls;

    const handleSelectFusionRune = (runeId: string) => {
        setSelectedFusionRunes(prev => {
            if (prev.includes(runeId)) {
                return prev.filter(id => id !== runeId);
            }
            if (prev.length >= 3) {
                return prev; // Max 3
            }
            return [...prev, runeId];
        });
    };

    // Calculate fusion logic details
    const selectedRunesData = runes.filter(r => selectedFusionRunes.includes(r.id));
    const isThreeSelected = selectedRunesData.length === 3;
    const sameRarity = isThreeSelected && 
        selectedRunesData[0].rarity === selectedRunesData[1].rarity && 
        selectedRunesData[1].rarity === selectedRunesData[2].rarity;
    const currentRarity = isThreeSelected ? selectedRunesData[0].rarity : null;
    const isFusible = sameRarity && (currentRarity === 'common' || currentRarity === 'rare' || currentRarity === 'epic');

    let nextRarity = '';
    if (isFusible) {
        if (currentRarity === 'common') nextRarity = 'rare';
        else if (currentRarity === 'rare') nextRarity = 'epic';
        else if (currentRarity === 'epic') nextRarity = 'legendary';
    }

    const FUSION_SOULS_COST = 50;
    const canFuse = isFusible && souls >= FUSION_SOULS_COST;

    const executeFusion = () => {
        if (canFuse) {
            actions.combineRunes(selectedFusionRunes);
            setSelectedFusionRunes([]); // Clear slots
        }
    };

    const getRarityColor = (rarity: string) => {
        switch (rarity) {
            case 'legendary': return 'text-orange-400 border-orange-500/50 bg-orange-950/20';
            case 'epic': return 'text-purple-400 border-purple-500/50 bg-purple-950/20';
            case 'rare': return 'text-blue-400 border-blue-500/50 bg-blue-950/20';
            default: return 'text-stone-300 border-stone-600 bg-stone-800';
        }
    };

    const content = (
        <div className={embedded ? "flex flex-col min-h-[480px]" : "bg-stone-900 border-2 border-stone-700 w-full max-w-4xl p-4 md:p-6 rounded relative max-h-[92vh] overflow-y-auto md:max-h-none md:overflow-visible md:h-[620px] flex flex-col"}>
            {!embedded && (
                <button aria-label="Fechar" onClick={onClose} className="absolute top-2 right-2 text-stone-400 hover:text-stone-100 z-10"><X size={16} aria-hidden /></button>
            )}

                {/* Tab Selectors */}
                <div className="flex gap-2 border-b border-stone-700 pb-3 mb-4">
                    <button
                        onClick={() => setActiveTab('forge')}
                        className={`flex-1 md:flex-none justify-center px-2 md:px-4 py-2 rounded font-bold text-xs md:text-sm flex items-center gap-2 transition-colors ${activeTab === 'forge' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400 hover:bg-stone-700'}`}
                    >
                        <Hammer size={16} /> FORJAR & ENCAIXAR
                    </button>
                    <button
                        onClick={() => setActiveTab('fusion')}
                        className={`flex-1 md:flex-none justify-center px-2 md:px-4 py-2 rounded font-bold text-xs md:text-sm flex items-center gap-2 transition-colors ${activeTab === 'fusion' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400 hover:bg-stone-700'}`}
                    >
                        <Sparkles size={16} /> FUSÃO DE RUNAS
                    </button>
                </div>

                {activeTab === 'forge' && (
                    <div className="flex-1 flex flex-col md:flex-row gap-4 md:overflow-hidden">
                        {/* LEFT: CRAFTING */}
                        <div className="md:w-1/3 border-b md:border-b-0 md:border-r border-stone-700 pb-4 md:pb-0 md:pr-4 flex flex-col">
                            <h2 className="text-stone-200 text-lg font-bold mb-4 flex items-center gap-2"><Hammer size={18} /> FORJA DE RUNAS</h2>

                            <div className="md:flex-1 bg-stone-800 p-3 md:p-4 rounded mb-3 md:mb-4 flex flex-col items-center justify-center text-center">
                                <Gem size={44} className="hidden md:block text-stone-200 mb-2" />
                                <div className="text-stone-300 font-bold text-sm">Núcleo Rúnico Instável</div>
                                <div className="text-xs text-stone-400 mt-1 md:mt-2">Raridade e atributo aleatórios</div>
                            </div>

                            <div className="text-xs text-stone-400 mb-2">Custo: {CRAFT_COST.mithril} Mithril, {CRAFT_COST.souls} Almas</div>
                            <button
                                onClick={actions.craftRune}
                                disabled={!canCraft}
                                className={`w-full py-2 rounded font-bold border text-sm ${canCraft ? 'bg-amber-600 border-amber-500 hover:bg-amber-500 text-stone-950' : 'bg-stone-800 border-stone-600 text-stone-500 cursor-not-allowed'}`}
                            >
                                CRIAR RUNA
                            </button>

                            <h3 className="text-stone-100 font-bold mt-4 mb-2 text-sm">INVENTÁRIO ({runes.length})</h3>
                            <div className="max-h-52 md:max-h-none md:flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                                {runes.map(r => (
                                    <div
                                        key={r.id}
                                        onClick={() => setSelectedRune(r)}
                                        className={`p-2 rounded border cursor-pointer text-xs ${selectedRune?.id === r.id ? 'bg-stone-900 border-amber-600' : 'bg-stone-800 border-stone-600 hover:bg-stone-700'}`}
                                    >
                                        <div className={`font-bold flex items-center gap-1 ${r.rarity === 'legendary' ? 'text-orange-400' : r.rarity === 'epic' ? 'text-purple-400' : r.rarity === 'rare' ? 'text-blue-400' : 'text-stone-300'}`}>
                                            <RuneIcon glyph={r.emoji} /> {r.name}
                                        </div>
                                        <div className="text-[10px] text-emerald-400">+{r.value} {statLabel(r.stat)}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* RIGHT: SOCKETING */}
                        <div className="md:w-2/3 flex flex-col">
                            <h2 className="text-stone-200 text-lg font-bold mb-4 flex items-center gap-2"><Zap size={18} /> ENCAIXE DE RUNAS</h2>

                            <div className="flex flex-col md:flex-row gap-4 md:h-full md:overflow-hidden">
                                {/* ITEM LIST */}
                                <div className="max-h-60 md:max-h-none md:w-1/2 overflow-y-auto custom-scrollbar pr-2">
                                    <div className="text-stone-400 text-[10px] mb-2">Escolha o item para encaixar</div>
                                    {items.filter(i => i.rarity !== 'common').map(i => (
                                        <div
                                            key={i.id}
                                            onClick={() => setSelectedItem(i)}
                                            className={`p-2 mb-2 rounded border cursor-pointer text-xs ${selectedItem?.id === i.id ? 'bg-stone-900 border-amber-600' : 'bg-stone-800 border-stone-600 hover:bg-stone-700'} relative`}
                                        >
                                            <div className={`font-bold ${getRarityColor(i.rarity).split(' ')[0]}`}>{i.name}</div>
                                            <div className="text-[10px] text-stone-400">Encaixes: {i.runes?.length || 0} / {i.sockets || 0}</div>
                                            <div className="flex gap-1 mt-1">
                                                {Array.from({ length: i.sockets || 0 }).map((_, idx) => (
                                                    <div key={idx} className={`w-2.5 h-2.5 rounded-full border ${i.runes?.[idx] ? 'bg-amber-600 border-amber-600' : 'bg-stone-950 border-stone-600'}`}></div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* SOCKET ACTION */}
                                <div className="md:w-1/2 bg-stone-800 rounded p-4 border border-stone-600 flex flex-col items-center justify-between">
                                    {selectedItem ? (
                                        <>
                                            <div className="text-center w-full">
                                                <div className="text-md font-bold text-stone-100 mb-2">{selectedItem.name}</div>

                                                <div className="w-full space-y-2 mb-4">
                                                    {Array.from({ length: selectedItem.sockets || 0 }).map((_, idx) => (
                                                        <div key={idx} className="flex items-center gap-2 bg-stone-950 p-2 rounded border border-stone-700 text-xs">
                                                            <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${selectedItem.runes?.[idx] ? 'bg-stone-900 border-stone-700' : 'bg-stone-900 border-stone-600'}`}>
                                                                {selectedItem.runes?.[idx] ? <Gem size={10} className="text-stone-200" /> : null}
                                                            </div>
                                                            <span className="text-stone-300 truncate">
                                                                {selectedItem.runes?.[idx] ? `${selectedItem.runes[idx].name} (+${selectedItem.runes[idx].value} ${statLabel(selectedItem.runes[idx].stat)})` : 'Encaixe vazio'}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {(selectedItem.runes?.length || 0) < (selectedItem.sockets || 0) ? (
                                                <div className="w-full mt-auto">
                                                    <div className="text-xs text-center mb-2 text-stone-400">
                                                        {selectedRune ? `Encaixar ${selectedRune.name}?` : 'Escolha uma runa do inventário'}
                                                    </div>
                                                    <button
                                                        onClick={() => {
                                                            if (selectedItem && selectedRune) {
                                                                actions.socketRune(selectedItem.id, selectedRune.id);
                                                                setSelectedRune(null);
                                                            }
                                                        }}
                                                        disabled={!selectedRune}
                                                        className={`w-full py-2 rounded font-bold text-sm ${selectedRune ? 'bg-amber-600 hover:bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-500 cursor-not-allowed'}`}
                                                    >
                                                        ENCAIXAR RUNA
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="text-red-400 font-bold text-xs mt-auto">SEM ENCAIXES VAZIOS</div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="text-stone-400 md:mt-10 text-xs text-center">Escolha um item para ver os encaixes</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'fusion' && (
                    <div className="flex-1 flex flex-col md:flex-row gap-4 md:overflow-hidden">
                        {/* LEFT: INVENTORY SELECTOR */}
                        <div className="md:w-1/2 md:border-r border-stone-700 md:pr-4 flex flex-col md:h-full">
                            <h2 className="text-stone-200 text-lg font-bold mb-2 flex items-center gap-2"><Sparkles size={18} /> LISTA DE RUNAS ({runes.length})</h2>
                            <p className="text-[10px] text-stone-400 mb-3">Escolha 3 runas da mesma raridade (Comum, Rara ou Épica) para fundi-las em uma runa superior.</p>

                            <div className="max-h-52 md:max-h-none md:flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                                {runes.length === 0 ? (
                                    <div className="text-center text-xs text-stone-400 my-4 md:mt-10">Nenhuma runa. Crie algumas na Forja!</div>
                                ) : (
                                    runes.map(r => {
                                        const isSelected = selectedFusionRunes.includes(r.id);
                                        const rarityColor = getRarityColor(r.rarity);
                                        return (
                                            <div
                                                key={r.id}
                                                onClick={() => handleSelectFusionRune(r.id)}
                                                className={`p-2.5 rounded border cursor-pointer flex items-center justify-between text-xs transition-colors ${
                                                    isSelected 
                                                        ? 'border-stone-700 bg-stone-900 text-stone-100' 
                                                        : 'border-stone-700 bg-stone-800 hover:bg-stone-800'
                                                }`}
                                            >
                                                <div>
                                                    <div className="font-bold flex items-center gap-1">
                                                        <RuneIcon glyph={r.emoji} />
                                                        <span>{r.name}</span>
                                                    </div>
                                                    <div className="text-[10px] text-emerald-400 tabular-nums mt-0.5">+{r.value} {statLabel(r.stat)}</div>
                                                </div>
                                                <span className={`px-2 py-0.5 rounded text-[10px] border tabular-nums font-bold ${rarityColor}`}>
                                                    {runeRarity(r.rarity)}
                                                </span>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        {/* RIGHT: ALTAR DA FUSÃO */}
                        <div className="md:w-1/2 flex flex-col justify-between bg-stone-800 rounded p-4 md:p-5 border border-stone-700">
                            <div className="text-center">
                                <h3 className="text-stone-100 text-md font-bold mb-6 flex items-center justify-center gap-2">
                                    <RefreshCw className="text-stone-200" style={{ animationDuration: '8s' }} size={16} /> ALTAR DA FUSÃO
                                </h3>

                                {/* 3 Slots + Upgraded Slot Graphic */}
                                <div className="flex flex-col items-center mb-6">
                                    <div className="flex justify-center gap-4 mb-6">
                                        {[0, 1, 2].map(idx => {
                                            const runeInSlot = selectedRunesData[idx];
                                            return (
                                                <div 
                                                    key={idx}
                                                    onClick={() => runeInSlot && handleSelectFusionRune(runeInSlot.id)}
                                                    className={`w-14 h-14 rounded-full border-2 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                                                        runeInSlot 
                                                            ? `border-amber-600 bg-stone-900 text-stone-100 hover:border-red-500` 
                                                            : 'border-dashed border-stone-600 bg-stone-800 text-stone-400 hover:border-stone-500'
                                                    }`}
                                                    title={runeInSlot ? 'Clique para remover' : 'Escolha uma runa da lista'}
                                                >
                                                    {runeInSlot ? (
                                                        <>
                                                            <RuneIcon glyph={runeInSlot.emoji} size={18} />
                                                            <span className="text-[10px] truncate max-w-[48px] tabular-nums opacity-80">{runeInSlot.name.split(' ').pop()}</span>
                                                        </>
                                                    ) : (
                                                        <span className="text-xs font-bold text-stone-400">{idx + 1}</span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Arrow down */}

                                    {/* Result Slot */}
                                    <div className={`w-20 h-20 rounded-full border-2 flex flex-col items-center justify-center ${
                                        isFusible 
                                            ? 'border-stone-700 bg-stone-900 text-stone-100' 
                                            : 'border-dashed border-stone-700 bg-stone-950 text-stone-400'
                                    }`}>
                                        {isFusible ? (
                                            <>
                                                <Sparkles className="text-stone-200 text-xl" />
                                                <span className="text-[10px] tabular-nums font-bold mt-1 text-stone-200">
                                                    RUNA {runeRarity(nextRarity)}
                                                </span>
                                            </>
                                        ) : (
                                            <Gem size={28} className="opacity-20" />
                                        )}
                                    </div>
                                </div>

                                {/* Guidance / Warning Messages */}
                                <div className="h-12 flex flex-col items-center justify-center text-center px-4 bg-stone-900 rounded border border-stone-700">
                                    {!isThreeSelected ? (
                                        <span className="text-xs text-stone-400">Escolha <strong className="text-stone-200">3 runas</strong> da lista para começar.</span>
                                    ) : !sameRarity ? (
                                        <span className="text-xs text-red-400 font-bold">Raridades diferentes! As 3 runas precisam ter a mesma raridade.</span>
                                    ) : !isFusible ? (
                                        <span className="text-xs text-stone-200 font-bold">Runas lendárias não podem ser fundidas!</span>
                                    ) : (
                                        <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                                            Pronto! Rende 1 runa <span className="uppercase">{runeRarity(nextRarity)}</span> aleatória.
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Action Area */}
                            <div className="w-full mt-4">
                                <div className="flex justify-between items-center text-xs text-stone-400 mb-2 px-1">
                                    <span>Custo: {FUSION_SOULS_COST} Almas</span>
                                    <span>Suas Almas: {souls}</span>
                                </div>
                                <button
                                    onClick={executeFusion}
                                    disabled={!canFuse}
                                    className={`w-full py-3 rounded font-bold text-xs transition-colors duration-300 ${
                                        canFuse 
                                            ? 'bg-amber-600 hover:bg-amber-500 text-stone-950' 
                                            : 'bg-stone-800 text-stone-500 border border-stone-700 cursor-not-allowed'
                                    }`}
                                >
                                    FUNDIR RUNAS
                                </button>
                            </div>
                        </div>
                    </div>
                )}
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="armory" className="absolute inset-0 z-50 flex items-center justify-center bg-stone-950">
            {content}
        </div>
    );
};
