import { getDamageStat } from './classes';
import { getClanStyle, type ClanStyle } from './clanStyles';
import { getChampions, getChampionStrength } from './guildChampions';
import type { Guild, Hero, Territory } from './types';
import type { FakePlayer } from './playerSimulation';

// ═══════════════════════════════════════════════════════════════
// Tipos & Interfaces do Sistema MOBA + Pega-Bandeira
// ═══════════════════════════════════════════════════════════════

export type MobaLane = 'top' | 'mid' | 'bot';
export type MobaSide = 'allied' | 'rival';
export type MobaUnitType = 'hero' | 'guild_bot' | 'minion' | 'liminal_entity';
export type MobaTacticalStance = 'push' | 'flag' | 'defend';
/** Cerco a uma terra inimiga, ou defesa de uma terra sua contra um clã */
export type MobaBattleMode = 'siege' | 'defense';

/** Quem ataca a sua terra e quanto ela está fortificada */
export interface MobaDefenseSetup {
    clan: Territory['owner'];
    power: number;
    /** Nível, módulos, bônus da guilda e reforços somados: 0,5 = torres e tropas 50% mais fortes */
    bonus: number;
}

export interface MobaUnit {
    id: string;
    name: string;
    avatar: string;
    side: MobaSide;
    type: MobaUnitType;
    lane: MobaLane;
    position: number; // 0% (Base Aliada) a 100% (Base Rival)
    maxHp: number;
    hp: number;
    attack: number;
    defense: number;
    speed: number;
    isDead: boolean;
    respawnTimer: number; // segundos restantes para reviver
    isCarrier: boolean;
    kills: number;
    role?: 'tank' | 'dps' | 'support' | 'carry';
    specialEffect?: 'blind_towers' | 'hunt_carrier' | 'stealth_ambush' | 'party_chaos';
    stealthRemaining?: number;
    noclipTimer?: number;
    /** Quem este membro da guilda está protegendo agora */
    protectingId?: string;
}

export interface MobaTower {
    id: string;
    name: string;
    side: MobaSide;
    lane: MobaLane;
    position: number; // posição ao longo da rota (ex: 25% para aliada, 75% para rival, 0%/100% para Nexus)
    maxHp: number;
    hp: number;
    attack: number;
    destroyed: boolean;
    isNexus: boolean;
}

export interface MobaFlag {
    status: 'neutral' | 'carried' | 'dropped' | 'captured';
    lane: MobaLane;
    position: number; // 50% no início
    carrierId: string | null;
    respawnCooldown: number; // contagem para ressurgir no centro após captura
}

export interface MobaWarLog {
    id: string;
    message: string;
    type: 'info' | 'success' | 'danger' | 'achievement';
    timestamp: number;
}

export type MobaAbilityId = 'tactical_bombard' | 'battle_cry' | 'emergency_heal' | 'summon_entity' | 'noclip_flank';
export type MobaEntityId = 'smiler' | 'hound' | 'skin_stealer' | 'partygoer';

export interface MobaAbilityOptions {
    targetLane?: MobaLane;
    entityId?: MobaEntityId;
    /** Quem entra no Túnel Noclip; sem escolha, vai o primeiro herói livre */
    unitId?: string;
    isScout?: boolean;
}

export interface GuildWarMobaState {
    /** Ausente em batalhas salvas antes de existir a defesa: vale como cerco */
    mode?: MobaBattleMode;
    territoryId: string;
    territoryName: string;
    /** Força da guilda rival: sempre a do território, nunca a do jogador */
    territoryDifficulty: number;
    /** Poder da equipe quando a batalha começou; vale para tropas, torres e invocações aliadas */
    alliedPower?: number;
    /** Força dos rivais nesta batalha, já com a disposição do dia */
    rivalPower?: number;
    /** Clã inimigo: define o estilo de luta dos rivais */
    rivalClan?: Territory['owner'];
    playerGuildName: string;
    rivalGuildName: string;
    alliedScore: number;
    rivalScore: number;
    lanes: MobaLane[];
    units: MobaUnit[];
    towers: MobaTower[];
    flag: MobaFlag;
    activeStance: MobaTacticalStance;
    /** Segundos para distribuir a equipe antes da luta começar */
    prepLeft?: number;
    /** Reserva única para todas as habilidades: usar uma é abrir mão de outra */
    command: number;
    battleCryUntil: number;
    warLogs: MobaWarLog[];
    tickCount: number;
    battleActive: boolean;
    winner: MobaSide | null;
    lastTickTime: number;
    alliedSurgeUntil: number;
    rivalSurgeUntil: number;
}

// ═══════════════════════════════════════════════════════════════
// Constantes & Nomes Temáticos
// ═══════════════════════════════════════════════════════════════

const RIVAL_CHAMPION_NAMES = [
    { name: 'Valquíria Sombria', avatar: '🧝‍♀️', role: 'carry' as const },
    { name: 'Cavaleiro do Caos', avatar: '🛡️', role: 'tank' as const },
    { name: 'Arquimago do Éter', avatar: '🧙‍♂️', role: 'dps' as const },
    { name: 'Assassino Voraz', avatar: '🥷', role: 'carry' as const },
    { name: 'Sacerdote Abissal', avatar: '🧝‍♂️', role: 'support' as const },
    { name: 'Berzerker Carmesim', avatar: '🪓', role: 'dps' as const },
];

const RIVAL_CLAN_GUILDS: Record<string, string> = {
    'Xang': 'Legião de Sangue de Xang',
    'Zhauw': 'Ordem Abissal de Zhauw',
    'Yang': 'Pacto do Sol Dourado',
    'Kael': 'Sindicato do Crepúsculo Kael',
    'Vyrn': 'Vanguarda Esmeralda de Vyrn',
    'Neutral': 'Guardiões das Terras Ermas'
};

// ═══════════════════════════════════════════════════════════════
// Funções Puras de Inicialização e Fábrica
// ═══════════════════════════════════════════════════════════════

// Uma unidade de força P tem P * HP de vida e P * ATTACK de ataque. Os dois lados usam a mesma conta,
// então o resultado depende da razão entre o poder da equipe e a força do território.
const UNIT_HP = 1.05;
const UNIT_ATTACK = 0.22;
/** Defesa é uma nota fixa (reduz 100 / (100 + nota) do dano) para a luta não travar com poderes enormes */
const CHAMPION_DEFENSE = 25;
const MINION_DEFENSE = 10;
const ENTITY_DEFENSE = 40;
const COMPANION_COUNT = 3;
const RIVAL_COMPANION_STRENGTH = 0.7;
/** Ninguém além das tropas perde mais que isto da vida em um segundo: sempre há tempo de reagir */
const MAX_HP_LOSS_PER_SECOND = 0.12;
const MIN_RIVAL_POWER = 50;
/** Quem defende luta em casa. Com este valor, forças iguais dão perto de meio a meio para quem só assiste. */
const RIVAL_HOME_EDGE = 1;
/** Na defesa a casa é sua: o clã invasor vem com menos vantagem */
const INVADER_EDGE = 0.9;
/** A disposição dos rivais varia a cada batalha: por isso existe chance, e não resultado certo */
const RIVAL_FORM_SPREAD = 0.2;
export const HERO_RESPAWN_SECONDS = 10;

// Só torres e bandeira pontuam. Abater vale o espaço que abre: 10 segundos com um inimigo a menos.
export const SCORE_TO_WIN = 2500;
export const SCORE_TOWER = 500;
export const SCORE_FLAG = 750;
export const BATTLE_SECONDS = 120;

export const PREP_SECONDS = 8;

export const COMMAND_MAX = 100;
export const COMMAND_START = 40;
export const COMMAND_PER_SECOND = 1.25;
export const ABILITY_COST: Record<MobaAbilityId, number> = {
    tactical_bombard: 40, battle_cry: 30, emergency_heal: 40, summon_entity: 60, noclip_flank: 30
};
const BATTLE_CRY_MS = 10_000;

/** Até onde a equipe avança na postura de defesa: ao alcance da própria torre */
const HOLD_LINE = 30;
const DEFEND_DAMAGE_TAKEN = 0.6;
const DEFEND_HEAL_PER_SECOND = 0.025;
const PUSH_TOWER_DAMAGE = 1.5;
const FLAG_TOWER_DAMAGE = 0.6;
const FLAG_SPEED = 1.25;
const FLAG_ATTACK = 1.2;
const FLAG_WAIT_POSITION = 40;
const DEFEND_TOWER_ATTACK = 1.5;
/** Balões do Partygoer: os inimigos da rota dele batem mais fraco */
const PARTY_CHAOS_DAMAGE = 0.75;
/** Quem troca de rota sai de perto da própria base */
const LANE_SWITCH_POSITION = 15;
const NOCLIP_EXIT_POSITION = 80;
const NOCLIP_STEALTH_SECONDS = 5;
/** As entidades reforçam a rota sem decidir a batalha sozinhas */
const ENTITY_STRENGTH = 0.4;

