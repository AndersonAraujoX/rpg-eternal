/**
 * balanceCurves.ts
 * Simulador Matemático de Curvas de Progressão (Early → Mid → Late → Endgame).
 *
 * Valida que a progressão de andares [1, 10, 30, 60, 100, 150, 220] é contínua:
 * - Sem "paredes impossíveis" (TTK excessivamente alto)
 * - Sem "explosão instantânea de DPS" (TTK próximo de 0 por empilhamento descontrolado)
 * - Sem valores NaN, Infinity ou negativos ao combinar modificadores globais.
 */

import {
    calculateGlobalModifiers,
    applySoftCap,
    clampFinite,
    MODIFIER_CAPS,
    type GlobalModifiers,
    type ModifiersState,
} from './modifiersManager';
import { resolveCursedCombatProfile } from './cursedRelics';
import { COOKING_RECIPES, applyDishBuff } from './tavernCooking';
import { CURSED_RELICS_CATALOG } from './cursedRelics';
import { CATALOG_GENES, createInitialGenome, spliceGeneIntoPet } from './geneHacking';
import { computeNormalWorldBossStats, computeTowerBossStats, computeTowerEnemyHp, TOWER_BASE_HP, type BossScalingMode } from './bossScaling';
import { resolvePermanentBonuses, type PermanentBonusInput, type PermanentBonuses } from './permanentBonuses';
import { calculateDamageMultiplier } from './combat';
import type { HybridAvatar } from './hybridAvatar';
import type { Achievement, Artifact, Boss, ConstellationNode, MonsterCard, Pet, Talent } from './types';

// ─────────────────────────────────────────────
// Tipos Públicos
// ─────────────────────────────────────────────

export type ProgressionPhase = 'early' | 'mid' | 'late' | 'endgame';

export interface BossSnapshot {
    floor: number;
    hp: number;
    attack: number;
    defense: number;
    speed: number;
}

export interface ProgressionCheckpoint {
    floor: number;
    phase: ProgressionPhase;
    label: string;
    partySize: number;
    heroLevel: number;
    /** DPS bruto esperado (stats + equipamentos + prestígio) antes dos modificadores de fusão */
    expectedBaseDps: number;
    /** HP efetivo total da party */
    expectedPartyHp: number;
    /** Chance de crítico esperada [0..1] */
    critChance: number;
    /** Fração média de HP da party [0..1] usada para relíquias amaldiçoadas */
    vitality: number;
    /** Estado parcial passado a `calculateGlobalModifiers` */
    modifiersState: ModifiersState;
}

export interface CheckpointSimulationResult {
    floor: number;
    phase: ProgressionPhase;
    label: string;
    boss: BossSnapshot;
    expectedBaseDps: number;
    effectiveModifierMult: number;
    effectiveDps: number;
    partyHp: number;
    timeToKillSeconds: number;
    bossTimeToKillPartySeconds: number;
    survivalRatio: number;
    activeSynergyCount: number;
    isFinite: boolean;
    isWall: boolean;
    isOneShotExplosion: boolean;
    isHealthy: boolean;
    globalModifiers: GlobalModifiers;
}

export interface ProgressionCurveLimits {
    /** Abaixo deste TTK (s), considera-se explosão instantânea de DPS */
    minTimeToKillSeconds: number;
    /** Acima deste TTK (s), considera-se parede impossível */
    maxTimeToKillSeconds: number;
    /** Teto de segurança para o multiplicador agregado de modificadores */
    maxEffectiveModifierMult: number;
    /** Razão máxima aceitável de variação de TTK entre marcos consecutivos */
    maxStepTtkJumpRatio: number;
}

export interface ProgressionCurveReport {
    results: CheckpointSimulationResult[];
    isContinuous: boolean;
    hasNaNOrInfinity: boolean;
    hasImpossibleWall: boolean;
    hasDpsExplosion: boolean;
    maxJumpRatio: number;
    limits: ProgressionCurveLimits;
}

export interface SimulateProgressionOptions {
    limits?: Partial<ProgressionCurveLimits>;
    /** Injeção de dependência para facilitar testes com mocks/stubs */
    modifierCalculator?: (state: ModifiersState) => GlobalModifiers;
    /** Injeção de dependência para cálculo do chefe por andar */
    bossCalculator?: (floor: number) => BossSnapshot;
}

