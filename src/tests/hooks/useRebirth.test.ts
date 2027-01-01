import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
    buildPostRebirthState,
    calculateRebirthSouls,
    isValidDoctrineId,
    resolveBaseHeroLevel,
    useRebirth,
    type RebirthContext,
    type RebirthOptions
} from '../../hooks/useRebirth';
import type { Achievement, Boss, Building, Hero, Item } from '../../engine/types';
import type { LayerAutomationConfig } from '../../engine/layerAutomation';

const makeBoss = (level: number, overrides: Partial<Boss> = {}): Boss => ({
    id: `boss-${level}`,
    name: 'Rei Slime',
    emoji: '👑',
    type: 'boss',
    level,
    isDead: false,
    element: 'neutral',
    stats: {
        hp: 500,
        maxHp: 500,
        attack: 25,
        defense: 10,
        magic: 5,
        speed: 10
    },
    ...overrides
});

const makeHero = (overrides: Partial<Hero> = {}): Hero => ({
    id: 'hero-1',
    name: 'Aldric',
    class: 'Warrior',
    level: 20,
    xp: 450,
    maxXp: 1000,
    unlocked: true,
    assignment: 'combat',
    emoji: '⚔️',
    stats: {
        hp: 300,
        maxHp: 300,
        attack: 80,
        defense: 40,
        magic: 10,
        speed: 15
    },
    ...overrides
} as Hero);

const makeBuilding = (overrides: Partial<Building> = {}): Building => ({
    id: 'tavern',
    name: 'Taverna',
    description: 'Recruta heróis',
    level: 7,
    maxLevel: 50,
    cost: 12000,
    costScaling: 1.5,
    bonus: '+10% heróis',
    effectValue: 0.1,
    currency: 'gold',
    emoji: '🍺',
    ...overrides
});

const makeItem = (id = 'item-1'): Item => ({
    id,
    name: 'Espada Antiga',
    type: 'weapon',
    rarity: 'rare',
    value: 150,
    emoji: '🗡️'
});

const makeAchievement = (overrides: Partial<Achievement> = {}): Achievement => ({
    id: 'ach-1',
    title: 'Primeiro Passo',
    description: 'Derrote 1 chefe',
    isUnlocked: true,
    ...overrides
} as Achievement);

const makeAutomation = (overrides: Partial<LayerAutomationConfig> = {}): LayerAutomationConfig => ({
    autoGarden: true,
    autoCook: true,
    autoSellSurplus: true,
    defaultSeed: 'moonleaf',
    ...overrides
});

const makeContext = (overrides: Partial<RebirthContext> = {}) => {
    const setSouls = vi.fn();
    const setGold = vi.fn();
    const setBoss = vi.fn();
    const setItems = vi.fn();
    const setHeroes = vi.fn();
    const setBuildings = vi.fn();
    const setPortalConfig = vi.fn();
    const chooseDoctrine = vi.fn();
    const setLayerAutomation = vi.fn();
    const setUnlockedEraAutomations = vi.fn();
    const setStarlightUpgrades = vi.fn();
    const setAchievements = vi.fn();
    const setVoidAscensions = vi.fn();
    const addLog = vi.fn();

    const ctx: RebirthContext = {
        boss: makeBoss(50),
        gold: 99999,
        souls: 10,
        items: [makeItem('sword-1'), makeItem('shield-1')],
        heroes: [
            makeHero({ id: 'hero-1', level: 25, xp: 500, unlocked: true, assignment: 'combat' }),
            makeHero({ id: 'hero-2', level: 18, xp: 200, unlocked: true, assignment: 'mine' })
        ],
        buildings: [
            makeBuilding({ id: 'tavern', level: 8, cost: 15000 }),
            makeBuilding({ id: 'mine', level: 5, cost: 8000 })
        ],
        prestigeNodes: { souls_1: 5, legend_1: 2 },
        backroomsUnlockedTechs: ['clean_fusion'],
        doctrine: 'industrial',
        layerAutomation: makeAutomation(),
        unlockedEraAutomations: ['era_garden', 'era_kitchen'],
        starlightUpgrades: { auto_battle: 3, idle_gold: 2 },
        achievements: [makeAchievement({ id: 'ach-1', isUnlocked: true })],
        voidAscensions: 4,
        setSouls,
        setGold,
        setBoss,
        setItems,
        setHeroes,
        setBuildings,
        setPortalConfig,
        chooseDoctrine,
        setLayerAutomation,
        setUnlockedEraAutomations,
        setStarlightUpgrades,
        setAchievements,
        setVoidAscensions,
        addLog,
        ...overrides
    };

    return {
        ctx,
        mocks: {
            setSouls,
            setGold,
            setBoss,
            setItems,
            setHeroes,
            setBuildings,
            setPortalConfig,
            chooseDoctrine,
            setLayerAutomation,
            setUnlockedEraAutomations,
            setStarlightUpgrades,
            setAchievements,
            setVoidAscensions,
            addLog
        }
    };
};

