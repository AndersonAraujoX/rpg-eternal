export const PRESTIGE_CLASSES: Record<string, string> = {
    'Warrior': 'Warlord',
    'Mage': 'Archmage',
    'Healer': 'Saint',
    'Rogue': 'Assassin', // Name collision with base Assassin? Assuming base is Rogue.
    'Paladin': 'Crusader',
    'Warlock': 'Demonologist',
    'Dragoon': 'Dragon Lord',
    'Sage': 'Prophet',
    'Necromancer': 'Lich',
    'Bard': 'Virtuoso',
    'Monk': 'Grandmaster',
    'Ranger': 'Sniper',
    'Druid': 'Archdruid',
    'Berserker': 'Chieftain',
    'Sorcerer': 'Arcanist',
    'Templar': 'High Templar',
    'Assassin': 'Shadowblade', // If base exists
    'Engineer': 'Artificer',
    'Alchemist': 'Transmuter',
    'Illusionist': 'Mirage',
    'Samurai': 'Shogun',
    'Viking': 'Jarl',
    'Ninja': 'Shinobi',
    'Pirate': 'Admiral',
    'Fisherman': 'Leviathan', // Joke/Cool class
    'Blacksmith': 'Forge Master',
    'Miner': 'Deep King',
};

export const PRESTIGE_MULTIPLIERS = {
    statBonus: 1.5, // 50% increase to base stats on evolution
};

const BASE_CLASSES = new Map(Object.entries(PRESTIGE_CLASSES).map(([base, evolved]) => [evolved, base]));

/** Classe original de um herói evoluído (Archmage → Mage). Quem não evoluiu volta igual. */
export function getBaseClass(heroClass: string): string {
    let cls = heroClass;
    while (BASE_CLASSES.has(cls)) cls = BASE_CLASSES.get(cls)!;
    return cls;
}

const MAGIC_CLASSES = new Set<string>([
    'Mage', 'Healer', 'Warlock', 'Sage', 'Necromancer', 'Bard', 'Druid', 'Sorcerer', 'Alchemist', 'Illusionist', 'cleric'
]);

export const isMagicClass = (heroClass: string): boolean => MAGIC_CLASSES.has(getBaseClass(heroClass));

/** Atributo com que o herói bate no chefe: classes mágicas usam o maior entre Ataque e Magia; as demais, Ataque. */
export const getDamageStat = (heroClass: string, stats: { attack?: number; magic?: number }): 'attack' | 'magic' =>
    isMagicClass(heroClass) && (stats.magic || 0) > (stats.attack || 0) ? 'magic' : 'attack';
