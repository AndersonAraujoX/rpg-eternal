import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
    useCombatLoop,
    executeCombatTurn,
    calculatePartyPower,
    calculatePartyDps,
    calculatePetDpsBonus,
    calculateTurnTickMs,
    calculateBossRewards,
    getLivingCombatHeroes,
    nextUltimateCharge,
    tickCombatTimers,
    smoothDamageSources,
    DEFAULT_BOSS_TIMER_SECONDS,
    ULTIMATE_CHARGE_MAX,
    ULTIMATE_CHARGE_PER_TURN,
    type CombatLoopContext,
    type CombatLoopOptions,
    type CombatTurnResult
} from '../../hooks/useCombatLoop';
import type { Boss, Hero, Item, Pet } from '../../engine/types';
import type { FusionCombatModifiers } from '../../engine/modifiersManager';
import type { CursedRelic } from '../../engine/cursedRelics';

const makeHero = (overrides: Partial<Hero> = {}): Hero => ({
    id: 'h1',
    name: 'Aragorn',
    class: 'warrior',
    level: 10,
    xp: 0,
    maxXp: 100,
    unlocked: true,
    isDead: false,
    assignment: 'combat',
    element: 'fire',
    rarity: 'rare',
    emoji: '⚔️',
    fatigue: 0,
    stats: {
        hp: 500,
        maxHp: 500,
        mp: 100,
        maxMp: 100,
        attack: 120,
        defense: 40,
        magic: 20,
        speed: 10
    },
    ...overrides
} as Hero);

const makeBoss = (overrides: Partial<Boss> = {}): Boss => ({
    id: 'boss-1',
    name: 'Dragão Ancião',
    level: 5,
    emoji: '🐉',
    isDead: false,
    element: 'nature',
    stats: {
        hp: 1000,
        maxHp: 1000,
        mp: 0,
        maxMp: 0,
        attack: 30,
        defense: 10,
        magic: 0,
        speed: 8
    },
    ...overrides
} as Boss);

const makePet = (overrides: Partial<Pet> = {}): Pet => ({
    id: 'p1',
    name: 'Fênix',
    level: 4,
    isDead: false,
    assignment: 'combat',
    bonus: '+10% Attack',
    emoji: '🔥',
    ...overrides
} as Pet);

const makeItem = (overrides: Partial<Item> = {}): Item => ({
    id: 'item-1',
    name: 'Espada Épica',
    type: 'weapon',
    rarity: 'epic',
    value: 500,
    emoji: '🗡️',
    ...overrides
} as Item);

const makeCursedRelic = (overrides: Partial<CursedRelic> = {}): CursedRelic => ({
    id: 'cursed-1',
    name: 'Cálice Sombrio',
    icon: '🍷',
    description: '+50% dano, -20% HP máximo',
    attackBonus: 0.5,
    hpPenalty: 0.2,
    isPurified: false,
    ...overrides
} as CursedRelic);

const makeFusionMods = (overrides: Partial<FusionCombatModifiers> = {}): FusionCombatModifiers => ({
    freezeImmune: true,
    attackSpeedBonus: 0.25,
    critDamageBonus: 0.4,
    cookingRegen: 0.05,
    petRegen: 0.03,
    petLifesteal: 0.04,
    petAuraDamage: 0.3,
    bossGoldBonus: 0.5,
    reactionMult: 1.5,
    cursedRelics: [makeCursedRelic()],
    ...overrides
});

const makeTurnResult = (overrides: Partial<CombatTurnResult> = {}): CombatTurnResult => ({
    totalDmg: 250,
    damageSources: { heroes: 180, reactions: 50, pets: 20 },
    crits: 1,
    events: [],
    updatedHeroes: [makeHero()],
    freezeBossDuration: 0,
    healOverTime: undefined,
    ...overrides
});

const applyUpdater = <T,>(mockFn: ReturnType<typeof vi.fn>, initial: T, callIndex = 0): T => {
    const arg = mockFn.mock.calls[callIndex][0];
    return typeof arg === 'function' ? (arg as (prev: T) => T)(initial) : arg;
};