/** Força de cada membro que luta ao seu lado, em fração da força de um herói. Guilda maior e campeões fortes ajudam mais. */
export const getCompanionStrength = (guild: Pick<Guild, 'members' | 'champions'> | null | undefined): number => {
    const crowd = Math.min(0.2, Math.max(0, (guild?.members ?? 1) - 1) * 0.005);
    const champions = getChampions(guild).map(c => getChampionStrength(c.power)).sort((a, b) => b - a).slice(0, COMPANION_COUNT);
    return 0.6 + crowd + champions.reduce((sum, strength) => sum + strength, 0) * 0.01;
};

/** Proteção entre aliados: metade da perda de vida passa para o membro que protege */
export const GUARD_SHARE = 0.5;
/** Abaixo desta vida um aliado pede proteção; ela acaba quando ele se recupera até o segundo valor */
const GUARD_NEED_HP = 0.6;
const GUARD_RELEASE_HP = 0.8;
/** Quem protege precisa estar inteiro para começar e para antes de ficar em perigo */
const GUARD_START_HP = 0.7;
const GUARD_STOP_HP = 0.45;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Suprimentos para sitiar, pagos ao começar e perdidos na derrota */
export const getSiegeCost = (territory: Pick<Territory, 'difficulty'>): number => Math.max(500, Math.floor(territory.difficulty));

/** Prêmio da conquista: o triplo dos suprimentos, mais XP para a guilda */
export const getSiegeReward = (difficulty: number): { gold: number; guildXp: number } => ({
    gold: getSiegeCost({ difficulty }) * 3, guildXp: Math.floor(difficulty * 1.5)
});

/** Saque de quem luta pela própria terra: o ouro de um cerco e o dobro do XP da defesa automática */
export const getDefenseReward = (difficulty: number): { gold: number; guildXp: number } => ({
    gold: getSiegeCost({ difficulty }), guildXp: Math.floor(difficulty)
});

export type SiegeOdds = 'Garantida' | 'Alta' | 'Moderada' | 'Baixa' | 'Suicida';

/** Leitura da vantagem, calibrada por simulações da batalha com a equipe completa */
export const getSiegeOdds = (partyPower: number, difficulty: number): SiegeOdds => {
    const ratio = partyPower / Math.max(MIN_RIVAL_POWER, difficulty);
    if (ratio >= 2.5) return 'Garantida';
    if (ratio >= 1.25) return 'Alta';
    if (ratio >= 0.85) return 'Moderada';
    if (ratio >= 0.5) return 'Baixa';
    return 'Suicida';
};

/** Mesma leitura para a defesa: metade da fortificação conta, porque ela não fortalece os heróis */
export const getDefenseOdds = (partyPower: number, defense: Pick<MobaDefenseSetup, 'power' | 'bonus'>): SiegeOdds =>
    getSiegeOdds(partyPower * (1 + defense.bonus / 2) * 1.2, defense.power);

export const canBesiege = (territory: Pick<Territory, 'owner'> | null | undefined): boolean =>
    Boolean(territory) && territory!.owner !== 'player' && territory!.owner !== 'Ocean';

/** Batalha salva ao fechar o jogo. Dados estragados ou batalha já encerrada voltam como nenhuma. */
export const restoreMobaBattle = (saved: unknown): GuildWarMobaState | null => {
    const s = saved as Partial<GuildWarMobaState> | null | undefined;
    const valid = s && s.battleActive === true && typeof s.territoryId === 'string' && Number.isFinite(s.tickCount)
        && Array.isArray(s.units) && Array.isArray(s.towers) && Array.isArray(s.warLogs) && s.flag;
    // Batalha salva antes de existir a reserva de Comando começa com a reserva inicial
    return valid ? { ...(s as GuildWarMobaState), command: Number.isFinite(s.command) ? s.command! : COMMAND_START, battleCryUntil: s.battleCryUntil ?? 0 } : null;
};

/**
 * Cria a estrutura inicial de torres defensivas e os Nexuses para ambas as guildas.
 */
export const createInitialMobaTowers = (alliedPower: number, rivalPower: number = alliedPower, rivalTowerHp = 1): MobaTower[] => {
    const stats = (power: number) => ({
        hp: Math.max(1, Math.floor(power * 0.9)), nexusHp: Math.max(1, Math.floor(power * 4.5)), attack: Math.max(1, Math.floor(power * 0.12))
    });
    const allied = stats(alliedPower);
    const base = stats(rivalPower);
    const rival = { ...base, hp: Math.floor(base.hp * rivalTowerHp), nexusHp: Math.floor(base.nexusHp * rivalTowerHp) };

    return [
        // Torres Aliadas
        { id: 'allied-tower-top', name: 'Torre Aliada Superior', side: 'allied', lane: 'top', position: 25, maxHp: allied.hp, hp: allied.hp, attack: allied.attack, destroyed: false, isNexus: false },
        { id: 'allied-tower-mid', name: 'Torre Aliada Central', side: 'allied', lane: 'mid', position: 25, maxHp: allied.hp, hp: allied.hp, attack: allied.attack, destroyed: false, isNexus: false },
        { id: 'allied-tower-bot', name: 'Torre Aliada Inferior', side: 'allied', lane: 'bot', position: 25, maxHp: allied.hp, hp: allied.hp, attack: allied.attack, destroyed: false, isNexus: false },
        { id: 'allied-nexus', name: 'Altar Central da Guilda', side: 'allied', lane: 'mid', position: 0, maxHp: allied.nexusHp, hp: allied.nexusHp, attack: allied.attack * 1.5, destroyed: false, isNexus: true },

        // Torres Rivais
        { id: 'rival-tower-top', name: 'Torre Rival Superior', side: 'rival', lane: 'top', position: 75, maxHp: rival.hp, hp: rival.hp, attack: rival.attack, destroyed: false, isNexus: false },
        { id: 'rival-tower-mid', name: 'Torre Rival Central', side: 'rival', lane: 'mid', position: 75, maxHp: rival.hp, hp: rival.hp, attack: rival.attack, destroyed: false, isNexus: false },
        { id: 'rival-tower-bot', name: 'Torre Rival Inferior', side: 'rival', lane: 'bot', position: 75, maxHp: rival.hp, hp: rival.hp, attack: rival.attack, destroyed: false, isNexus: false },
        { id: 'rival-nexus', name: 'Cidadela da Guilda Rival', side: 'rival', lane: 'mid', position: 100, maxHp: rival.nexusHp, hp: rival.nexusHp, attack: rival.attack * 1.5, destroyed: false, isNexus: true },
    ];
};

/**
 * Cria unidades de heróis aliados e campeões rivais.
 */
