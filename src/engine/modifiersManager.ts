/**
 * modifiersManager.ts
 * Sistema Centralizado de Modificadores Globais — "Sinergias Transversais"
 *
 * Este módulo agrega condições de múltiplos sub-sistemas do jogo e retorna
 * um objeto estruturado de multiplicadores que pode ser injetado no loop
 * principal de ticks, na Forja, no modal offline e na automação Starlight.
 */

import { SIEGE_SHIELD_DAMAGE_BONUS, SIEGE_SHIELD_ITEM } from './worldBoss';
import type { Hero, Building, Item, Pet, MarketTrendType, IndustryLayer6Modifiers } from './types';
import type { Synergy } from './synergies';
import { calculateCookingModifiers, type ActiveDishBuff } from './tavernCooking';
import { resolveCursedCombatProfile, type CursedRelic } from './cursedRelics';
import type { PetGenome } from './geneHacking';
import { calculateAvatarPartyBonus, type HybridAvatar } from './hybridAvatar';
import { getTrendEconomyEffects } from './marketDynamics';
import { getDoctrineEffects, type DoctrineEffects, type DoctrineId } from '../data/prestige.constants';
import { calculateBackroomsTechnology, type BackroomsTechModifiers } from './backroomsTechnology';
import { resolveWeatherMatrix, type WeatherMatrixEffects } from './weatherMatrix';
import { calculateCollectionBridges, type CollectionBridgeBonuses, type CollectionCardLike } from './collectionBridges';
import { calculateSocialBridges, type SocialBridgesResult } from './socialBridges';

// ─────────────────────────────────────────────
// Tipos Públicos
// ─────────────────────────────────────────────

/**
 * Estado necessário para o cálculo dos modificadores globais.
 * Todos os campos são opcionais para facilitar a montagem parcial do estado.
 */
export interface ModifiersState {
    /** Heróis do jogador */
    heroes: Hero[];
    /** Sinergias ativas na formação de combate */
    activeSynergies: Synergy[];
    /** Prédios construídos na Vila */
    buildings: Building[];
    /** Inventário de itens (inclui peixes raros) */
    items: Item[];
    /** Fragmentos de Fenda acumulados (para sistemas passivos) */
    riftFragments?: number;
    /** Andar máximo atingido nas Fendas Roguelike */
    highestRiftFloor?: number;
    /** Timestamp até o qual o buff "Sorte do Conquistador" está ativo (ms, Date.now()) */
    diceLuckUntil?: number;
    /** Quantidade de Poeira Cósmica acumulada pelo combate */
    cosmicDust?: number;
    /** Quantidade de peixe raro no inventário (calculado internamente se não fornecido) */
    rareFishCount?: number;
    /** Inventário do sistema industrial */
    industryInventory?: Record<string, number>;
    /** Upgrades comprados no painel Starlight */
    starlightUpgrades?: Record<string, number>;
    /** Flag para o buff de DungeonFirstTick */
    dungeonFirstTickBuff?: boolean;
    /** Nível atual do Limiar (1 a 100) */
    backroomsFloor?: number;
    /** Se o recurso Limiar está desbloqueado */
    isBackroomsUnlocked?: boolean;
    /** Divindade patrona atual (Pantheon) */
    patronDeity?: string | null;
    /** Tentativas de StarForge usadas hoje */
    starForgeDailyUses?: number;
    /** Se o jogador doou item industrial de tier alto no Pantheon */
    hasDonatedHighTierIndustry?: boolean;
    /** Evento atual da cidade */
    activeEvent?: any;
    // ── 5ª Camada de Sinergias Globais ─────────────────────────────────
    /** Quantidade de Void Matter disponível para ativar o Void Overgrowth */
    voidMatter?: number;
    /** Se o estado Void Overgrowth está ativo (Jardim/Pesca em modo vazio) */
    voidOvergrowthActive?: boolean;
    /** Lista de runas no inventário (para calcular runas lendárias) */
    runes?: Array<{ rarity: string }>;
    /** Nível de Favor Divino atual (0–100) */
    deityFavor?: number;
    /** Se o World Boss atual está vivo (não morto) */
    isWorldBossAlive?: boolean;
    // ── 6ª Camada de Sinergias Globais ─────────────────────────────────
    /** Se a fusão de cartas mecanizadas foi realizada pelo jogador */
    mechanizedCardsFused?: boolean;
    /** Se o modal do World Boss está atualmente aberto/ativo */
    isWorldBossModalActive?: boolean;
    // ── Ciclos Fechados ────────────────────────────────────────────────
    /** Pratos ativos da cozinha da Taverna */
    dishBuffs?: ActiveDishBuff[];
    /** Relíquias amaldiçoadas equipadas */
    cursedRelics?: CursedRelic[];
    /** Pets do jogador (só os designados ao combate contam) */
    pets?: Pet[];
    /** Genomas modificados, por id do pet */
    petGenomes?: Record<string, PetGenome>;
    /** Tendência atual do mercado */
    marketTrendType?: MarketTrendType;
    /** Doutrina escolhida na última Ascensão */
    doctrine?: DoctrineId | null;
    /** Avatar Híbrido cujo herói está na formação de combate (null = sem bônus) */
    activeAvatar?: HybridAvatar | null;
    // ── Soft Bridges (Onda 2) ──────────────────────────────────────────
    /** Clima ativo para resolução da Weather Matrix */
    weather?: string | null;
    /** Abates por monstro (Bestiário) */
    monsterKills?: Record<string, number> | null;
    /** Cartas coletadas (Card Battle) */
    cards?: ReadonlyArray<CollectionCardLike | null | undefined> | null;
    /** Itens ou contagem do Museu */
    museumItems?: number | ReadonlyArray<unknown> | null;
    /** Quantidade de relíquias para bônus do Museu */
    relicsCount?: number | null;
    /** Glória acumulada na Arena */
    arenaGlory?: number | null;
    /** Rank atual na Arena */
    arenaRank?: number | null;
    /** Heróis descansando no Campfire */
    restingHeroesCount?: number | null;
    /** Bônus de defesa vindo do Contrabando/Liminal */
    liminalDefenseBonus?: number | null;
    /** Territórios controlados pelo jogador */
    ownedTerritoriesCount?: number | null;
    /** Moral da equipe (0-100) */
    teamMorale?: number | null;
}

/**
 * Bônus do Avatar Híbrido para o grupo, já com o teto aplicado (0 = neutro).
 * Ainda NÃO estão embutidos em nenhum outro campo: quem calcula o combate aplica cada um uma única vez.
 */
export interface AvatarModifiers {
    /** Nome do avatar ativo; null quando não há bônus */
    name: string | null;
    title: string | null;
    tier: number;
    /** Fração somada ao dano: dano × (1 + attackBonus) */
    attackBonus: number;
    /** Fração somada à defesa: defesa × (1 + defenseBonus) */
    defenseBonus: number;
    /** Somado à chance de crítico (0.1 = +10 pontos percentuais) */
    critChanceBonus: number;
}

