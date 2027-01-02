import React, { useEffect, useRef, useState } from 'react';
import { X, Hammer, Gem, Sparkles, Activity, Shield, Award, Lock, ChevronDown, ChevronUp, Crosshair } from 'lucide-react';
import type { PowerDestination, PowerRecommendation } from '../../engine/powerAdvisor';
import { POWER_TAB_IDS, type PowerHubSummary, type PowerTabId } from '../../engine/powerHub';
import { PowerAdvisorList } from '../PowerAdvisorList';
import { formatNumber } from '../../utils';

export type { PowerTabId, PowerHubSummary };

interface PowerHubModalProps {
    isOpen: boolean;
    activeTab: PowerTabId;
    onSelectTab: (tab: PowerTabId) => void;
    onClose: () => void;
    summary: PowerHubSummary;
    lockedTabs?: Partial<Record<PowerTabId, string>>;
    /** Modo Dev: quando true, exibe abas e chips bloqueados com cadeado e requisito. */
    showLockedSystems?: boolean;
    /** Diagnóstico de Poder; ausente = sem a faixa "Onde investir agora" */
    recommendations?: ReadonlyArray<PowerRecommendation>;
    /** Abre o destino de uma recomendação que fica fora deste hub */
    onOpenDestination?: (destination: PowerDestination) => void;
    renderTab: (tab: PowerTabId) => React.ReactNode;
}

interface HubTab {
    id: PowerTabId;
    label: string;
    icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;
}

const TAB_GROUPS: ReadonlyArray<{ id: string; label: string; tabs: ReadonlyArray<HubTab> }> = [
    {
        id: 'base', label: 'Base', tabs: [
            { id: 'forge', label: 'Forja', icon: Hammer },
            { id: 'class_mastery', label: 'Maestria', icon: Award },
        ]
    },
    {
        id: 'elemental', label: 'Elemental & Vazio', tabs: [
            { id: 'runes', label: 'Runas', icon: Gem },
            { id: 'elemental_resonance', label: 'Ressonância', icon: Sparkles },
            { id: 'void_infusion', label: 'Infusão', icon: Activity },
        ]
    },
    {
        id: 'build', label: 'Build', tabs: [
            { id: 'relic_chamber', label: 'Relíquias', icon: Shield },
        ]
    },
];

const isPowerTab = (destination: PowerDestination): destination is PowerTabId =>
    (POWER_TAB_IDS as ReadonlyArray<string>).includes(destination);

const ADVISOR_COLLAPSED_KEY = 'rpg_eternal_power_advisor_collapsed';

const readCollapsed = (): boolean => {
    try { return localStorage.getItem(ADVISOR_COLLAPSED_KEY) === '1'; } catch { return false; }
};

const saveCollapsed = (collapsed: boolean): void => {
    try { localStorage.setItem(ADVISOR_COLLAPSED_KEY, collapsed ? '1' : '0'); } catch { /* sem armazenamento: vale só nesta visita */ }
};

