import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type {
    Boss,
    CombatEvent,
    Hero,
    Item,
    LogEntry,
    Pet
} from '../engine/types';
import type { Synergy } from '../engine/synergies';
import type { TowerMutator } from '../engine/mutators';
import type { WeatherType } from '../engine/weather';
import {
    calculateHeroPower,
    processCombatTurn as engineProcessCombatTurn
} from '../engine/combat';
import { generateLoot as engineGenerateLoot } from '../engine/loot';
import type {
    DamageSources,
    FusionCombatModifiers,
    GlobalModifiers
} from '../engine/modifiersManager';

export const DEFAULT_BOSS_TIMER_SECONDS = 60;
export const ULTIMATE_CHARGE_MAX = 100;
export const ULTIMATE_CHARGE_PER_TURN = 5;
export const BOSS_LOOT_DROP_CHANCE = 0.4;
export const MIN_TURN_TICK_MS = 100;
export const BASE_TURN_TICK_MS = 1000;
export const DAMAGE_SOURCE_SMOOTHING = 0.95;

export type RiftRestriction =
    | 'no_heal'
    | 'phys_immune'
    | 'magic_immune'
    | 'no_ult'
    | 'time_crunch';

export type ProcessCombatTurnFn = typeof engineProcessCombatTurn;
export type CombatTurnResult = ReturnType<ProcessCombatTurnFn>;

export interface CombatTowerState {
    active: boolean;
    floor: number;
    maxFloor: number;
}

export interface BossDefeatedPayload {
    boss: Boss;
    isTower: boolean;
    goldGain: number;
    xpGain: number;
    lootItem: Item | null;
    totalDmg: number;
}

export interface TowerFloorClearedPayload {
    clearedFloor: number;
    nextFloor: number;
    boss: Boss;
    goldGain: number;
    xpGain: number;
    lootItem: Item | null;
}

export interface CombatTimersState {
    bossTimerSeconds: number;
    bossFrozenSeconds: number;
    dungeonActive: boolean;
    dungeonTimerSeconds: number;
    voidActive: boolean;
    voidTimerSeconds: number;
}

export interface CombatTimersTickResult {
    bossTimerSeconds: number;
    bossFrozenSeconds: number;
    bossTimerExpired: boolean;
    dungeonTimerSeconds: number;
    dungeonExpired: boolean;
    voidTimerSeconds: number;
    voidExpired: boolean;
}

export interface CombatTurnInput {
    heroes: Hero[];
    boss: Boss;
    damageMult: number;
    critChance?: number;
    ultimateCharge: number;
    pets?: Pet[];
    tickMs?: number;
    defenseMult?: number;
    activeSynergies?: Synergy[];
    riftRestriction?: RiftRestriction;
    mutator?: TowerMutator;
    weather?: WeatherType;
    divinity?: number;
    bonds?: Record<string, { xp: number; level: number; type: string }>;
    monumentEffects?: { defense: number; speed: number; maxHp: number; lifesteal: number };
    equippedRelics?: string[];
    activeGlobalSynergyIds?: string[];
    backroomsFloor?: number;
    isBackroomsUnlocked?: boolean;
    divineSmiteHealExtension?: number;
    fusion?: FusionCombatModifiers;
    vitalityByHero?: Record<string, number>;
    isTower?: boolean;
    towerFloor?: number;
    finalGoldMult?: number;
    finalXpMult?: number;
    moraleXpMult?: number;
}

export interface CombatTurnExecutionSummary {
    skipped: boolean;
    reason?: 'empty_or_dead_party' | 'invalid_boss';
    isUltimate: boolean;
    nextUltimateCharge: number;
    tickMs: number;
    totalDmg: number;
    petDpsBonus: number;
    bossDefeated: boolean;
    remainingBossHp: number;
    goldGain: number;
    xpGain: number;
    lootItem: Item | null;
    events: CombatEvent[];
    freezeBossDuration: number;
    damageSources?: DamageSources;
    rawResult: CombatTurnResult;
}

