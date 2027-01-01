import React, { useMemo, useState } from 'react';
import { Crown, Lock, Sparkles, X } from 'lucide-react';
import type { Achievement, GameStats } from '../../engine/types';
import { calculateTitlePowerSummary, getAchievementStatValue, type TitleCategory, type TitleRarity } from '../../engine/titles';
import { formatNumber } from '../../utils';

export interface AchievementsModalProps {
    isOpen: boolean;
    onClose: () => void;
    achievements: Achievement[];
    stats: GameStats;
    embedded?: boolean;
}

type TitleFilter = 'all' | 'unlocked' | 'locked';
type CategoryFilter = 'all' | TitleCategory;

const CATEGORY_TABS: readonly { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: 'Todas' },
    { id: 'combat', label: 'Combate' },
    { id: 'boss', label: 'Chefes' },
    { id: 'wealth', label: 'Riqueza' },
    { id: 'craft', label: 'Ofícios' },
    { id: 'tower', label: 'Torre' },
    { id: 'meg', label: 'M.E.G.' },
    { id: 'industry', label: 'Indústria' },
    { id: 'galaxy', label: 'Galáxia' },
    { id: 'guild', label: 'Guilda' },
    { id: 'tavern', label: 'Taverna' },
    { id: 'ascension', label: 'Ascensão' }
];

const RARITY_STYLES: Record<TitleRarity, { label: string; className: string }> = {
    common: { label: 'Comum', className: 'bg-stone-800 text-stone-300 border-stone-600' },
    rare: { label: 'Raro', className: 'bg-sky-950 text-sky-300 border-sky-700' },
    epic: { label: 'Épico', className: 'bg-violet-950 text-violet-300 border-violet-700' },
    legendary: { label: 'Lendário', className: 'bg-amber-950 text-amber-300 border-amber-600' },
    mythic: { label: 'Mítico', className: 'bg-rose-950 text-rose-300 border-rose-600' }
};

