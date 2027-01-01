import { isGuildLeader } from './guild';
import { siegeWinChance } from './guildWar';
import { getCompanionStrength, getSiegeReward } from './guildWarMoba';
import type { Guild, Territory } from './types';
import { getReachableTargets } from './warFront';

/**
 * Conquistas automáticas: de tempos em tempos os membros da guilda marcham sozinhos contra um território ao alcance.
 * O relógio só anda com o jogo aberto, como o dos ataques dos clãs. Não custa ouro e perder não tira nada.
 */
export interface GuildExpeditionState {
    enabled: boolean;
    /** Tempo de jogo até os membros procurarem um alvo */
    nextInMs: number;
    march: { territoryId: string; remainingMs: number } | null;
}

export const EXPEDITION_GUILD_LEVEL = 5;
export const EXPEDITION_MARCH_MS = 2 * 60_000;
export const EXPEDITION_MIN_WAIT_MS = 10 * 60_000;
export const EXPEDITION_MAX_WAIT_MS = 15 * 60_000;
/** Os membros só marcham com poder sobrando: pelo menos a mesma força do território */
export const EXPEDITION_MIN_RATIO = 1;
/** Quem luta a batalha ganha o XP inteiro e o ouro; a conquista automática rende só parte do XP */
const EXPEDITION_XP_SHARE = 0.5;
/** Aba suspensa ou computador em repouso não adianta o relógio */
const MAX_STEP_MS = 5000;

export const INITIAL_GUILD_EXPEDITION: GuildExpeditionState = { enabled: true, nextInMs: EXPEDITION_MIN_WAIT_MS, march: null };

type Random = () => number;
type ExpeditionGuild = Pick<Guild, 'level' | 'totalContribution' | 'members' | 'champions'> | null | undefined;

export const isExpeditionUnlocked = (guild: ExpeditionGuild): boolean =>
    isGuildLeader(guild) && (guild?.level ?? 0) >= EXPEDITION_GUILD_LEVEL;

/** Sem os heróis, os membros têm de 60% a 110% do poder da equipe, conforme a guilda cresce */
export const getExpeditionPower = (partyPower: number, guild: ExpeditionGuild): number =>
    Math.max(0, Math.floor(partyPower * getCompanionStrength(guild)));

export const getExpeditionChance = (power: number, territory: Pick<Territory, 'difficulty'>): number =>
    siegeWinChance(power / Math.max(1, territory.difficulty));

export const getExpeditionXp = (difficulty: number): number => Math.floor(getSiegeReward(difficulty).guildXp * EXPEDITION_XP_SHARE);

/** Territórios ao alcance que os membros têm força para tentar */
export const getExpeditionTargets = (territories: Territory[], power: number): Territory[] =>
    getReachableTargets(territories).filter(t => power >= t.difficulty * EXPEDITION_MIN_RATIO);

const rest = (state: GuildExpeditionState, random: Random): GuildExpeditionState => ({
    ...state, march: null, nextInMs: Math.round(EXPEDITION_MIN_WAIT_MS + random() * (EXPEDITION_MAX_WAIT_MS - EXPEDITION_MIN_WAIT_MS))
});

export interface GuildExpeditionEvent { type: 'march' | 'conquered' | 'repelled'; territory: Territory }

export function tickGuildExpedition(
    state: GuildExpeditionState, elapsedMs: number, territories: Territory[], power: number, random: Random = Math.random
): { state: GuildExpeditionState; event: GuildExpeditionEvent | null } {
    if (!state.enabled) return { state, event: null };
    const step = Math.min(MAX_STEP_MS, Math.max(0, elapsedMs));

    if (state.march) {
        const { territoryId } = state.march;
        const territory = getReachableTargets(territories).find(t => t.id === territoryId);
        // Mapa novo, terra já conquistada por você ou fora de alcance: os membros voltam
        if (!territory) return { state: rest(state, random), event: null };
        const remainingMs = state.march.remainingMs - step;
        if (remainingMs > 0) return { state: { ...state, march: { territoryId, remainingMs } }, event: null };
        const won = random() < getExpeditionChance(power, territory);
        return { state: rest(state, random), event: { type: won ? 'conquered' : 'repelled', territory } };
    }

    const nextInMs = Math.max(0, state.nextInMs - step);
    if (nextInMs > 0) return { state: { ...state, nextInMs }, event: null };
    const targets = getExpeditionTargets(territories, power);
    // Sem alvo possível, ficam de prontidão e saem assim que houver um
    if (targets.length === 0) return { state: state.nextInMs === 0 ? state : { ...state, nextInMs: 0 }, event: null };
    const territory = targets[Math.min(targets.length - 1, Math.floor(random() * targets.length))];
    return { state: { ...state, nextInMs: 0, march: { territoryId: territory.id, remainingMs: EXPEDITION_MARCH_MS } }, event: { type: 'march', territory } };
}

/** Desligar chama de volta quem está marchando */
export const setExpeditionEnabled = (state: GuildExpeditionState, enabled: boolean): GuildExpeditionState =>
    state.enabled === enabled ? state : { enabled, march: null, nextInMs: state.march ? EXPEDITION_MIN_WAIT_MS : state.nextInMs };

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Save ausente ou estragado volta ao início */
export function restoreGuildExpedition(saved: unknown): GuildExpeditionState {
    const s = saved as Partial<GuildExpeditionState> | null | undefined;
    if (!s || !finite(s.nextInMs)) return INITIAL_GUILD_EXPEDITION;
    const march = s.march && typeof s.march.territoryId === 'string' && finite(s.march.remainingMs)
        ? { territoryId: s.march.territoryId, remainingMs: Math.min(EXPEDITION_MARCH_MS, Math.max(0, s.march.remainingMs)) } : null;
    const enabled = s.enabled !== false;
    return { enabled, nextInMs: Math.min(EXPEDITION_MAX_WAIT_MS, Math.max(0, s.nextInMs)), march: enabled ? march : null };
}
