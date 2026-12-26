import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import type { GlobalModifiers, PowerBreakdown } from '../engine/modifiersManager';
import { DOCTRINES, getDoctrineEffects, type DoctrineId } from '../data/prestige.constants';

export interface PowerBreakdownPanelProps {
    globalModifiers: GlobalModifiers;
    /** Repartição do DPS medida em combate */
    breakdown?: PowerBreakdown;
    doctrine?: DoctrineId | '';
    dishBuffsCount?: number;
    cursedRelicsCount?: number;
    defaultExpanded?: boolean;
}

const formatPct = (value: number): string => {
    const pct = Math.round(value * 100);
    return `${pct >= 0 ? '+' : ''}${pct}%`;
};

const formatShare = (share: number): string => share < 0.01 ? '<1%' : `${Math.round(share * 100)}%`;

const formatMult = (value: number): string => `${value.toFixed(2)}x`;

export const PowerBreakdownPanel: React.FC<PowerBreakdownPanelProps> = ({
    globalModifiers,
    breakdown,
    doctrine = '',
    dishBuffsCount = 0,
    cursedRelicsCount = 0,
    defaultExpanded = false
}) => {
    const [expanded, setExpanded] = useState(defaultExpanded);

    const fusion = globalModifiers.combat.fusion;
    const market = globalModifiers.market;
    const synergyCount = globalModifiers.activeSynergyIds.length;
    const activeDoctrine = doctrine ? DOCTRINES.find(d => d.id === doctrine) : undefined;
    const cursedSlotLimit = getDoctrineEffects(doctrine || null).cursedRelicSlots;

    const totalSources =
        (dishBuffsCount > 0 ? 1 : 0) +
        (cursedRelicsCount > 0 ? 1 : 0) +
        (fusion.petAuraDamage > 0 || fusion.petRegen > 0 || fusion.petLifesteal > 0 ? 1 : 0) +
        (synergyCount > 0 ? 1 : 0) +
        (activeDoctrine ? 1 : 0);

    return (
        <div className="bg-gray-900/90 border border-gray-700/80 rounded-lg overflow-hidden text-xs">
            <button
                type="button"
                onClick={() => setExpanded(prev => !prev)}
                aria-expanded={expanded}
                className="w-full px-3 py-2 flex items-center justify-between gap-2 hover:bg-gray-800/70 transition-colors"
            >
                <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="font-bold text-gray-100 truncate">Fontes de Poder</span>
                    <span className="text-[10px] font-mono bg-amber-900/40 border border-amber-700/50 text-amber-300 px-1.5 py-0.5 rounded shrink-0">
                        {totalSources} ativas
                    </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-[10px] font-mono text-gray-400">
                    <span>Vel. {formatPct(fusion.attackSpeedBonus)}</span>
                    <span>Crit {formatPct(fusion.critDamageBonus)}</span>
                    {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </div>
            </button>

            {expanded && (
                <div className="px-3 pb-3 pt-1 border-t border-gray-800 space-y-2 max-h-[45vh] overflow-y-auto">
                    {/* Repartição do DPS */}
                    {breakdown && (
                        <div className="bg-gray-950/50 border border-amber-800/60 rounded p-2">
                            <div className="font-bold text-amber-300 mb-1">Seu DPS atual vem de</div>
                            {breakdown.shares.length === 0 && <div className="text-[11px] text-gray-500 italic">Coloque heróis em combate para medir.</div>}
                            {breakdown.shares.map(s => (
                                <div key={s.id} className="mb-1">
                                    <div className="flex justify-between text-[11px] text-gray-200">
                                        <span>{s.icon} {s.label}</span>
                                        <span className="font-mono">{formatShare(s.share)}</span>
                                    </div>
                                    <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-amber-500" style={{ width: `${s.share * 100}%` }} />
                                    </div>
                                </div>
                            ))}
                            {breakdown.penalties.map(p => (
                                <div key={p.id} className="text-[11px] text-red-400">{p.icon} {p.label}: −{Math.round((1 - p.mult) * 100)}% de dano</div>
                            ))}
                        </div>
                    )}

                    {/* Cozinha */}
                    <div className="bg-gray-950/50 border border-gray-800 rounded p-2">
                        <div className="flex items-center justify-between font-bold text-orange-300 mb-1">
                            <span>🍲 Cozinha</span>
                            <span className="font-mono text-[10px]">{dishBuffsCount} prato{dishBuffsCount === 1 ? '' : 's'}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1 text-[11px] text-gray-300 font-mono">
                            <span>Vel. Ataque: {formatPct(fusion.attackSpeedBonus)}</span>
                            <span>Dano Crítico: {formatPct(fusion.critDamageBonus)}</span>
                            <span>Ouro Chefe: {formatPct(fusion.bossGoldBonus)}</span>
                            <span>Imune Gelo: {fusion.freezeImmune ? 'Sim' : 'Não'}</span>
                        </div>
                    </div>

                    {/* Relíquias Amaldiçoadas */}
                    <div className="bg-gray-950/50 border border-gray-800 rounded p-2">
                        <div className="flex items-center justify-between font-bold text-red-300 mb-1">
                            <span>🩸 Relíquias Amaldiçoadas</span>
                            <span className="font-mono text-[10px]">{cursedRelicsCount}/{cursedSlotLimit} slots</span>
                        </div>
                        {fusion.cursedRelics.length === 0 ? (
                            <div className="text-[11px] text-gray-500 italic">Nenhuma relíquia amaldiçoada equipada.</div>
                        ) : (
                            <div className="flex flex-wrap gap-1">
                                {fusion.cursedRelics.map(relic => (
                                    <span
                                        key={relic.id}
                                        className="text-[10px] bg-red-950/40 border border-red-800/60 text-red-200 px-1.5 py-0.5 rounded"
                                    >
                                        {relic.icon} {relic.name}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Pets & Genoma */}
                    <div className="bg-gray-950/50 border border-gray-800 rounded p-2">
                        <div className="font-bold text-purple-300 mb-1">🐾 Pets & Genoma</div>
                        <div className="grid grid-cols-2 gap-1 text-[11px] text-gray-300 font-mono">
                            <span>Aura Dano: {formatPct(fusion.petAuraDamage)}</span>
                            <span>Reação Elem.: {formatMult(fusion.reactionMult)}</span>
                            <span>Regen Pet: {formatPct(fusion.petRegen)}</span>
                            <span>Lifesteal: {formatPct(fusion.petLifesteal)}</span>
                        </div>
                    </div>

                    {/* Sinergias */}
                    <div className="bg-gray-950/50 border border-gray-800 rounded p-2">
                        <div className="flex items-center justify-between font-bold text-cyan-300 mb-1">
                            <span>⚡ Sinergias</span>
                            <span className="font-mono text-[10px]">{synergyCount}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1 text-[11px] text-gray-300 font-mono">
                            <span>Crit Água: {formatPct(globalModifiers.combat.waterHeroCritDamageBonus)}</span>
                            <span>Forja: {formatPct(globalModifiers.crafting.forgeSuccessRateBonus)}</span>
                        </div>
                    </div>

                    {/* Mercado */}
                    <div className="bg-gray-950/50 border border-gray-800 rounded p-2">
                        <div className="font-bold text-emerald-300 mb-1">📈 Mercado</div>
                        <div className="grid grid-cols-2 gap-1 text-[11px] text-gray-300 font-mono">
                            <span>Venda Exced.: {formatMult(market.surplusSellMultiplier)}</span>
                            <span>Custo Vila: {formatMult(market.buildingCostMultiplier)}</span>
                        </div>
                    </div>

                    {/* Doutrina */}
                    {activeDoctrine && (
                        <div className="bg-indigo-950/30 border border-indigo-700/50 rounded p-2">
                            <div className="font-bold text-indigo-200">
                                {activeDoctrine.icon} {activeDoctrine.name}
                            </div>
                            <div className="text-[10px] text-gray-300 mt-0.5">{activeDoctrine.boon}</div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
