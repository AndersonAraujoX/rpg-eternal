import { getBaseClass } from './classes';
import type { Guild, HeroClass, Stats } from './types';

export interface Monument {
    id: string;
    name: string;
    icon: string;
    description: string;
    baseCost: number;
    costScaling: number;
    maxLevel: number;
    // Effect definition
    effectType: 'stat_mult' | 'gold_mult' | 'xp_mult';
    stat?: keyof Stats;
    valuePerLevel: number;
}

export const MONUMENT_DEFINITIONS: Monument[] = [
    {
        id: 'statue_midas',
        name: 'Estátua de Midas',
        icon: '💰',
        description: 'Aumenta o ouro recebido.',
        baseCost: 5000,
        costScaling: 1.5,
        maxLevel: 50,
        effectType: 'gold_mult',
        valuePerLevel: 0.05 // +5% per level
    },
    {
        id: 'altar_war',
        name: 'Altar da Guerra',
        icon: '⚔️',
        description: 'Aumenta o ataque da equipe.',
        baseCost: 10000,
        costScaling: 1.4,
        maxLevel: 50,
        effectType: 'stat_mult',
        stat: 'attack',
        valuePerLevel: 0.02 // +2% per level
    },
    {
        id: 'shrine_wisdom',
        name: 'Santuário da Sabedoria',
        icon: '📜',
        description: 'Aumenta o XP recebido.',
        baseCost: 7500,
        costScaling: 1.45,
        maxLevel: 50,
        effectType: 'xp_mult',
        valuePerLevel: 0.03 // +3% per level
    },
    {
        id: 'fountain_life',
        name: 'Fonte da Vida',
        icon: '⛲',
        description: 'Aumenta a vida da equipe.',
        baseCost: 8000,
        costScaling: 1.4,
        maxLevel: 50,
        effectType: 'stat_mult',
        stat: 'hp',
        valuePerLevel: 0.02 // +2% per level
    }
];

export const getMonumentCost = (baseCost: number, level: number, scaling: number): number => {
    return Math.floor(baseCost * Math.pow(scaling, level));
};

export const getMonumentValue = (baseValue: number, level: number): number => {
    return baseValue * level;
};

const LEVEL_XP_GROWTH = 1.2;

/** Única porta de entrada de XP da guilda: sobe quantos níveis o XP pagar, na hora. */
export function applyGuildXp(guild: Guild, xp: number, newMembers = 0): Guild {
    let level = guild.level || 1;
    let current = (guild.xp || 0) + (Number.isFinite(xp) ? Math.max(0, xp) : 0);
    let maxXp = guild.maxXp > 0 ? guild.maxXp : 1000;
    while (current >= maxXp) {
        current -= maxXp;
        level += 1;
        maxXp = Math.floor(maxXp * LEVEL_XP_GROWTH);
    }
    return { ...guild, level, xp: current, maxXp, members: (guild.members || 1) + newMembers };
}

/** Depois das doações que formam o exército, cada membro dá +1% de ataque, até este limite. */
export const ARMY_BONUS_PER_MEMBER = 0.01;
export const ARMY_BONUS_CAP = 0.5;
export const LEADER_CONTRIBUTION = 10000;

export const isGuildLeader = (guild: Pick<Guild, 'totalContribution'> | null | undefined): boolean =>
    (guild?.totalContribution ?? 0) >= LEADER_CONTRIBUTION;

export const getArmyBonus = (guild: Pick<Guild, 'members' | 'totalContribution'> | null | undefined): number =>
    guild && isGuildLeader(guild) ? Math.min(ARMY_BONUS_CAP, Math.max(0, guild.members || 0) * ARMY_BONUS_PER_MEMBER) : 0;

const MAGIC_CLASSES = new Set<string>([
    'Mage', 'Healer', 'Warlock', 'Sage', 'Necromancer', 'Bard', 'Druid', 'Sorcerer', 'Alchemist', 'Illusionist', 'cleric'
]);

export type GuildClan = 'Xang' | 'Zhauw' | 'Yang' | 'Kael' | 'Vyrn';

export type TechniqueEffect =
    | 'physical' | 'magical' | 'attack' | 'hp' | 'defense' | 'regen' | 'gold' | 'xp' | 'starlight'
    | 'attackSpeed' | 'critChance' | 'critDamage' | 'miningBonus' | 'forgeSuccess' | 'offlineHours';

export interface ClanTechnique {
    id: string;
    clan: GuildClan;
    name: string;
    effect: TechniqueEffect;
    valuePerLevel: number;
    /** Vitórias contra o clã exigidas para aprender */
    victories: number;
}

