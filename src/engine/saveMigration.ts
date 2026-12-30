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

/**
 * Migra saves antigos de forma pura e idempotente para o estado unificado da Fase 1:
 * - RoguelikeModal -> RiftModal (promove recorde de andar, sanitiza upgrades/fragmentos/riftState)
 * - CardBattleModal -> RiftModal (preserva mechanizedCardsFused como booleano)
 * - Campfire -> combate e Expeditions (remove entradas inválidas e libera heróis)
 * - Remove chaves órfãs dos modais eliminados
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

    return next;
}
