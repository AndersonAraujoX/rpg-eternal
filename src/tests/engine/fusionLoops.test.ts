import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { processCombatTurn } from '../../engine/combat';
import { buildPowerFactors, calculateGlobalModifiers, calculatePowerBreakdown, type FusionCombatModifiers } from '../../engine/modifiersManager';
import { CURSED_RELICS_CATALOG, resolveCursedCombatProfile } from '../../engine/cursedRelics';
import { COOKING_RECIPES, applyDishBuff } from '../../engine/tavernCooking';
import { PERMAFROST_MUTATOR, getTowerFloorMutator } from '../../engine/mutators';
import { INITIAL_COMPANIES, anchorStockPrices, tickStockMarket } from '../../engine/marketStockExchange';
import { getBuildingUpgradeCost, getTrendEconomyEffects } from '../../engine/marketDynamics';
import { CATALOG_GENES, calculateSiteStability, calculateSplicedStats, createInitialGenome, decayGenome, spliceGeneIntoPet } from '../../engine/geneHacking';
import { rollFishSpecies } from '../../engine/fishing';
import { getDoctrineEffects } from '../../data/prestige.constants';
import { INITIAL_BOSS, INITIAL_HEROES } from '../../engine/initialData';
import { useGame } from '../../hooks/useGame';
import type { Boss, Hero } from '../../engine/types';

const chalice = CURSED_RELICS_CATALOG.chalice_of_eternal_hunger;
const baseState = { heroes: [], activeSynergies: [], buildings: [], items: [] };
const modifiers = (extra: object) => calculateGlobalModifiers({ ...baseState, ...extra });
const neutral: FusionCombatModifiers = modifiers({}).combat.fusion;

const hero = (hp = 1000): Hero => ({
    ...INITIAL_HEROES[0], id: 'h1', class: 'Warrior', element: 'neutral', assignment: 'combat', unlocked: true, skills: [],
    passiveSkillTree: undefined,
    stats: { ...INITIAL_HEROES[0].stats, attack: 100, maxHp: 1000, hp, defense: 0 }
});
const boss: Boss = { ...INITIAL_BOSS, element: 'neutral', stats: { ...INITIAL_BOSS.stats, hp: 1e9, maxHp: 1e9, attack: 0, defense: 0 } };

const turn = (fusion: FusionCombatModifiers, h = hero(), mutator?: typeof PERMAFROST_MUTATOR) =>
    processCombatTurn([h], boss, 1, 0, false, [], 1000, 1, [], undefined, mutator, undefined, 0, undefined, undefined, [], [], 1, false, 0, fusion);

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); localStorage.clear(); });

describe('Ciclo 1: Culinária → Combate', () => {
    it('Caldo Vulcânico passa pelo modifiersManager e anula o congelamento do andar glacial', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.5);
        const { fusion } = modifiers({ dishBuffs: applyDishBuff([], COOKING_RECIPES.caldo_vulcanico) }).combat;
        expect(fusion).toMatchObject({ freezeImmune: true, attackSpeedBonus: 0.25 });
        expect(turn(neutral, hero(), PERMAFROST_MUTATOR).totalDmg).toBe(0);
        expect(turn(fusion, hero(), PERMAFROST_MUTATOR).totalDmg).toBeGreaterThan(0);
    });

    it('só os andares múltiplos de 10 são glaciais', () => {
        expect([0, 9, 10, 11, 20].map(f => Boolean(getTowerFloorMutator(f)))).toEqual([false, false, true, false, true]);
    });

    it('sorteia espécies pela faixa e devolve null para peixe comum', () => {
        expect([0, 0.4, 0.7, 0.99].map(n => rollFishSpecies(() => n))).toEqual(['firefish', 'golden_bream', 'abyssal_pike', null]);
    });
});

