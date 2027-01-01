import { statLabel } from '../../utils/labels';
import { SIEGE_STRIKES, canPayItems, type SiegeStrikeId } from '../../engine/factoryBonuses';
import { useState, useEffect, useMemo, useRef } from 'react';
import { DoorOpen, Sword, Shield, Flag, Coins, Activity, TrendingUp, Star, Radio, Droplets, ShieldAlert, Orbit, Target, Zap } from 'lucide-react';
import type { Territory } from '../../engine/types';
import { TERRITORY_MODULE_UPGRADE_COSTS } from '../../engine/guildWar';
import { getDefenseBonus, getTerritoryDefense } from '../../engine/clanAssault';
import { canBesiege, getSiegeCost, getSiegeOdds } from '../../engine/guildWarMoba';
import { getClanStyle } from '../../engine/clanStyles';
import { countLinkedLands, getLinkBonus, getNeighbors, getReachableTargets, getTerritoryBonus, LINK_BONUS_MAX_LANDS, LINK_BONUS_PER_LAND } from '../../engine/warFront';
import { formatNumber } from '../../utils';
import { describeMegGate, getPassageFloors, type MegGate } from '../../engine/megAdvisor';

interface GuildWarMapProps {
    territories: Territory[];
    partyPower: number;
    gold: number;
    industryInventory?: Record<string, number>;
    onAttack: (territoryId: string) => void;
    battleActive?: boolean;
    onUpgrade: (territoryId: string) => void;
    onAdvanceMap: () => void;
    onBombard?: (territoryId: string, strikeId: SiegeStrikeId) => void;
    backroomsResources?: { scrap?: number; almondWater?: number; liminalFluid?: number; voidAlloy?: number };
    onUpgradeTerritoryModule?: (territoryId: string, moduleType: 'radioTower' | 'waterCondenser' | 'guardSoldiers') => void;
    /** Próxima entrada do Limiar no caminho da M.E.G. */
    megGate?: MegGate | null;
    foundEntrances?: string[];
    /** Território que um clã rival está para atacar */
    assaultedId?: string;
    guildDefense?: number;
}

