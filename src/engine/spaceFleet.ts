/**
 * Modular Space Fleet & Asteroid Mining Engine
 * Bridges Industry, Space Galaxy Exploration, and Cosmic Ore Refining.
 */

import type { GalaxySector } from './types';

export type ShipHullType = 'scout_chassis' | 'corvette_chassis' | 'dreadnought_chassis';
export type ShipEngineType = 'chemical_thruster' | 'ion_engine' | 'tachyon_warp_drive';
export type ShipToolType = 'plasma_cutter' | 'subatomic_drill' | 'tachyon_harvester';

export type SectorHazard = 'safe' | 'low' | 'medium' | 'high' | 'extreme';

/** O papel de cada casco. Carga, velocidade e perigo puxam para lados diferentes: nenhum é o melhor em tudo. */
export interface HullProfile {
    label: string;
    role: string;
    cargo: number;
    fuel: number;
    /** Multiplica a velocidade do motor */
    speed: number;
    /** Multiplica a extração da ferramenta */
    mining: number;
    /** Multiplica o risco do setor */
    hazard: number;
    /** Reforço da Armada por nave parada na base */
    armada: number;
}

export const HULL_PROFILES: Record<ShipHullType, HullProfile> = {
    scout_chassis: {
        label: 'Batedor', role: 'A mais rápida e a que melhor desvia do perigo. Ideal para buscar Luz Estelar.',
        cargo: 100, fuel: 10, speed: 3, mining: 3, hazard: 0.4, armada: 0
    },
    corvette_chassis: {
        label: 'Corveta', role: 'Meio-termo entre velocidade, carga e consumo.',
        cargo: 300, fuel: 25, speed: 1, mining: 1, hazard: 1, armada: 0
    },
    dreadnought_chassis: {
        label: 'Couraçado', role: 'Lento e fácil de atingir, mas com carga enorme. Parado na base, reforça a Armada.',
        cargo: 2500, fuel: 60, speed: 0.35, mining: 1, hazard: 1.25, armada: 0.1
    }
};

export const ENGINE_LABELS: Record<ShipEngineType, string> = {
    chemical_thruster: 'Propulsor Químico', ion_engine: 'Motor Iônico', tachyon_warp_drive: 'Dobra de Táquions'
};

export const TOOL_LABELS: Record<ShipToolType, string> = {
    plasma_cutter: 'Cortador de Plasma', subatomic_drill: 'Broca Subatômica', tachyon_harvester: 'Colhedora de Táquions'
};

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
    /** Setor para onde o reenvio automático manda a nave */
    route?: string;
}

export interface AsteroidSector {
    id: string;
    name: string;
    distanceUnits: number;
    oreType: string;
    richnessMultiplier: number;
    hazardRisk: number; // 0.0 to 1.0 chance of encounter
    hazardLevel: SectorHazard;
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
    /** Sorteado na partida; ausente em missões de saves antigos, que voltam ilesas */
    hazardHit?: boolean;
    claimed: boolean;
}

export type SpaceOreId = 'starlight_ore' | 'void_alloy' | 'astral_platinum';

/** O minério vem do nível do setor. Os seis primeiros já rendem os dois que o Farol da Singularidade pede. */
export const getSectorOre = (level: number): SpaceOreId =>
    level >= 150 ? 'astral_platinum' : level >= 30 ? 'void_alloy' : 'starlight_ore';

const HAZARD_RISK: Record<SectorHazard, number> = { safe: 0, low: 0.10, medium: 0.25, high: 0.40, extreme: 0.60 };

/** O setor do Mapa Estelar visto pela Frota: distância é tempo de viagem, nível é riqueza e perigo é risco. */
export const getMiningSite = (sector: Pick<GalaxySector, 'id' | 'name' | 'x' | 'y' | 'level' | 'hazardLevel'>): AsteroidSector => {
    const hazardLevel = sector.hazardLevel ?? 'safe';
    return {
        id: sector.id,
        name: sector.name,
        distanceUnits: 50 + Math.round(Math.hypot(sector.x, sector.y) * 2.5),
        oreType: getSectorOre(sector.level),
        richnessMultiplier: Math.round((1 + sector.level / 125) * 10) / 10,
        hazardRisk: HAZARD_RISK[hazardLevel] ?? 0,
        hazardLevel
    };
};

