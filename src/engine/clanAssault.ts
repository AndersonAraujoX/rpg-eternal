import { GUILD_CLANS, type GuildClan } from './guild';
import { siegeWinChance } from './guildWar';
import type { Territory } from './types';
import { getNeighbors } from './warFront';

/**
 * Contra-ataque dos clãs. O relógio só anda com o jogo aberto: ninguém perde território dormindo.
 */
export interface ClanAssault {
    territoryId: string;
    clan: GuildClan;
    power: number;
    remainingMs: number;
    reinforced: boolean;
}

export interface ClanAssaultState {
    /** Tempo de jogo até o próximo clã marchar */
    nextInMs: number;
    assault: ClanAssault | null;
}

export const ASSAULT_WARNING_MS = 3 * 60_000;
export const ASSAULT_MIN_WAIT_MS = 8 * 60_000;
export const ASSAULT_MAX_WAIT_MS = 12 * 60_000;
/** O último território nunca é atacado */
export const ASSAULT_MIN_TERRITORIES = 2;
export const REINFORCEMENT_BONUS = 0.5;
const LEVEL_DEFENSE = 0.1;
const ASSAULT_MIN_FORCE = 0.9;
const ASSAULT_MAX_FORCE = 1.5;
/** Aba suspensa ou computador em repouso não adianta o relógio */
const MAX_STEP_MS = 5000;

export const INITIAL_CLAN_ASSAULT: ClanAssaultState = { nextInMs: ASSAULT_MIN_WAIT_MS, assault: null };

type Random = () => number;
const isLand = (t: Territory) => t.owner !== 'Ocean';
const between = (min: number, max: number, random: Random) => min + random() * (max - min);
const pick = <T>(items: T[], random: Random): T => items[Math.min(items.length - 1, Math.floor(random() * items.length))];

/** Bônus somados: nível do território, módulos M.E.G., bônus gerais da guilda e reforços. */
export const getDefenseBonus = (territory: Territory, guildDefense = 0, reinforced = false): number =>
    Math.max(0, (territory.level || 1) - 1) * LEVEL_DEFENSE
    + (territory.defenseBonus ?? 0)
    + Math.max(0, guildDefense)
    + (reinforced ? REINFORCEMENT_BONUS : 0);

export const getTerritoryDefense = (territory: Territory, guildDefense = 0, reinforced = false): number =>
    Math.floor(territory.difficulty * (1 + getDefenseBonus(territory, guildDefense, reinforced)));

export const getHoldChance = (territory: Territory, assault: ClanAssault, guildDefense = 0): number =>
    siegeWinChance(getTerritoryDefense(territory, guildDefense, assault.reinforced) / Math.max(1, assault.power));

export const getReinforcementCost = (territory: Territory): number => Math.max(2000, Math.floor(territory.difficulty * 5));

/** Escudos das Backrooms: o estandarte do andar 18 e o gerador do andar 45 protegem os territórios */
export const getOutpostDefense = (backroomsFloor: number): number => (backroomsFloor >= 18 ? 0.05 : 0) + (backroomsFloor >= 45 ? 0.15 : 0);

/** Descanso até o próximo clã marchar */
export const restClanAssault = (random: Random = Math.random): ClanAssaultState => ({
    nextInMs: Math.round(between(ASSAULT_MIN_WAIT_MS, ASSAULT_MAX_WAIT_MS, random)),
    assault: null
});

function launchAssault(owned: Territory[], territories: Territory[], random: Random): ClanAssault {
    // Só ataca quem faz fronteira: terras cercadas pelas suas ficam seguras. Sem clã vizinho, vem uma expedição de longe.
    const neighbors = getNeighbors(territories);
    const clansAround = (t: Territory) => GUILD_CLANS.filter(c => territories.some(n => n.owner === c && neighbors.get(t.id)?.includes(n.id)));
    const frontier = owned.filter(t => clansAround(t).length > 0);
    const target = pick(frontier.length > 0 ? frontier : owned, random);
    const present = frontier.length > 0 ? clansAround(target) : GUILD_CLANS.filter(c => territories.some(t => t.owner === c));
    return {
        territoryId: target.id,
        clan: pick(present.length > 0 ? present : GUILD_CLANS, random),
        power: Math.max(1, Math.floor(target.difficulty * between(ASSAULT_MIN_FORCE, ASSAULT_MAX_FORCE, random))),
        remainingMs: ASSAULT_WARNING_MS,
        reinforced: false
    };
}

export type ClanAssaultEvent =
    | { type: 'warning'; assault: ClanAssault; territory: Territory }
    | { type: 'held' | 'lost'; assault: ClanAssault; territory: Territory };

export function tickClanAssault(
    state: ClanAssaultState, elapsedMs: number, territories: Territory[], guildDefense = 0, random: Random = Math.random
): { state: ClanAssaultState; event: ClanAssaultEvent | null } {
    const step = Math.min(MAX_STEP_MS, Math.max(0, elapsedMs));
    const owned = territories.filter(t => isLand(t) && t.owner === 'player');

    if (state.assault) {
        const territory = owned.find(t => t.id === state.assault!.territoryId);
        // Mapa novo ou território que já não é do jogador: o ataque se desfaz
        if (!territory) return { state: restClanAssault(random), event: null };
        const assault = { ...state.assault, remainingMs: state.assault.remainingMs - step };
        if (assault.remainingMs > 0) return { state: { ...state, assault }, event: null };
        const held = random() < getHoldChance(territory, assault, guildDefense);
        return { state: restClanAssault(random), event: { type: held ? 'held' : 'lost', assault, territory } };
    }

    if (owned.length < ASSAULT_MIN_TERRITORIES) return { state, event: null };
    const nextInMs = state.nextInMs - step;
    if (nextInMs > 0) return { state: { ...state, nextInMs }, event: null };
    const assault = launchAssault(owned, territories, random);
    return {
        state: { nextInMs: 0, assault },
        event: { type: 'warning', assault, territory: owned.find(t => t.id === assault.territoryId)! }
    };
}

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Save ausente ou estragado volta ao início, sem ataque em curso. */
export function restoreClanAssault(saved: unknown): ClanAssaultState {
    const s = saved as Partial<ClanAssaultState> | null | undefined;
    if (!s || !finite(s.nextInMs)) return INITIAL_CLAN_ASSAULT;
    const nextInMs = Math.min(ASSAULT_MAX_WAIT_MS, Math.max(0, s.nextInMs));
    const a = s.assault;
    if (!a) return { nextInMs, assault: null };
    if (typeof a.territoryId !== 'string' || !GUILD_CLANS.includes(a.clan) || !finite(a.power) || !finite(a.remainingMs)) return INITIAL_CLAN_ASSAULT;
    return {
        nextInMs,
        assault: {
            territoryId: a.territoryId, clan: a.clan, power: Math.max(1, a.power),
            remainingMs: Math.min(ASSAULT_WARNING_MS, Math.max(0, a.remainingMs)), reinforced: a.reinforced === true
        }
    };
}

export const formatAssaultTime = (ms: number): string => {
    const seconds = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};