const makeContext = (overrides: Partial<CombatLoopContext> = {}) => {
    const setBoss = vi.fn();
    const setTowerBoss = vi.fn();
    const setTower = vi.fn();
    const setUltimateCharge = vi.fn();
    const setGold = vi.fn();
    const setCombatEvents = vi.fn();
    const setItems = vi.fn();
    const setDungeonTimer = vi.fn();
    const setVoidTimer = vi.fn();
    const setVoidActive = vi.fn();
    const setVoidMatter = vi.fn();
    const onBossDefeated = vi.fn();
    const onTowerFloorCleared = vi.fn();
    const onDungeonExpired = vi.fn();
    const onVoidExpired = vi.fn();
    const addLog = vi.fn();

    const ctx: CombatLoopContext = {
        heroes: [makeHero()],
        pets: [makePet()],
        boss: makeBoss(),
        ultimateCharge: 20,
        damageMult: 2,
        critChance: 0.1,
        gameSpeed: 1,
        activeSynergies: [],
        finalGoldMult: 1,
        finalXpMult: 1,
        moraleXpMult: 1,
        setBoss,
        setTowerBoss,
        setTower,
        setUltimateCharge,
        setGold,
        setCombatEvents,
        setItems,
        setDungeonTimer,
        setVoidTimer,
        setVoidActive,
        setVoidMatter,
        onBossDefeated,
        onTowerFloorCleared,
        onDungeonExpired,
        onVoidExpired,
        addLog,
        ...overrides
    };

    return {
        ctx,
        setBoss,
        setTowerBoss,
        setTower,
        setUltimateCharge,
        setGold,
        setCombatEvents,
        setItems,
        setDungeonTimer,
        setVoidTimer,
        setVoidActive,
        setVoidMatter,
        onBossDefeated,
        onTowerFloorCleared,
        onDungeonExpired,
        onVoidExpired,
        addLog
    };
};