export const CLAN_INFO: Record<GuildClan, string> = {
    Xang: 'Mestres da luta corpo a corpo.',
    Zhauw: 'Estudiosos da magia e do abismo.',
    Yang: 'Duelistas de golpes rápidos e certeiros.',
    Kael: 'Saqueadores, mineiros e ferreiros.',
    Vyrn: 'Guardiões pacientes das terras altas.'
};
export const GUILD_CLANS = Object.keys(CLAN_INFO) as GuildClan[];

export const TECHNIQUE_MAX_LEVEL = 5;

export const CLAN_TECHNIQUES: ClanTechnique[] = [
    { id: 'xang_fist', clan: 'Xang', name: 'Punho de Ferro', effect: 'physical', valuePerLevel: 0.05, victories: 0 },
    { id: 'xang_stance', clan: 'Xang', name: 'Postura do Touro', effect: 'hp', valuePerLevel: 0.03, victories: 1 },
    { id: 'xang_cry', clan: 'Xang', name: 'Grito de Guerra', effect: 'attack', valuePerLevel: 0.03, victories: 3 },
    { id: 'zhauw_focus', clan: 'Zhauw', name: 'Foco Arcano', effect: 'magical', valuePerLevel: 0.05, victories: 0 },
    { id: 'zhauw_library', clan: 'Zhauw', name: 'Biblioteca Abissal', effect: 'xp', valuePerLevel: 0.04, victories: 1 },
    { id: 'zhauw_stars', clan: 'Zhauw', name: 'Leitura dos Astros', effect: 'starlight', valuePerLevel: 0.04, victories: 3 },
    { id: 'yang_eye', clan: 'Yang', name: 'Olho do Sol', effect: 'critDamage', valuePerLevel: 0.05, victories: 0 },
    { id: 'yang_step', clan: 'Yang', name: 'Passo da Luz', effect: 'attackSpeed', valuePerLevel: 0.02, victories: 1 },
    { id: 'yang_strike', clan: 'Yang', name: 'Golpe Certeiro', effect: 'critChance', valuePerLevel: 0.01, victories: 3 },
    { id: 'kael_loot', clan: 'Kael', name: 'Arte do Saque', effect: 'gold', valuePerLevel: 0.05, victories: 0 },
    { id: 'kael_vein', clan: 'Kael', name: 'Faro de Mineiro', effect: 'miningBonus', valuePerLevel: 0.03, victories: 1 },
    { id: 'kael_anvil', clan: 'Kael', name: 'Segredo da Bigorna', effect: 'forgeSuccess', valuePerLevel: 0.01, victories: 3 },
    { id: 'vyrn_shell', clan: 'Vyrn', name: 'Carapaça', effect: 'defense', valuePerLevel: 0.04, victories: 0 },
    { id: 'vyrn_breath', clan: 'Vyrn', name: 'Respiração Lenta', effect: 'regen', valuePerLevel: 0.05, victories: 1 },
    { id: 'vyrn_vigil', clan: 'Vyrn', name: 'Longa Vigília', effect: 'offlineHours', valuePerLevel: 0.5, victories: 3 }
];

const EFFECT_TEXT: Record<Exclude<TechniqueEffect, 'offlineHours'>, string> = {
    physical: 'de ataque para heróis físicos',
    magical: 'de ataque para heróis mágicos',
    attack: 'de ataque para todos os heróis',
    hp: 'de vida',
    defense: 'de defesa',
    regen: 'de regeneração',
    gold: 'de ouro',
    xp: 'de XP dos heróis',
    starlight: 'de luz estelar',
    attackSpeed: 'de velocidade de ataque',
    critChance: 'de chance crítica',
    critDamage: 'de dano crítico',
    miningBonus: 'de chance de minério extra',
    forgeSuccess: 'de chance de sucesso na forja'
};

export const describeTechnique = (technique: ClanTechnique, level: number): string => {
    const value = technique.valuePerLevel * level;
    return technique.effect === 'offlineHours'
        ? `+${value.toLocaleString('pt-BR')} h de ganhos offline`
        : `+${Math.round(value * 100)}% ${EFFECT_TEXT[technique.effect]}`;
};

type TechniqueOwner = Pick<Guild, 'level' | 'techniques' | 'clanVictories' | 'bonusPoints'>;

export const getTechniqueLevel = (guild: Pick<Guild, 'techniques'> | null | undefined, id: string): number => {
    const level = guild?.techniques?.[id];
    return typeof level === 'number' && Number.isFinite(level) ? Math.min(TECHNIQUE_MAX_LEVEL, Math.max(0, Math.floor(level))) : 0;
};