const formatPctBonus = (mult: number): string => `+${Math.round((mult - 1) * 100)}%`;

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
    isOpen,
    onClose,
    achievements,
    stats,
    embedded = false
}) => {
    const [filter, setFilter] = useState<TitleFilter>('all');
    const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

    const safeAchievements = Array.isArray(achievements) ? achievements : [];
    const summary = useMemo(
        () => calculateTitlePowerSummary(safeAchievements),
        [safeAchievements]
    );

    if (!isOpen) return null;

    const filteredTitles = safeAchievements.filter(title => {
        if (filter === 'unlocked' && !title.isUnlocked) return false;
        if (filter === 'locked' && title.isUnlocked) return false;
        if (categoryFilter !== 'all' && title.category !== categoryFilter) return false;
        return true;
    });

    const getProgress = (ach: Achievement): number => {
        if (ach.isUnlocked) return 100;
        if (!ach.condition.value || ach.condition.value <= 0) return 100;
        return Math.min(100, Math.max(0, (getAchievementStatValue(ach, stats) / ach.condition.value) * 100));
    };

    const nextRankProgressPct = summary.rank.nextRank
        ? Math.min(100, Math.floor((summary.unlockedCount / summary.rank.nextRank.minTitles) * 100))
        : 100;

    const content = (
        <div
            data-testid={embedded ? 'titles-modal' : undefined}
            className={embedded ? 'w-full relative flex flex-col text-stone-100' : 'bg-stone-900 border-2 border-stone-700 w-full max-w-3xl p-5 rounded relative max-h-[85vh] flex flex-col text-stone-100'}
        >
            {!embedded && (
                <button
                    type="button"
                    aria-label="Fechar"
                    onClick={onClose}
                    className="absolute top-3 right-3 text-stone-400 hover:text-stone-100 p-1 rounded hover:bg-stone-800"
                >
                    <X size={18} aria-hidden />
                </button>
            )}

                <h2 className="text-stone-100 text-xl sm:text-2xl font-bold mb-4 flex items-center justify-center gap-2 border-b border-stone-700 pb-3">
                    <Crown size={24} className="text-amber-400" aria-hidden />
                    <span>SALÃO DOS TÍTULOS</span>
                </h2>

                {/* Painel de Poder dos Títulos */}
                <div
                    data-testid="titles-power-panel"
                    className="bg-stone-950 border border-amber-600/60 rounded p-3.5 mb-4 space-y-3"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <div className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">
                                Patente Atual
                            </div>
                            <div
                                data-testid="titles-current-rank"
                                className="text-base font-bold text-amber-300 flex items-center gap-1.5"
                            >
                                <Sparkles size={15} className="text-amber-400" aria-hidden />
                                <span>{summary.rank.name}</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">
                                Poder de Títulos
                            </div>
                            <div
                                data-testid="titles-power-rating"
                                className="text-base font-bold text-stone-100"
                            >
                                {formatNumber(summary.titlePowerRating)}
                            </div>
                        </div>
                    </div>

                    {/* Progresso para próxima patente */}
                    <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-stone-300">
                            <span>
                                {summary.unlockedCount} / {summary.totalCount} Títulos conquistados
                            </span>
                            <span className="text-stone-400">
                                {summary.rank.nextRank
                                    ? `Faltam ${summary.rank.titlesToNextRank} para ${summary.rank.nextRank.name}`
                                    : 'Patente Máxima'}
                            </span>
                        </div>
                        <div className="w-full bg-stone-800 h-2 rounded overflow-hidden border border-stone-700">
                            <div
                                className="h-full bg-amber-500 transition-all duration-300"
                                style={{ width: `${nextRankProgressPct}%` }}
                            />
                        </div>
                    </div>

                    {/* Grade de buffs acumulados */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-[11px]">
                        <div className="bg-stone-900 border border-stone-700 rounded py-1.5 px-2">
                            <div className="text-[10px] text-stone-400">Ataque</div>
                            <div className="font-bold text-amber-300">{formatPctBonus(summary.totalAttackMult)}</div>
                        </div>
                        <div className="bg-stone-900 border border-stone-700 rounded py-1.5 px-2">
                            <div className="text-[10px] text-stone-400">Ouro</div>
                            <div className="font-bold text-amber-200">{formatPctBonus(summary.totalGoldMult)}</div>
                        </div>
                        <div className="bg-stone-900 border border-stone-700 rounded py-1.5 px-2">
                            <div className="text-[10px] text-stone-400">HP</div>
                            <div className="font-bold text-emerald-300">{formatPctBonus(summary.totalHpMult)}</div>
                        </div>
                        <div className="bg-stone-900 border border-stone-700 rounded py-1.5 px-2">
                            <div className="text-[10px] text-stone-400">Crítico</div>
                            <div className="font-bold text-stone-100">+{Math.round(summary.totalCritChanceBonus * 100)}%</div>
                        </div>
                        <div className="bg-stone-900 border border-stone-700 rounded py-1.5 px-2 col-span-2 sm:col-span-1">
                            <div className="text-[10px] text-stone-400">Velocidade</div>
                            <div className="font-bold text-stone-100">+{Math.round(summary.totalSpeedBonus * 100)}%</div>
                        </div>
                    </div>
                </div>

                {/* Filtros */}
                <div className="flex items-center gap-2 mb-3">
                    {([
                        { id: 'all', label: `Todos (${safeAchievements.length})` },
                        { id: 'unlocked', label: `Conquistados (${summary.unlockedCount})` },
                        { id: 'locked', label: `Pendentes (${safeAchievements.length - summary.unlockedCount})` }
                    ] as const).map(tab => (
                        <button
                            key={tab.id}
                            type="button"
                            data-testid={`titles-filter-${tab.id}`}
                            onClick={() => setFilter(tab.id)}
                            className={`px-3 py-1 rounded text-xs font-bold border transition-colors ${
                                filter === tab.id
                                    ? 'bg-amber-600 text-stone-950 border-amber-500'
                                    : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Filtros de categoria */}
                <div className="flex items-center gap-1.5 mb-3 overflow-x-auto pb-1">
                    {CATEGORY_TABS.map(cat => (
                        <button
                            key={cat.id}
                            type="button"
                            data-testid={`titles-cat-${cat.id}`}
                            onClick={() => setCategoryFilter(cat.id)}
                            className={`px-2 py-0.5 rounded text-[11px] font-bold border whitespace-nowrap transition-colors ${
                                categoryFilter === cat.id
                                    ? 'bg-stone-700 text-amber-300 border-amber-500'
                                    : 'bg-stone-950 text-stone-400 border-stone-800 hover:border-stone-600'
                            }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>

                {/* Lista de Títulos */}
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scroll">
                    {filteredTitles.length === 0 ? (
                        <div className="text-center text-sm text-stone-400 py-8 bg-stone-950 border border-stone-800 rounded">
                            Nenhum título encontrado neste filtro.
                        </div>
                    ) : (
                        filteredTitles.map(ach => {
                            const progress = getProgress(ach);
                            const currentVal = getAchievementStatValue(ach, stats);
                            const rarityStyle = RARITY_STYLES[ach.rarity ?? 'common'];
                            return (
                                <div
                                    key={ach.id}
                                    data-testid={`title-card-${ach.id}`}
                                    className={`p-3 rounded border flex flex-col gap-2 transition-colors ${
                                        ach.isUnlocked
                                            ? 'bg-stone-800/90 border-amber-500'
                                            : 'bg-stone-950 border-stone-700 opacity-85'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div
                                            className={`p-2.5 rounded border ${
                                                ach.isUnlocked
                                                    ? 'bg-stone-900 border-amber-500 text-amber-400'
                                                    : 'bg-stone-900 border-stone-700 text-stone-500'
                                            }`}
                                        >
                                            {ach.isUnlocked ? <Crown size={20} aria-hidden /> : <Lock size={20} aria-hidden />}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span
                                                            className={`text-sm font-bold ${
                                                                ach.isUnlocked ? 'text-amber-200' : 'text-stone-300'
                                                            }`}
                                                        >
                                                            {ach.name}
                                                        </span>
                                                        <span
                                                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${rarityStyle.className}`}
                                                        >
                                                            {rarityStyle.label}
                                                        </span>
                                                    </div>
                                                    <div className="text-stone-400 text-xs">{ach.description}</div>
                                                </div>

                                                <div className="text-right flex-shrink-0">
                                                    <div className="text-[10px] text-stone-400">Buff do Título</div>
                                                    <div
                                                        className={`text-xs font-bold px-2 py-0.5 rounded border ${
                                                            ach.isUnlocked
                                                                ? 'text-emerald-300 bg-stone-900 border-emerald-700/60'
                                                                : 'text-stone-400 bg-stone-900 border-stone-700'
                                                        }`}
                                                    >
                                                        {ach.rewardText}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="w-full bg-stone-900 h-3 rounded overflow-hidden relative border border-stone-700">
                                        <div
                                            className={`h-full transition-all duration-300 ${
                                                ach.isUnlocked ? 'bg-amber-500' : 'bg-amber-700'
                                            }`}
                                            style={{ width: `${progress}%` }}
                                        />
                                        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-stone-100">
                                            {ach.isUnlocked
                                                ? 'TÍTULO ATIVO'
                                                : `${formatNumber(currentVal)} / ${formatNumber(ach.condition.value)}`}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
        </div>
    );

    if (embedded) return content;

    return (
        <div
            data-testid="titles-modal"
            data-place="book" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 tabular-nums"
        >
            {content}
        </div>
    );
};
