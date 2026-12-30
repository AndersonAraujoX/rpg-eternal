import React from 'react';
import { X, Lock, Clock, Grid, Award, Key } from 'lucide-react';
import { formatNumber } from '../../utils';

export type IncursionTabId = 'rifts' | 'dungeon' | 'mastery';

export interface IncursionsSummary {
    keys: number;
    dungeonTokens: number;
    highestRiftFloor: number;
    riftFragments: number;
    dungeonActive: boolean;
    riftActive: boolean;
}

export interface IncursionModeMeta {
    id: IncursionTabId;
    label: string;
    rewardBadge: string;
    description: string;
}

export const INCURSION_MODES: ReadonlyArray<IncursionModeMeta> = [
    {
        id: 'rifts',
        label: 'Fendas Temporais & Abismo',
        rewardBadge: 'Bênçãos · Fragmentos · Combustível Espacial',
        description: 'Corridas roguelike com relíquias temporárias, dilemas e expedições planetárias.',
    },
    {
        id: 'dungeon',
        label: 'Masmorra & Grade Tática',
        rewardBadge: 'Chaves · Baús · Tesouros · Fichas',
        description: 'Exploração ativa de mapas com névoa, armadilhas, altares e guardiões.',
    },
    {
        id: 'mastery',
        label: 'Maestria da Masmorra',
        rewardBadge: 'Visão · XP · Saque · Desarme',
        description: 'Evolua bônus permanentes de exploração usando Fichas da Masmorra.',
    },
];

const MODE_ICONS: Record<IncursionTabId, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>> = {
    rifts: Clock,
    dungeon: Grid,
    mastery: Award,
};

const safeNonNeg = (value: unknown): number =>
    typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;

export interface IncursionsDungeonLobbyProps {
    keys: number;
    onEnterDungeon?: () => void;
    onOpenTactical?: () => void;
}

export const IncursionsDungeonLobby: React.FC<IncursionsDungeonLobbyProps> = ({
    keys,
    onEnterDungeon,
    onOpenTactical,
}) => {
    const safeKeys = safeNonNeg(keys);

    return (
        <div
            data-testid="incursions-dungeon-lobby"
            className="max-w-xl mx-auto bg-stone-900 border border-stone-700 rounded p-6 text-center space-y-4 tabular-nums"
        >
            <div className="flex justify-center">
                <div className="p-4 rounded bg-stone-950 border border-stone-700">
                    <Key size={28} className="text-amber-400" aria-hidden />
                </div>
            </div>

            <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-stone-100">Masmorra &amp; Grade Tática</h3>
                <p className="text-xs text-stone-400">
                    Recompensas principais: <strong className="text-amber-400">Chaves, Baús, Tesouros e Fichas de Maestria</strong>.
                </p>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-stone-950 border border-stone-700 text-xs text-stone-200">
                <Key size={13} className="text-amber-400" aria-hidden />
                <span>Chaves disponíveis: <strong>{safeKeys}</strong></span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-1">
                {onEnterDungeon && (
                    <button
                        type="button"
                        data-testid="incursions-enter-dungeon-btn"
                        disabled={safeKeys <= 0}
                        onClick={onEnterDungeon}
                        className="px-5 py-2.5 rounded bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-500 disabled:cursor-not-allowed text-stone-950 font-bold text-sm transition-colors"
                    >
                        Entrar na Masmorra (1 Chave)
                    </button>
                )}
                {onOpenTactical && (
                    <button
                        type="button"
                        data-testid="incursions-open-tactical-btn"
                        onClick={onOpenTactical}
                        className="px-5 py-2.5 rounded bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 font-bold text-sm transition-colors"
                    >
                        Abrir Grade Tática
                    </button>
                )}
            </div>
        </div>
    );
};

export interface IncursionsHubModalProps {
    isOpen: boolean;
    activeTab: IncursionTabId;
    onSelectTab: (tab: IncursionTabId) => void;
    onClose: () => void;
    summary: IncursionsSummary;
    lockedTabs?: Partial<Record<IncursionTabId, string>>;
    showLockedSystems?: boolean;
    renderTab: (tab: IncursionTabId) => React.ReactNode;
}

