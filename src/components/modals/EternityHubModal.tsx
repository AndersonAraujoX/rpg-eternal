import React from 'react';
import { X, Lock, RefreshCw, GitBranch, Ghost, Star, Sparkles, CheckCircle2, ArrowRight, ArrowUpCircle } from 'lucide-react';
import { formatNumber } from '../../utils';
import {
    ASCENSION_DIVINITY, ASCENSION_MIN_FLOOR, RESET_RULES, getAscensionVoidMatter, type ResetKind
} from '../../data/prestige.constants';
import { ASCENSION_MILESTONES, getNextAscensionMilestone } from '../../engine/ascensionMilestones';
import { MysteriousEntityPanel } from '../MysteriousEntityPanel';

export type EternityTabId = 'portal' | 'prestige' | 'ascend' | 'void' | 'stars' | 'starlight';

export interface EternitySummary {
    souls: number;
    divinity: number;
    voidMatter: number;
    voidAscensions: number;
    starlight: number;
}

export interface EternityTabMeta {
    id: EternityTabId;
    label: string;
    hint: string;
}

export interface EternityLayerMeta {
    layer: 1 | 2 | 3;
    title: string;
    subtitle: string;
    tabs: ReadonlyArray<EternityTabMeta>;
}

export const ETERNITY_LAYERS: ReadonlyArray<EternityLayerMeta> = [
    {
        layer: 1,
        title: '1. Renascer',
        subtitle: 'Ciclo curto, do Chefe 10 em diante ou ao travar: rende Almas para a Árvore Eterna.',
        tabs: [
            { id: 'portal', label: 'Portal', hint: 'Reinicia o ciclo atual com checklist e preservação.' },
            { id: 'prestige', label: 'Árvore Eterna', hint: 'Gasta Almas em bônus que duram até a próxima Ascensão.' },
        ],
    },
    {
        layer: 2,
        title: '2. Ascender',
        subtitle: 'Ciclo grande, do Andar 100 em diante: troca Almas e Árvore por Divindade, Matéria do Vazio e Doutrina.',
        tabs: [
            { id: 'ascend', label: 'Ascensão', hint: 'Reinicia a camada 1 inteira em troca de poder permanente.' },
            { id: 'void', label: 'Vazio', hint: 'Entra no Vazio, compra Dons e desafia o Núcleo.' },
            { id: 'stars', label: 'Mapa Estelar', hint: 'Investe Divindade em Constelações permanentes.' },
        ],
    },
    {
        layer: 3,
        title: '3. Luz Estelar',
        subtitle: 'Camada cósmica suprema que permanece em todos os ciclos e automatiza sistemas.',
        tabs: [
            { id: 'starlight', label: 'Luz Estelar', hint: 'Upgrades estelares, drones e automação de camadas.' },
        ],
    },
];

const TAB_ICONS: Record<EternityTabId, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>> = {
    portal: RefreshCw,
    prestige: GitBranch,
    ascend: ArrowUpCircle,
    void: Ghost,
    stars: Star,
    starlight: Sparkles,
};

const safeNum = (value: unknown): number =>
    typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;

const ResetChecklist: React.FC<{ kind: ResetKind; testId: string }> = ({ kind, testId }) => (
    <div
        data-testid={testId}
        className="bg-stone-950 border border-stone-700 rounded p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"
    >
        <div>
            <div className="font-bold text-emerald-400 mb-1.5">Você mantém</div>
            <ul className="text-stone-300 space-y-1">
                {RESET_RULES[kind].keeps.map(item => <li key={item}>• {item}</li>)}
            </ul>
        </div>
        <div>
            <div className="font-bold text-red-400 mb-1.5">Reinicia</div>
            <ul className="text-stone-300 space-y-1">
                {RESET_RULES[kind].resets.map(item => <li key={item}>• {item}</li>)}
            </ul>
        </div>
    </div>
);