describe('Ciclo 2: Relíquias Amaldiçoadas', () => {
    it('o Cálice triplica o dano com HP cheio e perde força conforme o HP cai', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.5);
        const cursed = { ...neutral, cursedRelics: [chalice] };
        const plain = turn(neutral).totalDmg;
        expect(turn(cursed).totalDmg / plain).toBeCloseTo(3, 1);
        expect(turn(cursed, hero(500)).totalDmg / plain).toBeCloseTo(2, 1);
    });

    it('suspende a regeneração natural e a cura por magia', () => {
        expect(resolveCursedCombatProfile([chalice])).toMatchObject({ skillHealMult: 0, naturalRegenMult: 0 });
        expect(resolveCursedCombatProfile([])).toMatchObject({ attackMult: 1, naturalRegenMult: 1 });
    });

    it('a culinária continua curando sob a maldição', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.5);
        const { fusion } = modifiers({ dishBuffs: applyDishBuff([], COOKING_RECIPES.guisado_do_mar), cursedRelics: [chalice] }).combat;
        expect(turn(fusion, hero(500)).updatedHeroes[0].stats.hp).toBeGreaterThan(turn({ ...neutral, cursedRelics: [chalice] }, hero(500)).updatedHeroes[0].stats.hp);
    });
});

describe('Ciclo 3: Genes e estabilidade', () => {
    it('genes Keter baixam a estabilidade do sítio; genes Safe não', () => {
        const keter = spliceGeneIntoPet(createInitialGenome('p'), CATALOG_GENES.keter_singularity);
        const safe = spliceGeneIntoPet(createInitialGenome('p'), CATALOG_GENES.tickle_gel);
        expect(calculateSiteStability([keter])).toBe(45);
        expect(calculateSiteStability([keter], 20)).toBe(65);
        expect(calculateSiteStability([safe])).toBe(100);
        expect(decayGenome(keter, 1000).stability).toBe(1);
    });
});

describe('Ciclo 4: Economia', () => {
    it('Crash barateia obras em 40% e Boom dobra a venda de excedentes', () => {
        expect(getBuildingUpgradeCost(1000, getTrendEconomyEffects('crash').buildingCostMult)).toBe(600);
        expect(modifiers({ marketTrendType: 'boom' }).market.surplusSellMultiplier).toBe(2);
        expect(modifiers({}).market).toMatchObject({ buildingCostMultiplier: 1, surplusSellMultiplier: 1 });
    });

    it('os preços das ações ficam limitados mesmo em tendências longas', () => {
        const run = (trend: 'crash' | 'boom') => {
            let list = INITIAL_COMPANIES;
            for (let i = 0; i < 500; i++) list = anchorStockPrices(tickStockMarket(list, trend, () => 0.5), trend);
            return list[0].currentPrice;
        };
        expect(run('crash')).toBeLessThan(60);
        expect(run('crash')).toBeGreaterThan(20);
        expect(run('boom')).toBeGreaterThan(150);
        expect(run('boom')).toBeLessThan(300);
    });
});

