import React, { useState } from 'react';
import { Star, X, Zap, Lock } from 'lucide-react';
import type { ConstellationNode, GameActions } from '../../engine/types';

interface StarChartModalProps {
    isOpen: boolean;
    onClose: () => void;
    constellations: ConstellationNode[];
    divinity: number;
    actions: GameActions;
    /** Renderiza o conteúdo embutido dentro do EternityHubModal */
    embedded?: boolean;
}

const BONUS_LABELS: Record<ConstellationNode['bonusType'], string> = {
    bossDamage: 'Dano de Chefe',
    goldDrop: 'Ganho de Ouro',
    soulDrop: 'Ganho de Almas',
    autoReviveSpeed: 'Velocidade de Ressurreição',
};

const BONUS_COLORS: Record<ConstellationNode['bonusType'], string> = {
    bossDamage: 'text-red-400',
    goldDrop: 'text-yellow-400',
    soulDrop: 'text-purple-400',
    autoReviveSpeed: 'text-sky-400',
};

const STAR_COLORS: Record<ConstellationNode['bonusType'], string> = {
    bossDamage: 'bg-red-500',
    goldDrop: 'bg-yellow-400',
    soulDrop: 'bg-purple-600',
    autoReviveSpeed: 'bg-sky-600',
};

export const StarChartModal: React.FC<StarChartModalProps> = ({ isOpen, onClose, divinity, constellations, actions, embedded = false }) => {
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    if (!isOpen) return null;

    const safeConstellations = (constellations && constellations.length > 0)
        ? constellations
        : [
            { id: 'c1', name: 'Órion', description: '+Dano de Chefe', level: 0, maxLevel: 10, cost: 1, costScaling: 2, bonusType: 'bossDamage' as const, valuePerLevel: 0.10, x: 20, y: 50 },
            { id: 'c2', name: 'Lyra', description: '+Drops de Ouro', level: 0, maxLevel: 10, cost: 1, costScaling: 2, bonusType: 'goldDrop' as const, valuePerLevel: 0.20, x: 50, y: 20 },
            { id: 'c3', name: 'Fênix', description: '+Drops de Almas', level: 0, maxLevel: 10, cost: 2, costScaling: 3, bonusType: 'soulDrop' as const, valuePerLevel: 0.10, x: 80, y: 50 },
            { id: 'c4', name: 'Draco', description: 'Vel. de Ressurreição', level: 0, maxLevel: 5, cost: 5, costScaling: 4, bonusType: 'autoReviveSpeed' as const, valuePerLevel: 0.50, x: 50, y: 80 },
        ];

    const hoveredNode = safeConstellations.find(c => c.id === hoveredId);

    const content = (
        <div className={embedded ? 'relative bg-stone-900 border border-stone-700 w-full rounded overflow-hidden flex flex-col tabular-nums' : 'relative bg-stone-900 border-2 border-stone-700 w-full max-w-2xl max-h-[85vh] rounded overflow-hidden flex flex-col'}>
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-stone-700 bg-stone-900">
                <div className="flex items-center gap-3">
                    <Star className="text-stone-200" size={22} />
                    <h2 className="text-xl font-bold text-stone-100">REINO CELESTIAL</h2>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 bg-stone-800 px-3 py-1.5 rounded border border-stone-700">
                        <Zap size={14} className="text-stone-200" />
                        <span className="text-stone-100 font-bold">{divinity}</span>
                        <span className="text-stone-400 text-sm">Divindade</span>
                    </div>
                    {!embedded && (
                        <button aria-label="Fechar"
                            onClick={onClose}
                            className="text-stone-400 hover:text-stone-100 transition-colors p-1"
                        >
                            <X size={20} />
                        </button>
                    )}
                </div>
            </div>

                {/* Star Map */}
                <div className="relative flex-1 overflow-hidden" style={{ minHeight: '360px' }}>
                    {/* Animated starfield background */}
                    <div className="absolute inset-0 bg-stone-950" />
                    <div className="absolute inset-0 opacity-30"
                        style={{
                            backgroundImage: `radial-gradient(1px 1px at 20% 30%, white, transparent),
                                              radial-gradient(1px 1px at 60% 70%, white, transparent),
                                              radial-gradient(1px 1px at 40% 50%, white, transparent),
                                              radial-gradient(1px 1px at 80% 20%, white, transparent),
                                              radial-gradient(1px 1px at 10% 80%, white, transparent),
                                              radial-gradient(1px 1px at 90% 60%, white, transparent),
                                              radial-gradient(1px 1px at 50% 10%, white, transparent),
                                              radial-gradient(1px 1px at 30% 90%, white, transparent),
                                              radial-gradient(1px 1px at 70% 40%, white, transparent)`,
                        }}
                    />

                    {/* SVG connection lines */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        {safeConstellations.slice(0, -1).map((c, i) => {
                            const next = safeConstellations[i + 1];
                            return (
                                <line
                                    key={`line-${c.id}`}
                                    x1={`${c.x}%`} y1={`${c.y}%`}
                                    x2={`${next.x}%`} y2={`${next.y}%`}
                                    stroke={`rgba(34, 211, 238, ${c.level > 0 ? 0.5 : 0.15})`}
                                    strokeWidth="1"
                                    strokeDasharray="4 4"
                                />
                            );
                        })}
                    </svg>

                    {/* Constellation Nodes */}
                    {safeConstellations.map(c => {
                        const canAfford = divinity >= c.cost;
                        const isMaxed = c.level >= c.maxLevel;
                        const isUnlocked = c.level > 0;

                        return (
                            <div
                                key={c.id}
                                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                                style={{ left: `${c.x}%`, top: `${c.y}%` }}
                                onMouseEnter={() => setHoveredId(c.id)}
                                onMouseLeave={() => setHoveredId(null)}
                                onClick={() => !isMaxed && actions.buyConstellation(c.id)}
                            >

                                {/* Star icon */}
                                <div className={`
                                    w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-300
                                    ${isMaxed
                                        ? 'bg-yellow-400 scale-110'
                                        : isUnlocked
                                            ? `${STAR_COLORS[c.bonusType]} scale-100`
                                            : 'bg-stone-700 border border-stone-500'
                                    }
                                   
                                `}>
                                    {isMaxed ? (
                                        <Star size={16} className="text-stone-950 fill-stone-950" />
                                    ) : canAfford && !isMaxed ? (
                                        <Star size={14} className="text-stone-100" />
                                    ) : (
                                        <Lock size={12} className="text-stone-400" />
                                    )}
                                </div>

                                {/* Name + level badge */}
                                <div className="mt-1.5 text-center">
                                    <div className="text-[10px] text-stone-100 font-bold whitespace-nowrap bg-stone-950 px-1.5 py-0.5 rounded text-center">{c.name}</div>
                                    {isUnlocked && (
                                        <div className="text-[10px] text-center text-stone-200 tabular-nums">{c.level}/{c.maxLevel}</div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Hover detail panel */}
                <div className="border-t border-stone-700 px-6 py-4 min-h-[100px] flex items-center justify-between bg-stone-900">
                    {hoveredNode ? (
                        <>
                            <div>
                                <h3 className="text-stone-100 font-bold text-lg flex items-center gap-2">
                                    <Star size={16} className="text-stone-200" />
                                    {hoveredNode.name}
                                </h3>
                                <p className={`text-sm font-bold ${hoveredNode.bonusType ? (BONUS_COLORS[hoveredNode.bonusType] || 'text-stone-100') : 'text-stone-100'}`}>
                                    {hoveredNode.bonusType ? (BONUS_LABELS[hoveredNode.bonusType] || 'Bônus Celestial') : 'Bônus Celestial'}
                                </p>
                                <p className="text-stone-400 text-sm mt-1">
                                    Nível {hoveredNode.level}/{hoveredNode.maxLevel} — Bônus Atual: +{Math.round((hoveredNode.level || 0) * (hoveredNode.valuePerLevel || 0) * 100)}%
                                </p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                {hoveredNode.level < hoveredNode.maxLevel ? (
                                    <>
                                        <div className={`text-sm font-bold ${divinity >= hoveredNode.cost ? 'text-emerald-400' : 'text-red-400'}`}>
                                            Custo: {hoveredNode.cost} Divindade
                                        </div>
                                        <button
                                            onClick={() => actions.buyConstellation(hoveredNode.id)}
                                            disabled={divinity < hoveredNode.cost}
                                            className={`px-4 py-2 rounded font-bold text-sm transition-colors ${divinity >= hoveredNode.cost
                                                ? 'bg-stone-900 text-stone-100'
                                                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                                }`}
                                        >
                                            Desbloquear
                                        </button>
                                    </>
                                ) : (
                                    <span className="text-yellow-400 font-bold text-sm flex items-center gap-1">
                                        <Star size={14} className="fill-yellow-400" /> MAXIMIZADA
                                    </span>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="w-full text-center text-stone-400 text-sm">
                            Passe o mouse sobre uma estrela para ver os detalhes
                        </div>
                    )}
                </div>

                {/* Legend */}
                <div className="border-t border-stone-700 px-6 py-3 bg-stone-950 flex flex-wrap gap-4 justify-center">
                    {(Object.entries(BONUS_LABELS) as [ConstellationNode['bonusType'], string][]).map(([type, label]) => (
                        <div key={type} className="flex items-center gap-1.5 text-xs">
                            <div className={`w-2.5 h-2.5 rounded-full ${STAR_COLORS[type]}`} />
                            <span className={BONUS_COLORS[type]}>{label}</span>
                        </div>
                    ))}
                </div>
            </div>
    );

    if (embedded) return content;

    return (
        <div data-place="eternity" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 tabular-nums">
            {content}
        </div>
    );
};
