import { UiIcon } from '../common/UiIcon';
import React, { useState } from 'react';
import { Lock, Shield } from 'lucide-react';
import { BACKROOMS_RESEARCHES, type BackroomsExplorer } from '../../engine/backrooms';
import { MEG_ROLE_LABELS } from '../../engine/megEras';
import {
    MAX_MEG_HEROES, MEG_HERO_SLOT_TECHS, MEG_LEADER, getMegHeroRole, getMegHeroes, getMegHeroSlots, type MegHeroSource
} from '../../engine/megHeroes';

interface MegHeroSlotsProps {
    explorers: BackroomsExplorer[];
    heroes: MegHeroSource[];
    unlockedTechs: string[];
    onEnlist?: (hero: MegHeroSource) => void;
    onDismiss?: (heroId: string) => void;
}

/** Vagas de herói da M.E.G.: o Guerreiro fixo e mais duas abertas por tecnologia. */
export const MegHeroSlots: React.FC<MegHeroSlotsProps> = ({ explorers, heroes, unlockedTechs, onEnlist, onDismiss }) => {
    const [choice, setChoice] = useState('');
    const team = getMegHeroes(explorers);
    const slots = getMegHeroSlots(unlockedTechs);
    const lockedTechs = MEG_HERO_SLOT_TECHS.filter(t => !unlockedTechs.includes(t));
    const candidates = heroes.filter(h => h.unlocked && !team.some(e => e.heroId === h.id));
    const selected = candidates.find(h => h.id === choice) ?? candidates[0];

    return (
        <section data-testid="meg-hero-slots" className="border-2 border-stone-700 bg-stone-900 p-3 rounded flex flex-col gap-2">
            <div className="flex justify-between items-center border-b border-stone-700 pb-1">
                <h3 className="text-xs font-bold text-stone-200 flex items-center gap-1">
                    <Shield size={13} aria-hidden /> Heróis na M.E.G.
                </h3>
                <span className="text-[10px] text-stone-300 tabular-nums">{team.length} de {slots} {slots === 1 ? 'vaga' : 'vagas'}</span>
            </div>
            <p className="text-[10px] text-stone-300 leading-tight">
                Heróis nunca se perdem e continuam lutando na campanha enquanto exploram.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                {Array.from({ length: MAX_MEG_HEROES }, (_, i) => {
                    const box = 'min-h-14 p-2 rounded border bg-stone-950 text-[10px] flex';
                    const hero = team[i];
                    if (hero) {
                        return (
                            <div key={hero.id} className={`${box} items-center gap-2 border-stone-700`}>
                                <span className="text-lg" aria-hidden><UiIcon glyph={hero.emoji} size={18} /></span>
                                <span className="flex flex-col leading-tight min-w-0 flex-1">
                                    <span className="text-xs font-bold text-stone-100 truncate">{hero.name}</span>
                                    <span className="text-stone-400">{MEG_ROLE_LABELS[hero.classType].label}</span>
                                </span>
                                {hero.heroId !== MEG_LEADER.id && (
                                    <button
                                        onClick={() => onDismiss?.(hero.heroId!)}
                                        aria-label={`Tirar ${hero.name} da M.E.G.`}
                                        className="px-2 py-1 rounded border border-stone-700 bg-stone-900 text-stone-200 hover:bg-stone-800"
                                    >
                                        Tirar
                                    </button>
                                )}
                            </div>
                        );
                    }
                    if (i >= slots) {
                        const tech = BACKROOMS_RESEARCHES.find(t => t.id === lockedTechs[i - slots]);
                        return (
                            <div key={i} className={`${box} items-center gap-2 border-stone-800 text-stone-400`}>
                                <Lock size={14} className="flex-shrink-0" aria-hidden />
                                <span className="leading-tight">Pesquise {tech?.name} (andar {tech?.minFloor})</span>
                            </div>
                        );
                    }
                    if (i > team.length || !selected) {
                        return (
                            <div key={i} className={`${box} items-center border-dashed border-stone-700 text-stone-400`}>
                                {selected ? 'Vaga livre' : 'Vaga livre. Recrute outro herói na Taverna.'}
                            </div>
                        );
                    }
                    return (
                        <div key={i} className={`${box} flex-col gap-1.5 border-dashed border-stone-700`}>
                            <select
                                value={selected.id}
                                onChange={e => setChoice(e.target.value)}
                                aria-label="Herói para a M.E.G."
                                className="w-full bg-stone-900 border border-stone-700 rounded px-1 py-1 text-stone-200"
                            >
                                {candidates.map(h => (
                                    <option key={h.id} value={h.id}>{h.name} ({MEG_ROLE_LABELS[getMegHeroRole(h.class)].label})</option>
                                ))}
                            </select>
                            <button
                                onClick={() => onEnlist?.(selected)}
                                className="px-2 py-1 rounded bg-amber-600 text-stone-950 font-bold hover:bg-amber-500"
                            >
                                Colocar na vaga
                            </button>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};
