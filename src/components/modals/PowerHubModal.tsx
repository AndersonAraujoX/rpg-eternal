import React, { useEffect } from 'react';
import { X, Hammer, Gem, Sparkles, Activity, Shield, Award, Lock } from 'lucide-react';
import type { PowerHubSummary, PowerTabId } from '../../engine/powerHub';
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
    renderTab: (tab: PowerTabId) => React.ReactNode;
}

const HUB_TABS: ReadonlyArray<{
    id: PowerTabId;
    label: string;
    icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;
}> = [
    { id: 'forge', label: 'Forja', icon: Hammer },
    { id: 'runes', label: 'Runas', icon: Gem },
    { id: 'elemental_resonance', label: 'Ressonância', icon: Sparkles },
    { id: 'void_infusion', label: 'Infusão do Vazio', icon: Activity },
    { id: 'relic_chamber', label: 'Relíquias', icon: Shield },
    { id: 'class_mastery', label: 'Maestria', icon: Award },
];

export const PowerHubModal: React.FC<PowerHubModalProps> = ({
    isOpen,
    activeTab,
    onSelectTab,
    onClose,
    summary,
    lockedTabs,
    showLockedSystems = false,
    renderTab,
}) => {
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

                {/* Barra de Resumo Cruzado */}
                <div
                    data-testid="power-summary-bar"
                    className="px-4 py-2 bg-stone-950 border-b border-stone-700 flex flex-wrap items-center gap-2 text-[11px]"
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
                    role="tablist"
                    aria-label="Seções de Forja & Poder"
                    className="px-4 py-2 bg-stone-900 border-b border-stone-700 flex flex-wrap gap-1.5"
                >
                    {HUB_TABS.map(tab => {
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
                                className={`px-3.5 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                                    locked
                                        ? 'bg-stone-950 text-stone-500 border border-stone-800 cursor-not-allowed'
                                        : active
                                            ? 'bg-amber-600 text-stone-950'
                                            : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                                }`}
                            >
                                {locked ? <Lock size={13} aria-hidden /> : <Icon size={14} aria-hidden />}
                                <span>{tab.label}</span>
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