export const createInitialMobaUnits = (
    heroes: Hero[],
    alliedBots: FakePlayer[],
    alliedPower: number,
    rivalPower: number = alliedPower,
    guild: Pick<Guild, 'members' | 'champions'> | null = null,
    style: ClanStyle = getClanStyle(undefined)
): MobaUnit[] => {
    const units: MobaUnit[] = [];
    // O meio primeiro: é onde fica a bandeira, e quem tem um herói só também precisa disputá-la
    const lanes: MobaLane[] = ['mid', 'top', 'bot'];

    // 1. Heróis Ativos da Party (Aliados)
    const validHeroes = heroes && heroes.length > 0 ? heroes.filter(h => !h.isDead) : [];
    const heroesToDeploy = validHeroes.length > 0 ? validHeroes.slice(0, 5) : [
        { id: 'default-hero-1', name: 'Campeão da Guarda', emoji: '⚔️', class: 'Warrior', stats: { maxHp: 1000, attack: 150, defense: 50, speed: 10 } } as unknown as Hero,
        { id: 'default-hero-2', name: 'Mago Real', emoji: '🧙‍♂️', class: 'Mage', stats: { maxHp: 800, attack: 220, defense: 20, speed: 12 } } as unknown as Hero,
        { id: 'default-hero-3', name: 'Arqueira das Sombras', emoji: '🏹', class: 'Rogue', stats: { maxHp: 850, attack: 180, defense: 30, speed: 15 } } as unknown as Hero
    ];

    // O poder da equipe já soma itens e bônus; os atributos de cada herói dizem só como ele se reparte
    const offense = heroesToDeploy.map(h => Math.max(1, h.stats?.[getDamageStat(h.class, h.stats ?? {})] || 0));
    const vitality = heroesToDeploy.map(h => Math.max(1, h.stats?.maxHp || 0));
    const average = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
    const relative = (value: number, values: number[]) => clamp(Math.sqrt(value / average(values)), 0.6, 1.6); // a raiz aproxima os heróis: o frágil não cai num sopro

    heroesToDeploy.forEach((hero, index) => {
        const lane = lanes[index % lanes.length];
        const hp = Math.max(1, Math.floor(alliedPower * UNIT_HP * relative(vitality[index], vitality)));
        const atk = Math.max(1, Math.floor(alliedPower * UNIT_ATTACK * relative(offense[index], offense)));
        const heroDefense = Math.max(0, hero.stats?.defense || 0);
        const def = Math.round(clamp(100 * heroDefense / (heroDefense + offense[index]), 10, 50));

        units.push({
            id: `ally-hero-${hero.id}`,
            name: hero.name,
            avatar: hero.emoji || '⚔️',
            side: 'allied',
            type: 'hero',
            lane,
            position: 5,
            maxHp: hp,
            hp,
            attack: atk,
            defense: def,
            speed: 3.5,
            isDead: false,
            respawnTimer: 0,
            isCarrier: false,
            kills: 0,
            role: 'dps'
        });
    });

    // 2. Membros da guilda lutam junto, um por rota: primeiro os campeões recrutados na Arena
    const pushCompanion = (side: MobaSide, id: string, name: string, avatar: string, power: number, index: number) => {
        const hp = Math.max(1, Math.floor(power * UNIT_HP));
        units.push({
            id,
            name,
            avatar,
            side,
            type: 'guild_bot',
            lane: lanes[index % lanes.length],
            position: side === 'allied' ? 5 : 95,
            maxHp: hp,
            hp,
            attack: Math.max(1, Math.floor(power * UNIT_ATTACK)),
            defense: CHAMPION_DEFENSE,
            speed: 3.5,
            isDead: false,
            respawnTimer: 0,
            isCarrier: false,
            kills: 0,
            role: 'tank'
        });
    };
    const heroCount = heroesToDeploy.length;
    const championNames = new Set(getChampions(guild).map(c => c.name));
    const companions = [
        ...[...getChampions(guild)].sort((x, y) => y.power - x.power).map(c => ({ id: `champion-${c.name}`, name: c.name, avatar: c.emoji })),
        // O lutador vencido na Arena continua no ranking: sem o filtro ele entraria duas vezes
        ...alliedBots.filter(bot => !championNames.has(bot.name)).map(bot => ({ id: String(bot.id), name: bot.name, avatar: bot.avatar })),
        ...[1, 2, 3].map(n => ({ id: `guard-${n}`, name: `Guarda da Guilda ${n}`, avatar: '🛡️' }))
    ].slice(0, COMPANION_COUNT);
    const companionPower = alliedPower * getCompanionStrength(guild);
    companions.forEach((c, i) => pushCompanion('allied', `ally-bot-${c.id}`, c.name, c.avatar || '🛡️', companionPower, heroCount + i));

    // 3. Rivais: tantos campeões quanto os seus heróis, mais os membros da guilda deles
    for (let i = 0; i < heroCount; i++) {
        const champ = RIVAL_CHAMPION_NAMES[i % RIVAL_CHAMPION_NAMES.length];
        const lane = lanes[i % lanes.length];
        const hp = Math.max(1, Math.floor(rivalPower * UNIT_HP * (0.85 + Math.random() * 0.3)));
        const atk = Math.max(1, Math.floor(rivalPower * UNIT_ATTACK * (0.85 + Math.random() * 0.3)));

        units.push({
            id: `rival-champ-${i}`,
            name: `${champ.name} ${i + 1}`,
            avatar: champ.avatar,
            side: 'rival',
            type: 'hero',
            lane,
            position: 95,
            maxHp: hp,
            hp,
            attack: atk,
            defense: CHAMPION_DEFENSE,
            speed: 3.5,
            isDead: false,
            respawnTimer: 0,
            isCarrier: false,
            kills: 0,
            role: champ.role
        });
    }
    for (let i = 0; i < COMPANION_COUNT; i++) {
        pushCompanion('rival', `rival-member-${i}`, `Soldado Rival ${i + 1}`, '🗡️', rivalPower * RIVAL_COMPANION_STRENGTH, heroCount + i);
    }

    // 4. O estilo do clã molda todos os rivais
    units.filter(u => u.side === 'rival').forEach(u => {
        u.maxHp = u.hp = Math.max(1, Math.floor(u.maxHp * style.hp));
        u.attack = Math.max(1, Math.floor(u.attack * style.attack));
        u.speed *= style.speed;
    });
    pickRivalFormation(units);

    return units;
};

/** Cada batalha o clã reforça uma rota diferente (ou nenhuma): vale olhar antes de distribuir a equipe. */
const pickRivalFormation = (units: MobaUnit[]): void => {
    const focus = ([null, 'top', 'mid', 'bot'] as const)[Math.floor(Math.random() * 4)];
    if (!focus) return;
    const others = units.filter(u => u.side === 'rival' && u.lane !== focus);
    const moved = others[Math.floor(Math.random() * others.length)];
    if (moved) moved.lane = focus;
};

/**
 * Cria uma nova onda de tropas (minions) para cada rota.
 */
export const spawnMobaMinionWave = (alliedPower: number, waveNumber: number, rivalPower: number = alliedPower): MobaUnit[] => {
    const lanes: MobaLane[] = ['top', 'mid', 'bot'];
    const stats = (power: number) => ({ hp: Math.max(1, Math.floor(power * 0.35)), attack: Math.max(1, Math.floor(power * 0.08)) });
    const allied = stats(alliedPower);
    const rival = stats(rivalPower);

    const newMinions: MobaUnit[] = [];

    lanes.forEach(lane => {
        // Tropa Aliada
        newMinions.push({
            id: `minion-ally-${lane}-${waveNumber}-${Date.now()}`,
            name: 'Infantaria da Guilda',
            avatar: '🛡️',
            side: 'allied',
            type: 'minion',
            lane,
            position: 3,
            maxHp: allied.hp,
            hp: allied.hp,
            attack: allied.attack,
            defense: MINION_DEFENSE,
            speed: 2.5,
            isDead: false,
            respawnTimer: 0,
            isCarrier: false,
            kills: 0
        });

        // Tropa Rival
        newMinions.push({
            id: `minion-rival-${lane}-${waveNumber}-${Date.now()}`,
            name: 'Vanguarda Rival',
            avatar: '🗡️',
            side: 'rival',
            type: 'minion',
            lane,
            position: 97,
            maxHp: rival.hp,
            hp: rival.hp,
            attack: rival.attack,
            defense: MINION_DEFENSE,
            speed: 2.5,
            isDead: false,
            respawnTimer: 0,
            isCarrier: false,
            kills: 0
        });
    });

    return newMinions;
};

/**
 * Inicializa um confronto completo de MOBA + Pega-Bandeira com base no território e nos heróis.
 */
export const initGuildWarMobaBattle = (
    territory: Territory,
    partyHeroes: Hero[],
    fakePlayers: FakePlayer[],
    playerGuildName: string = 'Sua Guilda',
    partyPower: number = 1000,
    guild: Pick<Guild, 'members' | 'champions'> | null = null,
    defense: MobaDefenseSetup | null = null
): GuildWarMobaState => {
    const territoryDifficulty = Math.max(MIN_RIVAL_POWER, territory.difficulty || partyPower);
    const heroPower = Math.max(1, partyPower);
    // As fortificações valem para torres e tropas; os heróis lutam com a própria força
    const alliedPower = heroPower * (1 + Math.max(0, defense?.bonus ?? 0));
    const rivalBase = defense ? Math.max(MIN_RIVAL_POWER, defense.power) * INVADER_EDGE : territoryDifficulty * RIVAL_HOME_EDGE;
    const rivalPower = rivalBase * (1 - RIVAL_FORM_SPREAD + Math.random() * 2 * RIVAL_FORM_SPREAD);

    // Clã rival
    const rivalClan = defense ? defense.clan : territory.owner;
    const clanKey = rivalClan && rivalClan !== 'player' ? rivalClan : 'Neutral';
    const rivalGuildName = RIVAL_CLAN_GUILDS[clanKey] || `Legião do Clã ${clanKey}`;

    // Divisão de bots
    const shuffledBots = [...fakePlayers].sort(() => Math.random() - 0.5);
    const alliedBots = shuffledBots.slice(0, Math.ceil(shuffledBots.length / 2));

    const style = getClanStyle(rivalClan);
    const towers = createInitialMobaTowers(alliedPower, rivalPower, style.towerHp);
    const units = createInitialMobaUnits(partyHeroes, alliedBots, heroPower, rivalPower, guild, style);

    // Bandeira inicial no centro da rota Mid
    const flag: MobaFlag = {
        status: 'neutral',
        lane: 'mid',
        position: 50,
        carrierId: null,
        respawnCooldown: 0
    };

    const initialLogs: MobaWarLog[] = [
        {
            id: `log-${Date.now()}-0`,
            message: defense
                ? `🛡️ ${rivalGuildName} chegou a ${territory.name}! ${playerGuildName} defende a terra.`
                : `⚔️ Batalha MOBA iniciada pela posse de ${territory.name}! ${playerGuildName} vs ${rivalGuildName}`,
            type: 'achievement',
            timestamp: Date.now()
        },
        {
            id: `log-${Date.now()}-1`,
            message: `🚩 Vence quem fizer ${SCORE_TO_WIN} pontos: torre ${SCORE_TOWER}, bandeira na base ${SCORE_FLAG}. Abates só abrem espaço.`,
            type: 'info',
            timestamp: Date.now()
        }
    ];

    return {
        mode: defense ? 'defense' : 'siege',
        territoryId: territory.id,
        territoryName: territory.name,
        territoryDifficulty,
        alliedPower,
        rivalPower,
        rivalClan,
        playerGuildName,
        rivalGuildName,
        alliedScore: 0,
        rivalScore: 0,
        lanes: ['top', 'mid', 'bot'],
        units,
        towers,
        flag,
        activeStance: 'push',
        command: COMMAND_START,
        battleCryUntil: 0,
        warLogs: initialLogs,
        tickCount: 0,
        battleActive: true,
        winner: null,
        lastTickTime: Date.now(),
        alliedSurgeUntil: 0,
        rivalSurgeUntil: 0
    };
};

