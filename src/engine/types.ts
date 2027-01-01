import type { OrderReward } from './industryOrders';
import type { WeatherType } from './weather';

export type Stats = {
    hp: number;
    maxHp: number;
    mp: number;
    maxMp: number;
    attack: number;
    defense: number;
    speed: number;
    magic: number;
};


export type EntityType = 'hero' | 'boss' | 'pet';



export interface Territory {
    id: string;
    name: string;
    description: string;
    owner: 'player' | 'Xang' | 'Zhauw' | 'Yang' | 'Neutral' | 'Kael' | 'Vyrn' | 'Ocean';
    difficulty: number;
    level: number;
    upgradeCost: number;
    bonus: {
        type: 'gold' | 'xp' | 'damage';
        value: number;
    };
    coordinates: { x: number; y: number };
    isLiminalRift?: boolean;
    riftLevel?: number;
    exoticYield?: {
        liminalFluid?: number;
        voidAlloy?: number;
        backroomsScrap?: number;
    };
    modules?: {
        radioTower?: number;
        waterCondenser?: number;
        guardSoldiers?: number;
    };
    defenseBonus?: number;
    isLevelExclamation?: boolean;
}

export interface Entity {
    id: string;
    name: string;
    type: EntityType;
    stats: Stats;
    spriteUrl?: string;

    isDead: boolean;
    // Phase 58: Prestige
    prestigeClass?: string;
    evolutionCount?: number;
}

export type ItemType = 'weapon' | 'armor' | 'accessory' | 'potion' | 'material' | 'currency' | 'equipment';
export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'divine' | 'chimera';
export type ItemStat = 'attack' | 'defense' | 'hp' | 'magic' | 'speed' | 'gold' | 'crit' | 'mp';

export interface Rune {
    id: string;
    name: string;
    stat?: string;
    value: number;
    emoji?: string;
    rarity: ItemRarity;
    description?: string;
    type?: string;
    bonus?: string;
}

export interface ItemAffix {
    id: string;
    name: string;
    stat: string;
    multiplier?: number;
    value?: number;
    tier?: number;
    type?: string;
}

export interface ItemSet {
    id: string;
    name: string;
    itemIds: string[];
    bonuses: { count: number; description: string; stats: Partial<Stats> }[];
}

export interface Item {
    id: string;
    name: string;
    type: ItemType;
    rarity: ItemRarity;
    value: number;
    emoji?: string;
    stat?: ItemStat;
    sockets?: number;
    runes?: Rune[];
    prefix?: ItemAffix;
    suffix?: ItemAffix;
    voidAffix?: ItemAffix;
    quality?: number;
    level?: number;
    xp?: number;
    maxXp?: number;
    evolutionId?: string;
    unlocked?: boolean;
    setId?: string;
    slot?: string;
    craftedBy?: string;
    classRestriction?: HeroClass;
}

export interface Talent {
    id: string;

    name: string;
    level: number;
    maxLevel: number;
    cost: number;
    costScaling: number;
    description: string;
    stat: 'attack' | 'speed' | 'crit' | 'gold';
    valuePerLevel: number;
}

export interface Artifact {
    id: string;
    name: string;
    description: string;
    emoji: string;
    bonus: string;
    unlocked: boolean;
    // New: structured bonus for logic
    bonusType: 'gold' | 'xp' | 'damage' | 'defense' | 'speed';
    bonusValue: number;
}

export interface ClassTalent {
    id: string;
    name: string;
    description: string;
    unlocked: boolean;
    pointsCost: number;
    bonus: Partial<Stats>;
    specialEffect?: string; // e.g., "counter_attack"
}

export interface ClassMastery {
    level: number;
    xp: number;
    maxXp: number;
    points: number;
    unlockedTalents: string[]; // Talent IDs
}

export interface ConstellationNode {
    id: string;
    name: string;
    description: string;
    level: number;
    maxLevel: number;
    cost: number; // Divinity cost
    costScaling: number;
    bonusType: 'bossDamage' | 'goldDrop' | 'soulDrop' | 'autoReviveSpeed';
    valuePerLevel: number;
    x: number; // For UI positioning (0-100)
    y: number; // For UI positioning (0-100)
}

export interface MonsterCard {
    id: string; // emoji
    monsterName: string;
    count: number;
    stat: 'attack' | 'gold' | 'xp' | 'defense' | 'speed';
    value: number; // e.g. 0.01 per card
}

export interface CardOpponent {
    id: string;
    name: string;
    deck: string[]; // List of monster names/IDs
    difficulty: number;
    avatar: string; // Emoji
}



