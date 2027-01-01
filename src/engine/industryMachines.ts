import { BACKROOMS_RESEARCHES } from './backrooms';
import { MACHINES } from './industry';
import type { DroneTier } from './logisticsNetwork';

/**
 * Marcos da M.E.G. que abrem cada época da Indústria, em ordem. Um marco libera de uma vez as
 * máquinas e receitas da época; `also` são pesquisas de saves antigos que já abriam parte dela.
 */
const ERA_MILESTONES: Array<{ techId: string; also: string[] }> = [
    { techId: 'steam_engine', also: [] },
    { techId: 'superconductors_liminal', also: ['large_mining'] },
    { techId: 'fission_nuclear', also: ['quantum_automation', 'silicon_network'] },
    { techId: 'hyperdense_alloy_hull', also: [] }
];

/** Regra única: qual marco da M.E.G. libera cada máquina. As que não estão aqui já vêm prontas. */
export const MACHINE_TECHS: Record<string, string> = {
    steam_engine: 'steam_engine',
    research_lab: 'steam_engine',
    steel_furnace: 'steam_engine',
    air_purifier: 'steam_engine',
    electric_miner: 'superconductors_liminal',
    solar_panel: 'superconductors_liminal',
    assembler_2: 'superconductors_liminal',
    oil_pumpjack: 'superconductors_liminal',
    oil_refinery: 'superconductors_liminal',
    chemical_plant: 'superconductors_liminal',
    liminal_beacon_station: 'liminal_beacons',
    centrifuge: 'fission_nuclear',
    nuclear_reactor: 'fission_nuclear',
    electric_furnace: 'fission_nuclear',
    assembler_3: 'fission_nuclear',
    antimatter_reactor: 'antimatter_reactor',
    rocket_silo: 'hyperdense_alloy_hull'
};

export const DRONE_TECHS: Record<DroneTier, string> = {
    mk1: 'superconductors_liminal',
    mk2: 'quantum_automation',
    mk3_starlight: 'silicon_network'
};

const ERA_RECIPES: Record<string, string[]> = {
    steam_engine: ['gen_steam', 'clean_air', 'smelt_steel', 'craft_engine', 'craft_fast_inserter', 'craft_science_gray', 'craft_catapult'],
    superconductors_liminal: [
        'gen_solar', 'pump_oil', 'refine_basic_oil', 'craft_plastic', 'craft_sulfur', 'craft_sulfuric_acid', 'craft_battery',
        'craft_advanced_circuit', 'craft_processing_unit', 'craft_electric_engine', 'craft_science_blue', 'craft_science_purple',
        'craft_speed_mod', 'craft_prod_mod', 'craft_eff_mod', 'craft_eff_mod_3'
    ],
    liminal_beacons: ['craft_liminal_beacon'],
    fission_nuclear: ['mine_uranium', 'process_uranium', 'craft_fuel_cell', 'gen_nuclear', 'craft_low_density', 'craft_science_yellow'],
    quantum_automation: ['craft_quantum_inserter', 'craft_space_matter_belt'],
    dimensional_science_pack: ['craft_science_dimensional'],
    antimatter_reactor: ['gen_antimatter'],
    hyperdense_alloy_hull: ['craft_rocket_fuel', 'craft_rocket_control', 'craft_satellite']
};

/** O marco da M.E.G. de cada receita. As que não estão aqui já vêm prontas ou abrem pelo andar. */
export const RECIPE_MEG_TECHS: Record<string, string> = Object.fromEntries(
    Object.entries(ERA_RECIPES).flatMap(([techId, recipes]) => recipes.map(id => [id, techId]))
);

export interface MegTechLock {
    techId: string;
    techName: string;
    floor: number;
}

/** Quem chegou a uma época leva também as anteriores. */
const hasMegTech = (techId: string, unlockedTechs: readonly string[]): boolean => {
    if (unlockedTechs.includes(techId)) return true;
    const era = ERA_MILESTONES.findIndex(m => m.techId === techId);
    return era >= 0 && ERA_MILESTONES.slice(era).some(m => [m.techId, ...m.also].some(id => unlockedTechs.includes(id)));
};

export const getMegTechLock = (techId: string | undefined, unlockedTechs: readonly string[]): MegTechLock | null => {
    if (!techId || hasMegTech(techId, unlockedTechs)) return null;
    const tech = BACKROOMS_RESEARCHES.find(t => t.id === techId);
    return { techId, techName: tech?.name ?? techId, floor: tech?.minFloor ?? 0 };
};

/** O que falta para construir a máquina; `null` quando ela já está liberada. */
export const getMachineLock = (machineId: string, unlockedTechs: readonly string[]): MegTechLock | null =>
    getMegTechLock(MACHINE_TECHS[machineId], unlockedTechs);

export const getDroneLock = (tier: DroneTier, unlockedTechs: readonly string[]): MegTechLock | null =>
    getMegTechLock(DRONE_TECHS[tier], unlockedTechs);

export const describeLock = (lock: MegTechLock): string => `M.E.G.: ${lock.techName} (andar ${lock.floor})`;

const DRONE_NAMES: Record<DroneTier, string> = { mk1: 'Drone Mk1', mk2: 'Drone Mk2', mk3_starlight: 'Drone Mk3' };

/** Nomes das máquinas e drones que uma tecnologia da M.E.G. libera. */
export const getMachinesFromTech = (techId: string): string[] => [
    ...MACHINES.filter(m => MACHINE_TECHS[m.id] === techId).map(m => m.name),
    ...(Object.keys(DRONE_TECHS) as DroneTier[]).filter(t => DRONE_TECHS[t] === techId).map(t => DRONE_NAMES[t])
];

export const countRecipesFromTech = (techId: string): number => ERA_RECIPES[techId]?.length ?? 0;