describe('useCombatLoop helpers', () => {
    it('getLivingCombatHeroes deve filtrar mortos, bloqueados e fora de combate', () => {
        // Arrange
        const heroes = [
            makeHero({ id: 'alive' }),
            makeHero({ id: 'dead', isDead: true }),
            makeHero({ id: 'zeroHp', stats: { ...makeHero().stats, hp: 0 } }),
            makeHero({ id: 'locked', unlocked: false }),
            makeHero({ id: 'miner', assignment: 'mining' })
        ];

        // Act
        const living = getLivingCombatHeroes(heroes);

        // Assert
        expect(living.map(h => h.id)).toEqual(['alive']);
        expect(getLivingCombatHeroes(null)).toEqual([]);
        expect(getLivingCombatHeroes([])).toEqual([]);
    });

    it('calculatePartyPower e calculatePartyDps devem aplicar fusion e retornar 0 para party vazia ou morta', () => {
        // Arrange
        const heroes = [makeHero({ id: 'h1' })];
        const pets = [makePet({ level: 4 }), makePet({ id: 'p2', level: 10, isDead: true })];
        const fusion = makeFusionMods({ attackSpeedBonus: 0.5, petAuraDamage: 0.2 });
        const fixedHeroPower = vi.fn(() => 100);

        // Act
        const power = calculatePartyPower(heroes, fixedHeroPower);
        const dps = calculatePartyDps({
            heroes,
            pets,
            damageMult: 2,
            fusion,
            heroPowerFn: fixedHeroPower
        });
        const emptyDps = calculatePartyDps({ heroes: [], pets, damageMult: 2, fusion });
        const deadDps = calculatePartyDps({
            heroes: [makeHero({ isDead: true })],
            pets,
            damageMult: 2,
            fusion
        });

        // Assert
        expect(power).toBe(100);
        // 100 * 2 * (1 + 0.5) * (1 + 0.2) + (4 * 5) = 360 + 20 = 380
        expect(dps).toBeCloseTo(380, 5);
        expect(calculatePetDpsBonus(pets)).toBe(20);
        expect(emptyDps).toBe(0);
        expect(deadDps).toBe(0);
    });

    it('calculateTurnTickMs deve respeitar piso mínimo e tratar valores inválidos', () => {
        // Arrange / Act / Assert
        expect(calculateTurnTickMs(1, 0)).toBe(1000);
        expect(calculateTurnTickMs(2, 0.25)).toBe(375);
        expect(calculateTurnTickMs(100, 0.9)).toBe(100);
        expect(calculateTurnTickMs(Number.NaN, -5)).toBe(1000);
    });

    it('nextUltimateCharge deve incrementar até 100 e disparar/resetar ao atingir o limite', () => {
        // Arrange / Act
        const charging = nextUltimateCharge(20);
        const capping = nextUltimateCharge(98);
        const firing = nextUltimateCharge(ULTIMATE_CHARGE_MAX);
        const invalid = nextUltimateCharge(Number.NaN);

        // Assert
        expect(charging).toEqual({ isUltimate: false, nextCharge: 20 + ULTIMATE_CHARGE_PER_TURN });
        expect(capping).toEqual({ isUltimate: false, nextCharge: ULTIMATE_CHARGE_MAX });
        expect(firing).toEqual({ isUltimate: true, nextCharge: 0 });
        expect(invalid).toEqual({ isUltimate: false, nextCharge: ULTIMATE_CHARGE_PER_TURN });
    });

    it('calculateBossRewards deve aplicar bossGoldBonus da fusão e sanitizar entradas', () => {
        // Arrange
        const fusion = makeFusionMods({ bossGoldBonus: 0.5 });

        // Act
        const rewards = calculateBossRewards({
            bossLevel: 10,
            finalGoldMult: 2,
            finalXpMult: 1.5,
            moraleXpMult: 1.2,
            fusion
        });
        const invalidRewards = calculateBossRewards({
            bossLevel: -3,
            finalGoldMult: Number.NaN,
            finalXpMult: Number.POSITIVE_INFINITY
        });

        // Assert
        // gold: 10 * 50 * 2 * (1 + 0.5) = 1500
        expect(rewards.goldGain).toBe(1500);
        // xp: 10 * 10 * 1.5 * 1.2 = 180
        expect(rewards.xpGain).toBe(180);
        expect(invalidRewards.goldGain).toBe(50);
        expect(invalidRewards.xpGain).toBe(10);
    });

    it('tickCombatTimers deve pausar timer quando congelado e expirar boss/dungeon/void corretamente', () => {
        // Arrange
        const frozenState = {
            bossTimerSeconds: 40,
            bossFrozenSeconds: 3,
            dungeonActive: true,
            dungeonTimerSeconds: 1,
            voidActive: true,
            voidTimerSeconds: 1
        };
        const expiringBossState = {
            bossTimerSeconds: 1,
            bossFrozenSeconds: 0,
            dungeonActive: false,
            dungeonTimerSeconds: 10,
            voidActive: false,
            voidTimerSeconds: 10
        };

        // Act
        const frozenResult = tickCombatTimers(frozenState, 1, false);
        const expiredResult = tickCombatTimers(expiringBossState, 1, false);
        const towerResult = tickCombatTimers(expiringBossState, 1, true);

        // Assert
        expect(frozenResult.bossTimerSeconds).toBe(40);
        expect(frozenResult.bossFrozenSeconds).toBe(2);
        expect(frozenResult.dungeonExpired).toBe(true);
        expect(frozenResult.voidExpired).toBe(true);

        expect(expiredResult.bossTimerExpired).toBe(true);
        expect(expiredResult.bossTimerSeconds).toBe(DEFAULT_BOSS_TIMER_SECONDS);

        expect(towerResult.bossTimerExpired).toBe(false);
        expect(towerResult.bossTimerSeconds).toBe(0);
    });

    it('smoothDamageSources deve aplicar suavização exponencial e preservar anterior se undefined', () => {
        // Arrange
        const prev = { heroes: 100, reactions: 20, pets: 10 };

        // Act
        const smoothed = smoothDamageSources(prev, { heroes: 50, reactions: 10, pets: 5 });
        const unchanged = smoothDamageSources(prev, undefined);

        // Assert
        expect(smoothed.heroes).toBeCloseTo(145, 5);
        expect(smoothed.reactions).toBeCloseTo(29, 5);
        expect(smoothed.pets).toBeCloseTo(14.5, 5);
        expect(unchanged).toEqual(prev);
    });
});

