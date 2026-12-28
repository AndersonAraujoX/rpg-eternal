/**
 * Modular Space Fleet & Asteroid Mining Engine
 * Bridges Industry, Space Galaxy Exploration, and Cosmic Ore Refining.
 */

export type ShipHullType = 'scout_chassis' | 'corvette_chassis' | 'dreadnought_chassis';
export type ShipEngineType = 'chemical_thruster' | 'ion_engine' | 'tachyon_warp_drive';
export type ShipToolType = 'plasma_cutter' | 'subatomic_drill' | 'tachyon_harvester';

export interface SpaceMiningShip {
    id: string;
    name: string;
    hull: ShipHullType;
    engine: ShipEngineType;
    tool: ShipToolType;
    cargoCapacity: number;
    miningRatePerSecond: number;
    fuelCostPerMission: number;
    speedMultiplier: number;
    isBusy: boolean;
}

export interface AsteroidSector {
    id: string;
    name: string;
    distanceUnits: number;
    oreType: string;
    richnessMultiplier: number;
    hazardRisk: number; // 0.0 to 1.0 chance of encounter
}

export interface MiningMission {
    id: string;
    shipId: string;
    sectorId: string;
    oreType: string;
    durationSeconds: number;
    startedAt: number;
    elapsedSeconds: number;
    completed: boolean;
    collectedOre: number;
    hazardsAvoided: number;
    claimed: boolean;
}

export const SECTORS: AsteroidSector[] = [
    {
        id: 'sector_alpha_belt',
        name: 'Cinturão de Asteroides Alfa',
        distanceUnits: 50,
        oreType: 'starlight_ore',
        richnessMultiplier: 1.0,
        hazardRisk: 0.10
    },
    {
        id: 'sector_nebula_chasm',
        name: 'Abismo de Nebulosa',
        distanceUnits: 120,
        oreType: 'void_alloy',
        richnessMultiplier: 1.8,
        hazardRisk: 0.25
    },
    {
        id: 'sector_singularity_rim',
        name: 'Borda da Singularidade',
        distanceUnits: 300,
        oreType: 'astral_platinum',
        richnessMultiplier: 3.0,
        hazardRisk: 0.40
    }
];

/**
 * Assembles a modular mining ship based on chosen chassis, propulsion, and harvesting components.
 */
export const assembleShip = (
    id: string,
    name: string,
    hull: ShipHullType,
    engine: ShipEngineType,
    tool: ShipToolType
): SpaceMiningShip => {
    if (!id || !name) {
        throw new Error('Valid id and name are required to assemble a ship.');
    }

    const hullStats: Record<ShipHullType, { cargo: number; fuel: number }> = {
        scout_chassis: { cargo: 100, fuel: 10 },
        corvette_chassis: { cargo: 300, fuel: 25 },
        dreadnought_chassis: { cargo: 1000, fuel: 60 }
    };

    const engineStats: Record<ShipEngineType, { speed: number; fuelMult: number }> = {
        chemical_thruster: { speed: 1.0, fuelMult: 1.0 },
        ion_engine: { speed: 1.8, fuelMult: 1.2 },
        tachyon_warp_drive: { speed: 3.5, fuelMult: 1.5 }
    };

    const toolStats: Record<ShipToolType, { rate: number }> = {
        plasma_cutter: { rate: 2.0 },
        subatomic_drill: { rate: 5.0 },
        tachyon_harvester: { rate: 12.0 }
    };

    const h = hullStats[hull];
    const e = engineStats[engine];
    const t = toolStats[tool];

    return {
        id,
        name,
        hull,
        engine,
        tool,
        cargoCapacity: h.cargo,
        miningRatePerSecond: t.rate,
        fuelCostPerMission: Math.floor(h.fuel * e.fuelMult),
        speedMultiplier: e.speed,
        isBusy: false
    };
};

/**
 * Dispatches an idle ship to an asteroid mining sector.
 */
