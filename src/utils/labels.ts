/**
 * Rótulos em português para valores que o jogo usa como chave (e que ficam no save).
 * Traduza só na exibição: trocar a chave quebraria cartas, builds e saves antigos.
 */
const RARITY: Record<string, string> = {
    common: 'Comum', uncommon: 'Incomum', rare: 'Raro', epic: 'Épico', legendary: 'Lendário', chimera: 'Quimera', divine: 'Divino', mythic: 'Mítico', set: 'Conjunto'
};

const ELEMENT: Record<string, string> = {
    fire: 'Fogo', water: 'Água', nature: 'Natureza', light: 'Luz', dark: 'Trevas', neutral: 'Neutro'
};

const STAT: Record<string, string> = {
    attack: 'Ataque', defense: 'Defesa', hp: 'Vida', maxHp: 'Vida Máxima', mp: 'Mana', maxMp: 'Mana Máxima', magic: 'Magia', speed: 'Velocidade',
    lifesteal: 'Roubo de Vida', crit: 'Crítico', critDamage: 'Dano Crítico', gold: 'Ouro', xp: 'XP', damage: 'Dano', heal: 'Cura', sedative: 'Sedativo', all: 'Todos os atributos', fish: 'Pesca', hitChance: 'Precisão'
};

const HERO_CLASS: Record<string, string> = {
    Warrior: 'Guerreiro', Mage: 'Mago', Healer: 'Curandeiro', Rogue: 'Ladino', Paladin: 'Paladino', Warlock: 'Bruxo', Dragoon: 'Dragoon', Sage: 'Sábio',
    Necromancer: 'Necromante', Miner: 'Minerador', Bard: 'Bardo', Monk: 'Monge', Ranger: 'Patrulheiro', Druid: 'Druida', Berserker: 'Berserker',
    Sorcerer: 'Feiticeiro', Templar: 'Templário', Assassin: 'Assassino', Engineer: 'Engenheiro', Alchemist: 'Alquimista', Illusionist: 'Ilusionista',
    Samurai: 'Samurai', Viking: 'Viking', Ninja: 'Ninja', Pirate: 'Pirata', Fisherman: 'Pescador', Blacksmith: 'Ferreiro', hunter: 'Caçador', cleric: 'Clérigo'
};

const MONSTER: Record<string, string> = {
    Rat: 'Rato', Spider: 'Aranha', Bat: 'Morcego', Wolf: 'Lobo', Skeleton: 'Esqueleto', Ghost: 'Fantasma', Zombie: 'Zumbi', Mummy: 'Múmia',
    Vampire: 'Vampiro', Demon: 'Demônio', Dragon: 'Dragão', Titan: 'Titã', 'Evil Eye': 'Olho Maligno'
};

const RESOURCE: Record<string, string> = {
    herbs: 'Ervas', fish: 'Peixes', mithril: 'Mithril', copper: 'Cobre', iron: 'Ferro', gold: 'Ouro', souls: 'Almas', voidMatter: 'Matéria do Vazio', starlight: 'Luz Estelar',
    xp: 'XP', item: 'Item', artifact: 'Artefato'
};

const ITEM_TYPE: Record<string, string> = {
    weapon: 'Arma', armor: 'Armadura', accessory: 'Acessório', material: 'Material', currency: 'Moeda', potion: 'Poção', consumable: 'Consumível'
};

const lookup = (table: Record<string, string>) => (key: string | undefined): string => (key ? table[key] ?? key : '');

export const rarityLabel = lookup(RARITY);
export const elementLabel = lookup(ELEMENT);
export const statLabel = lookup(STAT);
export const heroClassLabel = lookup(HERO_CLASS);
/** Classe do herói, ou vazio quando o nome dele já é a própria classe ("Guerreiro"). */
export const heroClassNote = (hero: { name: string; class: string }): string =>
    heroClassLabel(hero.class) === hero.name ? '' : heroClassLabel(hero.class);
export const monsterLabel = lookup(MONSTER);
export const resourceLabel = lookup(RESOURCE);
export const itemTypeLabel = lookup(ITEM_TYPE);

const PET_BONUS: ReadonlyArray<readonly [RegExp, string]> = [
    [/Fusion Power: (\+\d+%) Stats/, 'Poder da fusão: $1 de atributos'], [/Fire Damage/, 'Dano de Fogo'], [/HP\/sec Regen/, 'de Vida por segundo'],
    [/Life Steal/, 'Roubo de Vida'], [/Crit Chance/, 'Chance Crítica'], [/Magic Find/, 'Achado Mágico'], [/Evasion/, 'Esquiva'],
    [/Attack/, 'Ataque'], [/Defense/, 'Defesa'], [/Speed/, 'Velocidade'], [/Magic/, 'Magia'], [/HP/, 'Vida']
];

/** O combate lê o texto original do bônus do pet, então ele só é traduzido aqui, na exibição. */
export const petBonusLabel = (bonus: string | undefined): string => {
    const rule = PET_BONUS.find(([pattern]) => pattern.test(bonus ?? ''));
    return rule ? (bonus ?? '').replace(rule[0], rule[1]) : bonus ?? '';
};
