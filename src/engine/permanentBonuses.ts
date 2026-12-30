import { getTerritoryBonus } from './warFront';
import { CLASS_TALENTS } from '../data/masteryData';
import { getBaseClass } from './classes';
import { getRoleBonus } from './guildChampions';
import { getArmyBonus, getTechniqueBonus, type TechniqueEffect } from './guild';
import { calculateTitlePowerSummary, getAchievementStatValue } from './titles';
import { applySoftCap } from './modifiersManager';
import type {
    Achievement, Artifact, Building, ConstellationNode, GameStats, Guild, Item, MonsterCard, Talent, Territory
} from './types';

/**
 * Fonte única do que o jogador compra ou conquista de forma permanente.
 * Combate, Poder exibido, offline e forja leem daqui: um bônus novo só existe se entrar neste módulo.
 *
 * Já contados em `calculateDamageMultiplier` e por isso fora daqui:
 * almas, talento de ataque, constelação de dano, cartas de ataque e bônus de dano da galáxia.
 */
export interface PermanentBonusInput {
    buildings?: Building[];
    prestigeNodes?: Record<string, number>;
    starlightUpgrades?: Record<string, number>;
    talents?: Talent[];
    constellations?: ConstellationNode[];
    cards?: MonsterCard[];
    achievements?: Achievement[];
    artifacts?: Artifact[];
    territories?: Territory[];
    guild?: Guild | null;
    activePotions?: Array<{ effect: string; value: number; endTime: number }>;
    now?: number;
}

export interface PermanentBonuses {
    /** Multiplicadores (1 = neutro) */
    attack: number;
    hp: number;
    defense: number;
    regen: number;
    gold: number;
    xp: number;
    souls: number;
    starlight: number;
    clickDamage: number;
    /** Somas (0 = neutro) */
    attackSpeed: number;
    critChance: number;
    critDamage: number;
    /** Chance de alma extra por abate */
    soulDropChance: number;
    /** Chance de minério extra por coleta */
    miningBonus: number;
    forgeSuccess: number;
    offlineHours: number;
    startingGold: number;
    startingTowerFloor: number;
    officeYield: number;
    marketProfit: number;
}

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : 0);
const list = <T>(v: T[] | null | undefined): T[] => (Array.isArray(v) ? v.filter(Boolean) : []);

export const BASE_OFFLINE_HOURS = 8;
export const PERMANENT_ATTACK_SOFT_CAP_START = 12;
export const PERMANENT_ATTACK_HARD_CAP = 60;
export const AWAKENING_GOLD_COST = 100_000;
export const AWAKENING_SOULS_COST = 500;
export const AWAKENING_MIN_LEVEL = 100;
export const INFINITE_MASTERY_OFFENSE_PER_POINT = 0.02;
export const INFINITE_MASTERY_HP_PER_POINT = 0.01;

/** Almas acumuladas ao longo de toda a conta (retrocompatível com saves antigos). */
export const resolveLifetimeSouls = (currentSouls: number, totalSoulsEarned?: number): number =>
    Math.max(num(currentSouls), num(totalSoulsEarned));

