import { heroClassLabel } from '../../utils/labels';
import React from 'react';
import { Check, X } from 'lucide-react';
import type { ClassMastery, ClassTalent, Hero, HeroClass } from '../../engine/types';
import { CLASS_TALENTS } from '../../data/masteryData';
import { getBaseClass } from '../../engine/classes';
import { getInfiniteMasteryBonus } from '../../engine/permanentBonuses';
import { formatNumber } from '../../utils';

interface ClassMasteryModalProps {
    isOpen: boolean;
    onClose: () => void;
    classMastery: Record<string, ClassMastery>;
    heroes: Hero[];
    onBuyTalent: (className: HeroClass, talentId: string) => void;
    embedded?: boolean;
}

const EMPTY: ClassMastery = { level: 1, xp: 0, maxXp: 100, points: 0, unlockedTalents: [] };

const pointsLabel = (points: number): string => `${points} ${points === 1 ? 'ponto' : 'pontos'}`;

export const ClassMasteryModal: React.FC<ClassMasteryModalProps> = ({ isOpen, onClose, classMastery, heroes, onBuyTalent, embedded = false }) => {
    if (!isOpen) return null;

    // Heróis evoluídos usam a Maestria da classe original
    const team = heroes.filter(h => h.unlocked);
    const heroNames = (cls: string) => [...new Set(team.filter(h => getBaseClass(h.class) === cls).map(h => h.name))].join(', ');

    const hasProgress = (cls: string) => Boolean(classMastery[cls] && (classMastery[cls].level > 1 || classMastery[cls].xp > 0));
    const canBuy = (cls: string) => CLASS_TALENTS[cls].some(t =>
        t.pointsCost <= (classMastery[cls]?.points ?? 0) && !classMastery[cls].unlockedTalents.includes(t.id));

    // Primeiro onde há ponto para gastar, depois as classes mais avançadas
    const visible = Object.keys(CLASS_TALENTS)
        .filter(cls => heroNames(cls) || hasProgress(cls))
        .sort((a, b) => Number(canBuy(b)) - Number(canBuy(a)) || (classMastery[b]?.level ?? 1) - (classMastery[a]?.level ?? 1));

    const content = (
        <div
            role={embedded ? undefined : "dialog"}
            aria-modal={embedded ? undefined : "true"}
            aria-labelledby="class-mastery-title"
            className={embedded ? "flex flex-col tabular-nums" : "bg-stone-900 border border-stone-700 w-full max-w-3xl max-h-[90vh] rounded flex flex-col overflow-hidden"}
        >
            <header className={`flex items-start justify-between gap-4 border-b border-stone-700 ${embedded ? 'pb-3 mb-4' : 'px-5 py-4'}`}>
                <div className="min-w-0">
                    <h2 id="class-mastery-title" className="text-2xl font-bold text-stone-100">Maestria de Classe</h2>
                    <p className="text-xs text-stone-400">
                        Vencer chefes dá maestria às classes em combate. Após ativar os 3 talentos, cada ponto extra aplica automaticamente +2% Ataque/Magia e +1% Vida Máxima.
                    </p>
                </div>
                {!embedded && (
                    <button aria-label="Fechar" onClick={onClose} className="p-2 rounded text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition-colors">
                        <X size={20} aria-hidden />
                    </button>
                )}
            </header>

            <div className={embedded ? "space-y-6" : "overflow-y-auto custom-scrollbar p-5 space-y-6"}>
                    {visible.map(cls => {
                        const mastery = classMastery[cls] ?? EMPTY;
                        const names = heroNames(cls);
                        const infinite = getInfiniteMasteryBonus(cls, classMastery);
                        return (
                            <section key={cls} aria-label={`Maestria de ${cls}`}>
                                <ClassProgress cls={cls} names={names} mastery={mastery} />
                                {infinite.active && (
                                    <div
                                        data-testid={`infinite-mastery-${cls}`}
                                        className="mt-2 px-3 py-1.5 rounded border border-emerald-700 bg-stone-950 text-[11px] text-emerald-400 font-bold flex flex-wrap items-center justify-between gap-2"
                                    >
                                        <span>Aperfeiçoamento Contínuo (Automático)</span>
                                        <span className="tabular-nums">
                                            +{Math.round(infinite.offenseBonus * 100)}% Ataque/Magia • +{Math.round(infinite.hpBonus * 100)}% Vida ({infinite.extraPoints} pts)
                                        </span>
                                    </div>
                                )}
                                <ul className="mt-3 grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                                    {CLASS_TALENTS[cls].map(talent => (
                                        <TalentItem
                                            key={talent.id}
                                            talent={talent}
                                            owned={mastery.unlockedTalents.includes(talent.id)}
                                            points={mastery.points}
                                            onBuy={() => onBuyTalent(cls as HeroClass, talent.id)}
                                        />
                                    ))}
                                </ul>
                            </section>
                        );
                    })}

                    {visible.length < Object.keys(CLASS_TALENTS).length && (
                        <p className="text-xs text-stone-400 border-t border-stone-700 pt-4">
                            Recrute heróis de outras classes para ver os talentos delas.
                        </p>
                    )}
                </div>
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="armory" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 tabular-nums">
            {content}
        </div>
    );
};

