import type { DungeonInteraction, DungeonMastery } from './types';

/** Custo em Fichas da Masmorra. A tela e a compra usam a mesma conta. */
export const getMasteryCost = (level: number): number => Math.floor(10 * Math.pow(1.5, Math.max(0, level)));

export interface DungeonReward { gold: number; xp: number; tokens: number; itemChance: number }

export function getDungeonReward(event: DungeonInteraction, mastery: DungeonMastery): DungeonReward {
    const level = Math.max(1, event.level || 1);
    const xp = Math.floor((event.mob?.xp ?? 0) * (1 + mastery.slayerLevel * 0.2));
    const itemChance = Math.min(1, 0.3 + mastery.looterLevel * 0.05);
    switch (event.type) {
        case 'chest': return { gold: 100 * level, xp: 0, tokens: 2, itemChance };
        case 'enemy': return { gold: 0, xp, tokens: 1, itemChance: 0 };
        case 'boss': return { gold: 250 * level, xp, tokens: 5, itemChance };
        case 'exit': return { gold: 0, xp: 0, tokens: 3, itemChance: 0 };
        default: return { gold: 0, xp: 0, tokens: 0, itemChance: 0 };
    }
}