export function resolvePermanentBonuses(input: PermanentBonusInput): PermanentBonuses {
    const now = input.now ?? Date.now();
    const building = (id: string) => {
        const b = list(input.buildings).find(x => x.id === id);
        return b ? num(b.level) * num(b.effectValue) : 0;
    };
    const node = (id: string) => num(input.prestigeNodes?.[id]);
    const talent = (stat: Talent['stat']) =>
        list(input.talents).filter(t => t.stat === stat).reduce((s, t) => s + num(t.level) * num(t.valuePerLevel), 0);
    const star = (type: ConstellationNode['bonusType']) =>
        list(input.constellations).filter(c => c.bonusType === type).reduce((s, c) => s + num(c.level) * num(c.valuePerLevel), 0);
    const card = (stat: MonsterCard['stat']) =>
        list(input.cards).filter(c => c.stat === stat).reduce((s, c) => s + num(c.count) * num(c.value), 0);
    const reward = (type: string) =>
        list(input.achievements).filter(a => a.isUnlocked && a.rewardType === type && a.id !== CLICK_ACHIEVEMENT_ID)
            .reduce((s, a) => s + num(a.rewardValue), 0);
    const territories = list(input.territories);
    const land = (type: Territory['bonus']['type']) =>
        territories.filter(t => t.owner === 'player' && t.bonus?.type === type).reduce((s, t) => s + num(getTerritoryBonus(territories, t)), 0);
    const potion = (effect: string) =>
        list(input.activePotions).filter(p => p.effect === effect && p.endTime > now).reduce((s, p) => s + num(p.value), 0);
    const has = (artifactId: string) => list(input.artifacts).some(a => a.id === artifactId && a.unlocked);

    const guild = input.guild ?? null;
    const monument = (id: string) => num(guild?.monuments?.[id]);
    // As técnicas de ataque físico e mágico valem por classe e entram em getGuildClassMult
    const technique = (effect: TechniqueEffect) => getTechniqueBonus(guild, effect);
    const clickAchievement = list(input.achievements).find(a => a.id === CLICK_ACHIEVEMENT_ID && a.isUnlocked);
    const titlePower = calculateTitlePowerSummary(input.achievements);
    const phoenix = has('a3');

    const realmAttackBucket = 1 + node('atk_1') * 0.1 + building('barracks') + land('damage') + potion('attack') + num(input.starlightUpgrades?.stellar_convergence) * 0.05;
    const titleAttackBucket = 1 + reward('damage') + reward('bossDamage') + Math.max(0, titlePower.totalAttackMult - 1);
    const guildAttackBucket = 1 + monument('altar_war') * 0.02 + getArmyBonus(guild) + technique('attack') + getRoleBonus(guild, 'attack');
    const rawAttackMult = realmAttackBucket * titleAttackBucket * guildAttackBucket;

    const realmGoldBucket = 1 + node('gold_1') * 0.15 + node('boss_1') * 0.5 + building('town_hall') + talent('gold') + star('goldDrop') + card('gold') + land('gold');
    const titleGoldBucket = 1 + reward('gold') + Math.max(0, titlePower.totalGoldMult - 1);
    const guildGoldBucket = 1 + monument('statue_midas') * 0.05 + technique('gold');

    return {
        attack: applySoftCap(rawAttackMult, PERMANENT_ATTACK_SOFT_CAP_START, PERMANENT_ATTACK_HARD_CAP),
        hp: (1 + node('hp_1') * 0.1 + node('hp_2') * 0.3) * (1 + monument('fountain_life') * 0.02) * titlePower.totalHpMult * (1 + technique('hp')),
        defense: (1 + card('defense')) * (phoenix ? 1.2 : 1) * (1 + technique('defense')),
        regen: (1 + node('hp_2') * 0.3) * (1 + star('autoReviveSpeed')) * (phoenix ? 2 : 1) * (1 + technique('regen')),
        gold: realmGoldBucket * titleGoldBucket * guildGoldBucket,
        xp: (1 + node('xp_1') * 0.25) * (1 + monument('shrine_wisdom') * 0.03) * (1 + building('library'))
            * (1 + card('xp')) * (1 + land('xp')) * (1 + potion('xp')) * (1 + technique('xp')),
        souls: 1 + star('soulDrop'),
        starlight: 1 + building('celestial_observatory') + technique('starlight'),
        clickDamage: 1 + num(clickAchievement?.rewardValue),
        attackSpeed: node('speed_1') * 0.05 + talent('speed') + card('speed') + reward('speed') + titlePower.totalSpeedBonus + technique('attackSpeed'),
        critChance: talent('crit') + reward('crit') + titlePower.totalCritChanceBonus + technique('critChance'),
        critDamage: node('atk_2') * 0.2 + titlePower.auraCritDamageBonus + technique('critDamage'),
        soulDropChance: Math.min(1, building('altar')),
        miningBonus: Math.min(1, reward('mining') + technique('miningBonus')),
        forgeSuccess: reward('crafting') + technique('forgeSuccess'),
        offlineHours: BASE_OFFLINE_HOURS + building('warehouse') + technique('offlineHours'),
        startingGold: node('fast_gold') * 500,
        startingTowerFloor: 1 + node('fast_tower') * 3,
        officeYield: 1 + node('fast_office') * 0.1 + num(input.starlightUpgrades?.office_rhythm) * 0.15,
        marketProfit: 1 + building('market_hall')
    };
}

export const CLICK_ACHIEVEMENT_ID = 'c1';

/** Conquistas ainda fechadas cuja meta já foi cumprida. */
export function findCompletedAchievements(achievements: Achievement[], stats: GameStats): Achievement[] {
    return list(achievements).filter(a =>
        !a.isUnlocked && num(getAchievementStatValue(a, stats)) >= a.condition?.value);
}

// ── Forja ────────────────────────────────────────────────────────────────

export type ForgeMaterial = 'copper' | 'iron' | 'mithril';

export const FORGE_RECIPES: Record<ForgeMaterial, { cost: number; value: number; label: string; rarity: Item['rarity'] }> = {
    copper: { cost: 100, value: 10, label: 'Cobre', rarity: 'uncommon' },
    iron: { cost: 50, value: 25, label: 'Ferro', rarity: 'rare' },
    mithril: { cost: 10, value: 50, label: 'Mithril', rarity: 'epic' }
};

export const FORGE_BASE_SUCCESS = 0.75;

