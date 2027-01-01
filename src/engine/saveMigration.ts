import { INITIAL_SPACESHIP } from './initialData';
import type { Spaceship } from './types';

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);

interface AscensionSave {
    voidAscensions?: unknown;
    divinity?: unknown;
    constellations?: Array<{ level?: unknown; cost?: unknown }>;
    buildings?: Array<{ id?: string; level?: unknown }>;
}

/**
 * Saves antigos não guardavam as Ascensões. Cada uma rendia 1 Divindade, então o saldo
 * somado ao que foi gasto em constelações devolve ao jogador o que ele tinha.
 */
export function resolveSavedAscensions(state: AscensionSave): number {
    if (typeof state.voidAscensions === 'number') return num(state.voidAscensions);
    const spent = (Array.isArray(state.constellations) ? state.constellations : [])
        .reduce((sum, c) => sum + num(c?.level) * num(c?.cost), 0);
    const hasPetSpace = (Array.isArray(state.buildings) ? state.buildings : [])
        .some(b => b?.id === 'breeding_center' && num(b.level) > 0);
    return Math.max(num(state.divinity) + spent, hasPetSpace ? 1 : 0);
}

const isPlainObject = (v: unknown): v is Record<string, any> =>
    typeof v === 'object' && v !== null && !Array.isArray(v);

const ORPHAN_PHASE1_KEYS = [
    'roguelikeRun',
    'activeRoguelikeRun',
    'cardBattleState',
    'showRoguelike',
    'showCardBattle',
] as const;

const DUNGEON_KEYS = ['dungeonActive', 'dungeonTimer', 'dungeonState', 'dungeonMastery', 'keys'] as const;
const MASTERY_KEYS = ['explorerLevel', 'slayerLevel', 'looterLevel', 'trapSenseLevel'] as const;
/** Um baú da Masmorra rendia 100 de Ouro por nível e 2 Fichas */
const GOLD_PER_TOKEN_LEVEL = 50;
/** Um baú da Grade Tática rendia 250 de Ouro e 1 chave */
const GOLD_PER_KEY = 250;
/** Entrada da Grade Tática, devolvida a quem estava no meio de uma incursão */
const GRID_ENTRY_GOLD = 1000;
const MAX_MASTERY_LEVEL = 40;

/** Ouro devolvido pelo que a Masmorra removida guardava no save. */
export function getDungeonRefund(save: Record<string, any>): number {
    const mastery = isPlainObject(save.dungeonMastery) ? save.dungeonMastery : {};
    let tokens = isPlainObject(save.resources) ? num(save.resources.dungeonTokens) : 0;
    for (const key of MASTERY_KEYS) {
        const level = Math.min(MAX_MASTERY_LEVEL, num(mastery[key]));
        for (let i = 0; i < level; i++) tokens += Math.floor(10 * Math.pow(1.5, i));
    }
    const run = isPlainObject(save.expeditionModesState) ? save.expeditionModesState.grid : null;
    const runGold = isPlainObject(run) ? GRID_ENTRY_GOLD + num(run.grid?.goldLooted) : 0;
    const bossLevel = isPlainObject(save.boss) ? Math.max(1, num(save.boss.level)) : 1;
    return tokens * GOLD_PER_TOKEN_LEVEL * bossLevel + num(save.keys) * GOLD_PER_KEY + runGold;
}

/**
 * Migra saves antigos de forma pura e idempotente para o estado unificado da Fase 1:
 * - RoguelikeModal -> RiftModal (promove recorde de andar, sanitiza upgrades/fragmentos/riftState)
 * - CardBattleModal -> RiftModal (preserva mechanizedCardsFused como booleano)
 * - Campfire -> combate e Expeditions (remove entradas inválidas e libera heróis)
 * - Remove chaves órfãs dos modais eliminados
 * - Masmorra removida: converte fichas, chaves e maestria em Ouro, uma única vez
 */
