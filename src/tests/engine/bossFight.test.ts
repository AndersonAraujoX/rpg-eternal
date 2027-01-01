import { describe, expect, it } from 'vitest';
import {
    BOSS_CLOCK_SECONDS, EMPTY_DPS, SHELL_SECONDS, VULNERABLE_SECONDS, breakShell, describeBossFight, endBossTurn, estimateKillSeconds, formatFightTime,
    getDamageTakenMult, getReaction, getTrackedDps, getWeakness, isMilestoneBoss, scaleTurnDamage, shouldReleaseUltimate, startBossFight, syncBossFight,
    trackDps, type BossFight
} from '../../engine/bossFight';
import { COMBAT_STANCES, getStance, sanitizeTactics, type CombatStance } from '../../engine/combatStance';
import { nextUltimateCharge } from '../../hooks/useCombatLoop';
import type { CombatEvent } from '../../engine/types';

const turn = { maxHp: 1000, seconds: 1, clockRate: 1, frozen: false };

describe('posturas', () => {
    it('têm os números combinados', () => {
        expect(getStance('aggressive')).toMatchObject({ damageMult: 1.25, critChance: 0.1, clockRate: 1.2 });
        expect(getStance('balanced')).toMatchObject({ damageMult: 1, critChance: 0, clockRate: 1, ultimateMult: 1, reactionMult: 1 });
        expect(getStance('tactical')).toMatchObject({ damageMult: 0.85, clockRate: 0.85, ultimateMult: 1.45 });
    });

    it.each([undefined, null, 7, 'x', {}, { stance: 'berserk', autoUltimate: 'sim' }])('save antigo ou inválido (%j) vira Equilibrada com Ultimate automático', raw => {
        expect(sanitizeTactics(raw)).toEqual({ stance: 'balanced', autoUltimate: true });
    });

    it('mantém a escolha salva', () => {
        expect(sanitizeTactics({ stance: 'tactical', autoUltimate: false })).toEqual({ stance: 'tactical', autoUltimate: false });
    });
});