const ClassProgress: React.FC<{ cls: string; names: string; mastery: ClassMastery }> = ({ cls, names, mastery }) => (
    <div>
        <div className="flex items-baseline justify-between gap-3">
            <div className="min-w-0 truncate">
                <span className="font-bold text-stone-100">{heroClassLabel(cls)}</span>
                {names && names !== heroClassLabel(cls) && <span className="text-xs text-stone-400"> {names}</span>}
            </div>
            <span className={`text-xs whitespace-nowrap ${mastery.points > 0 ? 'text-amber-500 font-bold' : 'text-stone-400'}`}>
                {pointsLabel(mastery.points)}
            </span>
        </div>
        <div className="flex items-center gap-3 mt-1 text-xs text-stone-400">
            <span className="whitespace-nowrap">Nível {mastery.level}</span>
            <div className="flex-1 h-1.5 bg-stone-950 rounded overflow-hidden">
                <div className="h-full bg-stone-400" style={{ width: `${Math.min(100, (mastery.xp / Math.max(1, mastery.maxXp)) * 100)}%` }} />
            </div>
            <span className="whitespace-nowrap">{formatNumber(mastery.xp)}/{formatNumber(mastery.maxXp)} XP</span>
        </div>
    </div>
);

const TalentItem: React.FC<{ talent: ClassTalent; owned: boolean; points: number; onBuy: () => void }> = ({ talent, owned, points, onBuy }) => {
    const missing = talent.pointsCost - points;
    return (
        <li className={`flex flex-col justify-between gap-3 p-3 rounded border bg-stone-950 ${owned ? 'border-emerald-600' : 'border-stone-700'}`}>
            <div>
                <h4 className="text-sm font-bold text-stone-100">{talent.name}</h4>
                <p className="text-xs text-stone-300">{talent.description}</p>
            </div>
            {owned ? (
                <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                    <Check size={14} aria-hidden /> Ativo
                </span>
            ) : (
                <button
                    onClick={onBuy}
                    disabled={missing > 0}
                    aria-label={`Desbloquear ${talent.name}`}
                    className="px-3 py-1.5 rounded text-xs font-bold border transition-colors bg-amber-600 text-stone-950 border-amber-500 hover:bg-amber-500 disabled:bg-stone-900 disabled:text-stone-400 disabled:border-stone-700 disabled:cursor-not-allowed"
                >
                    {missing > 0 ? `Falta ${pointsLabel(missing)}` : `Desbloquear por ${pointsLabel(talent.pointsCost)}`}
                </button>
            )}
        </li>
    );
};