describe('Doutrinas', () => {
    it('Arcana dobra banquetes e reações e corta a automação', () => {
        const mods = modifiers({ doctrine: 'arcane', dishBuffs: applyDishBuff([], COOKING_RECIPES.caldo_vulcanico) });
        expect(mods.combat.fusion).toMatchObject({ attackSpeedBonus: 0.5, reactionMult: 2 });
        expect(mods.doctrine.industrySpeed).toBe(0.5);
    });

    it('Anômala abre o terceiro slot e fortalece só genes Keter', () => {
        const { cursedRelicSlots, keterGeneMult } = getDoctrineEffects('anomalous');
        const stats = hero().stats;
        const keter = spliceGeneIntoPet(createInitialGenome('p'), CATALOG_GENES.keter_singularity);
        const euclid = spliceGeneIntoPet(createInitialGenome('p'), CATALOG_GENES.void_predator);
        expect(cursedRelicSlots).toBe(3);
        expect(calculateSplicedStats(stats, keter, keterGeneMult).attack).toBe(330);
        expect(calculateSplicedStats(stats, euclid, keterGeneMult).attack).toBe(160);
    });

    it('é adotada ao confirmar a Ascensão Divina, não ao abrir o portal', () => {
        const { result } = renderHook(() => useGame());
        act(() => { result.current.setSouls(1500); });
        act(() => { result.current.actions.triggerAscension(); });
        expect(result.current.portalConfig?.offerDoctrine).toBe(true);
        expect(result.current.fusionLoops.state.doctrine).toBe('');
        act(() => { result.current.portalConfig?.onConfirm([], undefined, 'industrial'); });
        expect(result.current.fusionLoops.state.doctrine).toBe('industrial');
        expect(result.current.souls).toBe(500);
        expect(result.current.globalModifiers.doctrine.industrySpeed).toBe(2);
    });

    it('Rebirth comum não oferece doutrina', () => {
        const { result } = renderHook(() => useGame());
        act(() => { result.current.actions.triggerRebirth(); });
        expect(result.current.portalConfig?.offerDoctrine).toBeUndefined();
    });
});

describe('Fontes de Poder', () => {
    const input = {
        heroAttack: 100, gearAttack: 0, synergies: { attackSpeed: 0, critDamage: 0 },
        resonance: { attackSpeed: 0, critDamage: 0, damageMult: 1 }, fusion: neutral, doctrine: getDoctrineEffects(null),
        vitality: 1, critChance: 0.1, legacyMult: 1, artifactMult: 1, monumentMult: 1, voidGearMult: 1, moraleMult: 1, divinity: 0
    };
    const shareOf = (b: ReturnType<typeof calculatePowerBreakdown>, id: string) => b.shares.find(s => s.id === id)?.share ?? 0;

    it('sem bônus, tudo vem dos heróis', () => {
        const b = calculatePowerBreakdown({ heroes: 100, reactions: 0, pets: 0 }, buildPowerFactors(input));
        expect(b.shares).toHaveLength(1);
        expect(shareOf(b, 'heroes')).toBeCloseTo(1);
    });

    it('as fatias somam 100% e o Cálice responde por 2/3 do dano dos heróis', () => {
        const factors = buildPowerFactors({ ...input, fusion: { ...neutral, cursedRelics: [chalice] } });
        const b = calculatePowerBreakdown({ heroes: 80, reactions: 15, pets: 5 }, factors);
        expect(b.shares.reduce((s, x) => s + x.share, 0)).toBeCloseTo(1);
        expect(shareOf(b, 'cursed')).toBeCloseTo(0.8 * 2 / 3);
        expect(shareOf(b, 'pets')).toBeCloseTo(0.05);
    });

    it('moral baixa aparece como penalidade e combate vazio não gera fatias', () => {
        const factors = buildPowerFactors({ ...input, moraleMult: 0.5 });
        expect(calculatePowerBreakdown({ heroes: 1, reactions: 0, pets: 0 }, factors).penalties.map(p => p.id)).toEqual(['morale']);
        expect(calculatePowerBreakdown({ heroes: 0, reactions: 0, pets: 0 }, factors).shares).toEqual([]);
    });
});

describe('Save', () => {
    it('grava e recarrega os ciclos e a tendência do mercado', () => {
        vi.useFakeTimers();
        const first = renderHook(() => useGame());
        act(() => {
            first.result.current.fusionLoops.addFishSpecies('firefish');
            first.result.current.fusionLoops.chooseDoctrine('arcane');
        });
        act(() => { vi.advanceTimersByTime(61000); });
        const trend = first.result.current.marketTrend.type;
        first.unmount();
        const second = renderHook(() => useGame());
        expect(second.result.current.fusionLoops.state.fishSpecies.firefish).toBeGreaterThanOrEqual(1);
        expect(second.result.current.fusionLoops.state.doctrine).toBe('arcane');
        expect(second.result.current.marketTrend.type).toBe(trend);
    });
});