export interface Quest {
    id: string;
    description: string;
    target: number;
    progress: number;
    reward: { type: 'gold' | 'souls' | 'voidMatter', amount: number };
    isCompleted: boolean;
    isClaimed: boolean;
}

export interface ArenaOpponent {
    id: string;
    name: string;
    power: number;
    rank: number;
    avatar: string; // Emoji
}

export interface Achievement {
    id: string;
    name: string;
    description: string;
    isUnlocked: boolean;
    condition: {
        type:
            | 'kills'
            | 'gold'
            | 'clicks'
            | 'bossKills'
            | 'itemsForged'
            | 'oreMined'
            | 'fishCaught'
            | 'ascensions'
            | 'towerFloor'
            | 'megFloor'
            | 'megEntities'
            | 'megTechs'
            | 'laplaceHelps'
            | 'industryMachines'
            | 'industryItems'
            | 'galaxySectors'
            | 'starlight'
            | 'guildTerritories'
            | 'tavernPurchases'
            | 'playTimeMinutes';
        value: number;
    };
    rewardType: 'damage' | 'gold' | 'bossDamage' | 'mining' | 'crafting' | 'fishing' | 'speed' | 'crit';
    rewardValue: number;
    rewardText: string;
    rarity?: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
    category?:
        | 'combat'
        | 'boss'
        | 'wealth'
        | 'craft'
        | 'ascension'
        | 'tower'
        | 'meg'
        | 'industry'
        | 'galaxy'
        | 'guild'
        | 'tavern';
}

export interface WorldBossRewards {
    souls: number;
    gold: number;
    petXp: number;
    guildXp: number;
    guildMembers: number;
    wonPet: boolean;
    tier: number;
    damagePercent: number;
}

export interface GameStats {
    totalGoldEarned: number;
    totalSoulsEarned?: number;
    totalKills: number;
    bossKills: number;
    clicks: number;
    totalDamageDealt: number;
    highestDps: number;
    playTime: number;
    ascensions: number;
    /** Maior nível de chefe já enfrentado; sobrevive ao Renascimento */
    highestBossLevel?: number;
    tavernPurchases: number;
    itemsForged: number;
    oreMined: number;
    fishCaught: number;
    highestTowerFloor?: number;
    megFloor?: number;
    megEntities?: number;
    megTechs?: number;
    laplaceHelps?: number;
    industryMachines?: number;
    industryItems?: number;
    galaxySectors?: number;
    starlightTotal?: number;
    guildTerritories?: number;
    cardBattlesWon?: number; // Phase 55
    lastLogin?: number;      // Phase 56
    loginStreak?: number;    // Phase 56
    heroPity?: number;       // Bad Luck Protection for Heroes
    petPity?: number;        // Bad Luck Protection for Pets
    voidAscensions: number;
    highestRiftFloor?: number; // Update 81
    voidGuardianHighestDamage?: number; // New Game Mode
    legendaryFishCount: number; // Phase 10: Advanced Fishing
    automationActive: {
        fishing: boolean;
        crafting: boolean;
        garden: boolean;
        expeditions: boolean;
    };
}

export interface DailyQuest {
    id: string;
    description: string;
    target: number;
    current: number;
    type: 'kill' | 'mine' | 'craft' | 'arena' | 'gold_earn';
    reward: { type: 'gold' | 'souls' | 'starlight', amount: number };
    claimed: boolean;
}

export type ElementType = 'fire' | 'water' | 'nature' | 'neutral' | 'light' | 'dark';

export interface Skill {
    id: string;
    name: string;
    description: string;
    unlockLevel: number;
    cooldown: number; // Turns/seconds
    currentCooldown: number;
    type: 'active' | 'passive';
    effectType: 'damage' | 'heal' | 'buff' | 'passive';
    target: 'enemy' | 'self' | 'party' | 'lowest_hp';
    element?: ElementType;
    value: number; // Multiplier or Stat Value
    statBonus?: Partial<Stats>; // For passives
}

// Force Rebuild
export type HeroClass = 'Warrior' | 'Mage' | 'Healer' | 'Rogue' | 'Paladin' | 'Warlock' | 'Dragoon' | 'Sage' | 'Necromancer' | 'Miner' | 'Bard' | 'Monk' | 'Ranger' | 'Druid' | 'Berserker' | 'Sorcerer' | 'Templar' | 'Assassin' | 'Engineer' | 'Alchemist' | 'Illusionist' | 'Samurai' | 'Viking' | 'Ninja' | 'Pirate' | 'Fisherman' | 'Blacksmith' | 'hunter' | 'cleric';

