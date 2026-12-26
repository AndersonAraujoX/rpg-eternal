export const processFishingAdvanced = (amount: number = 1, luckBonus: number = 0): { fish: number, legendary: boolean } => {
    let fishCaught = 0;
    let caughtLegendary = false;

    for (let i = 0; i < amount; i++) {
        // Base 25% chance + bonus
        const catchChance = 0.25 + luckBonus;
        if (Math.random() < catchChance) {
            fishCaught++;

            // 1% chance for legendary fish (mini-artifact)
            if (Math.random() < 0.01 + (luckBonus / 10)) {
                caughtLegendary = true;
            }
        }
    }

    return { fish: fishCaught, legendary: caughtLegendary };
};

export type FishSpecies = 'firefish' | 'golden_bream' | 'abyssal_pike';

/** Espécies usadas na cozinha da Taverna. `chance` é por peixe capturado. */
export const FISH_SPECIES: Record<FishSpecies, { name: string; emoji: string; chance: number }> = {
    firefish: { name: 'Peixe-Fogo', emoji: '🐡', chance: 0.35 },
    golden_bream: { name: 'Dourada', emoji: '🐠', chance: 0.25 },
    abyssal_pike: { name: 'Lúcio Abissal', emoji: '🦈', chance: 0.15 }
};

/** Sorteia a espécie de um peixe capturado; `null` é um peixe comum, sem uso culinário. */
export const rollFishSpecies = (rng: () => number = Math.random): FishSpecies | null => {
    let roll = rng();
    for (const id of Object.keys(FISH_SPECIES) as FishSpecies[]) {
        if (roll < FISH_SPECIES[id].chance) return id;
        roll -= FISH_SPECIES[id].chance;
    }
    return null;
};
