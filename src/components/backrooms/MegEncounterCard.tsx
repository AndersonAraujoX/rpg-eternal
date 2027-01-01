import React from 'react';
import { Signpost } from 'lucide-react';
import type { BackroomsExplorer, BackroomsResources } from '../../engine/backrooms';
import {
    TOTAL_CLUES, countClues, describeEncounterOption, findEncounterActor, getEncounterBlock, getPendingEncounter, type EncounterChoices
} from '../../engine/megEncounters';
import { MEG_ROLE_LABELS } from '../../engine/megEras';

interface MegEncounterCardProps {
    floor: number;
    choices: EncounterChoices;
    explorers: BackroomsExplorer[];
    resources: BackroomsResources;
    onChoose: (optionId: string) => void;
}

/** Decisão que a expedição encontra nos andares antes de Laplace. */
export const MegEncounterCard: React.FC<MegEncounterCardProps> = ({ floor, choices, explorers, resources, onChoose }) => {
    const encounter = getPendingEncounter(floor, choices);
    if (!encounter) return null;
    const clues = countClues(choices);

    return (
        <section data-testid="meg-encounter" className="mx-3 md:mx-4 mt-3 bg-stone-900 border border-amber-600 rounded p-3 text-xs tabular-nums">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-bold text-stone-100">
                    <Signpost size={16} className="text-amber-500" aria-hidden /> {encounter.title}
                </h3>
                <span className="text-[11px] text-stone-400">Encontro do andar {encounter.floor}. Pistas de Laplace: {clues}/{TOTAL_CLUES}</span>
            </div>
            <p className="mt-1 text-stone-300">{encounter.text}</p>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {encounter.options.map(option => {
                    const block = getEncounterBlock(option, explorers, resources);
                    const actor = findEncounterActor(option, explorers);
                    const { gains, costs } = describeEncounterOption(option);
                    return (
                        <button
                            key={option.id}
                            type="button"
                            data-testid={`encounter-option-${option.id}`}
                            disabled={block !== null}
                            onClick={() => onChoose(option.id)}
                            className="text-left bg-stone-950 hover:bg-stone-800 border border-stone-700 hover:border-amber-600 rounded px-3 py-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-stone-950 disabled:hover:border-stone-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                        >
                            <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                                <span className="font-bold text-stone-100">{option.label}</span>
                                {option.role && <span className="text-[10px] text-stone-400">{MEG_ROLE_LABELS[option.role].label}</span>}
                            </span>
                            <span className="block mt-1 text-[11px] text-emerald-400">{gains.join('. ')}</span>
                            {costs.length > 0 && (
                                <span className="block text-[11px] text-stone-400">Custa {costs.join(' e ')}{option.toll && actor ? ` (${actor.name})` : ''}</span>
                            )}
                            {block && <span className="block text-[11px] text-red-400 font-bold">{block}</span>}
                        </button>
                    );
                })}
            </div>
        </section>
    );
};
