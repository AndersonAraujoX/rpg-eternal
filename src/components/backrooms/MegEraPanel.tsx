import React from 'react';
import { ArrowRight, Check, DoorOpen, Lock } from 'lucide-react';
import { MEG_ERAS, getMegEra, getNextMegEra } from '../../engine/megEras';
import type { MegGate } from '../../engine/megAdvisor';

/** Mostra a época atual da expedição e o que a próxima vai liberar. */
export const MegEraPanel: React.FC<{ floor: number; gate?: MegGate | null }> = ({ floor, gate }) => {
    const era = getMegEra(floor);
    const next = getNextMegEra(floor);

    return (
        <section data-testid="meg-era-panel" className="mx-3 md:mx-4 mt-3 bg-stone-900 border border-stone-700 rounded text-[11px]">
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone-800">
                <div className="p-3">
                    <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-xs font-bold text-stone-100">{era.name}</h3>
                        <span className="text-stone-400 tabular-nums">{MEG_ERAS.indexOf(era) + 1} de {MEG_ERAS.length}</span>
                    </div>
                    <ul className="mt-1.5 space-y-1 text-stone-300">
                        {era.unlocks.map(u => (
                            <li key={u} className="flex items-start gap-1.5">
                                <Check size={14} className="text-emerald-400 flex-shrink-0" aria-hidden /> {u}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="p-3">
                    {next ? (
                        <>
                            <div className="flex items-baseline justify-between gap-2">
                                <h4 className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                                    <ArrowRight size={14} aria-hidden /> {next.name}
                                </h4>
                                <span className="text-stone-400 tabular-nums">Andar {next.minFloor}</span>
                            </div>
                            <ul className="mt-1.5 space-y-1 text-stone-400">
                                {next.unlocks.map(u => (
                                    <li key={u} className="flex items-start gap-1.5">
                                        <Lock size={14} className="flex-shrink-0" aria-hidden /> {u}
                                    </li>
                                ))}
                            </ul>
                            {gate && (
                                <p data-testid="meg-gate" className={`mt-2 pt-2 border-t border-stone-800 flex items-start gap-1.5 tabular-nums ${gate.open ? 'text-emerald-400' : 'text-stone-200'}`}>
                                    <DoorOpen size={14} className="flex-shrink-0" aria-hidden />
                                    {`Entrada dos andares ${gate.from} a ${gate.to}: ${gate.open ? 'encontrada' : 'escondida em um território'}`}
                                </p>
                            )}
                        </>
                    ) : (
                        <p className="text-stone-300">Todas as eras foram alcançadas.</p>
                    )}
                </div>
            </div>
        </section>
    );
};