const MilestoneList: React.FC<{ ascensions: number }> = ({ ascensions: safeAscensions }) => {
    const nextMilestone = getNextAscensionMilestone(safeAscensions);
    return (
        <div
            data-testid="eternity-milestones-list"
            className="bg-stone-950 border border-stone-700 rounded p-3.5 space-y-2"
        >
            <div className="flex items-center justify-between text-xs font-bold text-stone-200">
                <span>Marcos de Ascensão</span>
                <span className="text-amber-400">
                    {nextMilestone ? `Próximo: Ascensão ${nextMilestone.ascension}` : 'Todos ativos'}
                </span>
            </div>
            <ul className="space-y-1.5">
                {ASCENSION_MILESTONES.map((m) => {
                    const unlocked = safeAscensions >= m.ascension;
                    const isNext = nextMilestone?.ascension === m.ascension;
                    return (
                        <li
                            key={m.ascension}
                            className={`flex items-start gap-2 text-xs p-2 rounded border ${
                                unlocked
                                    ? 'border-emerald-800/70 bg-stone-900 text-stone-200'
                                    : isNext
                                        ? 'border-amber-600/60 bg-stone-900 text-stone-200'
                                        : 'border-stone-800 bg-stone-950 text-stone-500'
                            }`}
                        >
                            {unlocked ? (
                                <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" aria-hidden />
                            ) : (
                                <Lock size={14} className="text-stone-500 shrink-0 mt-0.5" aria-hidden />
                            )}
                            <div>
                                <span className="font-bold">Asc. {m.ascension} — {m.title}:</span>{' '}
                                <span className={unlocked ? 'text-stone-300' : 'text-stone-400'}>{m.description}</span>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

export interface EternityPortalOverviewProps {
    souls: number;
    voidAscensions: number;
    onTriggerRebirth?: () => void;
}

export const EternityPortalOverview: React.FC<EternityPortalOverviewProps> = ({
    souls,
    voidAscensions,
    onTriggerRebirth,
}) => {
    const safeSouls = safeNum(souls);
    const safeAscensions = Math.floor(safeNum(voidAscensions));
    return (
        <div
            data-testid="eternity-portal-overview"
            className="max-w-2xl mx-auto bg-stone-900 border border-stone-700 rounded p-5 space-y-4 tabular-nums"
        >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-700 pb-3">
                <div>
                    <h3 className="text-lg font-bold text-stone-100">Portal de Renascimento</h3>
                    <p className="text-xs text-stone-400">
                        Compare o que permanece e o que reinicia antes de atravessar o Portal.
                    </p>
                </div>
                <div className="text-right text-xs text-stone-300">
                    <div>Almas atuais: <strong className="text-amber-400">{formatNumber(safeSouls)}</strong></div>
                    <div>Ascensões: <strong className="text-stone-100">{safeAscensions}</strong></div>
                </div>
            </div>

            <ResetChecklist kind="rebirth" testId="eternity-portal-checklist" />

            <MilestoneList ascensions={safeAscensions} />

            {onTriggerRebirth && (
                <button
                    type="button"
                    data-testid="eternity-open-portal-btn"
                    onClick={onTriggerRebirth}
                    className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded font-bold text-sm transition-colors flex items-center justify-center gap-2"
                >
                    <RefreshCw size={15} aria-hidden />
                    <span>Abrir Portal de Renascimento</span>
                </button>
            )}
        </div>
    );
};

export interface EternityAscensionOverviewProps {
    towerFloor: number;
    voidAscensions: number;
    onTriggerAscension: () => void;
}

/** Único lugar do jogo para Ascender. */
export const EternityAscensionOverview: React.FC<EternityAscensionOverviewProps> = ({
    towerFloor,
    voidAscensions,
    onTriggerAscension,
}) => {
    const floor = Math.floor(safeNum(towerFloor));
    const ready = floor >= ASCENSION_MIN_FLOOR;
    const voidMatter = getAscensionVoidMatter(Math.max(floor, ASCENSION_MIN_FLOOR));

    return (
        <div
            data-testid="eternity-ascension-overview"
            className="max-w-2xl mx-auto bg-stone-900 border border-stone-700 rounded p-5 space-y-4 tabular-nums"
        >
            <div className="border-b border-stone-700 pb-3">
                <h3 className="text-lg font-bold text-stone-100">Ascensão</h3>
                <p className="text-xs text-stone-400">
                    O ciclo grande: entrega a camada 1 inteira e escolhe a Doutrina que muda a próxima era.
                </p>
            </div>

            <MysteriousEntityPanel ascensions={Math.floor(safeNum(voidAscensions))} context="ascension" />

            <div>
                <div className="flex justify-between text-xs text-stone-300 mb-1.5">
                    <span>Andar atual da Torre</span>
                    <span className={ready ? 'text-emerald-400 font-bold' : ''}>{floor} / {ASCENSION_MIN_FLOOR}</span>
                </div>
                <div className="h-1.5 bg-stone-950 rounded overflow-hidden">
                    <div className="h-full bg-amber-600" style={{ width: `${Math.min(100, (floor / ASCENSION_MIN_FLOOR) * 100)}%` }} />
                </div>
            </div>

            <p className="text-sm text-stone-200">
                Recompensa: <strong className="text-amber-400">+{ASCENSION_DIVINITY} Divindade, +{voidMatter} Matéria do Vazio e +1 Ascensão</strong>.
                <span className="block text-xs text-stone-400 mt-1">Cada 10 andares acima do 100 rendem mais 1 Matéria do Vazio.</span>
            </p>

            <ResetChecklist kind="ascension" testId="eternity-ascension-checklist" />
            <MilestoneList ascensions={Math.floor(safeNum(voidAscensions))} />

            <button
                type="button"
                data-testid="eternity-open-ascension-btn"
                disabled={!ready}
                onClick={onTriggerAscension}
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-400 disabled:cursor-not-allowed text-stone-950 rounded font-bold text-sm transition-colors"
            >
                {ready ? 'Escolher Doutrina e ascender' : `Alcance o Andar ${ASCENSION_MIN_FLOOR} da Torre`}
            </button>
        </div>
    );
};

export interface EternityHubModalProps {
    isOpen: boolean;
    activeTab: EternityTabId;
    onSelectTab: (tab: EternityTabId) => void;
    onClose: () => void;
    summary: EternitySummary;
    lockedTabs?: Partial<Record<EternityTabId, string>>;
    showLockedSystems?: boolean;
    onTriggerRebirth?: () => void;
    renderTab: (tab: EternityTabId) => React.ReactNode;
}

export const EternityHubModal: React.FC<EternityHubModalProps> = ({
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

    const souls = safeNum(summary?.souls);
    const divinity = safeNum(summary?.divinity);
    const voidMatter = safeNum(summary?.voidMatter);
    const voidAscensions = Math.floor(safeNum(summary?.voidAscensions));
    const starlight = safeNum(summary?.starlight);
    const nextMilestone = getNextAscensionMilestone(voidAscensions);

    const activeTabMeta = ETERNITY_LAYERS
        .flatMap((l) => l.tabs)
        .find((t) => t.id === activeTab);

    return (
        <div data-place="eternity" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-3 tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 rounded w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
                {/* Cabeçalho */}
                <div className="px-4 py-3 bg-stone-900 border-b border-stone-700 flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-stone-100 leading-tight">
                            Eternidade &amp; Prestígio
                        </h2>
                        <p className="text-[11px] text-stone-400">
                            1. Renascer → 2. Ascender → 3. Luz Estelar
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

                {/* Resumo de Recursos & Próximo Marco de Ascensão */}
                <div
                    data-testid="eternity-summary-bar"
                    className="px-4 py-2 bg-stone-950 border-b border-stone-700 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                >
                    <div className="flex flex-wrap items-center gap-3 text-stone-300">
                        <span>Almas: <strong className="text-amber-400">{formatNumber(souls)}</strong></span>
                        <span>Divindade: <strong className="text-sky-400">{formatNumber(divinity)}</strong></span>
                        <span>Vazio: <strong className="text-stone-100">{formatNumber(voidMatter)}</strong></span>
                        <span>Ascensões: <strong className="text-stone-100">{voidAscensions}</strong></span>
                        <span>Luz Estelar: <strong className="text-yellow-300">{starlight.toFixed(2)}</strong></span>
                    </div>
                    <div data-testid="eternity-next-milestone" className="text-stone-300">
                        {nextMilestone ? (
                            <span>
                                Próx. marco (Asc. {nextMilestone.ascension}): <strong className="text-amber-400">{nextMilestone.title}</strong>
                            </span>
                        ) : (
                            <span className="text-emerald-400 font-bold">Todos os marcos de Ascensão ativos.</span>
                        )}
                    </div>
                </div>

                {/* 3 Camadas Progressivas */}
                <div className="px-4 py-2.5 bg-stone-900 border-b border-stone-700 grid grid-cols-1 md:grid-cols-3 gap-2">
                    {ETERNITY_LAYERS.map((layer) => {
                        const isLayerActive = layer.tabs.some((t) => t.id === activeTab);
                        const visibleTabs = layer.tabs.filter((t) => !lockedTabs?.[t.id] || showLockedSystems);

                        return (
                            <div
                                key={layer.layer}
                                data-testid={`eternity-layer-${layer.layer}`}
                                className={`rounded border p-2.5 flex flex-col justify-between gap-2 ${
                                    isLayerActive
                                        ? 'bg-stone-800 border-amber-600/70'
                                        : 'bg-stone-950 border-stone-700'
                                }`}
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-1">
                                        <span className="text-xs font-bold text-stone-100">{layer.title}</span>
                                        {layer.layer < 3 && (
                                            <ArrowRight size={12} className="text-stone-500 hidden md:block" aria-hidden />
                                        )}
                                    </div>
                                    <p className="text-[10px] text-stone-400 leading-snug mt-0.5">
                                        {layer.subtitle}
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {visibleTabs.length === 0 ? (
                                        <span className="text-[10px] text-stone-500 flex items-center gap-1">
                                            <Lock size={11} aria-hidden /> Bloqueado nesta fase
                                        </span>
                                    ) : (
                                        visibleTabs.map((tab) => {
                                            const Icon = TAB_ICONS[tab.id];
                                            const lockReason = lockedTabs?.[tab.id];
                                            const locked = Boolean(lockReason);
                                            const active = activeTab === tab.id;
                                            return (
                                                <button
                                                    key={tab.id}
                                                    type="button"
                                                    data-testid={`eternity-tab-${tab.id}`}
                                                    disabled={locked}
                                                    title={lockReason ?? tab.hint}
                                                    onClick={() => {
                                                        if (!locked) onSelectTab(tab.id);
                                                    }}
                                                    className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 transition-colors ${
                                                        locked
                                                            ? 'bg-stone-950 text-stone-500 border border-stone-800 cursor-not-allowed'
                                                            : active
                                                                ? 'bg-amber-600 text-stone-950'
                                                                : 'bg-stone-800 text-stone-300 hover:bg-stone-700 border border-stone-700'
                                                    }`}
                                                >
                                                    {locked ? <Lock size={12} aria-hidden /> : <Icon size={12} aria-hidden />}
                                                    <span>{tab.label}</span>
                                                </button>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Dica da Aba Ativa */}
                {activeTabMeta && (
                    <div className="px-4 py-1.5 bg-stone-950 border-b border-stone-800 text-[11px] text-stone-400">
                        <strong className="text-stone-200">{activeTabMeta.label}:</strong> {activeTabMeta.hint}
                    </div>
                )}

                {/* Conteúdo da Aba Ativa */}
                <div className="flex-1 overflow-y-auto bg-stone-950 p-4">
                    {renderTab(activeTab)}
                </div>
            </div>
        </div>
    );
};