export const PowerHubModal: React.FC<PowerHubModalProps> = ({
    isOpen,
    activeTab,
    onSelectTab,
    onClose,
    summary,
    lockedTabs,
    showLockedSystems = false,
    recommendations,
    onOpenDestination,
    renderTab,
}) => {
    const [advisorCollapsed, setAdvisorCollapsed] = useState(readCollapsed);
    const tabsRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' || e.key === 'Esc') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const toggleAdvisor = () => {
        saveCollapsed(!advisorCollapsed);
        setAdvisorCollapsed(!advisorCollapsed);
    };
    const openDestination = (destination: PowerDestination) => {
        if (!isPowerTab(destination)) {
            onOpenDestination?.(destination);
            return;
        }
        onSelectTab(destination);
        // No celular a aba fica abaixo da faixa: sem rolar, o toque pareceria não fazer nada
        tabsRef.current?.scrollIntoView?.({ block: 'start' });
    };

    const summaryChips: ReadonlyArray<{
        tabId: PowerTabId;
        label: string;
        value: string;
        valueClass: string;
    }> = [
        { tabId: 'forge', label: 'Minérios', value: formatNumber(summary.oresCount), valueClass: 'text-amber-400' },
        { tabId: 'runes', label: 'Runas', value: formatNumber(summary.runesCount), valueClass: 'text-stone-100' },
        { tabId: 'elemental_resonance', label: 'Essências', value: formatNumber(summary.essencesCount), valueClass: 'text-emerald-400' },
        { tabId: 'void_infusion', label: 'Matéria do Vazio', value: formatNumber(summary.voidMatter), valueClass: 'text-stone-100' },
        {
            tabId: 'relic_chamber',
            label: 'Relíquias',
            value: `${summary.equippedRelicsCount}/${summary.maxRelicsSlots}`,
            valueClass: 'text-amber-400',
        },
    ];

    return (
        <div data-place="armory" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-3 tabular-nums">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="power-hub-title"
                className="bg-stone-900 border-2 border-stone-700 rounded w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
            >
                {/* Cabeçalho */}
                <div className="px-4 py-3 bg-stone-900 border-b border-stone-700 flex items-center justify-between gap-3">
                    <div>
                        <h2 id="power-hub-title" className="text-lg font-bold text-stone-100 leading-tight">
                            Forja & Poder
                        </h2>
                        <p className="text-[11px] text-stone-400">
                            Forja, Runas, Ressonância, Infusão do Vazio, Relíquias e Maestria reunidos em um único hub
                        </p>
                    </div>
                    <button
                        aria-label="Fechar"
                        onClick={onClose}
                        className="p-1.5 rounded bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-300 transition-colors"
                    >
                        <X size={18} aria-hidden />
                    </button>
                </div>

                {/* No celular o corpo todo rola; em telas maiores, só o conteúdo da aba */}
                <div className="flex-1 min-h-0 flex flex-col overflow-y-auto md:overflow-hidden">
                    {/* Diagnóstico de Poder */}
                    {recommendations && (
                        <section aria-label="Onde investir agora" data-testid="power-advisor" className="shrink-0 px-4 py-1.5 bg-stone-950 border-b border-stone-700 border-l-2 border-l-amber-600">
                            <button
                                type="button"
                                aria-expanded={!advisorCollapsed}
                                onClick={toggleAdvisor}
                                className="w-full py-1 flex items-center gap-2 text-left text-xs font-bold text-stone-100 hover:text-amber-400 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                            >
                                <Crosshair size={14} aria-hidden />
                                <span className="shrink-0">Onde investir agora</span>
                                {advisorCollapsed && recommendations[0] && (
                                    <span className="min-w-0 truncate font-normal text-stone-400">{recommendations[0].title}</span>
                                )}
                                <span className="ml-auto shrink-0">
                                    {advisorCollapsed ? <ChevronDown size={14} aria-hidden /> : <ChevronUp size={14} aria-hidden />}
                                </span>
                            </button>
                            {!advisorCollapsed && <PowerAdvisorList recommendations={recommendations} onOpen={openDestination} current={activeTab} />}
                        </section>
                    )}

                    {/* Barra de Resumo Cruzado */}
                    <div
                        data-testid="power-summary-bar"
                        className="shrink-0 px-4 py-2 bg-stone-950 border-b border-stone-700 flex flex-wrap items-center gap-2 text-[11px]"
                    >
                        {summaryChips.map(chip => {
                            const lockReason = lockedTabs?.[chip.tabId];
                            const locked = Boolean(lockReason);
                            if (locked && !showLockedSystems) return null;
                            return (
                                <button
                                    key={chip.tabId}
                                    type="button"
                                    data-testid={`power-chip-${chip.tabId}`}
                                    disabled={locked}
                                    title={lockReason}
                                    onClick={() => { if (!locked) onSelectTab(chip.tabId); }}
                                    className={`px-2 py-1 rounded border transition-colors ${
                                        locked
                                            ? 'border-stone-800 bg-stone-950 text-stone-500 cursor-not-allowed'
                                            : 'border-stone-700 bg-stone-900 hover:border-amber-600 text-stone-200'
                                    }`}
                                >
                                    {chip.label}:{' '}
                                    <strong className={locked ? 'text-stone-500' : chip.valueClass}>
                                        {chip.value}
                                    </strong>
                                </button>
                            );
                        })}
                    </div>

                    {/* Abas */}
                    <div
                        ref={tabsRef}
                        role="tablist"
                        aria-label="Seções de Forja & Poder"
                        className="shrink-0 px-4 py-2 bg-stone-900 border-b border-stone-700 flex flex-col md:flex-row md:flex-wrap gap-x-4 gap-y-1.5"
                    >
                        {TAB_GROUPS.map(group => {
                            if (!showLockedSystems && group.tabs.every(tab => lockedTabs?.[tab.id])) return null;
                            return (
                                <div key={group.id} role="presentation" data-testid={`power-group-${group.id}`} className="flex items-center gap-2 md:flex-col md:items-start md:gap-1 md:border-l md:border-stone-700 md:pl-2.5">
                                    <span className="w-16 shrink-0 leading-tight md:w-auto text-[10px] font-semibold text-stone-400">{group.label}</span>
                                    <div role="presentation" className="flex flex-wrap gap-1.5">
                                        {group.tabs.map(tab => {
                                            const Icon = tab.icon;
                                            const active = activeTab === tab.id;
                                            const lockReason = lockedTabs?.[tab.id];
                                            const locked = Boolean(lockReason);
                                            if (locked && !showLockedSystems) return null;
                                            return (
                                                <button
                                                    key={tab.id}
                                                    type="button"
                                                    role="tab"
                                                    aria-selected={active}
                                                    data-testid={`power-tab-${tab.id}`}
                                                    disabled={locked}
                                                    title={lockReason}
                                                    onClick={() => { if (!locked) onSelectTab(tab.id); }}
                                                    className={`px-2 md:px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                                                        locked
                                                            ? 'bg-stone-950 text-stone-500 border border-stone-800 cursor-not-allowed'
                                                            : active
                                                                ? 'bg-amber-600 text-stone-950'
                                                                : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                                                    }`}
                                                >
                                                    {locked ? <Lock size={13} aria-hidden /> : <span className="hidden md:inline"><Icon size={14} aria-hidden /></span>}
                                                    <span>{tab.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Conteúdo da Aba Ativa */}
                    <div className="shrink-0 md:shrink md:flex-1 md:min-h-0 md:overflow-y-auto bg-stone-950 p-4">
                        {renderTab(activeTab)}
                    </div>
                </div>
            </div>
        </div>
    );
};
