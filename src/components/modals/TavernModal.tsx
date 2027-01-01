
import React, { useState } from 'react';
import { Coins, X, Info } from 'lucide-react';
import type { Hero } from "../../engine/types";
import type { FusionLoops } from "../../hooks/useFusionLoops";
import { COOKING_RECIPES } from "../../engine/tavernCooking";
import { FISH_SPECIES, type FishSpecies } from "../../engine/fishing";
import { SEED_HERBS } from "../../engine/garden";
import { DiceGame } from "../minigames/DiceGame";
import { calculateTavernCost } from "../../engine/tavern";

const HERB_DISPLAY_MAP: Record<string, { name: string; emoji: string }> = Object.values(SEED_HERBS).reduce(
    (acc, h) => {
        acc[h.id] = { name: h.name, emoji: h.emoji };
        return acc;
    },
    {} as Record<string, { name: string; emoji: string }>
);

const formatRemainingTime = (expiresAt: number, now: number = Date.now()): string => {
    const remainingSec = Math.max(0, Math.floor((expiresAt - now) / 1000));
    if (remainingSec <= 0) return 'Expirado';
    const hours = Math.floor(remainingSec / 3600);
    const minutes = Math.floor((remainingSec % 3600) / 60);
    const seconds = remainingSec % 60;
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
};

interface TavernModalProps {
    heroes: Hero[];
    gold: number;
    tavernPurchases: number;
    summonTavern: (amount: number) => void;
    onClose: () => void;
    setGold: React.Dispatch<React.SetStateAction<number>>;
    heroPity?: number;
    petPity?: number;
    /** Sinergia 2: Chamado ao vencer no jogo de dados para ativar buff de Sorte do Conquistador */
    onDiceWin?: () => void;
    onDicePerfectWin?: () => void;
    backroomsFloor?: number;
    isBackroomsUnlocked?: boolean;
    fusionLoops?: FusionLoops;
    embedded?: boolean;
}

