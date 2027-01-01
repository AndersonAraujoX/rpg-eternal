import React, { useEffect } from 'react';
import { X, Ghost, ShoppingBag, Coins, TrendingUp, TrendingDown, Minus, Lock } from 'lucide-react';
import type { EconomyHubSummary, EconomyTabId } from '../../engine/economyHub';
import { formatNumber } from '../../utils';

export type { EconomyTabId, EconomyHubSummary };

interface EconomyHubModalProps {
    isOpen: boolean;
    activeTab: EconomyTabId;
    onSelectTab: (tab: EconomyTabId) => void;
    onClose: () => void;
    summary: EconomyHubSummary;
    lockedTabs?: Partial<Record<EconomyTabId, string>>;
    /** Modo Dev: quando true, exibe a aba e chips de mercado bloqueados com cadeado e requisito. */
    showLockedSystems?: boolean;
    renderTab: (tab: EconomyTabId) => React.ReactNode;
}

const HUB_TABS: ReadonlyArray<{
    id: EconomyTabId;
    label: string;
    icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;
}> = [
    { id: 'shop', label: 'Loja de Almas', icon: Ghost },
    { id: 'market', label: 'Mercado & Bolsa', icon: ShoppingBag },
];

export const EconomyHubModal: React.FC<EconomyHubModalProps> = ({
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

    const marketLock = lockedTabs?.market;
    const isMarketLocked = Boolean(marketLock);
    const showMarketControls = !isMarketLocked || showLockedSystems;

    const TrendIcon =
        summary.marketTrendTone === 'positive'
            ? TrendingUp
            : summary.marketTrendTone === 'warning'
                ? TrendingDown
                : Minus;

    const opportunityColor =
        isMarketLocked
            ? 'text-stone-500'
            : summary.marketTrendTone === 'positive'
                ? 'text-emerald-400'
                : summary.marketTrendTone === 'warning'
                    ? 'text-amber-400'
                    : 'text-stone-200';

    return (
        <div data-place="town" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-3 tabular-nums">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="economy-hub-title"
                className="bg-stone-900 border-2 border-stone-700 rounded w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
            >
                {/* Cabeçalho */}
                <div className="px-4 py-3 bg-stone-900 border-b border-stone-700 flex items-center justify-between gap-3">
                    <div>
                        <h2 id="economy-hub-title" className="text-lg font-bold text-stone-100 leading-tight">
                            Economia & Comércio
                        </h2>
                        <p className="text-[11px] text-stone-400">
                            Loja de Almas, Mercado Negro, Bolsa de Ações e Contratos em uma única janela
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

                {/* Barra Superior de Indicadores */}
                <div
                    data-testid="economy-summary-bar"
                    className="px-4 py-2 bg-stone-950 border-b border-stone-700 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                >
                    <div className="flex flex-wrap items-center gap-2">
                        <span
                            data-testid="economy-chip-gold"
                            className="px-2 py-1 rounded border border-stone-700 bg-stone-900 text-stone-200 flex items-center gap-1.5"
                        >
                            <Coins size={12} className="text-amber-400" aria-hidden />
                            Ouro: <strong className="text-amber-400">{formatNumber(summary.gold)}</strong>
                        </span>
                        <button
                            type="button"
                            data-testid="economy-chip-souls"
                            onClick={() => onSelectTab('shop')}
                            className="px-2 py-1 rounded border border-stone-700 bg-stone-900 hover:border-amber-600 text-stone-200 transition-colors"
                        >
                            Almas: <strong className="text-stone-100">{formatNumber(summary.souls)}</strong>
                        </button>
                        {showMarketControls && (
                            <button
                                type="button"
                                data-testid="economy-chip-offers"
                                disabled={isMarketLocked}
                                title={marketLock}
                                onClick={() => { if (!isMarketLocked) onSelectTab('market'); }}
                                className={`px-2 py-1 rounded border transition-colors ${
                                    isMarketLocked
                                        ? 'border-stone-800 bg-stone-950 text-stone-500 cursor-not-allowed'
                                        : 'border-stone-700 bg-stone-900 hover:border-amber-600 text-stone-200'
                                }`}
                            >
                                Ofertas: <strong className={isMarketLocked ? 'text-stone-500' : 'text-emerald-400'}>{summary.affordableOffersCount}</strong>
                            </button>
                        )}
                    </div>

                    {showMarketControls && (
                        <button
                            type="button"
                            data-testid="economy-chip-opportunity"
                            disabled={isMarketLocked}
                            title={marketLock}
                            onClick={() => { if (!isMarketLocked) onSelectTab('market'); }}
                            className={`px-2.5 py-1 rounded border flex items-center gap-1.5 transition-colors ${
                                isMarketLocked
                                    ? 'border-stone-800 bg-stone-950 text-stone-500 cursor-not-allowed'
                                    : 'border-stone-700 bg-stone-900 hover:border-amber-600'
                            } ${opportunityColor}`}
                        >
                            {isMarketLocked ? <Lock size={12} aria-hidden /> : <TrendIcon size={12} aria-hidden />}
                            <span className="font-semibold">{summary.marketTrendLabel}</span>
                            <span className="text-stone-500">•</span>
                            <span>{summary.opportunityText}</span>
                        </button>
                    )}
                </div>

                {/* Abas */}
                <div
                    role="tablist"
                    aria-label="Seções de Economia & Comércio"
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
                                data-testid={`economy-tab-${tab.id}`}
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