export interface PassiveSkillModifiers {
    attackMult: number;     // e.g. 1.0 + X
    magicMult: number;      // e.g. 1.0 + X
    hpMult: number;         // e.g. 1.0 + X
    defenseMult: number;    // e.g. 1.0 + X
    speedMult: number;      // e.g. 1.0 + X
    critChanceBonus: number; // e.g. +X (additive)
    critDamageBonus: number; // e.g. +X (additive)
    damageMitigation: number; // e.g. X (percentage damage reduction)
    insanityResistance: number; // e.g. X (percentage insanity gain reduction)
    expeditionSpeedBonus: number; // e.g. X (percentage expedition speed/power bonus)
}

export interface SkillTreeNode {
    id: string;
    name: string;
    description: string;
    requiredLevel: number;
    archetype: 'attack' | 'defense' | 'utility';
    tier: number; // 1 to 10
    unlocked: boolean;
    level: number;
    maxLevel: number;
    effectValue: number;
    bonusType: 'attackMult' | 'magicMult' | 'hpMult' | 'defenseMult' | 'speedMult' | 'critChanceBonus' | 'critDamageBonus' | 'damageMitigation' | 'insanityResistance' | 'expeditionSpeedBonus';
}

export interface PassiveSkillTreeState {
    level: number;
    pointsSpent: number;
    offensivePoints: number;
    defensivePoints: number;
    utilityPoints: number;
    modifiers: PassiveSkillModifiers;
    unlockedMilestones: number[];
}

export interface Hero extends Entity {
    id: string;
    name: string;
    class: HeroClass;
    emoji: string;
    unlocked: boolean;
    isDead: boolean;
    element: ElementType;
    assignment: 'combat' | 'mine' | 'expedition' | 'campfire' | 'office' | 'none';
    insanity: number;
    level: number;
    xp: number;
    maxXp: number;
    fatigue: number;
    maxFatigue: number;
    statPoints: number;
    stats: Stats;
    skills: Skill[];
    deathTime?: number;
    // Awakening
    isAwakened?: boolean;
    awakeningTitle?: string;
    awakenedAt?: number; // Timestamp do Despertar (para o Hall of Fame)
    // Mutation / Corruption
    isMutated?: boolean;
    mutationType?: 'berserk' | 'shadow' | 'arcane' | 'cursed'; // Tipos de corrupção
    curses?: string[]; // Active curses: 'blood', 'evil', 'abyss'
    passiveSkillTree?: PassiveSkillTreeState;
    skillTreeNodes?: SkillTreeNode[];
    quantumStealth?: boolean;
    equipment?: Record<string, any>;
}


export interface GalaxySector {
    id: string;
    name: string;
    description: string;
    x: number;
    y: number;
    level: number; // Enemy Level
    difficulty: number; // Recommended Power
    reward: { type: 'gold' | 'mithril' | 'souls' | 'starlight' | 'global_damage' | 'global_gold' | 'global_xp' | 'mining_speed', value: number }; // Value per tick or Multiplier
    isOwned: boolean;
    type: 'planet' | 'asteroid' | 'nebula' | 'star';
    hazardLevel?: 'safe' | 'low' | 'medium' | 'high' | 'extreme'; // Added for GalaxyModal compatibility
}

export interface Spaceship {
    name: string;
    level: number;
    fuel: number;
    maxFuel: number;
    hull: number;
    maxHull: number;
    parts: {
        engine: number;
        scanners: number;
        miningLaser: number;
        shields: number;
    };
    upgrades: string[]; // Upgrade IDs
}

export type LogEntry = {
    id: string;
    message: string;
    type: 'info' | 'battle' | 'loot' | 'achievement' | 'death' | 'craft' | 'action' | 'damage' | 'heal' | 'error' | 'danger' | 'success' | 'warning';
    timestamp: number;
};

export type Log = LogEntry;

// Phase 92: Town Events
export type TownEventType = 'merchant' | 'raid' | 'festival' | 'crisis' | 'circus';

export interface TownEvent {
    id: string;
    type: TownEventType;
    name: string;
    description: string;
    duration: number; // Seconds remaining
    startTime: number;
    rarity: 'common' | 'rare' | 'legendary';

    // Merchant Data
    items?: Item[];

    // Raid/Crisis Data
    enemyPower?: number;
    defenseProgress?: number; // 0-100

    // Festival Data
    buffType?: 'gold' | 'xp' | 'damage';
    buffValue?: number;
}


// Phase 100: Market Dynamics & Town Sovereignty
export type MarketTrendType = 'bull' | 'bear' | 'neutral' | 'volatile' | 'crash' | 'boom' | 'monopoly';

export interface MarketTrend {
    type: MarketTrendType;
    multiplier: number; // 0.8 to 1.2 typically
    name: string;
    description: string;
    endTime: number; // Timestamp
}

