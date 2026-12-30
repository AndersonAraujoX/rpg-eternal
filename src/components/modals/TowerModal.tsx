import React from 'react';
import { Castle, Skull, X } from 'lucide-react';
import type { Tower } from '../../engine/types';
import { computeTowerEnemyHp } from '../../engine/bossScaling';
import { formatNumber } from '../../utils';
import { getDailyMutator, getTowerFloorMutator, PERMAFROST_FLOOR_INTERVAL, PERMAFROST_MUTATOR } from '../../engine/mutators';

interface TowerModalProps {
    isOpen: boolean;
    onClose: () => void;
    tower: Tower;
    freezeImmune?: boolean;
    actions: any;
    starlight: number;
}

export const TowerModal: React.FC<TowerModalProps> = ({ isOpen, onClose, tower, freezeImmune = false, actions, starlight }) => {
    if (!isOpen) return null;
    const nextGlacialFloor = Math.ceil(Math.max(1, tower.floor) / PERMAFROST_FLOOR_INTERVAL) * PERMAFROST_FLOOR_INTERVAL;
    const isGlacial = Boolean(getTowerFloorMutator(tower.floor));

    return (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-stone-950">
            <div className="bg-stone-900 border-2 border-stone-700 w-full max-w-lg p-6 rounded relative text-center">
                <button aria-label="Fechar" onClick={onClose} className="absolute top-2 right-2 text-stone-400 hover:text-stone-100"><X size={16} aria-hidden /></button>
                <h2 className="text-stone-200 text-2xl font-bold mb-4 flex items-center justify-center gap-2"><Castle /> TORRE DA ETERNIDADE</h2>

                <div className="mb-6">
                    <div className="text-4xl font-bold text-stone-100 mb-2">ANDAR {tower.floor}</div>
                    <div className="text-stone-200 text-sm">Andar Máximo: {tower.maxFloor}</div>
                    <div className="text-stone-300 text-sm tabular-nums">Vida do inimigo: {formatNumber(computeTowerEnemyHp(tower.floor))}</div>
                </div>

                <div className="bg-stone-950 p-3 rounded mb-4 border border-stone-700 text-left text-xs space-y-1.5" data-testid="tower-vs-world-comparison">
                    <div className="flex justify-between gap-2">
                        <span className="font-bold text-stone-200">Mundo Normal (Chefe Nv.)</span>
                        <span className="text-stone-400 text-right">Farm contínuo, história e recursos</span>
                    </div>
                    <div className="flex justify-between gap-2 pt-1.5 border-t border-stone-800">
                        <span className="font-bold text-amber-400">Torre da Eternidade (Andar)</span>
                        <span className="text-stone-300 text-right">Prova de build e desbloqueio de Eras</span>
                    </div>
                </div>

                <div className="bg-stone-950 p-4 rounded mb-6 border border-stone-700">
                    <p className="text-stone-300 text-sm mb-2">Regras da Torre:</p>
                    <ul className="text-left text-xs text-stone-200 list-disc pl-5 space-y-1">
                        <li>Os inimigos não respawnam.</li>
                        <li>Cada andar tem 1,35x a vida do anterior.</li>
                        <li>O dano fica guardado enquanto você luta, sem limite de tempo.</li>
                        <li>Recuar mantém o andar, mas o inimigo volta com a vida cheia.</li>
                        <li>Recompensas: desbloqueio de Eras/sistemas e Luz Estelar ao reiniciar (Andar 20+).</li>
                    </ul>
                </div>

                <div className={`p-3 rounded mb-6 border text-xs ${isGlacial && !freezeImmune ? 'bg-stone-900 border-amber-600' : 'bg-stone-900 border-stone-700'}`}>
                    <div className="text-stone-200 font-bold text-sm mb-1">
                        {PERMAFROST_MUTATOR.name}: {isGlacial ? 'este andar' : `andar ${nextGlacialFloor}`}
                    </div>
                    <p className="text-stone-100">
                        {freezeImmune ? 'Sua equipe está imune: o Caldo Vulcânico está ativo.' : PERMAFROST_MUTATOR.description}
                    </p>
                </div>

                {/* Mutador Diário */}
                <div className="bg-red-950 p-3 rounded mb-6 border border-red-800">
                    <div className="text-red-400 font-bold mb-1 flex items-center justify-center gap-2 text-sm">
                        Mutador Diário: {getDailyMutator().name}
                    </div>
                    <p className="text-red-200 text-xs">{getDailyMutator().description}</p>
                </div>

                <button
                    onClick={() => { actions.enterTower(); onClose(); }}
                    className={`btn-retro w-full py-4 rounded text-xl font-bold flex items-center justify-center gap-2 ${tower.active ? 'bg-red-600 hover:bg-red-500' : 'bg-amber-600 hover:bg-amber-500 text-stone-950'} text-stone-100 border-2 border-stone-700`}
                >
                    {tower.active ? <><Skull /> RECUAR</> : <><Castle /> ENTRAR NA TORRE</>}
                </button>

                <div className="mt-6 border-t border-stone-700 pt-4">
                    <div className="text-yellow-400 font-bold mb-2 text-xl">Luz Estelar: {starlight || 0}</div>
                    <button
                        onClick={() => { actions.prestigeTower(); onClose(); }}
                        className="w-full bg-stone-900 hover:bg-stone-700 text-stone-100 border border-stone-700 py-3 rounded font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={tower.floor < 20}
                    >
                        REINICIAR A TORRE (Andar atual 20+)
                    </button>
                    <p className="text-xs text-stone-200 mt-1">Volta ao Andar 1 e paga 1 Luz Estelar a cada 10 andares do andar atual. O recorde é mantido.</p>
                </div>
            </div>
        </div>
    );
};
