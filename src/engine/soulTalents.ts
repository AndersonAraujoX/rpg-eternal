import { INITIAL_TALENTS } from './initialData';
import type { Talent } from './types';

/** Completa a lista salva com o catálogo: saves antigos podem ter vindo sem nenhum talento. */
export function hydrateTalents(saved: unknown): Talent[] {
    const list: Talent[] = Array.isArray(saved) ? saved.filter(t => t && typeof t.id === 'string') : [];
    const known = INITIAL_TALENTS.map(base => {
        const old = list.find(t => t.id === base.id);
        return old ? { ...base, level: old.level ?? base.level, cost: old.cost ?? base.cost } : base;
    });
    return [...known, ...list.filter(t => !INITIAL_TALENTS.some(base => base.id === t.id))];
}

/** Quantos níveis as Almas pagam, até `amount`. O preço sobe a cada nível. */
export function planTalentPurchase(talent: Talent, amount: number, souls: number): { levels: number; total: number; nextCost: number } {
    const limit = Math.min(Math.max(1, Math.floor(amount) || 1), talent.maxLevel - talent.level);
    let levels = 0;
    let total = 0;
    let nextCost = talent.cost;
    while (levels < limit && total + nextCost <= souls) {
        total += nextCost;
        levels++;
        nextCost = Math.floor(nextCost * talent.costScaling);
    }
    return { levels, total, nextCost };
}
