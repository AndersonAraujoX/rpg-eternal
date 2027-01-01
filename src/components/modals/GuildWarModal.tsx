import { heroClassNote, statLabel } from '../../utils/labels';
import { UiIcon } from '../common/UiIcon';
import { type SiegeStrikeId } from '../../engine/factoryBonuses';
import { useState } from 'react';
import { X, Sword, Map as MapIcon, Coins, Lock, Flag, Flame, Sparkles, Swords } from 'lucide-react';
import type { Guild, Hero, Territory } from '../../engine/types';
import type { SocialBridgesResult } from '../../engine/socialBridges';
import type {
    GuildWarMobaState,
    MobaTacticalStance,
    MobaAbilityId,
    MobaAbilityOptions,
    MobaEntityId,
    MobaLane
} from '../../engine/guildWarMoba';
import { formatNumber } from '../../utils';
import { GUILD_LEADER_CONTRIBUTION, getMegGate, toMegGuildStatus } from '../../engine/megAdvisor';
import { getCompanionStrength, getSiegeCost, getSiegeOdds, getSiegeReward } from '../../engine/guildWarMoba';
import { getClanStyle } from '../../engine/clanStyles';
import { getReachableTargets } from '../../engine/warFront';
import { GuildWarMap } from './GuildWarMap';
import { GuildWarMobaBattle } from './GuildWarMobaBattle';

import { ClanAssaultBanner } from './ClanAssaultBanner';
import type { ClanAssault } from '../../engine/clanAssault';
import { GuildExpeditionPanel } from './GuildExpeditionPanel';
import type { GuildExpeditionState } from '../../engine/guildExpedition';

interface GuildWarModalProps {
    onClose: () => void;
    territories: Territory[];
    onUpgrade: (territoryId: string) => void;
    onAdvanceMap: () => void;
    partyPower: number;
    guild: Guild | null;
    gold: number;
    industryInventory?: Record<string, number>;
    onBombard?: (territoryId: string, strikeId: SiegeStrikeId) => void;
    // MOBA + CTF Integration
    mobaWarState?: GuildWarMobaState | null;
    onStartMobaWar: (territoryId: string) => void;
    /** Leva a equipe para lutar pelo território sob ataque */
    onDefendTerritory?: () => void;
    onSetMobaStance?: (stance: MobaTacticalStance) => void;
    onUseMobaAbility?: (abilityId: MobaAbilityId, options?: MobaAbilityOptions) => void;
    onSetMobaLane?: (unitId: string, lane: MobaLane) => void;
    activeHeroes?: Hero[];
    // Limiar & Liminal Expansion Integration
    backroomsResources?: { scrap?: number; almondWater?: number; liminalFluid?: number; voidAlloy?: number };
    containedEntities?: any[];
    /** Andar atual da M.E.G.; ausente enquanto ela está bloqueada */
    backroomsFloor?: number;
    /** Territórios que já revelaram uma entrada do Limiar */
    foundEntrances?: string[];
    /** Clã rival a caminho de um território do jogador */
    clanAssault?: ClanAssault | null;
    guildDefense?: number;
    onReinforce?: () => void;
    /** Conquistas que os membros tentam sozinhos */
    guildExpedition?: GuildExpeditionState;
    onToggleExpedition?: () => void;
    onUpgradeTerritoryModule?: (territoryId: string, moduleType: 'radioTower' | 'waterCondenser' | 'guardSoldiers') => void;
    onSummonMobaEntity?: (entityId: MobaEntityId, lane: MobaLane) => void;
    onMobaNoclipFlank?: (lane?: MobaLane) => void;
    socialBridges?: Partial<SocialBridgesResult>;
}

