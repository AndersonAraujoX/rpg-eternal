import { getBaseClass } from '../engine/classes';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Hero, LogEntry } from '../engine/types';
import type { BackroomsResources } from '../engine/backrooms';
import {
    concludeAbyssalRun, createAbyssalMember, evaluateMentalState, generateAbyssalFloor, resolveMoralChoice,
    type AbyssalMember, type AbyssalNode, type AbyssalRunState
} from '../engine/abyssalExpedition';
import {
    createDungeonGrid, movePlayerGrid,
    type DungeonGridState, type GridTile, type GridTileType, type MoveDirection
} from '../engine/tacticalDungeonGrid';

export const EXPEDITION_DAILY_LIMIT = 3;
export const EXPEDITION_PARTY_SIZE = 4;
export const ABYSSAL_SCRAP_COST = 25;
export const ABYSSAL_MAX_DEPTH = 5;
export const ABYSSAL_RETREAT_MULT = 0.5;
export const ABYSSAL_WIPE_FATIGUE = 30;
export const ABYSSAL_WIPE_INSANITY = 15;
export const GRID_GOLD_COST = 1000;
export const GRID_SIZE = 8;
export const GRID_MAX_DEPTH = 5;
export const GRID_ABANDON_MULT = 0.5;
export const GRID_DEATH_FATIGUE = 20;
export const GRID_FRAGMENTS_PER_FLOOR = 5;
export const GRID_FLEE_DAMAGE = 25;
const COMPASS_THRESHOLD = 50;
const MAX_GRID_REROLLS = 20;

export interface ExpeditionReport {
    mode: 'abyssal' | 'grid';
    outcome: 'victory' | 'escaped' | 'wiped';
    message: string;
    scraps: number;
    riftFragments: number;
    gold: number;
    keys: number;
}

export interface TacticalGridRun {
    grid: DungeonGridState;
    partyIds: string[];
    partyClasses: string[];
    /** Sucata tirada dos guardiões; só é paga no encerramento */
    scraps: number;
    message: string;
}

export interface ExpeditionModesState {
    abyssal: AbyssalRunState | null;
    grid: TacticalGridRun | null;
    /** Entradas usadas no dia `date` */
    daily: { date: string; abyssal: number; grid: number };
    lastReport: ExpeditionReport | null;
}

export const INITIAL_EXPEDITION_MODES_STATE: ExpeditionModesState = {
    abyssal: null,
    grid: null,
    daily: { date: '', abyssal: 0, grid: 0 },
    lastReport: null
};

// ── Leitura tolerante de saves ───────────────────────────────────────────
type Raw = Record<string, unknown>;
const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isIndex = (v: unknown, max: number): v is number => isCount(v) && Number.isInteger(v) && v < max;
const isDepth = (v: unknown, max: number): v is number => isIndex(v, max + 1) && v >= 1;
const isTextList = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string');

const NODE_TYPES: string[] = ['encounter', 'moral_choice', 'anomaly_cache', 'rest_haven', 'liminal_boss'] satisfies AbyssalNode['type'][];
const TILE_TYPES: string[] = ['floor', 'wall', 'trap', 'chest', 'altar', 'elite_monster', 'stairs_down'] satisfies GridTileType[];

const isMember = (v: unknown): v is AbyssalMember => isObject(v)
    && typeof v.id === 'string' && typeof v.name === 'string' && typeof v.classType === 'string'
    && isCount(v.hp) && isCount(v.maxHp) && v.maxHp > 0 && v.hp <= v.maxHp
    && isCount(v.sanity) && isCount(v.maxSanity) && v.maxSanity > 0 && v.sanity <= v.maxSanity;

const isMoralOption = (v: unknown): boolean => isObject(v)
    && typeof v.label === 'string' && typeof v.description === 'string' && isCount(v.scrapsReward)
    && [v.moralShift, v.sanityImpact, v.hpImpact].every(n => typeof n === 'number' && Number.isFinite(n));