// ═══════════════════════════════════════════════════════════════
// Motor de Simulação em Tempo Real (Tick Principal)
// ═══════════════════════════════════════════════════════════════

const MOBA_LANES: MobaLane[] = ['mid', 'top', 'bot'];

/** Aliados menos rivais em cada rota, sem contar tropas */
const getLanePressure = (units: MobaUnit[], lane: MobaLane): number => units.reduce((sum, u) =>
    u.isDead || u.type === 'minion' || u.lane !== lane ? sum : sum + (u.side === 'allied' ? 1 : -1), 0);

/** O clã reage: quem renasce vai para a rota onde a sua guilda tem mais gente sobrando. */
const getReinforcementLane = (units: MobaUnit[], current: MobaLane): MobaLane =>
    MOBA_LANES.reduce((best, lane) => (getLanePressure(units, lane) > getLanePressure(units, best) ? lane : best), current);

/** Juntar todo mundo numa rota só funciona por pouco tempo: de tempos em tempos um rival vem cobrir. */
const RIVAL_SHIFT_SECONDS = 6;
const RIVAL_SHIFT_GAP = 3;
const shiftRival = (units: MobaUnit[]): void => {
    const byPressure = [...MOBA_LANES].sort((a, b) => getLanePressure(units, b) - getLanePressure(units, a));
    const [needy, , idle] = byPressure;
    if (getLanePressure(units, needy) - getLanePressure(units, idle) < RIVAL_SHIFT_GAP) return;
    const helper = units.find(u => u.side === 'rival' && u.type !== 'minion' && !u.isDead && !u.isCarrier && u.lane === idle);
    if (!helper) return;
    helper.lane = needy;
    helper.position = Math.max(helper.position, 100 - LANE_SWITCH_POSITION);
};

const hpRatio = (u: MobaUnit): number => u.hp / u.maxHp;
const fightingStrength = (u: MobaUnit): number => u.attack * hpRatio(u);

/** Poder que sobra na rota: força dos aliados menos a dos rivais. Tropas não contam. */
export const getSpareLanePower = (units: MobaUnit[], lane: MobaLane): number => Math.max(0, units.reduce((sum, u) =>
    u.isDead || u.type === 'minion' || u.lane !== lane || (u.noclipTimer ?? 0) > 0 ? sum : sum + (u.side === 'allied' ? 1 : -1) * fightingStrength(u), 0));

interface Guard { protector: MobaUnit; /** Vida que o membro ainda pode perder pelo aliado neste ciclo */ budget: number }

/**
 * Membros da guilda em rota com poder sobrando protegem sozinhos o aliado mais ferido, em qualquer rota.
 * Ninguém muda de rota: isso continua sendo ordem do jogador. Cada membro protege um aliado por vez.
 */
const assignGuards = (units: MobaUnit[], dt: number): { guards: Map<string, Guard>; started: { protector: MobaUnit; target: MobaUnit }[] } => {
    const guards = new Map<string, Guard>();
    const started: { protector: MobaUnit; target: MobaUnit }[] = [];
    const ready = (u: MobaUnit) => u.side === 'allied' && !u.isDead && (u.noclipTimer ?? 0) <= 0;
    const spare = new Map(MOBA_LANES.map(lane => [lane, getSpareLanePower(units, lane) * dt]));
    const members = units.filter(u => u.side === 'allied' && u.type === 'guild_bot');
    const previous = new Map(members.map(u => [u.id, u.protectingId]));
    members.forEach(u => { u.protectingId = undefined; });

    const free = new Set(members.filter(u => ready(u) && !u.isCarrier && (spare.get(u.lane) ?? 0) > 0
        && hpRatio(u) > (previous.get(u.id) ? GUARD_STOP_HP : GUARD_START_HP)));
    const protect = (protector: MobaUnit, target: MobaUnit) => {
        // O poder que sobra na rota é um só: dois membros dela não gastam a mesma sobra
        const budget = Math.min(spare.get(protector.lane) ?? 0, target.maxHp * MAX_HP_LOSS_PER_SECOND * GUARD_SHARE * dt);
        if (budget <= 0) return;
        spare.set(protector.lane, (spare.get(protector.lane) ?? 0) - budget);
        free.delete(protector);
        protector.protectingId = target.id;
        guards.set(target.id, { protector, budget });
        if (previous.get(protector.id) !== target.id) started.push({ protector, target });
    };

    // Quem já protege continua até o aliado se recuperar, para a proteção não ficar pulando
    [...free].forEach(protector => {
        const target = units.find(u => u.id === previous.get(protector.id));
        if (target && ready(target) && hpRatio(target) < GUARD_RELEASE_HP) protect(protector, target);
    });
    units.filter(u => ready(u) && (u.type === 'hero' || u.type === 'guild_bot') && !u.protectingId && !guards.has(u.id) && hpRatio(u) < GUARD_NEED_HP)
        .sort((a, b) => hpRatio(a) - hpRatio(b))
        .forEach(target => {
            const protector = [...free].filter(u => u.id !== target.id && hpRatio(u) > GUARD_START_HP)
                .sort((a, b) => Number(b.lane === target.lane) - Number(a.lane === target.lane) || hpRatio(b) - hpRatio(a))[0];
            if (protector) protect(protector, target);
        });
    return { guards, started };
};

/**
 * Executa um ciclo da simulação em tempo real.
 * Atualiza posições, colisões de combate, mecânica de captura da bandeira,
 * disparos de torres, renascimento de heróis e condições de vitória.
 */