export const dispatchFleetMission = (
    ship: SpaceMiningShip,
    sector: AsteroidSector,
    startTime: number,
    fuelAvailable: number
): { mission: MiningMission; updatedShip: SpaceMiningShip; fuelConsumed: number } => {
    if (ship.isBusy) {
        throw new Error('Ship is already on an active mission.');
    }
    if (fuelAvailable < ship.fuelCostPerMission) {
        throw new Error(`Insufficient fuel: requires ${ship.fuelCostPerMission}, available ${fuelAvailable}.`);
    }

    // Base travel time = distanceUnits / speedMultiplier
    const missionDuration = Math.max(10, Math.floor(sector.distanceUnits / ship.speedMultiplier));

    const mission: MiningMission = {
        id: `mission_${ship.id}_${startTime}`,
        shipId: ship.id,
        sectorId: sector.id,
        oreType: sector.oreType,
        durationSeconds: missionDuration,
        startedAt: startTime,
        elapsedSeconds: 0,
        completed: false,
        collectedOre: 0,
        hazardsAvoided: 0,
        claimed: false
    };

    return {
        mission,
        updatedShip: { ...ship, isBusy: true },
        fuelConsumed: ship.fuelCostPerMission
    };
};

/**
 * Simulates mission progression over a tick interval.
 */
export const simulateFleetMissionTick = (
    mission: MiningMission,
    ship: SpaceMiningShip,
    sector: AsteroidSector,
    deltaSeconds: number
): MiningMission => {
    if (mission.completed || deltaSeconds <= 0) {
        return mission;
    }

    const newElapsed = Math.min(mission.durationSeconds, mission.elapsedSeconds + deltaSeconds);
    const isNowDone = newElapsed >= mission.durationSeconds;

    // Calculate mined ore
    const yieldMined = Math.min(
        ship.cargoCapacity,
        Math.floor(newElapsed * ship.miningRatePerSecond * sector.richnessMultiplier)
    );

    return {
        ...mission,
        elapsedSeconds: newElapsed,
        completed: isNowDone,
        collectedOre: yieldMined
    };
};

/**
 * Claims mission rewards and frees the ship.
 */
export const claimMissionCargo = (
    mission: MiningMission,
    ship: SpaceMiningShip
): { updatedMission: MiningMission; freedShip: SpaceMiningShip; oreGained: { oreType: string; amount: number } } => {
    if (!mission.completed) {
        throw new Error('Cannot claim loot from an incomplete mission.');
    }
    if (mission.claimed) {
        throw new Error('Cargo has already been claimed.');
    }

    return {
        updatedMission: { ...mission, claimed: true },
        freedShip: { ...ship, isBusy: false },
        oreGained: { oreType: mission.oreType, amount: mission.collectedOre }
    };
};

/** Preço base (ouro) dos minérios espaciais no Mercado. */
export const SPACE_ORES: Record<string, { name: string; emoji: string; price: number }> = {
    starlight_ore: { name: 'Minério Estelar', emoji: '✨', price: 15 },
    void_alloy: { name: 'Liga do Vazio', emoji: '🟣', price: 30 },
    astral_platinum: { name: 'Platina Astral', emoji: '💠', price: 60 }
};

export interface ShipBlueprint {
    id: string;
    name: string;
    hull: ShipHullType;
    engine: ShipEngineType;
    tool: ShipToolType;
    goldCost: number;
    /** Placas de Aço vindas da Indústria */
    steelCost: number;
}

export const SHIP_BLUEPRINTS: ShipBlueprint[] = [
    { id: 'scout', name: 'Batedor', hull: 'scout_chassis', engine: 'chemical_thruster', tool: 'plasma_cutter', goldCost: 5000, steelCost: 20 },
    { id: 'corvette', name: 'Corveta', hull: 'corvette_chassis', engine: 'ion_engine', tool: 'subatomic_drill', goldCost: 50000, steelCost: 100 },
    { id: 'dreadnought', name: 'Couraçado', hull: 'dreadnought_chassis', engine: 'tachyon_warp_drive', tool: 'tachyon_harvester', goldCost: 500000, steelCost: 500 }
];

export const MAX_FLEET_SIZE = 5;

export const DREADNOUGHT_TECH_ID = 'hyperdense_alloy_hull';

/** Propulsão de Antimatéria: 25% menos tempo de missão, com a mesma carga no fim. */
export const getPropulsionMult = (techs: readonly string[]): number => techs.includes('antimatter_prop') ? 1 / 0.75 : 1;

/** Mineração de Asteroides: +40% de minério na coleta. */
export const getOreMult = (techs: readonly string[]): number => techs.includes('asteroid_mining') ? 1.4 : 1;

/** Portal do Vazio Estelar: o que cada expedição traz além do minério; setores ricos rendem mais. */
export const getVoidPortalLoot = (techs: readonly string[], richness: number): { cosmicDust: number; voidMatter: number } =>
    techs.includes('stellar_void_portal')
        ? { cosmicDust: Math.round(10 * richness), voidMatter: Math.max(1, Math.floor(richness)) }
        : { cosmicDust: 0, voidMatter: 0 };
