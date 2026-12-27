import React, { useState, useEffect } from 'react';
import type { Building, Hero } from '../../engine/types';
import type { FusionLoops } from '../../hooks/useFusionLoops';
import { DOCTRINES, type DoctrineId } from '../../data/prestige.constants';

interface PortalResetModalProps {
    isOpen: boolean;
    title?: string;
    message?: string;
    warning?: string;
    soulsGained?: number;
    rewardText?: string;
    onConfirm: (preservedBuildingIds?: string[], preservedHeroId?: string, doctrineId?: DoctrineId) => void;
    onCancel: () => void;
    hasRealityAnchor?: boolean;
    hasPortalStabilizer?: boolean;
    buildings?: Building[];
    heroes?: Hero[];
    /** Presente só nas ascensões que oferecem Doutrina (Divina e do Vazio) */
    fusionLoops?: FusionLoops;
}

export const PortalResetModal: React.FC<PortalResetModalProps> = ({
    isOpen,
    title = "ASCENDER",
    message = "Um portal para outro plano se abre diante de você.",
    warning,
    soulsGained,
    rewardText,
    onConfirm,
    onCancel,
    hasRealityAnchor = false,
    hasPortalStabilizer = false,
    buildings = [],
    heroes = [],
    fusionLoops
}) => {
    const [phase, setPhase] = useState<'confirm' | 'animating' | 'done'>('confirm');
    const [portalSize, setPortalSize] = useState(0);

    const [preserveType, setPreserveType] = useState<'none' | 'buildings' | 'hero'>('none');
    const [selectedBuildings, setSelectedBuildings] = useState<string[]>([]);
    const [selectedHero, setSelectedHero] = useState<string>('');
    const [chosenDoctrine, setChosenDoctrine] = useState<DoctrineId | null>(null);
    const doctrineId = chosenDoctrine ?? (fusionLoops?.state.doctrine || undefined);

    // Calculate cumulative preservation slots
    const hasAnyPreservation = hasRealityAnchor || hasPortalStabilizer;
    const maxBuildingSlots = (hasRealityAnchor ? 2 : 0) + (hasPortalStabilizer ? 2 : 0);
    const maxHeroSlots = (hasRealityAnchor ? 1 : 0) + (hasPortalStabilizer ? 1 : 0);

    useEffect(() => {
        if (!isOpen) {
            setPhase('confirm');
            setPortalSize(0);
            setPreserveType('none');
            setSelectedBuildings([]);
            setSelectedHero('');
            setChosenDoctrine(null);
        }
    }, [isOpen]);

    const handleBuildingToggle = (id: string) => {
        setSelectedBuildings(prev => {
            if (prev.includes(id)) {
                return prev.filter(x => x !== id);
            }
            if (prev.length >= maxBuildingSlots) {
                return [...prev.slice(1), id];
            }
            return [...prev, id];
        });
    };

    const handleReset = () => {
        setPhase('animating');
        setPortalSize(0);
        let size = 0;
        const interval = setInterval(() => {
            size += 4;
            setPortalSize(size);
            if (size >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    setPhase('done');
                    setTimeout(() => {
                        onConfirm(
                            preserveType === 'buildings' ? selectedBuildings : [],
                            preserveType === 'hero' ? selectedHero : undefined,
                            fusionLoops ? doctrineId : undefined
                        );
                        setPhase('confirm');
                        setPortalSize(0);
                    }, 600);
                }, 400);
            }
        }, 20);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 tabular-nums">
            {phase === 'confirm' && (
                <div className="bg-stone-900 border-2 border-stone-700 w-full max-w-md max-h-[90vh] overflow-y-auto p-8 rounded text-center">
                    <h2 className="text-stone-200 text-2xl font-bold mb-2">{title}</h2>
                    <p className="text-stone-300 mb-4">{message}</p>

                    {(soulsGained !== undefined || rewardText) && (
                        <div className="bg-stone-900 border border-stone-700 rounded p-4 mb-4">
                            {soulsGained !== undefined && <div className="text-yellow-400 text-3xl font-bold">+{soulsGained} Almas</div>}
                            {rewardText && <div className="text-stone-200 text-xl font-bold">{rewardText}</div>}
                        </div>
                    )}

                    {hasAnyPreservation && (
                        <div className="bg-stone-800 border border-stone-700 rounded p-4 mb-4 text-left text-sm">
                            <h3 className="text-yellow-400 font-bold mb-2 flex items-center gap-1.5">
                                
                                
                                {hasRealityAnchor && hasPortalStabilizer
                                    ? ' Ancorador + Estabilizador Ativos'
                                    : hasRealityAnchor
                                        ? ' Ancorador de Realidade Ativo'
                                        : ' Estabilizador de Portal Ativo'
                                }
                            </h3>
                            <p className="text-stone-300 text-xs mb-3">
                                Escolha proteger edifícios ou um herói dos efeitos do reset de Rebirth:
                            </p>
                            
                            <div className="flex gap-2 mb-3">
                                <button
                                    onClick={() => { setPreserveType('none'); setSelectedBuildings([]); setSelectedHero(''); }}
                                    className={`flex-1 py-1 px-1.5 rounded font-bold text-[10px] transition-colors ${preserveType === 'none' ? 'bg-amber-600 text-stone-950 border border-amber-500' : 'bg-stone-950 text-stone-400 border border-transparent hover:bg-stone-700'}`}
                                >
                                    Nenhum
                                </button>
                                <button
                                    onClick={() => { setPreserveType('buildings'); setSelectedHero(''); }}
                                    className={`flex-1 py-1 px-1.5 rounded font-bold text-[10px] transition-colors ${preserveType === 'buildings' ? 'bg-amber-600 text-stone-950 border border-amber-500' : 'bg-stone-950 text-stone-400 border border-transparent hover:bg-stone-700'}`}
                                >
                                    Prédios (Max {maxBuildingSlots})
                                </button>
                                <button
                                    onClick={() => { setPreserveType('hero'); setSelectedBuildings([]); }}
                                    className={`flex-1 py-1 px-1.5 rounded font-bold text-[10px] transition-colors ${preserveType === 'hero' ? 'bg-amber-600 text-stone-950 border border-amber-500' : 'bg-stone-950 text-stone-400 border border-transparent hover:bg-stone-700'}`}
                                >
                                    Herói (Max {maxHeroSlots})
                                </button>
                            </div>

                            {preserveType === 'buildings' && (
                                <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto pr-1">
                                    {buildings.filter(b => b.level > 0).map(b => {
                                        const isSelected = selectedBuildings.includes(b.id);
                                        return (
                                            <button
                                                key={b.id}
                                                onClick={() => handleBuildingToggle(b.id)}
                                                className={`py-1 px-2 rounded text-[11px] text-left transition-colors flex items-center justify-between ${isSelected ? 'bg-stone-900 border border-stone-700 text-stone-100 font-semibold' : 'bg-stone-950 border border-stone-700 text-stone-400 hover:border-stone-600'}`}
                                            >
                                                <span className="truncate">{b.name} (Lv{b.level})</span>
                                                
                                            </button>
                                        );
                                    })}
                                    {buildings.filter(b => b.level > 0).length === 0 && (
                                        <div className="col-span-2 text-center text-xs text-stone-400 py-2">
                                            Nenhum edifício construído.
                                        </div>
                                    )}
                                </div>
                            )}

                            {preserveType === 'hero' && (
                                <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto pr-1">
                                    {heroes.filter(h => h.unlocked).map(h => {
                                        const isSelected = selectedHero === h.id;
                                        return (
                                            <button
                                                key={h.id}
                                                onClick={() => setSelectedHero(h.id)}
                                                className={`py-1 px-2 rounded text-[11px] text-left transition-colors flex items-center gap-1.5 justify-between ${isSelected ? 'bg-stone-900 border border-stone-700 text-stone-100 font-semibold' : 'bg-stone-950 border border-stone-700 text-stone-400 hover:border-stone-600'}`}
                                            >
                                                <div className="flex items-center gap-1 min-w-0">
                                                    <span>{h.emoji}</span>
                                                    <span className="truncate">{h.name} (Lv{h.level})</span>
                                                </div>
                                                
                                            </button>
                                        );
                                    })}
                                    {heroes.filter(h => h.unlocked).length === 0 && (
                                        <div className="col-span-2 text-center text-xs text-stone-400 py-2">
                                            Nenhum herói recrutado.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {fusionLoops && (
                        <div className="bg-stone-800 border border-stone-700 rounded p-4 mb-4 text-left text-sm">
                            <h3 className="text-stone-200 font-bold mb-2 flex items-center gap-1.5">
                                Doutrina da Ascensão
                            </h3>
                            <p className="text-stone-400 text-xs mb-3">
                                Escolha a doutrina que guiará seu próximo ciclo e vale até a próxima ascensão:
                            </p>
                            <div className="space-y-2">
                                {DOCTRINES.map(doctrine => {
                                    const isSelected = doctrineId === doctrine.id;
                                    return (
                                        <button
                                            key={doctrine.id}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => setChosenDoctrine(doctrine.id)}
                                            className={`w-full text-left p-2.5 rounded border transition-colors ${isSelected
                                                ? 'bg-stone-900 border-amber-600'
                                                : 'bg-stone-950 border-stone-700 hover:border-stone-500'
                                                }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-bold text-stone-100 text-xs flex items-center gap-1.5">
                                                    <span>{doctrine.icon}</span>
                                                    <span>{doctrine.name}</span>
                                                </span>
                                                {isSelected && (
                                                    <span className="px-1.5 py-0.5 rounded bg-amber-600 text-[10px] font-bold text-stone-950">
                                                        {fusionLoops.state.doctrine === doctrine.id ? 'Ativa' : 'Escolhida'}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-[11px] text-emerald-400 mt-1">
                                                + {doctrine.boon}
                                            </div>
                                            <div className="text-[11px] text-stone-200 mt-0.5">
                                                − {doctrine.drawback}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {warning && <p className="text-red-400 text-xs mb-4">{warning}</p>}

                    <div className="flex gap-3">
                        <button onClick={onCancel} className="flex-1 py-2.5 bg-stone-800 hover:bg-stone-800 text-stone-100 rounded font-bold text-sm transition-colors border border-stone-700">Cancelar</button>
                        <button onClick={handleReset} disabled={Boolean(fusionLoops) && !doctrineId} className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-stone-950 rounded font-bold text-sm transition-colors border border-amber-500">
                            Atravessar Portal
                        </button>
                    </div>
                </div>
            )}

            {phase === 'animating' && (
                <div className="flex flex-col items-center justify-center gap-8">
                    <div className="relative flex items-center justify-center" style={{ width: 300, height: 300 }}>
                        {[120, 100, 80].map((r, i) => (
                            <div key={i} className="absolute rounded-full border-2 border-stone-600"
                                style={{
                                    width: r * (portalSize / 100) * 2,
                                    height: r * (portalSize / 100) * 2,
                                    opacity: 0.3 - i * 0.08
                                }} />
                        ))}
                        <div className="absolute rounded-full bg-stone-900 border-4 border-amber-600"
                            style={{
                                width: 130 * (portalSize / 100),
                                height: 130 * (portalSize / 100),
                            }} />
                        <div className="text-6xl z-10 transition-colors duration-300"
                            style={{ opacity: portalSize > 50 ? 1 : 0, transform: `scale(${portalSize / 100})` }}>
                            🧙
                        </div>
                    </div>
                    <div className="text-stone-200 text-xl font-bold">Cruzando o Portal...</div>
                </div>
            )}

            {phase === 'done' && (
                <div className="text-center">
                    <div className="text-stone-100 text-2xl font-bold">Sucesso!</div>
                </div>
            )}
        </div>
    );
};