export interface CombatLoopContext {
    heroes: Hero[];
    pets: Pet[];
    boss: Boss;
    tower?: CombatTowerState;
    towerBoss?: Boss;
    ultimateCharge: number;
    damageMult: number;
    critChance?: number;
    gameSpeed?: number;
    activeSynergies?: Synergy[];
    globalMods?: Pick<GlobalModifiers, 'combat'> & Partial<Pick<GlobalModifiers, 'industry' | 'doctrine' | 'activeSynergyIds'>>;
    finalGoldMult?: number;
    finalXpMult?: number;
    moraleXpMult?: number;
    weather?: WeatherType;
    divinity?: number;
    bonds?: Record<string, { xp: number; level: number; type: string }>;
    monumentEffects?: { defense: number; speed: number; maxHp: number; lifesteal: number };
    equippedRelics?: string[];
    activeGlobalSynergyIds?: string[];
    backroomsFloor?: number;
    isBackroomsUnlocked?: boolean;
    riftRestriction?: RiftRestriction;
    mutator?: TowerMutator;
    vitalityByHero?: Record<string, number>;
    dungeonActive?: boolean;
    dungeonTimer?: number;
    voidActive?: boolean;
    voidTimer?: number;
    setBoss: Dispatch<SetStateAction<Boss>>;
    setTowerBoss?: Dispatch<SetStateAction<Boss>>;
    setTower?: Dispatch<SetStateAction<CombatTowerState>>;
    setUltimateCharge: Dispatch<SetStateAction<number>>;
    setGold: Dispatch<SetStateAction<number>>;
    setCombatEvents?: Dispatch<SetStateAction<CombatEvent[]>>;
    setItems?: Dispatch<SetStateAction<Item[]>>;
    setDungeonTimer?: Dispatch<SetStateAction<number>>;
    setVoidTimer?: Dispatch<SetStateAction<number>>;
    setVoidActive?: Dispatch<SetStateAction<boolean>>;
    setVoidMatter?: Dispatch<SetStateAction<number>>;
    onBossDefeated?: (payload: BossDefeatedPayload) => void;
    onTowerFloorCleared?: (payload: TowerFloorClearedPayload) => void;
    onDungeonExpired?: () => void;
    onVoidExpired?: () => void;
    addLog: (message: string, type?: LogEntry['type']) => void;
}

export interface CombatLoopOptions {
    rng?: () => number;
    processTurnFn?: ProcessCombatTurnFn;
    generateLootFn?: (level: number) => Item;
    getNextBossFn?: (level: number, mode?: 'normal' | 'tower') => Boss;
    bossLootChance?: number;
}

const finiteOr = (value: number | undefined, fallback: number): number =>
    typeof value === 'number' && Number.isFinite(value) ? value : fallback;

/** Retorna apenas heróis vivos e aptos a lutar. */
export const getLivingCombatHeroes = (heroes: Hero[] | null | undefined): Hero[] => {
    if (!Array.isArray(heroes)) return [];
    return heroes.filter(h =>
        Boolean(h) &&
        !h.isDead &&
        h.unlocked !== false &&
        (h.assignment === undefined || h.assignment === 'combat') &&
        (h.stats?.hp === undefined || h.stats.hp > 0)
    );
};

/** Calcula o poder total da party somando apenas heróis vivos. */
export const calculatePartyPower = (
    heroes: Hero[] | null | undefined,
    heroPowerFn: (hero: Hero) => number = calculateHeroPower
): number => {
    const living = getLivingCombatHeroes(heroes);
    if (living.length === 0) return 0;

    return living.reduce((sum, hero) => {
        const value = heroPowerFn(hero);
        return sum + (Number.isFinite(value) && value > 0 ? value : 0);
    }, 0);
};

/** Calcula o DPS efetivo da party considerando multiplicador global, velocidade e bônus de fusão. */
export const calculatePartyDps = (params: {
    heroes: Hero[] | null | undefined;
    pets?: Pet[] | null;
    damageMult?: number;
    fusion?: FusionCombatModifiers;
    attackSpeedBonus?: number;
    heroPowerFn?: (hero: Hero) => number;
}): number => {
    const living = getLivingCombatHeroes(params.heroes);
    if (living.length === 0) return 0;

    const basePower = calculatePartyPower(living, params.heroPowerFn);
    const damageMult = Math.max(0, finiteOr(params.damageMult, 1));
    const speedBonus = Math.min(
        3.0,
        Math.max(0, finiteOr(params.attackSpeedBonus, 0) + finiteOr(params.fusion?.attackSpeedBonus, 0))
    );
    const auraMult = 1 + Math.max(0, finiteOr(params.fusion?.petAuraDamage, 0));
    const petDps = calculatePetDpsBonus(params.pets);

    const dps = basePower * damageMult * (1 + speedBonus) * auraMult + petDps;
    return Number.isFinite(dps) && dps > 0 ? dps : 0;
};