/** Modificadores de combate vindos de Culinária, Relíquias Amaldiçoadas e Pets. */
export interface FusionCombatModifiers {
    freezeImmune: boolean;
    attackSpeedBonus: number;
    critDamageBonus: number;
    /** Fração do HP máximo curada por turno (não é cura por magia) */
    cookingRegen: number;
    petRegen: number;
    petLifesteal: number;
    /** Aura de Euforia: bônus aditivo de dano do grupo */
    petAuraDamage: number;
    /** Bônus aditivo de ouro dos chefes */
    bossGoldBonus: number;
    /** Multiplicador das reações elementais */
    reactionMult: number;
    cursedRelics: CursedRelic[];
}

/**
 * Objeto de retorno do cálculo de modificadores globais.
 * Todos os valores são MULTIPLICADORES (1.0 = sem bônus).
 */
export interface GlobalModifiers {
    combat: {
        /** Multiplicador de Dano Crítico para heróis de água (Sinergia 1) */
        waterHeroCritDamageBonus: number;
        /** Flag se o buff de primeiro tick da dungeon está ativo (Sinergia 2) */
        dungeonFirstTickBonus: boolean;
        /** Flag se o modificador 'divine_retribution' está ativo */
        divineRetribution: boolean;
        /** Culinária + Relíquias Amaldiçoadas + Pets */
        fusion: FusionCombatModifiers;
        /** Avatar Híbrido (Herói + Quimera + Relíquia) */
        avatar: AvatarModifiers;
    };
    crafting: {
        /** Bônus aditivo de taxa de sucesso na Forja / fusão de Runas (Sinergia 2) */
        forgeSuccessRateBonus: number;
        /** Multiplicador de velocidade de bots Starlight via Poeira Cósmica (Sinergia 4) */
        starlightBotSpeedMult: number;
        /** Capacidade offline de bots Starlight (Sinergia 3) */
        starlightOfflineCapacityBonus: number;
    };
    offline: {
        /** Fragmentos de Fenda gerados por hora de offline (Sinergia 3) */
        riftFragmentsPerHour: number;
    };
    collection: {
        /** Peixes normais por hora pescados passivamente (Sinergia 1) */
        passiveFishPerHour: number;
        /** Multiplicador de velocidade de crescimento do Jardim (Sinergia 1) */
        gardenSpeedMult: number;
        /** Chance aditiva para pescar peixe lendário */
        fishingLendaryChance: number;
    };
    market: {
        /** Bônus de preço de venda de minérios brutos (Sinergia 4) */
        metalOrePriceBonus: number;
        /** Multiplicador de custo de consumíveis e minérios por escassez de guerra (Sinergia 5) */
        warEconomyPriceMultiplier: number;
        /** Multiplicador do custo de prédios da Vila (Crash = 0.6) */
        buildingCostMultiplier: number;
        /** Multiplicador de venda de minérios e excedentes (Boom = 2) */
        surplusSellMultiplier: number;
    };
    /** Sinergias Globais de Indústria (cross-system) */
    industry: {
        /** Slots extras de prédio para preservar no Rebirth (0 ou 2) */
        portalPreserveBuildingSlots: number;
        /** Slots extras de herói para preservar no Rebirth (0 ou 1) */
        portalPreserveHeroSlots: number;
        /** Favor Divino gerado por tick ocioso */
        divineFavorPerTick: number;
        /** Turnos extras de cura do Divine Smite */
        divineSmiteHealExtension: number;
        /** Tentativas extras diárias de StarForge */
        starForgeExtraAttempts: number;
        /** Chance aditiva de mod perfeito na StarForge (+0.10) */
        starForgePerfectModChance: number;
        /** Shots de adrenalina disponíveis para Arena */
        adrenalineShotsAvailable: number;
    };
    /** Sinergias da 5ª Camada */
    layer5: {
        /** Multiplicador de tempo de maturação do Jardim quando Void Overgrowth ativo (2.0 = dobro) */
        gardenMaturationMult: number;
        /** Flag: colheita com Void Overgrowth garante fragmentos de Runa de tier alto */
        voidHarvestRuneFragments: boolean;
        /** Flag: colheita com Void Overgrowth garante minérios raros para a Forja */
        voidHarvestRareMinerals: boolean;
        /** Multiplicador de velocidade de recarga de bateria dos bots por runas lendárias (+2% por runa) */
        starlightBotRechargeBoost: number;
        /** Flag: Constelação Sagrada oculta foi desbloqueada (dano duplo em combos elementais) */
        sacredConstellationUnlocked: boolean;
        /** Multiplicador de dano em combos elementais quando constelação sagrada ativa (2.0 = dobro) */
        elementalComboDamageMult: number;
    };
    /** Efeitos da Doutrina de Ascensão */
    doctrine: DoctrineEffects;
    /** Sinergias da 6ª Camada */
    layer6: IndustryLayer6Modifiers;
    /** Metadados de diagnóstico (quais sinergias estão ativas) */
    activeSynergyIds: string[];
    /** Escalares contínuos do Limiar */
    backroomsScalars: {
        globalElementalDamage: number;
        industrialSpeed: number;
        offlineGoldBonus: number;
    };
    /** Soft Bridges (Onda 2) — opcionais para retrocompatibilidade */
    weatherMatrix?: WeatherMatrixEffects;
    collectionBonus?: CollectionBridgeBonuses;
    socialBridges?: SocialBridgesResult;
}

// ─────────────────────────────────────────────
// Constantes de Balanceamento
// ─────────────────────────────────────────────

/** Nível mínimo da Doca de Pesca para ativar a Sinergia 1 */
const FISHING_DOCK_MIN_LEVEL = 1; // Nível >= 1 (desbloqueado)
/** Crit Damage por peixe raro no inventário (ex: 0.01 = +1%) */
const RARE_FISH_CRIT_DMG_PER_FISH = 0.01;
/** Bônus máximo de Crit Damage via peixes raros */
const MAX_RARE_FISH_CRIT_DMG_BONUS = 0.5; // +50% máximo

/** Duração do buff de Sorte do Conquistador em ms */
export const DICE_LUCK_BUFF_DURATION_MS = 5 * 60 * 1000; // 5 minutos
/** Bônus aditivo de taxa de sucesso de forja quando o buff está ativo */
const DICE_LUCK_FORGE_SUCCESS_BONUS = 0.10; // +10%

/** Fragmentos de Fenda por hora por andar máximo atingido */
const RIFT_FRAGMENTS_PER_FLOOR_PER_HOUR = 0.5;
/** Limite máximo de fragmentos por hora (anti-exploração) */
const MAX_RIFT_FRAGMENTS_PER_HOUR = 100;

/** Poeira Cósmica gerada por tick de reação bem-sucedido */
export const COSMIC_DUST_PER_REACTION_TICK = 1;
/** Consumo de Poeira Cósmica por tick para acelerar bots Starlight */
const COSMIC_DUST_PER_BOT_SPEED_TICK = 10;
/** Multiplicador de velocidade de bot por "lote" de Poeira Cósmica consumida */
const BOT_SPEED_PER_DUST_BATCH = 0.05; // +5% por lote

