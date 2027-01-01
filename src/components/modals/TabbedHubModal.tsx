import React from 'react';
import { X } from 'lucide-react';

export interface HubTabDef<T extends string> {
    id: T;
    label: string;
    icon?: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;
}

interface TabbedHubModalProps<T extends string> {
    isOpen: boolean;
    title: string;
    subtitle?: string;
    tabs: ReadonlyArray<HubTabDef<T>>;
    activeTab: T;
    onSelectTab: (tab: T) => void;
    onClose: () => void;
    testIdPrefix?: string;
    /** Material da tela (src/styles/places.css) */
    place?: 'book' | 'wilds';
    renderTab: (tab: T) => React.ReactNode;
}

export function TabbedHubModal<T extends string>({
    isOpen,
    title,
    subtitle,
    tabs,
    activeTab,
    onSelectTab,
    onClose,
    testIdPrefix = 'hub',
    place = 'book',
    renderTab
}: TabbedHubModalProps<T>) {
    if (!isOpen) return null;

    return (
        <div data-place={place} className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-3 tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 rounded w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
                {/* Cabeçalho */}
                <div className="px-4 py-3 bg-stone-900 border-b border-stone-700 flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-stone-100 leading-tight">{title}</h2>
                        {subtitle && <p className="text-[11px] text-stone-400">{subtitle}</p>}
                    </div>
                    <button
                        aria-label="Fechar"
                        onClick={onClose}
                        className="p-1.5 rounded bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-300 transition-colors"
                    >
                        <X size={18} aria-hidden />
                    </button>
                </div>

                {/* Abas */}
                <div className="px-4 py-2 bg-stone-950 border-b border-stone-700 flex flex-wrap gap-1.5">
                    {tabs.map(tab => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                data-testid={`${testIdPrefix}-tab-${tab.id}`}
                                onClick={() => onSelectTab(tab.id)}
                                className={`px-3.5 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                                    active
                                        ? 'bg-amber-600 text-stone-950'
                                        : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                                }`}
                            >
                                {Icon && <Icon size={14} aria-hidden />}
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Conteúdo */}
                <div className="flex-1 overflow-y-auto bg-stone-950 p-4">
                    {renderTab(activeTab)}
                </div>
            </div>
        </div>
    );
}