/** Bônus passivo de DPS vindo de pets vivos alocados no combate. */
export const calculatePetDpsBonus = (pets: Pet[] | null | undefined): number => {
    if (!Array.isArray(pets)) return 0;
    return pets
        .filter(p => Boolean(p) && !p.isDead && (!p.assignment || p.assignment === 'combat'))
        .reduce((sum, pet) => sum + Math.max(0, finiteOr(pet.level, 0)) * 5, 0);
};

/** Calcula a duração do tick de combate em ms com base em gameSpeed e attackSpeedBonus. */
export const calculateTurnTickMs = (
    gameSpeed: number = 1,
    attackSpeedBonus: number = 0
): number => {
    const safeSpeed = Math.max(0.1, finiteOr(gameSpeed, 1));
    const safeBonus = Math.min(0.9, Math.max(0, finiteOr(attackSpeedBonus, 0)));
    return Math.max(MIN_TURN_TICK_MS, (BASE_TURN_TICK_MS / safeSpeed) * (1 - safeBonus));
};

/** Atualiza o medidor de Ultimate: reseta após disparar em 100, caso contrário soma +5 até o teto. */
export const nextUltimateCharge = (currentCharge: number, chargeMult: number = 1): { isUltimate: boolean; nextCharge: number } => {
    const safeCharge = Math.max(0, Math.min(ULTIMATE_CHARGE_MAX, finiteOr(currentCharge, 0)));
    if (safeCharge >= ULTIMATE_CHARGE_MAX) {
        return { isUltimate: true, nextCharge: 0 };
    }
    return {
        isUltimate: false,
        nextCharge: Math.min(ULTIMATE_CHARGE_MAX, safeCharge + ULTIMATE_CHARGE_PER_TURN * chargeMult)
    };
};

/** Calcula recompensas de ouro e XP ao derrotar um boss (incluindo `bossGoldBonus` de `fusion`). */
export const calculateBossRewards = (params: {
    bossLevel: number;
    finalGoldMult?: number;
    finalXpMult?: number;
    moraleXpMult?: number;
    fusion?: FusionCombatModifiers;
}): { goldGain: number; xpGain: number } => {
    const safeLevel = Math.max(1, Math.floor(finiteOr(params.bossLevel, 1)));
    const baseGoldMult = Math.max(0, finiteOr(params.finalGoldMult, 1));
    const fusionGoldMult = 1 + Math.max(0, finiteOr(params.fusion?.bossGoldBonus, 0));
    const xpMult = Math.max(0, finiteOr(params.finalXpMult, 1));
    const moraleMult = Math.max(0, finiteOr(params.moraleXpMult, 1));

    const goldGain = Math.max(0, Math.floor(safeLevel * 50 * baseGoldMult * fusionGoldMult));
    const xpGain = Math.max(0, Math.floor(safeLevel * 10 * xpMult * moraleMult));

    return { goldGain, xpGain };
};

/** Avança um timer regressivo discreto em segundos inteiros. */
export const tickCountdownTimer = (active: boolean, currentSeconds: number, stepSeconds: number = 1): {
    nextSeconds: number;
    expired: boolean;
} => {
    const safeCurrent = Math.max(0, finiteOr(currentSeconds, 0));
    if (!active) return { nextSeconds: safeCurrent, expired: false };

    const safeStep = Math.max(0, finiteOr(stepSeconds, 1));
    if (safeCurrent <= safeStep) {
        return { nextSeconds: 0, expired: true };
    }
    return { nextSeconds: safeCurrent - safeStep, expired: false };
};

