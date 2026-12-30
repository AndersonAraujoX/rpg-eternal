import { describe, it, expect } from 'vitest';
import {
    ERA_ORDER,
    evaluateHardGates,
    evaluateHardGatesList,
    getNextGateRequirement,
    getOverallSpineProgress,
    isEraUnlocked,
    type HardGateState,
} from '../../engine/hardGates';
import {
    ERA_AUTOMATION_DEFINITIONS,
    evaluateUnlockedEraAutomations,
    hydrateUnlockedEraAutomations,
    isEraAutomationUnlocked,
    type EraAutomationId,
} from '../../engine/eraAutomation';
import { buildPostRebirthState } from '../../hooks/useRebirth';
import {
    calculateGlobalModifiers,
    MODIFIER_CAPS,
    type ModifiersState,
} from '../../engine/modifiersManager';
import {
    DEFAULT_CURVE_LIMITS,
    DEFAULT_PROGRESSION_CHECKPOINTS,
    simulateProgressionCurve,
} from '../../engine/balanceCurves';
import { COOKING_RECIPES, applyDishBuff } from '../../engine/tavernCooking';
import { CURSED_RELICS_CATALOG } from '../../engine/cursedRelics';
import type { HybridAvatar } from '../../engine/hybridAvatar';
import type { Boss, Building, Hero, Item, Pet } from '../../engine/types';

// ─────────────────────────────────────────────
// Helpers de Fixture (isolados e determinísticos)
// ─────────────────────────────────────────────

const makeHero = (id: string, level = 25): Hero => ({
    id,
    name: `Hero ${id}`,
    class: 'Warrior',
    level,
    xp: 500,
    maxXp: 1000,
    statPoints: 0,
    unlocked: true,
    isDead: false,
    assignment: 'combat',
    element: 'fire',
    emoji: '⚔️',
    fatigue: 0,
    maxFatigue: 100,
    skills: [],
    stats: {
        hp: 500,
        maxHp: 500,
        mp: 100,
        maxMp: 100,
        attack: 80,
        magic: 20,
        defense: 40,
        speed: 15,
    },
});

const makeBuilding = (id: string, level = 1, cost = 100): Building => ({
    id,
    name: `Building ${id}`,
    description: '',
    level,
    maxLevel: 10,
    cost,
    costScaling: 1.5,
    bonus: '',
    effectValue: 1,
    currency: 'gold',
    emoji: '🏗️',
    width: 1,
    height: 1,
});

const makeBoss = (level: number): Boss => ({
    id: `boss_${level}`,
    name: `Chefe ${level}`,
    level,
    emoji: '👹',
    isDead: false,
    element: 'neutral',
    stats: {
        hp: 1000 * level,
        maxHp: 1000 * level,
        mp: 0,
        maxMp: 0,
        attack: 50 * level,
        magic: 0,
        defense: 10 * level,
        speed: 10 + Math.floor(level / 10),
    },
});

const makeCombatPet = (id: string): Pet => ({
    id,
    name: `Pet ${id}`,
    type: 'pet',
    bonus: '5% Life Steal',
    emoji: '🐾',
    isDead: false,
    level: 20,
    xp: 0,
    maxXp: 100,
    rarity: 'legendary',
    assignment: 'combat',
    stats: { hp: 200, maxHp: 200, mp: 0, maxMp: 0, attack: 60, magic: 0, defense: 20, speed: 14 },
});

const makeAvatar = (tier: number): HybridAvatar => ({
    id: `avatar_audit_t${tier}`,
    name: `Avatar Audit T${tier}`,
    title: 'Soberano Dimensional',
    affinity: 'aether_archon',
    heroId: 'h1',
    petId: 'p1',
    relicId: 'r1',
    tier,
    combinedStats: {
        hp: 5000,
        maxHp: 5000,
        mp: 500,
        maxMp: 500,
        attack: 1000,
        magic: 1000,
        defense: 500,
        speed: 25,
    },
    uniqueAura: 'Aura de Auditoria',
    isAscended: true,
});

const makeItem = (id: string): Item => ({
    id,
    name: `Item ${id}`,
    type: 'weapon',
    rarity: 'rare',
    cost: 100,
    emoji: '🗡️',
    stat: 'attack',
    value: 15,
});

const assertAllNumbersFinite = (obj: unknown, path = 'root'): void => {
    if (typeof obj === 'number') {
        expect(Number.isFinite(obj), `Valor não finito em ${path}: ${obj}`).toBe(true);
        return;
    }
    if (Array.isArray(obj)) {
        obj.forEach((item, idx) => assertAllNumbersFinite(item, `${path}[${idx}]`));
        return;
    }
    if (obj && typeof obj === 'object') {
        for (const [key, value] of Object.entries(obj)) {
            assertAllNumbersFinite(value, `${path}.${key}`);
        }
    }
};

