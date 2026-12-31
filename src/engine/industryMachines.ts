import { BACKROOMS_RESEARCHES } from './backrooms';
import { MACHINES } from './industry';
import type { DroneTier } from './logisticsNetwork';

/** Única máquina que a Vila opera sem a ciência da M.E.G.: a extração manual. */
export const MANUAL_MACHINE_ID = 'burner_miner';

/** Regra única: qual tecnologia da M.E.G. libera cada máquina da Indústria. */
export const MACHINE_TECHS: Record<string, string> = {
    stone_furnace: 'iron_metallurgy',
    assembler_1: 'windmills',
    water_wheel: 'windmills',
    steam_engine: 'steam_engine',
    research_lab: 'steam_engine',
    steel_furnace: 'steam_engine',
    electric_miner: 'superconductors_liminal',
    solar_panel: 'superconductors_liminal',
    assembler_2: 'superconductors_liminal',
    oil_pumpjack: 'large_mining',
    oil_refinery: 'large_mining',
    chemical_plant: 'large_mining',
    liminal_beacon_station: 'liminal_beacons',
    centrifuge: 'fission_nuclear',
    nuclear_reactor: 'fission_nuclear',
    electric_furnace: 'quantum_automation',
    assembler_3: 'silicon_network',
    antimatter_reactor: 'antimatter_reactor',
    rocket_silo: 'hyperdense_alloy_hull'
};

export const DRONE_TECHS: Record<DroneTier, string> = {
    mk1: 'superconductors_liminal',
    mk2: 'quantum_automation',
    mk3_starlight: 'silicon_network'
};

/** Receitas anômalas que também nascem de uma pesquisa da M.E.G. */
export const RECIPE_MEG_TECHS: Record<string, string> = {
    craft_eff_mod_3: 'superconductors_liminal',
    craft_liminal_beacon: 'liminal_beacons',
    craft_quantum_inserter: 'quantum_automation',
    craft_space_matter_belt: 'quantum_automation',
    craft_science_dimensional: 'dimensional_science_pack',
    gen_antimatter: 'antimatter_reactor'
};

export interface MegTechLock {
    techId: string;
    techName: string;
    floor: number;
}

export const getMegTechLock = (techId: string | undefined, unlockedTechs: readonly string[]): MegTechLock | null => {
    if (!techId || unlockedTechs.includes(techId)) return null;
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
