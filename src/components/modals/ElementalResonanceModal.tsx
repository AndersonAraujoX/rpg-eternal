import React from 'react';
import { Sparkles, Flame, Droplet, Sun, Moon, Leaf, Compass, X } from 'lucide-react';
import type { ElementType } from '../../engine/types';
import { formatNumber } from '../../utils';

interface ElementalResonanceModalProps {
    isOpen: boolean;
    onClose: () => void;
    elementalResonance: Record<ElementType, number>;
    elementalEssences: Record<ElementType, number>;
    actions: {
        upgradeResonance: (element: ElementType) => void;
    };
    embedded?: boolean;
}

interface ElementInfo {
    id: ElementType;
    name: string;
    description: string;
    colorClass: string;
    bgClass: string;
    borderClass: string;
    icon: React.ReactNode;
    emoji: string;
}

export const ElementalResonanceModal: React.FC<ElementalResonanceModalProps> = ({
    isOpen,
    onClose,
    elementalResonance,
    elementalEssences,
    actions,
    embedded = false
}) => {
    if (!isOpen) return null;

    const ELEMENTS_INFO: ElementInfo[] = [
        {
            id: 'neutral',
            name: 'Equilíbrio (Neutro)',
            description: '+1.5% Ouro & XP globais por nível',
            colorClass: 'text-stone-300',
            bgClass: 'bg-stone-950',
            borderClass: 'border-stone-700 hover:border-stone-600',
            icon: <Compass className="w-5 h-5 text-stone-400" />,
            emoji: '⚪'
        },
        {
            id: 'fire',
            name: 'Chama (Fogo)',
            description: '+2.5% multiplicador de Dano por nível',
            colorClass: 'text-red-400',
            bgClass: 'bg-red-950',
            borderClass: 'border-red-800 hover:border-red-800',
            icon: <Flame className="w-5 h-5 text-red-400" />,
            emoji: '🔥'
        },
        {
            id: 'water',
            name: 'Maré (Água)',
            description: '+1.5% HP Máximo & Defesa por nível',
            colorClass: 'text-stone-200',
            bgClass: 'bg-stone-900',
            borderClass: 'border-stone-700 hover:border-stone-500',
            icon: <Droplet className="w-5 h-5 text-stone-300" />,
            emoji: '💧'
        },
        {
            id: 'nature',
            name: 'Crescimento (Natureza)',
            description: '+2.0% Velocidade de combate por nível',
            colorClass: 'text-emerald-400',
            bgClass: 'bg-stone-900',
            borderClass: 'border-stone-700 hover:border-stone-500',
            icon: <Leaf className="w-5 h-5 text-emerald-400" />,
            emoji: '🍃'
        },
        {
            id: 'light',
            name: 'Aurora (Luz)',
            description: '+1.0% Roubo de Vida global por nível',
            colorClass: 'text-yellow-400',
            bgClass: 'bg-stone-900',
            borderClass: 'border-stone-700 hover:border-stone-500',
            icon: <Sun className="w-5 h-5 text-yellow-400" />,
            emoji: '☀️'
        },
        {
            id: 'dark',
            name: 'Eclipse (Trevas)',
            description: '+2.0% Dano Crítico global por nível',
            colorClass: 'text-stone-200',
            bgClass: 'bg-stone-900',
            borderClass: 'border-stone-700 hover:border-stone-500',
            icon: <Moon className="w-5 h-5 text-stone-300" />,
            emoji: '🌑'
        }
    ];

    const getUpgradeCost = (currentLevel: number) => {
        return Math.floor(10 * Math.pow(1.5, currentLevel));
    };

    const content = (
        <div className={embedded ? "relative tabular-nums" : "bg-stone-900 border-2 border-stone-700 rounded p-6 max-w-3xl w-full relative"}>
            {!embedded && (
                <button aria-label="Fechar"
                    onClick={onClose}
                    className="absolute top-4 right-4 text-stone-400 hover:text-stone-100 transition-colors"
                >
                    <X size={20} />
                </button>
            )}

                <div className="flex items-center gap-3 mb-6 border-b border-stone-700 pb-4">
                    <div className="p-3 bg-stone-900 rounded border border-stone-700">
                        <Sparkles className="w-6 h-6 text-stone-200" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-stone-100">
                            Templo Elemental
                        </h2>
                        <p className="text-stone-400 text-sm">Use essências extraídas de chefes e monstros para despertar ressonâncias elementais permanentes.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-1">
                    {ELEMENTS_INFO.map(el => {
                        const level = elementalResonance[el.id] || 0;
                        const essence = elementalEssences[el.id] || 0;
                        const cost = getUpgradeCost(level);
                        const canUpgrade = essence >= cost;

                        return (
                            <div
                                key={el.id}
                                className={`flex flex-col justify-between p-4 rounded border transition-colors duration-300 ${el.bgClass} ${el.borderClass}`}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-1.5 bg-stone-950 rounded border border-stone-700">
                                            {el.icon}
                                        </div>
                                        <div>
                                            <h4 className={`font-bold ${el.colorClass}`}>{el.name}</h4>
                                            <span className="text-stone-400 text-[10px]">Ressonância Atual</span>
                                        </div>
                                    </div>
                                    <div className="bg-stone-950 px-2 py-0.5 rounded border border-stone-700 text-xs font-bold text-stone-200">
                                        Nível {level}
                                    </div>
                                </div>

                                <div className="my-3 text-xs text-stone-300 leading-relaxed min-h-[32px]">
                                    {el.description}
                                    <div className="text-[10px] text-stone-400 mt-0.5">
                                        Bônus atual: <span className="text-stone-200 font-semibold">
                                            {el.id === 'neutral' && `+${(level * 1.5).toFixed(1)}% Ouro/XP`}
                                            {el.id === 'fire' && `+${(level * 2.5).toFixed(1)}% Dano`}
                                            {el.id === 'water' && `+${(level * 1.5).toFixed(1)}% HP & Defesa`}
                                            {el.id === 'nature' && `+${(level * 2.0).toFixed(1)}% Velocidade`}
                                            {el.id === 'light' && `+${(level * 1.0).toFixed(1)}% Vampirismo`}
                                            {el.id === 'dark' && `+${(level * 2.0).toFixed(1)}% Dano Crítico`}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center mt-2 border-t border-stone-700 pt-3">
                                    <div className="text-xs">
                                        <div className="text-stone-400">Suas Essências:</div>
                                        <span className="font-bold text-stone-300 flex items-center gap-1">
                                            {el.emoji} {formatNumber(essence)}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => actions.upgradeResonance(el.id)}
                                        disabled={!canUpgrade}
                                        className={`px-3 py-1.5 rounded text-xs font-bold transition-colors ${canUpgrade
                                            ? 'bg-amber-600 hover:bg-amber-500 border border-stone-700 text-stone-950'
                                            : 'bg-stone-800 border border-stone-700 text-stone-500 cursor-not-allowed'
                                            }`}
                                    >
                                        Melhorar (Custo: {cost})
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="armory" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 tabular-nums">
            {content}
        </div>
    );
};
