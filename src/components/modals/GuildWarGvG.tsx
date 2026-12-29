import { useRef } from 'react';
import { Sword, Lock, Zap, Target, Heart, Activity } from 'lucide-react';
import type { GvGWarState } from '../../engine/guildWar';
import type { TownEvent } from '../../engine/types';
import { formatNumber } from '../../utils';

interface GuildWarGvGProps {
    isLeader: boolean;
    gvgWarState?: GvGWarState | null;
    onStartGvG?: () => void;
    onPlayerGvGAttack?: (towerId: string) => void;
    patronDeity?: string | null;
    activeEvent?: TownEvent | null;
}

export function GuildWarGvG({
    isLeader,
    gvgWarState,
    onStartGvG,
    onPlayerGvGAttack,
    patronDeity,
    activeEvent
}: GuildWarGvGProps) {
    const gvgLogRef = useRef<HTMLDivElement>(null);

    const modifiersPanel = (
        <div className="bg-stone-950 border-b border-stone-700 p-3 flex flex-wrap gap-4 items-center justify-center shrink-0 text-xs select-none">
            <div className="text-stone-400 font-bold text-[10px] mr-1 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-stone-300" /> Influência Local & Panteão:
            </div>
            
            {/* Aurelius Modifier */}
            <div className={`flex items-center gap-2.5 px-3 py-1.5 rounded border transition-colors ${
                patronDeity === 'aurelius' 
                    ? 'bg-stone-900 border-stone-700 text-stone-200' 
                    : 'bg-stone-900 border-stone-700 text-stone-400'
            }`}>
                <div>
                    <div className="font-bold">Aurelius Padroeiro</div>
                    <div className="text-[10px] opacity-80">Bombardeio +20% Dano</div>
                </div>
            </div>

            {/* Festival Modifier */}
            <div className={`flex items-center gap-2.5 px-3 py-1.5 rounded border transition-colors ${
                activeEvent?.type === 'festival'
                    ? 'bg-stone-900 border-stone-700 text-emerald-400'
                    : 'bg-stone-900 border-stone-700 text-stone-400'
            }`}>
                <div>
                    <div className="font-bold">Festival Ativo</div>
                    <div className="text-[10px] opacity-80">Moral Tropas +15% Ataque</div>
                </div>
            </div>

            {/* Crisis/Raid Modifier */}
            <div className={`flex items-center gap-2.5 px-3 py-1.5 rounded border transition-colors ${
                (activeEvent?.type === 'crisis' || activeEvent?.type === 'raid')
                    ? 'bg-red-950 border-red-800 text-red-400'
                    : 'bg-stone-900 border-stone-700 text-stone-400'
            }`}>
                <div>
                    <div className="font-bold">Vila sob Ataque</div>
                    <div className="text-[10px] opacity-80">Torres -10% Defesa</div>
                </div>
            </div>
        </div>
    );

    if (!isLeader) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <Lock className="w-16 h-16 text-stone-300 mb-4" />
                <h3 className="text-xl font-bold text-stone-100 mb-2">GvG Bloqueado</h3>
                <p className="text-stone-400 max-w-md">
                    Forme o <span className="text-stone-200 font-bold">exército da guilda</span> para participar de guerras.
                </p>
            </div>
        );
    }

    if (!gvgWarState || !gvgWarState.warActive) {
        // Show start war screen or results
        const hasResults = gvgWarState && !gvgWarState.warActive;
        return (
            <div className="flex-1 flex flex-col overflow-hidden bg-stone-900">
                {modifiersPanel}
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-6 overflow-y-auto">
                    {hasResults && gvgWarState && (
                        <div className="bg-stone-800 border border-stone-700 rounded p-6 w-full max-w-md space-y-3">
                            <h3 className="text-xl font-bold text-stone-100">
                                {gvgWarState.playerScore > gvgWarState.rivalScore ? 'Última Guerra: Vitória!' : 'Última Guerra: Derrota'}
                            </h3>
                            <div className="flex justify-between items-center text-lg">
                                <span className="text-emerald-400 font-bold">{gvgWarState.playerGuildName}</span>
                                <span className="text-3xl font-bold text-stone-100">
                                    {gvgWarState.playerScore} <span className="text-stone-400 text-lg">vs</span> {gvgWarState.rivalScore}
                                </span>
                                <span className="text-red-400 font-bold">{gvgWarState.rivalGuildName}</span>
                            </div>
                            <div className="text-xs text-stone-400">Torres destruídas: {gvgWarState.towers.filter(t => t.destroyed).length}/5</div>
                        </div>
                    )}
                    <div className="space-y-3">
                        <Sword className="w-16 h-16 text-stone-300 mx-auto" />
                        <h3 className="text-xl font-bold text-stone-100">Guilda vs Guilda</h3>
                        <p className="text-stone-400 max-w-sm text-sm">
                            Inicie uma guerra contra uma guilda rival. Seus aliados bots lutarão automaticamente,
                            mas você tem <span className="text-yellow-400 font-bold">3 ataques manuais</span> para causar dano bônus!
                        </p>
                        <button
                            onClick={() => onStartGvG?.()}
                            className="px-8 py-3 bg-red-700 hover:bg-red-600 rounded font-bold text-stone-100 text-lg transition-colors flex items-center gap-2 mx-auto"
                        >
                            <Sword className="w-5 h-5" /> Iniciar Guerra
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Active war view
    const totalPlayerMax = gvgWarState.playerScore + gvgWarState.rivalScore || 1;
    const playerBarPct = Math.max(5, (gvgWarState.playerScore / totalPlayerMax) * 100);
    const towerDestroyedCount = gvgWarState.towers.filter(t => t.destroyed).length;

    return (
        <div className="flex-1 flex flex-col overflow-hidden bg-stone-900">
            {modifiersPanel}
            {/* Scoreboard */}
            <div className="p-4 border-b border-stone-700 shrink-0 space-y-3">
                <div className="flex justify-between items-center">
                    <div className="text-left">
                        <div className="text-xs text-stone-400">Sua Guilda</div>
                        <div className="text-lg font-bold text-emerald-400">{gvgWarState.playerGuildName}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-stone-100">
                            {gvgWarState.playerScore} <span className="text-stone-400 text-lg mx-1">vs</span> {gvgWarState.rivalScore}
                        </div>
                        <div className="text-[10px] text-stone-400 mt-1">Rodada {gvgWarState.tickCount}/60</div>
                    </div>
                    <div className="text-right">
                        <div className="text-xs text-stone-400">Guilda Rival</div>
                        <div className="text-lg font-bold text-red-400">{gvgWarState.rivalGuildName}</div>
                    </div>
                </div>
                {/* Score bar */}
                <div className="w-full h-3 bg-red-950 rounded overflow-hidden">
                    <div
                        className="h-full bg-emerald-500 rounded transition-all duration-500"
                        style={{ width: `${playerBarPct}%` }}
                    />
                </div>
                {/* Attack counter */}
                <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2 text-yellow-400">
                        <Zap className="w-4 h-4" />
                        <span className="font-bold">Ataques: {gvgWarState.playerAttacksLeft}/3</span>
                    </div>
                    <div className="text-stone-400 text-xs">
                        Torres destruídas: <span className="text-stone-200 font-bold">{towerDestroyedCount}/5</span>
                    </div>
                </div>
            </div>

            {/* Towers + Logs */}
            <div className="flex flex-1 overflow-hidden">
                {/* Towers Grid */}
                <div className="flex-1 p-4 overflow-y-auto space-y-3">
                    <div className="text-xs text-stone-400 font-bold mb-2 flex items-center gap-2">
                        <Target className="w-4 h-4 text-red-400" /> Torres Inimigas
                    </div>
                    {gvgWarState.towers.map((tower) => {
                        const hpPct = (tower.hp / tower.maxHp) * 100;
                        const hpColor = hpPct > 60 ? 'bg-emerald-500' : hpPct > 30 ? 'bg-yellow-500' : 'bg-red-500';

                        return (
                            <div
                                key={tower.id}
                                className={`rounded border p-3 transition-colors ${tower.destroyed
                                    ? 'bg-stone-900 border-stone-700 opacity-50'
                                    : 'bg-stone-800 border-stone-700 hover:border-stone-500'
                                    }`}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl">{tower.destroyed ? '🏚️' : '🏰'}</span>
                                        <div>
                                            <div className={`font-bold text-sm ${tower.destroyed ? 'text-stone-400 line-through' : 'text-stone-100'}`}>
                                                {tower.name}
                                            </div>
                                            <div className="text-[10px] text-stone-400 flex items-center gap-1">
                                                <span className="text-lg">{tower.defenderAvatar}</span>
                                                {tower.defenderName} — Poder {formatNumber(tower.defenderPower)}
                                            </div>
                                        </div>
                                    </div>
                                    {!tower.destroyed && (
                                        <button
                                            onClick={() => onPlayerGvGAttack?.(tower.id)}
                                            disabled={gvgWarState.playerAttacksLeft <= 0}
                                            className={`px-4 py-2 rounded text-xs font-bold transition-colors flex items-center gap-1
                                                ${gvgWarState.playerAttacksLeft > 0
                                                    ? 'bg-red-700 hover:bg-red-600 text-stone-100'
                                                    : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                                }`}
                                        >
                                            <Sword className="w-3 h-3" /> Atacar
                                        </button>
                                    )}
                                </div>
                                {/* HP Bar */}
                                {!tower.destroyed ? (
                                    <div className="space-y-1">
                                        <div className="flex justify-between text-[10px]">
                                            <span className="text-stone-400 flex items-center gap-1"><Heart className="w-3 h-3 text-red-400" /> HP</span>
                                            <span className="text-stone-300">{formatNumber(tower.hp)} / {formatNumber(tower.maxHp)}</span>
                                        </div>
                                        <div className="w-full h-2 bg-stone-700 rounded overflow-hidden">
                                            <div
                                                className={`h-full ${hpColor} rounded transition-colors duration-300`}
                                                style={{ width: `${hpPct}%` }}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center text-xs text-red-400 font-bold py-1">DESTRUÍDA</div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* War Logs Panel */}
                <div className="w-72 border-l border-stone-700 bg-stone-900 flex flex-col shrink-0">
                    <div className="p-3 border-b border-stone-700 text-xs text-stone-400 font-bold flex items-center gap-2">
                        <Activity className="w-4 h-4 text-stone-200" /> Relatório de Guerra
                    </div>
                    <div ref={gvgLogRef} className="flex-1 overflow-y-auto p-2 space-y-1.5">
                        {gvgWarState.warLogs.map((log, idx) => {
                            const logColor = log.type === 'achievement' ? 'text-yellow-400'
                                : log.type === 'success' ? 'text-emerald-400'
                                    : log.type === 'danger' ? 'text-red-400'
                                        : 'text-stone-400';
                            return (
                                <div key={idx} className={`text-[11px] ${logColor} leading-tight py-1 px-2 rounded bg-stone-800`}>
                                    {log.message}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
