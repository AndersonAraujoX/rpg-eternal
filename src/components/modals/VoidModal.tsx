import React from 'react';
import { Ghost, Zap, Skull, X, Lock, Sparkles } from 'lucide-react';
import type { GameActions } from '../../engine/types';
import { getVoidDarkGiftStatuses } from '../../engine/mysteriousEntity';
import { MysteriousEntityPanel } from '../MysteriousEntityPanel';
import { formatNumber } from '../../utils';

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

    const gifts = getVoidDarkGiftStatuses(voidAscensions, voidMatter);

    const content = (
        <div className={embedded ? 'bg-stone-900 border border-stone-700 w-full max-w-xl mx-auto p-6 rounded relative text-stone-100 tabular-nums space-y-5' : 'bg-stone-900 border-2 border-stone-700 w-full max-w-lg p-6 rounded relative text-stone-100 space-y-5'}>
            {!embedded && (
                <button aria-label="Fechar" onClick={onClose} className="absolute top-2 right-2 text-stone-400 hover:text-stone-100"><X size={16} aria-hidden /></button>
            )}
            <h2 className="text-stone-200 text-2xl sm:text-3xl font-bold flex items-center justify-center gap-2 tabular-nums">
                <Ghost aria-hidden /> DIMENSÃO DO VAZIO
            </h2>

            <MysteriousEntityPanel ascensions={voidAscensions} context="void" />

            <div className="flex flex-col gap-3 justify-center">
                <button
                    onClick={() => { actions.enterVoid(); onClose(); }}
                    disabled={voidActive}
                    className={`px-6 py-3 font-bold rounded flex items-center gap-2 justify-center transition-colors ${voidActive ? 'bg-stone-800 text-stone-400 cursor-not-allowed border border-stone-600' : 'bg-amber-600 hover:bg-amber-500 text-stone-950'}`}
                >
                    <Skull size={16} aria-hidden /> {voidActive ? `NA DIMENSÃO (${voidTimer}s)` : 'ENTRAR NA DIMENSÃO DO VAZIO (30s)'}
                </button>

                <div className="border-t border-stone-700 pt-3">
                    <h3 className="text-center font-bold text-red-400 mb-2 text-xs uppercase tracking-wide">Desafio Final</h3>
                    <button
                        onClick={() => { actions.challengeVoidCore(); onClose(); }}
                        disabled={voidAscensions < 5}
                        className={`w-full px-6 py-3 font-bold rounded flex items-center gap-2 justify-center border-2 text-sm
                            ${voidAscensions >= 5 ? 'bg-red-950 border-red-500 hover:bg-red-800 text-red-200' : 'bg-stone-950 border-stone-700 text-stone-500 cursor-not-allowed'}`}
                    >
                        <Skull size={16} aria-hidden />
                        {voidAscensions >= 5 ? 'INVOCAR O NÚCLEO DO VAZIO' : `BLOQUEADO (Ascensões: ${voidAscensions}/5)`}
                    </button>
                </div>
            </div>

            <div>
                <div className="flex items-center justify-between border-b border-stone-700 pb-1.5 mb-2.5">
                    <h3 className="text-base font-bold text-stone-100">Dons das Trevas</h3>
                    <span className="text-xs text-stone-300">
                        Matéria do Vazio: <strong className="text-amber-400">{voidMatter}</strong>
                    </span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                    {gifts.map(gift => {
                        const GiftIcon = gift.chargesUltimate && !gift.soulBaseMultiplier ? Zap : Sparkles;
                        return (
                            <div
                                key={gift.id}
                                data-testid={`void-gift-${gift.id}`}
                                className="flex flex-wrap justify-between items-center gap-2 bg-stone-950 p-2.5 rounded border border-stone-700"
                            >
                                <div className="flex items-start gap-2 min-w-0 flex-1">
                                    {gift.unlocked ? (
                                        <GiftIcon className="text-amber-400 shrink-0 mt-0.5" size={15} aria-hidden />
                                    ) : (
                                        <Lock className="text-stone-500 shrink-0 mt-0.5" size={15} aria-hidden />
                                    )}
                                    <div className="min-w-0">
                                        <div className={`text-sm font-bold ${gift.unlocked ? 'text-stone-100' : 'text-stone-400'}`}>
                                            {gift.name}
                                            {gift.soulBonusPreview > 0 && (
                                                <span className="ml-1.5 text-[11px] font-semibold text-emerald-400">
                                                    +{formatNumber(gift.soulBonusPreview)} Almas
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-[11px] text-stone-400">
                                            {gift.unlocked ? gift.description : `Requer Ascensão ${gift.minAscensions} para despertar.`}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => actions.buyDarkGift(gift.cost, gift.id)}
                                    className="px-3 py-1.5 bg-stone-900 rounded border border-stone-700 hover:border-amber-600 disabled:opacity-50 disabled:hover:border-stone-700 disabled:cursor-not-allowed text-xs font-bold shrink-0"
                                    disabled={!gift.available}
                                >
                                    {gift.unlocked ? (
                                        <>Custo: {gift.cost} <Ghost size={10} className="inline" aria-hidden /></>
                                    ) : (
                                        `Asc. ${gift.minAscensions}`
                                    )}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="eternity" className="absolute inset-0 z-50 flex items-center justify-center bg-stone-950 p-3">
            {content}
        </div>
    );
};