// ─────────────────────────────────────────────
// Constantes & Limites
// ─────────────────────────────────────────────

export const DEFAULT_CURVE_LIMITS: ProgressionCurveLimits = {
    minTimeToKillSeconds: 0.5,
    maxTimeToKillSeconds: 180,
    maxEffectiveModifierMult: 80,
    maxStepTtkJumpRatio: 15,
};

/**
 * Fórmula oficial de escalonamento de chefe do Eternal RPG (espelha `src/hooks/useGame.ts`).
 */
export function computeBossAtFloor(floor: number): BossSnapshot {
    const safeFloor = Math.max(1, clampFinite(floor, 1, 1000, 1));
    const maxHp = computeTowerEnemyHp(safeFloor);
    const speed = 8 + Math.floor(safeFloor / 10);

    return {
        floor: safeFloor,
        hp: clampFinite(maxHp, 1, Number.MAX_VALUE, TOWER_BASE_HP),
        attack: 0,
        defense: 0,
        speed: clampFinite(speed, 1, 10_000, 8),
    };
}

// ─────────────────────────────────────────────
// Fixtures de Referência (Marcos 1, 10, 30, 60, 100, 150, 220)
// ─────────────────────────────────────────────

const emptyState = (): ModifiersState => ({
    heroes: [],
    activeSynergies: [],
    buildings: [],
    items: [],
});

const makeCombatPet = (id: string, bonus: string = ''): Pet => ({
    id,
    name: `Pet ${id}`,
    type: 'pet',
    bonus,
    emoji: '🐾',
    isDead: false,
    level: 10,
    xp: 0,
    maxXp: 100,
    rarity: 'epic',
    assignment: 'combat',
    stats: { hp: 100, maxHp: 100, mp: 0, maxMp: 0, attack: 50, magic: 0, defense: 10, speed: 12 },
});

const makeAvatar = (tier: number): HybridAvatar => ({
    id: `avatar_t${tier}`,
    name: `Avatar Tier ${tier}`,
    title: 'Arcanista Cósmico',
    affinity: 'aether_archon',
    heroId: 'h1',
    petId: 'p1',
    relicId: 'r1',
    tier,
    combinedStats: { hp: 5000, maxHp: 5000, mp: 500, maxMp: 500, attack: 1000, magic: 1000, defense: 500, speed: 20 },
    uniqueAura: 'Aura Cósmica',
    isAscended: true,
});

const makeBaseDpsForFloor = (floor: number, targetTtk: number, estimatedModMult: number): number => {
    const boss = computeBossAtFloor(floor);
    return Math.max(1, boss.hp / (targetTtk * estimatedModMult));
};

const makePartyHpForFloor = (floor: number, targetBossKillsPartySec: number): number => {
    const boss = computeBossAtFloor(floor);
    return Math.max(100, boss.attack * targetBossKillsPartySec);
};

const earlyDishes = applyDishBuff([], COOKING_RECIPES.caldo_vulcanico);
const midDishes = applyDishBuff(earlyDishes, COOKING_RECIPES.banquete_abissal);
const lateDishes = applyDishBuff(midDishes, COOKING_RECIPES.guisado_do_mar);

const endgamePet = makeCombatPet('p_endgame', '5% Life Steal');
const endgameGenome = spliceGeneIntoPet(createInitialGenome(endgamePet.id), CATALOG_GENES.tickle_gel);

/**
 * Marcos oficiais de validação de curva:
 * Early (1, 10) → Mid (30, 60) → Late (100, 150) → Endgame (220)
 */
