import React, { useMemo, useState } from 'react';
import { Trophy, X, Crown, Medal, Shield, Swords, Castle, TrendingUp, ChevronDown, ChevronUp } from 'lucide-react';
import type { CombatPowerReport } from '../../engine/powerCalculator';
import {
    buildWorldRankingBoard,
    type WorldRankCategory,
    type WorldRankParticipant
} from '../../engine/worldRank';
import { formatNumber } from '../../utils';

interface LeaderboardModalProps {
    isOpen: boolean;
    onClose: () => void;
    entries: WorldRankParticipant[];
    currentPower: number;
    combatPowerReport?: CombatPowerReport;
    playerTowerFloor?: number;
    playerLevel?: number;
    playerGuildName?: string;
    embedded?: boolean;
}

const CATEGORY_LABELS: Record<WorldRankCategory, { label: string; suffix: string }> = {
    power: { label: 'Poder', suffix: 'POD' },
    tower: { label: 'Torre', suffix: 'Andar' },
    level: { label: 'Nível', suffix: 'Nv.' }
};

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
    isOpen,
    onClose,
    entries,
    currentPower,
    combatPowerReport,
    playerTowerFloor = 1,
    playerLevel = 1,
    playerGuildName,
    embedded = false
}) => {
    const [category, setCategory] = useState<WorldRankCategory>('power');
    const [onlyMyLeague, setOnlyMyLeague] = useState(false);
    const [showBreakdown, setShowBreakdown] = useState(false);

    const baseBoard = useMemo(
        () => buildWorldRankingBoard(
            entries,
            {
                id: 'player',
                name: 'Você',
                avatar: 'V',
                power: currentPower,
                towerFloor: playerTowerFloor,
                level: playerLevel,
                guild: playerGuildName || 'Sua Guilda'
            },
            category,
            'all'
        ),
        [entries, currentPower, playerTowerFloor, playerLevel, playerGuildName, category]
    );

    const board = useMemo(
        () => onlyMyLeague
            ? {
                ...baseBoard,
                rows: baseBoard.rows.filter(r => r.league.id === baseBoard.playerLeague.league.id)
            }
            : baseBoard,
        [baseBoard, onlyMyLeague]
    );

    if (!isOpen) return null;

    const { playerLeague, playerRow, nextRival } = board;
    const { league, division, nextLeague, progressPercent, powerToNextLeague } = playerLeague;

    const renderRankBadge = (rank: number) => {
        if (rank === 1) return <Crown className="text-amber-400" size={18} aria-hidden />;
        if (rank === 2) return <Medal className="text-stone-300" size={18} aria-hidden />;
        if (rank === 3) return <Medal className="text-amber-700" size={18} aria-hidden />;
        return <span className="text-stone-400 text-sm font-bold tabular-nums">{rank}</span>;
    };

    const formatMetric = (value: number) => {
        if (category === 'power') return `${formatNumber(value)} POD`;
        if (category === 'tower') return `Andar ${value}`;
        return `Nv. ${value}`;
    };

    const content = (
        <div className={embedded ? 'w-full flex flex-col overflow-hidden' : 'bg-stone-900 border-2 border-stone-700 rounded w-full max-w-2xl max-h-[86vh] flex flex-col overflow-hidden'}>
            {!embedded && (
                <div className="p-4 bg-stone-900 border-b border-stone-700 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded bg-stone-950 border border-stone-700">
                            <Trophy className="text-amber-500" size={20} aria-hidden />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-stone-100 leading-tight">Classificação Mundial</h2>
                            <p className="text-[11px] text-stone-400">
                                Ligas por Poder de Combate • {board.totalParticipants} competidores
                            </p>
                        </div>
                    </div>
                    <button
                        aria-label="Fechar"
                        onClick={onClose}
                        className="p-1.5 rounded bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-300 transition-colors"
                    >
                        <X size={18} aria-hidden />
                    </button>
                </div>
            )}

                {/* Painel da Liga Atual + Próximo Rival */}
                <div className="p-4 bg-stone-950 border-b border-stone-700 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <span
                                data-testid="player-league-badge"
                                className={`px-2.5 py-1 rounded border bg-stone-900 text-xs font-bold ${league.accentClass}`}
                            >
                                {league.name} {division === 'MAX' ? '' : division}
                            </span>
                            <div className="text-xs text-stone-300 font-bold">
                                {formatNumber(currentPower)} POD
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                            <span className="px-2 py-0.5 rounded border border-stone-700 bg-stone-900 text-stone-200">
                                +{Math.round(league.damageBonus * 100)}% Dano
                            </span>
                            <span className="px-2 py-0.5 rounded border border-stone-700 bg-stone-900 text-stone-200">
                                +{Math.round(league.goldBonus * 100)}% Ouro
                            </span>
                            <span className="px-2 py-0.5 rounded border border-stone-700 bg-stone-900 text-stone-200">
                                +{Math.round(league.xpBonus * 100)}% XP
                            </span>
                        </div>
                    </div>

                    {/* Barra de progresso para próxima liga */}
                    <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-stone-400">
                            <span>
                                {nextLeague
                                    ? `Próxima liga: ${nextLeague.name} (faltam ${formatNumber(powerToNextLeague)} POD)`
                                    : 'Liga máxima alcançada'}
                            </span>
                            <span className="font-bold text-stone-200">{Math.round(progressPercent)}%</span>
                        </div>
                        <div className="w-full h-2 bg-stone-900 border border-stone-700 rounded overflow-hidden">
                            <div
                                className="h-full bg-amber-600 transition-all duration-300"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                    </div>

                    {/* Próximo rival e botão de detalhamento de poder */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="text-stone-400">
                            {nextRival ? (
                                <>
                                    Próximo rival: <span className="text-stone-200 font-bold">{nextRival.row.name}</span> (#{nextRival.row.globalRank}) — faltam{' '}
                                    <span className="text-amber-400 font-bold">{formatMetric(nextRival.gap)}</span>
                                </>
                            ) : (
                                <span className="text-amber-400 font-bold">Você lidera o ranking em {CATEGORY_LABELS[category].label}!</span>
                            )}
                        </div>

                        {combatPowerReport && (
                            <button
                                data-testid="toggle-power-breakdown"
                                onClick={() => setShowBreakdown(prev => !prev)}
                                className="px-2.5 py-1 rounded border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-200 font-bold flex items-center gap-1 transition-colors"
                            >
                                <span>Detalhar Poder</span>
                                {showBreakdown ? <ChevronUp size={13} aria-hidden /> : <ChevronDown size={13} aria-hidden />}
                            </button>
                        )}
                    </div>

                    {/* Detalhamento dos 5 pilares de poder */}
                    {showBreakdown && combatPowerReport && (
                        <div data-testid="power-breakdown-panel" className="pt-2 border-t border-stone-800 space-y-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {combatPowerReport.pillars.map(pillar => (
                                    <div key={pillar.id} className="bg-stone-900 border border-stone-800 rounded p-2 space-y-1">
                                        <div className="flex justify-between text-[11px]">
                                            <span className="text-stone-300">{pillar.label}</span>
                                            <span className="text-stone-100 font-bold">
                                                {formatNumber(pillar.value)} ({pillar.share.toFixed(1)}%)
                                            </span>
                                        </div>
                                        <div className="w-full h-1.5 bg-stone-950 rounded overflow-hidden">
                                            <div className="h-full bg-amber-600" style={{ width: `${Math.min(100, pillar.share)}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="text-[10px] text-stone-400 flex justify-between">
                                <span>Multiplicador de Relíquias: x{combatPowerReport.relicBonusMult.toFixed(2)}</span>
                                <span>Multiplicador Global: x{combatPowerReport.globalMultiplier.toFixed(2)}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Abas de categoria + Filtro Minha Liga */}
                <div className="px-4 py-2.5 bg-stone-900 border-b border-stone-700 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-1.5">
                        <button
                            data-testid="rank-tab-power"
                            onClick={() => setCategory('power')}
                            className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                                category === 'power' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                            }`}
                        >
                            <Swords size={13} aria-hidden /> Poder
                        </button>
                        <button
                            data-testid="rank-tab-tower"
                            onClick={() => setCategory('tower')}
                            className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                                category === 'tower' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                            }`}
                        >
                            <Castle size={13} aria-hidden /> Torre
                        </button>
                        <button
                            data-testid="rank-tab-level"
                            onClick={() => setCategory('level')}
                            className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                                category === 'level' ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                            }`}
                        >
                            <TrendingUp size={13} aria-hidden /> Nível
                        </button>
                    </div>

                    <button
                        data-testid="rank-filter-league"
                        onClick={() => setOnlyMyLeague(prev => !prev)}
                        className={`px-3 py-1 rounded text-xs font-bold border flex items-center gap-1.5 transition-colors ${
                            onlyMyLeague
                                ? 'bg-stone-100 text-stone-950 border-stone-100'
                                : 'bg-stone-800 text-stone-300 border-stone-600 hover:bg-stone-700'
                        }`}
                    >
                        <Shield size={13} aria-hidden />
                        {onlyMyLeague ? 'Minha Liga' : 'Todas as Ligas'}
                    </button>
                </div>

                {/* Lista */}
                <div className="flex-1 overflow-y-auto bg-stone-950 divide-y divide-stone-800">
                    {board.rows.map(entry => {
                        const isMe = Boolean(entry.isPlayer);
                        return (
                            <div
                                key={entry.id}
                                data-testid={`rank-row-${entry.id}`}
                                className={`flex items-center gap-3 px-4 py-2.5 ${
                                    isMe ? 'bg-stone-900 border-l-2 border-l-amber-500' : 'hover:bg-stone-900/60'
                                }`}
                            >
                                <div className="w-8 flex items-center justify-center shrink-0">
                                    {renderRankBadge(entry.globalRank)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className={`font-bold text-sm truncate ${isMe ? 'text-amber-400' : 'text-stone-100'}`}>
                                            {entry.name} {isMe && '(Você)'}
                                        </span>
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded border bg-stone-900 font-bold shrink-0 ${entry.league.accentClass}`}>
                                            {entry.league.name} {entry.division === 'MAX' ? '' : entry.division}
                                        </span>
                                    </div>
                                    <div className="text-[11px] text-stone-400 truncate">
                                        {entry.guild || 'Independente'} • Andar {entry.towerFloor ?? 1} • Nv. {entry.level ?? 1}
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <div className="text-sm font-bold text-stone-100">
                                        {formatMetric(entry.metricValue)}
                                    </div>
                                    <div className="text-[10px] text-stone-400">
                                        Liga #{entry.leagueRank}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Rodapé */}
                <div className="px-4 py-3 bg-stone-900 border-t border-stone-700 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-stone-400">
                        Rank Global: <strong className="text-amber-400 text-sm">#{playerRow.globalRank}</strong>
                    </span>
                    <span className="text-stone-400">
                        Posição na Liga {league.name}: <strong className="text-stone-100 text-sm">#{playerRow.leagueRank}</strong>
                    </span>
                </div>
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="book" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 tabular-nums">
            {content}
        </div>
    );
};
