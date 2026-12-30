import React from 'react';
import { UiIcon } from '../common/UiIcon';
import { X, Star, Zap, Lock, ArrowUpCircle } from 'lucide-react';
import { STARLIGHT_UPGRADES, getStarlightUpgradeCost } from '../../engine/starlight';
import { getStarlightDroneBonus } from '../../hooks/useLogistics';
import type { LayerAutomationConfig, LayerAutomationToggleKey } from '../../engine/layerAutomation';
import { getEraAutomationStatuses, type EraAutomationId } from '../../engine/eraAutomation';

export interface StarlightLayerAutomationProps {
    config: LayerAutomationConfig;
    onToggle: (key: LayerAutomationToggleKey) => void;
}

interface StarlightModalProps {
    isOpen: boolean;
    onClose: () => void;
    starlight: number;
    upgrades: Record<string, number>; // ID -> Level
    onBuy: (upgradeId: string) => void;
    industryInventory?: Record<string, number>;
    layerAutomation?: StarlightLayerAutomationProps;
    eraAutomations?: ReadonlyArray<EraAutomationId>;
    /** Renderiza o conteúdo embutido dentro do EternityHubModal */
    embedded?: boolean;
}

export const StarlightModal: React.FC<StarlightModalProps> = ({ isOpen, onClose, starlight, upgrades, onBuy, industryInventory, layerAutomation, eraAutomations, embedded = false }) => {
    if (!isOpen) return null;

    const eraAutomationStatuses = eraAutomations ? getEraAutomationStatuses(eraAutomations) : null;

    const content = (
        <div className={embedded ? 'bg-stone-900 border border-stone-700 rounded w-full flex flex-col relative overflow-hidden tabular-nums' : 'bg-stone-900 border border-stone-700 rounded w-full max-w-4xl h-[80vh] flex flex-col relative overflow-hidden'}>

            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-stone-700 bg-stone-900 z-10">
                <div>
                    <h2 className="text-3xl font-bold text-stone-100 flex items-center gap-3">
                        <Star className="text-stone-200 fill-stone-200" size={32} />
                        Repositório de Luz Estelar
                    </h2>
                    <p className="text-xs text-stone-400 mt-1">
                        Obtida em expedições da Galáxia, Missões da Ella e Recompensas Diárias. Permanece entre renascimentos e ascensões.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-stone-900 px-4 py-2 rounded border border-stone-700">
                        <Star size={18} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-xl tabular-nums text-stone-100 font-bold">{starlight.toFixed(2)}</span>
                    </div>
                    {!embedded && (
                        <button aria-label="Fechar" onClick={onClose} className="text-stone-400 hover:text-stone-100 transition-colors p-1 hover:bg-stone-800 rounded">
                            <X size={28} />
                        </button>
                    )}
                </div>
            </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 relative">
                    <div className="relative z-10 mb-6 p-3 rounded border border-stone-700 bg-stone-900 text-sm text-sky-200 flex justify-between">
                        <span>Drones da Logística (Indústria)</span>
                        <strong data-testid="starlight-drone-bonus">+{Math.round(getStarlightDroneBonus(upgrades) * 100)}% de velocidade</strong>
                    </div>

                    {layerAutomation && (
                        <section
                            data-testid="layer-automation-section"
                            className="relative z-10 mb-6 p-4 rounded border border-stone-700 bg-stone-800"
                        >
                            <h3 className="text-base font-bold text-stone-200 mb-3">
                                Automação de Camadas
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {(
                                    [
                                        { key: 'autoGarden', label: 'Auto-Jardim', testId: 'toggle-auto-garden' },
                                        { key: 'autoCook', label: 'Auto-Cozinha', testId: 'toggle-auto-cook' },
                                        { key: 'autoSellSurplus', label: 'Auto-Venda no Boom', testId: 'toggle-auto-sell-surplus' }
                                    ] as const
                                ).map(({ key, label, testId }) => {
                                    const active = layerAutomation.config[key];
                                    return (
                                        <button
                                            key={key}
                                            type="button"
                                            data-testid={testId}
                                            aria-pressed={active}
                                            onClick={() => layerAutomation.onToggle(key)}
                                            className={`flex items-center justify-between px-4 py-3 rounded border text-sm font-semibold transition-colors ${
                                                active
                                                    ? 'border-stone-700 bg-stone-900 text-emerald-200'
                                                    : 'border-stone-600 bg-stone-900 text-stone-300 hover:border-stone-500'
                                            }`}
                                        >
                                            <span>{label}</span>
                                            <span className={active ? 'text-emerald-400' : 'text-stone-400'}>
                                                {active ? 'ON' : 'OFF'}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {eraAutomationStatuses && (
                        <section
                            data-testid="era-automation-section"
                            className="relative z-10 mb-6 p-4 rounded border border-stone-700 bg-stone-800"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                <h3 className="text-base font-bold text-stone-200">
                                    Automação Progressiva por Era
                                </h3>
                                <span
                                    data-testid="era-automation-persistent-badge"
                                    className="text-xs font-semibold px-2.5 py-1 rounded border border-emerald-700/60 bg-emerald-950/50 text-emerald-300"
                                >
                                    Persistente no Rebirth
                                </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {eraAutomationStatuses.map(({ definition, unlocked }) => (
                                    <div
                                        key={definition.id}
                                        data-testid={`era-automation-item-${definition.id}`}
                                        className={`p-3 rounded border text-sm ${
                                            unlocked
                                                ? 'border-emerald-700/60 bg-stone-900 text-stone-100'
                                                : 'border-stone-700 bg-stone-900/60 text-stone-400'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-semibold">{definition.label}</span>
                                            <span
                                                className={`text-xs font-semibold ${
                                                    unlocked ? 'text-emerald-400' : 'text-stone-500'
                                                }`}
                                            >
                                                {unlocked ? 'Desbloqueada' : `Era: ${definition.eraLabel}`}
                                            </span>
                                        </div>
                                        <p className="text-xs text-stone-400 mt-1">{definition.description}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6 z-10">
                        {STARLIGHT_UPGRADES.map(upgrade => {
                            if (upgrade.id === 'bot_offline_capacity') {
                                const currentLvl = upgrades[upgrade.id] || 0;
                                const microchips = industryInventory?.['starlight_microchip'] || 0;
                                if (microchips <= 0 && currentLvl <= 0) {
                                    return null;
                                }
                            }

                            const currentLevel = upgrades[upgrade.id] || 0;
                            const isInfinite = Boolean(upgrade.infinite);
                            const isMaxed = !isInfinite && currentLevel >= upgrade.maxLevel;
                            const cost = getStarlightUpgradeCost(upgrade, currentLevel);
                            const canAfford = starlight >= cost;

                            return (
                                <div key={upgrade.id} className={`relative group p-6 rounded border ${isMaxed ? 'border-stone-700 bg-stone-900' : 'border-stone-700 bg-stone-800'} hover:border-stone-500 transition-colors duration-300 flex flex-col gap-4`}>

                                    {/* Upgrade Header */}
                                    <div className="flex justify-between items-start">
                                        <div className="flex gap-4">
                                            <div className="w-16 h-16 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-4xl">
                                                <UiIcon glyph={upgrade.icon} size={20} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-stone-100 group-hover:text-stone-200 transition-colors">
                                                    {upgrade.name}
                                                </h3>
                                                <p className="text-sm text-stone-400 mt-1 leading-relaxed">
                                                    {upgrade.description}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Stats & Progress */}
                                    <div className="p-3">
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="text-stone-400">Nível atual</span>
                                            <span className={isMaxed ? "text-yellow-400 font-bold" : "text-stone-100"}>
                                                {isInfinite ? (
                                                    <>Nível {currentLevel} <span className="text-amber-400 font-mono">∞</span></>
                                                ) : (
                                                    <>{currentLevel} <span className="text-stone-400">/ {upgrade.maxLevel}</span></>
                                                )}
                                            </span>
                                        </div>
                                        {/* Progress Bar */}
                                        <div className="h-2 bg-stone-700 rounded overflow-hidden">
                                            <div
                                                className="h-full bg-amber-600 transition-all duration-500"
                                                style={{ width: `${isInfinite ? 100 : (currentLevel / upgrade.maxLevel) * 100}%` }}
                                            />
                                        </div>
                                        <div className="mt-2 text-xs text-stone-200 flex items-center gap-1">
                                            <Zap size={12} />
                                            {upgrade.maxLevel > 1 ? `${Math.round(upgrade.effectValue * 100)}% por nível` : 'Efeito único'}
                                            <span className="text-stone-100 ml-auto">
                                                {upgrade.maxLevel > 1 ? `Total: ${Math.round(upgrade.effectValue * currentLevel * 100)}%` : currentLevel > 0 ? 'Ativo' : 'Inativo'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Action Button */}
                                    <button
                                        onClick={() => onBuy(upgrade.id)}
                                        disabled={isMaxed || !canAfford}
                                        className={`w-full py-4 rounded font-bold text-lg flex items-center justify-center gap-2 transition-colors ${isMaxed
                                                ? 'bg-transparent border border-stone-700 text-yellow-400 cursor-default'
                                                : canAfford
                                                    ? 'bg-stone-900 text-stone-100'
                                                    : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                            }`}
                                    >
                                        {isMaxed ? (
                                            <>NÍVEL MÁXIMO</>
                                        ) : (
                                            <>
                                                {canAfford ? <ArrowUpCircle size={20} /> : <Lock size={18} />}
                                                {canAfford ? 'UPGRADE' : 'LOCKED'}
                                                <span className="flex items-center gap-1 ml-2 bg-stone-950 px-2 py-0.5 rounded text-sm">
                                                    <Star size={14} className={canAfford ? "text-yellow-400" : "text-stone-400"} />
                                                    {cost.toLocaleString()}
                                                </span>
                                            </>
                                        )}
                                    </button>

                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
    );

    if (embedded) return content;

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 tabular-nums">
            {content}
        </div>
    );
};