const legacySite = (id: string, name: string, distanceUnits: number, oreType: SpaceOreId, richnessMultiplier: number, hazardLevel: SectorHazard): AsteroidSector =>
    ({ id, name, distanceUnits, oreType, richnessMultiplier, hazardRisk: HAZARD_RISK[hazardLevel], hazardLevel });

/** Cinturões de antes de a Frota usar o Mapa Estelar: só para as naves que já estavam a caminho. */
const LEGACY_SITES: AsteroidSector[] = [
    legacySite('sector_alpha_belt', 'Cinturão de Asteroides Alfa', 50, 'starlight_ore', 1, 'low'),
    legacySite('sector_nebula_chasm', 'Abismo de Nebulosa', 120, 'void_alloy', 1.8, 'medium'),
    legacySite('sector_singularity_rim', 'Borda da Singularidade', 300, 'astral_platinum', 3, 'high'),
    legacySite('sector_collapse_core', 'Núcleo do Colapso', 400, 'astral_platinum', 5, 'extreme')
];

/** Onde uma missão em andamento está minerando, mesmo que o setor tenha deixado de ser seu. */
export const findMissionSite = (sectorId: string, galaxy: readonly GalaxySector[]): AsteroidSector | undefined => {
    const sector = galaxy.find(s => s?.id === sectorId);
    return sector ? getMiningSite(sector) : LEGACY_SITES.find(s => s.id === sectorId);
};

/**
 * Frota vinda do save: nave ocupada é só a que tem uma missão que ainda pode terminar.
 * Sem isto, uma nave sem missão (ou em um lugar que não existe mais) ficaria presa para sempre.
 */
export const restoreFleet = (
    savedShips: readonly (SpaceMiningShip | null)[], savedMissions: readonly (MiningMission | null)[], galaxy: readonly GalaxySector[]
): { ships: SpaceMiningShip[]; missions: MiningMission[] } => {
    const ships = savedShips.filter((s): s is SpaceMiningShip => Boolean(s?.id)).map(refitShip);
    const busy = new Set<string>();
    const missions = savedMissions.filter((m): m is MiningMission => {
        if (!m || m.claimed || busy.has(m.shipId) || !ships.some(s => s.id === m.shipId)) return false;
        const canFinish = m.completed || (Number.isFinite(m.startedAt) && Number.isFinite(m.elapsedSeconds)
            && Number.isFinite(m.durationSeconds) && findMissionSite(m.sectorId, galaxy) !== undefined);
        if (canFinish) busy.add(m.shipId);
        return canFinish;
    });
    return { ships: ships.map(s => ({ ...s, isBusy: busy.has(s.id) })), missions };
};

/** O reenvio automático nunca gasta este combustível: fica para conquistar setores. */
export const AUTO_FUEL_RESERVE = 10;

/** O que um setor perigoso paga a quem volta ileso: mais minério na mesma carga e Luz Estelar. */
export const HAZARD_REWARDS: Record<SectorHazard, { oreMult: number; starlight: number }> = {
    safe: { oreMult: 1, starlight: 0 },
    low: { oreMult: 1, starlight: 0 },
    medium: { oreMult: 1, starlight: 0 },
    high: { oreMult: 1.5, starlight: 3 },
    extreme: { oreMult: 2.5, starlight: 10 }
};

/** Nave atingida: perde metade da carga e todo o prêmio do perigo. */
export const HAZARD_HIT_CARGO = 0.5;
export const SHIELD_RISK_REDUCTION = 0.15;
const MIN_SHIELD_FACTOR = 0.2;

/** Chance de ser atingida. Cada nível de Escudo acima do primeiro corta 15% do risco, até 80%. */
export const getMissionRisk = (sector: Pick<AsteroidSector, 'hazardRisk'>, hull: ShipHullType, shields = 1): number => {
    const shieldFactor = Math.max(MIN_SHIELD_FACTOR, 1 - SHIELD_RISK_REDUCTION * Math.max(0, shields - 1));
    return Math.min(0.95, Math.max(0, sector.hazardRisk * (HULL_PROFILES[hull]?.hazard ?? 1) * shieldFactor));
};