describe('executeCombatTurn', () => {
    it('deve executar turno normal com dano e atualização de ultimateCharge', () => {
        // Arrange
        const processTurnFn = vi.fn(() => makeTurnResult({ totalDmg: 300 }));
        const generateLootFn = vi.fn(() => makeItem());

        // Act
        const summary = executeCombatTurn(
            {
                heroes: [makeHero()],
                boss: makeBoss({ stats: { ...makeBoss().stats, hp: 1000 } }),
                damageMult: 2,
                ultimateCharge: 40,
                pets: [makePet({ level: 3 })]
            },
            { processTurnFn, generateLootFn }
        );

        // Assert
        expect(summary.skipped).toBe(false);
        expect(summary.totalDmg).toBe(300);
        expect(summary.remainingBossHp).toBe(700);
        expect(summary.bossDefeated).toBe(false);
        expect(summary.nextUltimateCharge).toBe(45);
        expect(summary.petDpsBonus).toBe(15);
        expect(summary.lootItem).toBeNull();
        expect(generateLootFn).not.toHaveBeenCalled();
    });

    it('deve pular turno quando party estiver vazia ou morta ou boss for inválido', () => {
        // Arrange
        const processTurnFn = vi.fn();

        // Act
        const emptyParty = executeCombatTurn(
            { heroes: [], boss: makeBoss(), damageMult: 1, ultimateCharge: 10 },
            { processTurnFn }
        );
        const deadParty = executeCombatTurn(
            { heroes: [makeHero({ isDead: true })], boss: makeBoss(), damageMult: 1, ultimateCharge: 10 },
            { processTurnFn }
        );
        const invalidBoss = executeCombatTurn(
            {
                heroes: [makeHero()],
                boss: makeBoss({ stats: { ...makeBoss().stats, hp: Number.NaN } }),
                damageMult: 1,
                ultimateCharge: 10
            },
            { processTurnFn }
        );

        // Assert
        expect(emptyParty.skipped).toBe(true);
        expect(emptyParty.reason).toBe('empty_or_dead_party');
        expect(deadParty.skipped).toBe(true);
        expect(deadParty.reason).toBe('empty_or_dead_party');
        expect(invalidBoss.skipped).toBe(true);
        expect(invalidBoss.reason).toBe('invalid_boss');
        expect(processTurnFn).not.toHaveBeenCalled();
    });

    it('deve encaminhar fusion (Culinária + Relíquia Amaldiçoada + Pets) e aplicar bossGoldBonus no abate', () => {
        // Arrange
        const fusion = makeFusionMods({
            cookingRegen: 0.08,
            petAuraDamage: 0.4,
            bossGoldBonus: 1.0,
            cursedRelics: [makeCursedRelic({ id: 'cursed-blade' })]
        });
        const droppedLoot = makeItem({ id: 'epic-drop' });
        const processTurnFn = vi.fn(() => makeTurnResult({ totalDmg: 1500 }));
        const generateLootFn = vi.fn(() => droppedLoot);

        // Act
        const summary = executeCombatTurn(
            {
                heroes: [makeHero()],
                boss: makeBoss({ level: 4, stats: { ...makeBoss().stats, hp: 1000 } }),
                damageMult: 3,
                ultimateCharge: 100,
                fusion,
                finalGoldMult: 1
            },
            { processTurnFn, generateLootFn, rng: () => 0.1 }
        );

        // Assert
        expect(processTurnFn).toHaveBeenCalledTimes(1);
        const passedFusion = processTurnFn.mock.calls[0][20];
        expect(passedFusion).toBe(fusion);
        expect(passedFusion?.cursedRelics[0].id).toBe('cursed-blade');
        expect(summary.isUltimate).toBe(true);
        expect(summary.nextUltimateCharge).toBe(0);
        expect(summary.bossDefeated).toBe(true);
        // 4 * 50 * 1 * (1 + 1.0) = 400
        expect(summary.goldGain).toBe(400);
        expect(summary.lootItem).toEqual(droppedLoot);
    });
});

