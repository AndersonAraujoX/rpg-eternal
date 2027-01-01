import { heroClassLabel, statLabel } from '../../utils/labels';
import React, { useState, useEffect, useRef } from 'react';
import { X, Hammer, Star, Flame, Swords, Shield } from 'lucide-react';
import type { Item, HeroClass } from '../../engine/types';
import { generateAffixes } from '../../engine/starForge';
import { SPACE_ORE_REFINE_RECIPES, type CosmicCycleSummary } from '../../engine/cosmicCycle';
import { soundManager } from '../../engine/sound';

interface StarForgeModalProps {
    isOpen: boolean;
    onClose: () => void;
    starFragments: number;
    gold: number;
    onCraft: (item: Item, goldCost: number, fragmentCost: number) => void;
    dailyUsesRemaining?: number;
    maxDailyUses?: number;
    perfectModChanceBonus?: number;
    onUseDailyAttempt?: () => void;
    classMastery?: Record<string, import('../../engine/types').ClassMastery>;
    cosmicCycle?: CosmicCycleSummary;
    spaceOres?: Record<string, number>;
    onRefineSpaceOre?: (oreId: string) => void;
}

const FORGE_COST = 5000; // Gold
const STAR_COST = 5;    // Fragments

export const StarForgeModal: React.FC<StarForgeModalProps> = ({
    isOpen, onClose, starFragments, gold, onCraft, dailyUsesRemaining, maxDailyUses,
    perfectModChanceBonus = 0, onUseDailyAttempt, classMastery, cosmicCycle, spaceOres, onRefineSpaceOre
}) => {
    const [view, setView] = useState<'select' | 'forging' | 'result'>('select');
    const [selectedType, setSelectedType] = useState<Item['type']>('weapon');
    const [selectedClass, setSelectedClass] = useState<string>('');

    // Minigame State
    const [heat, setHeat] = useState(0); // 0-100
    const [strikes, setStrikes] = useState(0);
    const [qualityAcc, setQualityAcc] = useState(0); // Accumulated quality from strikes
    const [direction, setDirection] = useState(1); // 1 = heating up, -1 = cooling down
    const [resultItem, setResultItem] = useState<Item | null>(null);

    const animationRef = useRef<number>(0);

    // Reset on open
    useEffect(() => {
        if (isOpen) {
            setView('select');
            setHeat(0);
            setStrikes(0);
            setQualityAcc(0);
            setResultItem(null);
        }
    }, [isOpen]);

    // Minigame Loop
    useEffect(() => {
        if (view !== 'forging') return;

        const loop = () => {
            setHeat(prev => {
                let next = prev + (direction * 1.5); // Speed
                if (next >= 100) {
                    setDirection(-1);
                    next = 100;
                } else if (next <= 0) {
                    setDirection(1);
                    next = 0;
                }
                return next;
            });
            animationRef.current = requestAnimationFrame(loop);
        };

        animationRef.current = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(animationRef.current!);
    }, [view, direction]);

    const handleStrike = () => {
        // "Sweet spot" is 80-95
        // "Good spot" is 60-80
        const accuracy = heat >= 80 && heat <= 95 ? 1.0 : (heat >= 60 ? 0.7 : 0.2);

        setQualityAcc(prev => prev + (accuracy * 34)); // 3 strikes to get to ~100
        setStrikes(prev => prev + 1);

        // Visual/Sound feedback
        soundManager.playAttack(); // Use generic click for now as strike sound

        if (strikes >= 2) { // 3rd strike (0, 1, 2)
            finishCrafting(qualityAcc + (accuracy * 34));
        }
    };

    const finishCrafting = (finalQualityRaw: number) => {
        // Finalize
        const galaxyQualityBonus = cosmicCycle?.starForgeSynergy.galaxyQualityBonus ?? 0;
        const finalQuality = Math.min(100, Math.floor(finalQualityRaw) + galaxyQualityBonus);
        const masteryLevel = selectedClass ? (classMastery?.[selectedClass]?.level || 1) : 1;
        const hasMasteryBonus = masteryLevel >= 3;
        
        const finalPerfectBonus = perfectModChanceBonus + (hasMasteryBonus ? 0.15 : 0);
        const affixes = generateAffixes(50, 'legendary', finalPerfectBonus); // Example level/rarity

        let baseSockets = finalQuality > 90 ? 2 : 1;
        if (hasMasteryBonus && Math.random() < 0.5) {
            baseSockets = Math.min(3, baseSockets + 1);
        }

        const newItem: Item = {
            id: `forged-${Date.now()}`,
            name: 'Item Estelar', // Temp
            type: selectedType,
            rarity: 'legendary',
            stat: selectedType === 'weapon' ? 'attack' : 'defense',
            value: 50 * (1 + (finalQuality / 100)), // Base stats scaled by quality
            sockets: baseSockets,
            runes: [],
            quality: finalQuality,
            prefix: affixes.prefix,
            suffix: affixes.suffix,
            craftedBy: 'Player',
            classRestriction: selectedClass ? (selectedClass as HeroClass) : undefined
        };

        // Construct Name
        let name = selectedType === 'weapon' ? 'Lâmina' : 'Couraça';
        if (newItem.prefix) name = `${name} ${newItem.prefix.name}`;
        if (newItem.suffix) name = `${name} ${newItem.suffix.name}`;
        newItem.name = name;

        setResultItem(newItem);
        onCraft(newItem, FORGE_COST, STAR_COST);
        if (onUseDailyAttempt) onUseDailyAttempt();
        setView('result');
    };

    if (!isOpen) return null;

    return (
        <div data-place="eternity" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 rounded w-full max-w-2xl overflow-hidden">

                {/* Header */}
                <div className="p-6 border-b border-stone-700 flex justify-between items-center bg-stone-900">
                    <h2 className="text-3xl font-bold text-stone-100 flex items-center gap-3">
                        <Flame className="text-stone-300" /> Forja Estelar
                    </h2>
                    <button aria-label="Fechar" onClick={onClose} className="text-stone-400 hover:text-stone-100 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-8 min-h-[400px] flex flex-col items-center justify-center text-center">

                    {view === 'select' && (
                        <div className="w-full duration-300">
                            <h3 className="text-xl text-stone-300 mb-8">Selecione o Tipo de Equipamento para Forjar</h3>

                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <button onClick={() => setSelectedType('weapon')} className={`p-6 border rounded flex flex-col items-center gap-2 transition-colors ${selectedType === 'weapon' ? 'bg-stone-900 border-amber-600' : 'bg-stone-800 border-stone-700 hover:bg-stone-700'}`}>
                                    <span className="font-bold">Arma</span>
                                </button>
                                <button onClick={() => setSelectedType('armor')} className={`p-6 border rounded flex flex-col items-center gap-2 transition-colors ${selectedType === 'armor' ? 'bg-stone-900 border-amber-600' : 'bg-stone-800 border-stone-700 hover:bg-stone-700'}`}>
                                    <span className="font-bold">Armadura</span>
                                </button>
                            </div>

                            <div className="mb-6 w-full max-w-xs mx-auto">
                                <label className="block text-stone-400 text-sm font-bold mb-2">Restrição de Classe (Opcional):</label>
                                <select
                                    value={selectedClass}
                                    onChange={(e) => setSelectedClass(e.target.value)}
                                    className="w-full bg-stone-800 border border-stone-700 text-stone-100 rounded px-3 py-2 outline-none focus:border-amber-600 transition-colors font-sans"
                                >
                                    <option value="">Nenhuma</option>
                                    {Object.keys(classMastery || {}).map(cls => (
                                        <option key={cls} value={cls}>
                                            {heroClassLabel(cls)} (Nvl {(classMastery?.[cls]?.level || 1)})
                                        </option>
                                    ))}
                                </select>
                                {selectedClass && (classMastery?.[selectedClass]?.level || 1) >= 3 && (
                                    <div className="mt-2 text-xs text-emerald-400 font-bold flex items-center justify-center gap-1">
                                        Maestria Nvl {(classMastery?.[selectedClass]?.level || 1)}: +15% Modificador Perfeito & +50% de Encaixe Extra
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-center gap-8 mb-8 text-sm tabular-nums">
                                <div className={`flex items-center gap-2 ${starFragments >= STAR_COST ? 'text-emerald-400' : 'text-red-400'}`}>
                                    <Star size={16} /> {starFragments} / {STAR_COST} Fragmentos
                                </div>
                                <div className={`flex items-center gap-2 ${gold >= FORGE_COST ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {gold.toLocaleString()} / {FORGE_COST.toLocaleString()} Ouro
                                </div>
                            </div>

                            {dailyUsesRemaining !== undefined && maxDailyUses !== undefined && (
                                <div className="flex justify-center mb-4">
                                    <div className={`flex items-center gap-2 px-4 py-1.5 rounded text-sm font-bold border ${dailyUsesRemaining > 0 ? 'bg-stone-900 border-stone-700 text-stone-200' : 'bg-red-950 border-red-600 text-red-400'}`}>
                                        Tentativas: {dailyUsesRemaining} / {maxDailyUses}
                                        {perfectModChanceBonus > 0 && (
                                            <span className="text-stone-200 text-xs ml-2">+{Math.round(perfectModChanceBonus * 100)}% Mod Perfeito</span>
                                        )}
                                    </div>
                                </div>
                            )}

                            {cosmicCycle && (
                                <div
                                    data-testid="star-forge-cosmic-synergy"
                                    className="mb-5 px-3 py-2 rounded border border-stone-700 bg-stone-950 flex flex-wrap items-center justify-center gap-4 text-[11px] tabular-nums text-stone-300"
                                >
                                    <span>Galáxia: <strong className="text-amber-400">+{cosmicCycle.starForgeSynergy.galaxyQualityBonus} Qualidade</strong></span>
                                    <span>Frota: <strong className="text-emerald-400">+{Math.round(cosmicCycle.starForgeSynergy.fleetPerfectBonus * 100)}% Perfeito</strong></span>
                                </div>
                            )}

                            {onRefineSpaceOre && (
                                <div
                                    data-testid="star-forge-ore-refining"
                                    className="mb-6 p-3 rounded border border-stone-700 bg-stone-950 space-y-2"
                                >
                                    <div className="text-[11px] font-bold text-stone-300 text-center">
                                        Refinar Minérios da Frota em Fragmentos Estelares
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                        {SPACE_ORE_REFINE_RECIPES.map(recipe => {
                                            const stock = Math.floor(spaceOres?.[recipe.oreId] ?? 0);
                                            const canRefine = stock >= recipe.oreCost;
                                            return (
                                                <button
                                                    key={recipe.oreId}
                                                    data-testid={`refine-ore-${recipe.oreId}`}
                                                    onClick={() => onRefineSpaceOre(recipe.oreId)}
                                                    disabled={!canRefine}
                                                    className="px-2.5 py-2 rounded border border-stone-700 bg-stone-900 hover:bg-stone-800 hover:border-amber-600 text-[11px] tabular-nums transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex flex-col items-center gap-0.5"
                                                >
                                                    <span className="font-bold text-stone-200">{recipe.oreName}</span>
                                                    <span className="text-stone-400">{stock}/{recipe.oreCost} → +{recipe.starFragmentsGain} Frag.</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={() => setView('forging')}
                                disabled={starFragments < STAR_COST || gold < FORGE_COST || (dailyUsesRemaining !== undefined && dailyUsesRemaining <= 0)}
                                className={`px-12 py-4 rounded font-bold text-xl transition-colors ${starFragments >= STAR_COST && gold >= FORGE_COST && (dailyUsesRemaining === undefined || dailyUsesRemaining > 0)
                                    ? 'bg-stone-900 text-stone-100'
                                    : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                    }`}
                            >
                                ACENDER A FORJA
                            </button>
                        </div>
                    )}

                    {view === 'forging' && (
                        <div className="w-full flex flex-col items-center duration-500">
                            <h3 className="text-2xl font-bold text-stone-100 mb-2">Strike when HOT!</h3>
                            <p className="text-stone-400 mb-12">Strikes Remaining: {3 - strikes}</p>

                            {/* Heat Bar Container */}
                            <div className="relative w-full h-16 bg-stone-900 rounded border-2 border-stone-700 overflow-hidden mb-12 max-w-md">
                                {/* Sweet Spot Indicators */}
                                <div className="absolute top-0 bottom-0 left-[80%] right-[5%] bg-emerald-600/40 border-l-2 border-r-2 border-emerald-500 z-10"></div>

                                {/* The Bar */}
                                <div
                                    className="h-full bg-red-700 transition-none"
                                    style={{ width: `${heat}%` }}
                                ></div>

                                {/* Heat Value Text */}
                                <div className="absolute inset-0 flex items-center justify-center tabular-nums font-bold text-stone-100 z-20">
                                    {Math.round(heat)}°C
                                </div>
                            </div>

                            <button
                                onClick={handleStrike}
                                className="w-32 h-32 rounded-full bg-stone-800 border-2 border-amber-600 flex items-center justify-center hover:bg-stone-700 hover:border-amber-500 transition-colors"
                            >
                                <Hammer size={48} className="text-stone-100 transition-transform" />
                            </button>
                        </div>
                    )}

                    {view === 'result' && resultItem && (
                        <div className="w-full duration-500 flex flex-col items-center">
                            <div className="text-center mb-6">
                                <h3 className="text-stone-400 text-sm mb-2">Forjado com Sucesso</h3>
                                <h2 className="text-4xl font-bold text-stone-100">
                                    {resultItem.name}
                                </h2>
                            </div>

                            <div className="bg-stone-900 p-1 rounded mb-8 relative group">
                                <div className="relative bg-stone-900 p-8 rounded min-w-[300px] border border-stone-700">
                                    <div className="text-6xl mb-4 text-center">{selectedType === 'weapon' ? <Swords size={32} aria-hidden /> : <Shield size={32} aria-hidden />}</div>
                                    <div className="space-y-2 text-left">
                                        <div className="flex justify-between items-center pb-2 border-b border-stone-700">
                                            <span className="text-stone-400">Qualidade</span>
                                            <span className={`${resultItem.quality! > 90 ? 'text-yellow-400' : 'text-stone-200'} font-bold`}>{resultItem.quality}%</span>
                                        </div>
                                        <div className="flex justify-between items-center text-lg font-bold">
                                            <span>{statLabel(resultItem.stat)}</span>
                                            <span>+{Math.round(resultItem.value)}</span>
                                        </div>
                                        {resultItem.prefix && (
                                            <div className="flex justify-between text-sm text-emerald-400">
                                                <span>{resultItem.prefix.name}</span>
                                                <span>+{((resultItem.prefix.value || resultItem.prefix.multiplier) || 0) * 100}% {statLabel(resultItem.prefix.stat)}</span>
                                            </div>
                                        )}
                                        {resultItem.suffix && (
                                            <div className="flex justify-between text-sm text-emerald-400">
                                                <span>{resultItem.suffix.name}</span>
                                                <span>+{((resultItem.suffix.value || resultItem.suffix.multiplier) || 0) * 100}% {statLabel(resultItem.suffix.stat)}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => setView('select')}
                                    className="px-8 py-3 bg-stone-800 hover:bg-stone-700 text-stone-100 rounded font-bold"
                                >
                                    Forjar Novamente
                                </button>
                                <button
                                    onClick={onClose}
                                    className="px-8 py-3 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded font-bold"
                                >
                                    Resgatar e Fechar
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};
