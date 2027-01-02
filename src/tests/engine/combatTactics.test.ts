import { describe, expect, it } from 'vitest';
import { BOSS_CLOCK_SECONDS, estimateKillSeconds, startBossFight } from '../../engine/bossFight';
import { calculateBossTtk, describeBossFight, diagnoseTimeoutFailure, getTeamElementalMult, type TeamMember, type TimeoutInput } from '../../engine/combatTactics';

const hero = (element: string, attack: number, over: Partial<{ class: string; magic: number }> = {}) =>
    ({ element, class: over.class ?? 'Warrior', stats: { attack, magic: over.magic ?? 0 } }) as unknown as TeamMember;

const common = startBossFight('world', 9, 1000);
const milestone = startBossFight('tower', 10, 1000);

describe('getTeamElementalMult', () => {
    it('lê vantagem, desvantagem e neutro', () => {
        expect(getTeamElementalMult([hero('fire', 10)], 'water')).toBe(0.5);
        expect(getTeamElementalMult([hero('water', 10)], 'fire')).toBe(1.5);
        expect(getTeamElementalMult([hero('neutral', 10)], 'fire')).toBe(1);
    });

    it('pesa pelo atributo de dano de cada herói', () => {
        expect(getTeamElementalMult([hero('fire', 300), hero('neutral', 100)], 'water')).toBeCloseTo(0.625);
        expect(getTeamElementalMult([hero('fire', 1, { class: 'Mage', magic: 300 }), hero('neutral', 100)], 'water')).toBeCloseTo(0.625);
    });

    it('time vazio ou com atributo inválido é neutro', () => {
        expect(getTeamElementalMult([], 'water')).toBe(1);
        expect(getTeamElementalMult([hero('fire', NaN), hero('fire', 0)], 'water')).toBe(1);
    });
});

describe('calculateBossTtk', () => {
    const input = { hp: 1000, maxHp: 1000, partyDps: 20, timerRate: 1 };

    it('vence quando o dano cabe no relógio', () => {
        expect(calculateBossTtk(common, input)).toEqual({ secondsToKill: 50, willWin: true, deficitPct: 0 });
    });

    it('a postura muda o resultado pelo ritmo do relógio', () => {
        expect(calculateBossTtk(common, { ...input, partyDps: 18, timerRate: 1 }).willWin).toBe(true);
        expect(calculateBossTtk(common, { ...input, partyDps: 18, timerRate: 1.2 })).toMatchObject({ willWin: false, deficitPct: 12 });
        expect(calculateBossTtk(common, { ...input, partyDps: 15, timerRate: 0.85 }).willWin).toBe(true);
    });

    it('o déficit informado é o bastante para vencer, com e sem Carapaça', () => {
        for (const fight of [common, milestone]) {
            const { deficitPct } = calculateBossTtk(fight, { ...input, partyDps: 10 });
            const reach = (pct: number) => estimateKillSeconds(fight, 1000, 1000, 10 * (1 + pct / 100));
            expect(reach(deficitPct)).toBeLessThanOrEqual(BOSS_CLOCK_SECONDS);
            expect(reach(deficitPct - 1)).toBeGreaterThan(BOSS_CLOCK_SECONDS);
        }
    });

    it.each([0, NaN, -5, Infinity])('DPS inválido (%s) não vence nem quebra a conta', partyDps => {
        expect(calculateBossTtk(common, { ...input, partyDps })).toEqual({ secondsToKill: Infinity, willWin: false, deficitPct: Infinity });
    });

    it('Chefe derrotado e andar sem relógio não têm déficit', () => {
        expect(calculateBossTtk(common, { ...input, hp: 0, partyDps: 0 })).toEqual({ secondsToKill: 0, willWin: true, deficitPct: 0 });
        expect(calculateBossTtk(startBossFight('tower', 11, 1000), { ...input, partyDps: 1 })).toMatchObject({ willWin: true, deficitPct: 0 });
    });
});

describe('diagnoseTimeoutFailure', () => {
    const diagnose = (over: Partial<TimeoutInput> = {}) => diagnoseTimeoutFailure({
        fight: common, hpLeft: 500, bossElement: 'water', stance: 'balanced', timerRate: 1, teamMult: 1, ...over
    });

    it('aponta a desvantagem elemental e o elemento certo', () => {
        expect(diagnose({ teamMult: 0.5 })).toBe('Desvantagem elemental: seu time causou 50% menos dano e faltou +100% de DPS; use heróis de Natureza.');
    });

    it('desvantagem pequena não leva a culpa', () => {
        expect(diagnose({ teamMult: 0.95 })).toBe('Dano insuficiente: faltou +100% de DPS para vencer a tempo.');
    });

    it('aponta a Carapaça só se quebrá-la resolveria', () => {
        const fight = { ...milestone, shellUsed: true };
        expect(diagnose({ fight, hpLeft: 150 })).toContain('A Carapaça não foi quebrada');
        expect(diagnose({ fight, hpLeft: 600 })).toContain('Dano insuficiente');
        expect(diagnose({ fight: { ...fight, shellBroken: true }, hpLeft: 150 })).toContain('Dano insuficiente');
    });

    it('aponta a postura quando outra cobriria a diferença', () => {
        expect(diagnose({ hpLeft: 50 })).toBe('Postura inadequada: faltou +6% de DPS, e a Agressiva deve cobrir essa diferença.');
        expect(diagnose({ hpLeft: 50, stance: 'aggressive' })).toContain('Dano insuficiente');
    });

    it('sem dano não inventa porcentagem', () => {
        expect(diagnose({ hpLeft: 1000 })).toBe('Seu time não causou dano suficiente para ferir o Chefe.');
    });
});

describe('describeBossFight', () => {
    it('mostra o relógio em segundos reais do ritmo atual', () => {
        const at = (timerRate: number) => describeBossFight(common, { hp: 1000, maxHp: 1000, partyDps: 10, timerRate, teamMult: 1, heavyHit: false, reaction: null });
        expect(at(1.2).clockSeconds).toBeCloseTo(50);
        expect(at(0.85).clockSeconds).toBeCloseTo(70.6, 1);
        expect(at(1)).toMatchObject({ willWin: false, deficitPct: 67, teamMult: 1 });
    });
});
