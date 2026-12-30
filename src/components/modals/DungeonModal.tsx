import React, { useCallback, useEffect, useState } from 'react';
import { Shield, Grid, Footprints, Skull, Archive, AlertTriangle, DoorOpen, Lock, Key, X, Flame, Snowflake, Leaf, Eye } from 'lucide-react';
import type { DungeonState } from '../../engine/dungeon';
import type { GridTileType, MoveDirection } from '../../engine/tacticalDungeonGrid';
import {
    EXPEDITION_DAILY_LIMIT, GRID_DEATH_FATIGUE, GRID_FLEE_DAMAGE, GRID_FRAGMENTS_PER_FLOOR, GRID_GOLD_COST,
    GRID_MAX_DEPTH, getEliteForecast, getRemainingEntries, type ExpeditionModes
} from '../../hooks/useExpeditionModes';

interface DungeonModalProps {
    dungeon: DungeonState | null;
    onMove: (dx: number, dy: number) => void;
    onDescend: () => void;
    onExit: () => void;
    onOpenMastery: () => void;
    /** Habilita a aba "Grade Tática" */
    expeditionModes?: ExpeditionModes;
    /** Abre direto na Grade Tática, mesmo sem masmorra ativa */
    tacticalOpen?: boolean;
    onCloseTactical?: () => void;
    /** Renderiza o conteúdo embutido dentro do IncursionsHubModal */
    embedded?: boolean;
}

const TILE_VIEW: Record<GridTileType, { icon: string; label: string; bg: string }> = {
    floor: { icon: '', label: 'Piso', bg: 'bg-stone-800' },
    wall: { icon: '', label: 'Parede', bg: 'bg-stone-600' },
    trap: { icon: '⚠️', label: 'Armadilha', bg: 'bg-stone-900' },
    chest: { icon: '📦', label: 'Baú', bg: 'bg-stone-900' },
    altar: { icon: '⛩️', label: 'Altar', bg: 'bg-stone-900' },
    elite_monster: { icon: '👹', label: 'Guardião', bg: 'bg-red-950' },
    stairs_down: { icon: '🪜', label: 'Escada', bg: 'bg-stone-900' }
};

const ARROW_DIRECTIONS: Record<string, MoveDirection> = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right'
};

const MOVE_BUTTONS: { direction: MoveDirection; icon: string; label: string; cell: string }[] = [
    { direction: 'up', icon: '▲', label: 'Mover para cima', cell: 'col-start-2 row-start-1' },
    { direction: 'left', icon: '◀', label: 'Mover para a esquerda', cell: 'col-start-1 row-start-2' },
    { direction: 'right', icon: '▶', label: 'Mover para a direita', cell: 'col-start-3 row-start-2' },
    { direction: 'down', icon: '▼', label: 'Mover para baixo', cell: 'col-start-2 row-start-3' }
];