/** Avança os timers de boss, congelamento, masmorra e vazio em um único cálculo puro. */
export const tickCombatTimers = (
    state: CombatTimersState,
    deltaSeconds: number,
    isTower: boolean = false
): CombatTimersTickResult => {
    const safeDelta = Math.max(0, finiteOr(deltaSeconds, 0));
    const currentBossTimer = Math.max(0, finiteOr(state.bossTimerSeconds, DEFAULT_BOSS_TIMER_SECONDS));
    const currentFrozen = Math.max(0, finiteOr(state.bossFrozenSeconds, 0));

    let bossTimerSeconds = currentBossTimer;
    let bossFrozenSeconds = currentFrozen;
    let bossTimerExpired = false;

    if (currentFrozen > 0) {
        bossFrozenSeconds = Math.max(0, currentFrozen - safeDelta);
    } else {
        const nextBoss = currentBossTimer - safeDelta;
        if (nextBoss <= 0 && !isTower) {
            bossTimerSeconds = DEFAULT_BOSS_TIMER_SECONDS;
            bossTimerExpired = true;
        } else {
            bossTimerSeconds = Math.max(0, nextBoss);
        }
    }

    const dungeon = tickCountdownTimer(state.dungeonActive, state.dungeonTimerSeconds, 1);
    const voidState = tickCountdownTimer(state.voidActive, state.voidTimerSeconds, 1);

    return {
        bossTimerSeconds,
        bossFrozenSeconds,
        bossTimerExpired,
        dungeonTimerSeconds: dungeon.nextSeconds,
        dungeonExpired: dungeon.expired,
        voidTimerSeconds: voidState.nextSeconds,
        voidExpired: voidState.expired
    };
};

/** Suaviza o histórico exponencial de fontes de dano (heróis, reações, pets). */
export const smoothDamageSources = (
    previous: DamageSources,
    current: DamageSources | undefined
): DamageSources => {
    if (!current) return previous;
    return {
        heroes: finiteOr(previous.heroes, 0) * DAMAGE_SOURCE_SMOOTHING + finiteOr(current.heroes, 0),
        reactions: finiteOr(previous.reactions, 0) * DAMAGE_SOURCE_SMOOTHING + finiteOr(current.reactions, 0),
        pets: finiteOr(previous.pets, 0) * DAMAGE_SOURCE_SMOOTHING + finiteOr(current.pets, 0)
    };
};

const createEmptyTurnResult = (heroes: Hero[]): CombatTurnResult => ({
    totalDmg: 0,
    damageSources: { heroes: 0, reactions: 0, pets: 0 },
    crits: 0,
    events: [],
    updatedHeroes: heroes,
    freezeBossDuration: 0,
    healOverTime: undefined
});

/**
 * Executa um turno puro de combate delegando o cálculo de dano ao motor (`processCombatTurn`).
 * Trata com segurança party vazia/morta, valores inválidos e aplicação de `fusion`.
 */
