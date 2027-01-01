import { heroClassNote } from '../../utils/labels';
import React from 'react';
import type { Hero } from '../../engine/types';
import type { SocialBridgesResult } from '../../engine/socialBridges';
import { Flame, Tent, X, Coffee, ShieldAlert } from 'lucide-react';

interface CampfireModalProps {
    isOpen: boolean;
    onClose: () => void;
    heroes: Hero[];
    onAssign: (heroId: string, assignment: 'campfire' | 'combat' | 'mine' | 'expedition') => void;
    socialBridges?: Partial<SocialBridgesResult>;
}

export const CampfireModal: React.FC<CampfireModalProps> = ({ isOpen, onClose, heroes, onAssign, socialBridges }) => {
    if (!isOpen) return null;

    const breachRecoveryMult = socialBridges?.campfireFatigueRecoveryMult ?? 1;

    const availableHeroes = heroes.filter(h => !h.isDead);

    return (
        <div data-place="town" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 duration-200 tabular-nums">
            <div className="bg-stone-900 border border-stone-700 rounded p-6 max-w-2xl w-full relative overflow-hidden">

                <div className="flex justify-between items-center mb-6 relative z-10">
                    <h2 className="text-2xl font-bold font-display text-stone-200 flex items-center gap-2">
                        <Flame className="w-8 h-8 text-stone-300" />
                        Fogueira Aconchegante
                    </h2>
                    <button aria-label="Fechar" onClick={onClose} className="text-stone-400 hover:text-stone-100 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2 relative z-10 custom-scrollbar">
                    {availableHeroes.map(hero => {
                        const isResting = hero.assignment === 'campfire';
                        const fatigue = hero.fatigue || 0;
                        const maxFatigue = hero.maxFatigue || 100;
                        const fatiguePercent = (fatigue / maxFatigue) * 100;

                        let statusColor = 'text-emerald-400';
                        if (fatiguePercent >= 80) statusColor = 'text-red-400';
                        else if (fatiguePercent >= 50) statusColor = 'text-yellow-400';

                        return (
                            <div key={hero.id} className={`p-4 rounded border transition-colors ${isResting ? 'bg-stone-900 border-stone-700' : 'bg-stone-800 border-stone-700 hover:border-stone-600'}`}>
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <div className="font-bold text-lg text-stone-200">{hero.name}</div>
                                        <div className="text-xs text-stone-400">Nvl {hero.level} {heroClassNote(hero)}</div>
                                    </div>
                                    {isResting && <Tent className="w-5 h-5 text-stone-200" />}
                                </div>

                                <div className="mb-3">
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="flex items-center gap-1">
                                            Fadiga
                                            {fatiguePercent >= 50 && <ShieldAlert className={`w-3 h-3 ${statusColor}`} />}
                                        </span>
                                        <span className={statusColor}>{Math.floor(fatigue)} / {maxFatigue}</span>
                                    </div>
                                    <div className="h-2 bg-stone-700 rounded overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-500 ${fatiguePercent >= 80 ? 'bg-red-500' : fatiguePercent >= 50 ? 'bg-yellow-500' : 'bg-emerald-500'}`}
                                            style={{ width: `${fatiguePercent}%` }}
                                        />
                                    </div>
                                    {fatiguePercent >= 80 && <div className="text-[10px] text-red-400 mt-1">Penalidade Grave de Atributos (-30%)</div>}
                                    {fatiguePercent >= 50 && fatiguePercent < 80 && <div className="text-[10px] text-yellow-400 mt-1">Penalidade Leve de Atributos (-10%)</div>}
                                </div>

                                <div className="flex gap-2">
                                    {isResting ? (
                                        <button
                                            onClick={() => onAssign(hero.id, 'combat')}
                                            className="flex-1 py-2 bg-stone-900 hover:bg-stone-800 text-emerald-400 border border-stone-700 rounded text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                        >
                                            Voltar ao Combate
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => onAssign(hero.id, 'campfire')}
                                            className="flex-1 py-2 bg-stone-900 hover:bg-stone-800 text-stone-200 border border-stone-700 rounded text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                        >
                                            <Coffee className="w-4 h-4" />
                                            Descansar na Fogueira
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-6 text-center text-xs text-stone-400 relative z-10 space-y-1">
                    <div>Descanso recupera 5 de Fadiga por segundo. Combate gera 1 de Fadiga a cada ~10s.</div>
                    {breachRecoveryMult > 1 && (
                        <div className="text-emerald-400 font-medium">
                            Força-Tarefa de Brechas SCP: recuperação de fadiga {breachRecoveryMult.toFixed(2)}x
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
