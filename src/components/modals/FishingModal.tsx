import React, { useState } from 'react';
import { Fish, Anchor, X } from 'lucide-react';
import { FISH_SPECIES, type FishSpecies } from '../../engine/fishing';
import { soundManager } from '../../engine/sound';

interface FishingModalProps {
    isOpen: boolean;
    onClose: () => void;
    fishCount: number;
    legendaryCount: number;
    /** Sorteia a pesca no motor do jogo (peixe, espécie e lendário) */
    onCast: () => void;
    fishSpecies: Record<string, number>;
    items?: any[];
    convertSeasonalFish?: () => void;
    /** Posto de trabalho da Doca */
    children?: React.ReactNode;
    /** Quando true, renderiza sem backdrop/modal externo (uso dentro do ProvisionsHubModal) */
    embedded?: boolean;
}

export const FishingModal: React.FC<FishingModalProps> = ({ isOpen, onClose, fishCount, legendaryCount, onCast, fishSpecies, items = [], convertSeasonalFish, children, embedded = false }) => {
    const [animate, setAnimate] = useState(false);

    if (!isOpen) return null;

    const handleCast = () => {
        setAnimate(true);
        setTimeout(() => setAnimate(false), 500);

        onCast();
        soundManager.playHit();
    };

    const content = (
        <div className={embedded ? 'w-full max-w-lg mx-auto relative' : 'bg-stone-900 border-2 border-stone-700 rounded p-6 max-w-md w-full max-h-[90vh] overflow-y-auto relative'}>
            {!embedded && (
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-stone-400 hover:text-stone-100 transition-colors" aria-label="Fechar"><X size={16} aria-hidden /></button>
            )}

                <div className="text-center mb-8">
                    <div className="w-20 h-20 mx-auto bg-stone-900 rounded-full flex items-center justify-center border-2 border-stone-700 mb-4 relative overflow-hidden">
                        <Anchor className={`w-10 h-10 text-stone-300 transition-transform duration-500 ${animate ? 'translate-y-4' : ''}`} />
                    </div>
                    <h2 className="text-2xl font-bold text-stone-100">
                        O Cais de Pesca
                    </h2>
                    <p className="text-stone-400 text-sm">Relaxe e jogue sua linha.</p>
                </div>

                <div className="bg-stone-800 p-6 rounded border border-stone-700 text-center mb-6">
                    <div className="flex items-center justify-center gap-3 text-4xl mb-2">
                        <Fish className="w-8 h-8 text-stone-200" />
                        <span className="tabular-nums text-stone-100">{fishCount}</span>
                    </div>
                    <p className="text-xs text-stone-400">Peixes Capturados</p>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-6">
                    {(Object.keys(FISH_SPECIES) as FishSpecies[]).map(id => (
                        <div key={id} className="bg-stone-800 p-2 rounded border border-stone-700 text-center">
                            <div className="text-xl">{FISH_SPECIES[id].emoji} <span className="tabular-nums text-sm text-stone-100">{fishSpecies[id] || 0}</span></div>
                            <div className="text-[10px] text-stone-400">{FISH_SPECIES[id].name}</div>
                        </div>
                    ))}
                    <p className="col-span-3 text-[10px] text-stone-400 text-center">Espécies nobres são ingredientes da cozinha da Taverna.</p>
                </div>

                {legendaryCount > 0 && (
                    <div className="bg-stone-900 p-4 rounded border border-stone-700 text-center mb-6">
                        <p className="text-yellow-400 font-bold text-sm mb-1">Peixes Lendários</p>
                        <p className="text-2xl text-yellow-200 tabular-nums">{legendaryCount}</p>
                    </div>
                )}

                {children}

                <button
                    onClick={handleCast}
                    className="w-full py-4 bg-amber-600 hover:bg-amber-500 rounded font-bold text-stone-950 transform transition-colors"
                >
                    LANÇAR LINHA
                </button>

                {(() => {
                    const seasonalFishCount = (items || []).filter(item => item?.id === 'seasonal_fish' || item?.name === 'Peixe Sazonal').length;
                    return (
                        <div className="bg-stone-950 p-4 rounded border border-stone-700 text-center mt-6">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs text-emerald-400 font-bold text-left">Ecologia Sazonal</span>
                                <span className="text-xs text-emerald-400 tabular-nums font-bold">{seasonalFishCount} no Inventário</span>
                            </div>
                            <p className="text-[10px] text-stone-400 text-left leading-relaxed mb-3">
                                Peixes sazonais capturados durante eventos sazonais podem ser convertidos em almas de prestígio para acelerar sua progressão.
                            </p>
                            <button
                                onClick={convertSeasonalFish}
                                disabled={seasonalFishCount === 0}
                                className={`w-full py-2.5 rounded font-bold text-xs border transition-colors duration-300 ${
                                    seasonalFishCount > 0
                                        ? 'bg-amber-600 hover:bg-amber-500 border-amber-500 text-stone-950'
                                        : 'bg-stone-800 border-stone-700 text-stone-400 cursor-not-allowed'
                                }`}
                            >
                                Converter em Almas (+{seasonalFishCount * 500})
                            </button>
                        </div>
                    );
                })()}
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="town" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 tabular-nums">
            {content}
        </div>
    );
};
