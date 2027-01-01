import { BACKROOMS_RESEARCHES } from './backrooms';
import { ERA_PROJECTS, MACHINE_ERAS, RECIPE_ERAS, TIER_ERAS, getEraTitle, type EraProject, type IndustryEra } from './industryEras';
import type { DroneTier } from './logisticsNetwork';

/*
 * Quem trava o quê: máquinas, níveis e receitas dependem só da era construída pela fábrica.
 * A M.E.G. descobre a planta de cada era e tem pesquisas próprias, que dão drones e velocidade.
 */

/** Pesquisas da M.E.G. que aceleram a fábrica inteira, sem nada para configurar. */
export const FACTORY_SPEED_TECHS: Record<string, number> = {
    liminal_beacons: 0.10,
    quantum_automation: 0.10,
    dimensional_science_pack: 0.10,
    antimatter_reactor: 0.15
};

export const getMegFactorySpeed = (unlockedTechs: readonly string[]): number =>
    1 + Object.entries(FACTORY_SPEED_TECHS).reduce((sum, [id, bonus]) => sum + (unlockedTechs.includes(id) ? bonus : 0), 0);

/** O texto da trava; `null` quando a era já foi construída. */
const getEraLock = (needed: IndustryEra | undefined, era: IndustryEra): string | null =>
    needed === undefined || era >= needed ? null : `Abre na ${getEraTitle(needed)}`;

/** O que falta para construir a máquina neste nível; `null` quando ela já está liberada. */
export const getMachineLock = (machineId: string, era: IndustryEra, tier = 1): string | null =>
    getEraLock(tier > 1 ? TIER_ERAS[machineId]?.[tier - 2] : MACHINE_ERAS[machineId], era);

export const getRecipeLock = (recipeId: string, era: IndustryEra): string | null => getEraLock(RECIPE_ERAS[recipeId], era);

const describeMegTech = (techId: string): string => {
    const tech = BACKROOMS_RESEARCHES.find(t => t.id === techId);
    return `M.E.G.: ${tech?.name ?? techId} (andar ${tech?.minFloor ?? 0})`;
};

/** A pesquisa da M.E.G. que traz a planta da era. */
export const describeBlueprint = (project: EraProject): string => describeMegTech(project.blueprintTechId);

export const DRONE_ERA: IndustryEra = 2;
/** Os drones melhores são pesquisas próprias da M.E.G., além da era. */
export const DRONE_TECHS: Partial<Record<DroneTier, string>> = {
    mk2: 'quantum_automation',
    mk3_starlight: 'silicon_network'
};
const DRONE_NAMES: Record<DroneTier, string> = { mk1: 'Drone Mk1', mk2: 'Drone Mk2', mk3_starlight: 'Drone Mk3' };

export const getDroneLock = (tier: DroneTier, era: IndustryEra, megTechs: readonly string[]): string | null => {
    const techId = DRONE_TECHS[tier];
    return getEraLock(DRONE_ERA, era) ?? (techId && !megTechs.includes(techId) ? describeMegTech(techId) : null);
};

/** O que uma pesquisa da M.E.G. leva à Indústria; `null` se ela não muda nada lá. */
export function getIndustryUnlockText(techId: string): string | null {
    const project = ERA_PROJECTS.find(p => p.blueprintTechId === techId);
    if (project) return `planta da ${project.title}. A cota da fábrica a constrói e abre ${project.unlocks.join(', ')}`;
    const drones = (Object.keys(DRONE_TECHS) as DroneTier[]).filter(tier => DRONE_TECHS[tier] === techId).map(tier => DRONE_NAMES[tier]);
    return drones.length > 0 ? drones.join(', ') : null;
}