export const DEFAULT_PROGRESSION_CHECKPOINTS: ProgressionCheckpoint[] = [
    {
        floor: 1,
        phase: 'early',
        label: 'Início (Andar 1)',
        partySize: 1,
        heroLevel: 1,
        expectedBaseDps: makeBaseDpsForFloor(1, 12, 1.10),
        expectedPartyHp: makePartyHpForFloor(1, 20),
        critChance: 0.10,
        vitality: 1.0,
        modifiersState: emptyState(),
    },
    {
        floor: 10,
        phase: 'early',
        label: 'Primeiro Chefe Glacial (Andar 10)',
        partySize: 2,
        heroLevel: 12,
        expectedBaseDps: makeBaseDpsForFloor(10, 18, 1.38),
        expectedPartyHp: makePartyHpForFloor(10, 26),
        critChance: 0.15,
        vitality: 0.95,
        modifiersState: {
            ...emptyState(),
            buildings: [{ id: 'fishing_dock', name: 'Doca', description: '', level: 1, maxLevel: 10, cost: 100, costScaling: 2, bonus: '', effectValue: 0, currency: 'gold', emoji: '🎣', width: 1, height: 1 }],
            dishBuffs: earlyDishes,
            highestRiftFloor: 5,
        },
    },
    {
        floor: 30,
        phase: 'mid',
        label: 'Meio de Campanha (Andar 30)',
        partySize: 4,
        heroLevel: 40,
        expectedBaseDps: makeBaseDpsForFloor(30, 22, 1.75),
        expectedPartyHp: makePartyHpForFloor(30, 32),
        critChance: 0.22,
        vitality: 0.9,
        modifiersState: {
            ...emptyState(),
            activeSynergies: [{ id: 'resonance_hydro', name: 'Hydro', description: '', requiredClass: 'Mage', count: 2, bonus: '', isActive: true, type: 'crit_dmg', value: 0.2 } as any],
            buildings: [{ id: 'fishing_dock', name: 'Doca', description: '', level: 3, maxLevel: 10, cost: 100, costScaling: 2, bonus: '', effectValue: 0, currency: 'gold', emoji: '🎣', width: 1, height: 1 }],
            rareFishCount: 15,
            dishBuffs: midDishes,
            highestRiftFloor: 20,
            cosmicDust: 80,
            industryInventory: { automated_dredge: 2, hydroponic_irrigation: 1 },
        },
    },
    {
        floor: 60,
        phase: 'mid',
        label: 'Transição Mid→Late (Andar 60)',
        partySize: 5,
        heroLevel: 75,
        expectedBaseDps: makeBaseDpsForFloor(60, 28, 3.8),
        expectedPartyHp: makePartyHpForFloor(60, 38),
        critChance: 0.30,
        vitality: 0.85,
        modifiersState: {
            ...emptyState(),
            dishBuffs: midDishes,
            cursedRelics: [CURSED_RELICS_CATALOG.chalice_of_eternal_hunger],
            highestRiftFloor: 45,
            cosmicDust: 200,
            patronDeity: 'aurelius',
            deityFavor: 60,
            pets: [makeCombatPet('p_mid')],
            doctrine: 'arcane',
        },
    },
    {
        floor: 100,
        phase: 'late',
        label: 'Centésimo Andar (Andar 100)',
        partySize: 6,
        heroLevel: 130,
        expectedBaseDps: makeBaseDpsForFloor(100, 35, 8.2),
        expectedPartyHp: makePartyHpForFloor(100, 48),
        critChance: 0.40,
        vitality: 0.80,
        modifiersState: {
            ...emptyState(),
            dishBuffs: lateDishes,
            cursedRelics: [CURSED_RELICS_CATALOG.chalice_of_eternal_hunger],
            activeAvatar: makeAvatar(3),
            highestRiftFloor: 80,
            cosmicDust: 400,
            backroomsFloor: 45,
            isBackroomsUnlocked: true,
            patronDeity: 'aurelius',
            deityFavor: 100,
            pets: [endgamePet],
            petGenomes: { [endgamePet.id]: endgameGenome },
            doctrine: 'arcane',
        },
    },
    {
        floor: 150,
        phase: 'late',
        label: 'Alta Fenda (Andar 150)',
        partySize: 6,
        heroLevel: 210,
        expectedBaseDps: makeBaseDpsForFloor(150, 42, 12.5),
        expectedPartyHp: makePartyHpForFloor(150, 58),
        critChance: 0.50,
        vitality: 0.78,
        modifiersState: {
            ...emptyState(),
            dishBuffs: lateDishes,
            cursedRelics: [
                CURSED_RELICS_CATALOG.chalice_of_eternal_hunger,
                CURSED_RELICS_CATALOG.mantle_of_the_berserker,
            ],
            activeAvatar: makeAvatar(5),
            highestRiftFloor: 130,
            cosmicDust: 600,
            backroomsFloor: 75,
            isBackroomsUnlocked: true,
            patronDeity: 'aurelius',
            deityFavor: 100,
            voidOvergrowthActive: true,
            pets: [endgamePet],
            petGenomes: { [endgamePet.id]: endgameGenome },
            doctrine: 'arcane',
        },
    },
    {
        floor: 220,
        phase: 'endgame',
        label: 'Endgame Cósmico (Andar 220)',
        partySize: 6,
        heroLevel: 320,
        expectedBaseDps: makeBaseDpsForFloor(220, 52, 22.0),
        expectedPartyHp: makePartyHpForFloor(220, 72),
        critChance: 0.60,
        vitality: 0.75,
        modifiersState: {
            ...emptyState(),
            dishBuffs: lateDishes,
            cursedRelics: [
                CURSED_RELICS_CATALOG.chalice_of_eternal_hunger,
                CURSED_RELICS_CATALOG.mantle_of_the_berserker,
                CURSED_RELICS_CATALOG.hourglass_of_the_martyr,
            ],
            activeAvatar: makeAvatar(10),
            highestRiftFloor: 200,
            cosmicDust: 1000,
            backroomsFloor: 100,
            isBackroomsUnlocked: true,
            patronDeity: 'aurelius',
            deityFavor: 100,
            voidOvergrowthActive: true,
            pets: [endgamePet],
            petGenomes: { [endgamePet.id]: endgameGenome },
            doctrine: 'anomalous',
        },
    },
];

