import { useState, useRef, useEffect } from 'react';
import { Sword, Shield, Flag, Zap, Heart, Flame, Activity, Target, Award, Trophy, Skull, Dna, DoorOpen, Milk } from 'lucide-react';
import type {
    GuildWarMobaState,
    MobaTacticalStance,
    MobaCommanderAbilities,
    MobaLane
} from '../../engine/guildWarMoba';
import { formatNumber } from '../../utils';

interface GuildWarMobaBattleProps {
    battleState: GuildWarMobaState;
    onSetStance: (stance: MobaTacticalStance) => void;
    onUseAbility: (abilityId: keyof MobaCommanderAbilities, options?: { targetLane?: MobaLane; entityId?: any; isScout?: boolean }) => void;
    onManualStrike: (targetId: string) => void;
    onReturnToMap: () => void;
    partyPower: number;
    liminalFluid?: number;
    containedEntities?: any[];
    onSummonEntity?: (entityId: any, lane: MobaLane) => void;
    onNoclipFlank?: (lane?: MobaLane) => void;
    onAlmondSurge?: () => void;
}

export function GuildWarMobaBattle({
    battleState,
    onSetStance,
    onUseAbility,
    onManualStrike,
    onReturnToMap,
    partyPower,
    liminalFluid,
    containedEntities = [],
    onSummonEntity,
    onNoclipFlank,
    onAlmondSurge
}: GuildWarMobaBattleProps) {
    const [selectedLane, setSelectedLane] = useState<MobaLane>('mid');
    const [selectedEntity, setSelectedEntity] = useState<'smiler' | 'hound' | 'skin_stealer' | 'partygoer'>('smiler');
    const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
    const logContainerRef = useRef<HTMLDivElement>(null);

    // Auto-scroll nos logs
    useEffect(() => {
        if (logContainerRef.current) {
            logContainerRef.current.scrollTop = 0;
        }
    }, [battleState.warLogs]);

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
                <div className="flex justify-between items-center px-4">
                    {/* Aliados */}
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-xl">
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
                            <span>Tempo: {battleState.tickCount}s</span>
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
                                        {flagCarrier.avatar} {flagCarrier.name} ({flagCarrier.side === 'allied' ? 'Aliado' : 'Rival'}) levando à base ({flagCarrier.position.toFixed(0)}%)!
                                    </span>
                                </div>
                            )}
                            {battleState.flag.status === 'dropped' && (
                                <div className="flex items-center gap-1.5 text-stone-200 bg-stone-900 border-stone-700 px-2 py-0.5 rounded">
                                    <Flame className="w-3.5 h-3.5 text-stone-200" />
                                    <span>Bandeira Caída no {battleState.flag.lane.toUpperCase()} ({battleState.flag.position.toFixed(0)}%)! Resgate rápido!</span>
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
                    <div className="flex items-center gap-3 text-right">
                        <div>
                            <div className="text-xs text-red-400 font-bold">
                                {battleState.rivalGuildName}
                            </div>
                            <div className="text-2xl font-bold text-red-400 tabular-nums">
                                {formatNumber(battleState.rivalScore)}
                            </div>
                        </div>
                        <div className="w-10 h-10 rounded bg-red-950 border border-red-800 flex items-center justify-center text-xl">
                            <Skull size={20} aria-hidden />
                        </div>
                    </div>
                </div>

                {/* Barra de Domínio da Arena */}
                <div className="w-full h-2 bg-red-950 rounded overflow-hidden border border-stone-700">
                    <div
                        className="h-full bg-emerald-500 transition-all duration-300 rounded"
                        style={{ width: `${alliedScorePct}%` }}
                    />
                </div>
            </div>

            {/* Main Arena: 3 Rotas do MOBA + CTF */}
            <div className="flex-1 flex overflow-hidden">
                {/* Visualizador do Campo de Batalha */}
                <div className="flex-1 flex flex-col justify-around p-4 gap-4 bg-stone-900 overflow-y-auto">
                    {lanes.map(lane => {
                        const laneUnits = battleState.units.filter(u => !u.isDead && u.lane === lane.id);
                        const laneTowers = battleState.towers.filter(t => t.lane === lane.id || (t.isNexus && lane.id === 'mid'));
                        const isSelectedLane = selectedLane === lane.id;

                        const alliedTower = laneTowers.find(t => t.side === 'allied' && !t.isNexus);
                        const rivalTower = laneTowers.find(t => t.side === 'rival' && !t.isNexus);
                        const alliedNexus = lane.id === 'mid' ? laneTowers.find(t => t.side === 'allied' && t.isNexus) : null;
                        const rivalNexus = lane.id === 'mid' ? laneTowers.find(t => t.side === 'rival' && t.isNexus) : null;

                        return (
                            <div
                                key={lane.id}
                                onClick={() => setSelectedLane(lane.id)}
                                className={`relative rounded border p-3.5 transition-colors cursor-pointer ${isSelectedLane
                                    ? 'bg-stone-900 border-stone-700'
                                    : 'bg-stone-900 border-stone-700 hover:border-stone-700'
                                    }`}
                            >
                                {/* Nome da Rota & Indicadores */}
                                <div className="flex justify-between items-center text-xs mb-2">
                                    <div className="flex items-center gap-1.5 font-bold text-stone-300">
                                        <span>{lane.label}</span>
                                        {isSelectedLane && (
                                            <span className="text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded border border-stone-700 tabular-nums">
                                                Foco Alvo
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-[10px] text-stone-400 tabular-nums">
                                        Aliados: {laneUnits.filter(u => u.side === 'allied').length} | Rivais: {laneUnits.filter(u => u.side === 'rival').length}
                                    </div>
                                </div>

                                {/* Pista da Rota com Trilhos (0% a 100%) */}
                                <div className="relative h-16 bg-stone-950 rounded border border-stone-700 overflow-hidden flex items-center px-6">
                                    {/* Linha de marcha */}
                                    <div className="absolute inset-x-0 h-1 bg-stone-700" />

                                    {/* Base / Nexus Aliado (apenas no Mid, em pos 0%) */}
                                    {alliedNexus && (
                                        <div
                                            onClick={(e) => { e.stopPropagation(); setSelectedTargetId(alliedNexus.id); }}
                                            className="absolute left-1 z-20 flex flex-col items-center"
                                        >
                                            <div className="text-xl">🏛️</div>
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
                                            <div className="text-lg">{alliedTower.destroyed ? '🏚️' : '🏰'}</div>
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
                                                <span className="text-sm">⚜️</span>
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
                                            <div className="text-base">🚩</div>
                                            <div className="text-[10px] bg-stone-900 text-yellow-200 px-1 rounded font-bold">No Chão</div>
                                        </div>
                                    )}

                                    {/* Torre Rival da Rota (pos ~75%) */}
                                    {rivalTower && (
                                        <div
                                            onClick={(e) => { e.stopPropagation(); setSelectedTargetId(rivalTower.id); }}
                                            className={`absolute left-[75%] z-20 flex flex-col items-center transition-colors cursor-pointer ${rivalTower.destroyed ? 'opacity-30' : ''
                                                } ${selectedTargetId === rivalTower.id ? 'ring-2 ring-red-500 rounded p-0.5' : ''}`}
                                        >
                                            <div className="text-lg">{rivalTower.destroyed ? '🏚️' : '🏰'}</div>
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
                                            onClick={(e) => { e.stopPropagation(); setSelectedTargetId(rivalNexus.id); }}
                                            className={`absolute right-1 z-20 flex flex-col items-center cursor-pointer ${selectedTargetId === rivalNexus.id ? 'ring-2 ring-red-500 rounded p-0.5' : ''
                                                }`}
                                        >
                                            <div className="text-xl">🏯</div>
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
                                    {laneUnits.map((unit, index) => {
                                        const isAlly = unit.side === 'allied';
                                        const isTarget = selectedTargetId === unit.id;
                                        const hpPct = Math.round((unit.hp / unit.maxHp) * 100);

                                        return (
                                            <div
                                                key={unit.id}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (!isAlly) setSelectedTargetId(unit.id);
                                                }}
                                                className={`absolute -translate-x-1/2 z-30 flex flex-col items-center transition-all duration-300 ${!isAlly ? 'cursor-pointer' : ''
                                                    } ${isTarget ? 'scale-125 ring-2 ring-yellow-400 rounded' : ''}`}
                                                style={{ left: `${unit.position}%`, marginTop: ((index % 3) - 1) * 14 }}
                                            >
                                                {/* Indicador de Bandeira no Portador */}
                                                {unit.isCarrier && (
                                                    <div className="absolute -top-4 text-xs">
                                                        🚩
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
                                                    {unit.avatar}
                                                </div>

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
                <div className="w-80 bg-stone-900 border-l border-stone-700 flex flex-col shrink-0">
                    {/* Lista dos Heróis da Party em Tempo Real */}
                    <div className="p-3 border-b border-stone-700">
                        <div className="text-[11px] font-bold text-stone-400 mb-2 flex items-center gap-1.5">
                            <Shield className="w-3.5 h-3.5 text-emerald-400" /> Heróis e Membros da Guilda
                        </div>
                        <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                            {alliedFighters.map(hero => {
                                const hpPct = Math.round((hero.hp / hero.maxHp) * 100);
                                return (
                                    <div
                                        key={hero.id}
                                        className="bg-stone-950 border border-stone-700 rounded p-1.5 flex items-center justify-between text-xs"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="text-base">{hero.avatar}</span>
                                            <div>
                                                <div className="font-bold text-stone-200 text-[11px] flex items-center gap-1">
                                                    <span>{hero.name}</span>
                                                    {hero.isCarrier && <Flag size={12} className="text-yellow-400" aria-label="Portador da bandeira" />}
                                                </div>
                                                <div className="text-[10px] text-stone-400 tabular-nums">
                                                    {hero.type === 'guild_bot' ? 'Membro • ' : ''}Rota {hero.lane.toUpperCase()} • {formatNumber(hero.attack)} de ataque
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            {hero.isDead ? (
                                                <span className="text-[10px] text-red-400 tabular-nums font-bold">
                                                    Volta em {hero.respawnTimer}s
                                                </span>
                                            ) : (
                                                <div className="space-y-0.5">
                                                    <span className="text-[10px] tabular-nums text-emerald-400">{hpPct}%</span>
                                                    <div className="w-12 h-1 bg-stone-800 rounded overflow-hidden">
                                                        <div
                                                            className="h-full bg-emerald-500"
                                                            style={{ width: `${hpPct}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Posturas Táticas */}
                    <div className="p-3 border-b border-stone-700">
                        <div className="text-[11px] font-bold text-stone-400 mb-2 flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5 text-stone-200" /> Comando Tático
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                            {[
                                { id: 'push' as const, label: 'Avançar' },
                                { id: 'flag' as const, label: 'Bandeira' },
                                { id: 'defend' as const, label: 'Defender' }
                            ].map(stance => (
                                <button
                                    key={stance.id}
                                    onClick={() => onSetStance(stance.id)}
                                    className={`py-1.5 px-2 rounded text-xs font-bold transition-colors flex flex-col items-center justify-center gap-0.5 border ${battleState.activeStance === stance.id
                                        ? 'bg-amber-600 text-stone-950 border-amber-500'
                                        : 'bg-stone-800 text-stone-400 border-stone-700 hover:text-stone-100 hover:bg-stone-800'
                                        }`}
                                >
                                    <span className="text-[10px]">{stance.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Habilidades do Comandante & Ataque Manual */}
                    <div className="p-3 border-b border-stone-700 space-y-2">
                        <div className="text-[11px] font-bold text-stone-400 flex items-center justify-between">
                            <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-yellow-400" /> Habilidades</span>
                            <span className="text-[10px] text-yellow-400 tabular-nums">Golpes: {battleState.playerStrikesLeft}/3</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                            {/* Bombardeio */}
                            <button
                                onClick={() => onUseAbility('tactical_bombard', { targetLane: selectedLane })}
                                disabled={battleState.abilities.tactical_bombard.cooldown > 0}
                                className={`p-1.5 rounded border text-left flex flex-col items-center justify-center transition-colors ${battleState.abilities.tactical_bombard.cooldown === 0
                                    ? 'bg-red-950 border-red-600 hover:bg-red-950 text-red-200'
                                    : 'bg-stone-800 border-stone-700 text-stone-500 cursor-not-allowed opacity-60'
                                    }`}
                            >
                                <Flame size={16} aria-hidden />
                                <span className="text-[10px] font-bold">Bombardeio</span>
                                <span className="text-[10px] tabular-nums text-stone-400">
                                    {battleState.abilities.tactical_bombard.cooldown === 0 ? 'Pronto' : `${battleState.abilities.tactical_bombard.cooldown}s`}
                                </span>
                            </button>

                            {/* Grito de Guerra */}
                            <button
                                onClick={() => onUseAbility('battle_cry')}
                                disabled={battleState.abilities.battle_cry.cooldown > 0}
                                className={`p-1.5 rounded border text-left flex flex-col items-center justify-center transition-colors ${battleState.abilities.battle_cry.cooldown === 0
                                    ? 'bg-stone-900 border-amber-600 hover:bg-stone-800 text-stone-200'
                                    : 'bg-stone-800 border-stone-700 text-stone-500 cursor-not-allowed opacity-60'
                                    }`}
                            >
                                <Zap size={16} aria-hidden />
                                <span className="text-[10px] font-bold">Grito Guerra</span>
                                <span className="text-[10px] tabular-nums text-stone-400">
                                    {battleState.abilities.battle_cry.cooldown === 0 ? 'Pronto' : `${battleState.abilities.battle_cry.cooldown}s`}
                                </span>
                            </button>

                            {/* Cura */}
                            <button
                                onClick={() => onUseAbility('emergency_heal')}
                                disabled={battleState.abilities.emergency_heal.cooldown > 0}
                                className={`p-1.5 rounded border text-left flex flex-col items-center justify-center transition-colors ${battleState.abilities.emergency_heal.cooldown === 0
                                    ? 'bg-stone-900 border-emerald-600 hover:bg-stone-800 text-emerald-200'
                                    : 'bg-stone-800 border-stone-700 text-stone-500 cursor-not-allowed opacity-60'
                                    }`}
                            >
                                <Heart size={16} aria-hidden />
                                <span className="text-[10px] font-bold">Cura Total</span>
                                <span className="text-[10px] tabular-nums text-stone-400">
                                    {battleState.abilities.emergency_heal.cooldown === 0 ? 'Pronto' : `${battleState.abilities.emergency_heal.cooldown}s`}
                                </span>
                            </button>
                        </div>

                        {/* Armas Liminares das Backrooms (M.E.G.) */}
                        <div className="pt-2 border-t border-stone-700 space-y-1.5">
                            <div className="text-[10px] font-bold text-stone-200 flex items-center justify-between">
                                <span className="flex items-center gap-1">Armas Liminares M.E.G.</span>
                                {liminalFluid !== undefined && (
                                    <span className="text-[10px] text-stone-200 tabular-nums">{liminalFluid} Fluidos</span>
                                )}
                            </div>

                            {/* Seletor Rápido de Entidade */}
                            <div className="grid grid-cols-4 gap-1">
                                {[
                                    { id: 'smiler' as const, name: 'Smiler', title: 'Cega torres da rota' },
                                    { id: 'hound' as const, name: 'Hound', title: 'Caça o portador da bandeira' },
                                    { id: 'skin_stealer' as const, name: 'Stealer', title: 'Avanço invisível até o Nexus' },
                                    { id: 'partygoer' as const, name: 'Party', title: 'Caos e bônus de score' }
                                ].map(ent => (
                                    <button
                                        key={ent.id}
                                        type="button"
                                        onClick={() => setSelectedEntity(ent.id)}
                                        className={`py-1 px-1 rounded border text-center transition-colors ${selectedEntity === ent.id
                                            ? 'bg-stone-900 text-stone-100 border-amber-600'
                                            : 'bg-stone-800 text-stone-400 border-stone-700 hover:text-stone-100 hover:bg-stone-800'
                                            }`}
                                        title={ent.title}
                                    >
                                        <div className="text-[10px] font-bold truncate">{ent.name}</div>
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-3 gap-1.5">
                                {/* Botão Invocar Entidade */}
                                <button
                                    type="button"
                                    data-testid="moba-summon-entity-btn"
                                    onClick={() => {
                                        if (onSummonEntity) onSummonEntity(selectedEntity, selectedLane);
                                        else onUseAbility('summon_entity', { targetLane: selectedLane, entityId: selectedEntity } as any);
                                    }}
                                    disabled={(battleState.abilities.summon_entity?.cooldown || 0) > 0 || (liminalFluid !== undefined && liminalFluid < 2)}
                                    className={`p-1.5 rounded border text-left flex flex-col items-center justify-center transition-colors ${(battleState.abilities.summon_entity?.cooldown || 0) === 0 && (liminalFluid === undefined || liminalFluid >= 2)
                                        ? 'bg-stone-900 border-stone-700 hover:bg-stone-800 text-stone-200'
                                        : 'bg-stone-800 border-stone-700 text-stone-500 cursor-not-allowed opacity-60'
                                        }`}
                                >
                                    <Dna size={16} aria-hidden />
                                    <span className="text-[10px] font-bold">Invocar</span>
                                    <span className="text-[10px] tabular-nums text-stone-400">
                                        {(battleState.abilities.summon_entity?.cooldown || 0) === 0 ? 'Pronto' : `${Math.ceil(battleState.abilities.summon_entity?.cooldown || 0)}s`}
                                    </span>
                                </button>

                                {/* Botão Flanco Noclip */}
                                <button
                                    type="button"
                                    data-testid="moba-noclip-flank-btn"
                                    onClick={() => {
                                        if (onNoclipFlank) onNoclipFlank(selectedLane);
                                        else onUseAbility('noclip_flank', { targetLane: selectedLane } as any);
                                    }}
                                    disabled={(battleState.abilities.noclip_flank?.cooldown || 0) > 0}
                                    className={`p-1.5 rounded border text-left flex flex-col items-center justify-center transition-colors ${(battleState.abilities.noclip_flank?.cooldown || 0) === 0
                                        ? 'bg-stone-900 border-stone-700 hover:bg-stone-800 text-stone-200'
                                        : 'bg-stone-800 border-stone-700 text-stone-500 cursor-not-allowed opacity-60'
                                        }`}
                                >
                                    <DoorOpen size={16} aria-hidden />
                                    <span className="text-[10px] font-bold">Túnel Noclip</span>
                                    <span className="text-[10px] tabular-nums text-stone-400">
                                        {(battleState.abilities.noclip_flank?.cooldown || 0) === 0 ? 'Pronto' : `${Math.ceil(battleState.abilities.noclip_flank?.cooldown || 0)}s`}
                                    </span>
                                </button>

                                {/* Botão Cura Liminar */}
                                <button
                                    type="button"
                                    data-testid="moba-almond-surge-btn"
                                    onClick={() => {
                                        if (onAlmondSurge) onAlmondSurge();
                                        else onUseAbility('almond_curative_surge');
                                    }}
                                    disabled={(battleState.abilities.almond_curative_surge?.cooldown || 0) > 0}
                                    className={`p-1.5 rounded border text-left flex flex-col items-center justify-center transition-colors ${(battleState.abilities.almond_curative_surge?.cooldown || 0) === 0
                                        ? 'bg-stone-900 border-stone-700 hover:bg-stone-800 text-stone-200'
                                        : 'bg-stone-800 border-stone-700 text-stone-500 cursor-not-allowed opacity-60'
                                        }`}
                                >
                                    <Milk size={16} aria-hidden />
                                    <span className="text-[10px] font-bold">Cura Amêndoa</span>
                                    <span className="text-[10px] tabular-nums text-stone-400">
                                        {(battleState.abilities.almond_curative_surge?.cooldown || 0) === 0 ? 'Pronto' : `${Math.ceil(battleState.abilities.almond_curative_surge?.cooldown || 0)}s`}
                                    </span>
                                </button>
                            </div>
                        </div>

                        {/* Botão de Ataque Manual */}
                        <button
                            onClick={() => {
                                const targetId = selectedTargetId || 'rival-tower-' + selectedLane;
                                onManualStrike(targetId);
                            }}
                            disabled={battleState.playerStrikesLeft <= 0}
                            className={`w-full py-2 px-3 rounded font-bold text-xs flex items-center justify-center gap-2 transition-colors ${battleState.playerStrikesLeft > 0
                                ? 'bg-red-700 hover:bg-red-600 text-stone-100'
                                : 'bg-stone-800 text-stone-500 border border-stone-700 cursor-not-allowed'
                                }`}
                        >
                            <Sword className="w-3.5 h-3.5" />
                            <span>Golpe Manual do Jogador ({formatNumber(partyPower * 0.85)} de dano)</span>
                        </button>
                    </div>

                    {/* War Logs em Tempo Real */}
                    <div className="flex-1 flex flex-col p-3 overflow-hidden">
                        <div className="text-[11px] font-bold text-stone-400 mb-1.5 flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5 text-stone-200" /> Relatório de Batalha
                        </div>
                        <div
                            ref={logContainerRef}
                            className="flex-1 overflow-y-auto space-y-1.5 pr-1 tabular-nums text-[11px]"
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