export interface AncientRelic {
    id: string;
    name: string;
    description: string;
    bonusType: 'gold_gain' | 'price_reduction' | 'exp_gain' | 'dungeon_reveal' | 'prosperity' | 'stability' | 'market' | 'crime' | 'gvg_defense' | 'industry_cost';
    bonusValue: number;
    count: number;
    emoji: string;
}

export interface TownState {
    prosperity: number;
    stability: number;
    crime: number;
    relics: AncientRelic[];
}

export interface ChamberRelic {
    id: string;
    name: string;
    description: string;
    bonusType: 'gold_gain' | 'game_speed' | 'max_hp' | 'moral_lock' | 'dodge_chance' | 'alchemy_reduction' | 'double_fish';
    bonusValue: number;
    cost: number;
    currency: 'gold' | 'souls' | 'voidMatter';
    emoji: string;
}





export interface StarlightUpgrade {
    id: string;
    name: string;
    cost: number;
    description: string;
    maxLevel: number;
    infinite?: boolean;
    effectType:
        | 'galaxy_difficulty'
        | 'crafting_cost'
        | 'auto_equip'
        | 'auto_sell'
        | 'offline_cargo_capacity'
        | 'logistics_speed'
        | 'portal_preservation'
        | 'doctrine_harmony'
        | 'office_rhythm'
        | 'stellar_convergence';
    effectValue: number; // e.g. 0.2 for 20%
    icon: string; // Emoji
}


export interface Boss extends Entity {
    level: number;
    element: ElementType;
    emoji: string;
    abilities?: string[];
    timeFrozenUntil?: number;
}


export type Resources = {
    copper: number;
    iron: number;
    mithril: number;
    fish: number;
    herbs: number;
    starFragments: number; // Phase 1
    dungeonTokens?: number; // Phase 87
    automatedDredges?: number;
    hydroponicIrrigation?: number;
    overchargedAmmo?: number;
    starlightMicrochips?: number;
    magneticCoils?: number;
    liminalFluid?: number;
    voidAlloy?: number;
    backroomsScrap?: number;
    food?: number;
};

export interface DungeonMastery {
    explorerLevel: number; // Reveal radius
    slayerLevel: number;   // Damage bonus
    looterLevel: number;   // Drop chance
    trapSenseLevel: number; // Trap mitigation
}

export interface Potion {
    id: string;
    name: string;
    description: string;
    effect: 'heal' | 'attack' | 'xp' | 'mana' | 'sedative';
    value: number; // Effectiveness
    duration: number; // Seconds (0 for instant)
    cost: { type: keyof Resources, amount: number }[];
    emoji: string;
}

export interface ActivePotion {
    id: string;
    name: string;
    effect: Potion['effect'];
    value: number;
    endTime: number;
}

export const POTIONS: Potion[] = [
    { id: 'pot_heal', name: 'Health Potion', description: 'Restores 500 HP', effect: 'heal', value: 500, duration: 0, cost: [{ type: 'herbs', amount: 5 }], emoji: '🧪' },
    { id: 'pot_str', name: 'Elixir of Strength', description: '+20% Attack for 5m', effect: 'attack', value: 0.2, duration: 300, cost: [{ type: 'herbs', amount: 10 }, { type: 'fish', amount: 1 }], emoji: '💪' },
    { id: 'pot_xp', name: 'Wisdom Draught', description: '+20% XP for 5m', effect: 'xp', value: 0.2, duration: 300, cost: [{ type: 'herbs', amount: 10 }, { type: 'mithril', amount: 1 }], emoji: '🧠' },
    { id: 'pot_sedative', name: 'Sedativo Alquímico', description: 'Contém brechas de anomalias e estabiliza genomas de pets.', effect: 'sedative', value: 1, duration: 0, cost: [{ type: 'herbs', amount: 8 }, { type: 'fish', amount: 2 }], emoji: '💉' }
];

export interface Expedition {
    id: string;
    name: string;
    description: string;
    duration: number; // Seconds
    difficulty: number;
    rewards: { type: 'gold' | 'xp' | 'item' | 'artifact', min: number, max: number }[];
    heroIds: string[]; // Assigned heroes
    startTime?: number; // Timestamp
    guild?: boolean; // New: Guild Expedition flag
}