describe('luta com o Chefe', () => {
    it('marco é todo nível múltiplo de 10', () => {
        expect([0, 9, 10, 50, 101].map(isMilestoneBoss)).toEqual([false, false, true, true, false]);
    });

    it('na Torre só os marcos têm relógio; no mundo, todos', () => {
        expect(startBossFight('tower', 11, 1).hasClock).toBe(false);
        expect(startBossFight('tower', 20, 1).hasClock).toBe(true);
        expect(startBossFight('world', 11, 1).hasClock).toBe(true);
    });

    it('continua a mesma luta e recomeça com outro Chefe ou vida refeita', () => {
        const fight = { ...startBossFight('world', 10, 1000), clockLeft: 12, lastHp: 400 };
        expect(syncBossFight(fight, 'world', 10, 380)).toBe(fight);
        expect(syncBossFight(fight, 'world', 11, 380).clockLeft).toBe(BOSS_CLOCK_SECONDS);
        expect(syncBossFight(fight, 'tower', 10, 380).clockLeft).toBe(BOSS_CLOCK_SECONDS);
        expect(syncBossFight(fight, 'world', 10, 1000).clockLeft).toBe(BOSS_CLOCK_SECONDS);
        expect(syncBossFight(null, 'world', 10, 1000).startHp).toBe(1000);
    });

    it('ergue a Carapaça aos 50% só em marco, uma vez, e ela dura 6 s com o relógio correndo', () => {
        let { fight, shellRaised } = endBossTurn(startBossFight('world', 10, 1000), { ...turn, hp: 500 });
        expect(shellRaised).toBe(true);
        expect(getDamageTakenMult(fight)).toBe(0.5);
        for (let i = 0; i < SHELL_SECONDS; i++) ({ fight, shellRaised } = endBossTurn(fight, { ...turn, hp: 490 }));
        expect(shellRaised).toBe(false);
        expect(getDamageTakenMult(fight)).toBe(1);
        expect(fight.clockLeft).toBe(BOSS_CLOCK_SECONDS - 1 - SHELL_SECONDS);
        expect(endBossTurn(startBossFight('world', 9, 1000), { ...turn, hp: 100 }).shellRaised).toBe(false);
        expect(endBossTurn(startBossFight('world', 10, 1000), { ...turn, hp: 501 }).shellRaised).toBe(false);
    });

    it('Ultimate na Carapaça quebra, soma 5 s e dobra o dano por 8 s', () => {
        const shelled: BossFight = { ...startBossFight('world', 10, 1000), shellLeft: 4, shellUsed: true, clockLeft: 30 };
        const { fight, broke } = breakShell(shelled, true);
        expect(broke).toBe(true);
        expect(fight).toMatchObject({ shellLeft: 0, vulnerableLeft: VULNERABLE_SECONDS, clockLeft: 35 });
        expect(getDamageTakenMult(fight)).toBe(2);
        expect(breakShell(shelled, false)).toEqual({ fight: shelled, broke: false });
        expect(breakShell(startBossFight('world', 10, 1000), true).broke).toBe(false);
    });

    it('sem tempo, o marco recupera metade do dano e a Carapaça volta', () => {
        const fight = { ...startBossFight('tower', 10, 1000), clockLeft: 0.5, shellUsed: true };
        const out = endBossTurn(fight, { ...turn, hp: 200 });
        expect(out).toMatchObject({ expired: true, recoveredHp: 400 });
        expect(out.fight).toMatchObject({ startHp: 600, lastHp: 600, clockLeft: BOSS_CLOCK_SECONDS, shellUsed: false });
    });

    it('Chefe comum não recupera vida, e andar comum da Torre nunca expira', () => {
        expect(endBossTurn({ ...startBossFight('world', 9, 1000), clockLeft: 0.5 }, { ...turn, hp: 200 })).toMatchObject({ expired: true, recoveredHp: 0 });
        expect(endBossTurn(startBossFight('tower', 9, 1000), { ...turn, seconds: 9999, hp: 200 }).expired).toBe(false);
    });

    it('congelado para o relógio', () => {
        expect(endBossTurn(startBossFight('world', 9, 1000), { ...turn, hp: 900, frozen: true }).fight.clockLeft).toBe(BOSS_CLOCK_SECONDS);
    });
});

describe('dano e Ultimate', () => {
    it('escala o total, as fontes e os números na tela', () => {
        const events = [
            { id: 'a', type: 'damage', text: '101' }, { id: 'b', type: 'damage', text: 'COMBO: X!' }, { id: 'c', type: 'reaction', text: 'QUEIMADURA!', value: 50 }, { id: 'd', type: 'heal', text: 'HEAL', value: 9 }
        ] as CombatEvent[];
        const input = { totalDmg: 151, damageSources: { heroes: 101, reactions: 50, pets: 0 }, events };
        const half = scaleTurnDamage(input, 0.5);
        expect(half.totalDmg).toBe(75);
        expect(half.damageSources).toEqual({ heroes: 50, reactions: 25, pets: 0 });
        expect(half.events.map(e => [e.text, e.value])).toEqual([['50', undefined], ['COMBO: X!', undefined], ['QUEIMADURA!', 25], ['HEAL', 9]]);
        expect(scaleTurnDamage(input, 1)).toBe(input);
    });

    it('automático solta cheio; manual espera o pedido', () => {
        expect(shouldReleaseUltimate(100, true, false)).toBe(true);
        expect(shouldReleaseUltimate(100, false, false)).toBe(false);
        expect(shouldReleaseUltimate(100, false, true)).toBe(true);
        expect(shouldReleaseUltimate(95, true, true)).toBe(false);
    });
});