export const simulateGuildWarMobaTick = (
    state: GuildWarMobaState,
    dt: number = 1
): GuildWarMobaState => {
    if (!state.battleActive || state.winner !== null) {
        return state;
    }
    if (state.prepLeft) return { ...state, prepLeft: Math.max(0, state.prepLeft - dt), lastTickTime: Date.now() };

    const now = Date.now();
    const newLogs: MobaWarLog[] = [];
    let alliedScore = state.alliedScore;
    let rivalScore = state.rivalScore;
    let winner: MobaSide | null = null;
    let battleActive = true;

    const isAlliedSurge = now < state.alliedSurgeUntil;
    const isRivalSurge = now < state.rivalSurgeUntil;
    const isBattleCry = now < state.battleCryUntil;

    // 1. Recuperar Comando
    const command = Math.min(COMMAND_MAX, state.command + COMMAND_PER_SECOND * dt);
    const stance = state.activeStance;

    // 2. Clonagem profunda e atualização das torres
    const towers = state.towers.map(t => ({ ...t }));

    const rivalStyle = getClanStyle(state.rivalClan);

    // 3. Atualização das Unidades (Respawn, Movimentação, Combate)
    let units = state.units.map(u => ({ ...u }));

    // Renascer heróis/bots caídos e atualizar status especiais
    units.forEach(u => {
        if (u.isDead && u.type !== 'minion') {
            u.respawnTimer = Math.max(0, u.respawnTimer - dt * (u.side === 'rival' ? rivalStyle.respawnRate : 1));
            if (u.respawnTimer === 0) {
                u.isDead = false;
                u.isCarrier = false;
                u.hp = u.maxHp;
                u.position = u.side === 'allied' ? 5 : 95;
                if (u.side === 'rival') u.lane = getReinforcementLane(units, u.lane);
                newLogs.push({
                    id: `respawn-${u.id}-${now}`,
                    message: `✨ ${u.name} reviveu na base e retornou à batalha!`,
                    type: 'info',
                    timestamp: now
                });
            }
        }
        // Atualizar travessia do Túnel Noclip
        if ((u.noclipTimer || 0) > 0) {
            u.noclipTimer = Math.max(0, (u.noclipTimer || 0) - dt);
            if (u.noclipTimer === 0) {
                // Surge colado na torre rival e fica invisível para ela por alguns segundos
                u.position = NOCLIP_EXIT_POSITION;
                u.stealthRemaining = NOCLIP_STEALTH_SECONDS;
                newLogs.push({
                    id: `noclip-emerge-${u.id}-${now}`,
                    message: `🌀 ${u.name} emergiu do Túnel Noclip diretamente atrás das defesas rivais!`,
                    type: 'achievement',
                    timestamp: now
                });
            }
        }
        // Atualizar tempo de stealth
        if ((u.stealthRemaining || 0) > 0) {
            u.stealthRemaining = Math.max(0, (u.stealthRemaining || 0) - dt);
        }
    });

    // 4. Gerar ondas de tropas a cada 10 ticks
    const tickCount = state.tickCount + 1;
    if (tickCount % 10 === 0) {
        const wave = spawnMobaMinionWave(state.alliedPower ?? state.territoryDifficulty, Math.floor(tickCount / 10), (state.rivalPower ?? state.territoryDifficulty) * rivalStyle.minions);
        units.push(...wave);
    }

    if (tickCount % RIVAL_SHIFT_SECONDS === 0) shiftRival(units);

    // 5. Gestão da Bandeira Sagrada (CTF)
    const flag = { ...state.flag };
    let alliedSurgeUntil = state.alliedSurgeUntil;
    let rivalSurgeUntil = state.rivalSurgeUntil;

    // Resfriamento para a bandeira renascer no centro
    if (flag.status === 'captured') {
        flag.respawnCooldown = Math.max(0, flag.respawnCooldown - dt);
        if (flag.respawnCooldown === 0) {
            flag.status = 'neutral';
            flag.lane = 'mid';
            flag.position = 50;
            flag.carrierId = null;
            newLogs.push({
                id: `flag-respawn-${now}`,
                message: `🚩 A Bandeira Sagrada ressurgiu no Altar Central da rota Mid!`,
                type: 'achievement',
                timestamp: now
            });
        }
    }

    // Unidade viva que carrega a bandeira atualmente
    const currentCarrier = flag.status === 'carried' && flag.carrierId
        ? units.find(u => u.id === flag.carrierId && !u.isDead)
        : null;

    if (flag.status === 'carried' && !currentCarrier) {
        // O portador morreu ou não foi encontrado: derrubar a bandeira no local
        flag.status = 'dropped';
        flag.carrierId = null;
        newLogs.push({
            id: `flag-dropped-${now}`,
            message: `⚠️ A Bandeira Sagrada caiu na rota ${LANE_NAMES[flag.lane]}! Recupere-a!`,
            type: 'danger',
            timestamp: now
        });
    }

    // Tentar pegar a bandeira (se ela estiver neutra ou caída)
    if (flag.status === 'neutral' || flag.status === 'dropped') {
        // Tropas e entidades não carregam. Leva a bandeira o lado com mais combatentes em volta dela; no empate, a luta decide.
        const around = units.filter(u =>
            !u.isDead &&
            u.type !== 'minion' && u.type !== 'liminal_entity' &&
            !((u.noclipTimer ?? 0) > 0) &&
            u.lane === flag.lane &&
            Math.abs(u.position - flag.position) <= 6
        );
        const balance = around.reduce((sum, u) => sum + (u.side === 'allied' ? 1 : -1), 0);
        const eligibleUnits = around.filter(u => (balance > 0 ? u.side === 'allied' : balance < 0 && u.side === 'rival'));

        if (eligibleUnits.length > 0) {
            // Vai o mais inteiro
            eligibleUnits.sort((a, b) => b.hp / b.maxHp - a.hp / a.maxHp);
            const newCarrier = eligibleUnits[0];
            flag.status = 'carried';
            flag.carrierId = newCarrier.id;
            newCarrier.isCarrier = true;

            const isAlly = newCarrier.side === 'allied';
            newLogs.push({
                id: `flag-pickup-${newCarrier.id}-${now}`,
                message: isAlly
                    ? `🚩 ${newCarrier.name} (Aliado) capturou a Bandeira! Proteja-o até a base!`
                    : `💀 ${newCarrier.name} (Rival) roubou a Bandeira! Intercepte-o agora!`,
                type: isAlly ? 'achievement' : 'danger',
                timestamp: now
            });
        }
    }

    // 6. Resolução de Movimento e Combate por Rota
    const chaosLanes = new Set(units.filter(u => !u.isDead && u.specialEffect === 'party_chaos').map(u => u.lane));
    const isHolding = (u: MobaUnit) => stance === 'defend' && u.type !== 'minion' && u.position <= HOLD_LINE + 3;
    units.forEach(u => {
        if (u.side === 'allied' && !u.isDead && isHolding(u)) u.hp = Math.min(u.maxHp, u.hp + Math.ceil(u.maxHp * DEFEND_HEAL_PER_SECOND * dt));
    });
    /** Para onde a unidade aliada anda quando a rota está livre */
    const getGoal = (u: MobaUnit): number => {
        const rivalHasFlag = flag.status === 'carried' && units.some(c => c.id === flag.carrierId && c.side === 'rival');
        if (u.specialEffect === 'hunt_carrier' && rivalHasFlag && u.lane === flag.lane) return flag.position;
        if (u.type === 'minion' || u.type === 'liminal_entity') return 100;
        if (stance === 'defend') return HOLD_LINE;
        // Livre, roubada ou nossa: a equipe fica junto dela. Já entregue: espera perto do altar.
        if (stance === 'flag' && u.lane === flag.lane) return flag.status === 'captured' ? FLAG_WAIT_POSITION : flag.position;
        return 100;
    };
    // Tropas caem de uma vez; os demais perdem no máximo uma fração da vida por segundo, mesmo cercados
    const hpFloor = new Map(units.map(u => [u.id, u.type === 'minion' ? 0 : Math.max(0, u.hp - Math.ceil(u.maxHp * MAX_HP_LOSS_PER_SECOND * dt))]));
    const { guards, started } = assignGuards(units, dt);
    started.forEach(({ protector, target }) => newLogs.push({
        id: `guard-${protector.id}-${target.id}-${now}`, message: `🛡️ ${protector.name} está protegendo ${target.name}!`, type: 'info', timestamp: now
    }));
    const hpBefore = new Map([...guards.keys()].map(id => [id, units.find(u => u.id === id)!.hp]));
    const lostUnguarded = new Map<string, number>();
    const hurt = (target: MobaUnit, rawDamage: number) => {
        const damage = target.side === 'rival' ? rawDamage
            : rawDamage * (isHolding(target) ? DEFEND_DAMAGE_TAKEN : 1) * (chaosLanes.has(target.lane) ? PARTY_CHAOS_DAMAGE : 1);
        const floor = hpFloor.get(target.id) ?? 0;
        const guard = guards.get(target.id);
        const before = hpBefore.get(target.id);
        if (!guard || before === undefined) {
            target.hp = Math.min(target.hp, Math.max(floor, target.hp - damage));
            return;
        }
        // Parte da perda vai para quem protege, que nunca cai nem passa do próprio limite por causa disso
        const alreadyLost = lostUnguarded.get(target.id) ?? 0;
        const lost = Math.min(before - floor, alreadyLost + damage) - alreadyLost;
        if (lost <= 0) return;
        lostUnguarded.set(target.id, alreadyLost + lost);
        const { protector } = guard;
        const room = protector.isDead ? 0 : protector.hp - Math.max(hpFloor.get(protector.id) ?? 0, protector.maxHp * GUARD_STOP_HP);
        const absorbed = Math.max(0, Math.min(lost * GUARD_SHARE, guard.budget, room));
        guard.budget -= absorbed;
        protector.hp -= absorbed;
        target.hp = Math.max(0, target.hp - (lost - absorbed));
    };
    const pickFoe = (foes: MobaUnit[], unit: MobaUnit): MobaUnit | undefined => foes
        .filter(foe => !foe.isDead && Math.abs(foe.position - unit.position) <= 5)
        // O mais inteiro primeiro: os golpes se espalham em vez de todos caírem sobre um só
        .sort((a, b) => b.hp / b.maxHp - a.hp / a.maxHp)[0];

    const lanes: MobaLane[] = ['top', 'mid', 'bot'];

    lanes.forEach(lane => {
        const laneAllies = units.filter(u => !u.isDead && u.side === 'allied' && u.lane === lane);
        const laneRivals = units.filter(u => !u.isDead && u.side === 'rival' && u.lane === lane);

        // Encontrar a torre inimiga viva mais próxima para cada lado
        const activeRivalTowers = towers.filter(t => !t.destroyed && t.side === 'rival' && (t.lane === lane || t.isNexus));
        const activeAlliedTowers = towers.filter(t => !t.destroyed && t.side === 'allied' && (t.lane === lane || t.isNexus));

        const nearestRivalTower = activeRivalTowers.sort((a, b) => a.position - b.position)[0] || null;
        const nearestAlliedTower = activeAlliedTowers.sort((a, b) => b.position - a.position)[0] || null;

        // --- Movimentação e Combate dos Aliados ---
        laneAllies.forEach(ally => {
            if (ally.isDead) return;
            if ((ally.noclipTimer || 0) > 0) return; // Em travessia no Túnel Noclip

            let speedMult = 1.0;
            if (isBattleCry) speedMult *= 1.35;
            if (isAlliedSurge) speedMult *= 1.25;
            if (ally.specialEffect === 'hunt_carrier') speedMult *= 1.45; // Hound ultra-veloz
            const chasingFlag = stance === 'flag' && ally.lane === flag.lane && ally.type !== 'minion';
            if (chasingFlag) speedMult *= FLAG_SPEED;
            if (ally.isCarrier) speedMult *= 0.85; // Leve penalidade ao carregar a bandeira

            const step = ally.speed * speedMult * dt;

            // Se for o portador da bandeira, ele deve recuar para a Base Aliada (posição 0)
            if (ally.isCarrier) {
                const nearestEnemy = pickFoe(laneRivals, ally);
                if (nearestEnemy) {
                    const atk = ally.attack * (isBattleCry ? 1.3 : 1) * (chasingFlag ? FLAG_ATTACK : 1);
                    const dmg = Math.max(1, Math.floor(atk * (100 / (100 + nearestEnemy.defense))));
                    hurt(nearestEnemy, dmg);
                    if (nearestEnemy.hp <= 0) {
                        nearestEnemy.isDead = true;
                        nearestEnemy.respawnTimer = HERO_RESPAWN_SECONDS;
                        ally.kills++;
                    }
                }

                ally.position = Math.max(0, ally.position - step);
                flag.position = ally.position;

                // Chegou à base com a bandeira!
                if (ally.position <= 5) {
                    flag.status = 'captured';
                    flag.carrierId = null;
                    flag.respawnCooldown = 15;
                    ally.isCarrier = false;
                    alliedScore += SCORE_FLAG;
                    alliedSurgeUntil = now + 20000; // 20 segundos de Ether Surge

                    // Causa 25% de dano direto a todas as torres rivais ativas
                    towers.forEach(t => {
                        if (!t.destroyed && t.side === 'rival') {
                            const dmg = Math.floor(t.maxHp * 0.25);
                            t.hp = Math.max(0, t.hp - dmg);
                            if (t.hp <= 0) {
                                t.destroyed = true;
                                alliedScore += SCORE_TOWER;
                            }
                        }
                    });

                    newLogs.push({
                        id: `flag-deliver-ally-${now}`,
                        message: `🏆 BANDEIRA ENTREGUE NA BASE! +${SCORE_FLAG} Pontos & Sobrecarga de Éter nas torres inimigas!`,
                        type: 'achievement',
                        timestamp: now
                    });
                }
                return;
            }

            // Defender é recuar de verdade: quem está longe da linha volta em vez de ficar lutando
            const goal = getGoal(ally);
            if (goal === HOLD_LINE && ally.position > HOLD_LINE + 3) {
                ally.position = Math.max(HOLD_LINE, ally.position - step);
                return;
            }

            // Unidade normal: verificar se há colisão com rivais à frente
            const nearestEnemy = pickFoe(laneRivals, ally);
            const isNearTower = goal === 100 && nearestRivalTower && Math.abs(nearestRivalTower.position - ally.position) <= 6;

            if (nearestEnemy) {
                // Combate corpo a corpo contra inimigo
                const atk = ally.attack * (isBattleCry ? 1.3 : 1) * (chasingFlag ? FLAG_ATTACK : 1);
                const dmg = Math.max(1, Math.floor(atk * (100 / (100 + nearestEnemy.defense))));
                hurt(nearestEnemy, dmg);

                if (nearestEnemy.hp <= 0) {
                    nearestEnemy.isDead = true;
                    nearestEnemy.respawnTimer = HERO_RESPAWN_SECONDS;
                    ally.kills++;

                    if (nearestEnemy.isCarrier) {
                        flag.status = 'dropped';
                        flag.carrierId = null;
                        nearestEnemy.isCarrier = false;
                        newLogs.push({
                            id: `carrier-killed-${nearestEnemy.id}-${now}`,
                            message: `💥 ${ally.name} abateu o portador da bandeira rival!`,
                            type: 'achievement',
                            timestamp: now
                        });
                    } else if (nearestEnemy.type === 'hero') {
                        newLogs.push({
                            id: `hero-kill-${nearestEnemy.id}-${now}`,
                            message: `⚔️ ${ally.name} derrotou ${nearestEnemy.name}!`,
                            type: 'success',
                            timestamp: now
                        });
                    }
                }
            } else if (isNearTower && nearestRivalTower) {
                // Atacando a torre inimiga
                const focus = ally.type === 'minion' ? 1 : stance === 'push' ? PUSH_TOWER_DAMAGE : stance === 'flag' ? FLAG_TOWER_DAMAGE : 1;
                const dmg = Math.max(1, Math.floor(ally.attack * 0.7 * focus));
                nearestRivalTower.hp = Math.max(0, nearestRivalTower.hp - dmg);
                // Vários golpes no mesmo segundo derrubam a torre uma vez só
                if (nearestRivalTower.hp <= 0 && !nearestRivalTower.destroyed) {
                    nearestRivalTower.destroyed = true;
                    alliedScore += SCORE_TOWER;
                    newLogs.push({
                        id: `tower-destroyed-${nearestRivalTower.id}-${now}`,
                        message: `🏰 ${ally.name} e tropas destruíram a ${nearestRivalTower.name}!`,
                        type: 'achievement',
                        timestamp: now
                    });
                }
            } else {
                // Rota livre: seguir para onde a postura manda
                ally.position += clamp(goal - ally.position, -step, step);
            }
        });

        // --- Movimentação e Combate dos Rivais ---
        // Quem caiu neste segundo ainda dá o último golpe: os dois lados lutam ao mesmo tempo
        laneRivals.forEach(rival => {
            let speedMult = 1.0;
            if (isRivalSurge) speedMult *= 1.25;
            if (rival.isCarrier) speedMult *= 0.85;

            const step = rival.speed * speedMult * dt;

            // Portador rival foge em direção à Base Rival (posição 100)
            if (rival.isCarrier) {
                const nearestEnemy = pickFoe(laneAllies, rival);
                if (nearestEnemy) {
                    const dmg = Math.max(1, Math.floor(rival.attack * (100 / (100 + nearestEnemy.defense * (1 - rivalStyle.pierce)))));
                    hurt(nearestEnemy, dmg);
                    if (nearestEnemy.hp <= 0) {
                        nearestEnemy.isDead = true;
                        nearestEnemy.respawnTimer = HERO_RESPAWN_SECONDS;
                        rival.kills++;
                    }
                }

                rival.position = Math.min(100, rival.position + step);
                flag.position = rival.position;

                if (rival.position >= 95) {
                    flag.status = 'captured';
                    flag.carrierId = null;
                    flag.respawnCooldown = 15;
                    rival.isCarrier = false;
                    rivalScore += SCORE_FLAG;
                    rivalSurgeUntil = now + 20000;

                    // Dano em torres aliadas
                    towers.forEach(t => {
                        if (!t.destroyed && t.side === 'allied') {
                            const dmg = Math.floor(t.maxHp * 0.25);
                            t.hp = Math.max(0, t.hp - dmg);
                            if (t.hp <= 0) {
                                t.destroyed = true;
                                rivalScore += SCORE_TOWER;
                            }
                        }
                    });

                    newLogs.push({
                        id: `flag-deliver-rival-${now}`,
                        message: `🚨 A Guilda Rival entregou a Bandeira na base! +${SCORE_FLAG} Pontos para os inimigos!`,
                        type: 'danger',
                        timestamp: now
                    });
                }
                return;
            }

            // Unidade rival normal
            const nearestEnemy = pickFoe(laneAllies, rival);
            const isNearTower = nearestAlliedTower && Math.abs(nearestAlliedTower.position - rival.position) <= 6;

            if (nearestEnemy) {
                const dmg = Math.max(1, Math.floor(rival.attack * (100 / (100 + nearestEnemy.defense * (1 - rivalStyle.pierce)))));
                hurt(nearestEnemy, dmg);

                if (nearestEnemy.hp <= 0) {
                    nearestEnemy.isDead = true;
                    nearestEnemy.respawnTimer = HERO_RESPAWN_SECONDS;
                    rival.kills++;

                    if (nearestEnemy.isCarrier) {
                        flag.status = 'dropped';
                        flag.carrierId = null;
                        nearestEnemy.isCarrier = false;
                        newLogs.push({
                            id: `ally-carrier-down-${now}`,
                            message: `💀 O portador aliado da bandeira foi abatido!`,
                            type: 'danger',
                            timestamp: now
                        });
                    }
                }
            } else if (isNearTower && nearestAlliedTower) {
                const dmg = Math.max(1, Math.floor(rival.attack * 0.7));
                nearestAlliedTower.hp = Math.max(0, nearestAlliedTower.hp - dmg);
                if (nearestAlliedTower.hp <= 0 && !nearestAlliedTower.destroyed) {
                    nearestAlliedTower.destroyed = true;
                    rivalScore += SCORE_TOWER;
                    newLogs.push({
                        id: `allied-tower-lost-${nearestAlliedTower.id}-${now}`,
                        message: `💥 A ${nearestAlliedTower.name} foi destruída pelos invasores!`,
                        type: 'danger',
                        timestamp: now
                    });
                }
            } else {
                rival.position = Math.max(0, rival.position - step);
            }
        });

        // --- Disparo Defensivo das Torres da Rota ---
        const standingTowersOnLane = towers.filter(t => !t.destroyed && (t.lane === lane || t.isNexus));
        standingTowersOnLane.forEach(tower => {
            const isAlliedTower = tower.side === 'allied';

            // Smiler cega torres inimigas da rota
            if (!isAlliedTower) {
                const smilerActive = laneAllies.some(a => !a.isDead && a.type === 'liminal_entity' && a.specialEffect === 'blind_towers');
                if (smilerActive) return; // Torre rival cegada pelo Smiler!
            }

            const targets = isAlliedTower ? laneRivals : laneAllies;

            // Alvo dentro do alcance da torre (12% de distância, ignora stealth e noclip)
            const targetInRange = targets.find(u => {
                if (u.isDead) return false;
                if ((u.stealthRemaining || 0) > 0) return false;
                if ((u.noclipTimer || 0) > 0) return false;
                return Math.abs(u.position - tower.position) <= 12;
            });
            if (targetInRange) {
                const towerDmg = Math.max(1, Math.floor(tower.attack * (isAlliedTower && stance === 'defend' ? DEFEND_TOWER_ATTACK : 1)));
                hurt(targetInRange, towerDmg);
                if (targetInRange.hp <= 0) {
                    targetInRange.isDead = true;
                    if (targetInRange.type !== 'minion') targetInRange.respawnTimer = HERO_RESPAWN_SECONDS;

                    if (targetInRange.isCarrier) {
                        flag.status = 'dropped';
                        flag.carrierId = null;
                        targetInRange.isCarrier = false;
                    }
                }
            }
        });
    });

    // Quem caiu, ou teve o protegido derrubado, não aparece mais protegendo
    units.forEach(u => {
        if (u.protectingId && (u.isDead || units.some(t => t.id === u.protectingId && t.isDead))) u.protectingId = undefined;
    });

    // Limpar minions mortos
    units = units.filter(u => !(u.isDead && u.type === 'minion'));

    // 7. Checagem de Condições de Vitória
    const alliedNexus = towers.find(t => t.id === 'allied-nexus');
    const rivalNexus = towers.find(t => t.id === 'rival-nexus');
    const defending = state.mode === 'defense';
    const wonText = `O território ${state.territoryName} ${defending ? 'continua seu' : 'foi CONQUISTADO'}!`;
    const lostText = defending ? `O território ${state.territoryName} caiu.` : 'Suas tropas recuaram.';

    if (rivalNexus?.destroyed || alliedScore >= SCORE_TO_WIN) {
        battleActive = false;
        winner = 'allied';
        newLogs.push({
            id: `victory-allied-${now}`,
            message: rivalNexus?.destroyed
                ? `👑 VITÓRIA TOTAL! A Cidadela Inimiga ruiu! ${wonText}`
                : `👑 VITÓRIA por pontos (${alliedScore} a ${rivalScore})! ${wonText}`,
            type: 'achievement',
            timestamp: now
        });
    } else if (alliedNexus?.destroyed || rivalScore >= SCORE_TO_WIN) {
        battleActive = false;
        winner = 'rival';
        newLogs.push({
            id: `victory-rival-${now}`,
            message: alliedNexus?.destroyed
                ? `💀 DERROTA! O Altar Sagrado foi destruído pela ${state.rivalGuildName}. ${lostText}`
                : `💀 DERROTA por pontos (${rivalScore} a ${alliedScore}). ${lostText}`,
            type: 'danger',
            timestamp: now
        });
    } else if (tickCount >= BATTLE_SECONDS) {
        // Empate em pontos: vence quem ficou com as torres mais inteiras
        battleActive = false;
        const standing = (side: MobaSide) => towers.filter(t => t.side === side).reduce((sum, t) => sum + t.hp / t.maxHp, 0);
        winner = (alliedScore - rivalScore || standing('allied') - standing('rival')) >= 0 ? 'allied' : 'rival';
        newLogs.push({
            id: `time-up-${now}`,
            message: winner === 'allied'
                ? `⏰ Tempo esgotado! Vitória por pontos (${alliedScore} vs ${rivalScore})! ${wonText}`
                : `⏰ Tempo esgotado! Derrota por pontos (${rivalScore} vs ${alliedScore}). ${lostText}`,
            type: winner === 'allied' ? 'achievement' : 'danger',
            timestamp: now
        });
    }

    return {
        ...state,
        alliedScore,
        rivalScore,
        units,
        towers,
        flag,
        command,
        warLogs: [...newLogs, ...state.warLogs].slice(0, 40),
        tickCount,
        battleActive,
        winner,
        lastTickTime: now,
        alliedSurgeUntil,
        rivalSurgeUntil
    };
};

