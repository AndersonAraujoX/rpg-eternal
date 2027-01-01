import { petBonusLabel } from '../utils/labels';
import React from 'react';
import { PawPrint, Utensils, Zap, Power } from 'lucide-react';
import type { Pet } from '../engine/types';
import { formatNumber } from '../utils';

interface PetListProps {
    pets: Pet[];
    actions: any;
    gold: number;
    souls: number;
    autoFeedPets?: boolean;
}

export const PetList: React.FC<PetListProps> = ({ pets, actions, gold, souls, autoFeedPets = false }) => {
    if (!pets || pets.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 bg-stone-800 text-center text-stone-400">
                <PawPrint size={20} className="mb-2" aria-hidden />
                <p className="text-sm font-semibold">Nenhum mascote recrutado ainda.</p>
                <p className="text-xs text-stone-400 max-w-xs mt-1">
                    Visite a Taverna na Vila para invocar novos companheiros e lutar ao lado de seus heróis!
                </p>
            </div>
        );
    }

    return (
        <div className="w-full bg-stone-800 p-3 flex flex-col gap-3">
            {/* Auto-Feed Toggle Header */}
            <div className="w-full bg-stone-900 border border-stone-700 rounded p-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded border ${autoFeedPets ? 'bg-stone-900 border-stone-700 text-stone-200' : 'bg-stone-800 border-stone-700 text-stone-400'}`}>
                        <Utensils size={18} />
                    </div>
                    <div className="text-left">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-stone-100">Alimentação Automática</span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${autoFeedPets ? 'bg-stone-900 text-emerald-400 border-stone-700' : 'bg-stone-800 text-stone-400 border-stone-600'}`}>
                                {autoFeedPets ? 'LIGADO' : 'DESLIGADO'}
                            </span>
                        </div>
                        <p className="text-[10px] text-stone-400 mt-0.5">
                            {autoFeedPets 
                                ? 'Upa o pet mais fraco automaticamente (-100 Ouro/s quando Ouro > 1.000)' 
                                : 'Desativado: Ouro não é consumido automaticamente pelos pets'}
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => actions.toggleAutoFeedPets ? actions.toggleAutoFeedPets() : actions.setAutoFeedPets && actions.setAutoFeedPets(!autoFeedPets)}
                    className={`px-3 py-1.5 rounded font-bold text-xs transition-colors border flex items-center gap-1.5 ${
                        autoFeedPets
                            ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500'
                            : 'bg-stone-800 hover:bg-stone-700 text-stone-300 border-stone-600'
                    }`}
                    title={autoFeedPets ? 'Clique para desativar a alimentação automática' : 'Clique para ativar a alimentação automática'}
                >
                    <Power size={14} />
                    <span>{autoFeedPets ? 'Ativado' : 'Desativado'}</span>
                </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {pets.map(pet => {
                const xpPercent = Math.min(100, Math.floor((pet.xp / pet.maxXp) * 100));

                return (
                    <div
                        key={pet.id}
                        className="relative p-3 rounded border-2 border-stone-700 bg-stone-900 hover:bg-stone-900 transition-colors flex flex-col justify-between gap-2.5 group hover:border-stone-500"
                    >
                        <div className="flex items-start gap-3">
                            <div className="text-4xl transition-transform select-none">
                                {pet.emoji}
                            </div>
                            <div className="flex-1 text-left min-w-0">
                                <h4 className="font-bold text-xs text-stone-100 truncate leading-tight">{pet.name}</h4>
                                <span className="inline-block text-[10px] font-bold text-stone-200 bg-stone-900 border border-stone-700 px-1.5 py-0.5 rounded mt-1">
                                    NVL {pet.level}
                                </span>
                            </div>
                        </div>

                        {/* XP Bar */}
                        <div className="space-y-1">
                            <div className="flex justify-between text-[10px] text-stone-400 tabular-nums">
                                <span>Progresso:</span>
                                <span>{pet.xp}/{pet.maxXp} XP</span>
                            </div>
                            <div className="w-full h-1.5 bg-stone-800 rounded overflow-hidden border border-stone-700">
                                <div
                                    className="h-full bg-amber-600 transition-all duration-300"
                                    style={{ width: `${xpPercent}%` }}
                                />
                            </div>
                        </div>

                        {/* Passive Bonus Description */}
                        <div className="bg-stone-950 px-2 py-1.5 rounded border border-stone-700 text-left">
                            <span className="text-[10px] text-stone-400 font-semibold block tabular-nums">Bônus Passivo</span>
                            <span className="text-[10px] text-emerald-400 font-bold block mt-0.5">{petBonusLabel(pet.bonus)}</span>
                        </div>

                        {/* Actions Panel */}
                        <div className="grid grid-cols-2 gap-2 mt-1">
                            <button
                                onClick={() => actions.feedPet('gold', pet.id)}
                                disabled={gold < 100}
                                className={`py-1.5 rounded font-bold text-[10px] transition-colors border flex flex-col items-center justify-center
                                    ${gold >= 100
                                        ? 'bg-stone-900 border-stone-700 text-yellow-400 hover:bg-stone-800'
                                        : 'bg-stone-900 border-stone-700 text-stone-500 cursor-not-allowed'
                                    }`}
                                title="Alimentar com 100 de Ouro (+10 XP)"
                            >
                                <span className="tabular-nums">$ Ouro</span>
                                <span className="text-[10px] opacity-60 mt-0.5">-100g</span>
                            </button>
                            <button
                                onClick={() => actions.feedPet('souls', pet.id)}
                                disabled={souls < 10}
                                className={`py-1.5 rounded font-bold text-[10px] transition-colors border flex flex-col items-center justify-center
                                    ${souls >= 10
                                        ? 'bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800'
                                        : 'bg-stone-900 border-stone-700 text-stone-500 cursor-not-allowed'
                                    }`}
                                title="Alimentar com 10 Almas (+100 XP)"
                            >
                                <span className="tabular-nums">Almas</span>
                                <span className="text-[10px] opacity-60 mt-0.5">-10 almas</span>
                            </button>
                        </div>
                    </div>
                );
            })}
            </div>
        </div>
    );
};