export const executeCombatTurn = (
    input: CombatTurnInput,
    options: CombatLoopOptions = {}
): CombatTurnExecutionSummary => {
    const processTurnFn = options.processTurnFn ?? engineProcessCombatTurn;
    const generateLootFn = options.generateLootFn ?? engineGenerateLoot;
    const rng = options.rng ?? Math.random;
    const bossLootChance = finiteOr(options.bossLootChance, BOSS_LOOT_DROP_CHANCE);

    const tickMs = Math.max(MIN_TURN_TICK_MS, finiteOr(input.tickMs, BASE_TURN_TICK_MS));
    const livingHeroes = getLivingCombatHeroes(input.heroes);
    const hasValidBoss = Boolean(input.boss && input.boss.stats && Number.isFinite(input.boss.stats.hp));

    if (!hasValidBoss) {
        return {
            skipped: true,
            reason: 'invalid_boss',
            isUltimate: false,
            nextUltimateCharge: Math.max(0, Math.min(ULTIMATE_CHARGE_MAX, finiteOr(input.ultimateCharge, 0))),
            tickMs,
            totalDmg: 0,
            petDpsBonus: 0,
            bossDefeated: false,
            remainingBossHp: 0,
            goldGain: 0,
            xpGain: 0,
            lootItem: null,
            events: [],
            freezeBossDuration: 0,
            rawResult: createEmptyTurnResult(input.heroes ?? [])
        };
    }

    if (livingHeroes.length === 0) {
        return {
            skipped: true,
            reason: 'empty_or_dead_party',
            isUltimate: false,
            nextUltimateCharge: Math.max(0, Math.min(ULTIMATE_CHARGE_MAX, finiteOr(input.ultimateCharge, 0))),
            tickMs,
            totalDmg: 0,
            petDpsBonus: 0,
            bossDefeated: false,
            remainingBossHp: Math.max(0, input.boss.stats.hp),
            goldGain: 0,
            xpGain: 0,
            lootItem: null,
            events: [],
            freezeBossDuration: 0,
            rawResult: createEmptyTurnResult(input.heroes ?? [])
        };
    }

    const { isUltimate, nextCharge } = nextUltimateCharge(input.ultimateCharge);
    const safeDamageMult = Math.max(0, finiteOr(input.damageMult, 1));
    const safeCritChance = Math.max(0, Math.min(1, finiteOr(input.critChance, 0.1)));
    const safeDefenseMult = Math.max(0, finiteOr(input.defenseMult, 1));

    const rawResult = processTurnFn(
        livingHeroes,
        input.boss,
        safeDamageMult,
        safeCritChance,
        isUltimate,
        input.pets ?? [],
        tickMs,
        safeDefenseMult,
        input.activeSynergies ?? [],
        input.riftRestriction,
        input.mutator,
        input.weather,
        finiteOr(input.divinity, 0),
        input.bonds,
        input.monumentEffects,
        input.equippedRelics ?? [],
        input.activeGlobalSynergyIds ?? [],
        Math.max(1, Math.floor(finiteOr(input.backroomsFloor, 1))),
        Boolean(input.isBackroomsUnlocked),
        finiteOr(input.divineSmiteHealExtension, 0),
        input.fusion,
        input.vitalityByHero
    );

    const safeTotalDmg = Math.max(0, finiteOr(rawResult.totalDmg, 0));
    const petDpsBonus = calculatePetDpsBonus(input.pets);
    const bossHp = Math.max(0, finiteOr(input.boss.stats.hp, 0));
    const bossDefeated = bossHp > 0 && safeTotalDmg >= bossHp;
    const remainingBossHp = bossDefeated ? 0 : Math.max(0, bossHp - safeTotalDmg);

    let goldGain = 0;
    let xpGain = 0;
    let lootItem: Item | null = null;

    if (bossDefeated) {
        const rewards = calculateBossRewards({
            bossLevel: input.isTower ? (input.towerFloor ?? input.boss.level) : input.boss.level,
            finalGoldMult: input.finalGoldMult,
            finalXpMult: input.finalXpMult,
            moraleXpMult: input.moraleXpMult,
            fusion: input.fusion
        });
        goldGain = rewards.goldGain;
        xpGain = rewards.xpGain;

        if (rng() < bossLootChance) {
            lootItem = generateLootFn(Math.max(1, Math.floor(finiteOr(input.boss.level, 1))));
        }
    }

    return {
        skipped: false,
        isUltimate,
        nextUltimateCharge: nextCharge,
        tickMs,
        totalDmg: safeTotalDmg,
        petDpsBonus,
        bossDefeated,
        remainingBossHp,
        goldGain,
        xpGain,
        lootItem,
        events: Array.isArray(rawResult.events) ? rawResult.events : [],
        freezeBossDuration: Math.max(0, finiteOr(rawResult.freezeBossDuration, 0)),
        damageSources: rawResult.damageSources,
        rawResult
    };
};

/**
 * Executa um callback externo com isolamento de erro para que exceções
 * em listeners nunca quebrem o loop principal de combate.
 */
const safeInvokeCallback = (
    fn: (() => void) | undefined,
    label: string,
    addLog: (message: string, type?: LogEntry['type']) => void
): void => {
    if (typeof fn !== 'function') return;
    try {
        fn();
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        addLog(`❌ Erro no callback ${label}: ${message}`, 'error');
    }
};

/**
 * Hook dedicado ao loop de combate (turno, DPS/poder, timers de boss/dungeon/void,
 * `fusion` modifiers, `ultimateCharge` e disparo seguro de callbacks).
 * Segue o mesmo padrão de DI via `ctx` e `options` de `useTownEconomy` e `useFusionLoops`.
 */
