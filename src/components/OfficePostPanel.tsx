import { UiIcon } from './common/UiIcon';
import React from 'react';
import { AlertTriangle, UserPlus, X } from 'lucide-react';
import { OFFICES, getOfficeEfficiency, isIdealFor, getAssignBlock, type OfficeId } from '../engine/offices';
import type { Hero } from '../engine/types';
import type { Offices } from '../hooks/useOffices';

interface OfficePostPanelProps {
    office: OfficeId;
    offices: Offices;
    heroes: Hero[];
    /** Escolhas próprias do posto */
    children?: React.ReactNode;
    /** Abre a tela da mecânica */
    onOpen?: () => void;
}

const SLOT_LABELS = ['Titular', 'Reserva'];

/** Posto de trabalho: quem está nele, quanto rende e o que está travando. */
export const OfficePostPanel: React.FC<OfficePostPanelProps> = ({ office, offices, heroes, children, onOpen }) => {
    const def = OFFICES[office];
    const { post, worker, rateLabel, warning, note, boosts } = offices.views[office];
    const candidates = heroes
        .filter(h => h.unlocked && getAssignBlock(h, heroes) === null)
        .sort((a, b) => getOfficeEfficiency(b, office) - getOfficeEfficiency(a, office));

    return (
        <section aria-label={`Posto: ${def.title}`} data-testid={`office-${office}`} className="mb-6 flex-shrink-0 p-3 rounded border border-stone-700 bg-stone-950 text-left">
            <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-stone-100">
                    {def.title}
                    {onOpen && (
                        <button onClick={onOpen} aria-label={`Abrir a tela: ${def.title}`} className="ml-2 text-[11px] font-normal text-stone-400 underline hover:text-stone-100">
                            Abrir
                        </button>
                    )}
                </h3>
                <span className="text-xs text-stone-300 tabular-nums">{rateLabel}</span>
            </div>
            <p className="text-[11px] text-stone-400 mt-0.5">
                {def.description} O herói sai do combate. {def.idealLabel} rende o dobro.
            </p>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2 mt-3">
                {post.slots.map((heroId, slot) => {
                    const hero = heroId ? heroes.find(h => h.id === heroId) : undefined;
                    const label = SLOT_LABELS[slot];
                    if (hero) {
                        const status = worker?.id === hero.id ? 'Trabalhando' : post.resting.includes(hero.id) ? 'Descansando' : 'Pronto';
                        return (
                            <div key={slot} className="flex items-center gap-2 p-2 rounded border border-stone-700 bg-stone-900 min-w-0">
                                <span className="text-xl" aria-hidden><UiIcon glyph={hero.emoji} size={20} /></span>
                                <div className="flex-1 min-w-0 text-[11px] leading-tight">
                                    <div className="font-bold text-stone-100 truncate">{hero.name} <span className="font-normal text-stone-400 tabular-nums">Nv.{hero.level}</span></div>
                                    <div className={status === 'Trabalhando' ? 'text-emerald-400' : 'text-stone-400'}>
                                        {label}: {status}, fadiga {Math.round(hero.fatigue || 0)}%
                                    </div>
                                </div>
                                <button
                                    onClick={() => offices.release(office, slot)}
                                    aria-label={`Tirar ${hero.name} do posto`}
                                    className="p-1 rounded text-stone-400 hover:text-stone-100"
                                >
                                    <X size={14} aria-hidden />
                                </button>
                            </div>
                        );
                    }
                    return (
                        <label key={slot} className="flex items-center gap-2 p-2 rounded border border-dashed border-stone-700 text-[11px] text-stone-400 min-w-0">
                            <UserPlus size={14} className="flex-shrink-0" aria-hidden />
                            <select
                                value=""
                                disabled={candidates.length === 0}
                                onChange={e => e.target.value && offices.assign(office, slot, e.target.value)}
                                aria-label={`${label}: ${def.title}`}
                                className="flex-1 min-w-0 bg-stone-900 border border-stone-700 rounded px-1.5 py-1 text-stone-200 disabled:text-stone-500"
                            >
                                <option value="">{candidates.length === 0 ? 'Nenhum herói livre' : `Escolher ${label.toLowerCase()}`}</option>
                                {candidates.map(h => (
                                    <option key={h.id} value={h.id}>
                                        {h.name} Nv.{h.level}{isIdealFor(h.class, office) ? ' (ideal)' : ''}{h.assignment === 'combat' ? ', em combate' : ''}
                                    </option>
                                ))}
                            </select>
                        </label>
                    );
                })}
            </div>

            {children}

            {boosts.length > 0 && <p className="mt-2 text-[11px] text-stone-300 tabular-nums">Bônus: {boosts.join(', ')}</p>}

            {note && <p className="mt-2 text-[11px] text-emerald-400">{note}</p>}
            {warning && (
                <p role="status" className="mt-2 flex items-start gap-1.5 text-[11px] text-yellow-400">
                    <AlertTriangle size={14} className="flex-shrink-0" aria-hidden /> {warning}
                </p>
            )}
            {post.produced > 0 && office !== 'pantheon' && (
                <p className="mt-2 text-[11px] text-stone-400 tabular-nums">{def.producedLabel(post.produced.toLocaleString('pt-BR'))}</p>
            )}
        </section>
    );
};