// ═══════════════════════════════════════════════════════════════
// Ações Táticas e Habilidades do Comandante
// ═══════════════════════════════════════════════════════════════

export const STANCE_INFO: Record<MobaTacticalStance, { label: string; effect: string }> = {
    push: { label: 'Avançar', effect: '+50% de dano em torres. Todos seguem até a base inimiga.' },
    flag: { label: 'Bandeira', effect: 'Na rota da bandeira, a equipe corre 25% mais e bate 20% mais forte. −40% de dano em torres.' },
    defend: { label: 'Defender', effect: 'Segura junto às suas torres: −40% de dano recebido e cura constante. Não ataca torres.' }
};

/** A postura vale enquanto estiver ativa e nunca muda a rota de ninguém: isso é ordem sua. */
export const setMobaTacticalStance = (state: GuildWarMobaState, stance: MobaTacticalStance): GuildWarMobaState => {
    if (!state.battleActive || state.activeStance === stance) return state;
    const now = Date.now();
    const log: MobaWarLog = { id: `stance-${now}`, message: `Postura ${STANCE_INFO[stance].label}: ${STANCE_INFO[stance].effect}`, type: 'info', timestamp: now };
    return { ...state, activeStance: stance, warLogs: [log, ...state.warLogs].slice(0, 40) };
};

