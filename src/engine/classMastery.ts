import { CLASS_TALENTS } from '../data/masteryData';
import { getBaseClass } from './classes';
import type { ClassMastery } from './types';

const FIRST_LEVEL_XP = 100;
const MAX_LEVEL = 200;

const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);

const nextLevelXp = (xp: number): number => Math.floor(xp * 1.5);

/** XP acumulado desde o nível 1. */
function getTotalXp(m: Partial<ClassMastery>): number {
    let total = count(m.xp);
    let need = FIRST_LEVEL_XP;
    for (let level = 1; level < Math.min(MAX_LEVEL, count(m.level)); level++) {
        total += need;
        need = nextLevelXp(need);
    }
    return total;
}

function mergeMastery(a: Partial<ClassMastery>, b: Partial<ClassMastery>): ClassMastery {
    let xp = getTotalXp(a) + getTotalXp(b);
    let level = 1;
    let maxXp = FIRST_LEVEL_XP;
    while (xp >= maxXp && level < MAX_LEVEL) {
        xp -= maxXp;
        level++;
        maxXp = nextLevelXp(maxXp);
    }
    return {
        level,
        xp,
        maxXp,
        // Pontos já ganhos são mantidos, mesmo que o nível somado renda menos
        points: count(a.points) + count(b.points),
        unlockedTalents: [...new Set([...(a.unlockedTalents ?? []), ...(b.unlockedTalents ?? [])])]
    };
}

/**
 * Saves antigos guardavam a Maestria do herói evoluído separada ("Warlord"), numa classe sem talentos.
 * Junta esse progresso à classe original. Devolve o mesmo objeto se não houver nada a juntar.
 */
export function mergeEvolvedMastery(mastery: Record<string, ClassMastery>): Record<string, ClassMastery> {
    const evolved = Object.keys(mastery).filter(cls => getBaseClass(cls) !== cls);
    if (evolved.length === 0) return mastery;
    const merged = { ...mastery };
    for (const cls of evolved) {
        const base = getBaseClass(cls);
        merged[base] = mergeMastery(merged[base] ?? {}, merged[cls] ?? {});
        delete merged[cls];
    }
    return merged;
}

/** Quantos talentos os pontos guardados já pagam. Alimenta o aviso do menu. */
export const countAffordableTalents = (mastery: Record<string, ClassMastery>): number =>
    Object.entries(CLASS_TALENTS).reduce((sum, [cls, talents]) => {
        let points = count(mastery[cls]?.points);
        const owned = mastery[cls]?.unlockedTalents ?? [];
        return sum + talents.filter(t => !owned.includes(t.id) && (points -= t.pointsCost) >= 0).length;
    }, 0);
