import React from 'react';
import { Ghost, Zap, Skull, X } from 'lucide-react';
import type { GameActions } from '../../engine/types';

interface VoidModalProps {
    isOpen: boolean;
    onClose: () => void;
    voidMatter: number;
    actions: GameActions;
    voidAscensions: number;
    voidActive: boolean;
    voidTimer: number;
    /** Renderiza o conteúdo embutido dentro do EternityHubModal */
    embedded?: boolean;
}

export const VoidModal: React.FC<VoidModalProps> = ({ isOpen, onClose, voidMatter, actions, voidAscensions, voidActive, voidTimer, embedded = false }) => {
    if (!isOpen) return null;

    const content = (
        <div className={embedded ? 'bg-stone-900 border border-stone-700 w-full max-w-xl mx-auto p-6 rounded relative text-stone-100 tabular-nums' : 'bg-stone-900 border-2 border-stone-700 w-full max-w-lg p-6 rounded relative text-stone-100'}>
            {!embedded && (
                <button aria-label="Fechar" onClick={onClose} className="absolute top-2 right-2 text-stone-400 hover:text-stone-100"><X size={16} aria-hidden /></button>
            )}
            <h2 className="text-stone-200 text-3xl font-bold mb-4 flex items-center justify-center gap-2 tabular-nums"><Ghost /> DIMENSÃO DO VAZIO</h2>

                <div className="flex flex-col gap-4 justify-center mb-6">
                    <button
                        onClick={() => { actions.enterVoid(); onClose(); }}
                        disabled={voidActive}
                        className={`px-6 py-3 font-bold rounded flex items-center gap-2 justify-center transition-colors ${voidActive ? 'bg-stone-800 text-stone-400 cursor-not-allowed border-stone-600' : 'bg-amber-600 hover:bg-amber-500 text-stone-950'}`}
                    >
                        <Skull /> {voidActive ? `NA DIMENSÃO (${voidTimer}s)` : 'ENTRAR NA DIMENSÃO DO VAZIO (30s)'}
                    </button>

                    <div className="border-t border-stone-700 pt-4 mt-2">
                        <h3 className="text-center font-bold text-red-400 mb-2">DESAFIO FINAL</h3>
                        <button
                            onClick={() => { actions.challengeVoidCore(); onClose(); }}
                            disabled={voidAscensions < 5}
                            className={`w-full px-6 py-4 font-bold rounded flex items-center gap-2 justify-center border-2 
                                ${voidAscensions >= 5 ? 'bg-red-950 border-red-500 hover:bg-red-800 text-red-200' : 'bg-stone-900 border-stone-700 text-stone-500 cursor-not-allowed'}`}
                        >
                            <Skull className={voidAscensions >= 5 ? "" : ""} />
                            {voidAscensions >= 5 ? "INVOCAR O NÚCLEO DO VAZIO" : `BLOQUEADO (Ascensões: ${voidAscensions}/5)`}
                        </button>
                    </div>
                </div>

                <h3 className="text-xl font-bold text-stone-200 mb-2 border-b border-stone-700 pb-1">Dons das Trevas</h3>
                <div className="grid grid-cols-1 gap-2">
                    <div className="flex justify-between items-center bg-stone-900 p-2 rounded border border-stone-700">
                        <div className="flex items-center gap-2">
                            <Zap className="text-yellow-400" size={16} />
                            <span>Carga do Vazio (Ultimate Instantâneo)</span>
                        </div>
                        <button
                            onClick={() => actions.buyDarkGift(1, 'ult_charge')}
                            className="px-3 py-1 bg-stone-950 rounded border border-stone-700 hover:bg-stone-800 text-xs"
                            disabled={voidMatter < 1}
                        >
                            Custo: 1 <Ghost size={10} className="inline" />
                        </button>
                    </div>
                    <div className="p-2 text-xs text-stone-200 text-center">
                        Mais conhecimento proibido em breve...
                    </div>
                </div>

                <div className="mt-4 text-center text-xs text-stone-300">
                    Matéria do Vazio Atual: {voidMatter}
                </div>
            </div>
    );

    if (embedded) return content;

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-stone-950">
            {content}
        </div>
    );
};
