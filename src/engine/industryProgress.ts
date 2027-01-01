import { SPACE_TECH, simulateIndustryTick, type IndustrySimulationResult, type MachineNode } from './industry';
import { LAST_ERA, type EraState } from './industryEras';
import { ARSENAL_LINES, getArsenalRate, type ArsenalState } from './arsenal';
import { advanceSmog, getAirSpeed, getSmogTarget } from './pollution';

/** O que a fábrica precisa guardar para avançar no tempo. */
export interface IndustryProgress extends EraState {
    nodes: MachineNode[];
    rocketsLaunched?: number;
    /** Níveis da pesquisa repetível paga com Ciência Cósmica */
    spaceProductivityLevel?: number;
    /** Pontos do nível em andamento */
    spaceProgress?: number;
    /** As linhas ligadas recebem material antes da pesquisa */
    arsenal?: ArsenalState;
    /** Fumaça no ar, de 0 a 100 */
    smog?: number;
}

export const ROCKET_SPEED_BONUS = 0.02;
export const SPACE_PRODUCTIVITY_BONUS = 0.02;

/** Foguetes que ainda somam velocidade; os seguintes rendem só Ciência Espacial */
export const MAX_ROCKET_BONUSES = 25;

/** Cada um dos primeiros foguetes acelera a fábrica para sempre. */
export const getRocketSpeed = (rocketsLaunched = 0): number =>
    1 + ROCKET_SPEED_BONUS * Math.min(rocketsLaunched, MAX_ROCKET_BONUSES);

/** A pesquisa repetível fica 500 pontos mais cara a cada nível. */
export const getSpaceTechPoints = (level = 0): number => SPACE_TECH.pointsRequired * (level + 1);

/** Avança a fábrica: produção, consumo e pesquisa. */
export function advanceIndustry<T extends IndustryProgress>(
    state: T, deltaSeconds: number, costReduction = 0
): { state: T; result: IndustrySimulationResult } {
    // Depois do Foguete o Laboratório trabalha sozinho, sempre que houver Ciência Cósmica
    const tech = state.era === LAST_ERA ? SPACE_TECH : null;
    const spaceLevel = state.spaceProductivityLevel ?? 0;
    const arsenalDemand = Object.fromEntries(ARSENAL_LINES
        .filter(line => state.arsenal?.enabled.includes(line.id)).map(line => [line.itemId, getArsenalRate(line)]));
    const result = simulateIndustryTick(
        state.nodes, state.inventory, deltaSeconds * getRocketSpeed(state.rocketsLaunched) * getAirSpeed(state.smog),
        costReduction, tech, spaceLevel * SPACE_PRODUCTIVITY_BONUS, state.era, arsenalDemand
    );
    const smog = advanceSmog(state.smog ?? 0, getSmogTarget(result.emission, result.cleaning), deltaSeconds);
    const next: T = { ...state, inventory: result.newInventory, smog };
    if (!tech || result.researchPointsGained <= 0) return { state: next, result };

    const points = (state.spaceProgress ?? 0) + result.researchPointsGained;
    const done = points >= getSpaceTechPoints(spaceLevel);
    next.spaceProgress = done ? 0 : points;
    if (done) next.spaceProductivityLevel = spaceLevel + 1;
    return { state: next, result };
}

/** Fora do jogo a fábrica anda na metade do ritmo. */
export const OFFLINE_FACTORY_RATE = 0.5;
const MAX_OFFLINE_STEPS = 1500;

export interface IndustryOfflineReport {
    seconds: number;
    /** Saldo de cada item que aumentou */
    gained: Record<string, number>;
    /** Níveis de Produtividade Espacial concluídos */
    spaceLevels: number;
}

/** Produção do tempo fora; `seconds` já chega limitado pelas horas do Armazém. */
export function runIndustryOffline<T extends IndustryProgress>(
    state: T, seconds: number, speed = 1, costReduction = 0
): { state: T; report: IndustryOfflineReport | null } {
    if (!(seconds > 0) || state.nodes.length === 0) return { state, report: null };
    const steps = Math.min(MAX_OFFLINE_STEPS, Math.ceil(seconds));
    const delta = (seconds * OFFLINE_FACTORY_RATE * speed) / steps;
    let next = state;
    for (let i = 0; i < steps; i++) next = advanceIndustry(next, delta, costReduction).state;

    const gained = Object.fromEntries(Object.entries(next.inventory)
        .map(([id, amount]): [string, number] => [id, Math.floor(amount - (state.inventory[id] || 0))])
        .filter(([, amount]) => amount >= 1));
    const spaceLevels = (next.spaceProductivityLevel ?? 0) - (state.spaceProductivityLevel ?? 0);
    return { state: next, report: Object.keys(gained).length || spaceLevels > 0 ? { seconds, gained, spaceLevels } : null };
}
