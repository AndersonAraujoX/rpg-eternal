import { UiIcon } from '../common/UiIcon';
import { useState } from 'react';
import { Shield, Flag, Zap, Heart, Flame, Activity, Target, Award, Trophy, Skull, Dna, DoorOpen, Castle, Crown, Landmark, LandPlot, type LucideIcon } from 'lucide-react';
import {
    ABILITY_COST, BATTLE_SECONDS, COMMAND_MAX, LANE_NAMES, SCORE_FLAG, SCORE_TO_WIN, SCORE_TOWER, STANCE_INFO,
    type GuildWarMobaState,
    type MobaAbilityId,
    type MobaAbilityOptions,
    type MobaEntityId,
    type MobaLane,
    type MobaTacticalStance
} from '../../engine/guildWarMoba';
import { formatNumber } from '../../utils';
import { getLaneOffsets } from './guildWarLanes';

interface GuildWarMobaBattleProps {
    battleState: GuildWarMobaState;
    onSetStance: (stance: MobaTacticalStance) => void;
    onSetLane: (unitId: string, lane: MobaLane) => void;
    onUseAbility: (abilityId: MobaAbilityId, options?: MobaAbilityOptions) => void;
    onReturnToMap: () => void;
    liminalFluid?: number;
    /** Entidades capturadas pela M.E.G.: só elas podem ser invocadas */
    containedEntities?: string[];
    onSummonEntity?: (entityId: MobaEntityId, lane: MobaLane) => void;
    /** Ausente enquanto a M.E.G. está bloqueada */
    onNoclipFlank?: (lane?: MobaLane) => void;
}

const SUMMON_FLUID = 2;
const STANCES: MobaTacticalStance[] = ['push', 'flag', 'defend'];
const ENTITIES: { id: MobaEntityId; name: string; effect: string }[] = [
    { id: 'smiler', name: 'Smiler', effect: 'cega as torres da rota' },
    { id: 'hound', name: 'Hound', effect: 'caça quem leva a bandeira' },
    { id: 'skin_stealer', name: 'Skin-Stealer', effect: 'avança invisível' },
    { id: 'partygoer', name: 'Partygoer', effect: 'enfraquece os inimigos da rota' }
];

/** Torre de pé ou só o terreno marcado onde ela caiu */
function TowerIcon({ destroyed, className }: { destroyed: boolean; className: string }) {
    const Icon = destroyed ? LandPlot : Castle;
    return <Icon size={18} className={className} aria-hidden />;
}

function CommandButton({ icon: Icon, label, cost, detail, blocked, onClick }: {
    icon: LucideIcon; label: string; cost: number; detail: string; blocked: boolean; onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={blocked}
            title={detail}
            className="p-1.5 rounded border border-stone-700 bg-stone-800 text-stone-200 hover:border-amber-600 disabled:text-stone-500 disabled:hover:border-stone-700 disabled:cursor-not-allowed flex flex-col items-center transition-colors"
        >
            <Icon size={16} aria-hidden />
            <span className="text-[10px] font-bold">{label}</span>
            <span className="text-[10px] tabular-nums text-stone-400">{cost}</span>
        </button>
    );
}

