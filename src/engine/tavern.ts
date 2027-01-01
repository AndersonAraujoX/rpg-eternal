import type { Hero, Artifact, Pet } from './types';
import { RARE_ARTIFACTS } from './initialData';

export interface TavernResult {
    cost: number;
    newHeroes: Hero[]; // Brand new entities (Miners)
    unlockedHeroIds: string[]; // Existing heroes to unlock
    newArtifacts: Artifact[];
    pendingPets: Pet[];
    statBoosts: number;
    minerBoosts: number;
    petXpBoosts: Record<string, number>;
    logs: string[];
    success: boolean;
    errorReason?: string;
    nextHeroPity?: number;
    nextPetPity?: number;
}

const OLD_PET_NAMES: Record<string, string> = {
    'Wolf Pup': 'Lobinho', 'Cat Spirit': 'Felino Espiritual', 'Bat': 'Morcego', 'Dire Wolf': 'Lobo Atroz', 'Fairy': 'Fada', 'Mimic': 'Mímico', 'Rock Golem': 'Golem de Pedra', 'Ghost': 'Fantasma', 'Unicorn': 'Unicórnio', 'Griffin': 'Grifo', 'Fire Lizard': 'Lagarto de Fogo', 'Phoenix Chick': 'Fênix Filhote'
};

/** Pets repetidos viram XP pelo nome, então saves de antes da tradução precisam do nome novo. */
export const renameSavedPets = (pets: Pet[]): Pet[] =>
    pets.map(p => (OLD_PET_NAMES[p.name] ? { ...p, name: OLD_PET_NAMES[p.name] } : p));

/**
 * Mascotes que podem sair na Taverna e no Ovo Misterioso do Mercado.
 * `bonus` fica em inglês: o combate lê esse texto. Na tela, use `petBonusLabel`.
 */
export const TAVERN_PETS: Pet[] = [
    { id: 'p1', name: 'Lobinho', type: 'pet', emoji: '🐺', rarity: 'common', level: 1, xp: 0, maxXp: 100, bonus: '+5% Attack', stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 5, defense: 0, magic: 0, speed: 1 }, isDead: false, element: 'nature' },
    { id: 'p2', name: 'Felino Espiritual', type: 'pet', emoji: '🐱', rarity: 'common', level: 1, xp: 0, maxXp: 100, bonus: '+5% Speed', stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 2, defense: 0, magic: 2, speed: 5 }, isDead: false, element: 'neutral' },
    { id: 'p3', name: 'Slime', type: 'pet', emoji: '💧', rarity: 'common', level: 1, xp: 0, maxXp: 100, bonus: '+5% HP', stats: { hp: 20, maxHp: 20, mp: 0, maxMp: 0, attack: 1, defense: 1, magic: 0, speed: 0 }, isDead: false, element: 'water' },
    { id: 'p4', name: 'Morcego', type: 'pet', emoji: '🦇', rarity: 'common', level: 1, xp: 0, maxXp: 100, bonus: '+2% Life Steal', stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 3, defense: 0, magic: 0, speed: 3 }, isDead: false, element: 'dark' },
    { id: 'p5', name: 'Lobo Atroz', type: 'pet', emoji: '🐺', rarity: 'rare', level: 1, xp: 0, maxXp: 100, bonus: '+10% Crit Chance', stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 12, defense: 0, magic: 0, speed: 2 }, isDead: false, element: 'nature' },
    { id: 'p6', name: 'Fada', type: 'pet', emoji: '🧚', rarity: 'rare', level: 1, xp: 0, maxXp: 100, bonus: '+5 HP/sec Regen', stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 2, defense: 0, magic: 10, speed: 0 }, isDead: false, element: 'light' },
    { id: 'p7', name: 'Mímico', type: 'pet', emoji: '📦', rarity: 'epic', level: 1, xp: 0, maxXp: 100, bonus: '+15% Magic Find', stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 5, defense: 5, magic: 0, speed: 0 }, isDead: false, element: 'neutral' },
    { id: 'p8', name: 'Golem de Pedra', type: 'pet', emoji: '🗿', rarity: 'rare', level: 1, xp: 0, maxXp: 100, bonus: '+20% Defense', stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 5, defense: 20, magic: 0, speed: -1 }, isDead: false, element: 'nature' },
    { id: 'p9', name: 'Fantasma', type: 'pet', emoji: '👻', rarity: 'rare', level: 1, xp: 0, maxXp: 100, bonus: '+10% Evasion', stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 0, defense: 0, magic: 10, speed: 5 }, isDead: false, element: 'dark' },
    { id: 'p10', name: 'Unicórnio', type: 'pet', emoji: '🦄', rarity: 'epic', level: 1, xp: 0, maxXp: 100, bonus: '+10% Magic', stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 5, defense: 5, magic: 15, speed: 2 }, isDead: false, element: 'light' },
    { id: 'p11', name: 'Grifo', type: 'pet', emoji: '🦅', rarity: 'epic', level: 1, xp: 0, maxXp: 100, bonus: '+10% Speed', stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 10, defense: 5, magic: 0, speed: 10 }, isDead: false, element: 'neutral' },
    { id: 'p12', name: 'Kraken', type: 'pet', emoji: '🦑', rarity: 'legendary', level: 1, xp: 0, maxXp: 100, bonus: '+15% Attack', stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 20, defense: 5, magic: 0, speed: -2 }, isDead: false, element: 'water' },
    { id: 'p13', name: 'Lagarto de Fogo', type: 'pet', emoji: '🦎', rarity: 'common', level: 1, xp: 0, maxXp: 100, bonus: '+5% Fire Damage', stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 4, defense: 0, magic: 1, speed: 2 }, isDead: false, element: 'fire' },
    { id: 'p14', name: 'Fênix Filhote', type: 'pet', emoji: '🔥', rarity: 'legendary', level: 1, xp: 0, maxXp: 100, bonus: '+15% Fire Damage', stats: { hp: 10, maxHp: 10, mp: 5, maxMp: 5, attack: 15, defense: 2, magic: 15, speed: 5 }, isDead: false, element: 'fire' }
];