export const EXPEDITIONS: Expedition[] = [
    { id: 'exp_forest', name: 'Patrulha na Floresta', description: 'Uma ronda rápida.', duration: 300, difficulty: 1, rewards: [{ type: 'gold', min: 100, max: 500 }, { type: 'xp', min: 100, max: 200 }], heroIds: [] },
    { id: 'exp_cave', name: 'Exploração da Caverna', description: 'Em busca de pedras brilhantes.', duration: 1800, difficulty: 5, rewards: [{ type: 'gold', min: 1000, max: 2000 }, { type: 'item', min: 1, max: 2 }], heroIds: [] },
    { id: 'exp_ruins', name: 'Ruínas Antigas', description: 'Risco alto, recompensa alta.', duration: 14400, difficulty: 20, rewards: [{ type: 'gold', min: 5000, max: 10000 }, { type: 'artifact', min: 0, max: 1 }], heroIds: [] } // 4h
];

export interface Tower {
    floor: number;
    active: boolean;
    maxFloor: number;
}

export type GuildRole = 'attack' | 'defense' | 'support';

export interface GuildChampion {
    name: string;
    emoji: string;
    power: number;
    role: GuildRole;
}

export type WeeklyTask = 'war' | 'worldBoss' | 'explore';

export interface GuildWeekly {
    /** Segunda-feira da semana, AAAA-MM-DD */
    week: string;
    progress: Partial<Record<WeeklyTask, number>>;
    done: boolean;
}

export interface Guild {
    id: string;
    name: string;
    level: number;
    xp: number;
    maxXp: number;
    members: number;
    /** Técnicas aprendidas dos clãs: id -> nível. Ausente em saves de quando se entrava em um clã. */
    techniques?: Record<string, number>;
    /** Pontos de técnica ganhos fora dos níveis */
    bonusPoints?: number;
    weekly?: GuildWeekly;
    /** Lutadores vencidos na Arena, cada um com uma função */
    champions?: GuildChampion[];
    /** Nomes de quem já entrou pela Arena: vencer de novo não soma outro membro */
    recruited?: string[];
    /** Batalhas vencidas contra cada clã */
    clanVictories?: Record<string, number>;
    /** Só existem em saves antigos; migrateGuild converte em técnica */
    bonus?: string;
    description?: string;
    bonusType?: 'physical' | 'magical' | 'crit' | 'gold' | 'xp';
    bonusValue?: number;
    // Phase 3: Monuments
    monuments: Record<string, number>; // id -> level
    totalContribution: number;
}



export interface Building {
    id: string;
    name: string;
    description: string;
    level: number;
    maxLevel: number;
    cost: number;
    costScaling: number;
    bonus: string; // Text description
    effectValue: number; // The actual multiplier/value
    currency: 'gold' | 'souls' | 'wood' | 'stone'; // Adding basic resource types if needed, but sticking to gold/souls for now or 'materials'
    // Simplified: Just Gold for now as per plan
    emoji: string;
    x?: number;
    y?: number;
    placed?: boolean;
    width: number;
    height: number;
}

export type SeedType = 'moonleaf' | 'starbloom' | 'fireweed';

export interface Seed {
    id: SeedType;
    name: string;
    description: string;
    growthTime: number; // Seconds
    harvestYield: { min: number, max: number };
    cost: number; // Gold
    emoji: string;
}

export const SEEDS: Record<SeedType, Seed> = {
    moonleaf: { id: 'moonleaf', name: 'Moonleaf Seed', description: 'Grows in moonlight.', growthTime: 60, harvestYield: { min: 2, max: 5 }, cost: 100, emoji: '🌱' },
    starbloom: { id: 'starbloom', name: 'Starbloom Seed', description: 'Radiant petals.', growthTime: 300, harvestYield: { min: 5, max: 10 }, cost: 500, emoji: '🌟' },
    fireweed: { id: 'fireweed', name: 'Fireweed Seed', description: 'Warm to the touch.', growthTime: 600, harvestYield: { min: 10, max: 20 }, cost: 1200, emoji: '🔥' }
};

export interface GardenPlot {
    id: number;
    unlocked: boolean;
    seed: SeedType | null;
    growth: number; // 0-100
    plantedAt: number; // timestamp
}



// Phase 44: Black Market
export interface MarketItem {
    id: string;
    name: string;
    description: string;
    cost: number;
    currency: 'gold' | 'divinity' | 'voidMatter';
    stock: number;
    type: string; // 'potion' | 'gambit_box' | 'corrupted_scroll' | 'pet_egg_fragment' | 'mysterious_item'
    value?: number; // Effect magnitude
    emoji: string;
}

// Phase 45: Challenge Rifts
export type RiftRestriction = 'no_heal' | 'phys_immune' | 'magic_immune' | 'no_ult' | 'time_crunch';

export interface Rift {
    id: string;
    name: string;
    description: string;
    level: number;
    difficulty: number; // Power requirement
    restriction: RiftRestriction;
    rewards: { type: 'starlight' | 'voidMatter' | 'gold', amount: number }[];
}

