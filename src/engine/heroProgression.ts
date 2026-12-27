import type { Hero } from './types';

export const STAT_POINTS_PER_LEVEL = 5;

const CURVE: number[] = [0, 100];

/**
 * XP para sair de `level`. Segue o ×1,5 original até a curva polinomial ficar mais barata
 * (por volta do nível 13); sem isso, a evolução de classe no nível 50 seria inalcançável.
 */
export function getHeroMaxXp(level: number): number {
    const safe = Math.max(1, Math.floor(Number.isFinite(level) ? level : 1));
    const poly = Math.floor(100 * Math.pow(safe, 1.8));
    if (safe > 60) return poly;
    for (let l = CURVE.length; l <= safe; l++) CURVE[l] = Math.floor(CURVE[l - 1] * 1.5);
    return Math.min(CURVE[safe], poly);
}

type HeroXp = Pick<Hero, 'level' | 'xp' | 'maxXp' | 'statPoints'>;

/** Soma XP e resolve todos os níveis ganhos. Único caminho de subida de nível dos heróis. */
export function gainHeroXp(hero: Partial<HeroXp>, amount: number): HeroXp {
    let level = Math.max(1, hero.level || 1);
    let xp = Math.max(0, hero.xp || 0) + Math.max(0, Number.isFinite(amount) ? amount : 0);
    let statPoints = hero.statPoints || 0;
    let maxXp = getHeroMaxXp(level);
    while (xp >= maxXp) {
        xp -= maxXp;
        level++;
        statPoints += STAT_POINTS_PER_LEVEL;
        maxXp = getHeroMaxXp(level);
    }
    return { level, xp, maxXp, statPoints };
}

/** Devolve o herói ao estado de fábrica. Vale para Renascimento e Ascensão do Vazio. */
export function resetHero(hero: Hero, template: Hero | undefined, level = 1): Hero {
    const base = template ?? hero;
    return {
        ...base,
        stats: base.stats ? { ...base.stats } : base.stats,
        level,
        xp: 0,
        maxXp: getHeroMaxXp(level),
        // Nível inicial maior vem com os pontos de atributo correspondentes
        statPoints: (level - 1) * STAT_POINTS_PER_LEVEL,
        unlocked: hero.unlocked,
        assignment: hero.assignment
    };
}
