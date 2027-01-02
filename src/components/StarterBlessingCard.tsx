import React, { useState } from 'react';
import { Coins, Sword, Zap, type LucideIcon } from 'lucide-react';
import { STARTER_BLESSINGS, getStarterBlessing, type StarterBlessingId } from '../engine/starterBlessing';

const ICONS: Record<StarterBlessingId, LucideIcon> = { swift_blade: Sword, merchant_purse: Coins, arcane_focus: Zap };

/** A escolha do Andar 5. Não cobre a luta; selecionar e confirmar evita um toque errado que não tem volta. */
export const StarterBlessingCard: React.FC<{ onChoose: (id: StarterBlessingId) => void }> = ({ onChoose }) => {
    const [selected, setSelected] = useState<StarterBlessingId | null>(null);
    const blessing = getStarterBlessing(selected);
    return (
        <section data-testid="starter-blessing" aria-labelledby="starter-blessing-title" className="mx-2 my-1 px-2 py-1 flex flex-wrap items-center gap-x-2 gap-y-1 flex-shrink-0 bg-stone-900 border border-amber-700 rounded text-[11px] leading-tight text-stone-300">
            <div className="shrink-0">
                <p id="starter-blessing-title" className="font-bold text-stone-100">Escolha sua Bênção</p>
                <p>Vale até Renascer</p>
            </div>
            <div className="flex-1 min-w-[18rem] grid grid-cols-3 gap-1">
                {STARTER_BLESSINGS.map(b => {
                    const Icon = ICONS[b.id];
                    return (
                        <button
                            key={b.id}
                            type="button"
                            aria-pressed={selected === b.id}
                            title={b.effectText}
                            onClick={() => setSelected(b.id)}
                            className={`px-1.5 py-1 flex items-center gap-1.5 rounded border text-left transition-colors ${selected === b.id ? 'border-amber-500 bg-stone-800' : 'border-stone-700 bg-stone-950 hover:border-stone-500'}`}
                        >
                            <Icon size={14} className="shrink-0 text-amber-400" aria-hidden />
                            <span className="min-w-0">
                                <span className="block font-bold text-stone-100">{b.name}</span>
                                <span className="block">{b.shortText}</span>
                            </span>
                        </button>
                    );
                })}
            </div>
            <button
                type="button"
                disabled={!blessing}
                aria-label={blessing ? `Escolher ${blessing.name}` : 'Selecione uma bênção'}
                onClick={() => blessing && onChoose(blessing.id)}
                className="shrink-0 h-8 px-3 rounded font-bold bg-amber-600 hover:bg-amber-500 text-stone-950 transition-colors disabled:bg-stone-800 disabled:text-stone-400 disabled:cursor-not-allowed"
            >
                Escolher
            </button>
        </section>
    );
};
