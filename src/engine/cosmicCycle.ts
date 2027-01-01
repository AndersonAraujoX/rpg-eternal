import { boostGalaxyIncome, calculateGalaxyBuffs, calculateGalaxyIncome } from './galaxy';
import type { MiningMission, SpaceMiningShip } from './spaceFleet';
import type { GalaxySector } from './types';

export interface SpaceOreRefineRecipe {
    oreId: 'starlight_ore' | 'void_alloy' | 'astral_platinum';
    oreName: string;
    oreCost: number;
    starFragmentsGain: number;
}

export const SPACE_ORE_REFINE_RECIPES: readonly SpaceOreRefineRecipe[] = [
    {
        oreId: 'starlight_ore',
        oreName: 'Minério Estelar',
        oreCost: 10,
        starFragmentsGain: 2
    },
    {
        oreId: 'void_alloy',
        oreName: 'Liga do Vazio',
        oreCost: 5,
        starFragmentsGain: 3
    },
    {
        oreId: 'astral_platinum',
        oreName: 'Platina Astral',
        oreCost: 2,
        starFragmentsGain: 5
    }
];

export const MAX_GALAXY_QUALITY_BONUS = 18;
export const MAX_FLEET_PERFECT_BONUS = 0.10;

export interface CosmicCycleInput {
    galaxy: readonly GalaxySector[];
    megTechs?: readonly string[];
    ships?: readonly SpaceMiningShip[];
    missions?: readonly MiningMission[];
    /** Chance de item perfeito dada pelo Farol da Singularidade */
    projectPerfectBonus?: number;
}

export interface CosmicCycleSummary {
    sectorsOwned: number;
    totalSectors: number;
    completionPercent: number;
    fleetCount: number;
    activeMissionsCount: number;
    buffs: {
        damageBonus: number;
        goldBonus: number;
        xpBonus: number;
        miningSpeedBonus: number;
    };
    income: {
        gold: number;
        mithril: number;
        souls: number;
        starlight: number;
        starFragments: number;
    };
    starForgeSynergy: {
        galaxyQualityBonus: number;
        fleetPerfectBonus: number;
        projectPerfectBonus: number;
    };
}

export type RefineSpaceOreResult =
    | {
        ok: true;
        oreId: string;
        oreSpent: number;
        starFragmentsGained: number;
        updatedOres: Record<string, number>;
    }
    | {
        ok: false;
        reason: 'invalid_ore' | 'insufficient_ore';
    };

export function computeCosmicCycleSummary(input: CosmicCycleInput): CosmicCycleSummary {
    const galaxy = [...(input.galaxy ?? [])];
    const megTechs = input.megTechs ?? [];
    const ships = input.ships ?? [];
    const missions = input.missions ?? [];

    const totalSectors = galaxy.length;
    const sectorsOwned = galaxy.filter(s => s?.isOwned).length;
    const completionPercent = totalSectors > 0 ? Math.round((sectorsOwned / totalSectors) * 100) : 0;

    const fleetCount = ships.length;
    const activeMissionsCount = missions.filter(m => !m.completed).length;

    const rawBuffs = calculateGalaxyBuffs(galaxy);
    const fleetMiningBonus = fleetCount * 0.03;

    const rawIncome = calculateGalaxyIncome(galaxy);
    const income = boostGalaxyIncome(rawIncome, megTechs);

    const galaxyQualityBonus = Math.min(MAX_GALAXY_QUALITY_BONUS, sectorsOwned);
    const fleetPerfectBonus = Math.min(MAX_FLEET_PERFECT_BONUS, Math.round(fleetCount * 0.02 * 1000) / 1000);

    return {
        sectorsOwned,
        totalSectors,
        completionPercent,
        fleetCount,
        activeMissionsCount,
        buffs: {
            damageBonus: rawBuffs.damageMult,
            goldBonus: rawBuffs.goldMult,
            xpBonus: rawBuffs.xpMult,
            miningSpeedBonus: rawBuffs.miningSpeed + fleetMiningBonus
        },
        income,
        starForgeSynergy: {
            galaxyQualityBonus,
            fleetPerfectBonus,
            projectPerfectBonus: input.projectPerfectBonus ?? 0
        }
    };
}

export function refineSpaceOreToStarFragments(
    oreId: string,
    spaceOres: Record<string, number>,
    recipes: readonly SpaceOreRefineRecipe[] = SPACE_ORE_REFINE_RECIPES,
    /** `Infinity` refina todo o estoque */
    batches = 1
): RefineSpaceOreResult {
    const recipe = recipes.find(r => r.oreId === oreId);
    if (!recipe) {
        return { ok: false, reason: 'invalid_ore' };
    }

    const available = Math.max(0, Math.floor(spaceOres?.[oreId] ?? 0));
    if (available < recipe.oreCost) {
        return { ok: false, reason: 'insufficient_ore' };
    }

    const done = Math.max(1, Math.min(batches, Math.floor(available / recipe.oreCost)));
    return {
        ok: true,
        oreId: recipe.oreId,
        oreSpent: recipe.oreCost * done,
        starFragmentsGained: recipe.starFragmentsGain * done,
        updatedOres: {
            ...spaceOres,
            [recipe.oreId]: available - recipe.oreCost * done
        }
    };
}