export function migrateLegacySaveState(rawState: unknown): Record<string, any> {
    if (!isPlainObject(rawState)) {
        throw new Error('Invalid save state');
    }

    const next: Record<string, any> = { ...rawState };

    // 1. RoguelikeModal -> RiftModal: preserva maior andar legado
    const legacyRunFloor = isPlainObject(rawState.roguelikeRun)
        ? num(rawState.roguelikeRun.floor)
        : isPlainObject(rawState.activeRoguelikeRun)
            ? num(rawState.activeRoguelikeRun.floor)
            : 0;

    if (legacyRunFloor > 0) {
        const gameStats = isPlainObject(next.gameStats) ? { ...next.gameStats } : {};
        gameStats.highestRiftFloor = Math.max(num(gameStats.highestRiftFloor), legacyRunFloor);
        next.gameStats = gameStats;
    }

    if (next.emberFragments !== undefined) {
        next.emberFragments = num(next.emberFragments);
    }

    if (isPlainObject(next.roguelikeUpgrades)) {
        const sanitizedUpgrades: Record<string, number> = {};
        for (const [key, value] of Object.entries(next.roguelikeUpgrades)) {
            if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
                sanitizedUpgrades[key] = Math.floor(value);
            }
        }
        next.roguelikeUpgrades = sanitizedUpgrades;
    } else if (next.roguelikeUpgrades !== undefined) {
        next.roguelikeUpgrades = {};
    }

    if (isPlainObject(next.riftState)) {
        const floor = Math.max(1, num(next.riftState.floor) || 1);
        const maxFloor = Math.max(floor, num(next.riftState.maxFloor));
        const blessings = Array.isArray(next.riftState.blessings)
            ? next.riftState.blessings.filter((b: unknown) => isPlainObject(b) && typeof b.id === 'string')
            : [];
        const tempHeroes = Array.isArray(next.riftState.tempHeroes)
            ? next.riftState.tempHeroes.filter((h: unknown) => isPlainObject(h))
            : [];
        next.riftState = {
            ...next.riftState,
            active: Boolean(next.riftState.active),
            floor,
            maxFloor,
            blessings,
            tempHeroes,
        };
    }

    // 2. CardBattleModal -> RiftModal: preserva flag booleana de Ligas Holográficas
    if (next.mechanizedCardsFused !== undefined) {
        next.mechanizedCardsFused = Boolean(next.mechanizedCardsFused);
    }

    // 3. Campfire -> combate e Expeditions: libera heróis parados na fogueira antiga
    if (Array.isArray(next.heroes)) {
        next.heroes = next.heroes.map((h: unknown) => {
            if (!isPlainObject(h)) return h;
            if (h.assignment === 'campfire') {
                return { ...h, assignment: 'combat', fatigue: 0 };
            }
            return h;
        });
    }

    if (Array.isArray(next.activeExpeditions)) {
        next.activeExpeditions = next.activeExpeditions.filter(
            (exp: unknown) => isPlainObject(exp) && typeof exp.id === 'string' && exp.id.length > 0
        );
    }

    // 4. Limpa chaves órfãs dos modais removidos
    for (const key of ORPHAN_PHASE1_KEYS) {
        delete next[key];
    }

    // 5. Masmorra removida: os campos somem daqui, então a devolução não se repete
    delete next.dungeonRefundGold;
    const refund = getDungeonRefund(next);
    if (refund > 0) {
        next.gold = num(next.gold) + refund;
        next.dungeonRefundGold = refund;
    }
    for (const key of DUNGEON_KEYS) {
        delete next[key];
    }
    if (isPlainObject(next.resources) && 'dungeonTokens' in next.resources) {
        next.resources = { ...next.resources };
        delete next.resources.dungeonTokens;
    }
    if (isPlainObject(next.expeditionModesState) && 'grid' in next.expeditionModesState) {
        next.expeditionModesState = { ...next.expeditionModesState };
        delete next.expeditionModesState.grid;
    }
    if (next.dungeonFirstTickBuff !== undefined) {
        next.overchargedComboBuff ??= Boolean(next.dungeonFirstTickBuff);
        delete next.dungeonFirstTickBuff;
    }

    return next;
}

/** Nave principal de saves antigos ou incompletos: peça ou medidor que falta volta ao valor de fábrica. */
export const restoreSpaceship = (saved: unknown): Spaceship => {
    const raw = (saved && typeof saved === 'object' ? saved : {}) as Partial<Spaceship>;
    const pick = (value: unknown, fallback: number): number => (typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback);
    const base = INITIAL_SPACESHIP;
    return {
        name: typeof raw.name === 'string' ? raw.name : base.name,
        level: pick(raw.level, base.level),
        fuel: pick(raw.fuel, base.fuel),
        maxFuel: pick(raw.maxFuel, base.maxFuel),
        hull: pick(raw.hull, base.hull),
        maxHull: pick(raw.maxHull, base.maxHull),
        parts: {
            engine: pick(raw.parts?.engine, base.parts.engine),
            scanners: pick(raw.parts?.scanners, base.parts.scanners),
            miningLaser: pick(raw.parts?.miningLaser, base.parts.miningLaser),
            shields: pick(raw.parts?.shields, base.parts.shields)
        },
        upgrades: Array.isArray(raw.upgrades) ? raw.upgrades : base.upgrades
    };
};
