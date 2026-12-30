import { describe, expect, it } from 'vitest';
import { INITIAL_BUILDINGS } from '../../data/buildings';
import { CLASS_TALENTS } from '../../data/masteryData';
import { PRESTIGE_NODES } from '../../data/prestige.constants';
import { calculateDamageMultiplier } from '../../engine/combat';
import { INITIAL_ACHIEVEMENTS, INITIAL_CONSTELLATIONS, INITIAL_GAME_STATS, INITIAL_TALENTS, RARE_ARTIFACTS } from '../../engine/initialData';
import {
    AWAKENING_GOLD_COST,
    AWAKENING_SOULS_COST,
    PERMANENT_ATTACK_HARD_CAP,
    PERMANENT_ATTACK_SOFT_CAP_START,
    createForgedItem, findCompletedAchievements, getForgeCost, getInfiniteMasteryBonus, getMasteryBonuses, pickLoot, resolveLifetimeSouls, resolvePermanentBonuses, shouldAutoSell
} from '../../engine/permanentBonuses';
import type { Boss, Item } from '../../engine/types';
import { resolveBaseHeroLevel } from '../../hooks/useRebirth';

const NOW = 1_000_000;
const neutral = resolvePermanentBonuses({ now: NOW });
const changes = (input: Parameters<typeof resolvePermanentBonuses>[0]) =>
    JSON.stringify(resolvePermanentBonuses({ ...input, now: NOW })) !== JSON.stringify(neutral);
const item = (value: number, rarity: Item['rarity'] = 'common'): Item => ({ id: `i${value}`, name: 'x', type: 'weapon', stat: 'attack', value, rarity });

describe('Nada comprável fica sem efeito', () => {
    it('todo prédio com bônus numérico muda o jogo', () => {
        const scaling = INITIAL_BUILDINGS.filter(b => /^\+/.test(b.bonus) && b.id !== 'industry');
        expect(scaling.length).toBeGreaterThanOrEqual(6);
        for (const b of scaling) expect(changes({ buildings: [{ ...b, level: 3 }] }), b.id).toBe(true);
    });

    it('todo nó de Renascimento muda o jogo', () => {
        for (const node of PRESTIGE_NODES) {
            if (node.id === 'souls_1') continue; // consumido em calculateRebirthSouls
            if (node.id === 'legend_1') { expect(resolveBaseHeroLevel({ legend_1: 1 })).toBe(3); continue; }
            expect(changes({ prestigeNodes: { [node.id]: 1 } }), node.id).toBe(true);
        }
    });

    it('todo talento e constelação muda o jogo', () => {
        for (const t of INITIAL_TALENTS) {
            const talents = [{ ...t, level: 1 }];
            expect(changes({ talents }) || calculateDamageMultiplier(0, talents, [], [], {} as Boss, []) > 1, t.id).toBe(true);
        }
        for (const c of INITIAL_CONSTELLATIONS) {
            const constellations = [{ ...c, level: 1 }];
            expect(changes({ constellations }) || calculateDamageMultiplier(0, [], constellations, [], {} as Boss, []) > 1, c.id).toBe(true);
        }
    });

    it('toda conquista rende o que promete, exceto pesca (lida na própria pesca)', () => {
        for (const a of INITIAL_ACHIEVEMENTS.filter(x => x.rewardType !== 'fishing')) {
            expect(changes({ achievements: [{ ...a, isUnlocked: true }] }), a.id).toBe(true);
            expect(changes({ achievements: [a] }), a.id).toBe(false);
        }
    });

    it('todo talento de Maestria dá atributo', () => {
        for (const [cls, talents] of Object.entries(CLASS_TALENTS)) for (const t of talents) {
            const b = getMasteryBonuses(cls, { [cls]: { unlockedTalents: [t.id] } });
            expect(b.attack + b.magic + b.maxHp + b.defense, t.id).toBeGreaterThan(0);
        }
    });

    it('Pena de Fênix regenera; artefato trancado não', () => {
        const phoenix = RARE_ARTIFACTS.find(a => a.id === 'a3')!;
        expect(resolvePermanentBonuses({ artifacts: [{ ...phoenix, unlocked: true }] }).regen).toBe(2);
        expect(resolvePermanentBonuses({ artifacts: [phoenix] }).regen).toBe(1);
    });
});

