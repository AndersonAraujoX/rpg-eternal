import React, { useState } from 'react';
import { Coins, Sword, Zap, type LucideIcon } from 'lucide-react';
import { STARTER_BLESSINGS, getStarterBlessing, type StarterBlessingId } from '../engine/starterBlessing';
import { AriaPortrait } from './common/AriaPortrait';

const ICONS: Record<StarterBlessingId, LucideIcon> = { swift_blade: Sword, merchant_purse: Coins, arcane_focus: Zap };

/** A escolha do Andar 5. Não cobre a luta; selecionar e confirmar evita um toque errado que não tem volta. */
export const StarterBlessingCard: React.FC<{ onChoose: (id: StarterBlessingId) => void }> = ({ onChoose }) => {
    const [selected, setSelected] = useState<StarterBlessingId | null>(null);
    const blessing = getStarterBlessing(selected);
    return (
        <section data-testid="starter-blessing" aria-labelledby="starter-blessing-title" className="mx-2 my-1 p-3 flex-shrink-0 bg-stone-900 border border-amber-700 rounded text-xs text-stone-300">
            <div className="flex items-center gap-2.5 mb-2">
                <AriaPortrait size="sm" emotion="happy" />
                <div className="min-w-0">
                    <p id="starter-blessing-title" className="text-sm font-bold text-stone-100">Escolha sua Bênção</p>
                    <p>Você chegou ao Andar 5. Leve uma com você até o próximo Renascer.</p>
                </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
                {STARTER_BLESSINGS.map(b => {
                    const Icon = ICONS[b.id];
                    return (
                        <button
                            key={b.id}
                            type="button"
                            aria-pressed={selected === b.id}
                            onClick={() => setSelected(b.id)}
                            className={`p-2 rounded border text-left transition-colors ${selected === b.id ? 'border-amber-500 bg-stone-800' : 'border-stone-700 bg-stone-950 hover:border-stone-500'}`}
                        >
                            <span className="flex items-center gap-1.5 font-bold text-stone-100"><Icon size={14} className="shrink-0 text-amber-400" aria-hidden />{b.name}</span>
                            <span className="block mt-1 text-[11px]">{b.effectText}</span>
                        </button>
                    );
                })}
            </div>
            <button
                type="button"
                disabled={!blessing}
                onClick={() => blessing && onChoose(blessing.id)}
                className="mt-2 w-full py-2 rounded font-bold bg-amber-600 hover:bg-amber-500 text-stone-950 transition-colors disabled:bg-stone-800 disabled:text-stone-400 disabled:cursor-not-allowed"
            >
                {blessing ? `Escolher ${blessing.name}` : 'Selecione uma bênção'}
            </button>
        </section>
    );
};
