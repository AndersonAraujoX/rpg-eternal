import type { Building } from './types';

/**
 * Regra única de abertura das eras. Árvore da Jornada, portões, atalhos e botões leem daqui,
 * para que nada apareça como "aberto" quando o clique ainda seria recusado.
 *
 * `bossLevel` é o maior nível de chefe já alcançado: renascer não fecha o que foi aberto por mérito.
 */
export interface AccessRuleState {
    bossLevel?: number;
    highestFloor?: number;
    buildings?: Array<Pick<Building, 'id' | 'level'>>;
    backroomsUnlockedTechs?: string[];
    industryUnlocked?: boolean;
    outerSpaceUnlocked?: boolean;
    hasGuild?: boolean;
}

export const TOWN_GATE = 10;
export const BACKROOMS_BOSS_GATE = 30;
export const GUILD_FLOOR_GATE = 40;
export const INDUSTRY_FLOOR_GATE = 50;
export const GALAXY_BOSS_GATE = 100;
export const BACKROOMS_FLOORS = 100;

export const INDUSTRY_GATE_TECHS: readonly string[] = ['dimensional_science_pack', 'tech_automation_1', 'alchemical_distill'];
export const GALAXY_GATE_TECHS: readonly string[] = ['space_warp', 'space_tech'];

const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : 0);

export const hasBuilding = (state: AccessRuleState, id: string): boolean =>
    Array.isArray(state.buildings) && state.buildings.some(b => Boolean(b) && b.id === id && n(b.level) > 0);

export const hasAnyTech = (state: AccessRuleState, ids: readonly string[]): boolean =>
    Array.isArray(state.backroomsUnlockedTechs) && state.backroomsUnlockedTechs.some(t => ids.includes(t));

export const isTownOpen = (s: AccessRuleState): boolean => n(s.highestFloor) >= TOWN_GATE || n(s.bossLevel) >= TOWN_GATE;

export const isGuildOpen = (s: AccessRuleState): boolean => hasBuilding(s, 'guild_hall') || s.hasGuild === true;

export const isMarketOpen = (s: AccessRuleState): boolean => hasBuilding(s, 'market_hall');

export const isBackroomsOpen = (s: AccessRuleState): boolean => hasBuilding(s, 'backrooms_manager');

export const isIndustryOpen = (s: AccessRuleState): boolean => hasBuilding(s, 'industry') || s.industryUnlocked === true;

/** Já dá para erguer a Indústria: ela depende da ciência do M.E.G., não só de ouro. */
export const canBuildIndustry = (s: AccessRuleState): boolean =>
    isIndustryOpen(s) || (isBackroomsOpen(s) && (hasAnyTech(s, INDUSTRY_GATE_TECHS) || n(s.highestFloor) >= INDUSTRY_FLOOR_GATE));

export const isGalaxyOpen = (s: AccessRuleState): boolean => s.outerSpaceUnlocked === true || hasAnyTech(s, GALAXY_GATE_TECHS);

/** Rota alternativa à Dobra Espacial: força bruta, mas ainda com uma Indústria para erguer a nave. */
export const canOpenGalaxy = (s: AccessRuleState): { unlocked: boolean; reason?: string } => {
    if (isGalaxyOpen(s)) return { unlocked: true };
    if (!isIndustryOpen(s)) return { unlocked: false, reason: 'Construa a Indústria na Vila antes de ir ao espaço.' };
    if (n(s.bossLevel) < GALAXY_BOSS_GATE) {
        return { unlocked: false, reason: `Pesquise a Dobra Espacial no M.E.G. ou derrote o Chefe Nv. ${GALAXY_BOSS_GATE}.` };
    }
    return { unlocked: true };
};

/** Progresso de algo que ainda precisa ser construído: cumprir o marco sozinho nunca mostra 100%. */
export const milestoneProgress = (current: number, max: number, open: boolean) => {
    const c = open ? max : Math.min(max, n(current));
    return { current: c, max, percentage: open ? 100 : Math.min(90, Math.floor((c / max) * 100)) };
};
