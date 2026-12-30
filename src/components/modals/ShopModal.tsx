import React from 'react';
import { Ghost, X } from 'lucide-react';
import type { GameActions, Talent, Boss } from '../../engine/types';

interface ShopModalProps {
    isOpen: boolean;
    onClose: () => void;
    souls: number;
    talents: Talent[];
    boss: Boss;
    actions: GameActions;
    embedded?: boolean;
}

export const ShopModal: React.FC<ShopModalProps> = ({ isOpen, onClose, actions, souls, talents, boss, embedded = false }) => {
    const [buyAmount, setBuyAmount] = React.useState<1 | 10 | 100>(1);
    if (!isOpen) return null;

    const content = (
        <div className={embedded ? "bg-stone-900 border border-stone-700 w-full p-4 rounded relative tabular-nums" : "bg-stone-900 border-2 border-stone-700 w-full max-w-lg p-4 rounded relative"}>
            {!embedded && (
                <button aria-label="Fechar" onClick={onClose} className="absolute top-2 right-2 text-stone-400 hover:text-stone-100"><X size={16} aria-hidden /></button>
            )}
                <h2 className="text-center text-stone-200 text-xl font-bold mb-4 flex items-center justify-center gap-2"><Ghost /> LOJA DE TALENTOS DE ALMA</h2>

                <div className="flex justify-between items-center mb-4 bg-stone-800 p-2 rounded">
                    <div className="text-stone-100">Almas: <span className="text-stone-200 font-bold">{souls}</span></div>
                    <div className="flex gap-1">
                        {[1, 10, 100].map(amt => (
                            <button
                                key={amt}
                                onClick={() => setBuyAmount(amt as 1 | 10 | 100)}
                                className={`px-2 py-1 text-xs rounded border ${buyAmount === amt ? 'bg-amber-600 border-amber-500 text-stone-950' : 'bg-stone-700 border-stone-600 text-stone-400'}`}
                            >
                                x{amt}
                            </button>
                        ))}
                    </div>
                </div>

                {souls > 1000 && (
                    <div className="mb-4 bg-stone-900 p-2 rounded border border-yellow-500 text-center">
                        <button onClick={actions.triggerAscension} className="text-yellow-400 font-bold w-full">Ascender (Ganhar Divindade)</button>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-2 max-h-[40vh] overflow-y-auto mb-4">
                    {talents.map(t => (
                        <div key={t.id} className="bg-stone-800 p-3 rounded flex justify-between items-center border border-stone-700">
                            <div>
                                <div className="text-yellow-400 font-bold text-sm">{t.name} <span className="text-xs text-stone-400">(Nvl {t.level}/{t.maxLevel})</span></div>
                                <div className="text-[10px] text-stone-400">{t.description}</div>
                            </div>
                            <button
                                onClick={() => actions.buyTalent(t.id, buyAmount)}
                                disabled={souls < t.cost || t.level >= t.maxLevel}
                                className={`text-[10px] px-3 py-1 rounded border ${souls >= t.cost && t.level < t.maxLevel ? 'bg-amber-600 border-amber-500 hover:bg-amber-500 text-stone-950' : 'bg-stone-700 border-stone-600 opacity-50'}`}
                            >
                                {t.level >= t.maxLevel ? 'MÁX' : `Melhorar x${buyAmount} (~${t.cost * buyAmount})`}
                            </button>
                        </div>
                    ))}
                </div>

                {/* Rebirth Button inside Shop for visibility */}
                {boss.level > 10 && (
                    <div className="mt-2 text-center border-t border-stone-600 pt-2">
                        <div className="text-stone-400 text-xs mb-1">Travado? Resete por Almas.</div>
                        <button onClick={actions.triggerRebirth} className="btn-retro bg-red-950 text-red-200 border border-red-500 px-6 py-2 rounded hover:bg-red-800 w-full">RENASCER ( +{Math.floor(boss.level / 5)} Almas )</button>
                    </div>
                )}
        </div>
    );

    if (embedded) return content;

    return (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-stone-950">
            {content}
        </div>
    );
};