export function GuildWarMobaBattle({
    battleState,
    onSetStance,
    onSetLane,
    onUseAbility,
    onReturnToMap,
    liminalFluid = 0,
    containedEntities = [],
    onSummonEntity,
    onNoclipFlank
}: GuildWarMobaBattleProps) {
    const [selectedLane, setSelectedLane] = useState<MobaLane>('mid');
    const [chosenEntity, setChosenEntity] = useState<MobaEntityId | null>(null);
    const available = ENTITIES.filter(e => containedEntities.includes(e.id));
    const entity = available.find(e => e.id === chosenEntity) ?? available[0];
    const preparing = (battleState.prepLeft ?? 0) > 0;
    const cannotPay = (ability: MobaAbilityId) => preparing || battleState.command < ABILITY_COST[ability];

    const totalScore = battleState.alliedScore + battleState.rivalScore || 1;
    const alliedScorePct = Math.min(95, Math.max(5, (battleState.alliedScore / totalScore) * 100));

    // Status da bandeira formatado
    const flagCarrier = battleState.flag.carrierId
        ? battleState.units.find(u => u.id === battleState.flag.carrierId)
        : null;

    const lanes: { id: MobaLane; label: string }[] = [
        { id: 'top', label: 'Rota Superior' },
        { id: 'mid', label: 'Rota Central (Altar)' },
        { id: 'bot', label: 'Rota Inferior' }
    ];

    // Heróis primeiro, depois os membros da guilda que lutam junto
    const alliedFighters = (['hero', 'guild_bot'] as const).flatMap(type => battleState.units.filter(u => u.side === 'allied' && u.type === type));

    return (
        <div className="flex-1 flex flex-col bg-stone-950 text-stone-100 overflow-hidden select-none relative">
            {/* Top Scoreboard & Flag Tracker */}
            <div className="bg-stone-900 border-b border-stone-700 p-3 flex flex-col gap-2 shrink-0">
                <div className="flex justify-between items-center gap-2 sm:px-4">
                    {/* Aliados */}
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="hidden w-10 h-10 rounded bg-stone-900 border border-stone-700 sm:flex items-center justify-center text-xl">
                            <Shield size={20} aria-hidden />
                        </div>
                        <div>
                            <div className="text-xs text-emerald-400 font-bold">
                                {battleState.playerGuildName}
                            </div>
                            <div className="text-2xl font-bold text-emerald-400 tabular-nums">
                                {formatNumber(battleState.alliedScore)}
                            </div>
                        </div>
                    </div>

                    {/* Centro: Território em disputa & Tempo */}
                    <div className="flex flex-col items-center">
                        <div className="flex items-center gap-2 text-xs tabular-nums text-stone-400 bg-stone-800 px-3 py-1 rounded border border-stone-700">
                            <Target className="w-3.5 h-3.5 text-stone-200" />
                            <span>{battleState.mode === 'defense' ? 'Defesa: ' : ''}{battleState.territoryName}</span>
                            <span className="text-stone-400">|</span>
                            <span>{preparing ? `Começa em ${battleState.prepLeft}s` : `Restam ${Math.max(0, BATTLE_SECONDS - battleState.tickCount)}s`}</span>
                        </div>

                        {/* Banner da Bandeira Sagrada (CTF) */}
                        <div className="mt-1.5 flex items-center gap-2 px-3 py-1 rounded border text-xs font-bold transition-colors">
                            {battleState.flag.status === 'neutral' && (
                                <div className="flex items-center gap-1.5 text-yellow-400 bg-stone-900 border-stone-700 px-2 py-0.5 rounded">
                                    <Flag className="w-3.5 h-3.5 text-yellow-400" />
                                    <span>Bandeira Sagrada no Centro do Mid — Capture-a!</span>
                                </div>
                            )}
                            {battleState.flag.status === 'carried' && flagCarrier && (
                                <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded border ${flagCarrier.side === 'allied'
                                    ? 'bg-stone-900 border-emerald-600 text-emerald-400'
                                    : 'bg-red-950 border-red-600 text-red-400'
                                    }`}>
                                    <Flag className="w-3.5 h-3.5" />
                                    <span>
                                        <UiIcon glyph={flagCarrier.avatar} size={16} className="inline align-text-bottom" /> {flagCarrier.name} ({flagCarrier.side === 'allied' ? 'Aliado' : 'Rival'}) levando à base ({flagCarrier.position.toFixed(0)}%)!
                                    </span>
                                </div>
                            )}
                            {battleState.flag.status === 'dropped' && (
                                <div className="flex items-center gap-1.5 text-stone-200 bg-stone-900 border-stone-700 px-2 py-0.5 rounded">
                                    <Flame className="w-3.5 h-3.5 text-stone-200" />
                                    <span>Bandeira caída na rota {LANE_NAMES[battleState.flag.lane]} ({battleState.flag.position.toFixed(0)}%)! Resgate rápido!</span>
                                </div>
                            )}
                            {battleState.flag.status === 'captured' && (
                                <div className="flex items-center gap-1.5 text-stone-200 bg-stone-900 border-stone-700 px-2 py-0.5 rounded">
                                    <Zap className="w-3.5 h-3.5 text-stone-200" />
                                    <span>Sobrecarga de Éter Ativa! Renascimento em {battleState.flag.respawnCooldown}s</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Rivais */}
                    <div className="flex min-w-0 items-center gap-3 text-right">
                        <div>
                            <div className="text-xs text-red-400 font-bold">
                                {battleState.rivalGuildName}
                            </div>
                            <div className="text-2xl font-bold text-red-400 tabular-nums">
                                {formatNumber(battleState.rivalScore)}
                            </div>
                        </div>
                        <div className="hidden w-10 h-10 rounded bg-red-950 border border-red-800 sm:flex items-center justify-center text-xl">
                            <Skull size={20} aria-hidden />
                        </div>
                    </div>
                </div>

                <p className="text-center text-[11px] text-stone-400 tabular-nums">
                    Vence quem fizer {SCORE_TO_WIN.toLocaleString('pt-BR')} pontos: torre {SCORE_TOWER}, bandeira na base {SCORE_FLAG}. Abates não pontuam.
                </p>

                {/* Barra de Domínio da Arena */}
                <div className="w-full h-2 bg-red-950 rounded overflow-hidden border border-stone-700">
                    <div
                        className="h-full bg-emerald-500 transition-all duration-300 rounded"
                        style={{ width: `${alliedScorePct}%` }}
                    />
                </div>
            </div>

            {/* Main Arena: 3 Rotas do MOBA + CTF */}
            <div className="flex-1 min-h-0 flex flex-col overflow-y-auto md:flex-row md:overflow-hidden">
                {/* Visualizador do Campo de Batalha */}
                <div className="shrink-0 flex flex-col p-2 gap-2 bg-stone-900 md:flex-1 md:shrink md:min-w-0 md:p-4 md:gap-4 md:overflow-y-auto">
                    {lanes.map(lane => {
                        const laneUnits = battleState.units.filter(u => !u.isDead && u.lane === lane.id);
                        const laneTowers = battleState.towers.filter(t => t.lane === lane.id || (t.isNexus && lane.id === 'mid'));
                        const offsets = getLaneOffsets(laneUnits);
                        const isSelectedLane = selectedLane === lane.id;
                        const fighters = (side: 'allied' | 'rival') => laneUnits.filter(u => u.side === side && u.type !== 'minion').length;

                        const alliedTower = laneTowers.find(t => t.side === 'allied' && !t.isNexus);
                        const rivalTower = laneTowers.find(t => t.side === 'rival' && !t.isNexus);
                        const alliedNexus = lane.id === 'mid' ? laneTowers.find(t => t.side === 'allied' && t.isNexus) : null;
                        const rivalNexus = lane.id === 'mid' ? laneTowers.find(t => t.side === 'rival' && t.isNexus) : null;

                        return (
                            <div
                                key={lane.id}
                                onClick={() => setSelectedLane(lane.id)}
                                className={`relative rounded border p-3.5 transition-colors cursor-pointer ${isSelectedLane
                                    ? 'bg-stone-900 border-amber-600'
                                    : 'bg-stone-900 border-stone-700 hover:border-stone-500'
                                    }`}
                            >
                                {/* Nome da Rota & Indicadores */}
                                <div className="flex justify-between items-center text-xs mb-2">
                                    <div className="flex items-center gap-1.5 font-bold text-stone-300">
                                        <button type="button" aria-pressed={isSelectedLane} onClick={() => setSelectedLane(lane.id)}>{lane.label}</button>
                                        {isSelectedLane && (
                                            <span className="text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded border border-stone-700 tabular-nums">
                                                Alvo das habilidades
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-[10px] text-stone-400 tabular-nums">
                                        Combatentes: <span className="text-emerald-400 font-bold">{fighters('allied')}</span> contra <span className="text-red-400 font-bold">{fighters('rival')}</span>
                                    </div>
                                </div>

                                {/* Pista da Rota com Trilhos (0% a 100%) */}
                                <div className="relative h-20 bg-stone-950 rounded border border-stone-700 overflow-hidden flex items-center px-6">
                                    {/* Linha de marcha */}
                                    <div className="absolute inset-x-0 h-1 bg-stone-700" />

                                    {/* Base / Nexus Aliado (apenas no Mid, em pos 0%) */}
                                    {alliedNexus && (
                                        <div
                                            className="absolute left-1 z-20 flex flex-col items-center"
                                        >
                                            <Landmark size={20} className="text-emerald-400" aria-hidden />
                                            <div className="text-[10px] font-bold text-emerald-400">Altar</div>
                                            <div className="w-10 h-1 bg-stone-800 rounded overflow-hidden">
                                                <div
                                                    className="h-full bg-emerald-500"
                                                    style={{ width: `${(alliedNexus.hp / alliedNexus.maxHp) * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Torre Aliada da Rota (pos ~25%) */}
                                    {alliedTower && (
                                        <div
                                            className={`absolute left-[22%] z-20 flex flex-col items-center transition-colors ${alliedTower.destroyed ? 'opacity-30' : ''
                                                }`}
                                        >
                                            <TowerIcon destroyed={alliedTower.destroyed} className="text-emerald-400" />
                                            <div className="text-[10px] tabular-nums text-emerald-400">{alliedTower.destroyed ? 'Caída' : `${Math.round((alliedTower.hp / alliedTower.maxHp) * 100)}%`}</div>
                                            {!alliedTower.destroyed && (
                                                <div className="w-8 h-1 bg-stone-800 rounded overflow-hidden">
                                                    <div
                                                        className="h-full bg-emerald-500"
                                                        style={{ width: `${(alliedTower.hp / alliedTower.maxHp) * 100}%` }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Altar Central da Bandeira (no Mid, pos 50%) */}
                                    {lane.id === 'mid' && (
                                        <div className="absolute left-[50%] -translate-x-1/2 z-10 flex flex-col items-center pointer-events-none">
                                            <div className="w-8 h-8 rounded-full border border-stone-700 bg-stone-900 flex items-center justify-center">
                                                <Crown size={16} className="text-yellow-400" aria-hidden />
                                            </div>
                                            <div className="text-[10px] text-yellow-400 font-bold">Altar Central</div>
                                        </div>
                                    )}

                                    {/* Bandeira Caída no chão da rota */}
                                    {battleState.flag.status === 'dropped' && battleState.flag.lane === lane.id && (
                                        <div
                                            className="absolute z-25 -translate-x-1/2 flex flex-col items-center"
                                            style={{ left: `${battleState.flag.position}%` }}
                                        >
                                            <Flag size={16} className="text-yellow-400 fill-yellow-400" aria-hidden />
                                            <div className="text-[10px] bg-stone-900 text-yellow-200 px-1 rounded font-bold">No Chão</div>
                                        </div>
                                    )}

                                    {/* Torre Rival da Rota (pos ~75%) */}
                                    {rivalTower && (
                                        <div
                                            className={`absolute left-[75%] z-20 flex flex-col items-center transition-colors ${rivalTower.destroyed ? 'opacity-30' : ''}`}
                                        >
                                            <TowerIcon destroyed={rivalTower.destroyed} className="text-red-400" />
                                            <div className="text-[10px] tabular-nums text-red-400">{rivalTower.destroyed ? 'Caída' : `${Math.round((rivalTower.hp / rivalTower.maxHp) * 100)}%`}</div>
                                            {!rivalTower.destroyed && (
                                                <div className="w-8 h-1 bg-stone-800 rounded overflow-hidden">
                                                    <div
                                                        className="h-full bg-red-600"
                                                        style={{ width: `${(rivalTower.hp / rivalTower.maxHp) * 100}%` }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Base / Nexus Rival (apenas no Mid, em pos 100%) */}
                                    {rivalNexus && (
                                        <div
                                            className="absolute right-1 z-20 flex flex-col items-center"
                                        >
                                            <Castle size={20} className="text-red-400" aria-hidden />
                                            <div className="text-[10px] font-bold text-red-400">Cidadela</div>
                                            <div className="w-10 h-1 bg-stone-800 rounded overflow-hidden">
                                                <div
                                                    className="h-full bg-red-600"
                                                    style={{ width: `${(rivalNexus.hp / rivalNexus.maxHp) * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Unidades em Movimento / Combate na Rota */}
                                    {laneUnits.map(unit => {
                                        const offset = offsets.get(unit.id) ?? { x: 0, y: 0 };
                                        const isAlly = unit.side === 'allied';
                                        const hpPct = Math.round((unit.hp / unit.maxHp) * 100);

                                        return (
                                            <div
                                                key={unit.id}
                                                data-testid={`lane-unit-${unit.id}`}
                                                className="absolute top-1/2 z-30 flex flex-col items-center transition-all duration-300"
                                                style={{ left: `${unit.position}%`, transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))` }}
                                            >
                                                {/* Indicador de Bandeira no Portador */}
                                                {unit.isCarrier && (
                                                    <div className="absolute -top-4 text-xs">
                                                        <Flag size={12} className="text-yellow-400 fill-yellow-400" aria-hidden />
                                                    </div>
                                                )}

                                                {/* Mini Barra de Vida */}
                                                <div className="w-6 h-1 bg-stone-800 rounded overflow-hidden mb-0.5">
                                                    <div
                                                        className={`h-full ${isAlly ? (unit.type === 'liminal_entity' ? 'bg-amber-600' : 'bg-emerald-400') : 'bg-red-400'}`}
                                                        style={{ width: `${hpPct}%` }}
                                                    />
                                                </div>

                                                {/* Avatar com Borda Colorida */}
                                                <div
                                                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${
                                                        unit.type === 'liminal_entity'
                                                            ? 'bg-stone-900 border-purple-400 text-stone-100' /* roxo = unidade liminar */
                                                            : isAlly
                                                                ? 'bg-stone-900 border-emerald-400 text-stone-100'
                                                                : 'bg-red-950 border-red-500 text-stone-100'
                                                        } ${unit.isCarrier ? 'ring-2 ring-yellow-400' : ''}`}
                                                    title={`${unit.name} (${hpPct}% HP)`}
                                                >
                                                    <UiIcon glyph={unit.avatar} size={14} />
                                                </div>

                                                {battleState.units.some(u => u.protectingId === unit.id) && (
                                                    <Shield size={12} className="absolute -right-2 top-1 text-emerald-400" aria-label={`${unit.name} está sob proteção`} />
                                                )}

                                                {/* Indicador de Túnel Noclip */}
                                                {(unit.noclipTimer || 0) > 0 && (
                                                    <div className="absolute -bottom-3 px-1 rounded bg-stone-900 text-stone-200 border border-stone-700 text-[10px] tabular-nums whitespace-nowrap">
                                                        Noclip {Math.ceil(unit.noclipTimer || 0)}s
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Painel Lateral: Heróis da Guilda, Habilidades & Logs */}
                <div className="w-full shrink-0 bg-stone-900 border-t border-stone-700 md:w-80 md:border-t-0 md:border-l md:overflow-y-auto">
                    {/* Posturas Táticas */}
                    <div className="p-3 border-b border-stone-700">
                        <div className="text-[11px] font-bold text-stone-400 mb-2 flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5 text-stone-200" /> Comando Tático
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                            {STANCES.map(stance => (
                                <button
                                    key={stance}
                                    type="button"
                                    aria-pressed={battleState.activeStance === stance}
                                    onClick={() => onSetStance(stance)}
                                    className={`py-1.5 px-2 rounded text-xs font-bold transition-colors border ${battleState.activeStance === stance
                                        ? 'bg-amber-600 text-stone-950 border-amber-500'
                                        : 'bg-stone-800 text-stone-400 border-stone-700 hover:text-stone-100'
                                        }`}
                                >
                                    {STANCE_INFO[stance].label}
                                </button>
                            ))}
                        </div>
                        <p className="mt-1.5 text-[11px] text-stone-400">{STANCE_INFO[battleState.activeStance].effect}</p>
                    </div>

                    {/* Habilidades: todas gastam a mesma reserva de Comando */}
                    <div className="p-3 border-b border-stone-700 space-y-2">
                        <div className="text-[11px] font-bold text-stone-400 flex items-center justify-between">
                            <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-yellow-400" /> Comando</span>
                            <span className="text-stone-200 tabular-nums" data-testid="moba-command">{Math.floor(battleState.command)}/{COMMAND_MAX}</span>
                        </div>
                        <div className="h-1.5 bg-stone-800 rounded overflow-hidden">
                            <div className="h-full bg-amber-600" style={{ width: `${(battleState.command / COMMAND_MAX) * 100}%` }} />
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                            <CommandButton icon={Flame} label="Bombardeio" cost={ABILITY_COST.tactical_bombard} blocked={cannotPay('tactical_bombard')}
                                detail="Elimina as tropas da rota escolhida e fere campeões e torre" onClick={() => onUseAbility('tactical_bombard', { targetLane: selectedLane })} />
                            <CommandButton icon={Zap} label="Grito Guerra" cost={ABILITY_COST.battle_cry} blocked={cannotPay('battle_cry')}
                                detail="+30% de ataque e +35% de velocidade por 10 segundos" onClick={() => onUseAbility('battle_cry')} />
                            <CommandButton icon={Heart} label="Cura Total" cost={ABILITY_COST.emergency_heal} blocked={cannotPay('emergency_heal')}
                                detail="Cura 35% da vida de todos os aliados" onClick={() => onUseAbility('emergency_heal')} />
                        </div>

                        {/* Armas da M.E.G.: só aparecem para quem já as tem */}
                        {(entity || onNoclipFlank) && (
                            <div className="pt-2 border-t border-stone-700 space-y-1.5">
                                <div className="text-[10px] font-bold text-stone-200 flex items-center justify-between">
                                    <span>Armas Liminares M.E.G.</span>
                                    {entity && <span className="tabular-nums">{liminalFluid} Fluidos</span>}
                                </div>
                                {entity && available.length > 1 && (
                                    <select
                                        aria-label="Entidade para invocar"
                                        value={entity.id}
                                        onChange={e => setChosenEntity(e.target.value as MobaEntityId)}
                                        className="w-full bg-stone-950 border border-stone-700 rounded px-2 py-1 text-[11px] text-stone-200 focus:border-amber-600 outline-none"
                                    >
                                        {available.map(e => <option key={e.id} value={e.id}>{e.name}: {e.effect}</option>)}
                                    </select>
                                )}
                                <div className="grid grid-cols-2 gap-1.5">
                                    {entity && (
                                        <CommandButton icon={Dna} label="Invocar" cost={ABILITY_COST.summon_entity} blocked={cannotPay('summon_entity') || liminalFluid < SUMMON_FLUID}
                                            detail={`${entity.name} ${entity.effect}. Gasta ${SUMMON_FLUID} Fluidos`} onClick={() => onSummonEntity?.(entity.id, selectedLane)} />
                                    )}
                                    {onNoclipFlank && (
                                        <CommandButton icon={DoorOpen} label="Túnel Noclip" cost={ABILITY_COST.noclip_flank} blocked={cannotPay('noclip_flank')}
                                            detail="Um herói surge atrás das defesas da rota escolhida em 6 segundos" onClick={() => onNoclipFlank(selectedLane)} />
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Rota de cada lutador */}
                    <div className="p-3 border-b border-stone-700">
                        <div className="text-[11px] font-bold text-stone-400 flex items-center gap-1.5">
                            <Shield className="w-3.5 h-3.5 text-emerald-400" /> Heróis e Membros da Guilda
                        </div>
                        <p className="text-[10px] text-stone-400 mb-1.5">Quem troca de rota recua até perto da base. Com poder sobrando na rota, um membro protege sozinho o aliado mais ferido.</p>
                        <div className="space-y-1">
                            {alliedFighters.map(hero => {
                                const hpPct = Math.round((hero.hp / hero.maxHp) * 100);
                                const guarded = battleState.units.find(u => u.id === hero.protectingId);
                                return (
                                    <div key={hero.id} className="bg-stone-950 border border-stone-700 rounded px-1.5 py-1 flex items-center gap-2 text-[11px]">
                                        <span className="text-base"><UiIcon glyph={hero.avatar} size={18} /></span>
                                        <span className="flex-1 min-w-0 font-bold text-stone-200">
                                            <span className="block truncate" title={hero.name}>{hero.name}</span>
                                            {guarded && <span className="block truncate text-[10px] font-normal text-emerald-400">Protege {guarded.name}</span>}
                                        </span>
                                        {hero.isCarrier && <Flag size={12} className="text-yellow-400 shrink-0" aria-label="Portador da bandeira" />}
                                        <span className={`text-[10px] tabular-nums shrink-0 ${hero.isDead ? 'text-red-400' : hpPct < 35 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                                            {hero.isDead ? `Volta em ${Math.ceil(hero.respawnTimer)}s` : `${hpPct}%`}
                                        </span>
                                        <select
                                            aria-label={`Rota de ${hero.name}`}
                                            value={hero.lane}
                                            disabled={hero.isCarrier || (hero.noclipTimer ?? 0) > 0}
                                            onChange={e => onSetLane(hero.id, e.target.value as MobaLane)}
                                            className="bg-stone-900 border border-stone-700 rounded px-1 py-0.5 text-[11px] text-stone-200 focus:border-amber-600 outline-none disabled:text-stone-500"
                                        >
                                            {lanes.map(l => <option key={l.id} value={l.id}>{LANE_NAMES[l.id]}</option>)}
                                        </select>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* War Logs em Tempo Real */}
                    <div className="p-3">
                        <div className="text-[11px] font-bold text-stone-400 mb-1.5 flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5 text-stone-200" /> Relatório de Batalha
                        </div>
                        <div
                            className="max-h-48 overflow-y-auto space-y-1.5 pr-1 tabular-nums text-[11px]"
                        >
                            {battleState.warLogs.map(log => {
                                const colorClass = log.type === 'achievement'
                                    ? 'text-yellow-400 bg-stone-900 border-stone-700'
                                    : log.type === 'success'
                                        ? 'text-emerald-400 bg-stone-900 border-stone-700'
                                        : log.type === 'danger'
                                            ? 'text-red-400 bg-red-950 border-red-800'
                                            : 'text-stone-400 bg-stone-950 border-stone-700';

                                return (
                                    <div
                                        key={log.id}
                                        className={`p-1.5 rounded border text-[10px] leading-relaxed ${colorClass}`}
                                    >
                                        {log.message}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Overlay de Fim de Batalha (Vitória ou Derrota) */}
            {!battleState.battleActive && battleState.winner && (
                <div className="absolute inset-0 z-50 bg-stone-950 flex items-center justify-center p-6">
                    <div className="bg-stone-900 border-2 rounded max-w-md w-full p-6 text-center space-y-4 border-stone-700">
                        {battleState.winner === 'allied' ? (
                            <>
                                <div className="w-16 h-16 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-4xl mx-auto">
                                    <Trophy size={24} aria-hidden />
                                </div>
                                <h3 className="text-2xl font-bold text-emerald-400">
                                    VITÓRIA GLORIOSA!
                                </h3>
                                <p className="text-sm text-stone-300">
                                    Sua guilda triunfou no campo de batalha! O território{' '}
                                    <span className="font-bold text-yellow-400">{battleState.territoryName}</span> {battleState.mode === 'defense' ? 'continua seu.' : 'foi conquistado e incorporado ao seu império!'}
                                </p>
                                <div className="bg-stone-800 p-3 rounded border border-stone-700 flex justify-around text-xs tabular-nums">
                                    <div>
                                        <div className="text-stone-400">Placar Final</div>
                                        <div className="text-emerald-400 font-bold text-base">
                                            {battleState.alliedScore} vs {battleState.rivalScore}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-stone-400">Dificuldade</div>
                                        <div className="text-yellow-400 font-bold text-base">
                                            {formatNumber(battleState.territoryDifficulty)}
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="w-16 h-16 rounded bg-red-950 border border-red-800 flex items-center justify-center text-4xl mx-auto">
                                    <Skull size={20} aria-hidden />
                                </div>
                                <h3 className="text-2xl font-bold text-red-400">
                                    DERROTA NO CONFRONTO
                                </h3>
                                <p className="text-sm text-stone-300">
                                    <span className="font-bold text-red-400">{battleState.rivalGuildName}</span>{' '}
                                    {battleState.mode === 'defense'
                                        ? `tomou ${battleState.territoryName}. Você pode reconquistar o território no mapa.`
                                        : 'defendeu suas posições com sucesso. Reorganize seus heróis e tente novamente!'}
                                </p>
                            </>
                        )}

                        <button
                            onClick={onReturnToMap}
                            className="w-full py-3 bg-amber-600 hover:bg-amber-500 rounded font-bold text-stone-950 transition-colors flex items-center justify-center gap-2 text-sm"
                        >
                            <Award className="w-4 h-4" /> Retornar ao Mapa de Conquista
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