// ── 5ª Camada — Constantes ──────────────────────────────────────────
/** Custo em Void Matter para ativar o Void Overgrowth */
export const VOID_OVERGROWTH_COST = 50;
/** Multiplicador de tempo de maturação do Jardim com Void Overgrowth ativo */
const VOID_GARDEN_MATURATION_MULT = 2.0;
/** Boost de velocidade de recarga de bateria dos bots por runa lendária (aditivo) */
const LEGENDARY_RUNE_BOT_RECHARGE_BOOST = 0.02; // +2% por runa lendária
/** Máximo de boost via runas lendárias nos bots (anti-exploração) */
const MAX_LEGENDARY_RUNE_BOT_BOOST = 0.50; // +50% máximo
/** Favor Divino mínimo para desbloquear a Constelação Sagrada */
const SACRED_CONSTELLATION_DEITY_FAVOR = 100;
/** Multiplicador de dano em combos elementais com Constelação Sagrada ativa */
const SACRED_CONSTELLATION_ELEMENTAL_MULT = 2.0;
/** Multiplicador de preço (escassez) quando World Boss está vivo */
const WAR_ECONOMY_PRICE_MULT = 3.0; // preços triplicam (200% mais caro)

// ─────────────────────────────────────────────
// Salvaguardas Numéricas (Caps & Soft-Caps)
// ─────────────────────────────────────────────

/**
 * Limites de segurança (caps/soft-caps) para evitar explosão de multiplicadores,
 * NaN ou Infinity ao empilhar Cozinha + Relíquias Amaldiçoadas + Avatar Híbrido + Sinergias.
 */
export const MODIFIER_CAPS = {
    /** Bônus máximo de velocidade de ataque vindo da fusão (cozinha × doutrina) */
    attackSpeedBonus: 3.0,
    /** Bônus máximo de dano crítico vindo da fusão */
    critDamageBonus: 5.0,
    /** Regeneração máxima por turno vinda da cozinha (% do HP máximo) */
    cookingRegen: 0.25,
    /** Bônus máximo de ouro de chefes vindo da cozinha */
    bossGoldBonus: 2.0,
    /** Regeneração máxima por turno vinda de pets (% do HP máximo) */
    petRegen: 0.20,
    /** Roubo de vida máximo vindo de pets */
    petLifesteal: 0.50,
    /** Bônus aditivo máximo de dano da aura de pets */
    petAuraDamage: 1.0,
    /** Multiplicador máximo de reações elementais */
    reactionMult: 4.0,
    /** Multiplicador máximo de velocidade dos bots Starlight via Poeira Cósmica */
    starlightBotSpeedMult: 5.0,
    /** Multiplicador máximo de velocidade do Jardim */
    gardenSpeedMult: 10.0,
    /** Bônus aditivo máximo de taxa de sucesso na Forja */
    forgeSuccessRateBonus: 0.50,
    /** Início do soft-cap para multiplicador de ataque de relíquias amaldiçoadas */
    cursedAttackSoftCapStart: 4.0,
    /** Teto rígido para multiplicador de ataque de relíquias amaldiçoadas */
    cursedAttackHardCap: 10.0,
    /** Teto rígido para fator individual no PowerBreakdown */
    powerFactorMultCap: 1000,
} as const;

/**
 * Garante um número finito dentro do intervalo [min, max].
 * Valores NaN, ±Infinity ou não-numéricos retornam `fallback`.
 */
export function clampFinite(value: number, min: number, max: number, fallback: number = min): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
    return Math.min(max, Math.max(min, value));
}

/**
 * Aplica soft-cap suave (C¹ contínuo em `softStart`) com saturação hiperbólica até `hardCap`.
 * - Para `value <= softStart`: retorna o valor exato (não altera o comportamento normal).
 * - Para `value > softStart`: comprime suavemente o excesso sem nunca ultrapassar `hardCap`.
 */
export function applySoftCap(value: number, softStart: number, hardCap: number): number {
    if (typeof value !== 'number' || Number.isNaN(value)) return 1;
    if (value === Infinity) return hardCap;
    if (value === -Infinity || value <= 0) return 0;
    if (value <= softStart) return value;
    if (hardCap <= softStart) return hardCap;
    const range = hardCap - softStart;
    const excess = value - softStart;
    return softStart + range * (excess / (excess + range));
}

/**
 * Teto do bônus do Avatar Híbrido. O tier do motor cresce sem limite (nível do herói / 50 + geração
 * da quimera); o ataque para no tier 7, a defesa e o crítico no tier 6.
 */
export const AVATAR_BONUS_CAP = { attack: 0.50, defense: 0.40, critChance: 0.20 } as const;

const NEUTRAL_AVATAR: AvatarModifiers = {
    name: null, title: null, tier: 0, attackBonus: 0, defenseBonus: 0, critChanceBonus: 0
};

/** Bônus de grupo do avatar com o teto aplicado; neutro sem avatar. */
export function resolveAvatarModifiers(avatar?: HybridAvatar | null): AvatarModifiers {
    if (!avatar || !avatar.isAscended) return NEUTRAL_AVATAR;
    const bonus = calculateAvatarPartyBonus(avatar);
    return {
        name: avatar.name,
        title: avatar.title,
        tier: clampFinite(avatar.tier, 0, Number.MAX_SAFE_INTEGER, 0),
        attackBonus: clampFinite(bonus.attackBonus, 0, AVATAR_BONUS_CAP.attack, 0),
        defenseBonus: clampFinite(bonus.defenseBonus, 0, AVATAR_BONUS_CAP.defense, 0),
        critChanceBonus: clampFinite(bonus.critChanceBonus, 0, AVATAR_BONUS_CAP.critChance, 0)
    };
}

// ─────────────────────────────────────────────
// Helpers Internos
// ─────────────────────────────────────────────

/** Conta peixes raros no inventário (raridade 'rare' ou superior, tipo 'material') */
function countRareFishInInventory(items: Item[]): number {
    return items.filter(item =>
        item.type === 'material' &&
        (item.rarity === 'rare' || item.rarity === 'epic' || item.rarity === 'legendary' || item.rarity === 'mythic' || item.rarity === 'divine') &&
        (item.name?.toLowerCase().includes('fish') || item.id?.toLowerCase().includes('fish') || item.name?.toLowerCase().includes('peix'))
    ).length;
}

/** Verifica se a Doca de Pesca está desbloqueada (nível >= mínimo) */
function isFishingDockUnlocked(buildings: Building[]): boolean {
    const dock = buildings.find(b => b.id === 'fishing_dock');
    return !!dock && dock.level >= FISHING_DOCK_MIN_LEVEL;
}

/** Verifica se a Hydro Resonance está ativa nas sinergias de combate */
function isHydroResonanceActive(synergies: Synergy[]): boolean {
    return synergies.some(s => s.id === 'resonance_hydro' && s.isActive);
}

/** Verifica se o buff de Sorte do Conquistador ainda está válido */
function isDiceLuckBuffActive(diceLuckUntil?: number): boolean {
    if (!diceLuckUntil) return false;
    return Date.now() < diceLuckUntil;
}

/** Calcula o multiplicador de velocidade de bots com base na Poeira Cósmica disponível */
function calcBotSpeedFromDust(cosmicDust: number): number {
    if (!Number.isFinite(cosmicDust) || cosmicDust <= 0) {
        return cosmicDust === Infinity ? MODIFIER_CAPS.starlightBotSpeedMult : 1.0;
    }
    // Consumimos em "lotes" de COSMIC_DUST_PER_BOT_SPEED_TICK
    const batches = Math.floor(cosmicDust / COSMIC_DUST_PER_BOT_SPEED_TICK);
    const raw = 1.0 + batches * BOT_SPEED_PER_DUST_BATCH;
    return clampFinite(raw, 1.0, MODIFIER_CAPS.starlightBotSpeedMult, 1.0);
}