// ─────────────────────────────────────────────
// Cálculo de Multiplicador Efetivo
// ─────────────────────────────────────────────

/**
 * Converte a saída de `calculateGlobalModifiers` em um multiplicador efetivo de DPS,
 * aplicando as mesmas salvaguardas de `modifiersManager.ts` para evitar explosões numéricas.
 */
export function computeEffectiveModifierMultiplier(
    globalMods: GlobalModifiers,
    critChance: number,
    vitality: number,
    maxEffectiveModifierMult: number = DEFAULT_CURVE_LIMITS.maxEffectiveModifierMult
): number {
    const safeCritChance = clampFinite(critChance, 0, 1, 0.1);
    const safeVitality = clampFinite(vitality, 0, 1, 1);
    const fusion = globalMods?.combat?.fusion;
    const avatar = globalMods?.combat?.avatar;

    const cursedRelics = Array.isArray(fusion?.cursedRelics) ? fusion.cursedRelics : [];
    const curse = resolveCursedCombatProfile(cursedRelics, safeVitality);

    const speedBonus = clampFinite(
        (fusion?.attackSpeedBonus ?? 0) + (curse.attackSpeedBonus ?? 0),
        0,
        MODIFIER_CAPS.attackSpeedBonus,
        0
    );
    const speedMult = 1 + speedBonus;

    const critBonus = clampFinite(
        (fusion?.critDamageBonus ?? 0) + (curse.critDamageBonus ?? 0) + (globalMods?.combat?.waterHeroCritDamageBonus ?? 0),
        0,
        MODIFIER_CAPS.critDamageBonus,
        0
    );
    const avatarCritChance = clampFinite(safeCritChance + (avatar?.critChanceBonus ?? 0), 0, 1, safeCritChance);
    const critMult = 1 + avatarCritChance * (1 + critBonus);

    const cursedAttackMult = applySoftCap(
        curse.attackMult,
        MODIFIER_CAPS.cursedAttackSoftCapStart,
        MODIFIER_CAPS.cursedAttackHardCap
    );
    const avatarAttackMult = 1 + clampFinite(avatar?.attackBonus ?? 0, 0, 0.5, 0);
    const petAuraMult = 1 + clampFinite(fusion?.petAuraDamage ?? 0, 0, MODIFIER_CAPS.petAuraDamage, 0);
    const reactionMult = clampFinite(fusion?.reactionMult ?? 1, 0.5, MODIFIER_CAPS.reactionMult, 1);
    const sacredComboFactor = (globalMods?.layer5?.elementalComboDamageMult ?? 1) > 1 ? 1.15 : 1.0;

    // Parcela conservadora das reações (não dobra o ataque físico puro)
    const reactionShareMult = 1 + (reactionMult - 1) * 0.25;

    const rawMult = speedMult * critMult * cursedAttackMult * avatarAttackMult * petAuraMult * reactionShareMult * sacredComboFactor;
    return clampFinite(rawMult, 0.1, maxEffectiveModifierMult, 1);
}

// ─────────────────────────────────────────────
// Função Principal
// ─────────────────────────────────────────────

/**
 * Simula a curva completa de progressão ao longo dos checkpoints fornecidos
 * e retorna um relatório matemático de continuidade e sanidade.
 */
