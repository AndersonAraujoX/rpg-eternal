import React from 'react';
import { X, Utensils, Fish, Sprout, FlaskConical, Factory, Lock } from 'lucide-react';

export type ProvisionsTabId = 'tavern' | 'fishing' | 'garden' | 'alchemy';

export interface ProvisionsSummary {
    fishCount: number;
    herbsCount: number;
    activeDishesCount: number;
    sedativeStock: number;
}

interface ProvisionsHubModalProps {
    isOpen: boolean;
    activeTab: ProvisionsTabId;
    onSelectTab: (tab: ProvisionsTabId) => void;
    onClose: () => void;
    summary: ProvisionsSummary;
    onOpenIndustry?: () => void;
    lockedTabs?: Partial<Record<ProvisionsTabId, string>>;
    /** Modo Dev: quando true, exibe abas e chips bloqueados com cadeado e requisito. */
    showLockedSystems?: boolean;
    renderTab: (tab: ProvisionsTabId) => React.ReactNode;
}

const HUB_TABS: ReadonlyArray<{ id: ProvisionsTabId; label: string; icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }> }> = [
    { id: 'tavern', label: 'Taverna', icon: Utensils },
    { id: 'fishing', label: 'Pesca', icon: Fish },
    { id: 'garden', label: 'Jardim', icon: Sprout },
    { id: 'alchemy', label: 'Alquimia', icon: FlaskConical }
];

export const ProvisionsHubModal: React.FC<ProvisionsHubModalProps> = ({
    isOpen,
    activeTab,
    onSelectTab,
    onClose,
    summary,
    onOpenIndustry,
    lockedTabs,
    showLockedSystems = false,
    renderTab
}) => {
    if (!isOpen) return null;

    const fishingLock = lockedTabs?.fishing;
    const gardenLock = lockedTabs?.garden;
    const alchemyLock = lockedTabs?.alchemy;

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-3 tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 rounded w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
                {/* Cabeçalho */}
                <div className="px-4 py-3 bg-stone-900 border-b border-stone-700 flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-stone-100 leading-tight">Taverna & Ofícios</h2>
                        <p className="text-[11px] text-stone-400">
                            Pesca e Jardim abastecem os banquetes da Taverna • Alquimia sustenta o Sítio-19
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

                {/* Barra de Sinergia Cruzada */}
                <div
                    data-testid="provisions-synergy-bar"
                    className="px-4 py-2 bg-stone-950 border-b border-stone-700 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                >
                    <div className="flex flex-wrap items-center gap-2">
                        {(!fishingLock || showLockedSystems) && (
                            <button
                                data-testid="synergy-chip-fishing"
                                disabled={Boolean(fishingLock)}
                                title={fishingLock}
                                onClick={() => { if (!fishingLock) onSelectTab('fishing'); }}
                                className={`px-2 py-1 rounded border transition-colors ${
                                    fishingLock
                                        ? 'border-stone-800 bg-stone-950 text-stone-500 cursor-not-allowed'
                                        : 'border-stone-700 bg-stone-900 hover:border-amber-600 text-stone-200'
                                }`}
                            >
                                Peixes: <strong className={fishingLock ? 'text-stone-500' : 'text-stone-100'}>{Math.floor(summary.fishCount)}</strong>
                            </button>
                        )}
                        {(!gardenLock || showLockedSystems) && (
                            <button
                                data-testid="synergy-chip-garden"
                                disabled={Boolean(gardenLock)}
                                title={gardenLock}
                                onClick={() => { if (!gardenLock) onSelectTab('garden'); }}
                                className={`px-2 py-1 rounded border transition-colors ${
                                    gardenLock
                                        ? 'border-stone-800 bg-stone-950 text-stone-500 cursor-not-allowed'
                                        : 'border-stone-700 bg-stone-900 hover:border-amber-600 text-stone-200'
                                }`}
                            >
                                Ervas: <strong className={gardenLock ? 'text-stone-500' : 'text-stone-100'}>{Math.floor(summary.herbsCount)}</strong>
                            </button>
                        )}
                        <button
                            data-testid="synergy-chip-tavern"
                            onClick={() => onSelectTab('tavern')}
                            className="px-2 py-1 rounded border border-stone-700 bg-stone-900 hover:border-amber-600 text-stone-200 transition-colors"
                        >
                            Banquetes: <strong className="text-emerald-400">{Math.floor(summary.activeDishesCount)}</strong>
                        </button>
                        {(!alchemyLock || showLockedSystems) && (
                            <button
                                data-testid="synergy-chip-alchemy"
                                disabled={Boolean(alchemyLock)}
                                title={alchemyLock}
                                onClick={() => { if (!alchemyLock) onSelectTab('alchemy'); }}
                                className={`px-2 py-1 rounded border transition-colors ${
                                    alchemyLock
                                        ? 'border-stone-800 bg-stone-950 text-stone-500 cursor-not-allowed'
                                        : 'border-stone-700 bg-stone-900 hover:border-amber-600 text-stone-200'
                                }`}
                            >
                                Sedativos SCP: <strong className={alchemyLock ? 'text-stone-500' : 'text-amber-400'}>{Math.floor(summary.sedativeStock)}</strong>
                            </button>
                        )}
                    </div>
                    {onOpenIndustry && (
                        <button
                            data-testid="provisions-open-site19"
                            onClick={onOpenIndustry}
                            className="px-2.5 py-1 rounded border border-stone-600 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold flex items-center gap-1.5 transition-colors"
                        >
                            <Factory size={12} aria-hidden />
                            <span>Sítio-19 / Indústria</span>
                        </button>
                    )}
                </div>

                {/* Abas */}
                <div className="px-4 py-2 bg-stone-900 border-b border-stone-700 flex flex-wrap gap-1.5">
                    {HUB_TABS.map(tab => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        const lockReason = lockedTabs?.[tab.id];
                        const locked = Boolean(lockReason);
                        if (locked && !showLockedSystems) return null;
                        return (
                            <button
                                key={tab.id}
                                data-testid={`hub-tab-${tab.id}`}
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