export const getHazardPayout = (sector: Pick<AsteroidSector, 'hazardLevel'> | undefined, hit: boolean | undefined): { oreMult: number; starlight: number } =>
    hit ? { oreMult: HAZARD_HIT_CARGO, starlight: 0 } : HAZARD_REWARDS[sector?.hazardLevel ?? 'low'];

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

    const h = HULL_PROFILES[hull];
    const e = engineStats[engine];
    const t = toolStats[tool];

    return {
        id,
        name,
        hull,
        engine,
        tool,
        cargoCapacity: h.cargo,
        miningRatePerSecond: t.rate * h.mining,
        fuelCostPerMission: Math.floor(h.fuel * e.fuelMult),
        speedMultiplier: Math.round(e.speed * h.speed * 10) / 10,
        isBusy: false
    };
};

/** Naves de saves antigos guardam os números da época em que foram feitas: recalcula pelos componentes. */
export const refitShip = (ship: SpaceMiningShip): SpaceMiningShip =>
    ship?.id && ship.name && ship.hull in HULL_PROFILES && ship.engine in ENGINE_LABELS && ship.tool in TOOL_LABELS
        ? { ...assembleShip(ship.id, ship.name, ship.hull, ship.engine, ship.tool), isBusy: ship.isBusy === true, ...(typeof ship.route === 'string' ? { route: ship.route } : {}) }
        : ship;

/** Couraçados parados na base; em missão, não protegem a Armada. */
export const getArmadaEscort = (ships: readonly SpaceMiningShip[]): number =>
    1 + ships.reduce((sum, s) => sum + (s.isBusy ? 0 : HULL_PROFILES[s.hull]?.armada ?? 0), 0);

export const getMissionSeconds = (sector: Pick<AsteroidSector, 'distanceUnits'>, speed: number): number =>
    Math.max(10, Math.floor(sector.distanceUnits / speed));

/** O que esperar de uma missão antes de gastar o combustível. */
export const previewMission = (
    ship: SpaceMiningShip, sector: AsteroidSector, { shields = 1, speedMult = 1, oreMult = 1 }: { shields?: number; speedMult?: number; oreMult?: number } = {}
): { seconds: number; risk: number; ore: number; oreIfHit: number; starlight: number } => {
    const seconds = getMissionSeconds(sector, ship.speedMultiplier * speedMult);
    const cargo = Math.min(ship.cargoCapacity, Math.floor(seconds * ship.miningRatePerSecond * speedMult * sector.richnessMultiplier)) * oreMult;
    const { oreMult: hazardMult, starlight } = HAZARD_REWARDS[sector.hazardLevel];
    return {
        seconds, risk: getMissionRisk(sector, ship.hull, shields), starlight,
        ore: Math.round(cargo * hazardMult), oreIfHit: Math.round(cargo * HAZARD_HIT_CARGO)
    };
};

/**
 * Dispatches an idle ship to an asteroid mining sector.
 */
export const dispatchFleetMission = (
    ship: SpaceMiningShip,
    sector: AsteroidSector,
    startTime: number,
    fuelAvailable: number,
    { shields = 1, rng = Math.random }: { shields?: number; rng?: () => number } = {}
): { mission: MiningMission; updatedShip: SpaceMiningShip; fuelConsumed: number } => {
    if (ship.isBusy) {
        throw new Error('Ship is already on an active mission.');
    }
    if (fuelAvailable < ship.fuelCostPerMission) {
        throw new Error(`Combustível insuficiente: a missão pede ${ship.fuelCostPerMission} e a nave tem ${Math.floor(fuelAvailable)}.`);
    }

    const missionDuration = getMissionSeconds(sector, ship.speedMultiplier);
    const hazardHit = rng() < getMissionRisk(sector, ship.hull, shields);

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
        hazardsAvoided: hazardHit ? 0 : 1,
        hazardHit,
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