export function simulateProgressionCurve(
    checkpoints: ProgressionCheckpoint[] = DEFAULT_PROGRESSION_CHECKPOINTS,
    options: SimulateProgressionOptions = {}
): ProgressionCurveReport {
    const limits: ProgressionCurveLimits = {
        ...DEFAULT_CURVE_LIMITS,
        ...(options.limits ?? {}),
    };
    const modifierCalculator = options.modifierCalculator ?? calculateGlobalModifiers;
    const bossCalculator = options.bossCalculator ?? computeBossAtFloor;

    const safeCheckpoints = Array.isArray(checkpoints) ? checkpoints : [];
    const results: CheckpointSimulationResult[] = [];

    let hasNaNOrInfinity = false;
    let hasImpossibleWall = false;
    let hasDpsExplosion = false;

    for (const cp of safeCheckpoints) {
        if (!cp || !Number.isFinite(cp.floor)) {
            hasNaNOrInfinity = true;
            continue;
        }

        const boss = bossCalculator(cp.floor);
        const globalModifiers = modifierCalculator(cp.modifiersState ?? emptyState());
        const effectiveModifierMult = computeEffectiveModifierMultiplier(
            globalModifiers,
            cp.critChance,
            cp.vitality,
            limits.maxEffectiveModifierMult
        );

        const expectedBaseDps = clampFinite(cp.expectedBaseDps, 0, Number.MAX_VALUE, 0);
        const partyHp = clampFinite(cp.expectedPartyHp, 0, Number.MAX_VALUE, 0);
        const effectiveDps = expectedBaseDps * effectiveModifierMult;

        const timeToKillSeconds = effectiveDps > 0 ? boss.hp / effectiveDps : Infinity;
        const bossTimeToKillPartySeconds = boss.attack > 0 ? partyHp / boss.attack : 0;
        const survivalRatio =
            Number.isFinite(timeToKillSeconds) && timeToKillSeconds > 0 && Number.isFinite(bossTimeToKillPartySeconds)
                ? bossTimeToKillPartySeconds / timeToKillSeconds
                : 0;

        const isFiniteResult =
            Number.isFinite(effectiveModifierMult) &&
            Number.isFinite(effectiveDps) &&
            Number.isFinite(timeToKillSeconds) &&
            Number.isFinite(bossTimeToKillPartySeconds) &&
            Number.isFinite(survivalRatio) &&
            effectiveDps > 0;

        const isWall = !isFiniteResult || timeToKillSeconds > limits.maxTimeToKillSeconds;
        const isOneShotExplosion = isFiniteResult && timeToKillSeconds < limits.minTimeToKillSeconds;
        const isHealthy = isFiniteResult && !isWall && !isOneShotExplosion;

        if (!isFiniteResult) hasNaNOrInfinity = true;
        if (isWall) hasImpossibleWall = true;
        if (isOneShotExplosion) hasDpsExplosion = true;

        results.push({
            floor: cp.floor,
            phase: cp.phase,
            label: cp.label,
            boss,
            expectedBaseDps,
            effectiveModifierMult,
            effectiveDps,
            partyHp,
            timeToKillSeconds,
            bossTimeToKillPartySeconds,
            survivalRatio,
            activeSynergyCount: globalModifiers.activeSynergyIds?.length ?? 0,
            isFinite: isFiniteResult,
            isWall,
            isOneShotExplosion,
            isHealthy,
            globalModifiers,
        });
    }

    let maxJumpRatio = 1;
    for (let i = 1; i < results.length; i++) {
        const prev = results[i - 1].timeToKillSeconds;
        const curr = results[i].timeToKillSeconds;
        if (Number.isFinite(prev) && Number.isFinite(curr) && prev > 0 && curr > 0) {
            const ratio = Math.max(curr / prev, prev / curr);
            if (ratio > maxJumpRatio) maxJumpRatio = ratio;
        } else {
            maxJumpRatio = Infinity;
        }
    }

    const isContinuous =
        results.length > 0 &&
        !hasNaNOrInfinity &&
        !hasImpossibleWall &&
        !hasDpsExplosion &&
        maxJumpRatio <= limits.maxStepTtkJumpRatio;

    return {
        results,
        isContinuous,
        hasNaNOrInfinity,
        hasImpossibleWall,
        hasDpsExplosion,
        maxJumpRatio,
        limits,
    };
}