describe('resolvePermanentBonuses', () => {
    it('entrega os valores escritos nos nós', () => {
        const b = resolvePermanentBonuses({ prestigeNodes: { atk_1: 2, atk_2: 1, hp_2: 1, speed_1: 2 } });
        expect(b.attack).toBeCloseTo(1.2);
        expect(b.critDamage).toBeCloseTo(0.2);
        expect(b.hp).toBeCloseTo(1.3);
        expect(b.attackSpeed).toBeCloseTo(0.1);
    });

    it('poção vencida deixa de contar', () => {
        const activePotions = [{ effect: 'attack', value: 0.2, endTime: NOW + 1 }];
        expect(resolvePermanentBonuses({ activePotions, now: NOW }).attack).toBeCloseTo(1.2);
        expect(resolvePermanentBonuses({ activePotions, now: NOW + 1 }).attack).toBe(1);
    });

    it('ignora valores inválidos', () => {
        const b = resolvePermanentBonuses({ prestigeNodes: { atk_1: Number.NaN, hp_1: -5 }, talents: undefined, guild: null, now: NOW });
        expect(b).toEqual(neutral);
    });

    it('agrupa bônus da mesma família de forma aditiva em vez de multiplicativa', () => {
        // Arrange: atk_1 (+20%) e barracks (+30%) pertencem ao mesmo balde Reino
        const b = resolvePermanentBonuses({
            prestigeNodes: { atk_1: 2 },
            buildings: [{
                id: 'barracks', name: 'Quartel', description: '', level: 3, maxLevel: 10,
                cost: 100, costScaling: 2, bonus: '+10% Ataque', effectValue: 0.1,
                currency: 'gold', emoji: '⚔️', width: 1, height: 1
            }],
            now: NOW
        });

        // Assert: 1 + 0.2 + 0.3 = 1.5 (e não 1.2 * 1.3 = 1.56)
        expect(b.attack).toBeCloseTo(1.5, 5);
    });

    it('aplica soft-cap e respeita o hard-cap no empilhamento extremo de ataque', () => {
        // Arrange
        const b = resolvePermanentBonuses({
            prestigeNodes: { atk_1: 500 },
            buildings: [{
                id: 'barracks', name: 'Quartel', description: '', level: 200, maxLevel: 200,
                cost: 100, costScaling: 2, bonus: '+10% Ataque', effectValue: 0.1,
                currency: 'gold', emoji: '⚔️', width: 1, height: 1
            }],
            achievements: [{
                id: 'dmg_test', name: 'Dano', description: '', isUnlocked: true,
                rewardType: 'damage', rewardValue: 50,
                condition: { type: 'kills', value: 1 }, rewardText: ''
            } as any],
            now: NOW
        });

        // Assert
        expect(b.attack).toBeGreaterThan(PERMANENT_ATTACK_SOFT_CAP_START);
        expect(b.attack).toBeLessThanOrEqual(PERMANENT_ATTACK_HARD_CAP);
    });
});

describe('Conquistas, forja e saque', () => {
    it('abre só as metas cumpridas', () => {
        const done = findCompletedAchievements(INITIAL_ACHIEVEMENTS, { ...INITIAL_GAME_STATS, totalKills: 100, itemsForged: 25 });
        expect(done.map(a => a.id).sort()).toEqual(['f1', 'k1']);
    });

    it('Forja Estelar barateia e a peça vale o que o botão diz', () => {
        expect(getForgeCost('copper')).toBe(100);
        expect(getForgeCost('copper', { stellar_forge: 5 })).toBe(50);
        expect(createForgedItem('iron').value).toBe(25);
    });

    it('venda automática exige o Reciclador', () => {
        expect(shouldAutoSell(item(1), 'common', {})).toBe(false);
        expect(shouldAutoSell(item(1), 'common', { auto_sell: 1 })).toBe(true);
        expect(shouldAutoSell(item(1, 'epic'), 'rare', { auto_sell: 1 })).toBe(false);
    });

    it('Protocolo de Saque guarda o melhor de dois', () => {
        const rolls = [item(3), item(9)];
        expect(pickLoot(() => rolls[0]).value).toBe(3);
        let i = 0;
        expect(pickLoot(() => rolls[i++], { auto_equip: 1 }).value).toBe(9);
    });
});

describe('Maestria Infinita Automática, Almas Totais e Despertar Justo', () => {
    it('não aplica bônus infinito antes de desbloquear todos os 3 talentos da classe', () => {
        // Arrange
        const mastery = { Warrior: { unlockedTalents: ['war_counter'], points: 15 } };

        // Act
        const infinite = getInfiniteMasteryBonus('Warrior', mastery);
        const total = getMasteryBonuses('Warrior', mastery);

        // Assert
        expect(infinite.active).toBe(false);
        expect(infinite.extraPoints).toBe(0);
        expect(total.attack).toBeCloseTo(0.1, 5);
    });

    it('aplica automaticamente +2% Ataque/Magia e +1% Vida por ponto após os 3 talentos', () => {
        // Arrange
        const allWarriorTalents = CLASS_TALENTS.Warrior.map(t => t.id);
        const mastery = { Warrior: { unlockedTalents: allWarriorTalents, points: 10 } };

        // Act
        const infinite = getInfiniteMasteryBonus('Warrior', mastery);
        const baseOnly = getMasteryBonuses('Warrior', { Warrior: { unlockedTalents: allWarriorTalents, points: 0 } });
        const withInfinite = getMasteryBonuses('Warrior', mastery);

        // Assert
        expect(infinite).toEqual({ active: true, extraPoints: 10, offenseBonus: 0.2, hpBonus: 0.1 });
        expect(withInfinite.attack).toBeCloseTo(baseOnly.attack + 0.2, 5);
        expect(withInfinite.magic).toBeCloseTo(baseOnly.magic + 0.2, 5);
        expect(withInfinite.maxHp).toBeCloseTo(baseOnly.maxHp + 0.1, 5);
    });

    it('trata pontos inválidos e classes desconhecidas com segurança', () => {
        // Arrange & Act
        const neg = getInfiniteMasteryBonus('Warrior', { Warrior: { unlockedTalents: [], points: -5 } });
        const nan = getInfiniteMasteryBonus('Warrior', { Warrior: { unlockedTalents: [], points: Number.NaN } });
        const unknown = getInfiniteMasteryBonus('UnknownClass', { UnknownClass: { unlockedTalents: [], points: 10 } });

        // Assert
        expect(neg.active).toBe(false);
        expect(nan.active).toBe(false);
        expect(unknown.active).toBe(false);
    });

    it('resolveLifetimeSouls mantém o maior valor histórico e é retrocompatível com saves antigos', () => {
        // Arrange & Act & Assert
        expect(resolveLifetimeSouls(10, 500)).toBe(500);
        expect(resolveLifetimeSouls(200, undefined)).toBe(200);
        expect(resolveLifetimeSouls(-10, Number.NaN)).toBe(0);
        expect(AWAKENING_GOLD_COST).toBe(100_000);
        expect(AWAKENING_SOULS_COST).toBe(500);
    });
});
