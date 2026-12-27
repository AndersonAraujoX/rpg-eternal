import { describe, it, expect, vi } from 'vitest';
import {
    simulateProgressionCurve,
    DEFAULT_PROGRESSION_CHECKPOINTS,
    DEFAULT_CURVE_LIMITS,
    computeBossAtFloor,
    computeEffectiveModifierMultiplier,
    type ProgressionCheckpoint,
} from '../../engine/balanceCurves';
import {
    calculateGlobalModifiers,
    applySoftCap,
    clampFinite,
    MODIFIER_CAPS,
    AVATAR_BONUS_CAP,
    resolveAvatarModifiers,
    buildPowerFactors,
    calculatePowerBreakdown,
    type ModifiersState,
} from '../../engine/modifiersManager';
import { CURSED_RELICS_CATALOG } from '../../engine/cursedRelics';
import { COOKING_RECIPES, applyDishBuff } from '../../engine/tavernCooking';
import { getDoctrineEffects } from '../../data/prestige.constants';
import type { HybridAvatar } from '../../engine/hybridAvatar';

describe('balanceCurves & modifiersManager safeguards', () => {
    describe('simulateProgressionCurve - caminho feliz', () => {
        it('valida continuidade da progressão nos marcos oficiais (1, 10, 30, 60, 100, 150, 220)', () => {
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

            for (const entry of report.results) {
                expect(entry.isFinite).toBe(true);
                expect(entry.isHealthy).toBe(true);
                expect(entry.timeToKillSeconds).toBeGreaterThanOrEqual(DEFAULT_CURVE_LIMITS.minTimeToKillSeconds);
                expect(entry.timeToKillSeconds).toBeLessThanOrEqual(DEFAULT_CURVE_LIMITS.maxTimeToKillSeconds);
                expect(entry.effectiveModifierMult).toBeGreaterThanOrEqual(1);
                expect(entry.effectiveModifierMult).toBeLessThanOrEqual(DEFAULT_CURVE_LIMITS.maxEffectiveModifierMult);
            }
        });

        it('garante que os multiplicadores efetivos evoluem do Early ao Endgame sem estagnar', () => {
            // Arrange
            const checkpoints = DEFAULT_PROGRESSION_CHECKPOINTS;

            // Act
            const report = simulateProgressionCurve(checkpoints);
            const early = report.results[0];
            const mid = report.results[3];
            const endgame = report.results[report.results.length - 1];

            // Assert
            expect(mid.effectiveModifierMult).toBeGreaterThan(early.effectiveModifierMult);
            expect(endgame.effectiveModifierMult).toBeGreaterThan(mid.effectiveModifierMult);
        });

        it('calcula atributos do chefe seguindo a fórmula oficial do jogo', () => {
            // Arrange
            const floor1 = 1;
            const floor10 = 10;

            // Act
            const boss1 = computeBossAtFloor(floor1);
            const boss10 = computeBossAtFloor(floor10);

            // Assert
            expect(boss1).toMatchObject({ floor: 1, hp: 200, attack: 12, defense: 2, speed: 8 });
            expect(boss10.hp).toBe(Math.floor(200 * Math.pow(1.2, 9)));
            expect(boss10.attack).toBe(Math.floor(12 * Math.pow(1.1, 9)));
            expect(boss10.defense).toBe(Math.floor(2 * Math.pow(1.05, 9)));
        });

        it('permite injeção de dependência de modifierCalculator e bossCalculator (DI / mock)', () => {
            // Arrange
            const neutralMods = calculateGlobalModifiers({
                heroes: [], activeSynergies: [], buildings: [], items: [],
            });
            const mockModCalc = vi.fn().mockReturnValue(neutralMods);
            const mockBossCalc = vi.fn().mockReturnValue({ floor: 5, hp: 1000, attack: 50, defense: 5, speed: 10 });
            const checkpoint: ProgressionCheckpoint = {
                floor: 5,
                phase: 'early',
                label: 'Mock',
                partySize: 1,
                heroLevel: 5,
                expectedBaseDps: 50,
                expectedPartyHp: 500,
                critChance: 0,
                vitality: 1,
                modifiersState: { heroes: [], activeSynergies: [], buildings: [], items: [] },
            };

            // Act
            const report = simulateProgressionCurve([checkpoint], {
                modifierCalculator: mockModCalc,
                bossCalculator: mockBossCalc,
            });

            // Assert
            expect(mockModCalc).toHaveBeenCalledTimes(1);
            expect(mockBossCalc).toHaveBeenCalledWith(5);
            expect(report.results[0].timeToKillSeconds).toBeCloseTo(20, 5);
            expect(report.results[0].bossTimeToKillPartySeconds).toBeCloseTo(10, 5);
            expect(report.results[0].survivalRatio).toBeCloseTo(0.5, 5);
        });
    });

    describe('simulateProgressionCurve - casos de borda e detecção de anomalias', () => {
        it('retorna relatório não contínuo com segurança para lista vazia ou nula', () => {
            // Arrange
            const empty: ProgressionCheckpoint[] = [];

            // Act
            const reportEmpty = simulateProgressionCurve(empty);
            const reportNull = simulateProgressionCurve(null as unknown as ProgressionCheckpoint[]);

            // Assert
            expect(reportEmpty.results).toEqual([]);
            expect(reportEmpty.isContinuous).toBe(false);
            expect(reportNull.results).toEqual([]);
            expect(reportNull.isContinuous).toBe(false);
        });

        it('detecta parede impossível quando o DPS efetivo é zero ou muito baixo', () => {
            // Arrange
            const wallCheckpoint: ProgressionCheckpoint = {
                floor: 100,
                phase: 'late',
                label: 'Parede',
                partySize: 1,
                heroLevel: 1,
                expectedBaseDps: 0,
                expectedPartyHp: 100,
                critChance: 0,
                vitality: 1,
                modifiersState: { heroes: [], activeSynergies: [], buildings: [], items: [] },
            };

            // Act
            const report = simulateProgressionCurve([wallCheckpoint]);

            // Assert
            expect(report.hasImpossibleWall).toBe(true);
            expect(report.hasNaNOrInfinity).toBe(true);
            expect(report.isContinuous).toBe(false);
            expect(report.results[0].isWall).toBe(true);
            expect(report.results[0].isHealthy).toBe(false);
        });

        it('detecta explosão instantânea de DPS quando TTK fica abaixo do limite mínimo', () => {
            // Arrange
            const explosionCheckpoint: ProgressionCheckpoint = {
                floor: 1,
                phase: 'early',
                label: 'Explosão',
                partySize: 6,
                heroLevel: 999,
                expectedBaseDps: 1e9,
                expectedPartyHp: 1e6,
                critChance: 1,
                vitality: 1,
                modifiersState: { heroes: [], activeSynergies: [], buildings: [], items: [] },
            };

            // Act
            const report = simulateProgressionCurve([explosionCheckpoint]);

            // Assert
            expect(report.hasDpsExplosion).toBe(true);
            expect(report.isContinuous).toBe(false);
            expect(report.results[0].isOneShotExplosion).toBe(true);
            expect(report.results[0].isHealthy).toBe(false);
        });

        it('tolera entradas com floor NaN ou Infinity sem lançar exceções', () => {
            // Arrange
            const badCheckpoint = {
                floor: Number.NaN,
                phase: 'early',
                label: 'Inválido',
                partySize: 1,
                heroLevel: 1,
                expectedBaseDps: 10,
                expectedPartyHp: 100,
                critChance: 0.1,
                vitality: 1,
                modifiersState: { heroes: [], activeSynergies: [], buildings: [], items: [] },
            } as ProgressionCheckpoint;

            // Act
            const report = simulateProgressionCurve([badCheckpoint]);

            // Assert
            expect(report.hasNaNOrInfinity).toBe(true);
            expect(report.isContinuous).toBe(false);
            expect(report.results).toHaveLength(0);
        });

        it('respeita teto de computeBossAtFloor para andares extremos ou negativos', () => {
            // Arrange & Act
            const negFloor = computeBossAtFloor(-50);
            const nanFloor = computeBossAtFloor(Number.NaN);
            const highFloor = computeBossAtFloor(1000);

            // Assert
            expect(negFloor.floor).toBe(1);
            expect(nanFloor.floor).toBe(1);
            expect(Number.isFinite(highFloor.hp)).toBe(true);
            expect(Number.isFinite(highFloor.attack)).toBe(true);
            expect(highFloor.hp).toBeGreaterThan(0);
        });
    });

    describe('salvaguardas de modifiersManager (caps, soft-caps e NaN/Infinity)', () => {
        it('clampFinite protege contra NaN, Infinity e limites fora do intervalo', () => {
            // Arrange & Act & Assert
            expect(clampFinite(Number.NaN, 0, 10, 5)).toBe(5);
            expect(clampFinite(Infinity, 0, 10, 5)).toBe(5);
            expect(clampFinite(-Infinity, 0, 10, 5)).toBe(5);
            expect(clampFinite(-3, 0, 10)).toBe(0);
            expect(clampFinite(25, 0, 10)).toBe(10);
            expect(clampFinite(7, 0, 10)).toBe(7);
        });

        it('applySoftCap preserva valores abaixo do softStart e comprime extremos sem passar do hardCap', () => {
            // Arrange
            const softStart = MODIFIER_CAPS.cursedAttackSoftCapStart;
            const hardCap = MODIFIER_CAPS.cursedAttackHardCap;

            // Act
            const exactChalice = applySoftCap(3.0, softStart, hardCap);
            const compressed = applySoftCap(27.0, softStart, hardCap);
            const fromInf = applySoftCap(Infinity, softStart, hardCap);
            const fromNaN = applySoftCap(Number.NaN, softStart, hardCap);
            const fromNeg = applySoftCap(-10, softStart, hardCap);

            // Assert
            expect(exactChalice).toBe(3.0);
            expect(compressed).toBeGreaterThan(softStart);
            expect(compressed).toBeLessThan(hardCap);
            expect(fromInf).toBe(hardCap);
            expect(fromNaN).toBe(1);
            expect(fromNeg).toBe(0);
        });

        it('resolveAvatarModifiers aplica teto mesmo com tier extremo ou NaN', () => {
            // Arrange
            const extremeAvatar: HybridAvatar = {
                id: 'a1',
                name: 'Avatar Extremo',
                title: 'Titã',
                affinity: 'solar_crusader',
                heroId: 'h1',
                petId: 'p1',
                relicId: 'r1',
                tier: 9999,
                combinedStats: { hp: 100, maxHp: 100, mp: 10, maxMp: 10, attack: 100, magic: 10, defense: 10, speed: 10 },
                uniqueAura: '',
                isAscended: true,
            };
            const nanAvatar: HybridAvatar = { ...extremeAvatar, tier: Number.NaN };

            // Act
            const resolvedExtreme = resolveAvatarModifiers(extremeAvatar);
            const resolvedNaN = resolveAvatarModifiers(nanAvatar);
            const resolvedNull = resolveAvatarModifiers(null);

            // Assert
            expect(resolvedExtreme.attackBonus).toBe(AVATAR_BONUS_CAP.attack);
            expect(resolvedExtreme.defenseBonus).toBe(AVATAR_BONUS_CAP.defense);
            expect(resolvedExtreme.critChanceBonus).toBe(AVATAR_BONUS_CAP.critChance);
            expect(Number.isFinite(resolvedNaN.attackBonus)).toBe(true);
            expect(resolvedNull.attackBonus).toBe(0);
        });

        it('calculateGlobalModifiers contém empilhamento extremo sem NaN ou Infinity', () => {
            // Arrange
            const manyDishes = [
                ...applyDishBuff([], COOKING_RECIPES.caldo_vulcanico),
                ...applyDishBuff([], COOKING_RECIPES.banquete_abissal),
                ...applyDishBuff([], COOKING_RECIPES.guisado_do_mar),
            ];
            const stackedDishes = Array.from({ length: 20 }, () => manyDishes).flat();
            const extremeState: ModifiersState = {
                heroes: [],
                activeSynergies: [],
                buildings: [],
                items: [],
                cosmicDust: Infinity,
                highestRiftFloor: Infinity,
                deityFavor: Number.NaN,
                backroomsFloor: Number.NaN,
                dishBuffs: stackedDishes,
                cursedRelics: Object.values(CURSED_RELICS_CATALOG),
                doctrine: 'arcane',
                pets: Array.from({ length: 30 }, (_, idx) => ({
                    id: `p_${idx}`,
                    name: `Pet ${idx}`,
                    type: 'pet',
                    bonus: 'regen 100% Life Steal',
                    emoji: '🐾',
                    isDead: false,
                    level: 10,
                    xp: 0,
                    maxXp: 100,
                    rarity: 'mythic',
                    assignment: 'combat',
                    stats: { hp: 10, maxHp: 10, mp: 0, maxMp: 0, attack: 10, magic: 0, defense: 1, speed: 1 },
                })),
            };

            // Act
            const mods = calculateGlobalModifiers(extremeState);
            const effMult = computeEffectiveModifierMultiplier(mods, 0.8, 1.0);

            // Assert
            expect(mods.crafting.starlightBotSpeedMult).toBe(MODIFIER_CAPS.starlightBotSpeedMult);
            expect(mods.combat.fusion.attackSpeedBonus).toBeLessThanOrEqual(MODIFIER_CAPS.attackSpeedBonus);
            expect(mods.combat.fusion.critDamageBonus).toBeLessThanOrEqual(MODIFIER_CAPS.critDamageBonus);
            expect(mods.combat.fusion.cookingRegen).toBeLessThanOrEqual(MODIFIER_CAPS.cookingRegen);
            expect(mods.combat.fusion.bossGoldBonus).toBeLessThanOrEqual(MODIFIER_CAPS.bossGoldBonus);
            expect(mods.combat.fusion.petRegen).toBeLessThanOrEqual(MODIFIER_CAPS.petRegen);
            expect(mods.combat.fusion.petLifesteal).toBeLessThanOrEqual(MODIFIER_CAPS.petLifesteal);
            expect(mods.combat.fusion.petAuraDamage).toBeLessThanOrEqual(MODIFIER_CAPS.petAuraDamage);
            expect(Number.isFinite(effMult)).toBe(true);
            expect(effMult).toBeLessThanOrEqual(DEFAULT_CURVE_LIMITS.maxEffectiveModifierMult);
        });

        it('buildPowerFactors e calculatePowerBreakdown ignoram NaN/Infinity sem quebrar as fatias', () => {
            // Arrange
            const mods = calculateGlobalModifiers({
                heroes: [], activeSynergies: [], buildings: [], items: [],
                cursedRelics: Object.values(CURSED_RELICS_CATALOG),
            });

            // Act
            const factors = buildPowerFactors({
                heroAttack: 100,
                gearAttack: 50,
                synergies: { attackSpeed: Number.NaN, critDamage: Infinity },
                resonance: { attackSpeed: 0, critDamage: 0, damageMult: Number.NaN },
                fusion: mods.combat.fusion,
                doctrine: getDoctrineEffects('anomalous'),
                vitality: 2,
                critChance: 0.5,
                legacyMult: Infinity,
                artifactMult: -5,
                monumentMult: 1,
                voidGearMult: Number.NaN,
                moraleMult: 1,
                divinity: Infinity,
            });
            const breakdown = calculatePowerBreakdown(
                { heroes: 100, reactions: 20, pets: 10 },
                factors
            );

            // Assert
            for (const f of factors) {
                expect(Number.isFinite(f.mult)).toBe(true);
                expect(f.mult).toBeGreaterThan(0);
            }
            const totalShare = breakdown.shares.reduce((acc, s) => acc + s.share, 0);
            expect(Number.isFinite(totalShare)).toBe(true);
            expect(totalShare).toBeCloseTo(1, 5);
        });
    });
});