describe('useRebirth — pure helpers', () => {
    describe('calculateRebirthSouls', () => {
        it('calcula almas corretamente com souls_1 e clean_fusion', () => {
            // Arrange
            const input = {
                bossLevel: 50,
                prestigeNodes: { souls_1: 5 }, // × 2.0
                backroomsUnlockedTechs: ['clean_fusion'] // × 1.2
            };

            // Act
            const souls = calculateRebirthSouls(input);

            // Assert
            // floor(50 / 5) = 10 -> floor(10 * 2.0 * 1.2) = 24
            expect(souls).toBe(24);
        });

        it('retorna 0 no andar inicial (bossLevel 1) sem almas suficientes', () => {
            // Arrange
            const input = {
                bossLevel: 1,
                prestigeNodes: { souls_1: 10 },
                backroomsUnlockedTechs: ['clean_fusion']
            };

            // Act
            const souls = calculateRebirthSouls(input);

            // Assert
            expect(souls).toBe(0);
        });

        it('trata valores inválidos (NaN, negativos, nulos) com segurança', () => {
            // Arrange & Act & Assert
            expect(calculateRebirthSouls({ bossLevel: Number.NaN })).toBe(0);
            expect(calculateRebirthSouls({ bossLevel: -100 })).toBe(0);
            expect(calculateRebirthSouls({ bossLevel: Number.POSITIVE_INFINITY })).toBe(0);
            expect(calculateRebirthSouls({ bossLevel: 25, prestigeNodes: null, backroomsUnlockedTechs: null })).toBe(5);
        });
    });

    describe('resolveBaseHeroLevel & isValidDoctrineId', () => {
        it('calcula nível base dos heróis conforme legend_1', () => {
            // Arrange & Act & Assert
            expect(resolveBaseHeroLevel({})).toBe(1);
            expect(resolveBaseHeroLevel({ legend_1: 2 })).toBe(5);
            expect(resolveBaseHeroLevel({ legend_1: Number.NaN })).toBe(1);
            expect(resolveBaseHeroLevel(null)).toBe(1);
        });

        it('valida corretamente ids de doutrina', () => {
            // Arrange & Act & Assert
            expect(isValidDoctrineId('industrial')).toBe(true);
            expect(isValidDoctrineId('anomalous')).toBe(true);
            expect(isValidDoctrineId('arcane')).toBe(true);
            expect(isValidDoctrineId('invalid')).toBe(false);
            expect(isValidDoctrineId(null)).toBe(false);
            expect(isValidDoctrineId(undefined)).toBe(false);
        });
    });

    describe('buildPostRebirthState', () => {
        it('reseta progresso da run e preserva explicitamente automações, starlightUpgrades, achievements e voidAscensions', () => {
            // Arrange
            const initialBoss = makeBoss(1);
            const heroTemplates = [
                makeHero({ id: 'hero-1', level: 1, xp: 0 }),
                makeHero({ id: 'hero-2', level: 1, xp: 0 })
            ];
            const buildingTemplates = [
                makeBuilding({ id: 'tavern', level: 1, cost: 100 }),
                makeBuilding({ id: 'mine', level: 1, cost: 250 })
            ];
            const automation = makeAutomation();
            const eraAutos = ['era_garden', 'era_kitchen', 'era_garden'];
            const starlightUpgrades = { auto_battle: 3, auto_mine: 1 };
            const achievements = [makeAchievement({ id: 'ach-1', isUnlocked: true })];

            // Act
            const result = buildPostRebirthState({
                boss: makeBoss(50),
                gold: 50000,
                souls: 10,
                items: [makeItem('a')],
                heroes: [
                    makeHero({ id: 'hero-1', level: 30, xp: 800, unlocked: true, assignment: 'combat' }),
                    makeHero({ id: 'hero-2', level: 15, xp: 400, unlocked: true, assignment: 'mine' })
                ],
                buildings: [
                    makeBuilding({ id: 'tavern', level: 10, cost: 9000 }),
                    makeBuilding({ id: 'mine', level: 6, cost: 5000 })
                ],
                prestigeNodes: { souls_1: 5, legend_1: 1 },
                backroomsUnlockedTechs: ['clean_fusion'],
                doctrine: 'industrial',
                doctrineId: 'arcane',
                preservedBuildingIds: ['mine'],
                preservedHeroId: 'hero-2',
                layerAutomation: automation,
                unlockedEraAutomations: eraAutos,
                starlightUpgrades,
                achievements,
                voidAscensions: 7,
                heroTemplates,
                buildingTemplates,
                initialBoss
            });

            // Assert (Ascensão 4 inclui marco Ascensão 3: +15% Almas -> Math.floor(24 * 1.15) = 27)
            expect(result.soulsGained).toBe(27);
            expect(result.souls).toBe(37);
            expect(result.gold).toBe(0);
            expect(result.items).toEqual([]);
            expect(result.boss.level).toBe(1);
            expect(result.baseHeroLevel).toBe(3);

            // Herói não preservado volta para baseHeroLevel; preservado mantém nível
            expect(result.heroes.find(h => h.id === 'hero-1')?.level).toBe(3);
            expect(result.heroes.find(h => h.id === 'hero-1')?.xp).toBe(0);
            expect(result.heroes.find(h => h.id === 'hero-2')?.level).toBe(15);

            // Edifício não preservado reseta; preservado mantém nível e custo
            expect(result.buildings.find(b => b.id === 'tavern')?.level).toBe(1);
            expect(result.buildings.find(b => b.id === 'tavern')?.cost).toBe(100);
            expect(result.buildings.find(b => b.id === 'mine')?.level).toBe(6);
            expect(result.buildings.find(b => b.id === 'mine')?.cost).toBe(5000);

            // Doutrina atualizada
            expect(result.doctrine).toBe('arcane');
            expect(result.doctrineChanged).toBe(true);

            // Preservação explícita (e cópia defensiva)
            expect(result.layerAutomation).toEqual(automation);
            expect(result.layerAutomation).not.toBe(automation);
            expect(result.unlockedEraAutomations).toEqual(['era_garden', 'era_kitchen']);
            expect(result.starlightUpgrades).toEqual(starlightUpgrades);
            expect(result.starlightUpgrades).not.toBe(starlightUpgrades);
            expect(result.achievements).toEqual(achievements);
            expect(result.achievements[0]).not.toBe(achievements[0]);
            expect(result.voidAscensions).toBe(7);
            expect(result.preserved.voidAscensions).toBe(7);
        });

        it('mantém Indústria e M.E.G. sem gastar vaga, mas reinicia o resto da Vila', () => {
            const ids = ['industry', 'backrooms_manager', 'town_hall', 'barracks', 'market_hall', 'guild_hall'];
            const result = buildPostRebirthState({
                boss: makeBoss(50),
                buildings: ids.map(id => makeBuilding({ id, level: 4, cost: 9000 })),
                buildingTemplates: ids.map(id => makeBuilding({ id, level: 0, cost: 100 }))
            });

            const after = Object.fromEntries(result.buildings.map(b => [b.id, [b.level, b.cost]]));
            expect(after).toEqual({
                industry: [4, 9000], backrooms_manager: [4, 9000],
                town_hall: [0, 100], barracks: [0, 100], market_hall: [0, 100], guild_hall: [0, 100]
            });
        });

        it('não constrói Indústria nem M.E.G. de graça', () => {
            const result = buildPostRebirthState({
                boss: makeBoss(50), buildings: ['industry', 'backrooms_manager'].map(id => makeBuilding({ id, level: 0 }))
            });
            expect(result.buildings.map(b => b.level)).toEqual([0, 0]);
        });

        it('lida com estado inicial/andar 1 e coleções nulas ou vazias', () => {
            // Arrange & Act
            const result = buildPostRebirthState({
                boss: makeBoss(1),
                gold: 0,
                souls: 0,
                items: null,
                heroes: null,
                buildings: null,
                prestigeNodes: null,
                backroomsUnlockedTechs: null,
                layerAutomation: null,
                unlockedEraAutomations: null,
                starlightUpgrades: null,
                achievements: null,
                voidAscensions: null,
                initialBoss: makeBoss(1)
            });

            // Assert
            expect(result.soulsGained).toBe(0);
            expect(result.souls).toBe(0);
            expect(result.gold).toBe(0);
            expect(result.heroes).toEqual([]);
            expect(result.buildings).toEqual([]);
            expect(result.items).toEqual([]);
            expect(result.layerAutomation).toEqual({
                autoGarden: false,
                autoCook: false,
                autoSellSurplus: false,
                defaultSeed: undefined
            });
            expect(result.unlockedEraAutomations).toEqual([]);
            expect(result.starlightUpgrades).toEqual({});
            expect(result.achievements).toEqual([]);
            expect(result.voidAscensions).toBe(0);
            expect(result.doctrine).toBeNull();
            expect(result.doctrineChanged).toBe(false);
        });

        it('mantém doutrina anterior quando nenhuma nova ou uma inválida é informada', () => {
            // Arrange & Act
            const unchanged = buildPostRebirthState({
                boss: makeBoss(10),
                doctrine: 'anomalous',
                doctrineId: undefined
            });
            const same = buildPostRebirthState({
                boss: makeBoss(10),
                doctrine: 'anomalous',
                doctrineId: 'anomalous'
            });
            const invalid = buildPostRebirthState({
                boss: makeBoss(10),
                doctrine: 'anomalous',
                doctrineId: 'desconhecida' as never
            });

            // Assert
            expect(unchanged.doctrine).toBe('anomalous');
            expect(unchanged.doctrineChanged).toBe(false);
            expect(same.doctrine).toBe('anomalous');
            expect(same.doctrineChanged).toBe(false);
            expect(invalid.doctrine).toBe('anomalous');
            expect(invalid.doctrineChanged).toBe(false);
        });
    });
});