/** Montado só com a aba aberta: o listener das setas nasce e morre com ele. */
const TacticalPanel: React.FC<{ modes: ExpeditionModes; onClose: () => void }> = ({ modes, onClose }) => {
    const { moveGrid } = modes;
    const { grid: run, lastReport } = modes.state;

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') return onClose();
            const direction = ARROW_DIRECTIONS[e.key];
            // Só setas: as letras WASD são atalhos globais do App
            if (!direction || e.ctrlKey || e.altKey || e.metaKey) return;
            if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
            e.preventDefault();
            moveGrid(direction);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [moveGrid, onClose]);

    if (!run) {
        const remaining = getRemainingEntries(modes.state, 'grid');
        return (
            <div className="max-w-lg text-center space-y-4 p-4 text-stone-300">
                <h3 className="text-xl font-bold text-stone-100">Grade Tática</h3>
                <p className="text-sm text-stone-400">
                    Explore até {GRID_MAX_DEPTH} andares sob névoa. Ladino ou Assassino desarma armadilhas,
                    Paladino ou Clérigo dobra a cura dos altares e Mago enxerga mais longe.
                </p>
                <ul className="text-sm text-stone-400 text-left list-disc pl-5">
                    <li>Sair pela escada: 100% do saque e +{GRID_FRAGMENTS_PER_FLOOR} Fragmentos de Fenda por andar.</li>
                    <li>Abandonar antes da escada: metade do saque.</li>
                    <li>Equipe derrotada: saque perdido e +{GRID_DEATH_FATIGUE} de fadiga.</li>
                </ul>
                {lastReport?.mode === 'grid' && (
                    <div className="bg-stone-800 border border-stone-700 rounded p-3 text-sm">
                        {lastReport.message} Ouro +{lastReport.gold.toLocaleString()} · Chaves +{lastReport.keys} · Sucata +{lastReport.scraps} · Fragmentos +{lastReport.riftFragments}
                    </div>
                )}
                <button
                    onClick={modes.startGrid}
                    disabled={remaining <= 0}
                    className="bg-amber-600 px-4 py-2 rounded text-stone-950 font-bold hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Iniciar Incursão ({GRID_GOLD_COST.toLocaleString()} Ouro)
                </button>
                <p className="text-xs text-stone-400">Entradas hoje: {remaining}/{EXPEDITION_DAILY_LIMIT}</p>
            </div>
        );
    }

    const { grid } = run;
    const elite = getEliteForecast(grid.depth);
    const blocked = grid.combatTriggered || grid.floorCompleted;

    return (
        <div className="space-y-3 text-stone-200">
            <div className="flex flex-wrap justify-between gap-3 text-sm bg-stone-800 rounded px-3 py-2">
                <span className="font-bold">Andar {grid.depth}/{GRID_MAX_DEPTH}</span>
                <span>Vida {grid.partyHp}/{grid.maxPartyHp}</span>
                <span>Ouro {grid.goldLooted.toLocaleString()}</span>
                <span>Chaves {grid.keysFound}</span>
                <span>Sucata {run.scraps}</span>
            </div>
            <p role="status" className="text-sm text-center text-yellow-200">{run.message}</p>

            <div className="flex flex-wrap items-center justify-center gap-6">
                <div className="grid gap-[1px] bg-stone-700" style={{ gridTemplateColumns: `repeat(${grid.width}, 40px)` }}>
                    {grid.tiles.flat().map(tile => {
                        const isPlayer = grid.playerPosition.x === tile.x && grid.playerPosition.y === tile.y;
                        const view = TILE_VIEW[tile.type];
                        const label = isPlayer ? 'Equipe' : tile.explored ? view.label : 'Névoa';
                        return (
                            <div
                                key={`${tile.x}-${tile.y}`}
                                title={label}
                                aria-label={label}
                                className={`flex items-center justify-center ${tile.explored ? view.bg : 'bg-stone-950'}`}
                                style={{ width: 40, height: 40 }}
                            >
                                {isPlayer
                                    ? <Shield size={24} className="text-stone-200" />
                                    : tile.explored && (!tile.cleared || tile.type === 'stairs_down') && view.icon}
                            </div>
                        );
                    })}
                </div>
                <div className="grid grid-cols-3 gap-1">
                    {MOVE_BUTTONS.map(b => (
                        <button
                            key={b.direction}
                            aria-label={b.label}
                            disabled={blocked}
                            onClick={() => moveGrid(b.direction)}
                            className={`${b.cell} w-12 h-12 rounded bg-stone-700 hover:bg-stone-600 disabled:opacity-40`}
                        >
                            {b.icon}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2 text-sm">
                {grid.combatTriggered && (
                    <>
                        <button onClick={() => modes.resolveGridElite('fight')} className="bg-red-700 px-3 py-2 rounded text-stone-100 hover:bg-red-600">
                            Lutar (~{elite.damage} de dano, +{elite.scraps} Sucata)
                        </button>
                        <button onClick={() => modes.resolveGridElite('flee')} className="bg-stone-700 px-3 py-2 rounded text-stone-100 hover:bg-stone-600">
                            Contornar (-{GRID_FLEE_DAMAGE} de vida, sem saque)
                        </button>
                    </>
                )}
                {grid.floorCompleted && grid.depth < GRID_MAX_DEPTH && (
                    <button onClick={() => modes.descendGrid(grid.depth)} className="bg-amber-600 px-3 py-2 rounded text-stone-950 hover:bg-amber-500">
                        Descer ao Andar {grid.depth + 1}
                    </button>
                )}
                <button
                    onClick={modes.finishGrid}
                    className={`px-3 py-2 rounded text-stone-100 ${grid.floorCompleted ? 'bg-amber-600 hover:bg-amber-500 text-stone-950' : 'bg-red-950 hover:bg-red-800'}`}
                >
                    {grid.floorCompleted ? 'Encerrar com o Saque' : 'Abandonar (perde metade do saque)'}
                </button>
            </div>
        </div>
    );
};

export const DungeonModal: React.FC<DungeonModalProps> = ({
    dungeon, onMove, onDescend, onExit, onOpenMastery, expeditionModes, tacticalOpen = false, onCloseTactical, embedded = false
}) => {
    const [tab, setTab] = useState<'classic' | 'tactical'>(tacticalOpen ? 'tactical' : 'classic');
    const hasDungeon = Boolean(dungeon?.active);
    const showTactical = Boolean(expeditionModes) && (hasDungeon ? tab === 'tactical' : tacticalOpen);

    const closeTactical = useCallback(() => {
        setTab('classic');
        onCloseTactical?.();
    }, [onCloseTactical]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!dungeon || showTactical) return;
            if (e.key === 'ArrowUp' || e.key === 'w') onMove(0, -1);
            if (e.key === 'ArrowDown' || e.key === 's') onMove(0, 1);
            if (e.key === 'ArrowLeft' || e.key === 'a') onMove(-1, 0);
            if (e.key === 'ArrowRight' || e.key === 'd') onMove(1, 0);
            if (e.key === 'Escape') onExit();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [dungeon, onMove, onExit, showTactical]);

    const tabs = expeditionModes && (
        <div role="tablist" className="flex gap-2 mb-3">
            {hasDungeon && (
                <button role="tab" aria-selected={!showTactical} onClick={closeTactical} className={`px-3 py-1 rounded text-sm font-bold ${showTactical ? 'bg-stone-800 text-stone-400' : 'bg-amber-600 text-stone-950'}`}>
                    Masmorra
                </button>
            )}
            <button role="tab" aria-selected={showTactical} onClick={() => setTab('tactical')} className={`px-3 py-1 rounded text-sm font-bold ${showTactical ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400'}`}>
                Grade Tática
            </button>
        </div>
    );

    if (expeditionModes && showTactical) {
        const tacticalContent = (
            <div className={embedded ? 'bg-stone-900 border border-stone-700 rounded p-4 relative w-full overflow-auto tabular-nums' : 'bg-stone-900 border-2 border-stone-600 rounded p-4 relative max-w-full max-h-full overflow-auto'}>
                <div className="flex justify-between items-start gap-4">
                    {tabs}
                    <button onClick={closeTactical} aria-label="Fechar Grade Tática" className="text-stone-400 hover:text-stone-100 px-2"><X size={16} aria-hidden /></button>
                </div>
                <TacticalPanel modes={expeditionModes} onClose={closeTactical} />
            </div>
        );
        if (embedded) return tacticalContent;
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 tabular-nums">
                {tacticalContent}
            </div>
        );
    }

    if (!dungeon || !dungeon.active) return null;

    const cellSize = 40;

    const dungeonContent = (
        <div className={embedded ? 'bg-stone-900 border border-stone-700 rounded p-4 relative w-full overflow-auto tabular-nums' : 'bg-stone-900 border-2 border-stone-600 rounded p-4 relative max-w-full max-h-full overflow-auto'}>
                {tabs}
                {/* Cabeçalho */}
                <div className="flex justify-between items-center mb-4 text-stone-200">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Grid /> Masmorra Nível {dungeon.level}
                    </h2>
                    <div className="text-sm text-stone-400">Use as Setas para Mover | ESC para Sair</div>
                    {/* Exibição de Chaves */}
                    <div className="flex gap-2 bg-stone-800 px-3 py-1 rounded border border-stone-700">
                        {Object.entries(dungeon.keys || {}).map(([element, count]) => (
                            count > 0 && (
                                <span key={element} className="text-xs flex items-center gap-1 tabular-nums" style={{ color: element === 'fire' ? '#f87171' : element === 'water' ? '#60a5fa' : '#a3e635' }}>
                                    <Key size={14} /> {count}
                                </span>
                            )
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <button onClick={onOpenMastery} className="bg-amber-600 px-3 py-1 rounded text-stone-950 text-sm hover:bg-amber-500 flex items-center gap-1">
                            <Grid size={16} /> Maestria
                        </button>
                        <button onClick={onDescend} className="bg-amber-600 px-3 py-1 rounded text-stone-950 text-sm hover:bg-amber-500 flex items-center gap-1">
                            <Footprints size={16} /> Descer
                        </button>
                        <button onClick={onExit} className="bg-red-950 px-3 py-1 rounded text-stone-100 text-sm hover:bg-red-800">Abandonar</button>
                    </div>
                </div>

                {/* Grade */}
                <div
                    className="grid gap-[1px] bg-stone-800 border border-stone-700"
                    style={{
                        gridTemplateColumns: `repeat(${dungeon.width}, ${cellSize}px)`,
                        width: 'fit-content',
                        margin: '0 auto'
                    }}
                >
                    {dungeon.grid.map((row, y) => (
                        row.map((cell, x) => {
                            const isPlayer = dungeon.playerPos.x === x && dungeon.playerPos.y === y;
                            const isRevealed = dungeon.revealed[y][x];

                            let content = null;
                            let bgClass = 'bg-stone-900';

                            if (!isRevealed) {
                                bgClass = 'bg-stone-950';
                            } else {
                                if (cell === 'wall') bgClass = 'bg-stone-600';
                                else if (cell === 'empty') bgClass = 'bg-stone-800';
                                else if (cell === 'start') bgClass = 'bg-stone-900';
                                else if (cell === 'exit') bgClass = 'bg-stone-900';

                                if (cell === 'chest') content = <Archive size={20} className="text-yellow-400" />;
                                if (cell === 'enemy') content = <Skull size={20} className="text-red-400" />;
                                if (cell === 'boss') content = <div className="text-stone-300"><Skull size={28} /></div>;
                                if (cell === 'trap') content = <AlertTriangle size={20} className="text-stone-300 opacity-50" />;
                                if (cell === 'exit') content = <DoorOpen size={24} className="text-yellow-200" />;
                                if (typeof cell === 'string' && cell.startsWith('lock_')) {
                                    const el = cell.split('_')[1];
                                    let color = 'text-stone-400';
                                    if (el === 'fire') color = 'text-red-500';
                                    if (el === 'water') color = 'text-blue-400';
                                    if (el === 'nature') color = 'text-emerald-500';
                                    if (el === 'earth') color = 'text-stone-300';
                                    if (el === 'air') color = 'text-sky-200';
                                    if (el === 'light') color = 'text-yellow-200';
                                    if (el === 'dark') color = 'text-purple-900';
                                    content = <Lock size={20} className={color} />;
                                    bgClass = 'bg-stone-800 border-2 border-stone-600';
                                }

                                if (typeof cell === 'string' && cell.startsWith('hazard_')) {
                                    const el = cell.split('_')[1];
                                    if (el === 'fire') {
                                        bgClass = 'bg-red-950 border border-red-800';
                                        content = <Flame size={16} className="text-red-400" />;
                                    }
                                    if (el === 'ice') {
                                        bgClass = 'bg-stone-900 border border-stone-700';
                                        content = <Snowflake size={16} className="text-sky-400" />;
                                    }
                                    if (el === 'nature') {
                                        bgClass = 'bg-stone-900 border border-stone-700';
                                        content = <Leaf size={16} className="text-emerald-400" />;
                                    }
                                    if (el === 'dark') {
                                        bgClass = 'bg-stone-900 border border-stone-700';
                                        content = <Eye size={16} className="text-stone-300" />;
                                    }
                                }
                            }

                            if (isPlayer) {
                                content = <div className="text-stone-200"><Shield size={24} /></div>;
                            }

                            return (
                                <div
                                    key={`${x}-${y}`}
                                    className={`w-[${cellSize}px] h-[${cellSize}px] flex items-center justify-center ${bgClass} transition-colors duration-200`}
                                    style={{ width: cellSize, height: cellSize }}
                                >
                                    {content}
                                </div>
                            );
                        })
                    ))}
                </div>
            </div>
    );

    if (embedded) return dungeonContent;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 tabular-nums">
            {dungeonContent}
        </div>
    );
};