export const LANE_NAMES: Record<MobaLane, string> = { top: 'Superior', mid: 'Central', bot: 'Inferior' };

/** Manda um herói ou membro para outra rota. Vivo, ele recua até perto da base; caído, já renasce nela. */
export const assignMobaLane = (state: GuildWarMobaState, unitId: string, lane: MobaLane): { updatedState: GuildWarMobaState; success: boolean; message: string } => {
    const fail = (message: string) => ({ updatedState: state, success: false, message });
    const unit = state.units.find(u => u.id === unitId && u.side === 'allied' && (u.type === 'hero' || u.type === 'guild_bot'));
    if (!state.battleActive || !unit) return fail('Ninguém para receber essa ordem.');
    if (unit.lane === lane) return fail(`${unit.name} já está na rota ${LANE_NAMES[lane]}.`);
    if (unit.isCarrier) return fail(`${unit.name} está com a bandeira e só para na base.`);
    if ((unit.noclipTimer ?? 0) > 0) return fail(`${unit.name} está no Túnel Noclip.`);
    const now = Date.now();
    const message = `${unit.name} foi para a rota ${LANE_NAMES[lane]}.`;
    const log: MobaWarLog = { id: `lane-${unitId}-${now}`, message, type: 'info', timestamp: now };
    return {
        updatedState: {
            ...state,
            units: state.units.map(u => (u.id === unitId ? { ...u, lane, position: Math.min(u.position, LANE_SWITCH_POSITION) } : u)),
            warLogs: [log, ...state.warLogs].slice(0, 40)
        },
        success: true, message
    };
};