export function GuildWarMap({
    territories,
    partyPower,
    gold,
    industryInventory = {},
    onAttack,
    battleActive = false,
    onUpgrade,
    onAdvanceMap,
    onBombard,
    backroomsResources = {},
    onUpgradeTerritoryModule,
    megGate,
    foundEntrances = [],
    assaultedId,
    guildDefense = 0
}: GuildWarMapProps) {
    const [selectedId, setSelectedId] = useState<string | null>(assaultedId ?? null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || territories.length === 0) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const w = canvas.width;
        const h = canvas.height;
        const cellSize = 5;
        const cols = w / cellSize;
        const rows = h / cellSize;

        const colorMap: Record<string, string> = {
            'player': '#16a34a',
            'Xang': '#dc2626',
            'Zhauw': '#2563eb',
            'Yang': '#ca8a04',
            'Kael': '#9333ea',
            'Vyrn': '#0d9488',
            'Ocean': '#0369a1',
            'Neutral': '#4b5563'
        };

        ctx.clearRect(0, 0, w, h);

        const centers = territories.map(t => ({
            x: (t.coordinates.x + 10) * 5 * (w / 100),
            y: (t.coordinates.y + 10) * 5 * (h / 100),
            color: colorMap[t.owner] || colorMap['Neutral']
        }));

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const px = c * cellSize + cellSize / 2;
                const py = r * cellSize + cellSize / 2;

                let minDist = Infinity;
                let closestColor = '#000';

                for (const point of centers) {
                    const dist = Math.hypot(px - point.x, py - point.y);
                    if (dist < minDist) {
                        minDist = dist;
                        closestColor = point.color;
                    }
                }

                ctx.fillStyle = closestColor;
                ctx.globalAlpha = 0.4;
                ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
            }
        }
    }, [territories]);

    const reachable = useMemo(() => new Set(getReachableTargets(territories).map(t => t.id)), [territories]);
    // Cada fronteira uma vez só, com o papel dela na guerra
    const borders = useMemo(() => {
        const byId = new Map(territories.map(t => [t.id, t]));
        return [...getNeighbors(territories)].flatMap(([id, neighbors]) => neighbors.filter(n => id < n).map(n => {
            const [from, to] = [byId.get(id)!, byId.get(n)!];
            const owned = [from, to].filter(t => t.owner === 'player').length;
            return { from, to, kind: owned === 2 ? 'linked' as const : owned === 1 ? 'front' as const : 'far' as const };
        }));
    }, [territories]);
    const position = (t: Territory) => ({ x: (t.coordinates.x + 10) * 30, y: (t.coordinates.y + 10) * 20 });

    const selected = selectedId ? territories.find(t => t.id === selectedId) ?? null : null;
    const entranceIndex = selected ? foundEntrances.indexOf(selected.id) : -1;
    const entranceFloors = getPassageFloors(entranceIndex >= 0 ? entranceIndex : foundEntrances.length);
    const capturableTerritories = territories.filter(t => t.owner !== 'Ocean');
    const playerTerritories = capturableTerritories.filter(t => t.owner === 'player').length;

    const linkedLands = selected ? countLinkedLands(territories, selected.id) : 0;
    const outOfReach = selected !== null && selected.owner !== 'player' && !reachable.has(selected.id);

    const ownerColor = (owner: string) => {
        switch (owner) {
            case 'player': return 'text-emerald-400 border-emerald-500 bg-stone-900';
            case 'Xang': return 'text-red-400 border-red-500 bg-red-950';
            case 'Zhauw': return 'text-stone-200 border-stone-700 bg-stone-900';
            case 'Yang': return 'text-yellow-400 border-yellow-500 bg-stone-900';
            case 'Kael': return 'text-stone-200 border-stone-700 bg-stone-900';
            case 'Vyrn': return 'text-emerald-400 border-emerald-500 bg-stone-900';
            default: return 'text-stone-400 border-stone-500 bg-stone-900';
        }
    };

    const winChanceLabel = (diff: number) => {
        const text = getSiegeOdds(partyPower, diff);
        const color = { Garantida: 'text-emerald-400', Alta: 'text-emerald-400', Moderada: 'text-yellow-400', Baixa: 'text-stone-200', Suicida: 'text-red-400' }[text];
        return { text, color };
    };

    const bonusIcon = (type: string) => {
        if (type === 'gold') return <Coins className="text-yellow-400 w-5 h-5" />;
        if (type === 'xp') return <Activity className="text-stone-300 w-5 h-5" />;
        if (type === 'damage') return <Sword className="text-red-400 w-5 h-5" />;
        return null;
    };

    return (
        <div className="flex flex-1 overflow-hidden">
            {/* Map */}
            <div className="flex-1 min-w-0 bg-stone-950 relative overflow-hidden flex flex-col">
                <div className="absolute inset-0 opacity-10 pointer-events-none"
                    style={{ backgroundImage: 'linear-gradient(#4a2000 1px, transparent 1px), linear-gradient(90deg, #4a2000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

                <div className="flex-1 min-h-0 overflow-auto flex p-1">
                <div className="relative m-auto shrink-0 w-[600px] h-[400px]">
                    <canvas
                        ref={canvasRef}
                        width={600}
                        height={400}
                        className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-500"
                        style={{ filter: 'brightness(1.5) contrast(1.2) drop-shadow(0 0 10px rgba(0,0,0,0.5))' }}
                    />

                    <svg viewBox="0 0 600 400" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden>
                        {borders.map(({ from, to, kind }) => (
                            <line
                                key={`${from.id}-${to.id}`}
                                x1={position(from).x} y1={position(from).y} x2={position(to).x} y2={position(to).y}
                                strokeWidth={kind === 'far' ? 1 : 3}
                                strokeDasharray={kind === 'front' ? '6 5' : undefined}
                                className={kind === 'linked' ? 'stroke-emerald-400' : kind === 'front' ? 'stroke-amber-500' : 'stroke-stone-500'}
                            />
                        ))}
                    </svg>

                    {territories.map(t => {
                        const wc = winChanceLabel(t.difficulty);
                        const isRift = t.isLiminalRift;
                        const isExclamation = t.isLevelExclamation;
                        return (
                            <button
                                key={t.id}
                                onClick={() => setSelectedId(t.id)}
                                title={`${t.name} — ${t.id === assaultedId ? 'Sob ataque' : t.owner === 'player' ? 'Seu território' : t.owner === 'Ocean' ? 'Mar' : reachable.has(t.id) ? wc.text : 'Fora de alcance'}${isRift ? ' (Fenda Liminar)' : ''}`}
                                className={`absolute w-11 h-11 -ml-[22px] -mt-[22px] rounded-full border-2 flex flex-col items-center justify-center transition-colors
                                    ${ownerColor(t.owner)}
                                    ${isRift ? 'ring-2 ring-amber-600' : ''}
                                    ${canBesiege(t) && !reachable.has(t.id) ? 'opacity-50' : ''}
                                    ${isExclamation ? 'ring-4 ring-red-500' : ''}
                                    ${selectedId === t.id ? 'ring-4 ring-white scale-110 z-10' : ''}
                                `}
                                style={{ left: `${(t.coordinates.x + 10) * 5}%`, top: `${(t.coordinates.y + 10) * 5}%` }}
                            >
                                <div className="relative flex items-center justify-center">
                                    <Flag className="w-4 h-4" />
                                    {t.id === assaultedId && (
                                        <ShieldAlert size={14} className="absolute -top-3 -left-3 text-red-400" aria-hidden />
                                    )}
                                    {isRift && (
                                        <span className="absolute -top-3 -right-3 text-[11px]">
                                            <Orbit size={12} aria-hidden />
                                        </span>
                                    )}
                                </div>
                                {t.level > 1 && <span className="text-[10px] font-bold leading-none">Lv{t.level}</span>}
                            </button>
                        );
                    })}
                </div>
                </div>

                {/* Legend */}
                <div className="relative shrink-0 border-t border-stone-700 px-4 py-2 flex items-center gap-3">
                <div className="flex-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-stone-300">
                    {[['green', 'Você'], ['red', 'Xang'], ['blue', 'Zhauw'], ['yellow', 'Yang'], ['purple', 'Kael'], ['teal', 'Vyrn'], ['sky', 'Oceano'], ['gray', 'Neutro']].map(([c, label]) => (
                        <div key={label} className="flex items-center gap-1">
                            <div className={`w-2.5 h-2.5 bg-${c === 'sky' ? 'sky-700' : c + '-500'} rounded`} />
                            {label}
                        </div>
                    ))}
                    <div className="flex items-center gap-1"><span className="w-4 border-t-2 border-dashed border-amber-500" />Ao alcance</div>
                    <div className="flex items-center gap-1"><span className="w-4 border-t-2 border-emerald-400" />Terras ligadas</div>
                </div>

                {/* Advance map button */}
                {capturableTerritories.length > 0 && (
                    <div className="shrink-0">
                        <button
                            onClick={() => {
                                const msg = playerTerritories === capturableTerritories.length
                                    ? "Isso apagará o mapa atual e gerará um território totalmente novo e muito mais difícil. Os bônus passivos atuais serão descartados. As entradas do Limiar já encontradas continuam abertas, e o novo mapa trará recompensas muito superiores. Tem certeza?"
                                    : "Atenção: você ainda não conquistou todos os territórios! As entradas do Limiar já encontradas continuam abertas. Ao avançar agora, você abandona a campanha atual e gera um novo mapa aleatório do zero. Deseja realmente descartar este mapa?";
                                if (confirm(msg)) {
                                    onAdvanceMap();
                                    setSelectedId(null);
                                }
                            }}
                            className={`font-bold py-2 px-4 rounded border-2 tabular-nums text-xs ${playerTerritories === capturableTerritories.length
                                ? "bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500"
                                : "bg-red-950 hover:bg-red-800 text-red-200 border-red-500"
                                }`}
                        >
                            {playerTerritories === capturableTerritories.length ? "Avançar" : "Novo Mapa"}
                        </button>
                    </div>
                )}
                </div>
            </div>

            {/* Detail panel */}
            <div className="w-80 border-l border-stone-700 bg-stone-900 p-5 flex flex-col overflow-y-auto">
                {megGate && (
                    <p data-testid="guild-war-meg-gate" className="mb-4 bg-stone-950 border border-stone-700 rounded px-3 py-2 text-xs text-stone-300">
                        <span className="font-bold text-stone-100 tabular-nums">Entradas do Limiar: {megGate.found}. </span>
                        {megGate.open ? `O caminho até o andar ${megGate.to} já é conhecido.` : describeMegGate(megGate)}
                    </p>
                )}
                {selected ? (
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-xl font-bold text-stone-100">{selected.name}</h3>
                            <p className="text-xs text-stone-400 mt-1">{selected.description}</p>
                        </div>

                        {/* Owner */}
                        <div className={`p-3 rounded border ${ownerColor(selected.owner)}`}>
                            <div className="text-xs font-bold opacity-60 mb-1">Controlado Por</div>
                            <div className="text-base font-bold">
                                {selected.owner === 'player' ? 'Sua Guilda' : selected.owner === 'Neutral' ? 'Ninguém (milícia local)' : selected.owner === 'Ocean' ? 'Mar aberto' : `Clã ${selected.owner}`}
                            </div>
                        </div>

                        {megGate && entranceFloors && selected.owner !== 'Ocean' && (
                            <p data-testid="territory-entrance" className="bg-stone-950 border border-stone-700 rounded px-3 py-2 text-xs text-stone-200 tabular-nums flex items-start gap-2">
                                <DoorOpen size={14} className="text-amber-500 flex-shrink-0" aria-hidden />
                                {entranceIndex >= 0
                                    ? `Aqui fica a entrada dos andares ${entranceFloors.from} a ${entranceFloors.to} do Limiar.`
                                    : `Conquistar este território revela a entrada dos andares ${entranceFloors.from} a ${entranceFloors.to} do Limiar.`}
                            </p>
                        )}

                        {/* Bonus */}
                        <div className="bg-stone-800 p-3 rounded border border-stone-700 flex items-center gap-3">
                            {bonusIcon(selected.bonus.type)}
                            <div>
                                <div className="text-stone-100 font-bold">
                                    +{((selected.owner === 'player' ? getTerritoryBonus(territories, selected) : selected.bonus.value) * 100).toFixed(1)}% {statLabel(selected.bonus.type)}
                                </div>
                                <div className="text-xs text-stone-400">Bônus Global Passivo</div>
                            </div>
                        </div>
                        {selected.owner !== 'Ocean' && (
                            <p data-testid="territory-links" className="text-xs text-stone-400 tabular-nums">
                                {selected.owner === 'player' ? 'Ligada' : 'Se conquistada, ficará ligada'} a {linkedLands} {linkedLands === 1 ? 'terra sua' : 'terras suas'}:
                                {' '}<span className="text-stone-200 font-bold">+{Math.round(getLinkBonus(linkedLands) * 100)}% neste bônus</span>.
                                {' '}Cada uma soma {Math.round(LINK_BONUS_PER_LAND * 100)}%, até {LINK_BONUS_MAX_LANDS}.
                            </p>
                        )}

                        {canBesiege(selected) && (
                            <div data-testid="clan-style" className="bg-stone-950 border border-stone-700 rounded p-3 text-xs space-y-1">
                                <div className="font-bold text-stone-200">Estilo de luta: {getClanStyle(selected.owner).name}</div>
                                <p className="text-stone-300">{getClanStyle(selected.owner).description}</p>
                                <p className="text-stone-400">{getClanStyle(selected.owner).tip}</p>
                            </div>
                        )}

                        {/* Liminal Rift Banner if Active */}
                        {selected.isLiminalRift && (
                            <div className="bg-stone-900 p-3 rounded border border-stone-700 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-stone-200 flex items-center gap-1.5">
                                        Fenda Liminar Ativa
                                    </span>
                                    <span className="text-[10px] bg-stone-900 text-stone-200 px-2 py-0.5 rounded tabular-nums font-bold border border-stone-700">
                                        Fenda Nv. {selected.riftLevel || 1}
                                    </span>
                                </div>
                                <p className="text-[11px] text-stone-200 leading-relaxed">
                                    {selected.isLevelExclamation
                                        ? 'Fenda Crítica do Nível ! (Corredor Carmim). Risco extremo, rendimento quântico estelar!'
                                        : 'Ruptura dimensional conectada ao Limiar. Produz recursos raros contínuos para a guilda.'}
                                </p>
                                {selected.exoticYield && (
                                    <div className="grid grid-cols-3 gap-1.5 pt-1 text-center tabular-nums text-[10px]">
                                        <div className="bg-stone-900 p-1.5 rounded border border-stone-700">
                                            <div className="text-stone-200 font-bold">+{selected.exoticYield.liminalFluid}</div>
                                            <div className="text-stone-400 text-[10px]">Fluido/min</div>
                                        </div>
                                        <div className="bg-stone-900 p-1.5 rounded border border-stone-700">
                                            <div className="text-stone-200 font-bold">+{selected.exoticYield.voidAlloy}</div>
                                            <div className="text-stone-400 text-[10px]">Liga Vazio/min</div>
                                        </div>
                                        <div className="bg-stone-900 p-1.5 rounded border border-stone-700">
                                            <div className="text-stone-200 font-bold">+{selected.exoticYield.backroomsScrap}</div>
                                            <div className="text-stone-400 text-[10px]">Sucata/min</div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Defense */}
                        <div className="space-y-1">
                            <div className="text-xs text-stone-400 font-bold">Defesas</div>
                            {(selected.owner === 'player' ? [
                                ['Poder de Defesa', formatNumber(getTerritoryDefense(selected, guildDefense)), 'text-stone-100'],
                                ['Bônus somado', `+${Math.round(getDefenseBonus(selected, guildDefense) * 100)}%`, 'text-stone-200']
                            ] : [
                                ['Poder de Defesa', formatNumber(selected.difficulty), 'text-stone-100'],
                                ['Chance de Vitória', winChanceLabel(selected.difficulty).text, winChanceLabel(selected.difficulty).color]
                            ]).map(([label, val, cls]) => (
                                <div key={label} className="flex justify-between items-center bg-stone-800 p-2 rounded text-sm">
                                    <span className="text-stone-300">{label}</span>
                                    <span className={`font-bold ${cls}`}>{val}</span>
                                </div>
                            ))}
                        </div>

                        {/* Upgrade panel (player-owned only) */}
                        {selected.owner === 'player' && (
                            <div className="bg-stone-800 p-3 rounded border border-stone-700 space-y-2">
                                <div className="text-xs text-stone-400 font-bold flex items-center gap-2">
                                    <TrendingUp className="w-4 h-4 text-stone-200" /> Melhorias de Território
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-stone-300">Nível atual</span>
                                    <span className="text-stone-200 font-bold flex items-center gap-1">
                                        <Star className="w-3 h-3" />{selected.level}
                                    </span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-stone-400">Bônus após upgrade</span>
                                    <span className="text-emerald-400 font-bold">
                                        +{(getTerritoryBonus(territories, selected) * 1.25 * 100).toFixed(1)}%
                                    </span>
                                </div>
                                <button
                                    onClick={() => onUpgrade(selected.id)}
                                    disabled={gold < selected.upgradeCost}
                                    className={`w-full py-2 rounded font-bold text-sm flex items-center justify-center gap-2 transition-colors
                                        ${gold >= selected.upgradeCost
                                            ? 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'}`}
                                >
                                    <TrendingUp className="w-4 h-4" />
                                    Melhorar — {formatNumber(selected.upgradeCost)} Ouro
                                </button>
                            </div>
                        )}

                        {/* M.E.G. Outpost Fortifications (player-owned only) */}
                        {selected.owner === 'player' && onUpgradeTerritoryModule && (
                            <div className="bg-stone-800 p-3 rounded border border-stone-700 space-y-2.5">
                                <div className="text-xs text-stone-200 font-bold flex items-center gap-2">
                                    <ShieldAlert className="w-4 h-4 text-stone-200" /> Módulos M.E.G. de Fortificação
                                </div>
                                <p className="text-[10px] text-stone-400">
                                    Clãs rivais atacam de tempos em tempos. Torre de Rádio, Guardas e o nível do território aumentam a chance de resistir.
                                </p>

                                <div className="space-y-2">
                                    {/* Radio Tower */}
                                    {(() => {
                                        const lvl = selected.modules?.radioTower || 0;
                                        const cost = TERRITORY_MODULE_UPGRADE_COSTS.radioTower;
                                        const canAfford = (backroomsResources.scrap || 0) >= cost.scrap &&
                                            (backroomsResources.almondWater || 0) >= cost.almondWater;
                                        const isMax = lvl >= 5;
                                        return (
                                            <div className="bg-stone-900 p-2 rounded border border-stone-700 flex items-center justify-between text-xs">
                                                <div className="space-y-0.5">
                                                    <div className="text-stone-100 font-bold flex items-center gap-1.5">
                                                        <Radio className="w-3.5 h-3.5 text-stone-200" /> Torre de Rádio
                                                        <span className="text-[10px] text-stone-400 tabular-nums">Lv.{lvl}/5</span>
                                                    </div>
                                                    <div className="text-[10px] text-stone-400">
                                                        +{lvl * 15}% Defesa ({cost.scrap} Suc / {cost.almondWater} Água)
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => onUpgradeTerritoryModule(selected.id, 'radioTower')}
                                                    disabled={isMax || !canAfford}
                                                    className={`px-2.5 py-1 rounded text-[10px] font-bold transition-colors ${isMax
                                                        ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                                        : canAfford
                                                            ? 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                                                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                                        }`}
                                                >
                                                    {isMax ? 'MAX' : 'Aprimorar'}
                                                </button>
                                            </div>
                                        );
                                    })()}

                                    {/* Water Condenser */}
                                    {(() => {
                                        const lvl = selected.modules?.waterCondenser || 0;
                                        const cost = TERRITORY_MODULE_UPGRADE_COSTS.waterCondenser;
                                        const canAfford = (backroomsResources.scrap || 0) >= cost.scrap &&
                                            (backroomsResources.almondWater || 0) >= cost.almondWater;
                                        const isMax = lvl >= 5;
                                        return (
                                            <div className="bg-stone-900 p-2 rounded border border-stone-700 flex items-center justify-between text-xs">
                                                <div className="space-y-0.5">
                                                    <div className="text-stone-100 font-bold flex items-center gap-1.5">
                                                        <Droplets className="w-3.5 h-3.5 text-stone-200" /> Condensador Água
                                                        <span className="text-[10px] text-stone-400 tabular-nums">Lv.{lvl}/5</span>
                                                    </div>
                                                    <div className="text-[10px] text-stone-400">
                                                        +{lvl} Água/min ({cost.scrap} Suc / {cost.almondWater} Água)
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => onUpgradeTerritoryModule(selected.id, 'waterCondenser')}
                                                    disabled={isMax || !canAfford}
                                                    className={`px-2.5 py-1 rounded text-[10px] font-bold transition-colors ${isMax
                                                        ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                                        : canAfford
                                                            ? 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                                                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                                        }`}
                                                >
                                                    {isMax ? 'MAX' : 'Aprimorar'}
                                                </button>
                                            </div>
                                        );
                                    })()}

                                    {/* Guard Soldiers */}
                                    {(() => {
                                        const lvl = selected.modules?.guardSoldiers || 0;
                                        const cost = TERRITORY_MODULE_UPGRADE_COSTS.guardSoldiers;
                                        const canAfford = (backroomsResources.scrap || 0) >= cost.scrap &&
                                            (backroomsResources.almondWater || 0) >= cost.almondWater &&
                                            (backroomsResources.liminalFluid || 0) >= (cost.liminalFluid || 0);
                                        const isMax = lvl >= 5;
                                        return (
                                            <div className="bg-stone-900 p-2 rounded border border-stone-700 flex items-center justify-between text-xs">
                                                <div className="space-y-0.5">
                                                    <div className="text-stone-100 font-bold flex items-center gap-1.5">
                                                        <Shield className="w-3.5 h-3.5 text-stone-200" /> Guardas M.E.G.
                                                        <span className="text-[10px] text-stone-400 tabular-nums">Lv.{lvl}/5</span>
                                                    </div>
                                                    <div className="text-[10px] text-stone-400">
                                                        +{lvl * 10}% Defesa ({cost.scrap} Suc / {cost.liminalFluid || 0} Fluido)
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => onUpgradeTerritoryModule(selected.id, 'guardSoldiers')}
                                                    disabled={isMax || !canAfford}
                                                    className={`px-2.5 py-1 rounded text-[10px] font-bold transition-colors ${isMax
                                                        ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                                        : canAfford
                                                            ? 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                                                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                                        }`}
                                                >
                                                    {isMax ? 'MAX' : 'Aprimorar'}
                                                </button>
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>
                        )}

                        <div className="flex-1" />

                        {/* Action buttons */}
                        {selected.owner !== 'player' ? (
                            <div className="space-y-2">
                                {onBombard && (
                                    <div className="grid grid-cols-2 gap-2 mb-2">
                                        <button
                                            onClick={() => onBombard(selected.id, 'ammo')}
                                            disabled={!canPayItems(industryInventory, SIEGE_STRIKES.ammo)}
                                            className={`flex flex-col items-center justify-center p-2 rounded border text-xs font-bold transition-colors
                                                ${canPayItems(industryInventory, SIEGE_STRIKES.ammo)
                                                    ? 'bg-stone-900 border-amber-600 hover:bg-stone-800 text-stone-200'
                                                    : 'bg-stone-800 border-stone-700 text-stone-500 cursor-not-allowed opacity-50'}`}
                                        >
                                            <Target size={20} className="mb-1" aria-hidden />
                                            <span>{SIEGE_STRIKES.ammo.name}</span>
                                            <span className="text-[10px] opacity-75">{Math.floor(industryInventory[SIEGE_STRIKES.ammo.itemId] || 0)}/{SIEGE_STRIKES.ammo.amount} {SIEGE_STRIKES.ammo.unit}</span>
                                        </button>
                                        <button
                                            onClick={() => onBombard(selected.id, 'nuclear')}
                                            disabled={!canPayItems(industryInventory, SIEGE_STRIKES.nuclear)}
                                            className={`flex flex-col items-center justify-center p-2 rounded border text-xs font-bold transition-colors
                                                ${canPayItems(industryInventory, SIEGE_STRIKES.nuclear)
                                                    ? 'bg-stone-900 border-stone-700 hover:bg-stone-800 text-stone-200'
                                                    : 'bg-stone-800 border-stone-700 text-stone-500 cursor-not-allowed opacity-50'}`}
                                        >
                                            <Zap size={20} className="mb-1" aria-hidden />
                                            <span>{SIEGE_STRIKES.nuclear.name}</span>
                                            <span className="text-[10px] opacity-75">{Math.floor(industryInventory[SIEGE_STRIKES.nuclear.itemId] || 0)}/{SIEGE_STRIKES.nuclear.amount} {SIEGE_STRIKES.nuclear.unit}</span>
                                        </button>
                                    </div>
                                )}

                                <button
                                    onClick={() => onAttack(selected.id)}
                                    disabled={battleActive || outOfReach || gold < getSiegeCost(selected)}
                                    className="w-full py-4 rounded bg-red-600 hover:bg-red-700 disabled:bg-stone-800 disabled:text-stone-500 disabled:cursor-not-allowed text-stone-100 font-bold flex items-center justify-center gap-2 transition-colors tabular-nums"
                                >
                                    <Sword className="w-5 h-5" /> {battleActive ? 'Batalha em andamento' : outOfReach ? 'Fora de alcance' : `Sitiar por ${formatNumber(getSiegeCost(selected))} de ouro`}
                                </button>
                            </div>
                        ) : (
                            <div className="w-full py-3 rounded bg-stone-900 border border-stone-700 text-emerald-200 font-bold flex items-center justify-center gap-2 cursor-default">
                                <Shield className="w-5 h-5" /> DEFENDENDO
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-stone-400 text-center">
                        <Flag className="w-14 h-14 mb-4 opacity-20" />
                        <p className="text-sm">Selecione um território no mapa para ver detalhes e opções.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