// Update 81: Temporal Anomalies
export interface Pet extends Entity {
    id: string;
    name: string;
    type: 'pet';
    rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'chimera';
    level: number;
    stats: Stats;
    bonus: string;
    ability?: string;
    emoji: string;
    xp: number;
    maxXp: number;
    isDead: boolean;
    element?: ElementType;
    assignment?: 'combat' | 'industry' | 'expedition';
    // Phase 4: Chimera
    chimera?: boolean;
    parents?: string[];
    fusionCount?: number;
    affinity?: number;
}
export interface RiftBlessing {
    id: string;
    name: string;
    description: string;
    rarity: 'common' | 'rare' | 'legendary';
    effect: (stats: Stats) => Stats;
    icon: string;
    source?: 'rift' | 'card' | 'relic';
}

export type RiftEventEffect = 'heal' | 'gain_relic' | 'sacrifice_for_relic' | 'pass';

export interface RiftEventOption {
    text: string;
    effect: RiftEventEffect;
}

export interface RiftEvent {
    id: string;
    title: string;
    description: string;
    options: RiftEventOption[];
}

export interface RiftState {
    active: boolean;
    floor: number;
    blessings: RiftBlessing[];
    tempHeroes: Hero[]; // Using Hero[] for now, might need TempHero wrapper later
    maxFloor: number;
}

export interface LeaderboardEntry {
    id: string;
    name: string;
    power: number;
    avatar: string;
    isPlayer?: boolean;
}



import type { DungeonInteraction } from './dungeon';
export type { DungeonInteraction };

export interface GameActions {
    // Basic
    toggleSound: () => void;
    setGameSpeed: (speed: number) => void;

    // Heroes
    spendStatPoint: (heroId: string, stat: keyof Stats) => void;
    recruitHero: (heroId: string) => void;
    evolveHero: (heroId: string) => void;
    awakenHero: (heroId: string) => void;
    toggleAssignment: (heroId: string) => void;
    // Phase 91: Corruption
    purifyHero: (heroId: string) => void;
    purifyMutation: (heroId: string) => void; // Remove mutação (custo maior)
    removeCurse: (heroId: string, curse: string) => void; // Remove uma maldição específica
    renameHero: (heroId: string, name: string) => void;
    changeHeroEmoji: (heroId: string, emoji: string) => void;

    // Progression
    buyTalent: (id: string, amount?: number) => void;
    buyConstellation: (id: string) => void;
    buyStarlightUpgrade: (id: string) => void;

    // Exploration & Combat
    enterTower: () => void;
    prestigeTower: () => void;
    enterDungeon: (bossLevel: number) => void;
    descendDungeon: () => void;
    exitDungeon: () => void;
    moveDungeon: (dx: number, dy: number) => DungeonInteraction | null;
    handleDungeonEvent: (event: DungeonInteraction) => void;
    toggleRaid: () => void;
    fightArena: (opponent: ArenaOpponent) => void;
    useAdrenalineShot: () => void;

    // Galaxy & Territories
    attackSector: (id: string) => void;
    bombardTerritory: (id: string, multiplier: number, weaponName: string) => void;
    upgradeTerritory: (id: string) => void;
    advanceGuildWarMap: () => void;
    startMobaWar?: (territoryId: string) => void;
    startTerritoryDefense?: () => void;
    setMobaStance?: (stance: import('./guildWarMoba').MobaTacticalStance) => void;
    useMobaAbility?: (abilityId: import('./guildWarMoba').MobaAbilityId, options?: import('./guildWarMoba').MobaAbilityOptions) => void;
    setMobaLane?: (unitId: string, lane: import('./guildWarMoba').MobaLane) => void;
    upgradeTerritoryModule?: (territoryId: string, moduleType: 'radioTower' | 'waterCondenser' | 'guardSoldiers') => void;
    summonMobaEntity?: (entityId: string, lane: import('./guildWarMoba').MobaLane) => void;
    mobaNoclipFlank?: (lane?: import('./guildWarMoba').MobaLane) => void;
    unlockOuterSpace: () => void;
    triggerRebirth: () => void;
    confirmRebirth: (preservedBuildingIds?: string[], preservedHeroId?: string) => void;
    buyPrestigeNode: (nodeId: string) => void;
    visitTown: () => void;
    /** Combustível, Luz Estelar e Frota que cada foguete lançado entrega fora da fábrica */
    claimRocketLaunch: (previousLaunches: number) => void;
    /** Pagamento de uma encomenda entregue pela Indústria */
    payIndustryOrder: (reward: OrderReward) => void;
    /** Ouro das máquinas que saíram da Indústria */
    refundIndustry: (gold: number) => void;
    triggerAscension: () => void;
    enterVoid: () => void;
    recordOreMined: (amount: number) => void;
    buyDarkGift: (cost: number, giftId: string) => void;