describe('previsão', () => {
    it('acompanha o dano médio e ignora entrada inválida', () => {
        let dps = EMPTY_DPS;
        expect(getTrackedDps(dps)).toBe(0);
        dps = trackDps(dps, 100, 1);
        expect(getTrackedDps(dps)).toBeCloseTo(100);
        expect(trackDps(dps, NaN, 1)).toBe(dps);
        expect(trackDps(dps, 5, 0)).toBe(dps);
        for (let i = 0; i < 100; i++) dps = trackDps(dps, 20, 0.5);
        expect(getTrackedDps(dps)).toBeCloseTo(40, 0);
    });

    it('conta a Carapaça que vem, a atual e a vulnerabilidade', () => {
        const fight = startBossFight('world', 10, 1000);
        expect(estimateKillSeconds(startBossFight('world', 9, 1000), 1000, 1000, 50)).toBe(20);
        expect(estimateKillSeconds(fight, 1000, 1000, 50)).toBe(23);
        expect(estimateKillSeconds({ ...fight, shellUsed: true, shellLeft: 2 }, 100, 1000, 50)).toBe(3);
        expect(estimateKillSeconds({ ...fight, shellUsed: true, vulnerableLeft: 8 }, 500, 1000, 50)).toBe(5);
        expect(estimateKillSeconds(fight, 0, 1000, 50)).toBe(0);
        expect(estimateKillSeconds(fight, 10, 1000, 0)).toBe(Infinity);
    });

    it('mostra o relógio em segundos reais do ritmo atual', () => {
        const at = (clockRate: number) => describeBossFight(startBossFight('world', 9, 1000), { hp: 1000, maxHp: 1000, dps: 10, clockRate, heavyHit: false, reaction: null }).clockSeconds;
        expect(at(1.2)).toBeCloseTo(50);
        expect(at(0.85)).toBeCloseTo(70.6, 1);
    });

    it('formata os tempos', () => {
        expect([0.2, 18, 600, 7200, 9e9, Infinity].map(formatFightTime)).toEqual(['1s', '18s', '10 min', '2 h', 'mais de 100 h', 'sem dano']);
    });

    it('lê a fraqueza da tabela do combate', () => {
        expect(getWeakness('fire')).toEqual({ element: 'water', bonusPercent: 50 });
        expect(getWeakness('dark')?.element).toBe('light');
        expect(getWeakness('neutral')).toBeNull();
    });

    it('pega a última reação do turno', () => {
        expect(getReaction([{ id: '1', type: 'reaction', text: 'QUEIMADURA!', value: 3 }, { id: '2', type: 'damage', text: '9' }])).toEqual({ id: '1', text: 'Queimadura', value: 3 });
        expect(getReaction([])).toBeNull();
    });
});

/** Maior vida de marco vencida em uma tentativa. `holdAt`: fração de vida a partir da qual o jogador guarda o Ultimate (0 = AFK). */
function bestBoss(stance: CombatStance, holdAt: number, startCharge: number): number {
    const wins = (maxHp: number): boolean => {
        let fight = startBossFight('tower', 10, maxHp);
        let hp = maxHp;
        let charge = startCharge;
        for (;;) {
            const hold = !fight.shellUsed && hp < maxHp * holdAt;
            const isUltimate = shouldReleaseUltimate(charge, !hold, false);
            fight = breakShell(fight, isUltimate).fight;
            const damage = 100 * stance.damageMult * (1 + 0.1 + stance.critChance) * (isUltimate ? 5 : 1) * getDamageTakenMult(fight);
            if (isUltimate || charge < 100) charge = nextUltimateCharge(charge, stance.ultimateMult).nextCharge;
            if (damage >= hp) return true;
            hp -= damage;
            const out = endBossTurn(fight, { hp, maxHp, seconds: 1, clockRate: stance.clockRate, frozen: false });
            if (out.expired) return false;
            fight = out.fight;
        }
    };
    let best = 5000;
    while (wins(best + 50)) best += 50;
    return best;
}

describe('equilíbrio', () => {
    it.each(COMBAT_STANCES.map(s => [s.id, s] as const))('na postura %s, guardar o Ultimate para a Carapaça vence Chefes mais altos', (_id, stance) => {
        // A carga vem da luta anterior: a média entre cargas iniciais tira a sorte do AFK acertar a Carapaça
        const charges = [0, 20, 40, 60, 80];
        const average = (best: (charge: number) => number) => charges.reduce((sum, c) => sum + best(c), 0) / charges.length;
        const afk = average(c => bestBoss(stance, 0, c));
        const timed = average(c => Math.max(...[0, 0.55, 0.6, 0.65, 0.7, 0.75].map(h => bestBoss(stance, h, c))));
        expect(timed).toBeGreaterThan(afk);
    });
});