// ─────────────────────────────────────────────
// Simulador Ponta a Ponta (Mundo Normal & Torre)
// ─────────────────────────────────────────────

export interface EndToEndCheckpoint extends ProgressionCheckpoint {
    /** DPS bruto dos heróis/equipamentos ANTES de permanentBonuses, damageMultiplier e globalModifiers */
    rawHeroDps: number;
    souls: number;
    galaxyDamageMult?: number;
    permanentInput?: PermanentBonusInput;
}

export interface EndToEndSimulationResult {
    floor: number;
    phase: ProgressionPhase;
    label: string;
    mode: BossScalingMode;
    bossHp: number;
    rawHeroDps: number;
    permanentAttackMult: number;
    legacyDamageMult: number;
    globalModifierMult: number;
    totalMultiplier: number;
    effectiveDps: number;
    timeToKillSeconds: number;
    isWall: boolean;
    isOneShotExplosion: boolean;
    isHealthy: boolean;
}

export interface EndToEndSimulationOptions {
    limits?: Partial<ProgressionCurveLimits>;
    permanentResolver?: (input: PermanentBonusInput) => PermanentBonuses;
    damageMultCalculator?: (
        souls: number,
        talents: Talent[],
        constellations: ConstellationNode[],
        artifacts: Artifact[],
        boss: Boss,
        cards: MonsterCard[],
        achievements?: Achievement[],
        pets?: Pet[],
        galaxyDamageMult?: number
    ) => number;
    modifierCalculator?: (state: ModifiersState) => GlobalModifiers;
    bossCalculator?: (floor: number, mode: BossScalingMode) => BossSnapshot;
}

export interface EndToEndSimulationReport {
    mode: BossScalingMode;
    results: EndToEndSimulationResult[];
    hasImpossibleWall: boolean;
    hasDpsExplosion: boolean;
    hasNaNOrInfinity: boolean;
    isHealthyAll: boolean;
}

export function computeBossForMode(floor: number, mode: BossScalingMode = 'tower'): BossSnapshot {
    const safeFloor = Math.max(1, clampFinite(floor, 1, 1000, 1));
    const stats = mode === 'normal'
        ? computeNormalWorldBossStats(safeFloor)
        : computeTowerBossStats(safeFloor);

    return {
        floor: safeFloor,
        hp: clampFinite(stats.maxHp, 1, Number.MAX_VALUE, TOWER_BASE_HP),
        attack: stats.attack,
        defense: stats.defense,
        speed: clampFinite(stats.speed, 1, 10_000, 8),
    };
}

export const DEFAULT_END_TO_END_CHECKPOINTS: EndToEndCheckpoint[] = DEFAULT_PROGRESSION_CHECKPOINTS.map((cp) => {
    const presets: Record<number, { rawHeroDps: number; souls: number; galaxyDamageMult: number; permanentInput: PermanentBonusInput }> = {
        1: { rawHeroDps: 18, souls: 0, galaxyDamageMult: 0, permanentInput: {} },
        10: {
            rawHeroDps: 160,
            souls: 15,
            galaxyDamageMult: 0,
            permanentInput: { prestigeNodes: { atk_1: 1 } },
        },
        30: {
            rawHeroDps: 1_200,
            souls: 60,
            galaxyDamageMult: 0.1,
            permanentInput: { prestigeNodes: { atk_1: 3 } },
        },
        60: {
            rawHeroDps: 8_500,
            souls: 180,
            galaxyDamageMult: 0.3,
            permanentInput: { prestigeNodes: { atk_1: 6 } },
        },
        100: {
            rawHeroDps: 55_000,
            souls: 450,
            galaxyDamageMult: 0.8,
            permanentInput: { prestigeNodes: { atk_1: 10 } },
        },
        150: {
            rawHeroDps: 320_000,
            souls: 1_000,
            galaxyDamageMult: 1.5,
            permanentInput: { prestigeNodes: { atk_1: 15 } },
        },
        220: {
            rawHeroDps: 1_800_000,
            souls: 2_500,
            galaxyDamageMult: 3.0,
            permanentInput: { prestigeNodes: { atk_1: 25 } },
        },
    };
    const preset = presets[cp.floor] ?? { rawHeroDps: Math.max(1, cp.heroLevel * 10), souls: 0, galaxyDamageMult: 0, permanentInput: {} };
    return {
        ...cp,
        ...preset,
    };
});

