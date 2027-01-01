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
        <div data-place="war" className="fixed inset-0 z-40 flex items-center justify-center bg-stone-950 p-2 sm:p-4">
            <div data-testid="tower-panel" className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded border-2 border-stone-700 bg-stone-900">
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-stone-700 px-3 py-2 sm:px-4">
                    <h2 className="flex min-w-0 items-center gap-2 text-base font-bold text-stone-200 sm:text-xl"><Castle size={20} className="shrink-0" aria-hidden /> TORRE DA ETERNIDADE</h2>
                    <button aria-label="Fechar" onClick={onClose} className="shrink-0 rounded p-2 text-stone-400 hover:text-stone-100"><X size={16} aria-hidden /></button>
                </div>

                <div data-testid="tower-content" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <div className="text-2xl font-bold text-stone-100 tabular-nums sm:text-3xl">ANDAR {tower.floor}</div>
                        <div className="text-right text-xs text-stone-300 tabular-nums sm:text-sm">
                            <div>Andar Máximo: {tower.maxFloor}</div>
                            <div>Vida do inimigo: {formatNumber(computeTowerEnemyHp(tower.floor))}</div>
                        </div>
                    </div>

                    <div className="grid gap-2 text-xs sm:grid-cols-2 sm:gap-3">
                        <div className={`rounded border bg-stone-900 p-2.5 ${isGlacial && !freezeImmune ? 'border-amber-600' : 'border-stone-700'}`}>
                            <div className="mb-0.5 font-bold text-stone-200">
                                {PERMAFROST_MUTATOR.name}: {isGlacial ? 'este andar' : `andar ${nextGlacialFloor}`}
                            </div>
                            <p className="text-stone-100">
                                {freezeImmune ? 'Sua equipe está imune: o Caldo Vulcânico está ativo.' : PERMAFROST_MUTATOR.description}
                            </p>
                        </div>
                        <div className="rounded border border-red-800 bg-red-950 p-2.5">
                            <div className="mb-0.5 font-bold text-red-400">Mutador Diário: {getDailyMutator().name}</div>
                            <p className="text-red-200">{getDailyMutator().description}</p>
                        </div>
                    </div>

                    <details className="rounded border border-stone-700 bg-stone-950 text-xs">
                        <summary className="cursor-pointer px-3 py-2 font-bold text-stone-300 hover:text-stone-100">Regras da Torre</summary>
                        <div className="space-y-3 px-3 pb-3">
                            <ul className="list-disc space-y-1 pl-5 text-stone-200">
                                <li>Os inimigos não respawnam.</li>
                                <li>Cada andar tem 1,35x a vida do anterior.</li>
                                <li>O dano fica guardado enquanto você luta, sem limite de tempo.</li>
                                <li>Recuar mantém o andar, mas o inimigo volta com a vida cheia.</li>
                                <li>Recompensas: desbloqueio de Eras/sistemas e Luz Estelar ao reiniciar (Andar 20+).</li>
                            </ul>
                            <div className="space-y-1.5 border-t border-stone-800 pt-2" data-testid="tower-vs-world-comparison">
                                <div className="flex justify-between gap-2">
                                    <span className="font-bold text-stone-200">Mundo Normal (Chefe Nv.)</span>
                                    <span className="text-right text-stone-400">Farm contínuo, história e recursos</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="font-bold text-amber-400">Torre da Eternidade (Andar)</span>
                                    <span className="text-right text-stone-300">Prova de build e desbloqueio de Eras</span>
                                </div>
                            </div>
                        </div>
                    </details>

                    <div className="border-t border-stone-700 pt-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-sm font-bold text-yellow-400 tabular-nums">Luz Estelar: {starlight || 0}</div>
                            <button
                                onClick={() => { actions.prestigeTower(); onClose(); }}
                                className="rounded border border-stone-700 bg-stone-900 px-3 py-2 text-xs font-bold text-stone-100 transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
                                disabled={tower.floor < 20}
                            >
                                REINICIAR A TORRE (Andar atual 20+)
                            </button>
                        </div>
                        <p className="mt-1.5 text-xs text-stone-300">Volta ao Andar 1 e paga 1 Luz Estelar a cada 10 andares do andar atual. O recorde é mantido.</p>
                    </div>
                </div>

                <div className="shrink-0 border-t border-stone-700 p-3 sm:px-4">
                    <button
                        onClick={() => { actions.enterTower(); onClose(); }}
                        className={`btn-retro flex w-full items-center justify-center gap-2 rounded border-2 border-stone-700 py-2.5 text-base font-bold sm:py-3 sm:text-lg ${tower.active ? 'bg-red-600 text-stone-100 hover:bg-red-500' : 'bg-amber-600 text-stone-950 hover:bg-amber-500'}`}
                    >
                        {tower.active ? <><Skull size={20} aria-hidden /> RECUAR</> : <><Castle size={20} aria-hidden /> ENTRAR NA TORRE</>}
                    </button>
                </div>
            </div>
        </div>
    );
};