export function TavernModal({
    heroes, gold, tavernPurchases, summonTavern, onClose, setGold,
    heroPity = 0, petPity = 0, onDiceWin, onDicePerfectWin,
    backroomsFloor = 1, isBackroomsUnlocked = false, fusionLoops, embedded = false
}: TavernModalProps) {
    const [activeTab, setActiveTab] = useState<'tavern' | 'kitchen'>('tavern');

    const handleWin = (amount: number) => {
        setGold((g: number) => g + amount);
        // ── Sinergia 2: Sorte do Conquistador ──
        if (onDiceWin) onDiceWin();
    };
    const handleLose = (amount: number) => setGold((g: number) => g - amount);

    const cost1 = calculateTavernCost(1, tavernPurchases);
    const cost10 = calculateTavernCost(10, tavernPurchases);

    // Base Chances
    const baseHeroChance = 30;
    const basePetChance = 15;

    // Calculated Chances with Pity
    const currentHeroChance = Math.min(100, baseHeroChance + (heroPity * 2));
    const currentPetChance = Math.min(100, basePetChance + (petPity * 2));

    const fishSpecies = fusionLoops?.state.fishSpecies ?? {};
    const herbSpecies = fusionLoops?.state.herbSpecies ?? {};
    const dishBuffs = fusionLoops?.state.dishBuffs ?? [];
    const recipes = Object.values(COOKING_RECIPES);
    const fishIds = Object.keys(FISH_SPECIES) as FishSpecies[];
    const herbEntries = Object.entries(HERB_DISPLAY_MAP);

    const content = (
        <div className={embedded ? 'w-full relative flex flex-col gap-4' : 'bg-stone-900 p-6 rounded max-w-lg w-full border border-stone-700 relative flex flex-col gap-4 max-h-[90vh] overflow-y-auto'}>
            {!embedded && (
                <button aria-label="Fechar" onClick={onClose} className="absolute top-2 right-2 text-stone-400 hover:text-stone-100"><X size={20} /></button>
            )}

                <h2 className="text-2xl font-bold text-stone-100 flex items-center gap-2"><Coins /> A Taverna</h2>

                {/* Internal Tabs */}
                <div className="flex gap-2 border-b border-stone-700 pb-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('tavern')}
                        className={`px-3 py-1.5 rounded text-xs font-bold border transition-colors ${
                            activeTab === 'tavern'
                                ? 'bg-amber-600 border-amber-500 text-stone-950'
                                : 'bg-stone-800 border-stone-700 text-stone-400 hover:text-stone-100'
                        }`}
                    >
                        Taverna
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('kitchen')}
                        className={`px-3 py-1.5 rounded text-xs font-bold border transition-colors flex items-center gap-1 ${
                            activeTab === 'kitchen'
                                ? 'bg-amber-600 border-amber-500 text-stone-950'
                                : 'bg-stone-800 border-stone-700 text-stone-400 hover:text-stone-100'
                        }`}
                    >
                        Cozinha
                        {dishBuffs.length > 0 && (
                            <span className="bg-stone-900 text-emerald-400 text-[10px] px-1.5 rounded">
                                {dishBuffs.length}
                            </span>
                        )}
                    </button>
                </div>

                {activeTab === 'tavern' ? (
                    <div className="flex flex-col gap-6">
                        {/* Summoning Section */}
                        <div className="bg-stone-800 p-4 rounded border border-stone-700">
                            <div className="flex justify-between items-center border-b border-stone-600 pb-1 mb-2">
                                <h3 className="text-lg font-bold text-stone-100">Convocação: Heróis & Pets</h3>
                                <div className="flex flex-col items-end text-xs text-stone-200">
                                    <span>Sorte de Herói: {currentHeroChance}% {heroPity > 0 && <span className="text-emerald-400">(+{heroPity * 2}%)</span>}</span>
                                    <span>Sorte de Pet: {currentPetChance}% {petPity > 0 && <span className="text-emerald-400">(+{petPity * 2}%)</span>}</span>
                                </div>
                            </div>
                            <p className="text-[10px] text-stone-400 mb-3 leading-tight">
                                *Nota: Cada convocação tem chance fixa de liberar um Herói bloqueado ou um novo Pet aleatório.
                            </p>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => summonTavern(1)}
                                    disabled={gold < cost1}
                                    className={`flex-1 btn-retro py-2 rounded text-stone-100 font-bold relative ${cost1 === 0
                                        ? 'bg-amber-600 hover:bg-amber-500 border-2 border-amber-500 text-stone-950'
                                        : gold < cost1 ? 'bg-stone-600 cursor-not-allowed' : 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                                        }`}
                                >
                                    {cost1 === 0 ? (
                                        <span className="flex items-center justify-center gap-1">
                                            Convocar 1 <span className="bg-emerald-400 text-black text-xs px-1 rounded font-bold">GRÁTIS!</span>
                                        </span>
                                    ) : (
                                        `Convocar 1 (${cost1}o)`
                                    )}
                                </button>
                                <button
                                    onClick={() => summonTavern(10)}
                                    disabled={gold < cost10}
                                    className={`flex-1 btn-retro py-2 rounded text-stone-100 ${gold < cost10 ? 'bg-stone-600 cursor-not-allowed' : 'bg-stone-900 hover:bg-stone-800'}`}
                                >
                                    Convocar 10 ({cost10}o)
                                </button>
                            </div>
                            <div className="text-xs text-stone-400 mt-2 flex items-center gap-1">
                                <Info size={12} /> Equipe Atual: {heroes.length} Heróis
                            </div>
                        </div>

                        {/* Minigame Section */}
                        <DiceGame gold={gold} onWin={handleWin} onLose={handleLose} onPerfectWin={onDicePerfectWin} backroomsFloor={backroomsFloor} isBackroomsUnlocked={isBackroomsUnlocked} />
                    </div>
                ) : (
                    <div className="flex flex-col gap-4">
                        {!fusionLoops ? (
                            <div className="bg-stone-800 border border-stone-700 rounded p-4 text-center text-xs text-stone-400">
                                Cozinha indisponível neste momento.
                            </div>
                        ) : (
                            <>
                                {/* Ingredient Stock */}
                                <div className="bg-stone-800 p-3 rounded border border-stone-700 space-y-2">
                                    <div className="text-xs font-bold text-stone-200">Estoque de Ingredientes</div>
                                    <div className="grid grid-cols-2 gap-3 text-xs">
                                        <div>
                                            <div className="text-[10px] text-stone-400 mb-1">Peixes</div>
                                            <div className="space-y-1">
                                                {fishIds.map(id => (
                                                    <div key={id} className="flex items-center justify-between bg-stone-900 px-2 py-1 rounded">
                                                        <span>{FISH_SPECIES[id].emoji} {FISH_SPECIES[id].name}</span>
                                                        <span className="font-bold text-stone-100 tabular-nums">{fishSpecies[id] || 0}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-stone-400 mb-1">Ervas</div>
                                            <div className="space-y-1">
                                                {herbEntries.map(([id, info]) => (
                                                    <div key={id} className="flex items-center justify-between bg-stone-900 px-2 py-1 rounded">
                                                        <span>{info.emoji} {info.name}</span>
                                                        <span className="font-bold text-stone-100 tabular-nums">{herbSpecies[id] || 0}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Active Dishes */}
                                <div className="bg-stone-800 p-3 rounded border border-stone-700 space-y-2">
                                    <div className="text-xs font-bold text-emerald-400">Pratos Ativos</div>
                                    {dishBuffs.length === 0 ? (
                                        <p className="text-xs text-stone-400">Nenhum prato ativo no momento.</p>
                                    ) : (
                                        <div className="space-y-1.5">
                                            {dishBuffs.map(buff => (
                                                <div key={buff.id} className="flex items-center justify-between px-2.5 py-1.5 text-xs">
                                                    <span className="font-bold text-emerald-200">{buff.icon} {buff.name}</span>
                                                    <span className="tabular-nums text-emerald-400 text-[11px]">
                                                        {formatRemainingTime(buff.expiresAt)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Recipes */}
                                <div className="space-y-2">
                                    <div className="text-xs font-bold text-stone-200">Receitas</div>
                                    {recipes.map(recipe => {
                                        const fishAvail = fishSpecies[recipe.cost.fishId] || 0;
                                        const herbAvail = herbSpecies[recipe.cost.herbId] || 0;
                                        const fishInfo = FISH_SPECIES[recipe.cost.fishId as FishSpecies];
                                        const herbInfo = HERB_DISPLAY_MAP[recipe.cost.herbId];
                                        const hasFish = fishAvail >= recipe.cost.fishAmount;
                                        const hasHerb = herbAvail >= recipe.cost.herbAmount;
                                        const hasGold = gold >= recipe.cost.goldCost;
                                        const canCook = hasFish && hasHerb && hasGold;

                                        return (
                                            <div key={recipe.id} className="bg-stone-800 p-3 rounded border border-stone-700 flex items-center justify-between gap-3">
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-sm font-bold text-stone-100 flex items-center gap-1.5">
                                                        <span>{recipe.icon}</span>
                                                        <span className="truncate">{recipe.name}</span>
                                                    </div>
                                                    <p className="text-[11px] text-stone-400 mt-0.5 leading-snug">{recipe.description}</p>
                                                    <div className="flex flex-wrap gap-2 mt-1.5 text-[10px] tabular-nums">
                                                        <span className={hasFish ? 'text-emerald-400' : 'text-red-400'}>
                                                            {fishInfo?.emoji ?? '🐟'} {fishAvail}/{recipe.cost.fishAmount} {fishInfo?.name ?? recipe.cost.fishId}
                                                        </span>
                                                        <span className={hasHerb ? 'text-emerald-400' : 'text-red-400'}>
                                                            {herbInfo?.emoji ?? '🌿'} {herbAvail}/{recipe.cost.herbAmount} {herbInfo?.name ?? recipe.cost.herbId}
                                                        </span>
                                                        <span className={hasGold ? 'text-yellow-400' : 'text-red-400'}>
                                                            {recipe.cost.goldCost}o
                                                        </span>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    disabled={!canCook}
                                                    onClick={() => fusionLoops.cook(recipe.id)}
                                                    className={`px-3 py-1.5 rounded text-xs font-bold border shrink-0 transition-colors ${
                                                        canCook
                                                            ? 'bg-amber-600 hover:bg-amber-500 border-amber-500 text-stone-950 cursor-pointer'
                                                            : 'bg-stone-700 border-stone-600 text-stone-400 cursor-not-allowed'
                                                    }`}
                                                >
                                                    Cozinhar
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>
                )}
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="town" className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 tabular-nums">
            {content}
        </div>
    );
}