    // Minigames/Features
    breedPets: (parent1: Pet, parent2: Pet) => void;
    feedPet: (foodType: 'gold' | 'souls', petId?: string) => void;
    assignPet?: (petId: string, assignment: 'combat' | 'industry' | 'expedition') => void;
    toggleAutoFeedPets?: () => void;
    setAutoFeedPets?: (enabled: boolean) => void;
    forgeUpgrade: (material: 'copper' | 'iron' | 'mithril') => void;
    craftStarForgedItem: (item: Item, goldCost: number, fragmentCost: number) => void;

    // Social/Guild
    foundGuild: (guildName: string) => void;
    renameGuild: (guildName: string) => void;
    learnTechnique: (techniqueId: string) => void;
    setChampionRole: (name: string, role: GuildRole) => void;
    contributeGuild: (amount: number) => void;
    claimGuildRecruits?: () => void;
    summonTavernLine: (amount: number) => void;

    // Town
    upgradeBuilding: (id: string) => void;

    // Spaceship
    upgradeSpaceship: (part: keyof Spaceship['parts']) => void;

    // Dailies
    claimLoginReward: () => void;
    claimDailyQuest: (questId: string) => void;
    checkDailies: () => void;

    // Crafting & Items
    manualFish: () => void;
    brewPotion: (potionId: string) => void;
    startExpedition: (exp: Expedition, heroIds?: string[]) => void;
    startGuildExpedition?: (exp: Expedition) => void;

    // Settings & State
    setTheme: (theme: string) => void;
    setAutoSellRarity: (rarity: 'none' | 'common' | 'rare') => void;
    resetSave: () => void;
    exportSave: () => string;
    importSave: (str: string) => void;
    closeOfflineModal: () => void;

    // Quests
    claimQuest: (id: string) => void;

    // Market
    buyMarketItem: (item: MarketItem) => void;

    // Rifts
    enterRift: (rift: Rift) => void;
    exitRift: (success: boolean) => void;
    startRift: () => void;
    selectBlessing: (blessing: RiftBlessing) => void;
    resolveRiftEvent?: (option: RiftEventOption) => void;

    // Phase 3
    upgradeMonument: (id: string) => void;


    // Phase 6: World Boss
    attackWorldBoss: () => void;
    claimWorldBossReward: () => void;

    // Phase 9: Void
    challengeVoidCore: () => void;
    setVictory: (val: boolean) => void;

    // Mastery
    buyMasteryUpgrade: (type: keyof DungeonMastery) => void;
    assignHero: (id: string) => void;

    // Phase 92: Town Events
    interactWithEvent: (eventId: string, action: 'buy' | 'defend' | 'join', data?: { item?: Item }) => void;
    dismissEvent: () => void;

    // Formations
    saveFormation: (name: string) => void;
    loadFormation: (id: string) => void;
    deleteFormation: (id: string) => void;

    // Phase 10: Meta-Progression
    unlockArtifact: (id: string) => void;
    buyClassTalent: (className: HeroClass, talentId: string) => void;
    // Phase 100
    collectRelic: (relic: AncientRelic) => void;
    enshrineHero: (slotIndex: number, heroId: string | null) => void;
    craftRune: () => void;
    socketRune: (itemId: string, runeId: string) => void;
    combineRunes: (runeIds: string[]) => void;
    invokeWeather: (weather: WeatherType) => void;
    pledgeDeity: (deityId: string | null) => void;
    offerToDeity: (offeringType: 'souls' | 'divinity' | 'high_tier_industry') => void;
    purifyRelic: () => void;
    convertSeasonalFish: () => void;
    // New Progression Systems
    upgradeResonance: (element: ElementType) => void;
    buyRelic: (relicId: string) => void;
    equipRelic: (relicId: string, slotIndex: number) => void;
    unequipRelic: (slotIndex: number) => void;
    startBossRush: () => void;
    endBossRush: (success: boolean) => void;
    infuseItemWithVoid: (itemId: string) => void;
    sellOre: (oreType: 'copper' | 'iron', amount: number) => void;
    fuseMechanizedCards: () => void;
}

export interface WorldBoss extends Boss {
    globalHp: number;
    maxGlobalHp: number;
    tier: number;
    participants: number;
    endTime: number;
}

