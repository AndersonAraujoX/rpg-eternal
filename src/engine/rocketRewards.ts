import type { Spaceship } from './types';

/** O que cada lançamento entrega, além da velocidade permanente da fábrica. */
export const ROCKET_REWARDS = {
    /** Ciência Cósmica: paga a pesquisa repetível */
    science: 1000,
    /** Combustível Espacial: enche o tanque da nave e aumenta a capacidade para sempre */
    fuelCapacity: 20,
    /** A estreia vale mais; depois os foguetes saem às dezenas por dia */
    firstStarlight: 100,
    starlight: 10
} as const;

export const getRocketStarlight = (previousLaunches: number): number =>
    previousLaunches > 0 ? ROCKET_REWARDS.starlight : ROCKET_REWARDS.firstStarlight;

/** Velocidade e minério da Frota, por foguete lançado. */
export const ROCKET_FLEET_BONUS = 0.05;
export const MAX_FLEET_LAUNCHES = 20;

export const getRocketFleetMult = (rocketsLaunched = 0): number =>
    1 + ROCKET_FLEET_BONUS * Math.min(MAX_FLEET_LAUNCHES, Math.max(0, rocketsLaunched));

/** Combustível de um salto da nave; a Dobra Espacial da M.E.G. barateia. */
export const JUMP_FUEL_COST = 5;
export const WARP_JUMP_FUEL_COST = 2;
export const WARP_TECH_ID = 'space_warp';
export const getJumpFuelCost = (hasWarp: boolean): number => hasWarp ? WARP_JUMP_FUEL_COST : JUMP_FUEL_COST;

/** Tanque e casco se recuperam sozinhos a cada ciclo. */
export const FUEL_REGEN = 5;
export const FUEL_REGEN_SECONDS = 5;

export const refuelFromRocket = (ship: Spaceship): Spaceship => {
    const maxFuel = ship.maxFuel + ROCKET_REWARDS.fuelCapacity;
    return { ...ship, maxFuel, fuel: maxFuel };
};