/** +20% de regeneração do prato equivale a 2% do HP máximo por turno */
const COOKING_REGEN_TO_HP = 0.1;
const PET_REGEN_HP = 0.02;
const EUPHORIA_AURA_DAMAGE = 0.10;

function calcPetFusion(pets: Pet[], genomes: Record<string, PetGenome>) {
    let petRegen = 0;
    let petLifesteal = 0;
    let petAuraDamage = 0;
    for (const pet of pets) {
        if (!pet || pet.isDead || (pet.assignment && pet.assignment !== 'combat')) continue;
        const bonusText = typeof pet.bonus === 'string' ? pet.bonus : '';
        if (/regen/i.test(bonusText)) petRegen += PET_REGEN_HP;
        const lifesteal = bonusText.match(/(\d+)% Life Steal/i);
        if (lifesteal) petLifesteal += parseInt(lifesteal[1], 10) / 100;

        const genome = genomes[pet.id];
        if (!genome || genome.isBreached || !Array.isArray(genome.splicedGenes)) continue;
        if (genome.splicedGenes.some(g => g?.id === 'panacea_dna')) petRegen += PET_REGEN_HP;
        if (genome.splicedGenes.some(g => g?.id === 'tickle_gel')) petAuraDamage += EUPHORIA_AURA_DAMAGE;
    }
    return {
        petRegen: clampFinite(petRegen, 0, MODIFIER_CAPS.petRegen, 0),
        petLifesteal: clampFinite(petLifesteal, 0, MODIFIER_CAPS.petLifesteal, 0),
        petAuraDamage: clampFinite(petAuraDamage, 0, MODIFIER_CAPS.petAuraDamage, 0),
    };
}

// ─────────────────────────────────────────────
// Função Principal
// ─────────────────────────────────────────────

/**
 * Calcula todos os modificadores globais transversais a partir do estado fornecido.
 */