export interface CombatEvent {
    id: string;
    type: 'damage' | 'heal' | 'reaction' | 'buff' | 'status';
    text: string;
    value?: number;
    isCrit?: boolean;
    element?: ElementType;
    sourceId?: string;
    targetId?: string;
    x?: number; // Position for particles
    y?: number;
}

export interface Formation {
    id: string;
    name: string;
    heroIds: string[];
}

// ── 5ª Camada: Tipos de Estado dos Buffs ─────────────────────────────────────

/**
 * Estado persistido do buff Void Overgrowth (Sinergia L5-1).
 * Controla se o Jardim/Pesca estão no modo Corrompido pelo Vazio.
 */
export interface VoidOvergrowthState {
    /** Se o buff está atualmente ativo */
    active: boolean;
    /** Timestamp de ativação (Date.now()) — para UX de duração e expiração */
    activatedAt: number | null;
}

/**
 * Constelação Sagrada desbloqueada ao atingir 100% de Favor Divino (Sinergia L5-3).
 * Ativa dano duplo em combos elementais no StarChart.
 */
export interface SacredConstellationState {
    /** ID do deus cujo favor máximo desbloqueou esta constelação */
    deityId: string;
    /** Elemento de afinidade que recebe o bônus de dano elemental em combo */
    element: ElementType;
    /** IDs dos nós da constelação que já foram ativados pelo jogador */
    activatedNodeIds: string[];
}

/**
 * Contexto econômico de mercado durante eventos de World Boss (Sinergia L5-4).
 * Encapsula o estado de escassez para uso no MarketModal e na lógica de sellOre.
 */
export interface WarEconomyMarketContext {
    /** Se o multiplicador de escassez de guerra está ativo (boss vivo) */
    isWarEconomyActive: boolean;
    /** Multiplicador de preço atual (1.0 = normal, 3.0 = escassez de guerra) */
    priceMultiplier: number;
}

// ── 6ª Camada: Sinergias Industriais de Fim de Jogo ──────────────────────────

/**
 * Modificadores aplicados pela 6ª Camada de Sinergias Globais (Indústria).
 */
export interface IndustryLayer6Modifiers {
    /** Redução no tempo restante das expedições (ex: 0.20 = 20% mais rápido) */
    expeditionTimeReduction: number;
    /** Se o drop de minérios básicos de ferro deve ser duplicado */
    doubleIronDrop: boolean;
    /** Bônus de HP no baralho ativo / heróis de combate (ex: 0.10 = +10% HP) */
    cardBattleHpBonus: number;
    /** Bônus de dano contra o World Boss que os Escudos de Cerco em estoque oferecem (ex: 0.15 = +15%) */
    worldBossDamageBonus: number;
    /** Indica se há Injetores de Matéria Hidráulica disponíveis na Indústria */
    hasHydraulicInjectors: boolean;
}

// ── Modo SCP: Sítio-19 (Contenção Industrial) ──────────────────────────

export type ScpClassification = 'Safe' | 'Euclid' | 'Keter' | 'Thaumiel';

export type Scp914Mode = 'Rough' | 'Coarse' | '1:1' | 'Fine' | 'Very Fine';

export interface ScpAnomaly {
    id: string;
    itemNumber: string; // Ex: 'SCP-999'
    name: string;
    classification: ScpClassification;
    description: string;
    icon: string;
    powerRequired: number; // MW consumidos da rede industrial
    materialsRequired?: Record<string, number>; // Itens da indústria consumidos periodicamente
    outputItemId: string; // ID do subproduto anômalo gerado
    outputItemName: string;
    outputItemIcon: string;
    outputRate: number; // Quantidade gerada por ciclo
    stability: number; // 0 a 100%
    active: boolean; // Se a câmara está ligada
    assignedHeroId?: string | null; // Herói operando como Oficial MTF
    breached: boolean; // Se a anomalia escapou
    passiveEffectDescription: string;
}

export interface ScpBreachEvent {
    active: boolean;
    anomalyId: string;
    timer: number; // Segundos restantes para conter
    maxTimer: number;
    penaltyDescription: string;
}

export interface Scp914Result {
    success: boolean;
    mode: Scp914Mode;
    inputItemId: string;
    outputItemId?: string;
    outputItemName?: string;
    outputAmount?: number;
    message: string;
    isCatastrophicFailure?: boolean;
    isAnomalousMasterpiece?: boolean;
}

export interface ScpFoundationState {
    unlocked: boolean;
    anomalies: ScpAnomaly[];
    activeBreach: ScpBreachEvent | null;
    transmuterHistory: Array<{
        inputItem: string;
        outputItem: string;
        mode: Scp914Mode;
        timestamp: number;
    }>;
}