export const getClanVictories = (guild: Pick<Guild, 'clanVictories'>, clan: GuildClan): number => guild.clanVictories?.[clan] ?? 0;

/** Um ponto por nível, mais um pela fundação e os dos objetivos semanais. Nada é guardado: o saldo sai do nível menos o que já foi aprendido. */
export const getTechniquePoints = (guild: TechniqueOwner): number =>
    Math.max(0, (guild.level || 1) + 1 + (guild.bonusPoints || 0) - CLAN_TECHNIQUES.reduce((sum, t) => sum + getTechniqueLevel(guild, t.id), 0));

export const getTechniqueBonus = (guild: Pick<Guild, 'techniques'> | null | undefined, effect: TechniqueEffect): number =>
    CLAN_TECHNIQUES.reduce((sum, t) => (t.effect === effect ? sum + getTechniqueLevel(guild, t.id) * t.valuePerLevel : sum), 0);

export type TechniqueStatus = 'available' | 'maxed' | 'locked' | 'no_points';

export function getTechniqueStatus(guild: TechniqueOwner, technique: ClanTechnique): TechniqueStatus {
    if (getTechniqueLevel(guild, technique.id) >= TECHNIQUE_MAX_LEVEL) return 'maxed';
    if (getClanVictories(guild, technique.clan) < technique.victories) return 'locked';
    return getTechniquePoints(guild) > 0 ? 'available' : 'no_points';
}

/** Devolve a mesma guilda quando a técnica não pode ser aprendida. */
export function learnTechnique(guild: Guild, id: string): Guild {
    const technique = CLAN_TECHNIQUES.find(t => t.id === id);
    if (!technique || getTechniqueStatus(guild, technique) !== 'available') return guild;
    return { ...guild, techniques: { ...guild.techniques, [id]: getTechniqueLevel(guild, id) + 1 } };
}

const isClan = (name: string): name is GuildClan => GUILD_CLANS.some(c => c.toLowerCase() === name.toLowerCase());

export function recordClanVictory(guild: Guild, owner: string): Guild {
    if (!isClan(owner)) return guild;
    return { ...guild, clanVictories: { ...guild.clanVictories, [owner]: getClanVictories(guild, owner) + 1 } };
}

export const getGuildClassMult = (guild: Pick<Guild, 'techniques'> | null | undefined, heroClass: HeroClass): number =>
    1 + getTechniqueBonus(guild, MAGIC_CLASSES.has(getBaseClass(heroClass)) ? 'magical' : 'physical');

export const GUILD_NAME_MIN = 3;
export const GUILD_NAME_MAX = 24;

export const cleanGuildName = (name: string): string => name.replace(/\s+/g, ' ').trim();

/** Motivo da recusa, ou null quando o nome serve. */
export function getGuildNameError(name: string): string | null {
    const clean = cleanGuildName(name);
    if (clean.length < GUILD_NAME_MIN) return `Use pelo menos ${GUILD_NAME_MIN} letras.`;
    if (clean.length > GUILD_NAME_MAX) return `Use no máximo ${GUILD_NAME_MAX} letras.`;
    if (isClan(clean)) return `${clean} já é o nome de um clã rival.`;
    return null;
}

export const createGuild = (name: string): Guild => ({
    id: 'player_guild',
    name: cleanGuildName(name),
    level: 1,
    xp: 0,
    maxXp: 1000,
    members: 1,
    monuments: {},
    totalContribution: 0,
    techniques: {},
    clanVictories: {}
});

const OLD_CLAN_TECHNIQUE: Record<string, string> = { physical: 'xang_fist', magical: 'zhauw_focus', crit: 'yang_eye' };

/** Quem era membro de um clã vira dono da própria guilda e mantém o bônus como técnica já aprendida. */
export function migrateGuild(saved: Guild): Guild {
    // XP acumulado por conquistas antigas vira nível já no carregamento
    const guild = applyGuildXp({
        ...saved,
        monuments: saved.monuments || {},
        totalContribution: saved.totalContribution || 0,
        clanVictories: saved.clanVictories || {}
    }, 0);
    if (guild.techniques) return guild;
    const technique = OLD_CLAN_TECHNIQUE[guild.bonusType ?? ''];
    const migrated: Guild = {
        ...guild,
        name: isClan(guild.name) ? 'Minha Guilda' : guild.name,
        techniques: technique ? { [technique]: Math.min(TECHNIQUE_MAX_LEVEL, guild.level + 1) } : {}
    };
    delete migrated.bonusType;
    delete migrated.bonusValue;
    delete migrated.bonus;
    delete migrated.description;
    return migrated;
}