// ─────────────────────────────────────────────
// Suíte de Auditoria de Continuidade (Onda 3)
// ─────────────────────────────────────────────

describe('Continuity Audit — End-to-End Integration (Onda 3)', () => {
    describe('1. Cadeia estrita de Hard Gates (Torre → Vila → Backrooms → Indústria → Galáxia)', () => {
        it('deve manter a ordem canônica das eras e iniciar apenas com Torre desbloqueada', () => {
            // Arrange
            const initialState: HardGateState = { highestFloor: 1, bossLevel: 1 };

            // Act
            const list = evaluateHardGatesList(initialState);
            const nextGate = getNextGateRequirement(initialState);
            const overall = getOverallSpineProgress(initialState);

            // Assert
            expect(list.map(g => g.era)).toEqual([...ERA_ORDER]);
            expect(list[0].era).toBe('tower');
            expect(list[0].unlocked).toBe(true);
            expect(list[1].status).toBe('in_progress');
            expect(list[2].status).toBe('locked');
            expect(list[3].status).toBe('locked');
            expect(list[4].status).toBe('locked');
            expect(nextGate?.era).toBe('town');
            expect(overall).toBeGreaterThanOrEqual(0);
            expect(overall).toBeLessThan(100);
        });

        it('deve bloquear eras futuras mesmo com milestone cumprido se o pré-requisito não estiver aberto', () => {
            // Arrange: flags finais ligadas, mas Tower→Town e Backrooms não atendidos
            const skippedState: HardGateState = {
                highestFloor: 5,
                bossLevel: 5,
                industryUnlocked: true,
                outerSpaceUnlocked: true,
                backroomsUnlockedTechs: ['dimensional_science_pack', 'space_warp'],
            };

            // Act
            const gates = evaluateHardGates(skippedState);

            // Assert
            expect(gates.tower.unlocked).toBe(true);
            expect(gates.town.unlocked).toBe(false);
            expect(gates.backrooms.unlocked).toBe(false);
            expect(gates.industry.milestoneMet).toBe(true);
            expect(gates.industry.prerequisiteUnlocked).toBe(false);
            expect(gates.industry.unlocked).toBe(false);
            expect(gates.industry.progress.percentage).toBe(0);
            expect(gates.galaxy.milestoneMet).toBe(true);
            expect(gates.galaxy.prerequisiteUnlocked).toBe(false);
            expect(gates.galaxy.unlocked).toBe(false);
            expect(gates.galaxy.progress.percentage).toBe(0);
            expect(getNextGateRequirement(skippedState)?.era).toBe('town');
        });

        it('deve desbloquear cada era estritamente em sequência até Galáxia (100%)', () => {
            // Arrange
            const stages: Array<{ state: HardGateState; expectedUnlocked: string[]; expectedNext: string | null }> = [
                {
                    state: { highestFloor: 10, bossLevel: 10 },
                    expectedUnlocked: ['tower', 'town'],
                    expectedNext: 'backrooms',
                },
                {
                    state: { highestFloor: 10, bossLevel: 30, buildings: [{ id: 'backrooms_manager', level: 1 }] },
                    expectedUnlocked: ['tower', 'town', 'backrooms'],
                    expectedNext: 'industry',
                },
                {
                    state: {
                        highestFloor: 50,
                        bossLevel: 30,
                        buildings: [{ id: 'backrooms_manager', level: 1 }, { id: 'industry', level: 1 }],
                        backroomsUnlockedTechs: ['tech_automation_1'],
                    },
                    expectedUnlocked: ['tower', 'town', 'backrooms', 'industry'],
                    expectedNext: 'galaxy',
                },
                {
                    state: {
                        highestFloor: 100,
                        bossLevel: 100,
                        buildings: [{ id: 'backrooms_manager', level: 1 }],
                        industryUnlocked: true,
                        outerSpaceUnlocked: true,
                        backroomsUnlockedTechs: ['space_warp'],
                    },
                    expectedUnlocked: ['tower', 'town', 'backrooms', 'industry', 'galaxy'],
                    expectedNext: null,
                },
            ];

            // Act & Assert
            for (const stage of stages) {
                for (const era of ERA_ORDER) {
                    expect(isEraUnlocked(era, stage.state)).toBe(stage.expectedUnlocked.includes(era));
                }
                expect(getNextGateRequirement(stage.state)?.era ?? null).toBe(stage.expectedNext);
            }
            expect(getOverallSpineProgress(stages[stages.length - 1].state)).toBe(100);
        });

        it('deve lidar com entradas nulas, indefinidas ou valores NaN/negativos sem lançar erro', () => {
            // Arrange
            const corruptState: HardGateState = {
                highestFloor: Number.NaN,
                bossLevel: -50,
                backroomsFloor: Number.POSITIVE_INFINITY,
            };

            // Act
            const fromNull = evaluateHardGates(null);
            const fromUndefined = evaluateHardGates(undefined);
            const fromCorrupt = evaluateHardGates(corruptState);

            // Assert
            expect(fromNull.tower.unlocked).toBe(true);
            expect(fromNull.town.unlocked).toBe(false);
            expect(fromUndefined.galaxy.unlocked).toBe(false);
            expect(fromCorrupt.town.progress.current).toBe(0);
            expect(fromCorrupt.town.progress.percentage).toBe(0);
            expect(getOverallSpineProgress(corruptState)).toBe(20);
        });
    });

    describe('2. Preservação monotônica de unlockedEraAutomations após buildPostRebirthState', () => {
        it('deve preservar todas as automações desbloqueadas mesmo após reset completo da run no Rebirth', () => {
            // Arrange: jogador avançou até Galáxia + Starlight e conquistou todas as automações
            const preRebirthAutomations = evaluateUnlockedEraAutomations({
                townUnlocked: true,
                industryUnlocked: true,
                starlightUnlocked: true,
                galaxyUnlocked: true,
                outerSpaceUnlocked: true,
                highestFloor: 150,
                bossLevel: 120,
                starlight: 50,
                voidAscensions: 2,
            });
            const heroTemplates = [makeHero('h1', 1)];
            const buildingTemplates = [makeBuilding('farm', 0, 100)];
            const initialBoss = makeBoss(1);

            // Act: executa Rebirth resetando progresso da run
            const postRebirth = buildPostRebirthState({
                boss: makeBoss(120),
                gold: 999999,
                souls: 50,
                items: [makeItem('sword_1')],
                heroes: [makeHero('h1', 85)],
                buildings: [makeBuilding('farm', 9, 50000)],
                prestigeNodes: {},
                backroomsUnlockedTechs: ['clean_fusion'],
                unlockedEraAutomations: preRebirthAutomations,
                starlightUpgrades: { auto_click: 3 },
                achievements: [{ id: 'ach1', title: 'Test', description: '', unlocked: true } as any],
                voidAscensions: 2,
                heroTemplates,
                buildingTemplates,
                initialBoss,
            });

            // Reavalia com o estado da run totalmente zerado (andar 1, chefe 1, flags false)
            const reEvaluatedAfterReset = evaluateUnlockedEraAutomations(
                {
                    townUnlocked: false,
                    industryUnlocked: false,
                    starlightUnlocked: false,
                    galaxyUnlocked: false,
                    outerSpaceUnlocked: false,
                    highestFloor: 1,
                    bossLevel: postRebirth.boss.level,
                    starlight: 0,
                    totalStarlight: 0,
                    voidAscensions: 0,
                },
                postRebirth.unlockedEraAutomations
            );

            // Assert: progresso da run resetado, mas automações permanecem 100% preservadas
            const allIds = ERA_AUTOMATION_DEFINITIONS.map(d => d.id);
            expect(preRebirthAutomations).toEqual(allIds);
            expect(postRebirth.gold).toBe(0);
            expect(postRebirth.items).toEqual([]);
            expect(postRebirth.boss.level).toBe(1);
            expect(postRebirth.heroes[0].level).toBe(1);
            expect(postRebirth.buildings[0].level).toBe(0);
            expect(postRebirth.soulsGained).toBeGreaterThan(0);
            expect(postRebirth.unlockedEraAutomations).toEqual(allIds);
            expect(postRebirth.preserved.unlockedEraAutomations).toEqual(allIds);
            expect(reEvaluatedAfterReset).toEqual(allIds);
            for (const id of allIds) {
                expect(isEraAutomationUnlocked(reEvaluatedAfterReset, id)).toBe(true);
            }
        });

        it('deve ser monotônica ao evoluir entre múltiplas runs e sanitizar IDs duplicados ou inválidos', () => {
            // Arrange
            const corruptedSaved = ['tower_basic', 'invalid_id', 'tower_basic', null, 42] as unknown[];

            // Act
            const hydrated = hydrateUnlockedEraAutomations(corruptedSaved);
            const afterIndustry = evaluateUnlockedEraAutomations({ industryUnlocked: true }, hydrated);
            const afterEmptyRebirth = evaluateUnlockedEraAutomations({}, afterIndustry);
            const afterStarlight = evaluateUnlockedEraAutomations({ starlight: 10 }, afterEmptyRebirth);

            // Assert
            expect(hydrated).toEqual(['tower_basic'] satisfies EraAutomationId[]);
            expect(afterIndustry).toEqual(['tower_basic', 'garden_harvest', 'fishing_passive', 'forge_passive']);
            expect(afterEmptyRebirth).toEqual(afterIndustry);
            expect(afterStarlight).toEqual([
                'tower_basic',
                'garden_harvest',
                'fishing_passive',
                'forge_passive',
                'cooking_renew',
                'surplus_boom_sell',
            ]);
        });
    });

    describe('3. Empilhamento combinado (weatherMatrix + collectionBridges + socialBridges + fusion + activeAvatar)', () => {
        it('deve combinar todas as fontes sem gerar NaN/Infinity e respeitando MODIFIER_CAPS', () => {
            // Arrange
            let dishBuffs = applyDishBuff([], COOKING_RECIPES.caldo_vulcanico);
            dishBuffs = applyDishBuff(dishBuffs, COOKING_RECIPES.banquete_abissal);
            dishBuffs = applyDishBuff(dishBuffs, COOKING_RECIPES.guisado_do_mar);

            const stackedState: ModifiersState = {
                heroes: [makeHero('h1', 100)],
                activeSynergies: [
                    {
                        id: 'resonance_hydro',
                        name: 'Hydro',
                        description: '',
                        requiredClass: 'Mage',
                        count: 2,
                        bonus: '',
                        isActive: true,
                        type: 'crit_dmg',
                        value: 0.25,
                    } as any,
                ],
                buildings: [makeBuilding('fishing_dock', 10)],
                items: [makeItem('fish_1')],
                rareFishCount: 100,
                highestRiftFloor: 200,
                cosmicDust: 99999,
                backroomsFloor: 100,
                isBackroomsUnlocked: true,
                patronDeity: 'aurelius',
                deityFavor: 100,
                voidOvergrowthActive: true,
                // Fusion + Cursed Relics + Pets + Doctrine + Avatar
                dishBuffs,
                cursedRelics: [
                    CURSED_RELICS_CATALOG.chalice_of_eternal_hunger,
                    CURSED_RELICS_CATALOG.mantle_of_the_berserker,
                    CURSED_RELICS_CATALOG.hourglass_of_the_martyr,
                ],
                pets: [makeCombatPet('p1')],
                doctrine: 'arcane',
                activeAvatar: makeAvatar(10),
                // Soft Bridges (Onda 2)
                weather: 'storm',
                monsterKills: { goblin: 5000, dragon: 2000, void_lord: 500 },
                cards: [
                    { id: 'c1', rarity: 'legendary' },
                    { id: 'c2', rarity: 'epic' },
                    { id: 'c3', rarity: 'rare' },
                ],
                museumItems: 250,
                relicsCount: 80,
                arenaGlory: 50000,
                arenaRank: 1,
                restingHeroesCount: 6,
                liminalDefenseBonus: 0.95,
                ownedTerritoriesCount: 50,
                teamMorale: 100,
            };

            // Act
            const mods = calculateGlobalModifiers(stackedState);

            // Assert: zero NaN/Infinity em toda a árvore de saída
            assertAllNumbersFinite(mods);

            // Assert: sub-objetos de integração presentes e ativos
            expect(mods.weatherMatrix).toBeDefined();
            expect(mods.collectionBonus).toBeDefined();
            expect(mods.socialBridges).toBeDefined();
            expect(mods.combat.fusion).toBeDefined();
            expect(mods.combat.avatar).toBeDefined();

            // Assert: respeito estrito aos MODIFIER_CAPS
            const fusion = mods.combat.fusion!;
            expect(fusion.attackSpeedBonus).toBeGreaterThanOrEqual(0);
            expect(fusion.attackSpeedBonus).toBeLessThanOrEqual(MODIFIER_CAPS.attackSpeedBonus);
            expect(fusion.critDamageBonus).toBeGreaterThanOrEqual(0);
            expect(fusion.critDamageBonus).toBeLessThanOrEqual(MODIFIER_CAPS.critDamageBonus);
            expect(fusion.cookingRegen).toBeLessThanOrEqual(MODIFIER_CAPS.cookingRegen);
            expect(fusion.bossGoldBonus).toBeLessThanOrEqual(MODIFIER_CAPS.bossGoldBonus);
            expect(fusion.petRegen).toBeLessThanOrEqual(MODIFIER_CAPS.petRegen);
            expect(fusion.petLifesteal).toBeLessThanOrEqual(MODIFIER_CAPS.petLifesteal);
            expect(fusion.petAuraDamage).toBeLessThanOrEqual(MODIFIER_CAPS.petAuraDamage);
            expect(fusion.reactionMult).toBeLessThanOrEqual(MODIFIER_CAPS.reactionMult);
            expect(mods.crafting.starlightBotSpeedMult).toBeLessThanOrEqual(MODIFIER_CAPS.starlightBotSpeedMult);
            expect(mods.collection.gardenSpeedMult).toBeLessThanOrEqual(MODIFIER_CAPS.gardenSpeedMult);
            expect(mods.crafting.forgeSuccessRateBonus).toBeLessThanOrEqual(MODIFIER_CAPS.forgeSuccessRateBonus);
        });

        it('deve tolerar valores nulos, indefinidos, negativos e NaN nos inputs das Soft Bridges', () => {
            // Arrange
            const toxicState: ModifiersState = {
                heroes: [],
                activeSynergies: [],
                buildings: [],
                items: [],
                weather: null,
                monsterKills: { bad: Number.NaN, neg: -100 },
                cards: [null, undefined],
                museumItems: Number.NaN,
                relicsCount: -5,
                arenaGlory: Number.POSITIVE_INFINITY,
                arenaRank: -1,
                restingHeroesCount: Number.NaN,
                liminalDefenseBonus: Number.NaN,
                ownedTerritoriesCount: -10,
                teamMorale: Number.POSITIVE_INFINITY,
            };

            // Act
            const mods = calculateGlobalModifiers(toxicState);

            // Assert
            assertAllNumbersFinite(mods);
            expect(mods.collection.gardenSpeedMult).toBeGreaterThan(0);
            expect(mods.collection.gardenSpeedMult).toBeLessThanOrEqual(MODIFIER_CAPS.gardenSpeedMult);
        });
    });

    describe('4. Simulação matemática simulateProgressionCurve nos 7 marcos (1, 10, 30, 60, 100, 150, 220)', () => {
        it('deve produzir curva contínua, finita e saudável nos 7 marcos oficiais', () => {
            // Arrange
            const expectedFloors = [1, 10, 30, 60, 100, 150, 220];

            // Act
            const report = simulateProgressionCurve(DEFAULT_PROGRESSION_CHECKPOINTS);

            // Assert
            expect(report.results.map(r => r.floor)).toEqual(expectedFloors);
            expect(report.hasNaNOrInfinity).toBe(false);
            expect(report.hasImpossibleWall).toBe(false);
            expect(report.hasDpsExplosion).toBe(false);
            expect(report.isContinuous).toBe(true);
            expect(report.maxJumpRatio).toBeLessThanOrEqual(DEFAULT_CURVE_LIMITS.maxStepTtkJumpRatio);

            for (const step of report.results) {
                expect(step.isFinite).toBe(true);
                expect(step.isWall).toBe(false);
                expect(step.isOneShotExplosion).toBe(false);
                expect(step.isHealthy).toBe(true);
                expect(step.effectiveModifierMult).toBeGreaterThan(0);
                expect(step.effectiveModifierMult).toBeLessThanOrEqual(DEFAULT_CURVE_LIMITS.maxEffectiveModifierMult);
                expect(step.timeToKillSeconds).toBeGreaterThanOrEqual(DEFAULT_CURVE_LIMITS.minTimeToKillSeconds);
                expect(step.timeToKillSeconds).toBeLessThanOrEqual(DEFAULT_CURVE_LIMITS.maxTimeToKillSeconds);
            }
        });

        it('deve sinalizar parede impossível e não continuidade em checkpoint com DPS zero', () => {
            // Arrange
            const brokenCheckpoint = {
                ...DEFAULT_PROGRESSION_CHECKPOINTS[0],
                expectedBaseDps: 0,
            };

            // Act
            const report = simulateProgressionCurve([brokenCheckpoint]);

            // Assert
            expect(report.isContinuous).toBe(false);
            expect(report.hasImpossibleWall).toBe(true);
            expect(report.hasNaNOrInfinity).toBe(true);
            expect(report.results[0].isWall).toBe(true);
            expect(report.results[0].isHealthy).toBe(false);
        });
    });
});