/** Custo após a melhoria estelar "Forja Estelar" (-10% por nível). */
export const getForgeCost = (material: ForgeMaterial, starlightUpgrades: Record<string, number> = {}): number =>
    Math.max(1, Math.ceil(FORGE_RECIPES[material].cost * (1 - Math.min(0.5, num(starlightUpgrades.stellar_forge) * 0.1))));

export function createForgedItem(material: ForgeMaterial, rng: () => number = Math.random): Item {
    const recipe = FORGE_RECIPES[material];
    const pieces = [
        { type: 'weapon', stat: 'attack', name: 'Lâmina' },
        { type: 'armor', stat: 'defense', name: 'Couraça' },
        { type: 'accessory', stat: 'magic', name: 'Anel' }
    ] as const;
    const piece = pieces[Math.min(pieces.length - 1, Math.floor(rng() * pieces.length))];
    return {
        id: `forged_${Date.now()}_${rng().toString(36).slice(2, 8)}`,
        name: `${piece.name} de ${recipe.label}`,
        type: piece.type, slot: piece.type, stat: piece.stat,
        value: recipe.value, rarity: recipe.rarity, sockets: 1, runes: []
    };
}

// ── Saque ────────────────────────────────────────────────────────────────

export type AutoSellRarity = 'none' | 'common' | 'rare';

/** O filtro das Configurações só age com a melhoria estelar "Reciclador". */
export const shouldAutoSell = (item: Item, filter: AutoSellRarity, starlightUpgrades: Record<string, number> = {}): boolean => {
    if (!num(starlightUpgrades.auto_sell) || filter === 'none') return false;
    return item.rarity === 'common' || (filter === 'rare' && (item.rarity === 'uncommon' || item.rarity === 'rare'));
};

export const getSellValue = (item: Item): number => Math.max(1, Math.floor(num(item.value) * 0.3));

/** Com o "Protocolo de Saque", cada vitória sorteia dois itens e guarda o de maior valor. */
export const pickLoot = (roll: () => Item, starlightUpgrades: Record<string, number> = {}): Item => {
    const first = roll();
    if (!num(starlightUpgrades.auto_equip)) return first;
    const second = roll();
    return second.value > first.value ? second : first;
};

// ── Maestria de Classe ───────────────────────────────────────────────────

export interface InfiniteMasteryBonus {
    active: boolean;
    extraPoints: number;
    offenseBonus: number;
    hpBonus: number;
}

/**
 * Após desbloquear todos os talentos da classe, cada ponto sobrando converte-se
 * automaticamente em +2% Ataque/Magia e +1% Vida Máxima.
 */
export function getInfiniteMasteryBonus(
    heroClass: string,
    mastery: Record<string, { unlockedTalents?: string[]; points?: number }> | null | undefined
): InfiniteMasteryBonus {
    const base = getBaseClass(heroClass);
    const classTalents = CLASS_TALENTS[base] ?? [];
    const entry = mastery?.[base];
    const owned = entry?.unlockedTalents ?? [];
    const points = Math.floor(num(entry?.points));

    if (classTalents.length === 0 || points <= 0) {
        return { active: false, extraPoints: 0, offenseBonus: 0, hpBonus: 0 };
    }

    const allUnlocked = classTalents.every(t => owned.includes(t.id));
    if (!allUnlocked) {
        return { active: false, extraPoints: 0, offenseBonus: 0, hpBonus: 0 };
    }

    return {
        active: true,
        extraPoints: points,
        offenseBonus: Math.round(points * INFINITE_MASTERY_OFFENSE_PER_POINT * 1000) / 1000,
        hpBonus: Math.round(points * INFINITE_MASTERY_HP_PER_POINT * 1000) / 1000
    };
}

/** Talentos comprados com pontos de Maestria valem para todos os heróis daquela classe, evoluídos ou não. */
export function getMasteryBonuses(
    heroClass: string, mastery: Record<string, { unlockedTalents?: string[]; points?: number }> | null | undefined
): { attack: number; magic: number; maxHp: number; defense: number } {
    const total = { attack: 0, magic: 0, maxHp: 0, defense: 0 };
    const base = getBaseClass(heroClass);
    const owned = mastery?.[base]?.unlockedTalents ?? [];
    for (const talent of CLASS_TALENTS[base] ?? []) {
        if (!owned.includes(talent.id)) continue;
        total.attack += num(talent.bonus.attack);
        total.magic += num(talent.bonus.magic);
        total.maxHp += num(talent.bonus.maxHp);
        total.defense += num(talent.bonus.defense);
    }
    const infinite = getInfiniteMasteryBonus(heroClass, mastery);
    if (infinite.active) {
        total.attack += infinite.offenseBonus;
        total.magic += infinite.offenseBonus;
        total.maxHp += infinite.hpBonus;
    }
    return total;
}