export function simulateEndToEndProgression(
    checkpoints: EndToEndCheckpoint[] = DEFAULT_END_TO_END_CHECKPOINTS,
    mode: BossScalingMode = 'tower',
    options: EndToEndSimulationOptions = {}
): EndToEndSimulationReport {
    const limits: ProgressionCurveLimits = {
        ...DEFAULT_CURVE_LIMITS,
        ...(options.limits ?? {}),
    };
    const permanentResolver = options.permanentResolver ?? resolvePermanentBonuses;
    const damageMultCalculator = options.damageMultCalculator ?? calculateDamageMultiplier;
    const modifierCalculator = options.modifierCalculator ?? calculateGlobalModifiers;
    const bossCalculator = options.bossCalculator ?? computeBossForMode;

    const safeCheckpoints = Array.isArray(checkpoints) ? checkpoints : [];
    const results: EndToEndSimulationResult[] = [];

    let hasImpossibleWall = false;
    let hasDpsExplosion = false;
    let hasNaNOrInfinity = false;

    for (const cp of safeCheckpoints) {
        if (!cp || !Number.isFinite(cp.floor)) {
            hasNaNOrInfinity = true;
            continue;
        }

        const boss = bossCalculator(cp.floor, mode);
        const permInput = cp.permanentInput ?? {};
        const perm = permanentResolver(permInput);

        const bossAsBoss = {
            id: `sim_boss_${cp.floor}`,
            name: cp.label,
            type: 'boss',
            level: boss.floor,
            isDead: false,
            stats: { hp: boss.hp, maxHp: boss.hp, mp: 0, maxMp: 0, attack: boss.attack, defense: boss.defense, speed: boss.speed, magic: 0 },
        } as unknown as Boss;

        const legacyDamageMult = clampFinite(
            damageMultCalculator(
                cp.souls,
                permInput.talents ?? [],
                permInput.constellations ?? [],
                permInput.artifacts ?? [],
                bossAsBoss,
                permInput.cards ?? [],
                permInput.achievements ?? [],
                cp.modifiersState?.pets ?? [],
                cp.galaxyDamageMult ?? 0
            ),
            0.1,
            Number.MAX_VALUE,
            1
        );

        const globalMods = modifierCalculator(cp.modifiersState ?? emptyState());
        const globalModifierMult = computeEffectiveModifierMultiplier(
            globalMods,
            cp.critChance,
            cp.vitality,
            limits.maxEffectiveModifierMult
        );

        const permanentAttackMult = clampFinite(perm.attack, 0.1, Number.MAX_VALUE, 1);
        const rawHeroDps = clampFinite(cp.rawHeroDps, 0, Number.MAX_VALUE, 0);
        const totalMultiplier = permanentAttackMult * legacyDamageMult * globalModifierMult;
        const effectiveDps = rawHeroDps * totalMultiplier;
        const timeToKillSeconds = effectiveDps > 0 ? boss.hp / effectiveDps : Infinity;

        const isFiniteResult =
            Number.isFinite(totalMultiplier) &&
            Number.isFinite(effectiveDps) &&
            Number.isFinite(timeToKillSeconds) &&
            effectiveDps > 0;

        const isWall = !isFiniteResult || timeToKillSeconds > limits.maxTimeToKillSeconds;
        const isOneShotExplosion = isFiniteResult && timeToKillSeconds < limits.minTimeToKillSeconds;
        const isHealthy = isFiniteResult && !isWall && !isOneShotExplosion;

        if (!isFiniteResult) hasNaNOrInfinity = true;
        if (isWall) hasImpossibleWall = true;
        if (isOneShotExplosion) hasDpsExplosion = true;

        results.push({
            floor: cp.floor,
            phase: cp.phase,
            label: cp.label,
            mode,
            bossHp: boss.hp,
            rawHeroDps,
            permanentAttackMult,
            legacyDamageMult,
            globalModifierMult,
            totalMultiplier,
            effectiveDps,
            timeToKillSeconds,
            isWall,
            isOneShotExplosion,
            isHealthy,
        });
    }

    return {
        mode,
        results,
        hasImpossibleWall,
        hasDpsExplosion,
        hasNaNOrInfinity,
        isHealthyAll: results.length > 0 && !hasImpossibleWall && !hasDpsExplosion && !hasNaNOrInfinity,
    };
}