export function calculateGlobalModifiers(state: ModifiersState): GlobalModifiers {
    const {
        activeSynergies: rawSynergies,
        buildings: rawBuildings,
        items: rawItems,
        highestRiftFloor: rawHighestRiftFloor = 0,
        diceLuckUntil,
        cosmicDust: rawCosmicDust = 0,
        rareFishCount: providedRareFishCount,
        industryInventory: rawIndustryInventory = {},
        starlightUpgrades: rawStarlightUpgrades = {},
        dungeonFirstTickBuff = false,
        backroomsFloor: rawBackroomsFloor = 1,
        isBackroomsUnlocked = false,
        patronDeity = null,
        starForgeDailyUses = 0,
        hasDonatedHighTierIndustry = false,
        activeEvent = null,
        // ── 5ª Camada ────────────────────────────────────────────────────
        voidMatter: rawVoidMatter = 0,
        voidOvergrowthActive = false,
        runes: rawRunes = [],
        deityFavor: rawDeityFavor = 0,
        isWorldBossAlive = false,
        // ── 6ª Camada ────────────────────────────────────────────────────
        mechanizedCardsFused = false,
        isWorldBossModalActive = false,
        // ── Ciclos Fechados ──────────────────────────────────────────────
        dishBuffs: rawDishBuffs = [],
        cursedRelics: rawCursedRelics = [],
        pets: rawPets = [],
        petGenomes: rawPetGenomes = {},
        marketTrendType = 'neutral',
        doctrine = null,
        activeAvatar = null,
        // ── Soft Bridges (Onda 2) ────────────────────────────────────────
        weather = null,
        monsterKills = null,
        cards = null,
        museumItems = null,
        relicsCount = null,
        arenaGlory = null,
        arenaRank = null,
        restingHeroesCount = null,
        liminalDefenseBonus = null,
        ownedTerritoriesCount = null,
        teamMorale = null,
    } = state ?? ({} as ModifiersState);

    const activeSynergies = Array.isArray(rawSynergies) ? rawSynergies : [];
    const buildings = Array.isArray(rawBuildings) ? rawBuildings : [];
    const items = Array.isArray(rawItems) ? rawItems : [];
    const industryInventory = rawIndustryInventory && typeof rawIndustryInventory === 'object' ? rawIndustryInventory : {};
    const starlightUpgrades = rawStarlightUpgrades && typeof rawStarlightUpgrades === 'object' ? rawStarlightUpgrades : {};
    const runes = Array.isArray(rawRunes) ? rawRunes : [];
    const dishBuffs = Array.isArray(rawDishBuffs) ? rawDishBuffs : [];
    const cursedRelics = Array.isArray(rawCursedRelics) ? rawCursedRelics : [];
    const pets = Array.isArray(rawPets) ? rawPets : [];
    const petGenomes = rawPetGenomes && typeof rawPetGenomes === 'object' ? rawPetGenomes : {};

    const highestRiftFloor = clampFinite(rawHighestRiftFloor, 0, Number.MAX_SAFE_INTEGER, 0);
    const cosmicDust = rawCosmicDust === Infinity ? Infinity : clampFinite(rawCosmicDust, 0, Number.MAX_SAFE_INTEGER, 0);
    const backroomsFloor = clampFinite(rawBackroomsFloor, 1, 1000, 1);
    const voidMatter = clampFinite(rawVoidMatter, 0, Number.MAX_SAFE_INTEGER, 0);
    const deityFavor = clampFinite(rawDeityFavor, 0, Number.MAX_SAFE_INTEGER, 0);
    void starForgeDailyUses;

    const activeIds: string[] = [];

    // Divine Retribution logic
    let divineRetribution = false;
    if (hasDonatedHighTierIndustry) {
        divineRetribution = true;
        activeIds.push('divine_retribution');
    }

    // Calcular scalars e milestones do Limiar
    const tech = calculateBackroomsTechnology(backroomsFloor, isBackroomsUnlocked);

    // ── Sinergia 1: Resonância Arquitetônica (Vila ⇄ Combate) ──────────────
    // Condição: Doca de Pesca desbloqueada + Hydro Resonance ativa no combate
    // Efeito: +X% Crit Damage para heróis de água baseado em peixes raros no inv.
    let waterHeroCritDamageBonus = 0;
    const dockUnlocked = isFishingDockUnlocked(buildings);
    const hydroActive = isHydroResonanceActive(activeSynergies);

    if (dockUnlocked && hydroActive) {
        const rareFishCount = providedRareFishCount ?? countRareFishInInventory(items);
        waterHeroCritDamageBonus = Math.min(
            rareFishCount * RARE_FISH_CRIT_DMG_PER_FISH,
            MAX_RARE_FISH_CRIT_DMG_BONUS
        );
        if (waterHeroCritDamageBonus > 0) {
            activeIds.push('resonancia_arquitetonica');
        }
    }

    // ── Sinergia 2: Sorte do Conquistador (Dados ⇄ Forja/Runas) ───────────
    // Condição: Buff temporário de vitória no jogo de dados ainda válido
    // Efeito: +10% de taxa de sucesso base na Forja e fusão de Runas
    let forgeSuccessRateBonus = 0;
    if (isDiceLuckBuffActive(diceLuckUntil)) {
        forgeSuccessRateBonus = DICE_LUCK_FORGE_SUCCESS_BONUS;
        activeIds.push('sorte_do_conquistador');
    }
    // Compactador de Sucata de Aço dá +10% chance de sucesso na Forja
    if (industryInventory['scrap_press'] >= 1) {
        forgeSuccessRateBonus += 0.10;
        activeIds.push('compactador_sucata_forja');
    }

    // ── Sinergia 3: Eficiência de Retorno Idle (Rifts ⇄ OfflineModal) ─────
    // Condição: Jogador atingiu andar > 0 nas fendas
    // Efeito: Fragmentos de Fenda gerados passivamente por hora de offline
    let riftFragmentsPerHour = 0;
    if (highestRiftFloor > 0) {
        riftFragmentsPerHour = Math.min(
            highestRiftFloor * RIFT_FRAGMENTS_PER_FLOOR_PER_HOUR,
            MAX_RIFT_FRAGMENTS_PER_HOUR
        );
        activeIds.push('eficiencia_retorno_idle');
    }

    // ── Sinergia 4: Combustível Residual (Combate ⇄ Automação Starlight) ──
    // Condição: Poeira Cósmica acumulada por reações de combate
    // Efeito: Aceleração dos bots de automação Starlight
    let starlightBotSpeedMult = 1.0;
    if (cosmicDust > 0) {
        starlightBotSpeedMult = calcBotSpeedFromDust(cosmicDust);
        activeIds.push('combustivel_residual');
    }

    // ── Sinergia Industrial 1: Maquinário de Coleta Hidropônica ────────────
    const automatedDredges = industryInventory['automated_dredge'] || 0;
    const passiveFishPerHour = automatedDredges * 5;
    if (passiveFishPerHour > 0) {
        activeIds.push('maquinario_coleta_hidroponica_dredge');
    }

    const hydroponicIrrigation = industryInventory['hydroponic_irrigation'] || 0;
    // Condensador Alquímico (almond_condenser) dá +20% velocidade no Jardim (multiplicador acumulativo)
    let gardenSpeedBonus = 1.0;
    if (hydroponicIrrigation > 0) {
        gardenSpeedBonus += 0.25;
        activeIds.push('maquinario_coleta_hidroponica_irrigation');
    }
    if (industryInventory['almond_condenser'] >= 1) {
        gardenSpeedBonus *= 1.20;
        activeIds.push('condensador_alquimico_jardim');
    }
    if (activeEvent?.type === 'festival') {
        gardenSpeedBonus *= 1.43;
        activeIds.push('festival_jardim_acelerado');
    }
    const gardenSpeedMult = gardenSpeedBonus;

    // ── Sinergia Industrial 2: Carga Bélica Sobrecarregada ────────────────
    const dungeonFirstTickBonus = dungeonFirstTickBuff;
    if (dungeonFirstTickBonus) {
        activeIds.push('carga_belica_sobrecarregada');
    }

    // ── Sinergia Industrial 3: Peças de Hardware Avançado ───────────────
    const hasOfflineUpgrade = (starlightUpgrades['bot_offline_capacity'] || 0) > 0;
    let offlineCapacityBonus = 1.0;
    if (hasOfflineUpgrade) {
        offlineCapacityBonus += 0.25;
        activeIds.push('pecas_hardware_avancado');
    }
    // Painel Receptor Estelar (stellar_receptor) dá +25% de capacidade offline dos bots
    if (industryInventory['stellar_receptor'] >= 1) {
        offlineCapacityBonus += 0.25;
        activeIds.push('receptor_estelar_offline_capacity');
    }
    const starlightOfflineCapacityBonus = offlineCapacityBonus;

    // ── Sinergia Industrial 4: Monopólio Industrial ───────────────────────
    const magneticCoils = industryInventory['magnetic_coil'] || 0;
    const metalOrePriceBonus = magneticCoils >= 1000 ? 1.5 : 1.0;
    if (magneticCoils >= 1000) {
        activeIds.push('monopolio_industrial');
    }

    // Adicionar IDs de conquistas de marcos de tecnologia do Limiar
    if (isBackroomsUnlocked) {
        if (backroomsFloor >= 2) activeIds.push('sifao_criogenico_ativo');
        if (backroomsFloor >= 10) activeIds.push('isca_criogenica_almond');
        if (backroomsFloor >= 18) activeIds.push('estandarte_combate_meg');
        if (backroomsFloor >= 30) activeIds.push('injetor_ocultamento_quantico');
        if (backroomsFloor >= 38) activeIds.push('sobrecarga_pulso_cinetico');
        if (backroomsFloor >= 45) activeIds.push('gerador_escudo_gvg');
        if (backroomsFloor >= 55) activeIds.push('acelerador_temporal_realidade');
        if (backroomsFloor >= 65) activeIds.push('sorte_estabilizada_dados');
        if (backroomsFloor >= 72) activeIds.push('drones_cerco_gvg');
        if (backroomsFloor >= 85) activeIds.push('supercompressor_materia_escura');
        if (backroomsFloor >= 92) activeIds.push('solo_hipercorrompido_vazio');
        if (backroomsFloor >= 100) activeIds.push('protocolo_comando_titans');
    }

    // ── Sinergias Globais de Indústria (Cross-System) ────────────────────

    // Sinergia Ind. 1: Estabilizadores de Rebirth (Indústria ⇄ PortalReset)
    const portalStabilizerCount = industryInventory['portal_stabilizer'] || 0;
    let portalPreserveBuildingSlots = 0;
    let portalPreserveHeroSlots = 0;
    if (portalStabilizerCount >= 1) {
        portalPreserveBuildingSlots = 2;
        portalPreserveHeroSlots = 1;
        activeIds.push('estabilizador_rebirth');
    }

    // Sinergia Ind. 2: Automação Sacra (Indústria ⇄ Pantheon/Combate)
    const automatedTempleCount = industryInventory['automated_temple'] || 0;
    let divineFavorPerTick = 0;
    let divineSmiteHealExtension = 0;
    if (automatedTempleCount >= 1 && patronDeity != null) {
        divineFavorPerTick = 5 * automatedTempleCount;
        divineSmiteHealExtension = 3;
        activeIds.push('automacao_sacra');
    }

    // Sinergia Ind. 3: Catalisadores de Plasma (Indústria ⇄ StarForge)
    const plasmaCatalystCount = industryInventory['plasma_catalyst'] || 0;
    let starForgeExtraAttempts = 0;
    let starForgePerfectModChance = 0;
    if (plasmaCatalystCount >= 1) {
        starForgeExtraAttempts = 3;
        starForgePerfectModChance = 0.10;
        activeIds.push('catalisador_plasma');
    }

    // Sinergia Ind. 4: Logística de Patrocínio (Indústria ⇄ Arena)
    const adrenalineShotsAvailable = industryInventory['adrenaline_shot'] || 0;
    if (adrenalineShotsAvailable > 0) {
        activeIds.push('logistica_patrocinio_gladiadores');
    }

    // ════════════════════════════════════════════════════════════════════
    // 5ª CAMADA: Sinergias de End-Game
    // ════════════════════════════════════════════════════════════════════

    // ── Sinergia L5-1: Solo Corrompido pelo Vazio (Void ⇄ Jardim/Pesca) ─
    // Condição: Void Overgrowth está ativo (jogador gastou VOID_OVERGROWTH_COST de voidMatter)
    // Efeito 1: Tempo de maturação do Jardim dobra
    // Efeito 2: Colheita garante fragmentos de Runa de tier alto
    // Efeito 3: Colheita garante minérios raros para a Forja
    let gardenMaturationMult = 1.0;
    let voidHarvestRuneFragments = false;
    let voidHarvestRareMinerals = false;
    if (voidOvergrowthActive) {
        gardenMaturationMult = VOID_GARDEN_MATURATION_MULT;
        voidHarvestRuneFragments = true;
        voidHarvestRareMinerals = true;
        activeIds.push('void_overgrowth_jardim');
    } else if (voidMatter >= VOID_OVERGROWTH_COST) {
        // Indica que o jogador PODE ativar (sem ainda ter ativado)
        activeIds.push('void_overgrowth_disponivel');
    }

    // ── Sinergia L5-2: Frequência Rúnica Estelar (Runas ⇄ Automação Starlight) ─
    // Condição: Runas Lendárias no inventário
    // Efeito: +2% de velocidade de recarga de bateria dos bots por runa lendária
    const legendaryRuneCount = runes.filter(r => r.rarity === 'legendary').length;
    const starlightBotRechargeBoost = Math.min(
        legendaryRuneCount * LEGENDARY_RUNE_BOT_RECHARGE_BOOST,
        MAX_LEGENDARY_RUNE_BOT_BOOST
    );
    if (starlightBotRechargeBoost > 0) {
        activeIds.push('frequencia_runica_estelar');
    }

    // ── Sinergia L5-3: Constelações Sagradas (Pantheon ⇄ StarChart) ─────
    // Condição: Favor Divino atingiu 100% (valor >= 100) com um deus patrono ativo
    // Efeito: Desbloqueia constelação oculta — dano duplo em combos elementais
    const sacredConstellationUnlocked = (
        patronDeity != null &&
        deityFavor >= SACRED_CONSTELLATION_DEITY_FAVOR
    );
    const elementalComboDamageMult = sacredConstellationUnlocked
        ? SACRED_CONSTELLATION_ELEMENTAL_MULT
        : 1.0;
    if (sacredConstellationUnlocked) {
        activeIds.push('constelacoes_sagradas');
    }

    // ── Sinergia L5-4: Economia de Guerra (World Boss ⇄ Mercado) ─────────
    // Condição: World Boss está vivo (não derrotado)
    // Efeito: Preços de consumíveis e minérios sobem 200% (multiplicador 3x)
    const warEconomyPriceMultiplier = isWorldBossAlive ? WAR_ECONOMY_PRICE_MULT : 1.0;
    if (isWorldBossAlive) {
        activeIds.push('economia_de_guerra');
    }

    // ── Sinergia L6-1: Drones de Mapeamento Geográfico (Indústria ⇄ ExpeditionsModal) ─
    const mappingDronesCount = industryInventory['Mapping_Drones'] || 0;
    const expeditionTimeReduction = mappingDronesCount >= 1 ? 0.20 : 0.0;
    const doubleIronDrop = mappingDronesCount >= 1;
    if (mappingDronesCount >= 1) {
        activeIds.push('drones_mapeamento_geografico');
    }

    // ── Sinergia L6-2: Impressão de Ligas Holográficas (Indústria ⇄ CardBattleModal) ─
    const cardBattleHpBonus = mechanizedCardsFused ? 0.10 : 0.0;
    if (mechanizedCardsFused) {
        activeIds.push('ligas_holograficas_fusion');
    }

    // ── Sinergia L6-3: Logística de Escudos de Cerco (Indústria ⇄ WorldBossModal) ───
    const fieldShieldGeneratorsCount = industryInventory[SIEGE_SHIELD_ITEM] || 0;
    const worldBossDamageBonus = (isWorldBossModalActive && fieldShieldGeneratorsCount >= 1) ? SIEGE_SHIELD_DAMAGE_BONUS : 0.0;
    if (isWorldBossModalActive && fieldShieldGeneratorsCount >= 1) {
        activeIds.push('escudos_de_cerco_ativo');
    }

    // ── Sinergia L6-4: Injetores Estabilizadores de Matéria (Indústria ⇄ VoidInfusionModal) ───
    const hasHydraulicInjectors = (industryInventory['Hydraulic_Matter_Injectors'] || 0) >= 1;

    // ════════════════════════════════════════════════════════════════════
    // CICLOS FECHADOS
    // ════════════════════════════════════════════════════════════════════
    const doctrineEffects = getDoctrineEffects(doctrine);
    if (doctrine) activeIds.push(`doutrina_${doctrine}`);

    const cooking = calculateCookingModifiers(dishBuffs);
    const banquet = doctrineEffects.banquetMult;
    if (dishBuffs.length > 0) activeIds.push('banquete_da_taverna');
    if (cursedRelics.length > 0) activeIds.push('pacto_amaldicoado');

    const petFusion = calcPetFusion(pets, petGenomes);
    const avatar = resolveAvatarModifiers(activeAvatar);
    if (avatar.name !== null) activeIds.push('avatar_hibrido');

    const trendEconomy = getTrendEconomyEffects(marketTrendType);
    if (trendEconomy.buildingCostMult < 1) activeIds.push('crash_construcao_barata');
    if (trendEconomy.surplusSellMult > 1) activeIds.push('boom_venda_excedentes');

    // ════════════════════════════════════════════════════════════════════
    // SOFT BRIDGES (Onda 2): Clima, Coleção e Social/Arena
    // ════════════════════════════════════════════════════════════════════
    const weatherMatrix = resolveWeatherMatrix(weather);
    const hasWeatherEffect =
        weatherMatrix.fishingRareBonus > 0 ||
        weatherMatrix.gardenSpeedMult !== 1.0 ||
        weatherMatrix.forgeCostMult !== 1.0 ||
        weatherMatrix.backroomsDangerMult !== 1.0 ||
        weatherMatrix.breachChanceBonus > 0;
    if (hasWeatherEffect) activeIds.push('clima_ativo');

    const collectionBonus = calculateCollectionBridges({
        monsterKills,
        cards,
        museumItems,
        relicsCount,
    });
    const hasCollectionEffect =
        collectionBonus.bestiaryDamageBonus > 0 ||
        collectionBonus.cardHpBonus > 0 ||
        collectionBonus.cardLootBonus > 0 ||
        collectionBonus.museumGoldBonus > 0 ||
        collectionBonus.museumXpBonus > 0;
    if (hasCollectionEffect) activeIds.push('colecao_soft_bridge');

    const socialBridges = calculateSocialBridges({
        arenaGlory,
        arenaRank,
        restingHeroesCount,
        liminalDefenseBonus,
        ownedTerritoriesCount,
        teamMorale,
    });
    const hasSocialEffect =
        socialBridges.arenaGloryForgeDiscount > 0 ||
        socialBridges.campfireFatigueRecoveryMult > 1.0 ||
        socialBridges.guildContrabandDefenseBonus > 0 ||
        socialBridges.guildTeamMoraleBonus > 0;
    if (hasSocialEffect) activeIds.push('social_arena_bridge');

    const combinedGardenSpeedMult = clampFinite(
        gardenSpeedMult * weatherMatrix.gardenSpeedMult,
        0.1,
        MODIFIER_CAPS.gardenSpeedMult,
        1.0
    );

    return {
        combat: {
            fusion: {
                freezeImmune: cooking.freezeImmune,
                attackSpeedBonus: clampFinite(cooking.attackSpeedBonus * banquet, 0, MODIFIER_CAPS.attackSpeedBonus, 0),
                critDamageBonus: clampFinite(cooking.critDamageBonus * banquet, 0, MODIFIER_CAPS.critDamageBonus, 0),
                cookingRegen: clampFinite(cooking.regenBonus * COOKING_REGEN_TO_HP * banquet, 0, MODIFIER_CAPS.cookingRegen, 0),
                bossGoldBonus: clampFinite(cooking.goldDropBonus * banquet, 0, MODIFIER_CAPS.bossGoldBonus, 0),
                reactionMult: clampFinite(doctrineEffects.reactionMult, 0.1, MODIFIER_CAPS.reactionMult, 1),
                ...petFusion,
                cursedRelics,
            },
            avatar,
            waterHeroCritDamageBonus: clampFinite(waterHeroCritDamageBonus, 0, MAX_RARE_FISH_CRIT_DMG_BONUS, 0),
            dungeonFirstTickBonus,
            divineRetribution,
        },
        crafting: {
            forgeSuccessRateBonus: clampFinite(forgeSuccessRateBonus, 0, MODIFIER_CAPS.forgeSuccessRateBonus, 0),
            starlightBotSpeedMult: clampFinite(starlightBotSpeedMult, 1.0, MODIFIER_CAPS.starlightBotSpeedMult, 1.0),
            starlightOfflineCapacityBonus: clampFinite(starlightOfflineCapacityBonus, 1.0, 10.0, 1.0),
        },
        offline: {
            riftFragmentsPerHour: clampFinite(riftFragmentsPerHour, 0, MAX_RIFT_FRAGMENTS_PER_HOUR, 0),
        },
        collection: {
            passiveFishPerHour: clampFinite(passiveFishPerHour * doctrineEffects.automationMult, 0, 1_000_000, 0),
            gardenSpeedMult: combinedGardenSpeedMult,
            fishingLendaryChance: clampFinite(tech.modifiers.fishingLendaryChance, 0, 1.0, 0),
        },
        market: {
            metalOrePriceBonus,
            warEconomyPriceMultiplier,
            buildingCostMultiplier: trendEconomy.buildingCostMult,
            surplusSellMultiplier: trendEconomy.surplusSellMult,
        },
        industry: {
            portalPreserveBuildingSlots,
            portalPreserveHeroSlots,
            divineFavorPerTick,
            divineSmiteHealExtension,
            starForgeExtraAttempts,
            starForgePerfectModChance,
            adrenalineShotsAvailable,
        },
        layer5: {
            gardenMaturationMult,
            voidHarvestRuneFragments,
            voidHarvestRareMinerals,
            starlightBotRechargeBoost,
            sacredConstellationUnlocked,
            elementalComboDamageMult,
        },
        doctrine: doctrineEffects,
        layer6: {
            expeditionTimeReduction,
            doubleIronDrop,
            cardBattleHpBonus,
            worldBossDamageBonus,
            hasHydraulicInjectors
        },
        activeSynergyIds: activeIds,
        backroomsScalars: tech.scalars,
        weatherMatrix,
        collectionBonus,
        socialBridges,
    };
}
/**
 * Calcula quantos Fragmentos de Fenda o jogador deve receber após um período offline.
 *
 * @param highestRiftFloor - Andar máximo atingido nas fendas
 * @param secondsOffline - Tempo offline em segundos
 * @returns Número inteiro de fragmentos gerados
 */