/**
 * Executa uma habilidade de comandante acionada pelo jogador.
 */
export const executeMobaCommanderAbility = (
    state: GuildWarMobaState,
    abilityId: MobaAbilityId,
    options?: MobaAbilityOptions
): { updatedState: GuildWarMobaState; success: boolean; message: string } => {
    if (!state.battleActive) {
        return { updatedState: state, success: false, message: 'A batalha não está ativa.' };
    }

    if (state.prepLeft) return { updatedState: state, success: false, message: 'Espere a luta começar.' };

    const cost = ABILITY_COST[abilityId];
    if (state.command < cost) {
        return { updatedState: state, success: false, message: `Comando insuficiente: precisa de ${cost}.` };
    }

    const now = Date.now();
    const newLogs: MobaWarLog[] = [];
    const units = state.units.map(u => ({ ...u }));
    const towers = state.towers.map(t => ({ ...t }));
    let alliedScore = state.alliedScore;

    if (abilityId === 'tactical_bombard') {
        const lane = options?.targetLane || 'mid';
        // Dizima minions inimigos na rota; o dano em campeões e torres vem do poder da equipe
        const firepower = state.alliedPower ?? state.territoryDifficulty;
        units.forEach(u => {
            if (!u.isDead && u.side === 'rival' && u.lane === lane) {
                const dmg = u.type === 'minion' ? u.maxHp : Math.floor(Math.min(u.maxHp * 0.4, firepower * 0.3));
                u.hp = Math.max(0, u.hp - dmg);
                if (u.hp <= 0) {
                    u.isDead = true;
                    if (u.type !== 'minion') u.respawnTimer = HERO_RESPAWN_SECONDS;
                }
            }
        });

        // Dano na torre rival da rota
        const rivalTower = towers.find(t => !t.destroyed && t.side === 'rival' && t.lane === lane);
        if (rivalTower) {
            const tDmg = Math.floor(Math.min(rivalTower.maxHp * 0.15, firepower * 0.25));
            rivalTower.hp = Math.max(0, rivalTower.hp - tDmg);
            if (rivalTower.hp <= 0) {
                rivalTower.destroyed = true;
                alliedScore += SCORE_TOWER;
            }
        }

        newLogs.push({
            id: `bombard-${now}`,
            message: `☄️ BOMBARDEIO TÁTICO atingiu em cheio a rota ${LANE_NAMES[lane]}! Inimigos dizimados!`,
            type: 'achievement',
            timestamp: now
        });
    } else if (abilityId === 'battle_cry') {
        newLogs.push({
            id: `battlecry-${now}`,
            message: `⚡ GRITO DE GUERRA ativado! +35% velocidade e +30% ataque para todos os aliados por 10s!`,
            type: 'achievement',
            timestamp: now
        });
    } else if (abilityId === 'emergency_heal') {
        units.forEach(u => {
            if (!u.isDead && u.side === 'allied') {
                const healAmt = Math.floor(u.maxHp * 0.35);
                u.hp = Math.min(u.maxHp, u.hp + healAmt);
            }
        });

        newLogs.push({
            id: `heal-${now}`,
            message: `💚 BÊNÇÃO RESTAURADORA curou 35% do HP de todos os heróis e tropas aliadas!`,
            type: 'success',
            timestamp: now
        });
    } else if (abilityId === 'summon_entity') {
        if (units.some(u => u.type === 'liminal_entity' && !u.isDead)) return { updatedState: state, success: false, message: 'Já há uma entidade lutando por você.' };
        const entityKey = options?.entityId || 'smiler';
        const targetLane = options?.targetLane || 'mid';
        const entityDefinitions: Record<string, { name: string; avatar: string; specialEffect: 'blind_towers' | 'hunt_carrier' | 'stealth_ambush' | 'party_chaos'; hpMult: number; atkMult: number; speed: number; desc: string }> = {
            smiler: { name: 'Smiler Voraz', avatar: '😈', specialEffect: 'blind_towers', hpMult: 1.6, atkMult: 1.4, speed: 3.8, desc: 'Torres inimigas da rota cegadas!' },
            hound: { name: 'Hound Caçador', avatar: '🐕', specialEffect: 'hunt_carrier', hpMult: 1.3, atkMult: 1.8, speed: 5.2, desc: 'Caçando vorazmente o portador da bandeira!' },
            skin_stealer: { name: 'Skin-Stealer Infiltrador', avatar: '👤', specialEffect: 'stealth_ambush', hpMult: 1.4, atkMult: 1.5, speed: 4.2, desc: 'Avanço invisível atrás das defesas!' },
            partygoer: { name: 'Partygoer Anômalo', avatar: '🎈', specialEffect: 'party_chaos', hpMult: 1.5, atkMult: 1.3, speed: 3.5, desc: 'Inimigos da rota causam 25% menos dano!' }
        };
        const def = entityDefinitions[entityKey] || entityDefinitions.smiler;
        const benchmarkPower = state.alliedPower ?? state.territoryDifficulty;
        const entityUnit: MobaUnit = {
            id: `liminal-${entityKey}-${now}`,
            name: def.name,
            avatar: def.avatar,
            side: 'allied',
            type: 'liminal_entity',
            lane: targetLane,
            position: 10,
            maxHp: Math.floor(benchmarkPower * ENTITY_STRENGTH * def.hpMult),
            hp: Math.floor(benchmarkPower * ENTITY_STRENGTH * def.hpMult),
            attack: Math.floor(benchmarkPower * ENTITY_STRENGTH * 0.25 * def.atkMult),
            defense: ENTITY_DEFENSE,
            speed: def.speed,
            isDead: false,
            respawnTimer: 0,
            isCarrier: false,
            kills: 0,
            specialEffect: def.specialEffect,
            stealthRemaining: def.specialEffect === 'stealth_ambush' ? 10 : 0
        };
        units.push(entityUnit);
        newLogs.push({
            id: `summon-entity-${now}`,
            message: `🧬 ARMA LIMINAR: ${def.name} foi libertado na rota ${LANE_NAMES[targetLane]}! ${def.desc}`,
            type: 'achievement',
            timestamp: now
        });
    } else if (abilityId === 'noclip_flank') {
        const targetLane = options?.targetLane || 'mid';
        // Quem já está na rota vai primeiro, para não desfalcar as outras
        const candidate = [...units].sort((a, b) => Number(b.lane === targetLane) - Number(a.lane === targetLane) || b.hp / b.maxHp - a.hp / a.maxHp).find(u => !u.isDead && u.side === 'allied' && u.type === 'hero' && !u.isCarrier && !(u.noclipTimer && u.noclipTimer > 0) && (!options?.unitId || u.id === options.unitId));
        if (candidate) {
            const isScout = Boolean(options?.isScout);
            candidate.noclipTimer = isScout ? 3 : 6;
            candidate.lane = targetLane;
            newLogs.push({
                id: `noclip-enter-${candidate.id}-${now}`,
                message: `🚪 TÚNEL NOCLIP: ${candidate.name} adentrou a fenda dimensional para flanquear a rota ${LANE_NAMES[targetLane]}!`,
                type: 'achievement',
                timestamp: now
            });
        } else {
            return { updatedState: state, success: false, message: 'Nenhum herói disponível para flanco Noclip.' };
        }
    }

    return {
        updatedState: {
            ...state,
            units,
            towers,
            alliedScore,
            command: state.command - cost,
            battleCryUntil: abilityId === 'battle_cry' ? now + BATTLE_CRY_MS : state.battleCryUntil,
            warLogs: [...newLogs, ...state.warLogs].slice(0, 40)
        },
        success: true,
        message: 'Habilidade executada com sucesso!'
    };
};

/**
 * Ativa invocação de uma entidade liminar contida no MOBA
 */
export const summonLiminalEntity = (
    state: GuildWarMobaState,
    entityId: MobaEntityId,
    lane: MobaLane = 'mid'
) => executeMobaCommanderAbility(state, 'summon_entity', { targetLane: lane, entityId });

/**
 * Ativa o Túnel Noclip para flanco surpresa de herói/batedor
 */
export const executeNoclipFlank = (
    state: GuildWarMobaState,
    lane: MobaLane = 'mid',
    isScout: boolean = false,
    unitId?: string
) => executeMobaCommanderAbility(state, 'noclip_flank', { targetLane: lane, isScout, unitId });