const isNode = (v: unknown): v is AbyssalNode => isObject(v)
    && typeof v.id === 'string' && typeof v.title === 'string' && typeof v.description === 'string'
    && NODE_TYPES.includes(v.type as string) && typeof v.cleared === 'boolean'
    && (v.type !== 'moral_choice' || (isObject(v.moralChoice) && typeof v.moralChoice.scenario === 'string'
        && isMoralOption(v.moralChoice.optionA) && isMoralOption(v.moralChoice.optionB)));

const hydrateAbyssal = (v: unknown): AbyssalRunState | null => {
    if (!isObject(v) || v.status !== 'ongoing' || typeof v.id !== 'string') return null;
    if (!isDepth(v.currentDepth, ABYSSAL_MAX_DEPTH) || !isCount(v.collectedScraps)) return null;
    if (typeof v.moralCompass !== 'number' || !Number.isFinite(v.moralCompass) || !isTextList(v.blessingsObtained)) return null;
    if (!Array.isArray(v.party) || !v.party.every(isMember) || !v.party.some(m => m.hp > 0)) return null;
    if (!Array.isArray(v.nodes) || v.nodes.length === 0 || !v.nodes.every(isNode)) return null;
    // Sem sala atual só é válido com o andar inteiro concluído
    const current = v.nodes.find(n => n.id === v.currentNodeId);
    if (current ? current.cleared : v.currentNodeId !== null || v.nodes.some(n => !n.cleared)) return null;
    return { ...v, maxDepth: ABYSSAL_MAX_DEPTH, party: v.party.map(evaluateMentalState) } as unknown as AbyssalRunState;
};

const hydrateGrid = (v: unknown): TacticalGridRun | null => {
    if (!isObject(v) || !isObject(v.grid) || !isCount(v.scraps)) return null;
    if (!isTextList(v.partyIds) || !isTextList(v.partyClasses)) return null;
    const { width, height, depth, tiles, playerPosition: pos, partyHp, maxPartyHp, goldLooted, keysFound, floorCompleted, combatTriggered } = v.grid;
    if (width !== GRID_SIZE || height !== GRID_SIZE || !isDepth(depth, GRID_MAX_DEPTH)) return null;
    if (!isCount(partyHp) || partyHp <= 0 || !isCount(maxPartyHp) || partyHp > maxPartyHp) return null;
    if (!isCount(goldLooted) || !isCount(keysFound)) return null;
    if (typeof floorCompleted !== 'boolean' || typeof combatTriggered !== 'boolean') return null;
    const validTiles = Array.isArray(tiles) && tiles.length === GRID_SIZE && tiles.every((row, y) =>
        Array.isArray(row) && row.length === GRID_SIZE && row.every((t, x) =>
            isObject(t) && t.x === x && t.y === y && TILE_TYPES.includes(t.type as string)));
    if (!validTiles || !isObject(pos) || !isIndex(pos.x, GRID_SIZE) || !isIndex(pos.y, GRID_SIZE)) return null;
    if ((tiles as GridTile[][])[pos.y][pos.x].type === 'wall') return null;
    return { ...v, message: typeof v.message === 'string' ? v.message : '' } as unknown as TacticalGridRun;
};

const hydrateReport = (v: unknown): ExpeditionReport | null => isObject(v)
    && (v.mode === 'abyssal' || v.mode === 'grid')
    && (v.outcome === 'victory' || v.outcome === 'escaped' || v.outcome === 'wiped')
    && typeof v.message === 'string' && [v.scraps, v.riftFragments, v.gold, v.keys].every(isCount)
    ? v as unknown as ExpeditionReport : null;

