import {
    FACTORIO_TECHS, simulateIndustryTick,
    type IndustrySimulationResult, type MachineNode, type TechNode
} from './industry';
import { ARSENAL_LINES, getArsenalRate, type ArsenalState } from './arsenal';
import { advanceSmog, getAirSpeed, getSmogTarget } from './pollution';

/** O que a fábrica precisa guardar para avançar no tempo. */
export interface IndustryProgress {
    inventory: Record<string, number>;
    nodes: MachineNode[];
    unlockedTechs: string[];
    activeResearch?: string | null;
    researchProgress?: Record<string, number>;
    rocketsLaunched?: number;
    /** Níveis da pesquisa repetível paga com Ciência Cósmica */
    spaceProductivityLevel?: number;
    /** As linhas ligadas recebem material antes da pesquisa */
    arsenal?: ArsenalState;
    /** Fumaça no ar, de 0 a 100 */
    smog?: number;
}

export const SPACE_TECH_ID = 'tech_space_productivity';
export const ROCKET_SPEED_BONUS = 0.02;
export const SPACE_PRODUCTIVITY_BONUS = 0.02;

/** Foguetes que ainda somam velocidade; os seguintes rendem só Ciência Espacial */
export const MAX_ROCKET_BONUSES = 25;

/** Cada um dos primeiros foguetes acelera a fábrica para sempre. */
export const getRocketSpeed = (rocketsLaunched = 0): number =>
    1 + ROCKET_SPEED_BONUS * Math.min(rocketsLaunched, MAX_ROCKET_BONUSES);

/** A pesquisa repetível fica 500 pontos mais cara a cada nível. */
export const getTechPoints = (tech: TechNode, spaceLevel = 0): number =>
    tech.id === SPACE_TECH_ID ? tech.pointsRequired * (spaceLevel + 1) : tech.pointsRequired;

/** Avança a fábrica: produção, consumo e pesquisa. */
export function advanceIndustry<T extends IndustryProgress>(
    state: T, deltaSeconds: number, costReduction = 0
): { state: T; result: IndustrySimulationResult } {
    const tech = FACTORIO_TECHS.find(t => t.id === state.activeResearch);
    const spaceLevel = state.spaceProductivityLevel ?? 0;
    const arsenalDemand = Object.fromEntries(ARSENAL_LINES
        .filter(line => state.arsenal?.enabled.includes(line.id)).map(line => [line.itemId, getArsenalRate(line)]));
    const result = simulateIndustryTick(
        state.nodes, state.inventory, deltaSeconds * getRocketSpeed(state.rocketsLaunched) * getAirSpeed(state.smog),
        costReduction, tech, spaceLevel * SPACE_PRODUCTIVITY_BONUS, state.unlockedTechs, arsenalDemand
    );
    const smog = advanceSmog(state.smog ?? 0, getSmogTarget(result.emission, result.cleaning), deltaSeconds);
    const next: T = { ...state, inventory: result.newInventory, smog };
    if (!tech || result.researchPointsGained <= 0) return { state: next, result };

    const points = (state.researchProgress?.[tech.id] ?? 0) + result.researchPointsGained;
    const done = points >= getTechPoints(tech, spaceLevel);
    const repeats = tech.id === SPACE_TECH_ID;
    next.researchProgress = { ...state.researchProgress, [tech.id]: done && repeats ? 0 : points };
    if (done && repeats) {
        next.spaceProductivityLevel = spaceLevel + 1;
    } else if (done) {
        next.unlockedTechs = [...new Set([...state.unlockedTechs, tech.id])];
        next.activeResearch = null;
    }
    return { state: next, result };
}

/** Fora do jogo a fábrica anda na metade do ritmo. */
export const OFFLINE_FACTORY_RATE = 0.5;
const MAX_OFFLINE_STEPS = 1500;

export interface IndustryOfflineReport {
    seconds: number;
    /** Saldo de cada item que aumentou */
    gained: Record<string, number>;
    techs: string[];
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
    const techs = next.unlockedTechs.filter(id => !state.unlockedTechs.includes(id));
    return { state: next, report: Object.keys(gained).length || techs.length ? { seconds, gained, techs } : null };
}