export function calcOfflineRiftFragments(highestRiftFloor: number, secondsOffline: number): number {
    if (highestRiftFloor <= 0 || secondsOffline <= 0) return 0;
    const hoursOffline = secondsOffline / 3600;
    const fragmentsPerHour = Math.min(
        highestRiftFloor * RIFT_FRAGMENTS_PER_FLOOR_PER_HOUR,
        MAX_RIFT_FRAGMENTS_PER_HOUR
    );
    return Math.floor(fragmentsPerHour * hoursOffline);
}

/**
 * Consome Poeira Cósmica e retorna quanto resta após processar um tick de automação.
 * A quantidade consumida acelera os bots Starlight proporcionalmente.
 *
 * @param currentDust - Poeira Cósmica atual
 * @returns { remainingDust, speedMult } - Poeira restante e multiplicador resultante
 */
export function consumeCosmicDustForTick(currentDust: number): {
    remainingDust: number;
    speedMult: number;
} {
    if (currentDust <= 0) return { remainingDust: 0, speedMult: 1.0 };

    const toConsume = Math.min(currentDust, COSMIC_DUST_PER_BOT_SPEED_TICK);
    const remaining = currentDust - toConsume;
    const batches = Math.floor(currentDust / COSMIC_DUST_PER_BOT_SPEED_TICK);
    const speedMult = 1.0 + batches * BOT_SPEED_PER_DUST_BATCH;

    return { remainingDust: remaining, speedMult };
}