export const calculateTavernCost = (amount: number, currentPurchases: number) => {
    const costIncrease = 50;
    let totalCost = 0;
    for (let i = 0; i < amount; i++) {
        totalCost += (currentPurchases + i) * costIncrease;
    }
    return totalCost;
};

export const simulateTavernSummon = (
    amount: number,
    gold: number,
    tavernPurchases: number,
    heroes: Hero[],
    artifacts: Artifact[],
    pets: Pet[],
    buildingLevel: number = 1,
    heroPity: number = 0,
    petPity: number = 0
): TavernResult => {
    const totalCost = calculateTavernCost(amount, tavernPurchases);

    if (gold < totalCost) {
        return {
            cost: totalCost,
            newHeroes: [],
            unlockedHeroIds: [],
            newArtifacts: [],
            pendingPets: [],
            statBoosts: 0,
            minerBoosts: 0,
            petXpBoosts: {},
            logs: [`Need ${Math.floor(totalCost)} Gold for x${amount} summons!`],
            success: false,
            errorReason: 'insufficient_gold',
            nextHeroPity: heroPity,
            nextPetPity: petPity
        };
    }

    // Bulk Processing
    const pendingHeroes: Hero[] = [];
    const pendingArtifacts: Artifact[] = [];
    const pendingPets: Pet[] = [];
    let statBoosts = 0;
    let minerBoosts = 0;
    const petXpBoosts: Record<string, number> = {};
    const logs: string[] = [];

    const newlyUnlockedIds = new Set<string>();
    const currentMinerCount = heroes.filter(h => h.class === 'Miner').length;
    let addedMinerInBatch = false;

    const existingPetMap = new Map<string, string>();
    pets.forEach(p => existingPetMap.set(p.name, p.id));
    const batchPetMap = new Map<string, number>();

    const luckBonus = (buildingLevel - 1) * 0.005; // +0.5% per level

    // Iterate
    let currentHeroPity = heroPity;
    let currentPetPity = petPity;

    for (let i = 0; i < amount; i++) {
        const roll = Math.random();

        // Dynamic Chances
        const heroChance = 0.30 + luckBonus + (currentHeroPity * 0.02); // +2% per fail
        const artifactChance = 0.05;
        const petChance = 0.15 + (currentPetPity * 0.02); // +2% per fail

        const tHero = heroChance;
        const tArtifact = tHero + artifactChance;
        const tPet = tArtifact + petChance;

        if (roll < tHero) {
            const locked = heroes.filter(h => !h.unlocked && !newlyUnlockedIds.has(h.id) && h.class !== 'Miner');
            if (locked.length > 0) {
                const h = locked[Math.floor(Math.random() * locked.length)];
                newlyUnlockedIds.add(h.id);
                logs.push(`Recruited ${h.name} (Chance: ${(heroChance * 100).toFixed(0)}%)`);
                currentHeroPity = 0;
            } else {
                statBoosts++;
                // Keeping pity high for stats might be OP, let's reset it to treating Stat Boost as a "Win"
                currentHeroPity = 0;
            }
        }
        else if (roll < tArtifact) {
            currentHeroPity++;
            const newArt = RARE_ARTIFACTS[Math.floor(Math.random() * RARE_ARTIFACTS.length)];
            const has = artifacts.some(a => a.id === newArt.id) || pendingArtifacts.some(a => a.id === newArt.id);
            if (!has) {
                pendingArtifacts.push(newArt);
                logs.push(`Found Artifact: ${newArt.name}`);
            }
            currentPetPity++;
        }
        else if (roll < tPet) {
            currentHeroPity++;
            currentPetPity = 0;

            const basePet = TAVERN_PETS[Math.floor(Math.random() * TAVERN_PETS.length)];
            let finalName = basePet.name;
            let bonus = basePet.bonus;
            let emoji = basePet.emoji;
            let isShiny = false;

            if (Math.random() < 0.1) {
                finalName = `✨ Shiny ${basePet.name}`;
                bonus = bonus.replace(/(\d+)%/, (_, num) => `${parseInt(num) * 2}%`);
                emoji = `✨${emoji}`;
                isShiny = true;
            }

            const existingId = existingPetMap.get(finalName);
            const batchIndex = batchPetMap.get(finalName);

            if (existingId) {
                petXpBoosts[existingId] = (petXpBoosts[existingId] || 0) + 150;
            } else if (batchIndex !== undefined) {
                pendingPets[batchIndex].xp += 150;
            } else {
                const newPet: Pet = {
                    ...basePet,
                    name: finalName,
                    bonus,
                    emoji,
                    id: `pet-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`,
                    xp: 0
                };
                pendingPets.push(newPet);
                batchPetMap.set(finalName, pendingPets.length - 1);
                logs.push(isShiny ? `SHINY PET: ${finalName} (Chance: ${(petChance * 100).toFixed(0)}%)` : `Recruited Pet: ${finalName}`);
            }
        }
        else {
            // Nothing (Miner)
            currentHeroPity++;
            currentPetPity++;

            if (currentMinerCount > 0 || addedMinerInBatch) {
                minerBoosts++;
            } else {
                const newMiner: Hero = {
                    id: `miner-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`,
                    name: 'Dwarven Miner',
                    class: 'Miner',
                    emoji: '⛏️',
                    unlocked: true,
                    level: 1,
                    xp: 0,
                    maxXp: 100,
                    statPoints: 0,
                    skills: [],
                    stats: { hp: 80, maxHp: 80, mp: 30, maxMp: 30, attack: 10, magic: 5, defense: 5, speed: 10 },
                    element: 'neutral',
                    assignment: 'mine',
                    insanity: 0,
                    type: 'hero',
                    isDead: false,
                    fatigue: 0,
                    maxFatigue: 100
                };
                pendingHeroes.push(newMiner);
                addedMinerInBatch = true;
                logs.push("Recruited Dwarven Miner!");
            }
        }
    }

    return {
        cost: totalCost,
        newHeroes: pendingHeroes,
        unlockedHeroIds: Array.from(newlyUnlockedIds),
        newArtifacts: pendingArtifacts,
        pendingPets,
        statBoosts,
        minerBoosts,
        petXpBoosts,
        logs,
        success: true,
        nextHeroPity: currentHeroPity,
        nextPetPity: currentPetPity
    };
};
