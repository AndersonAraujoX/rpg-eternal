import { resourceLabel, statLabel } from '../../utils/labels';
import React from 'react';
import { FlaskConical, Sparkles, X } from 'lucide-react';
import { POTIONS } from '../../engine/types';
import type { Resources, Potion } from '../../engine/types';

interface AlchemyModalProps {
    isOpen: boolean;
    onClose: () => void;
    resources: Resources;
    activePotions: { id: string, name: string, effect: Potion['effect'], value: number, endTime: number }[];
    brewPotion: (id: string) => void;
    sedativeStock?: number;
    children?: React.ReactNode;
    embedded?: boolean;
}

export const AlchemyModal: React.FC<AlchemyModalProps> = ({ isOpen, onClose, resources, activePotions, brewPotion, sedativeStock = 0, children, embedded = false }) => {
    const [now, setNow] = React.useState(0);

    React.useEffect(() => {
        if (isOpen) {
            setNow(Date.now());
            const interval = setInterval(() => setNow(Date.now()), 1000);
            return () => clearInterval(interval);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const canAfford = (p: Potion) => {
        return p.cost.every(c => (resources[c.type] || 0) >= c.amount);
    };

    const content = (
        <div className={embedded ? 'w-full relative' : 'bg-stone-900 border-2 border-stone-700 rounded p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto relative'}>
            {!embedded && (
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-stone-400 hover:text-stone-100 transition-colors" aria-label="Fechar"><X size={16} aria-hidden /></button>
            )}

                <div className="flex items-center gap-3 mb-6 border-b border-stone-700 pb-4">
                    <div className="p-3 bg-stone-900 rounded border border-stone-700">
                        <FlaskConical className="w-6 h-6 text-stone-200" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-stone-100">
                            Laboratório do Alquimista
                        </h2>
                        <p className="text-stone-400 text-sm">Prepare elixires potentes com os materiais coletados.</p>
                    </div>
                </div>

                {/* Active Potions */}
                {activePotions.length > 0 && (
                    <div className="mb-6 p-4 bg-stone-900 rounded border border-stone-700">
                        <h3 className="text-sm font-semibold text-stone-200 mb-2 flex items-center gap-2">
                            <Sparkles className="w-4 h-4" /> Efeitos Ativos
                        </h3>
                        <div className="space-y-1">
                            {activePotions.map(p => (
                                <div key={p.id} className="text-xs flex justify-between text-stone-200">
                                    <span>{p.name} (+{(p.value * 100).toFixed(0)}% {statLabel(p.effect)})</span>
                                    <span>{Math.ceil((p.endTime - now) / 1000)}s</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="grid gap-4 max-h-[50vh] overflow-y-auto pr-2">
                    {POTIONS.map(p => (
                        <div key={p.id} className="flex justify-between items-center bg-stone-800 p-4 rounded border border-stone-700 hover:border-stone-500 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="text-2xl">{p.emoji}</div>
                                <div>
                                    <h4 className="font-bold text-stone-200">{p.name}</h4>
                                    <p className="text-xs text-stone-400">
                                        {p.description}
                                        {p.effect === 'sedative' && <span className="text-stone-200"> Em estoque: {sedativeStock}.</span>}
                                    </p>
                                    <div className="flex gap-2 mt-1">
                                        {p.cost.map((c, i) => (
                                            <span key={i} className={`text-xs px-1.5 py-0.5 rounded border ${(resources[c.type] || 0) >= c.amount
                                                ? 'bg-stone-700 text-stone-300 border-stone-600'
                                                : 'bg-red-950 text-red-400 border-red-800'
                                                }`}>
                                                {c.amount} {resourceLabel(c.type)}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => brewPotion(p.id)}
                                disabled={!canAfford(p)}
                                className={`px-4 py-2 rounded text-sm font-bold transition-colors ${canAfford(p)
                                    ? 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                                    : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                    }`}
                            >
                                Preparar
                            </button>
                        </div>
                    ))}
                </div>
                {children}
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="town" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 tabular-nums">
            {content}
        </div>
    );
};