// ─────────────────────────────────────────────
// Fontes de Poder
// ─────────────────────────────────────────────

/** Dano por origem, medido no combate real. */
export interface DamageSources {
    heroes: number;
    reactions: number;
    pets: number;
}

export interface PowerFactor {
    id: string;
    label: string;
    icon: string;
    /** Multiplicador aplicado ao dano dos heróis */
    mult: number;
}

export interface PowerBreakdown {
    /** Fatias do DPS; somam 1 */
    shares: Array<{ id: string; label: string; icon: string; share: number }>;
    /** Fatores que hoje reduzem o dano (mult < 1) */
    penalties: PowerFactor[];
}

/**
 * Reparte o DPS entre suas fontes.
 *
 * Reações e pets são somados ao dano, então a fatia é a medida em combate. Os demais
 * multiplicam o dano dos heróis: a fatia base é o que restaria sem eles (1 / produto) e o
 * ganho é dividido na proporção do log de cada um, o que independe da ordem dos fatores.
 */
export function calculatePowerBreakdown(sources: DamageSources, factors: PowerFactor[]): PowerBreakdown {
    const heroes = clampFinite(sources?.heroes, 0, Number.MAX_SAFE_INTEGER, 0);
    const reactions = clampFinite(sources?.reactions, 0, Number.MAX_SAFE_INTEGER, 0);
    const pets = clampFinite(sources?.pets, 0, Number.MAX_SAFE_INTEGER, 0);
    const total = heroes + reactions + pets;
    if (total <= 0) return { shares: [], penalties: [] };

    const safeFactors = (Array.isArray(factors) ? factors : []).filter(
        f => f && typeof f.mult === 'number' && Number.isFinite(f.mult) && f.mult > 0
    );
    const boosts = safeFactors.filter(f => f.mult > 1.0001);
    const penalties = safeFactors.filter(f => f.mult < 0.9999);
    const logTotal = boosts.reduce((sum, f) => sum + Math.log(f.mult), 0);
    const heroShare = heroes / total;
    const baseShare = logTotal > 0 ? heroShare * Math.exp(-logTotal) : heroShare;

    const shares = [
        { id: 'heroes', label: 'Heróis', icon: '⚔️', share: baseShare },
        ...boosts.map(({ id, label, icon, mult }) => ({
            id, label, icon, share: logTotal > 0 ? (heroShare - baseShare) * (Math.log(mult) / logTotal) : 0
        })),
        { id: 'reactions', label: 'Reações Elementais', icon: '🔥', share: reactions / total },
        { id: 'pets', label: 'Pets', icon: '🐾', share: pets / total }
    ];

    return { shares: shares.filter(s => s.share > 0 && Number.isFinite(s.share)).sort((a, b) => b.share - a.share), penalties };
}