describe('useCombatLoop', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('deve processar turno normal atualizando HP do boss, ultimateCharge e acumulador de dano', () => {
        // Arrange
        const { ctx, setBoss, setUltimateCharge, setCombatEvents, onBossDefeated } = makeContext({
            ultimateCharge: 50
        });
        const options: CombatLoopOptions = {
            processTurnFn: vi.fn(() =>
                makeTurnResult({
                    totalDmg: 250,
                    events: [{ id: 'ev1', type: 'damage', text: '250', x: 50, y: 50 }]
                })
            )
        };
        const { result } = renderHook(() => useCombatLoop(ctx, options));

        // Act
        let summary;
        act(() => {
            summary = result.current.runCombatTurn();
        });

        // Assert
        expect(summary!.bossDefeated).toBe(false);
        expect(applyUpdater<Boss>(setBoss, ctx.boss).stats.hp).toBe(750);
        expect(setUltimateCharge).toHaveBeenCalledWith(55);
        expect(setCombatEvents).toHaveBeenCalledTimes(1);
        expect(result.current.damageAccumulatorRef.current).toBeGreaterThan(250);
        expect(result.current.damageSourcesRef.current.heroes).toBe(180);
        expect(onBossDefeated).not.toHaveBeenCalled();
    });

    it('deve derrotar chefe, conceder ouro/loot, resetar timer e disparar onBossDefeated', () => {
        // Arrange
        const loot = makeItem({ id: 'boss-loot' });
        const nextBoss = makeBoss({ id: 'boss-2', name: 'Hidra', level: 6 });
        const { ctx, setGold, setItems, setBoss, onBossDefeated, addLog } = makeContext({
            boss: makeBoss({ level: 5, stats: { ...makeBoss().stats, hp: 500 } }),
            globalMods: {
                combat: {
                    waterHeroCritDamageBonus: 0,
                    dungeonFirstTickBonus: false,
                    divineRetribution: false,
                    fusion: makeFusionMods({ bossGoldBonus: 0.5 }),
                    avatar: { name: null, title: null, tier: 0, attackBonus: 0, defenseBonus: 0, critChanceBonus: 0 }
                }
            }
        });
        const options: CombatLoopOptions = {
            rng: () => 0.05,
            processTurnFn: vi.fn(() => makeTurnResult({ totalDmg: 900 })),
            generateLootFn: vi.fn(() => loot),
            getNextBossFn: vi.fn(() => nextBoss)
        };
        const { result } = renderHook(() => useCombatLoop(ctx, options));

        // Act
        act(() => {
            result.current.runCombatTurn();
        });

        // Assert
        // 5 * 50 * 1 * (1 + 0.5) = 375
        expect(applyUpdater<number>(setGold, 100)).toBe(475);
        expect(applyUpdater<Item[]>(setItems, [])).toEqual([loot]);
        expect(applyUpdater<Boss>(setBoss, ctx.boss).name).toBe('Hidra');
        expect(result.current.bossTimer).toBe(DEFAULT_BOSS_TIMER_SECONDS);
        expect(onBossDefeated).toHaveBeenCalledWith(
            expect.objectContaining({
                isTower: false,
                goldGain: 375,
                lootItem: loot,
                totalDmg: 900
            })
        );
        expect(addLog).toHaveBeenCalledWith(expect.stringContaining('Dragão Ancião'), 'success');
    });

    it('deve disparar onTowerFloorCleared e onBossDefeated ao concluir andar da torre', () => {
        // Arrange
        const towerBoss = makeBoss({ id: 'tower-3', name: 'Guardião da Torre', level: 3, stats: { ...makeBoss().stats, hp: 100 } });
        const nextTowerBoss = makeBoss({ id: 'tower-4', name: 'Titã da Torre', level: 4 });
        const { ctx, setTower, setTowerBoss, onTowerFloorCleared, onBossDefeated } = makeContext({
            tower: { active: true, floor: 3, maxFloor: 3 },
            towerBoss
        });
        const options: CombatLoopOptions = {
            rng: () => 0.99,
            processTurnFn: vi.fn(() => makeTurnResult({ totalDmg: 500 })),
            getNextBossFn: vi.fn(() => nextTowerBoss)
        };
        const { result } = renderHook(() => useCombatLoop(ctx, options));

        // Act
        act(() => {
            result.current.runCombatTurn();
        });

        // Assert
        expect(applyUpdater(setTower, { active: true, floor: 3, maxFloor: 3 })).toEqual({
            active: true,
            floor: 4,
            maxFloor: 4
        });
        expect(applyUpdater<Boss>(setTowerBoss, towerBoss).id).toBe('tower-4');
        expect(onTowerFloorCleared).toHaveBeenCalledWith(
            expect.objectContaining({ clearedFloor: 3, nextFloor: 4 })
        );
        expect(onBossDefeated).toHaveBeenCalledWith(
            expect.objectContaining({ isTower: true })
        );
    });

    it('deve isolar exceções em callbacks sem quebrar o loop e registrar erro no log', () => {
        // Arrange
        const { ctx, setGold, addLog } = makeContext({
            boss: makeBoss({ stats: { ...makeBoss().stats, hp: 100 } }),
            tower: { active: true, floor: 1, maxFloor: 1 },
            towerBoss: makeBoss({ id: 'tower-1', stats: { ...makeBoss().stats, hp: 100 } }),
            onBossDefeated: vi.fn(() => {
                throw new Error('falha no listener de boss');
            }),
            onTowerFloorCleared: vi.fn(() => {
                throw new Error('falha no listener de torre');
            }),
            dungeonActive: true,
            dungeonTimer: 1,
            onDungeonExpired: vi.fn(() => {
                throw new Error('falha na dungeon');
            }),
            voidActive: true,
            voidTimer: 1,
            onVoidExpired: vi.fn(() => {
                throw new Error('falha no vazio');
            })
        });
        const options: CombatLoopOptions = {
            rng: () => 0.99,
            processTurnFn: vi.fn(() => makeTurnResult({ totalDmg: 500 }))
        };
        const { result } = renderHook(() => useCombatLoop(ctx, options));

        // Act & Assert
        expect(() => {
            act(() => {
                result.current.runCombatTurn();
                result.current.tickTimers(1);
            });
        }).not.toThrow();

        expect(setGold).toHaveBeenCalledTimes(1);
        expect(addLog).toHaveBeenCalledWith(expect.stringContaining('onTowerFloorCleared'), 'error');
        expect(addLog).toHaveBeenCalledWith(expect.stringContaining('onBossDefeated'), 'error');
        expect(addLog).toHaveBeenCalledWith(expect.stringContaining('onDungeonExpired'), 'error');
        expect(addLog).toHaveBeenCalledWith(expect.stringContaining('onVoidExpired'), 'error');
    });

    it('deve não executar dano nem callbacks quando party estiver vazia', () => {
        // Arrange
        const processTurnFn = vi.fn();
        const { ctx, setBoss, setUltimateCharge, onBossDefeated } = makeContext({ heroes: [] });
        const { result } = renderHook(() => useCombatLoop(ctx, { processTurnFn }));

        // Act
        let summary;
        act(() => {
            summary = result.current.runCombatTurn();
        });

        // Assert
        expect(summary!.skipped).toBe(true);
        expect(processTurnFn).not.toHaveBeenCalled();
        expect(setBoss).not.toHaveBeenCalled();
        expect(setUltimateCharge).not.toHaveBeenCalled();
        expect(onBossDefeated).not.toHaveBeenCalled();
    });
});
