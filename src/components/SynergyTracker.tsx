import React, { useState } from 'react';
import { Shield, Zap, Flame, Droplets, Leaf, Sword, Cpu, Lock } from 'lucide-react';
import type { Synergy } from '../engine/synergies';
import type {
    AggregatedProtocolEffects,
    GlobalSynergy,
    GlobalSynergyId,
    ToggleProtocolResult,
} from '../engine/globalSynergies';

interface SynergyTrackerProps {
    activeSynergies: Synergy[];
    globalSynergies?: GlobalSynergy[];
    availableProtocols?: GlobalSynergy[];
    protocolSlotLimit?: number;
    protocolEffects?: AggregatedProtocolEffects;
    isProtocolSwapLocked?: boolean;
    onToggleProtocol?: (id: GlobalSynergyId) => ToggleProtocolResult | void;
    suggestions?: string[];
    className?: string;
    onClose: () => void;
}

export const SynergyTracker: React.FC<SynergyTrackerProps> = ({
    activeSynergies,
    globalSynergies = [],
    availableProtocols,
    protocolSlotLimit,
    protocolEffects,
    isProtocolSwapLocked = false,
    onToggleProtocol,
    suggestions = [],
    className = '',
    onClose,
}) => {
    const [swapError, setSwapError] = useState<string | null>(null);

    const reactions = activeSynergies.filter(s => ['burn', 'freeze', 'steam', 'overload'].includes(s.type));
    const classBonuses = activeSynergies.filter(s => !['burn', 'freeze', 'steam', 'overload'].includes(s.type));
    const activeIds = new Set(globalSynergies.map(s => s.id));
    const protocolList = availableProtocols ?? globalSynergies;
    const summaryBadges = protocolEffects?.summaryBadges ?? [];

    const getIcon = (type: string) => {
        switch (type) {
            case 'burn': return <Flame className="text-stone-300" size={16} aria-hidden />;
            case 'freeze': return <Droplets className="text-stone-200" size={16} aria-hidden />;
            case 'steam': return <Zap className="text-stone-300" size={16} aria-hidden />;
            case 'damage_mitigation': return <Shield className="text-yellow-400" size={16} aria-hidden />;
            case 'cd_reduction': return <Zap className="text-stone-200" size={16} aria-hidden />;
            case 'crit_dmg': return <Sword className="text-red-400" size={16} aria-hidden />;
            default: return <Leaf className="text-emerald-400" size={16} aria-hidden />;
        }
    };

    const handleToggle = (id: GlobalSynergyId) => {
        if (!onToggleProtocol) return;
        const result = onToggleProtocol(id);
        if (result && !result.changed && result.error) {
            setSwapError(result.error);
        } else {
            setSwapError(null);
        }
    };

    return (
        <div className={`absolute top-16 right-4 w-80 max-h-[75vh] overflow-y-auto bg-stone-900 border border-stone-700 rounded p-4 z-50 tabular-nums ${className}`}>
            <div className="flex justify-between items-center mb-3 border-b border-stone-700 pb-2">
                <h3 className="text-stone-200 font-bold text-xs flex items-center gap-1">
                    <Cpu size={12} aria-hidden /> INFORME TÁTICO
                </h3>
                <button onClick={onClose} className="text-stone-400 hover:text-stone-200 text-xs">[FECHAR]</button>
            </div>

            {activeSynergies.length === 0 && protocolList.length === 0 && suggestions.length === 0 && (
                <div className="text-stone-400 text-xs text-center py-4">Nenhuma sinergia ativa.</div>
            )}

            {summaryBadges.length > 0 && (
                <div data-testid="protocol-summary-badges" className="mb-3 flex flex-wrap gap-1.5">
                    {summaryBadges.map(badge => (
                        <span
                            key={badge}
                            className="px-2 py-0.5 rounded bg-stone-950 border border-emerald-700 text-emerald-400 text-[10px] font-bold"
                        >
                            {badge}
                        </span>
                    ))}
                </div>
            )}

            {reactions.length > 0 && (
                <div className="mb-4">
                    <h4 className="text-stone-400 text-xs font-bold mb-2">Reações Elementais</h4>
                    <div className="space-y-2">
                        {reactions.map(s => (
                            <div key={s.id} className="bg-stone-950 p-2 rounded flex items-center gap-2 border-l-2 border-amber-600">
                                {getIcon(s.type)}
                                <div>
                                    <div className="text-xs font-bold text-stone-100">{s.name}</div>
                                    <div className="text-[10px] text-stone-400">{s.description}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {protocolList.length > 0 && (
                <div className="mb-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                        <h4 className="text-stone-200 text-xs font-bold flex items-center gap-1">
                            Protocolos de Sinergia
                        </h4>
                        {protocolSlotLimit !== undefined && (
                            <span data-testid="protocol-slot-counter" className="text-[10px] text-amber-400 font-bold">
                                {globalSynergies.length}/{protocolSlotLimit} slots
                            </span>
                        )}
                    </div>

                    {isProtocolSwapLocked && (
                        <div className="mb-2 px-2 py-1 rounded bg-stone-950 border border-stone-700 text-[10px] text-amber-400 flex items-center gap-1.5">
                            <Lock size={11} aria-hidden />
                            <span>Troca bloqueada durante combate especial.</span>
                        </div>
                    )}

                    {swapError && (
                        <div role="alert" className="mb-2 px-2 py-1 rounded bg-red-950 border border-red-800 text-[10px] text-red-300">
                            {swapError}
                        </div>
                    )}

                    <div className="space-y-2">
                        {protocolList.map(s => {
                            const isEquipped = activeIds.has(s.id);
                            return (
                                <div
                                    key={s.id}
                                    data-testid={`protocol-card-${s.id}`}
                                    className={`bg-stone-950 border p-2 rounded flex flex-col gap-1.5 ${
                                        isEquipped ? 'border-amber-600' : 'border-stone-700'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-start gap-2 min-w-0">
                                            <span className="text-sm mt-0.5 shrink-0">{s.icon}</span>
                                            <div className="min-w-0">
                                                <div className="text-xs font-bold text-stone-100 leading-tight">{s.name}</div>
                                                <div className="text-[10px] text-stone-400">{s.description}</div>
                                            </div>
                                        </div>
                                        {onToggleProtocol && (
                                            <button
                                                type="button"
                                                data-testid={`protocol-toggle-${s.id}`}
                                                disabled={isProtocolSwapLocked}
                                                onClick={() => handleToggle(s.id)}
                                                className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 border transition-colors ${
                                                    isProtocolSwapLocked
                                                        ? 'bg-stone-900 border-stone-800 text-stone-500 cursor-not-allowed'
                                                        : isEquipped
                                                            ? 'bg-amber-600 border-amber-500 text-stone-950 hover:bg-amber-500'
                                                            : 'bg-stone-800 border-stone-600 text-stone-200 hover:bg-stone-700'
                                                }`}
                                            >
                                                {isEquipped ? 'Ativo' : 'Equipar'}
                                            </button>
                                        )}
                                    </div>
                                    <div className="text-[10px] text-stone-300 leading-tight">{s.effectText}</div>
                                    {Array.isArray(s.impactBadges) && s.impactBadges.length > 0 && (
                                        <div className="flex flex-wrap gap-1">
                                            {s.impactBadges.map(badge => (
                                                <span
                                                    key={badge}
                                                    className="px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-[9px] text-emerald-400 font-semibold"
                                                >
                                                    {badge}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {classBonuses.length > 0 && (
                <div className="mb-4">
                    <h4 className="text-stone-400 text-xs font-bold mb-2">Bônus de Formação</h4>
                    <div className="space-y-2">
                        {classBonuses.map(s => (
                            <div key={s.id} className="bg-stone-950 p-2 rounded flex items-center gap-2 border-l-2 border-stone-700">
                                {getIcon(s.type)}
                                <div>
                                    <div className="text-xs font-bold text-stone-100">{s.name}</div>
                                    <div className="text-[10px] text-stone-400">{s.description}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {suggestions.length > 0 && (
                <div>
                    <h4 className="text-emerald-400 text-xs font-bold mb-2 flex items-center gap-1">
                        <Zap size={12} aria-hidden /> Oportunidades
                    </h4>
                    <div className="space-y-2">
                        {suggestions.map((s, idx) => (
                            <div key={idx} className="bg-stone-900 border border-stone-700 p-2 rounded text-xs text-emerald-200">
                                {s}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {(activeSynergies.length > 0 || globalSynergies.length > 0) && suggestions.length === 0 && (
                <div className="mt-4 text-[10px] text-center text-stone-400 tabular-nums">
                    Todas as sinergias possíveis estão ativas.
                </div>
            )}
        </div>
    );
};
