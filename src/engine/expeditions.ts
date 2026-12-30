import { EXPEDITIONS, type Expedition, type Hero } from './types';
import { GUILD_EXPEDITIONS } from './guildExpeditions';

export interface UnifiedExpeditionCatalog {
    field: Expedition[];
    guild: Expedition[];
    guildLocked: boolean;
}

/**
 * Filters unlocked heroes that are idle and sorts them by attack descending.
 */
export const getAvailableExpeditionHeroes = (heroes: Hero[]): Hero[] => {
    if (!Array.isArray(heroes)) return [];
    return heroes
        .filter(h =>
            Boolean(h) &&
            h.unlocked !== false &&
            !h.isDead &&
            h.assignment !== 'expedition' &&
            h.assignment !== 'mine' &&
            h.assignment !== 'office' &&
            !(typeof h.assignment === 'string' && h.assignment.includes('combat'))
        )
        .sort((a, b) => (b.stats?.attack ?? 0) - (a.stats?.attack ?? 0));
};

/**
 * Applies a clamped duration reduction (0 to 0.9) and enforces a minimum of 10 seconds.
 */
export const getEffectiveExpeditionDuration = (baseDuration: number, reductionFraction: number): number => {
    const safeBase = Number.isFinite(baseDuration) ? Math.max(0, baseDuration) : 0;
    const safeReduction = Number.isFinite(reductionFraction)
        ? Math.min(0.9, Math.max(0, reductionFraction))
        : 0;
    return Math.max(10, Math.floor(safeBase * (1 - safeReduction) + 1e-9));
};

/**
 * Returns the unified expedition catalog combining field patrols and guild expeditions.
 */
export const getUnifiedExpeditionCatalog = (hasGuild: boolean): UnifiedExpeditionCatalog => ({
    field: EXPEDITIONS,
    guild: GUILD_EXPEDITIONS,
    guildLocked: !hasGuild
});

export const startExpedition = (exp: Expedition, heroes: Hero[]): Hero[] => {
    // Mark heroes as assigned to expedition
    const updatedHeroes = heroes.map(h => {
        if (exp.heroIds.includes(h.id)) {
            return { ...h, assignment: 'expedition' as const };
        }
        return h;
    });
    return updatedHeroes;
};

export const checkExpeditionCompletion = (exp: Expedition): boolean => {
    if (!exp.startTime) return false;
    const now = Date.now();
    return (now - exp.startTime) >= (exp.duration * 1000);
};

export const claimExpeditionRewards = (exp: Expedition): { type: string, amount: number }[] => {
    // Generate rewards
    const rewards: { type: string, amount: number }[] = [];
    exp.rewards.forEach(r => {
        const amt = Math.floor(Math.random() * (r.max - r.min + 1)) + r.min;
        if (amt > 0) rewards.push({ type: r.type, amount: amt });
    });
    return rewards;
};
