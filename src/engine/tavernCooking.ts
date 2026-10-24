/**
 * Tavern Cooking & Feast Banquet Engine
 * Bridges Fishing (Fish species) and Mystic Garden (Harvested Herbs) with long-lasting party buffs.
 */

export interface CookingIngredientCost {
    fishId: string;
    fishAmount: number;
    herbId: string;
    herbAmount: number;
    goldCost: number;
}

export interface CookingRecipe {
    id: string;
    name: string;
    description: string;
    icon: string;
    durationSeconds: number; // e.g. 7200 for 2 hours
    cost: CookingIngredientCost;
    effects: {
        attackSpeedBonus?: number; // e.g. 0.25 for +25%
        critDamageBonus?: number;  // e.g. 0.35 for +35%
        regenMultiplier?: number;  // e.g. 0.20 for +20%
        goldDropMultiplier?: number;
        immunityFreeze?: boolean;
    };
}

export interface ActiveDishBuff {
    id: string;
    recipeId: string;
    name: string;
    icon: string;
    expiresAt: number; // Unix timestamp in ms
    effects: CookingRecipe['effects'];
}

export const COOKING_RECIPES: Record<string, CookingRecipe> = {
    caldo_vulcanico: {
        id: 'caldo_vulcanico',
        name: 'Caldo Vulcânico de Fogo',
        description: '+25% de Velocidade de Ataque e Imunidade a Congelamento por 2 horas.',
        icon: '🍲',
        durationSeconds: 7200,
        cost: { fishId: 'firefish', fishAmount: 2, herbId: 'fireweed', herbAmount: 3, goldCost: 500 },
        effects: { attackSpeedBonus: 0.25, immunityFreeze: true }
    },
    banquete_abissal: {
        id: 'banquete_abissal',
        name: 'Banquete dos Mares Abissais',
        description: '+35% de Dano Crítico e +15% de Ouro dos Chefes por 3 horas.',
        icon: '🍱',
        durationSeconds: 10800,
        cost: { fishId: 'abyssal_pike', fishAmount: 1, herbId: 'star_leaf', herbAmount: 2, goldCost: 1200 },
        effects: { critDamageBonus: 0.35, goldDropMultiplier: 0.15 }
    },
    guisado_do_mar: {
        id: 'guisado_do_mar',
        name: 'Guisado de Lótus Dourado',
        description: '+20% de Regeneração Passiva de HP/MP por 4 horas.',
        icon: '🥣',
        durationSeconds: 14400,
        cost: { fishId: 'golden_bream', fishAmount: 2, herbId: 'spirit_lotus', herbAmount: 2, goldCost: 800 },
        effects: { regenMultiplier: 0.20 }
    }
};

/**
 * Cooks a feast recipe, validating and consuming ingredients from player inventory.
 */
export const cookDish = (
    recipeId: string,
    fishInventory: Record<string, number>,
    herbInventory: Record<string, number>,
    playerGold: number
): {
    recipe: CookingRecipe;
    newFishInventory: Record<string, number>;
    newHerbInventory: Record<string, number>;
    remainingGold: number;
} => {
    const recipe = COOKING_RECIPES[recipeId];
    if (!recipe) {
        throw new Error(`Cooking recipe '${recipeId}' does not exist.`);
    }

    const { fishId, fishAmount, herbId, herbAmount, goldCost } = recipe.cost;

    if (playerGold < goldCost) {
        throw new Error(`Insufficient gold: requires ${goldCost}, player has ${playerGold}.`);
    }

    const availFish = fishInventory[fishId] || 0;
    if (availFish < fishAmount) {
        throw new Error(`Insufficient fish: requires ${fishAmount} of ${fishId}, has ${availFish}.`);
    }

    const availHerb = herbInventory[herbId] || 0;
    if (availHerb < herbAmount) {
        throw new Error(`Insufficient herbs: requires ${herbAmount} of ${herbId}, has ${availHerb}.`);
    }

    return {
        recipe,
        newFishInventory: { ...fishInventory, [fishId]: availFish - fishAmount },
        newHerbInventory: { ...herbInventory, [herbId]: availHerb - herbAmount },
        remainingGold: playerGold - goldCost
    };
};

/**
 * Consumes the dish and applies or refreshes the active feast buff.
 */
export const applyDishBuff = (
    activeBuffs: ActiveDishBuff[],
    recipe: CookingRecipe,
    currentTimeMs: number = Date.now()
): ActiveDishBuff[] => {
    const expiresAt = currentTimeMs + recipe.durationSeconds * 1000;
    const existingIndex = activeBuffs.findIndex(b => b.recipeId === recipe.id);

    const newBuff: ActiveDishBuff = {
        id: `buff_${recipe.id}_${currentTimeMs}`,
        recipeId: recipe.id,
        name: recipe.name,
        icon: recipe.icon,
        expiresAt,
        effects: { ...recipe.effects }
    };

    if (existingIndex !== -1) {
        const updated = [...activeBuffs];
        updated[existingIndex] = newBuff;
        return updated;
    }

    return [...activeBuffs, newBuff];
};

/**
 * Filters out expired cooking buffs based on current time.
 */
export const tickCookingBuffs = (
    activeBuffs: ActiveDishBuff[],
    currentTimeMs: number = Date.now()
): ActiveDishBuff[] => {
    return activeBuffs.filter(buff => buff.expiresAt > currentTimeMs);
};

/**
 * Aggregates all stat modifiers provided by currently active cooking buffs.
 */
export const calculateCookingModifiers = (
    activeBuffs: ActiveDishBuff[]
): { attackSpeedBonus: number; critDamageBonus: number; regenBonus: number; goldDropBonus: number; freezeImmune: boolean } => {
    let attackSpeedBonus = 0;
    let critDamageBonus = 0;
    let regenBonus = 0;
    let goldDropBonus = 0;
    let freezeImmune = false;

    for (const buff of activeBuffs) {
        if (buff.effects.attackSpeedBonus) attackSpeedBonus += buff.effects.attackSpeedBonus;
        if (buff.effects.critDamageBonus) critDamageBonus += buff.effects.critDamageBonus;
        if (buff.effects.regenMultiplier) regenBonus += buff.effects.regenMultiplier;
        if (buff.effects.goldDropMultiplier) goldDropBonus += buff.effects.goldDropMultiplier;
        if (buff.effects.immunityFreeze) freezeImmune = true;
    }

    return {
        attackSpeedBonus: +attackSpeedBonus.toFixed(3),
        critDamageBonus: +critDamageBonus.toFixed(3),
        regenBonus: +regenBonus.toFixed(3),
        goldDropBonus: +goldDropBonus.toFixed(3),
        freezeImmune
    };
};
