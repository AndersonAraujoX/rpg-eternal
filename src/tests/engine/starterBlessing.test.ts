import { describe, expect, it } from 'vitest';
import {
    NEUTRAL_BLESSING_EFFECTS, STARTER_BLESSINGS, STARTER_BLESSING_FLOOR,
    canChooseStarterBlessing, chooseStarterBlessing, getBlessingEffects, sanitizeStarterBlessing
} from '../../engine/starterBlessing';
import { calculateBossRewards, nextUltimateCharge } from '../../hooks/useCombatLoop';

const INVALID = [undefined, null, '', 'hacked', 7, NaN, {}, ['swift_blade'], 'toString'];

describe('Bênção Inicial', () => {
    it('só abre a escolha a partir do Andar 5', () => {
        const floors = [1, 4, STARTER_BLESSING_FLOOR, 130];

        const open = floors.map(floor => canChooseStarterBlessing(null, floor));

        expect(open).toEqual([false, false, true, true]);
    });

    it('aceita cada uma das três bênçãos', () => {
        const chosen = STARTER_BLESSINGS.map(b => chooseStarterBlessing(null, b.id, 5)?.id);

        expect(chosen).toEqual(['swift_blade', 'merchant_purse', 'arcane_focus']);
    });

    it('bloqueia a troca e a escolha repetida na mesma run', () => {
        const swap = chooseStarterBlessing('swift_blade', 'merchant_purse', 50);
        const repeat = chooseStarterBlessing('swift_blade', 'swift_blade', 50);

        expect([swap, repeat]).toEqual([null, null]);
    });

    it('recusa andar inválido ou bênção desconhecida', () => {
        const badFloors = [NaN, Infinity, -5, '5', null, undefined].map(f => chooseStarterBlessing(null, 'swift_blade', f));
        const badIds = INVALID.map(id => chooseStarterBlessing(null, id, 5));

        expect([...badFloors, ...badIds].every(r => r === null)).toBe(true);
    });

    it('cada bênção muda só o seu número', () => {
        const effects = STARTER_BLESSINGS.map(b => getBlessingEffects(b.id));

        expect(effects).toEqual([
            { damageMult: 1.2, goldMult: 1, ultimateMult: 1 },
            { damageMult: 1, goldMult: 1.25, ultimateMult: 1 },
            { damageMult: 1, goldMult: 1, ultimateMult: 1.3 }
        ]);
    });

    it('Bolsa do Mercador paga 25% a mais pelo chefe', () => {
        const base = calculateBossRewards({ bossLevel: 8 });

        const blessed = calculateBossRewards({ bossLevel: 8, finalGoldMult: getBlessingEffects('merchant_purse').goldMult });

        expect(blessed.goldGain).toBe(base.goldGain * 1.25);
        expect(blessed.xpGain).toBe(base.xpGain);
    });

    it('Foco Arcano carrega o Ultimate 30% mais rápido', () => {
        const base = nextUltimateCharge(0).nextCharge;

        const blessed = nextUltimateCharge(0, getBlessingEffects('arcane_focus').ultimateMult).nextCharge;

        expect(blessed).toBeCloseTo(base * 1.3);
    });

    it('save legado ou adulterado fica neutro e pode escolher', () => {
        const restored = INVALID.map(sanitizeStarterBlessing);

        expect(restored.every(id => id === null)).toBe(true);
        expect(INVALID.every(raw => getBlessingEffects(raw) === NEUTRAL_BLESSING_EFFECTS)).toBe(true);
        expect(INVALID.every(raw => canChooseStarterBlessing(raw, 40))).toBe(true);
    });

    it('mantém a bênção válida do save', () => {
        expect(STARTER_BLESSINGS.map(b => sanitizeStarterBlessing(b.id))).toEqual(STARTER_BLESSINGS.map(b => b.id));
    });
});