export const IncursionsHubModal: React.FC<IncursionsHubModalProps> = ({
    isOpen,
    activeTab,
    onSelectTab,
    onClose,
    summary,
    lockedTabs,
    showLockedSystems = false,
    renderTab,
}) => {
    if (!isOpen) return null;

    const keys = safeNonNeg(summary?.keys);
    const dungeonTokens = safeNonNeg(summary?.dungeonTokens);
    const highestRiftFloor = safeNonNeg(summary?.highestRiftFloor);
    const riftFragments = safeNonNeg(summary?.riftFragments);

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-3 tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 rounded w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
                {/* Cabeçalho */}
                <div className="px-4 py-3 bg-stone-900 border-b border-stone-700 flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-stone-100 leading-tight">
                            Fendas &amp; Masmorras
                        </h2>
                        <p className="text-[11px] text-stone-400">
                            Portal único de incursões ativas — compare recompensas e escolha sua expedição
                        </p>
                    </div>
                    <button
                        type="button"
                        aria-label="Fechar"
                        onClick={onClose}
                        className="p-1.5 rounded bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-300 transition-colors"
                    >
                        <X size={18} aria-hidden />
                    </button>
                </div>

                {/* Barra de Resumo */}
                <div
                    data-testid="incursions-summary-bar"
                    className="px-4 py-2 bg-stone-950 border-b border-stone-700 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                >
                    <div className="flex flex-wrap items-center gap-3 text-stone-300">
                        <span>Chaves: <strong className="text-amber-400">{formatNumber(keys)}</strong></span>
                        <span>Fichas: <strong className="text-emerald-400">{formatNumber(dungeonTokens)}</strong></span>
                        <span>Recorde Fenda: <strong className="text-stone-100">{formatNumber(highestRiftFloor)}</strong></span>
                        <span>Frag. Fenda: <strong className="text-sky-400">{formatNumber(riftFragments)}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                        {summary?.dungeonActive && (
                            <span className="px-2 py-0.5 rounded bg-stone-900 border border-emerald-700 text-emerald-400 font-bold">
                                Masmorra Ativa
                            </span>
                        )}
                        {summary?.riftActive && (
                            <span className="px-2 py-0.5 rounded bg-stone-900 border border-amber-700 text-amber-400 font-bold">
                                Fenda Ativa
                            </span>
                        )}
                    </div>
                </div>

                {/* Cartões dos 3 Modos */}
                <div className="px-4 py-2.5 bg-stone-900 border-b border-stone-700 grid grid-cols-1 md:grid-cols-3 gap-2">
                    {INCURSION_MODES.map((mode) => {
                        const Icon = MODE_ICONS[mode.id];
                        const lockReason = lockedTabs?.[mode.id];
                        const locked = Boolean(lockReason);
                        if (locked && !showLockedSystems) return null;
                        const active = activeTab === mode.id;

                        return (
                            <button
                                key={mode.id}
                                type="button"
                                data-testid={`incursion-tab-${mode.id}`}
                                disabled={locked}
                                title={lockReason ?? mode.description}
                                onClick={() => {
                                    if (!locked) onSelectTab(mode.id);
                                }}
                                className={`text-left rounded border p-2.5 flex flex-col gap-1 transition-colors ${
                                    locked
                                        ? 'bg-stone-950 border-stone-800 text-stone-500 cursor-not-allowed'
                                        : active
                                            ? 'bg-stone-800 border-amber-600 text-stone-100'
                                            : 'bg-stone-950 border-stone-700 text-stone-300 hover:bg-stone-800'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold flex items-center gap-1.5">
                                        {locked ? <Lock size={13} aria-hidden /> : <Icon size={13} aria-hidden />}
                                        <span>{mode.label}</span>
                                    </span>
                                    {active && !locked && (
                                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-600 text-stone-950">
                                            Ativa
                                        </span>
                                    )}
                                </div>
                                <div className={`text-[10px] font-semibold ${locked ? 'text-stone-600' : 'text-amber-400'}`}>
                                    {mode.rewardBadge}
                                </div>
                                <p className={`text-[10px] leading-snug ${locked ? 'text-stone-600' : 'text-stone-400'}`}>
                                    {mode.description}
                                </p>
                            </button>
                        );
                    })}
                </div>

                {/* Conteúdo da Aba Ativa */}
                <div className="flex-1 overflow-y-auto bg-stone-950 p-4">
                    {renderTab(activeTab)}
                </div>
            </div>
        </div>
    );
};
