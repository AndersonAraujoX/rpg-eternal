import type { Guild, GuildChampion, GuildRole } from './types';

/** Lutadores vencidos na Arena servem à guilda com nome, poder e uma função. */
export const MAX_CHAMPIONS = 10;

export const GUILD_ROLES: Record<GuildRole, { label: string; perStrength: number }> = {
    attack: { label: 'Ataque', perStrength: 0.005 },
    defense: { label: 'Defesa', perStrength: 0.01 },
    support: { label: 'Apoio', perStrength: 1 }
};

export interface Recruit { name: string; emoji: string; power: number; }

/** Ordem de grandeza do poder, de 1 a 10: um veterano segue útil sem que números enormes quebrem o jogo. */
export const getChampionStrength = (power: number): number =>
    Number.isFinite(power) ? Math.min(10, Math.max(1, Math.floor(Math.log10(Math.max(1, power))))) : 1;

type ChampionOwner = Pick<Guild, 'champions'> | null | undefined;

export const getChampions = (guild: ChampionOwner): GuildChampion[] => (Array.isArray(guild?.champions) ? guild.champions : []);

/** Ataque e defesa em fração; apoio em sucata por minuto. */
export const getRoleBonus = (guild: ChampionOwner, role: GuildRole): number =>
    getChampions(guild).filter(c => c.role === role).reduce((sum, c) => sum + getChampionStrength(c.power), 0) * GUILD_ROLES[role].perStrength;

export const describeRoleBonus = (role: GuildRole, value: number): string => ({
    attack: `+${Number((value * 100).toFixed(1)).toLocaleString('pt-BR')}% de ataque`,
    defense: `+${Math.round(value * 100)}% de defesa dos territórios`,
    support: `+${value} de sucata por minuto`
})[role];

/**
 * Quem já serve à guilda só atualiza o poder. Com o quadro cheio, o novato mais forte
 * toma o lugar e a função do mais fraco.
 */
export function addChampions(guild: Guild, recruits: Recruit[]): Guild {
    let champions = getChampions(guild);
    for (const { name, emoji, power } of recruits) {
        if (!name || !Number.isFinite(power)) continue;
        if (champions.some(c => c.name === name)) {
            champions = champions.map(c => (c.name === name ? { ...c, power: Math.max(c.power, power) } : c));
        } else if (champions.length < MAX_CHAMPIONS) {
            champions = [...champions, { name, emoji, power, role: 'attack' }];
        } else {
            const weakest = champions.reduce((min, c) => (c.power < min.power ? c : min));
            if (power > weakest.power) champions = champions.map(c => (c === weakest ? { name, emoji, power, role: weakest.role } : c));
        }
    }
    return { ...guild, champions };
}

export const setChampionRole = (guild: Guild, name: string, role: GuildRole): Guild =>
    ({ ...guild, champions: getChampions(guild).map(c => (c.name === name ? { ...c, role } : c)) });