export function useCombatLoop(ctx: CombatLoopContext, options: CombatLoopOptions = {}) {
    const ctxRef = useRef(ctx);
    const optionsRef = useRef(options);

    useEffect(() => {
        ctxRef.current = ctx;
        optionsRef.current = options;
    });

    const [bossTimer, setBossTimer] = useState<number>(DEFAULT_BOSS_TIMER_SECONDS);
    const bossTimerRef = useRef<number>(DEFAULT_BOSS_TIMER_SECONDS);

    const [bossFrozenTimeRemaining, setBossFrozenTimeRemaining] = useState<number>(0);
    const bossFrozenTimeRemainingRef = useRef<number>(0);

    const damageAccumulatorRef = useRef<number>(0);
    const damageSourcesRef = useRef<DamageSources>({ heroes: 0, reactions: 0, pets: 0 });

    const resetBossTimer = useCallback((seconds: number = DEFAULT_BOSS_TIMER_SECONDS) => {
        const safeSeconds = Math.max(1, Math.floor(finiteOr(seconds, DEFAULT_BOSS_TIMER_SECONDS)));
        bossTimerRef.current = safeSeconds;
        setBossTimer(safeSeconds);
    }, []);

    const tickTimers = useCallback((deltaSeconds: number = 1): CombatTimersTickResult => {
        const c = ctxRef.current;
        const isTower = Boolean(c.tower?.active);
        const result = tickCombatTimers(
            {
                bossTimerSeconds: bossTimerRef.current,
                bossFrozenSeconds: bossFrozenTimeRemainingRef.current,
                dungeonActive: Boolean(c.dungeonActive),
                dungeonTimerSeconds: c.dungeonTimer ?? 0,
                voidActive: Boolean(c.voidActive),
                voidTimerSeconds: c.voidTimer ?? 0
            },
            deltaSeconds,
            isTower
        );

        bossFrozenTimeRemainingRef.current = result.bossFrozenSeconds;
        setBossFrozenTimeRemaining(result.bossFrozenSeconds);

        bossTimerRef.current = result.bossTimerSeconds;
        setBossTimer(Math.ceil(result.bossTimerSeconds));

        if (result.bossTimerExpired) {
            c.addLog(`⏱️ Tentativa falhou! O ${c.boss.name} ainda está vivo. Nova tentativa de ${DEFAULT_BOSS_TIMER_SECONDS}s!`, 'danger');
        }

        if (c.dungeonActive) {
            c.setDungeonTimer?.(result.dungeonTimerSeconds);
            if (result.dungeonExpired) {
                safeInvokeCallback(c.onDungeonExpired, 'onDungeonExpired', c.addLog);
            }
        }

        if (c.voidActive) {
            c.setVoidTimer?.(result.voidTimerSeconds);
            if (result.voidExpired) {
                c.setVoidActive?.(false);
                c.setVoidMatter?.(m => m + 1);
                c.addLog('Distorção do Vazio dissipada! +1 Matéria do Vazio obtida.', 'achievement');
                safeInvokeCallback(c.onVoidExpired, 'onVoidExpired', c.addLog);
            }
        }

        return result;
    }, []);

    const runCombatTurn = useCallback((): CombatTurnExecutionSummary => {
        const c = ctxRef.current;
        const opts = optionsRef.current;
        const isTower = Boolean(c.tower?.active && c.towerBoss);
        const targetBoss = isTower && c.towerBoss ? c.towerBoss : c.boss;
        const fusion = c.globalMods?.combat?.fusion;
        const attackSpeedBonus =
            (c.activeSynergies ?? [])
                .filter(s => s.type === 'attackSpeed')
                .reduce((acc, s) => acc + finiteOr(s.value, 0), 0);

        const tickMs = calculateTurnTickMs(c.gameSpeed ?? 1, attackSpeedBonus);
        const avatarCritBonus = finiteOr(c.globalMods?.combat?.avatar?.critChanceBonus, 0);

        const summary = executeCombatTurn(
            {
                heroes: c.heroes,
                boss: targetBoss,
                damageMult: c.damageMult,
                critChance: finiteOr(c.critChance, 0.1) + avatarCritBonus,
                ultimateCharge: c.ultimateCharge,
                pets: c.pets,
                tickMs,
                activeSynergies: c.activeSynergies,
                riftRestriction: c.riftRestriction,
                mutator: c.mutator,
                weather: c.weather,
                divinity: c.divinity,
                bonds: c.bonds,
                monumentEffects: c.monumentEffects,
                equippedRelics: c.equippedRelics,
                activeGlobalSynergyIds: c.activeGlobalSynergyIds,
                backroomsFloor: c.backroomsFloor,
                isBackroomsUnlocked: c.isBackroomsUnlocked,
                divineSmiteHealExtension: c.globalMods?.industry?.divineSmiteHealExtension ?? 0,
                fusion,
                vitalityByHero: c.vitalityByHero,
                isTower,
                towerFloor: c.tower?.floor,
                finalGoldMult: c.finalGoldMult,
                finalXpMult: c.finalXpMult,
                moraleXpMult: c.moraleXpMult
            },
            opts
        );

        if (summary.skipped) {
            return summary;
        }

        if (summary.freezeBossDuration > 0) {
            bossFrozenTimeRemainingRef.current = summary.freezeBossDuration;
            setBossFrozenTimeRemaining(summary.freezeBossDuration);
        }

        damageAccumulatorRef.current += summary.totalDmg;
        if (summary.petDpsBonus > 0) {
            damageAccumulatorRef.current += summary.petDpsBonus * (summary.tickMs / 1000);
        }

        if (summary.damageSources) {
            damageSourcesRef.current = smoothDamageSources(damageSourcesRef.current, summary.damageSources);
        }

        if (summary.events.length > 0) {
            c.setCombatEvents?.(prev => [...prev, ...summary.events].slice(-5));
        }

        ctxRef.current = { ...c, ultimateCharge: summary.nextUltimateCharge };
        c.setUltimateCharge(summary.nextUltimateCharge);

        if (summary.bossDefeated) {
            c.setGold(g => g + summary.goldGain);
            if (summary.lootItem) {
                const droppedItem = summary.lootItem;
                c.setItems?.(prev => [...prev, droppedItem]);
            }

            if (isTower && c.tower) {
                const clearedFloor = c.tower.floor;
                const nextFloor = clearedFloor + 1;
                const nextBoss = opts.getNextBossFn?.(nextFloor, 'tower');
                c.setTower?.(prev => ({
                    ...prev,
                    floor: nextFloor,
                    maxFloor: Math.max(prev.maxFloor, nextFloor)
                }));
                if (nextBoss) {
                    c.setTowerBoss?.({ ...nextBoss, id: `tower-${nextFloor}` });
                }
                c.addLog(
                    `Torre Andar ${clearedFloor} Concluído! Heróis ganharam ${summary.xpGain} XP.`,
                    'success'
                );
                safeInvokeCallback(
                    () => c.onTowerFloorCleared?.({
                        clearedFloor,
                        nextFloor,
                        boss: targetBoss,
                        goldGain: summary.goldGain,
                        xpGain: summary.xpGain,
                        lootItem: summary.lootItem
                    }),
                    'onTowerFloorCleared',
                    c.addLog
                );
            } else {
                const nextBoss = opts.getNextBossFn?.(targetBoss.level + 1, 'normal');
                if (nextBoss) {
                    c.setBoss(prev => ({ ...prev, ...nextBoss }));
                }
                c.addLog(
                    `Boss ${targetBoss.name} Derrotado! Heróis ganharam ${summary.xpGain} XP.`,
                    'success'
                );
            }

            resetBossTimer(DEFAULT_BOSS_TIMER_SECONDS);

            safeInvokeCallback(
                () => c.onBossDefeated?.({
                    boss: targetBoss,
                    isTower,
                    goldGain: summary.goldGain,
                    xpGain: summary.xpGain,
                    lootItem: summary.lootItem,
                    totalDmg: summary.totalDmg
                }),
                'onBossDefeated',
                c.addLog
            );
        } else {
            if (isTower) {
                c.setTowerBoss?.(prev => ({
                    ...prev,
                    stats: { ...prev.stats, hp: Math.max(0, prev.stats.hp - summary.totalDmg) }
                }));
            } else {
                c.setBoss(prev => ({
                    ...prev,
                    stats: { ...prev.stats, hp: Math.max(0, prev.stats.hp - summary.totalDmg) }
                }));
            }
            tickTimers(summary.tickMs / 1000);
        }

        return summary;
    }, [resetBossTimer, tickTimers]);

    return {
        bossTimer,
        setBossTimer,
        bossTimerRef,
        bossFrozenTimeRemaining,
        bossFrozenTimeRemainingRef,
        damageAccumulatorRef,
        damageSourcesRef,
        resetBossTimer,
        tickTimers,
        runCombatTurn
    };
}

export type CombatLoop = ReturnType<typeof useCombatLoop>;
