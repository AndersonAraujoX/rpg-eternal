import React from 'react';
import { Share2, Clock, Trophy, Map, X } from 'lucide-react';
import { EXPEDITIONS } from '../../engine/types';
import type { Expedition, Hero } from '../../engine/types';

interface ExpeditionsModalProps {
    isOpen: boolean;
    onClose: () => void;
    activeExpeditions: Expedition[];
    heroes: Hero[];
    startExpedition: (exp: Expedition, heroIds: string[]) => void;
    assignedPet?: any;
    globalModifiers?: any;
    /** Posto de trabalho das Expedições */
    children?: React.ReactNode;
}

export const ExpeditionsModal: React.FC<ExpeditionsModalProps> = ({ isOpen, onClose, activeExpeditions, heroes, startExpedition, assignedPet, globalModifiers, children }) => {
    const [now, setNow] = React.useState(0);

    React.useEffect(() => {
        if (isOpen) {
            setNow(Date.now());
            const interval = setInterval(() => setNow(Date.now()), 1000);
            return () => clearInterval(interval);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleStart = (exp: Expedition) => {
        const idleHeroes = heroes
            .filter(h => h.assignment !== 'expedition' && h.assignment !== 'mine' && h.assignment !== 'office' && !h.assignment.includes('combat'))
            .sort((a, b) => b.stats.attack - a.stats.attack);

        if (idleHeroes.length === 0) {
            alert("Sem heróis disponíveis! Designe mineradores ou recrute mais heróis.");
            return;
        }

        const team = idleHeroes.slice(0, 3);
        startExpedition(exp, team.map(h => h.id));
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 rounded p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-stone-400 hover:text-stone-100 transition-colors" aria-label="Fechar"><X size={16} aria-hidden /></button>

                <div className="flex items-center justify-between gap-3 mb-6 border-b border-stone-700 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-stone-900 rounded border border-stone-700">
                            <Map className="w-6 h-6 text-stone-300" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-stone-100">
                                Expedições
                            </h2>
                            <p className="text-stone-400 text-sm">Envie heróis em missões perigosas por saques.</p>
                        </div>
                    </div>
                    {assignedPet && (
                        <div className="bg-stone-900 px-3 py-1.5 rounded border border-stone-700 flex flex-col items-center min-w-[150px] justify-center mr-6">
                            <span className="text-[10px] text-stone-200 font-bold tabular-nums">Pet Assistente</span>
                            <span className="text-xs font-bold text-stone-100 flex items-center gap-1 mt-0.5">
                                {assignedPet.emoji} {assignedPet.name}
                            </span>
                            <span className="text-[10px] text-emerald-400 font-bold mt-0.5">
                                {assignedPet.rarity === 'chimera' || assignedPet.chimera 
                                    ? '-30% tempo & +Saques' 
                                    : assignedPet.rarity === 'legendary' 
                                        ? '-15% tempo & +Saques' 
                                        : 'Sem Bônus (Comum/Raro/Épico)'}
                            </span>
                        </div>
                    )}
                </div>

                {children}

                <div className="grid gap-4">
                    {EXPEDITIONS.map(exp => {
                        const active = activeExpeditions.find(e => e.id === exp.id);
                        const reduction = globalModifiers?.layer6?.expeditionTimeReduction || 0.0;
                        const effectiveDuration = (active ?? exp).duration * (1 - reduction);
                        const progress = active ? Math.min(100, ((now - (active.startTime || 0)) / (effectiveDuration * 1000)) * 100) : 0;
                        const timeLeft = active ? Math.max(0, (effectiveDuration * 1000) - (now - (active.startTime || 0))) : 0;

                        return (
                            <div key={exp.id} className="bg-stone-800 border border-stone-700 rounded p-4 hover:border-stone-500 transition-colors">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h3 className="text-lg font-bold text-stone-100 flex items-center gap-2">
                                            {exp.name}
                                            {reduction > 0 && (
                                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-emerald-400 font-medium">
                                                    -20% Tempo
                                                </span>
                                            )}
                                        </h3>
                                        <p className="text-stone-400 text-sm">{exp.description}</p>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs bg-stone-900 px-2 py-1 rounded border border-stone-700">
                                        <Clock className="w-3 h-3 text-stone-300" />
                                        <span>
                                            {reduction > 0 
                                                ? `${Math.floor(effectiveDuration / 60)}m ${Math.floor(effectiveDuration % 60)}s` 
                                                : `${Math.floor(exp.duration / 60)}m`
                                            }
                                        </span>
                                        <span className="text-stone-400">|</span>
                                        <Share2 className="w-3 h-3 text-red-400" />
                                        <span>Dif {exp.difficulty}</span>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {/* Recompensas */}
                                    <div className="flex flex-wrap gap-2">
                                        {exp.rewards.map((r, i) => (
                                            <span key={i} className="text-xs px-2 py-1 bg-stone-900 rounded text-stone-300 border border-stone-700">
                                                {r.type.toUpperCase()}: {r.min}-{r.max}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Ação / Progresso */}
                                    {active ? (
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs text-stone-300">
                                                <span>Em Progresso...</span>
                                                <span>{Math.ceil(timeLeft / 1000)}s restantes</span>
                                            </div>
                                            <div className="h-2 bg-stone-900 rounded overflow-hidden">
                                                <div
                                                    className="h-full bg-amber-600 transition-all duration-1000"
                                                    style={{ width: `${progress}%` }}
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => handleStart(exp)}
                                            className="w-full py-2 bg-amber-600 hover:bg-amber-500 rounded text-stone-950 font-medium transition-colors text-sm flex items-center justify-center gap-2"
                                        >
                                            <Trophy className="w-4 h-4" />
                                            Enviar Heróis
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