/** Aceita saves antigos ou corrompidos: cada corrida inválida é descartada sem afetar o resto. */
export const hydrateExpeditionModesState = (saved: unknown): ExpeditionModesState => {
    if (!isObject(saved)) return INITIAL_EXPEDITION_MODES_STATE;
    const daily = isObject(saved.daily) ? saved.daily : {};
    return {
        abyssal: hydrateAbyssal(saved.abyssal),
        grid: hydrateGrid(saved.grid),
        daily: {
            date: typeof daily.date === 'string' ? daily.date : '',
            abyssal: isCount(daily.abyssal) ? daily.abyssal : 0,
            grid: isCount(daily.grid) ? daily.grid : 0
        },
        lastReport: hydrateReport(saved.lastReport)
    };
};

// ── Regras da Expedição Abissal ──────────────────────────────────────────
export interface AbyssalForecast {
    damage: number;
    heal: number;
    sanity: number;
    scraps: number;
}

/** Efeito-base da sala; o dano real varia ±20% e cresce com o estado mental de cada herói. */
export const getAbyssalForecast = (node: AbyssalNode, depth: number, moralCompass: number): AbyssalForecast => {
    switch (node.type) {
        case 'encounter': return { damage: 8 + 3 * depth, heal: 0, sanity: -6, scraps: 4 + 2 * depth };
        case 'anomaly_cache': return { damage: 0, heal: 0, sanity: -8, scraps: 8 + 4 * depth };
        case 'rest_haven': return { damage: 0, heal: moralCompass >= COMPASS_THRESHOLD ? 36 : 30, sanity: 20, scraps: 0 };
        case 'liminal_boss': return {
            damage: Math.floor((14 + 6 * depth) * (moralCompass <= -COMPASS_THRESHOLD ? 0.85 : 1)),
            heal: 0, sanity: -10, scraps: 10 + 5 * depth
        };
        default: return { damage: 0, heal: 0, sanity: 0, scraps: 0 };
    }
};

export const MENTAL_DAMAGE_MULT: Record<AbyssalMember['mentalState'], number> = { focused: 1, paranoid: 1.25, hysterical: 1.5 };

const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));

const nextNodeId = (nodes: AbyssalNode[]): string | null => nodes.find(n => !n.cleared)?.id ?? null;

// ── Regras da Grade Tática ───────────────────────────────────────────────
const isStairsReachable = ({ tiles, width, height }: DungeonGridState): boolean => {
    const seen = new Set(['1,1']);
    const queue = [[1, 1]];
    for (const [x, y] of queue) {
        if (x === width - 2 && y === height - 2) return true;
        for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
            if (seen.has(`${nx},${ny}`) || tiles[ny][nx].type === 'wall') continue;
            seen.add(`${nx},${ny}`);
            queue.push([nx, ny]);
        }
    }
    return false;
};

/** O motor sorteia paredes sem garantir caminho: sorteia de novo e, em último caso, abre um corredor. */
export const createSolvableGrid = (depth: number, rng: () => number): DungeonGridState => {
    let grid = createDungeonGrid(GRID_SIZE, GRID_SIZE, depth, rng);
    for (let i = 0; i < MAX_GRID_REROLLS && !isStairsReachable(grid); i++) {
        grid = createDungeonGrid(GRID_SIZE, GRID_SIZE, depth, rng);
    }
    if (isStairsReachable(grid)) return grid;
    const inner = GRID_SIZE - 2;
    return {
        ...grid,
        tiles: grid.tiles.map(row => row.map(t => {
            const inCorridor = (t.y === 1 && t.x >= 1 && t.x <= inner) || (t.x === inner && t.y >= 1 && t.y <= inner);
            return inCorridor && t.type === 'wall' ? { ...t, type: 'floor' as const } : t;
        }))
    };
};

export const getEliteForecast = (depth: number) => ({ damage: 50 + 25 * depth, scraps: 6 + 4 * depth });

/** Heróis que entrariam agora: até quatro em combate, vivos, do maior nível para o menor. */
export const getExpeditionParty = (heroes: Hero[]): Hero[] => heroes
    .filter(h => h.unlocked && !h.isDead && h.assignment === 'combat')
    .sort((a, b) => b.level - a.level)
    .slice(0, EXPEDITION_PARTY_SIZE);