describe('useRebirth hook', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('executa rebirth padrão via triggerRebirth -> onConfirm preservando automações e trocando doutrina', () => {
        // Arrange
        const onLevelUpSound = vi.fn();
        const { ctx, mocks } = makeContext();
        const options: RebirthOptions = {
            heroTemplates: [makeHero({ id: 'hero-1', level: 1, xp: 0 }), makeHero({ id: 'hero-2', level: 1, xp: 0 })],
            buildingTemplates: [makeBuilding({ id: 'tavern', level: 1, cost: 100 }), makeBuilding({ id: 'mine', level: 1, cost: 200 })],
            initialBoss: makeBoss(1),
            offerDoctrineOnRebirth: true,
            onLevelUpSound
        };
        const { result } = renderHook(() => useRebirth(ctx, options));

        // Act
        let portalConfig!: ReturnType<typeof result.current.triggerRebirth>;
        act(() => {
            portalConfig = result.current.triggerRebirth();
        });
        act(() => {
            portalConfig.onConfirm(['mine'], 'hero-2', 'anomalous');
        });

        // Assert
        expect(portalConfig.soulsGained).toBe(24);
        expect(portalConfig.offerDoctrine).toBe(true);
        expect(mocks.setPortalConfig).toHaveBeenCalledTimes(2);
        expect(mocks.setPortalConfig).toHaveBeenLastCalledWith(null);
        expect(mocks.chooseDoctrine).toHaveBeenCalledWith('anomalous');
        expect(mocks.setSouls).toHaveBeenCalledWith(37);
        expect(mocks.setGold).toHaveBeenCalledWith(0);
        expect(mocks.setItems).toHaveBeenCalledWith([]);
        expect(mocks.setLayerAutomation).toHaveBeenCalledWith(makeAutomation());
        expect(mocks.setUnlockedEraAutomations).toHaveBeenCalledWith(['era_garden', 'era_kitchen']);
        expect(mocks.setStarlightUpgrades).toHaveBeenCalledWith({ auto_battle: 3, idle_gold: 2 });
        expect(mocks.setAchievements).toHaveBeenCalledWith([makeAchievement({ id: 'ach-1', isUnlocked: true })]);
        expect(mocks.setVoidAscensions).toHaveBeenCalledWith(4);
        expect(mocks.addLog).toHaveBeenCalledWith(
            expect.stringContaining('27 Almas Celestiais'),
            'achievement'
        );
        expect(onLevelUpSound).toHaveBeenCalledTimes(1);
    });

    it('mantém aviso claro no andar 1 sem almas suficientes', () => {
        // Arrange
        const { ctx, mocks } = makeContext({ boss: makeBoss(1), souls: 0 });
        const { result } = renderHook(() => useRebirth(ctx, { onLevelUpSound: vi.fn() }));

        // Act
        let portalConfig!: ReturnType<typeof result.current.triggerRebirth>;
        act(() => {
            portalConfig = result.current.triggerRebirth();
        });
        const confirmResult = result.current.confirmRebirth();

        // Assert
        expect(portalConfig.soulsGained).toBe(0);
        expect(portalConfig.warning).toContain('0 Almas');
        expect(confirmResult.success).toBe(true);
        expect(confirmResult.soulsGained).toBe(0);
        expect(mocks.setSouls).toHaveBeenCalledWith(0);
    });

    it('preserva todas as automações entre múltiplas ascensões consecutivas', () => {
        // Arrange
        const { ctx, mocks } = makeContext({
            boss: makeBoss(25),
            souls: 0,
            prestigeNodes: {},
            backroomsUnlockedTechs: [],
            layerAutomation: makeAutomation({ autoGarden: true, autoCook: false, autoSellSurplus: true }),
            unlockedEraAutomations: ['era_1', 'era_2']
        });
        const { result } = renderHook(() => useRebirth(ctx, {
            initialBoss: makeBoss(1),
            onLevelUpSound: vi.fn()
        }));

        // Act
        let first!: ReturnType<typeof result.current.confirmRebirth>;
        let second!: ReturnType<typeof result.current.confirmRebirth>;
        act(() => {
            first = result.current.confirmRebirth();
            second = result.current.confirmRebirth();
        });

        // Assert
        expect(first.success).toBe(true);
        expect(first.soulsGained).toBe(5);
        expect(second.success).toBe(true);
        expect(second.soulsGained).toBe(0); // Boss já foi resetado para nível 1
        expect(mocks.setSouls).toHaveBeenLastCalledWith(5);
        expect(mocks.setLayerAutomation).toHaveBeenLastCalledWith({
            autoGarden: true,
            autoCook: false,
            autoSellSurplus: true,
            defaultSeed: 'moonleaf'
        });
        expect(mocks.setUnlockedEraAutomations).toHaveBeenLastCalledWith(['era_1', 'era_2']);
    });

    it('executa rollback seguro quando um setter ou chooseDoctrine lança exceção', () => {
        // Arrange
        const { ctx, mocks } = makeContext({ doctrine: 'industrial' });
        mocks.setBuildings.mockImplementationOnce(() => {
            throw new Error('Falha de persistência em edifícios');
        });
        const onLevelUpSound = vi.fn();
        const { result } = renderHook(() => useRebirth(ctx, {
            initialBoss: makeBoss(1),
            onLevelUpSound
        }));

        // Act
        let rebirthResult!: ReturnType<typeof result.current.confirmRebirth>;
        act(() => {
            rebirthResult = result.current.confirmRebirth(undefined, undefined, 'arcane');
        });

        // Assert
        expect(rebirthResult.success).toBe(false);
        expect(rebirthResult.soulsGained).toBe(0);
        expect(rebirthResult.doctrine).toBe('industrial');
        expect(rebirthResult.doctrineChanged).toBe(false);
        expect(rebirthResult.error).toContain('Falha de persistência');

        // Rollback restaurado em todas as fatias
        expect(mocks.setSouls).toHaveBeenLastCalledWith(10);
        expect(mocks.setGold).toHaveBeenLastCalledWith(99999);
        expect(mocks.setBoss).toHaveBeenLastCalledWith(ctx.boss);
        expect(mocks.setItems).toHaveBeenLastCalledWith(ctx.items);
        expect(mocks.setHeroes).toHaveBeenLastCalledWith(ctx.heroes);
        expect(mocks.setBuildings).toHaveBeenLastCalledWith(ctx.buildings);
        expect(mocks.chooseDoctrine).toHaveBeenCalledTimes(2);
        expect(mocks.chooseDoctrine).toHaveBeenNthCalledWith(1, 'arcane');
        expect(mocks.chooseDoctrine).toHaveBeenNthCalledWith(2, 'industrial');
        expect(mocks.addLog).toHaveBeenCalledWith(
            expect.stringContaining('Progresso restaurado'),
            'error'
        );
        expect(onLevelUpSound).not.toHaveBeenCalled();
    });

    it('não aborta rollback restante se um setter falhar durante a restauração', () => {
        // Arrange
        const { ctx, mocks } = makeContext();
        mocks.setGold
            .mockImplementationOnce(() => {
                throw new Error('Erro no reset de ouro');
            })
            .mockImplementationOnce(() => {
                throw new Error('Erro secundário no rollback de ouro');
            });
        const { result } = renderHook(() => useRebirth(ctx, { onLevelUpSound: vi.fn() }));

        // Act
        let rebirthResult!: ReturnType<typeof result.current.confirmRebirth>;
        act(() => {
            rebirthResult = result.current.confirmRebirth();
        });

        // Assert
        expect(rebirthResult.success).toBe(false);
        expect(mocks.setSouls).toHaveBeenLastCalledWith(10);
        expect(mocks.setLayerAutomation).toHaveBeenLastCalledWith(makeAutomation());
        expect(mocks.addLog).toHaveBeenCalledWith(expect.stringContaining('Falha no Renascimento'), 'error');
    });
});