export function GuildWarModal({
    onClose,
    territories,
    onUpgrade,
    onAdvanceMap,
    partyPower,
    guild,
    gold,
    industryInventory = {},
    onBombard,
    mobaWarState,
    onStartMobaWar,
    onDefendTerritory,
    onSetMobaStance,
    onUseMobaAbility,
    onSetMobaLane,
    activeHeroes = [],
    backroomsResources = {},
    containedEntities = [],
    backroomsFloor,
    foundEntrances,
    clanAssault = null,
    guildDefense = 0,
    onReinforce,
    guildExpedition,
    onToggleExpedition,
    onUpgradeTerritoryModule,
    onSummonMobaEntity,
    onMobaNoclipFlank,
    socialBridges
}: GuildWarModalProps) {
    const [activeTab, setActiveTab] = useState<'battle' | 'map'>(clanAssault && !mobaWarState?.battleActive ? 'map' : 'battle');
    /** Batalha acompanhada nesta janela: o resultado fica na tela até a pessoa voltar ao mapa */
    const [showResult, setShowResult] = useState(Boolean(mobaWarState?.battleActive));
    const [selectedTargetTerritoryId, setSelectedTargetTerritoryId] = useState<string>(() => {
        return getReachableTargets(territories)[0]?.id ?? '';
    });

    const assaultTarget = clanAssault ? territories.find(t => t.id === clanAssault.territoryId) : undefined;
    const isLeader = guild !== null && (guild.totalContribution || 0) >= GUILD_LEADER_CONTRIBUTION;

    const capturableTerritories = territories.filter(t => t.owner !== 'Ocean');
    const playerTerritoriesCount = capturableTerritories.filter(t => t.owner === 'player').length;
    const megGate = backroomsFloor === undefined
        ? null
        : getMegGate(backroomsFloor, toMegGuildStatus(guild, foundEntrances));
    const contrabandDefenseBonus = socialBridges?.guildContrabandDefenseBonus ?? 0;
    const teamMoraleBonus = socialBridges?.guildTeamMoraleBonus ?? 0;

    const handleAttackTerritory = (territoryId: string) => {
        onStartMobaWar(territoryId);
        setShowResult(true);
        setActiveTab('battle');
    };

    const handleDefend = () => {
        onDefendTerritory?.();
        setShowResult(true);
        setActiveTab('battle');
    };

    const enemyTerritories = getReachableTargets(territories);
    const targetTerritory = enemyTerritories.find(t => t.id === selectedTargetTerritoryId) || enemyTerritories[0];
    const siegeCost = targetTerritory ? getSiegeCost(targetTerritory) : 0;
    const canPaySiege = Boolean(targetTerritory) && gold >= siegeCost;

    return (
        <div data-place="war" className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-3 tabular-nums">
            <div className="bg-stone-900 border border-stone-700 rounded w-full max-w-6xl h-[88vh] flex flex-col relative overflow-hidden">
                <button aria-label="Fechar"
                    onClick={onClose}
                    className="absolute top-4 right-4 text-stone-400 hover:text-stone-100 z-20 bg-stone-800 p-1.5 rounded hover:bg-stone-700"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Header with Fused Mode Navigation */}
                <div className="p-3 sm:p-4 border-b border-stone-700 shrink-0 bg-stone-950">
                    <div className="flex flex-col gap-2 mb-3 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-3 pr-10 md:pr-0">
                            <div className="shrink-0 w-10 h-10 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-xl">
                                <Swords size={20} aria-hidden />
                            </div>
                            <div>
                                <h2 className="text-sm sm:text-xl font-bold text-stone-200 flex items-center gap-2">
                                    Guerra de Guildas & Conquista Mundial
                                </h2>
                                <p className="hidden sm:block text-xs text-stone-400">
                                    Simulação de MOBA e Pega-Bandeira em tempo real pelos territórios do continente
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-2 overflow-x-auto md:shrink-0 md:overflow-visible md:gap-2.5 md:mr-10 max-md:[&>div]:shrink-0">
                            <div className="bg-stone-800 px-3 py-1.5 rounded border border-stone-700 text-center">
                                <div className="text-[10px] text-stone-400 font-bold">Poder do Exército</div>
                                <div className="text-base font-bold text-stone-100 flex items-center justify-center gap-1">
                                    <Sword className="w-3.5 h-3.5 text-stone-300" />
                                    {formatNumber(partyPower)}
                                </div>
                            </div>
                            <div className="bg-stone-800 px-3 py-1.5 rounded border border-stone-700 text-center">
                                <div className="text-[10px] text-stone-400 font-bold">Tesouro da Guilda</div>
                                <div className="text-base font-bold text-yellow-400 flex items-center justify-center gap-1">
                                    <Coins className="w-3.5 h-3.5" />
                                    {formatNumber(gold)}
                                </div>
                            </div>
                            <div className="bg-stone-800 px-3 py-1.5 rounded border border-stone-700 text-center">
                                <div className="text-[10px] text-stone-400 font-bold">Territórios</div>
                                <div className="text-base font-bold text-emerald-400 flex items-center justify-center gap-1">
                                    <Flag className="w-3.5 h-3.5" />
                                    {playerTerritoriesCount} / {capturableTerritories.length}
                                </div>
                            </div>
                            {(contrabandDefenseBonus > 0 || teamMoraleBonus > 0) && (
                                <div className="bg-stone-800 px-3 py-1.5 rounded border border-stone-700 text-center">
                                    <div className="text-[10px] text-stone-400 font-bold">Contrabando / Moral</div>
                                    <div className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-2 mt-1">
                                        {contrabandDefenseBonus > 0 && (
                                            <span>Def +{Math.round(contrabandDefenseBonus * 100)}%</span>
                                        )}
                                        {teamMoraleBonus > 0 && (
                                            <span className="text-amber-300">Moral +{Math.round(teamMoraleBonus * 100)}%</span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Fused Navigation Tabs */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => setActiveTab('battle')}
                            className={`px-4 py-2 rounded text-xs font-bold transition-colors flex items-center gap-2 border ${activeTab === 'battle'
                                ? 'bg-red-700 text-stone-100 border-amber-600'
                                : 'bg-stone-800 text-stone-400 border-stone-700 hover:text-stone-100 hover:bg-stone-800'
                                }`}
                        >
                            <Sword className="w-4 h-4" />
                            <span>Arena de Batalha (MOBA & Bandeira)</span>
                            {mobaWarState?.battleActive && (
                                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                            )}
                        </button>

                        <button
                            onClick={() => setActiveTab('map')}
                            className={`px-4 py-2 rounded text-xs font-bold transition-colors flex items-center gap-2 border ${activeTab === 'map'
                                ? 'bg-stone-900 text-stone-100 border-amber-600'
                                : 'bg-stone-800 text-stone-400 border-stone-700 hover:text-stone-100 hover:bg-stone-800'
                                }`}
                        >
                            <MapIcon className="w-4 h-4" />
                            <span>Mapa Estratégico de Territórios</span>
                        </button>
                    </div>
                </div>

                {clanAssault && assaultTarget && onReinforce && (
                    <ClanAssaultBanner assault={clanAssault} territory={assaultTarget} guildDefense={guildDefense} gold={gold} onReinforce={onReinforce}
                        partyPower={partyPower} battle={mobaWarState?.battleActive ? mobaWarState.mode ?? 'siege' : null} onDefend={isLeader ? handleDefend : undefined} />
                )}

                {isLeader && guild && guildExpedition && onToggleExpedition && !mobaWarState?.battleActive && (
                    <GuildExpeditionPanel expedition={guildExpedition} guild={guild} territories={territories} partyPower={partyPower} onToggle={onToggleExpedition} />
                )}

                {/* Tab Content */}
                {!isLeader ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-stone-950">
                        <Lock className="w-16 h-16 text-stone-300 mb-4" />
                        <h3 className="text-xl font-bold text-stone-100 mb-2">Modo Guerra Bloqueado</h3>
                        <p className="text-stone-400 max-w-md text-sm leading-relaxed">
                            Só uma guilda com <span className="text-stone-200 font-bold">exército formado</span> pode iniciar batalhas MOBA e conquistar territórios.
                            {guild ? 'Doe' : 'Funde sua guilda e doe'} <span className="text-yellow-400 font-bold">10.000 Ouro</span> para formar o seu.
                        </p>
                        {guild && (
                            <div className="mt-4 bg-stone-900 border border-stone-700 p-3 rounded text-xs">
                                <span className="text-stone-400">Contribuição atual: </span>
                                <span className="text-yellow-400 font-bold">{formatNumber(guild.totalContribution || 0)} / 10.000 Ouro</span>
                            </div>
                        )}
                    </div>
                ) : activeTab === 'battle' ? (
                    mobaWarState && (mobaWarState.battleActive || showResult) ? (
                        <GuildWarMobaBattle
                            battleState={mobaWarState}
                            onSetStance={(stance) => onSetMobaStance?.(stance)}
                            onUseAbility={(abilityId, options) => onUseMobaAbility?.(abilityId, options)}
                            onSetLane={(unitId, lane) => onSetMobaLane?.(unitId, lane)}
                            onReturnToMap={() => { setShowResult(mobaWarState.battleActive); setActiveTab('map'); }}
                            liminalFluid={backroomsResources.liminalFluid || 0}
                            containedEntities={containedEntities}
                            onSummonEntity={onSummonMobaEntity}
                            onNoclipFlank={backroomsFloor === undefined ? undefined : onMobaNoclipFlank}
                        />
                    ) : (
                        /* Briefing Room / Standby Screen */
                        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-stone-950 overflow-y-auto">
                            <div className="max-w-2xl w-full bg-stone-900 border border-stone-700 rounded p-6 space-y-6">
                                <div className="text-center space-y-2">
                                    <div className="w-16 h-16 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-3xl mx-auto">
                                        <Flag size={24} aria-hidden />
                                    </div>
                                    <h3 className="text-2xl font-bold text-stone-100">
                                        Arena de Conquista: MOBA & Pega-Bandeira
                                    </h3>
                                    <p className="text-xs text-stone-400 max-w-md mx-auto leading-relaxed">
                                        Comande seus heróis ativos e companheiros de guilda em uma batalha de 3 rotas.
                                        Só torres e bandeira pontuam. Veja onde o clã concentrou gente, escolha a rota de cada um e a postura da equipe.
                                    </p>
                                </div>

                                {/* Resumo da Party de Heróis */}
                                <div className="p-3.5 space-y-2">
                                    <div className="text-xs font-bold text-stone-400 flex items-center gap-2">
                                        <Sparkles className="w-4 h-4 text-yellow-400" /> Esquadrão da Guilda Pronto para o Cerco
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                        {activeHeroes.slice(0, 5).map((hero) => (
                                            <div key={hero.id} className="p-2 flex items-center gap-2">
                                                <span className="text-xl"><UiIcon glyph={hero.emoji || '🗡️'} size={20} /></span>
                                                <div className="overflow-hidden">
                                                    <div className="font-bold text-xs text-stone-100 truncate">{hero.name}</div>
                                                    <div className="text-[10px] text-stone-400 tabular-nums">Nv. {hero.level} {heroClassNote(hero)}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-xs text-stone-400 tabular-nums">
                                        3 membros da guilda lutam junto, um por rota, cada um com {Math.round(getCompanionStrength(guild) * 100)}% da força de um herói. Mais membros e campeões da Arena aumentam isso.
                                    </p>
                                </div>

                                {/* Seleção de Território Alvo para Sitiar */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-stone-400 flex items-center gap-1.5">
                                        <Flame className="w-3.5 h-3.5 text-red-400" /> Selecionar Território ao seu Alcance:
                                    </label>
                                    {targetTerritory ? (
                                        <>
                                            <select
                                                value={targetTerritory.id}
                                                onChange={(e) => setSelectedTargetTerritoryId(e.target.value)}
                                                className="w-full bg-stone-950 border border-stone-700 rounded px-4 py-2.5 text-sm text-stone-100 tabular-nums focus:border-amber-600 outline-none"
                                            >
                                                {enemyTerritories.map(t => (
                                                    <option key={t.id} value={t.id}>
                                                        {t.name} (Poder: {formatNumber(t.difficulty)} | Bônus: +{(t.bonus.value * 100).toFixed(0)}% {statLabel(t.bonus.type)})
                                                    </option>
                                                ))}
                                            </select>
                                            <p className="text-xs text-stone-400 tabular-nums">
                                                Chance de vitória: <span className="text-stone-200 font-bold">{getSiegeOdds(partyPower, targetTerritory.difficulty)}</span>.
                                                {' '}O cerco custa {formatNumber(siegeCost)} de ouro, perdidos na derrota. A vitória paga {formatNumber(getSiegeReward(targetTerritory.difficulty).gold)}.
                                            </p>
                                            <p data-testid="briefing-style" className="text-xs text-stone-400">
                                                <span className="text-stone-200 font-bold">{getClanStyle(targetTerritory.owner).name}{targetTerritory.owner === 'Neutral' ? '' : ` (Clã ${targetTerritory.owner})`}: </span>
                                                {getClanStyle(targetTerritory.owner).description} {getClanStyle(targetTerritory.owner).tip}
                                            </p>
                                        </>
                                    ) : (
                                        <p className="text-sm text-stone-300">Todos os territórios deste mapa já são seus. Avance para um novo mapa.</p>
                                    )}
                                </div>

                                {/* Botão de Ação */}
                                <div className="flex gap-3 pt-2">
                                    <button
                                        onClick={() => {
                                            if (targetTerritory) {
                                                handleAttackTerritory(targetTerritory.id);
                                            }
                                        }}
                                        disabled={!canPaySiege}
                                        className="flex-1 py-3.5 bg-red-700 hover:bg-red-600 disabled:bg-stone-800 disabled:text-stone-500 disabled:cursor-not-allowed rounded font-bold text-stone-100 text-base transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Sword className="w-5 h-5" />
                                        {!targetTerritory ? 'Nada para sitiar' : canPaySiege ? `Sitiar ${targetTerritory.name}` : 'Ouro insuficiente'}
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('map')}
                                        className="px-5 py-3.5 bg-stone-800 hover:bg-stone-800 border border-stone-700 rounded font-bold text-stone-300 text-sm flex items-center gap-2 transition-colors hover:text-stone-100"
                                    >
                                        <MapIcon className="w-4 h-4" /> Ver Mapa
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                ) : (
                    /* Tactical World Map */
                    <GuildWarMap
                        territories={territories}
                        partyPower={partyPower}
                        gold={gold}
                        industryInventory={industryInventory}
                        onAttack={handleAttackTerritory}
                        onUpgrade={onUpgrade}
                        onAdvanceMap={onAdvanceMap}
                        onBombard={onBombard}
                        backroomsResources={backroomsResources}
                        onUpgradeTerritoryModule={onUpgradeTerritoryModule}
                        megGate={megGate}
                        foundEntrances={foundEntrances}
                        assaultedId={clanAssault?.territoryId}
                        guildDefense={guildDefense}
                        battleActive={Boolean(mobaWarState?.battleActive)}
                    />
                )}
            </div>
        </div>
    );
}
