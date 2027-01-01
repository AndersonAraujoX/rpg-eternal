import React from 'react';
import { ARSENAL_LINES, INITIAL_ARSENAL, getArsenalEffects, getArsenalRate, type ArsenalLineId, type ArsenalState } from '../../engine/arsenal';
import { formatLineRate, getRecipeLockText, type RecipeAccess } from '../../engine/industryDiagnosis';

interface ArsenalPanelProps {
    arsenal?: ArsenalState;
    inventory: Record<string, number>;
    /** Saldo do item por segundo real, já com o gasto do Arsenal */
    netPerSecond: (itemId: string) => number;
    access: RecipeAccess;
    fighting: boolean;
    onToggle: (id: ArsenalLineId) => void;
}

const formatDuration = (seconds: number): string =>
    seconds < 120 ? `${Math.floor(seconds)} s` : seconds < 5400 ? `${Math.floor(seconds / 60)} min` : `${Math.floor(seconds / 3600)} h`;

export const ArsenalPanel: React.FC<ArsenalPanelProps> = ({ arsenal = INITIAL_ARSENAL, inventory, netPerSecond, access, fighting, onToggle }) => {
    const bonus = Math.round((getArsenalEffects(arsenal.running).damageMult - 1) * 100);

    return (
        <div className="space-y-3 tabular-nums" data-testid="arsenal-panel">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xs text-stone-400">Ligue uma linha para levar itens da fábrica aos heróis na Torre e no Chefe. O bônus dura enquanto houver estoque.</p>
                <span className="text-xs font-bold text-stone-100">{fighting ? `Agora: +${bonus}% de dano` : 'Nenhum herói em combate: nada é gasto'}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ARSENAL_LINES.map(line => {
                    const enabled = arsenal.enabled.includes(line.id);
                    const running = arsenal.running.includes(line.id);
                    const stock = inventory[line.itemId] || 0;
                    const net = netPerSecond(line.itemId);
                    const lock = stock < 1 ? getRecipeLockText(line.recipeId, access) : null;
                    const status = !enabled ? 'Desligada'
                        : !fighting ? 'Espera a próxima luta'
                        : !running ? 'Parada: falta estoque'
                        : net >= -1e-6 ? 'A fábrica sustenta o gasto'
                        : `Acaba em ${formatDuration(stock / -net)}`;
                    return (
                        <section key={line.id} data-testid={`arsenal-${line.id}`} className={`bg-stone-950 border rounded p-3.5 flex flex-col gap-2 ${running ? 'border-amber-600' : 'border-stone-700'}`}>
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h3 className="font-bold text-sm text-stone-200">{line.name}</h3>
                                    <p className="mt-0.5 text-xs text-stone-300">{line.effectText}</p>
                                </div>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={enabled}
                                    aria-label={line.name}
                                    disabled={!enabled && lock !== null}
                                    onClick={() => onToggle(line.id)}
                                    className={`shrink-0 px-3 py-1.5 rounded border text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300 disabled:opacity-40 disabled:cursor-not-allowed ${enabled
                                        ? 'bg-amber-600 hover:bg-amber-500 border-amber-500 text-stone-950'
                                        : 'bg-stone-800 hover:bg-stone-700 border-stone-600 text-stone-200'}`}
                                >
                                    {enabled ? 'Ligada' : 'Ligar'}
                                </button>
                            </div>
                            <div className="mt-auto flex flex-wrap justify-between gap-x-3 text-[11px] text-stone-400">
                                <span>Gasta {formatLineRate(getArsenalRate(line))} ({formatDuration(line.secondsPerItem)} por item). Estoque: {Math.floor(stock).toLocaleString('pt-BR')}</span>
                                <span className={enabled && fighting && !running ? 'text-red-400 font-bold' : 'text-stone-300'}>{lock && !enabled ? `Falta ${lock}` : status}</span>
                            </div>
                        </section>
                    );
                })}
            </div>
        </div>
    );
};
