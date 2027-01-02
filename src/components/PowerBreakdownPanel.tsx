import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import type { PowerDestination, PowerRecommendation } from '../engine/powerAdvisor';
import { PowerAdvisorList } from './PowerAdvisorList';
import type { GlobalModifiers, PowerBreakdown } from '../engine/modifiersManager';
import { getStarterBlessing, type StarterBlessingId } from '../engine/starterBlessing';
import { DOCTRINES, getDoctrineEffects, type DoctrineId } from '../data/prestige.constants';

export interface PowerBreakdownPanelProps {
    globalModifiers: GlobalModifiers;
    /** Repartição do DPS medida em combate */
    breakdown?: PowerBreakdown;
    doctrine?: DoctrineId | '';
    dishBuffsCount?: number;
    cursedRelicsCount?: number;
    starterBlessing?: StarterBlessingId | null;
    defaultExpanded?: boolean;
    /** Diagnóstico de Poder; aparece só quando há o que sugerir */
    recommendations?: ReadonlyArray<PowerRecommendation>;
    onOpenDestination?: (destination: PowerDestination) => void;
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
    starterBlessing = null,
    defaultExpanded = false,
    recommendations = [],
    onOpenDestination
}) => {
    const [expanded, setExpanded] = useState(defaultExpanded);

    const fusion = globalModifiers.combat.fusion;
    const market = globalModifiers.market;
    const avatar = globalModifiers.combat.avatar;
    const synergyCount = globalModifiers.activeSynergyIds.length;
    const activeDoctrine = doctrine ? DOCTRINES.find(d => d.id === doctrine) : undefined;
    const cursedSlotLimit = getDoctrineEffects(doctrine || null).cursedRelicSlots;

    const blessing = getStarterBlessing(starterBlessing);

    const weatherMatrix = globalModifiers.weatherMatrix;
    const hasWeatherBonus = Boolean(
        weatherMatrix && (
            weatherMatrix.fishingRareBonus > 0 ||
            weatherMatrix.gardenSpeedMult !== 1.0 ||
            weatherMatrix.forgeCostMult !== 1.0 ||
            weatherMatrix.backroomsDangerMult !== 1.0 ||
            weatherMatrix.breachChanceBonus > 0
        )
    );

    const collectionBonus = globalModifiers.collectionBonus;
    const hasCollectionBonus = Boolean(
        collectionBonus && (
            collectionBonus.bestiaryDamageBonus > 0 ||
            collectionBonus.cardHpBonus > 0 ||
            collectionBonus.cardLootBonus > 0 ||
            collectionBonus.museumGoldBonus > 0 ||
            collectionBonus.museumXpBonus > 0
        )
    );

    const socialBridges = globalModifiers.socialBridges;
    const hasSocialBonus = Boolean(
        socialBridges && (
            socialBridges.arenaGloryForgeDiscount > 0 ||
            socialBridges.campfireFatigueRecoveryMult > 1.0 ||
            socialBridges.guildContrabandDefenseBonus > 0 ||
            socialBridges.guildTeamMoraleBonus > 0
        )
    );

    const totalSources =
        (dishBuffsCount > 0 ? 1 : 0) +
        (cursedRelicsCount > 0 ? 1 : 0) +
        (fusion.petAuraDamage > 0 || fusion.petRegen > 0 || fusion.petLifesteal > 0 ? 1 : 0) +
        (synergyCount > 0 ? 1 : 0) +
        (avatar?.name ? 1 : 0) +
        (activeDoctrine ? 1 : 0) +
        (blessing ? 1 : 0) +
        (hasWeatherBonus ? 1 : 0) +
        (hasCollectionBonus ? 1 : 0) +
        (hasSocialBonus ? 1 : 0);

    return (
        <div className="bg-stone-900 border border-stone-700 rounded overflow-hidden text-xs">
            <button
                type="button"
                onClick={() => setExpanded(prev => !prev)}
                aria-expanded={expanded}
                className="w-full px-3 py-2 flex items-center justify-between gap-2 hover:bg-stone-800 transition-colors"
            >
                <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="w-3.5 h-3.5 text-stone-200 shrink-0" />
                    <span className="font-bold text-stone-100 truncate">Fontes de Poder</span>
                    <span className="text-[10px] tabular-nums bg-stone-900 border border-stone-700 text-stone-200 px-1.5 py-0.5 rounded shrink-0">
                        {totalSources} ativas
                    </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-[10px] tabular-nums text-stone-400">
                    <span>Vel. {formatPct(fusion.attackSpeedBonus)}</span>
                    <span>Crit {formatPct(fusion.critDamageBonus)}</span>
                    {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </div>
            </button>

            {expanded && (
                <div className="px-3 pb-3 pt-1 border-t border-stone-700 space-y-2 max-h-[45vh] overflow-y-auto">
                    {onOpenDestination && recommendations.length > 0 && (
                        <div className="border-l-2 border-amber-600 pl-2">
                            <div className="font-bold text-stone-200">Onde investir agora</div>
                            <PowerAdvisorList recommendations={recommendations} onOpen={onOpenDestination} />
                        </div>
                    )}

                    {/* Repartição do DPS */}
                    {breakdown && (
                        <div className="bg-stone-950 border border-stone-700 rounded p-2">
                            <div className="font-bold text-stone-200 mb-1">Seu DPS atual vem de</div>
                            {breakdown.shares.length === 0 && <div className="text-[11px] text-stone-400">Coloque heróis em combate para medir.</div>}
                            {breakdown.shares.map(s => (
                                <div key={s.id} className="mb-1">
                                    <div className="flex justify-between text-[11px] text-stone-200">
                                        <span>{s.icon} {s.label}</span>
                                        <span className="tabular-nums">{formatShare(s.share)}</span>
                                    </div>
                                    <div className="h-1 bg-stone-800 rounded overflow-hidden">
                                        <div className="h-full bg-amber-600" style={{ width: `${s.share * 100}%` }} />
                                    </div>
                                </div>
                            ))}
                            {breakdown.penalties.map(p => (
                                <div key={p.id} className="text-[11px] text-red-400">{p.icon} {p.label}: −{Math.round((1 - p.mult) * 100)}% de dano</div>
                            ))}
                        </div>
                    )}

                    {blessing && (
                        <div className="bg-stone-950 border border-stone-700 rounded p-2 flex flex-wrap justify-between gap-x-2">
                            <span className="font-bold text-stone-200">Bênção: {blessing.name}</span>
                            <span className="text-[11px] text-stone-300">{blessing.effectText}</span>
                        </div>
                    )}

                    {/* Cozinha */}
                    <div className="bg-stone-950 border border-stone-700 rounded p-2">
                        <div className="flex items-center justify-between font-bold text-stone-200 mb-1">
                            <span>Cozinha</span>
                            <span className="tabular-nums text-[10px]">{dishBuffsCount} prato{dishBuffsCount === 1 ? '' : 's'}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1 text-[11px] text-stone-300 tabular-nums">
                            <span>Vel. Ataque: {formatPct(fusion.attackSpeedBonus)}</span>
                            <span>Dano Crítico: {formatPct(fusion.critDamageBonus)}</span>
                            <span>Ouro Chefe: {formatPct(fusion.bossGoldBonus)}</span>
                            <span>Imune Gelo: {fusion.freezeImmune ? 'Sim' : 'Não'}</span>
                        </div>
                    </div>

                    {/* Relíquias Amaldiçoadas */}
                    <div className="bg-stone-950 border border-stone-700 rounded p-2">
                        <div className="flex items-center justify-between font-bold text-red-400 mb-1">
                            <span>Relíquias Amaldiçoadas</span>
                            <span className="tabular-nums text-[10px]">{cursedRelicsCount}/{cursedSlotLimit} slots</span>
                        </div>
                        {fusion.cursedRelics.length === 0 ? (
                            <div className="text-[11px] text-stone-400">Nenhuma relíquia amaldiçoada equipada.</div>
                        ) : (
                            <div className="flex flex-wrap gap-1">
                                {fusion.cursedRelics.map(relic => (
                                    <span
                                        key={relic.id}
                                        className="text-[10px] bg-red-950 border border-red-800 text-red-200 px-1.5 py-0.5 rounded"
                                    >
                                        {relic.icon} {relic.name}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Pets & Genoma */}
                    <div className="bg-stone-950 border border-stone-700 rounded p-2">
                        <div className="font-bold text-stone-200 mb-1">Pets & Genoma</div>
                        <div className="grid grid-cols-2 gap-1 text-[11px] text-stone-300 tabular-nums">
                            <span>Aura Dano: {formatPct(fusion.petAuraDamage)}</span>
                            <span>Reação Elem.: {formatMult(fusion.reactionMult)}</span>
                            <span>Regen Pet: {formatPct(fusion.petRegen)}</span>
                            <span>Lifesteal: {formatPct(fusion.petLifesteal)}</span>
                        </div>
                    </div>

                    {/* Avatar Híbrido */}
                    {avatar?.name && (
                        <div className="bg-stone-950 border border-stone-700 rounded p-2">
                            <div className="flex items-center justify-between font-bold text-stone-200 mb-1">
                                <span>{avatar.name}</span>
                                <span className="tabular-nums text-[10px]">Tier {avatar.tier}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-1 text-[11px] text-stone-300 tabular-nums">
                                <span>Ataque: {formatPct(avatar.attackBonus)}</span>
                                <span>Defesa: {formatPct(avatar.defenseBonus)}</span>
                                <span>Chance Crítica: {formatPct(avatar.critChanceBonus)}</span>
                            </div>
                        </div>
                    )}

                    {/* Sinergias */}
                    <div className="bg-stone-950 border border-stone-700 rounded p-2">
                        <div className="flex items-center justify-between font-bold text-stone-200 mb-1">
                            <span>Sinergias</span>
                            <span className="tabular-nums text-[10px]">{synergyCount}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1 text-[11px] text-stone-300 tabular-nums">
                            <span>Crit Água: {formatPct(globalModifiers.combat.waterHeroCritDamageBonus)}</span>
                            <span>Forja: {formatPct(globalModifiers.crafting.forgeSuccessRateBonus)}</span>
                        </div>
                    </div>

                    {/* Mercado */}
                    <div className="bg-stone-950 border border-stone-700 rounded p-2">
                        <div className="font-bold text-emerald-400 mb-1">Mercado</div>
                        <div className="grid grid-cols-2 gap-1 text-[11px] text-stone-300 tabular-nums">
                            <span>Venda Exced.: {formatMult(market.surplusSellMultiplier)}</span>
                            <span>Custo Vila: {formatMult(market.buildingCostMultiplier)}</span>
                        </div>
                    </div>

                    {/* Clima */}
                    {hasWeatherBonus && weatherMatrix && (
                        <div className="bg-stone-950 border border-stone-700 rounded p-2">
                            <div className="font-bold text-sky-300 mb-1">Clima</div>
                            <div className="text-[10px] text-stone-300 mb-1">{weatherMatrix.summaryLabel}</div>
                            <div className="grid grid-cols-2 gap-1 text-[11px] text-stone-300 tabular-nums">
                                <span>Pesca Rara: {formatPct(weatherMatrix.fishingRareBonus)}</span>
                                <span>Jardim: {formatMult(weatherMatrix.gardenSpeedMult)}</span>
                                <span>Custo Forja: {formatMult(weatherMatrix.forgeCostMult)}</span>
                                <span>Risco BR: {formatMult(weatherMatrix.backroomsDangerMult)}</span>
                            </div>
                        </div>
                    )}

                    {/* Coleção */}
                    {hasCollectionBonus && collectionBonus && (
                        <div className="bg-stone-950 border border-stone-700 rounded p-2">
                            <div className="font-bold text-amber-300 mb-1">Coleção</div>
                            <div className="grid grid-cols-2 gap-1 text-[11px] text-stone-300 tabular-nums">
                                <span>Dano Best.: {formatPct(collectionBonus.bestiaryDamageBonus)}</span>
                                <span>HP Cartas: {formatPct(collectionBonus.cardHpBonus)}</span>
                                <span>Loot Cartas: {formatPct(collectionBonus.cardLootBonus)}</span>
                                <span>Ouro Museu: {formatPct(collectionBonus.museumGoldBonus)}</span>
                                <span>XP Museu: {formatPct(collectionBonus.museumXpBonus)}</span>
                            </div>
                        </div>
                    )}

                    {/* Social / Arena */}
                    {hasSocialBonus && socialBridges && (
                        <div className="bg-stone-950 border border-stone-700 rounded p-2">
                            <div className="font-bold text-indigo-300 mb-1">Social / Arena</div>
                            <div className="grid grid-cols-2 gap-1 text-[11px] text-stone-300 tabular-nums">
                                <span>Desc. Forja: -{Math.round(socialBridges.arenaGloryForgeDiscount * 100)}%</span>
                                <span>Fogueira: {formatMult(socialBridges.campfireFatigueRecoveryMult)}</span>
                                <span>Def. Guilda: {formatPct(socialBridges.guildContrabandDefenseBonus)}</span>
                                <span>Moral: {formatPct(socialBridges.guildTeamMoraleBonus)}</span>
                            </div>
                        </div>
                    )}

                    {/* Doutrina */}
                    {activeDoctrine && (
                        <div className="bg-stone-900 border border-stone-700 rounded p-2">
                            <div className="font-bold text-stone-200">
                                {activeDoctrine.icon} {activeDoctrine.name}
                            </div>
                            <div className="text-[10px] text-stone-300 mt-0.5">{activeDoctrine.boon}</div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
