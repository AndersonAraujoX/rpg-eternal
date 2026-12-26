/**
 * Containment Breach Engine (SCP Site-19 Emergency Code Red)
 * Bridges SCP Foundation, Town Emergency Defense, and Alchemical Neutralizers.
 */

export type BreachSeverity = 'code_yellow' | 'code_orange' | 'code_red';
export type BreachTargetSector = 'village' | 'fishing_dock' | 'industry' | 'tower';

export interface BreachNeutralizeOption {
    type: 'combat' | 'alchemy_sedative';
    requiredPower?: number;
    requiredItem?: { itemId: string; amount: number };
}

export interface ContainmentBreachEvent {
    id: string;
    anomalyId: string;
    anomalyName: string;
    severity: BreachSeverity;
    targetSector: BreachTargetSector;
    threatPower: number;
    timeRemainingSeconds: number;
    neutralized: boolean;
    failed: boolean;
    rewards: {
        anomalousAlloy: number;
        chaosMarks: number;
        stabilityRestored: number;
    };
    penalty: {
        goldStolenPct: number; // e.g. 0.10 for 10%
    };
}

/**
 * Checks if a breach trigger condition is met based on containment stability and weather.
 */
export const checkBreachTrigger = (
    currentStability: number,
    weatherType?: string,
    rng: () => number = Math.random
): boolean => {
    let baseChance = 0.05;

    if (currentStability < 25) baseChance = 0.65;
    else if (currentStability < 50) baseChance = 0.35;
    else if (currentStability < 75) baseChance = 0.15;

    // Anomalous weather increases instability
    if (weatherType === 'storm' || weatherType === 'eclipse') {
        baseChance += 0.20;
    }

    return rng() < baseChance;
};

/**
 * Creates an active containment breach event.
 */
export const createBreachEvent = (
    anomalyId: string,
    anomalyName: string,
    severity: BreachSeverity = 'code_yellow',
    targetSector: BreachTargetSector = 'village'
): ContainmentBreachEvent => {
    if (!anomalyId || !anomalyName) {
        throw new Error('Valid anomalyId and anomalyName are required.');
    }

    const mult = severity === 'code_red' ? 3.0 : severity === 'code_orange' ? 1.8 : 1.0;

    return {
        id: `breach_${anomalyId}_${Date.now()}`,
        anomalyId,
        anomalyName,
        severity,
        targetSector,
        threatPower: Math.floor(1000 * mult),
        timeRemainingSeconds: severity === 'code_red' ? 60 : severity === 'code_orange' ? 90 : 120,
        neutralized: false,
        failed: false,
        rewards: {
            anomalousAlloy: Math.floor(10 * mult),
            chaosMarks: Math.floor(5 * mult),
            stabilityRestored: Math.floor(25 * mult)
        },
        penalty: {
            goldStolenPct: severity === 'code_red' ? 0.20 : severity === 'code_orange' ? 0.10 : 0.05
        }
    };
};

/**
 * Resolves neutralization attempt using party combat power.
 */
export const resolveCombatNeutralization = (
    event: ContainmentBreachEvent,
    partyPower: number
): { success: boolean; updatedEvent: ContainmentBreachEvent; message: string } => {
    if (event.neutralized || event.failed) {
        return { success: false, updatedEvent: event, message: 'Event is already resolved.' };
    }

    if (partyPower >= event.threatPower) {
        return {
            success: true,
            updatedEvent: { ...event, neutralized: true },
            message: `A força-tarefa suprimiu e re-conteve ${event.anomalyName} com sucesso!`
        };
    }

    return {
        success: false,
        updatedEvent: event,
        message: `Poder de combate insuficiente (${partyPower} vs ${event.threatPower} necessário).`
    };
};

/**
 * Resolves neutralization attempt using alchemical tranquilizer supplies.
 */
export const resolveAlchemyNeutralization = (
    event: ContainmentBreachEvent,
    inventory: Record<string, number>,
    sedativeItemId: string = 'alchemy_sedative',
    requiredAmount: number = 2
): { success: boolean; updatedEvent: ContainmentBreachEvent; newInventory: Record<string, number>; message: string } => {
    if (event.neutralized || event.failed) {
        return { success: false, updatedEvent: event, newInventory: inventory, message: 'Event is already resolved.' };
    }

    const available = inventory[sedativeItemId] || 0;
    if (available >= requiredAmount) {
        const newInventory = {
            ...inventory,
            [sedativeItemId]: available - requiredAmount
        };
        return {
            success: true,
            updatedEvent: { ...event, neutralized: true },
            newInventory,
            message: `Sedativos alquímicos aplicados. ${event.anomalyName} adormeceu e foi re-contido!`
        };
    }

    return {
        success: false,
        updatedEvent: event,
        newInventory: inventory,
        message: `Sedativos insuficientes (${available}/${requiredAmount}).`
    };
};

/**
 * Applies penalty to town gold when a breach fails.
 */
export const applyBreachPenalty = (
    event: ContainmentBreachEvent,
    currentGold: number
): { remainingGold: number; goldLost: number } => {
    const safeGold = Math.max(0, currentGold);
    const goldLost = Math.floor(safeGold * event.penalty.goldStolenPct);
    return {
        remainingGold: safeGold - goldLost,
        goldLost
    };
};

export const SEDATIVE_ITEM_ID = 'alchemy_sedative';

/** Sedativos alquímicos necessários por severidade. */
export const SEDATIVES_BY_SEVERITY: Record<BreachSeverity, number> = {
    code_yellow: 1,
    code_orange: 2,
    code_red: 3
};

/** Fração do poder do grupo exigida da força-tarefa. Code Red pede mais do que o grupo tem sem poções. */
const THREAT_BY_SEVERITY: Record<BreachSeverity, number> = {
    code_yellow: 0.6,
    code_orange: 0.9,
    code_red: 1.15
};

export const getBreachSeverity = (stability: number): BreachSeverity =>
    stability < 25 ? 'code_red' : stability < 50 ? 'code_orange' : 'code_yellow';

/** Ajusta a ameaça ao poder atual do grupo, para que a brecha siga relevante no fim de jogo. */
export const scaleBreachThreat = (event: ContainmentBreachEvent, partyPower: number): ContainmentBreachEvent => ({
    ...event,
    threatPower: Math.max(event.threatPower, Math.floor(partyPower * THREAT_BY_SEVERITY[event.severity]))
});