export interface PowerFactorInput {
    /** Soma do ataque próprio e do ataque de equipamentos, antes da Doutrina */
    heroAttack: number;
    gearAttack: number;
    synergies: { attackSpeed: number; critDamage: number };
    resonance: { attackSpeed: number; critDamage: number; damageMult: number };
    fusion: FusionCombatModifiers;
    doctrine: DoctrineEffects;
    /** HP atual / máximo médio do grupo */
    vitality: number;
    /** Chance de crítico base, SEM o bônus do avatar (ele entra por `avatar`) */
    critChance: number;
    legacyMult: number;
    /** Prédios, Renascimento, guilda, territórios e poções; ausente = neutro */
    permanentMult?: number;
    /** Linhas do Arsenal Contínuo abastecidas; ausente = neutro */
    arsenalMult?: number;
    artifactMult: number;
    monumentMult: number;
    voidGearMult: number;
    moraleMult: number;
    divinity: number;
    /** Saída `combat.avatar` do GlobalModifiers; ausente = neutro */
    avatar?: AvatarModifiers;
}

const MAX_ATTACK_SPEED_BONUS = 3;

/** Traduz o estado do combate nos multiplicadores que o painel de Fontes de Poder exibe. */
export function buildPowerFactors(i: PowerFactorInput): PowerFactor[] {
    const speed = (bonus: number) => 1 + clampFinite(bonus, 0, MAX_ATTACK_SPEED_BONUS, 0);
    const crit = (bonus: number, chance = i.critChance) => 1 + clampFinite(chance, 0, 1, 0) * (1 + clampFinite(bonus, 0, MODIFIER_CAPS.critDamageBonus, 0));
    const avatar = i.avatar ?? NEUTRAL_AVATAR;
    const curse = resolveCursedCombatProfile(Array.isArray(i.fusion.cursedRelics) ? i.fusion.cursedRelics : [], clampFinite(i.vitality, 0, 1, 1));
    const safeCurseAttackMult = applySoftCap(curse.attackMult, MODIFIER_CAPS.cursedAttackSoftCapStart, MODIFIER_CAPS.cursedAttackHardCap);
    const safeMult = (v: number) => clampFinite(v, 0.01, MODIFIER_CAPS.powerFactorMultCap, 1);

    // Bônus aditivos são creditados em sequência: cada fonte leva o que acrescenta sobre as anteriores
    const s1 = clampFinite(i.synergies.attackSpeed, 0, MAX_ATTACK_SPEED_BONUS, 0);
    const s2 = s1 + clampFinite(i.resonance.attackSpeed, 0, MAX_ATTACK_SPEED_BONUS, 0);
    const s3 = s2 + clampFinite(i.fusion.attackSpeedBonus, 0, MODIFIER_CAPS.attackSpeedBonus, 0);
    const c1 = clampFinite(i.synergies.critDamage, 0, MODIFIER_CAPS.critDamageBonus, 0);
    const c2 = c1 + clampFinite(i.resonance.critDamage, 0, MODIFIER_CAPS.critDamageBonus, 0);
    const c3 = c2 + clampFinite(i.fusion.critDamageBonus, 0, MODIFIER_CAPS.critDamageBonus, 0);
    const c4 = c3 + clampFinite(curse.critDamageBonus, 0, MODIFIER_CAPS.critDamageBonus, 0);

    const heroAttack = clampFinite(i.heroAttack, 0, Number.MAX_SAFE_INTEGER, 0);
    const gearAttack = clampFinite(i.gearAttack, 0, Number.MAX_SAFE_INTEGER, 0);
    const rawAttack = heroAttack + gearAttack;
    const gear = heroAttack > 0 ? rawAttack / heroAttack : 1;
    const doctrine = rawAttack > 0
        ? (heroAttack * clampFinite(i.doctrine.heroBaseMult, 0.1, 10, 1) + gearAttack * clampFinite(i.doctrine.gearMult, 0.1, 10, 1)) / rawAttack
        : 1;

    return [
        { id: 'gear', label: 'Equipamentos', icon: '🛡️', mult: safeMult(gear * safeMult(i.voidGearMult)) },
        { id: 'synergies', label: 'Sinergias', icon: '🔗', mult: safeMult(speed(s1) * crit(c1) / crit(0)) },
        { id: 'resonance', label: 'Ressonância e Tecnologias', icon: '💎', mult: safeMult(safeMult(i.resonance.damageMult) * speed(s2) / speed(s1) * crit(c2) / crit(c1)) },
        { id: 'banquet', label: 'Banquete', icon: '🍲', mult: safeMult(speed(s3) / speed(s2) * crit(c3) / crit(c2)) },
        { id: 'cursed', label: 'Relíquia Amaldiçoada', icon: '🩸', mult: safeMult(safeCurseAttackMult * (1 + clampFinite(curse.attackSpeedBonus, 0, MAX_ATTACK_SPEED_BONUS, 0)) * crit(c4) / crit(c3)) },
        // Último na sequência do crítico: a chance extra vale sobre todo o dano crítico acumulado
        { id: 'avatar', label: 'Avatar Híbrido', icon: '🌟', mult: safeMult((1 + clampFinite(avatar.attackBonus, 0, AVATAR_BONUS_CAP.attack, 0)) * crit(c4, i.critChance + clampFinite(avatar.critChanceBonus, 0, AVATAR_BONUS_CAP.critChance, 0)) / crit(c4)) },
        { id: 'pet_aura', label: 'Aura de Pets', icon: '🧬', mult: safeMult(1 + clampFinite(i.fusion.petAuraDamage, 0, MODIFIER_CAPS.petAuraDamage, 0)) },
        { id: 'legacy', label: 'Almas, Talentos e Títulos', icon: '👻', mult: safeMult(i.legacyMult) },
        { id: 'permanent', label: 'Vila, Renascimento e Guilda', icon: '🏰', mult: safeMult(i.permanentMult ?? 1) },
        { id: 'arsenal', label: 'Arsenal da Indústria', icon: '🏭', mult: safeMult(i.arsenalMult ?? 1) },
        { id: 'artifacts', label: 'Artefatos', icon: '🏺', mult: safeMult(i.artifactMult) },
        { id: 'monuments', label: 'Monumentos e Padroeiro', icon: '🗿', mult: safeMult(i.monumentMult) },
        { id: 'divinity', label: 'Divindade', icon: '✨', mult: safeMult(1 + clampFinite(i.divinity, 0, 1000, 0) * 0.1) },
        { id: 'doctrine', label: 'Doutrina', icon: '📜', mult: safeMult(doctrine) },
        { id: 'morale', label: 'Moral da Equipe', icon: '🎺', mult: safeMult(i.moraleMult) }
    ];
}