export const getRemainingEntries = (state: ExpeditionModesState, mode: 'abyssal' | 'grid', now = Date.now()): number =>
    Math.max(0, EXPEDITION_DAILY_LIMIT - (state.daily.date === new Date(now).toDateString() ? state.daily[mode] : 0));

export interface ExpeditionModesContext {
    heroes: Hero[];
    gold: number;
    backroomsResources: BackroomsResources;
    setHeroes: React.Dispatch<React.SetStateAction<Hero[]>>;
    setGold: React.Dispatch<React.SetStateAction<number>>;
    setKeys: React.Dispatch<React.SetStateAction<number>>;
    setBackroomsResources: React.Dispatch<React.SetStateAction<BackroomsResources>>;
    /** A "energia de fenda" do motor é paga em Fragmentos de Fenda */
    setRiftFragments: React.Dispatch<React.SetStateAction<number>>;
    addLog: (message: string, type?: LogEntry['type']) => void;
    /** Injetáveis para teste */
    rng?: () => number;
    now?: () => number;
}

/**
 * Expedição Abissal (RiftModal) e Grade Tática (DungeonModal).
 * O saque fica na corrida e só é creditado no encerramento, que a apaga no mesmo passo.
 */
export function useExpeditionModes(ctx: ExpeditionModesContext) {
    const [state, setState] = useState<ExpeditionModesState>(INITIAL_EXPEDITION_MODES_STATE);
    const stateRef = useRef(state);
    const ctxRef = useRef(ctx);
    useEffect(() => { ctxRef.current = ctx; });

    // A ref é a fonte de verdade: cliques seguidos no mesmo render não cobram nem pagam duas vezes.
    const commit = useCallback((next: ExpeditionModesState) => {
        stateRef.current = next;
        setState(next);
    }, []);

    const patch = useCallback((changes: Partial<ExpeditionModesState>) => {
        commit({ ...stateRef.current, ...changes });
    }, [commit]);

    const hydrate = useCallback((saved: unknown) => commit(hydrateExpeditionModesState(saved)), [commit]);

    const random = useCallback(() => (ctxRef.current.rng ?? Math.random)(), []);

    const attempt = useCallback((action: () => void) => {
        try {
            action();
        } catch (e) {
            ctxRef.current.addLog(`❌ ${e instanceof Error ? e.message : 'Ação indisponível.'}`, 'error');
        }
    }, []);

    /** Valida equipe e limite diário; devolve o contador já com a nova entrada. */
    const prepareEntry = useCallback((mode: 'abyssal' | 'grid') => {
        const c = ctxRef.current;
        const now = (c.now ?? Date.now)();
        const s = stateRef.current;
        if (getRemainingEntries(s, mode, now) <= 0) throw new Error(`Limite de ${EXPEDITION_DAILY_LIMIT} entradas por dia atingido.`);
        const party = getExpeditionParty(c.heroes);
        if (party.length === 0) throw new Error('Nenhum herói vivo em combate para formar a equipe.');
        const date = new Date(now).toDateString();
        const used = s.daily.date === date ? s.daily : { date, abyssal: 0, grid: 0 };
        return { party, now, daily: { ...used, [mode]: used[mode] + 1 } };
    }, []);

    /** Único ponto de crédito: quem chama apaga a corrida no mesmo `patch`. */
    const payReport = useCallback((report: ExpeditionReport) => {
        const c = ctxRef.current;
        if (report.scraps > 0) c.setBackroomsResources(r => ({ ...r, scrap: (r.scrap || 0) + report.scraps }));
        if (report.riftFragments > 0) c.setRiftFragments(v => v + report.riftFragments);
        if (report.gold > 0) c.setGold(v => v + report.gold);
        if (report.keys > 0) c.setKeys(v => v + report.keys);
        const loot = [
            report.scraps > 0 && `+${report.scraps} Sucata`,
            report.riftFragments > 0 && `+${report.riftFragments} Fragmentos de Fenda`,
            report.gold > 0 && `+${report.gold.toLocaleString()} Ouro`,
            report.keys > 0 && `+${report.keys} Chave(s)`
        ].filter(Boolean).join(', ');
        c.addLog(`${report.message} ${loot || 'Nenhum saque recuperado.'}`, report.outcome === 'wiped' ? 'danger' : 'loot');
    }, []);

    const exhaustHeroes = useCallback((ids: string[], fatigue: number, insanity: number) => {
        ctxRef.current.setHeroes(prev => prev.map(h => ids.includes(h.id) ? {
            ...h,
            fatigue: Math.min(h.maxFatigue || 100, (h.fatigue || 0) + fatigue),
            insanity: Math.min(100, (h.insanity || 0) + insanity)
        } : h));
    }, []);

    // ── Expedição Abissal ────────────────────────────────────────────────
    const startAbyssal = useCallback(() => attempt(() => {
        if (stateRef.current.abyssal) return;
        const c = ctxRef.current;
        const { party, now, daily } = prepareEntry('abyssal');
        if (c.backroomsResources.scrap < ABYSSAL_SCRAP_COST) throw new Error(`Requer ${ABYSSAL_SCRAP_COST} Sucatas das Backrooms.`);
        const paid = (r: BackroomsResources) => ({ ...r, scrap: Math.max(0, r.scrap - ABYSSAL_SCRAP_COST) });
        c.setBackroomsResources(paid);
        ctxRef.current = { ...c, backroomsResources: paid(c.backroomsResources) };
        const nodes = generateAbyssalFloor(1, random);
        patch({
            daily,
            lastReport: null,
            abyssal: {
                id: `abyss_${now}`,
                currentDepth: 1,
                maxDepth: ABYSSAL_MAX_DEPTH,
                // A insanidade que o herói já carrega reduz a sanidade inicial
                party: party.map(h => evaluateMentalState({
                    ...createAbyssalMember(h.id, h.name, h.class),
                    sanity: Math.max(20, 100 - (h.insanity || 0))
                })),
                nodes,
                currentNodeId: nextNodeId(nodes),
                moralCompass: 0,
                collectedScraps: 0,
                blessingsObtained: [],
                status: 'ongoing'
            }
        });
        c.addLog(`🌀 A equipe desceu ao abismo (-${ABYSSAL_SCRAP_COST} Sucata).`, 'action');
    }), [attempt, patch, prepareEntry, random]);

    const settleAbyssal = useCallback((run: AbyssalRunState, retreat: boolean) => {
        // Recuar não conta o andar inacabado na energia de fenda
        const { newState, rewards, summaryLog } = concludeAbyssalRun(retreat ? { ...run, currentDepth: run.currentDepth - 1 } : run);
        const wiped = newState.status === 'wiped';
        const mult = retreat && !wiped ? ABYSSAL_RETREAT_MULT : 1;
        const report: ExpeditionReport = {
            mode: 'abyssal',
            outcome: wiped ? 'wiped' : retreat ? 'escaped' : 'victory',
            message: retreat && !wiped ? 'A equipe recuou às pressas e largou metade do saque.' : summaryLog,
            scraps: Math.floor(rewards.backroomsScraps * mult),
            riftFragments: Math.floor(rewards.riftEnergy * mult),
            gold: 0,
            keys: 0
        };
        patch({ abyssal: null, lastReport: report });
        if (wiped) exhaustHeroes(run.party.map(m => m.id), ABYSSAL_WIPE_FATIGUE, ABYSSAL_WIPE_INSANITY);
        payReport(report);
    }, [exhaustHeroes, patch, payReport]);

    /** Grava o resultado da sala, avança para a próxima ou encerra se a equipe caiu. */
    const finishNode = useCallback((run: AbyssalRunState) => {
        if (run.party.every(m => m.hp <= 0)) return settleAbyssal({ ...run, status: 'wiped' }, false);
        patch({ abyssal: { ...run, currentNodeId: nextNodeId(run.nodes) } });
    }, [patch, settleAbyssal]);

    // As ações recebem a sala vista na tela: um clique duplo não resolve a sala seguinte.
    const advanceAbyssal = useCallback((nodeId: string) => {
        const run = stateRef.current.abyssal;
        const node = run?.nodes.find(n => n.id === nodeId);
        if (!run || !node || run.currentNodeId !== nodeId || node.type === 'moral_choice') return;
        const effect = getAbyssalForecast(node, run.currentDepth, run.moralCompass);
        finishNode({
            ...run,
            party: run.party.map(m => {
                if (m.hp <= 0) return m;
                const damage = effect.damage > 0
                    ? Math.max(1, Math.floor(effect.damage * MENTAL_DAMAGE_MULT[m.mentalState] * (0.8 + random() * 0.4)))
                    : 0;
                return evaluateMentalState({
                    ...m,
                    hp: clamp(m.hp - damage + effect.heal, m.maxHp),
                    sanity: clamp(m.sanity + effect.sanity, m.maxSanity)
                });
            }),
            nodes: run.nodes.map(n => n.id === nodeId ? { ...n, cleared: true } : n),
            collectedScraps: run.collectedScraps + effect.scraps
        });
    }, [finishNode, random]);

    const chooseMoral = useCallback((nodeId: string, choice: 'optionA' | 'optionB') => attempt(() => {
        const run = stateRef.current.abyssal;
        if (!run || run.currentNodeId !== nodeId) return;
        finishNode(resolveMoralChoice(run, nodeId, choice));
    }), [attempt, finishNode]);

    const descendAbyssal = useCallback((fromDepth: number) => {
        const run = stateRef.current.abyssal;
        if (!run || run.currentNodeId !== null || run.currentDepth !== fromDepth || fromDepth >= ABYSSAL_MAX_DEPTH) return;
        const nodes = generateAbyssalFloor(fromDepth + 1, random);
        patch({ abyssal: { ...run, currentDepth: fromDepth + 1, nodes, currentNodeId: nextNodeId(nodes) } });
    }, [patch, random]);

    /** Evacuação completa; só com o guardião do andar vencido. */
    const concludeAbyssal = useCallback(() => {
        const run = stateRef.current.abyssal;
        if (run && run.currentNodeId === null) settleAbyssal(run, false);
    }, [settleAbyssal]);

    const retreatAbyssal = useCallback(() => {
        const run = stateRef.current.abyssal;
        if (run && run.currentNodeId !== null) settleAbyssal(run, true);
    }, [settleAbyssal]);

    // ── Grade Tática ─────────────────────────────────────────────────────
    const startGrid = useCallback(() => attempt(() => {
        if (stateRef.current.grid) return;
        const c = ctxRef.current;
        const { party, daily } = prepareEntry('grid');
        if (c.gold < GRID_GOLD_COST) throw new Error(`Requer ${GRID_GOLD_COST.toLocaleString()} Ouro.`);
        c.setGold(g => Math.max(0, g - GRID_GOLD_COST));
        ctxRef.current = { ...c, gold: c.gold - GRID_GOLD_COST };
        patch({
            daily,
            lastReport: null,
            grid: {
                grid: createSolvableGrid(1, random),
                partyIds: party.map(h => h.id),
                partyClasses: party.map(h => getBaseClass(h.class)),
                scraps: 0,
                message: 'A equipe entrou nas catacumbas. Encontre a escada.'
            }
        });
        c.addLog(`🗺️ Incursão tática iniciada (-${GRID_GOLD_COST.toLocaleString()} Ouro).`, 'action');
    }), [attempt, patch, prepareEntry, random]);

    const settleGrid = useCallback((run: TacticalGridRun, outcome: ExpeditionReport['outcome']) => {
        const mult = outcome === 'victory' ? 1 : outcome === 'escaped' ? GRID_ABANDON_MULT : 0;
        const report: ExpeditionReport = {
            mode: 'grid',
            outcome,
            message: outcome === 'victory'
                ? `Catacumbas vencidas até o andar ${run.grid.depth}!`
                : outcome === 'escaped'
                    ? 'A equipe abandonou as catacumbas e largou metade do saque.'
                    : 'A equipe caiu nas catacumbas e perdeu o saque.',
            scraps: Math.floor(run.scraps * mult),
            riftFragments: outcome === 'victory' ? run.grid.depth * GRID_FRAGMENTS_PER_FLOOR : 0,
            gold: Math.floor(run.grid.goldLooted * mult),
            keys: Math.floor(run.grid.keysFound * mult)
        };
        patch({ grid: null, lastReport: report });
        if (outcome === 'wiped') exhaustHeroes(run.partyIds, GRID_DEATH_FATIGUE, 0);
        payReport(report);
    }, [exhaustHeroes, patch, payReport]);

    const moveGrid = useCallback((direction: MoveDirection) => {
        const run = stateRef.current.grid;
        // O guardião precisa ser enfrentado ou contornado antes do próximo passo
        if (!run || run.grid.combatTriggered || run.grid.floorCompleted) return;
        const { newState, message } = movePlayerGrid(run.grid, direction, run.partyClasses);
        patch({ grid: { ...run, grid: newState, message } });
    }, [patch]);

    const resolveGridElite = useCallback((action: 'fight' | 'flee') => {
        const run = stateRef.current.grid;
        if (!run || !run.grid.combatTriggered) return;
        const elite = getEliteForecast(run.grid.depth);
        const fought = action === 'fight';
        const damage = fought ? Math.floor(elite.damage * (0.8 + random() * 0.4)) : GRID_FLEE_DAMAGE;
        // Contornar machuca, mas nunca mata
        const partyHp = Math.max(fought ? 0 : 1, run.grid.partyHp - damage);
        const next: TacticalGridRun = {
            ...run,
            scraps: run.scraps + (fought ? elite.scraps : 0),
            message: fought
                ? `Guardião derrotado! -${damage} de vida, +${elite.scraps} Sucata.`
                : `A equipe contornou o guardião e sofreu ${damage} de dano.`,
            grid: { ...run.grid, partyHp, combatTriggered: false }
        };
        if (partyHp <= 0) return settleGrid(next, 'wiped');
        patch({ grid: next });
    }, [patch, random, settleGrid]);

    const descendGrid = useCallback((fromDepth: number) => {
        const run = stateRef.current.grid;
        if (!run || !run.grid.floorCompleted || run.grid.depth !== fromDepth || fromDepth >= GRID_MAX_DEPTH) return;
        const { partyHp, maxPartyHp, goldLooted, keysFound } = run.grid;
        patch({
            grid: {
                ...run,
                message: `Andar ${fromDepth + 1}: os guardiões estão mais fortes.`,
                grid: { ...createSolvableGrid(fromDepth + 1, random), partyHp, maxPartyHp, goldLooted, keysFound }
            }
        });
    }, [patch, random]);

    /** Na escada paga tudo; antes dela conta como abandono. */
    const finishGrid = useCallback(() => {
        const run = stateRef.current.grid;
        if (run) settleGrid(run, run.grid.floorCompleted ? 'victory' : 'escaped');
    }, [settleGrid]);

    return {
        state,
        hydrate,
        startAbyssal,
        advanceAbyssal,
        chooseMoral,
        descendAbyssal,
        concludeAbyssal,
        retreatAbyssal,
        startGrid,
        moveGrid,
        resolveGridElite,
        descendGrid,
        finishGrid
    };
}

export type ExpeditionModes = ReturnType<typeof useExpeditionModes>;
