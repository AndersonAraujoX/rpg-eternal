/** Leitura tática da luta: previsão de vitória, vantagem elemental do time e motivo da derrota por tempo. */
import {
    BOSS_CLOCK_SECONDS, BREAK_CLOCK_BONUS, ELEMENT_LABELS, SHELL_DAMAGE_MULT, SHELL_SECONDS, VULNERABLE_DAMAGE_MULT, VULNERABLE_SECONDS,
    estimateKillSeconds, getWeakness, type BossFight, type BossFightView
} from './bossFight';
import { getDamageStat } from './classes';
import { getElementalMult } from './combat';
import { COMBAT_STANCES, getStance, type CombatStance, type CombatStanceId } from './combatStance';
import type { Hero } from './types';
import { formatNumber } from '../utils';

export type TeamMember = Pick<Hero, 'element' | 'class' | 'stats'>;

/** Multiplicador elemental médio do time, com mais peso para quem causa mais dano. 1 = neutro. */
export function getTeamElementalMult(team: readonly TeamMember[], bossElement: string): number {
    let total = 0;
    let weighted = 0;
    for (const hero of team) {
        const power = hero.stats[getDamageStat(hero.class, hero.stats)];
        if (!(power > 0) || !Number.isFinite(power)) continue;
        total += power;
        weighted += power * getElementalMult(hero.element, bossElement);
    }
    return total > 0 ? weighted / total : 1;
}

export interface BossTtk {
    /** Infinito quando o time não causa dano */
    secondsToKill: number;
    willWin: boolean;
    /** Quanto de DPS falta para vencer a tempo, em % do DPS atual */
    deficitPct: number;
}

interface TtkInput {
    hp: number;
    maxHp: number;
    partyDps: number;
    /** Ritmo do relógio, já com a postura */
    timerRate: number;
}

/** Compara o tempo para derrotar o Chefe (contando a Carapaça) com o relógio no ritmo da postura. */
export function calculateBossTtk(fight: BossFight, { hp, maxHp, partyDps, timerRate }: TtkInput): BossTtk {
    const dps = partyDps > 0 && Number.isFinite(partyDps) ? partyDps : 0;
    const secondsToKill = estimateKillSeconds(fight, hp, maxHp, dps);
    if (secondsToKill === 0) return { secondsToKill, willWin: true, deficitPct: 0 };
    if (dps === 0) return { secondsToKill, willWin: false, deficitPct: Infinity };

    const available = fight.hasClock ? fight.clockLeft / timerRate : Infinity;
    if (secondsToKill <= available) return { secondsToKill, willWin: true, deficitPct: 0 };
    if (!(available > 0)) return { secondsToKill, willWin: false, deficitPct: Infinity };

    // A Carapaça começa mais cedo com mais dano, então a conta não é direta: busca o menor DPS que vence.
    // O teto supõe a Carapaça de pé a luta inteira.
    let low = 1;
    let high = Math.max(1, hp / (available * SHELL_DAMAGE_MULT * dps));
    for (let i = 0; i < 30; i++) {
        const mid = (low + high) / 2;
        if (estimateKillSeconds(fight, hp, maxHp, dps * mid) <= available) high = mid;
        else low = mid;
    }
    return { secondsToKill, willWin: false, deficitPct: toPercent(high - 1) };
}

/** Arredonda para cima, sem deixar o erro da conta virar 1% a mais */
const toPercent = (ratio: number): number => Math.max(1, Math.ceil(ratio * 100 - 1e-4));

const BASE_CRIT = 0.1;
const ULTIMATE_MULT = 5;
const ULTIMATE_TURNS = 20;

/** Dano que a postura rende por volta do relógio, com crítico e Ultimate médios. */
const getStanceValue = (stance: CombatStance): number => {
    const ultimateShare = stance.ultimateMult / ULTIMATE_TURNS;
    return stance.damageMult * (1 + BASE_CRIT + stance.critChance) * (1 + (ULTIMATE_MULT - 1) * ultimateShare) / stance.clockRate;
};

/** Quanto a mais o time causaria numa tentativa em que o Ultimate quebra a Carapaça. */
const getShellBreakGain = (clockRate: number): number => {
    const lost = SHELL_SECONDS * (1 - SHELL_DAMAGE_MULT);
    const gained = lost + VULNERABLE_SECONDS * (VULNERABLE_DAMAGE_MULT - 1) + BREAK_CLOCK_BONUS / clockRate;
    return gained / (BOSS_CLOCK_SECONDS / clockRate - lost);
};

/** Perda elemental a partir da qual ela explica a derrota */
const BLAMABLE_TEAM_MULT = 0.9;

export interface TimeoutInput {
    /** Estado da luta no turno em que o relógio zerou */
    fight: BossFight;
    /** Vida que sobrou ao Chefe */
    hpLeft: number;
    bossElement: string;
    stance: CombatStanceId;
    timerRate: number;
    /** Multiplicador elemental médio do time */
    teamMult: number;
}

/** Explica em uma frase por que o tempo acabou, pela causa que mais pesou. */
export function diagnoseTimeoutFailure({ fight, hpLeft, bossElement, stance, timerRate, teamMult }: TimeoutInput): string {
    const dealt = fight.startHp - hpLeft;
    if (!(dealt > 0)) return 'Seu time não causou dano suficiente para ferir o Chefe.';

    const missing = hpLeft / dealt;
    const missingText = `faltou +${formatNumber(toPercent(missing))}% de DPS`;

    if (teamMult <= BLAMABLE_TEAM_MULT) {
        const weakness = getWeakness(bossElement);
        return `Desvantagem elemental: seu time causou ${Math.round((1 - teamMult) * 100)}% menos dano e ${missingText}${weakness ? `; use heróis de ${ELEMENT_LABELS[weakness.element]}` : ''}.`;
    }
    if (fight.shellUsed && !fight.shellBroken && missing <= getShellBreakGain(timerRate)) {
        return `A Carapaça não foi quebrada e ${missingText}: guarde o Ultimate para quando ela subir.`;
    }
    const current = getStance(stance);
    const best = COMBAT_STANCES.reduce((a, b) => getStanceValue(b) > getStanceValue(a) ? b : a);
    if (best.id !== current.id && missing <= getStanceValue(best) / getStanceValue(current) - 1) {
        return `Postura inadequada: ${missingText}, e a ${best.name} deve cobrir essa diferença.`;
    }
    return `Dano insuficiente: ${missingText} para vencer a tempo.`;
}

interface DescribeInput extends TtkInput, Pick<BossFightView, 'heavyHit' | 'reaction' | 'teamMult'> {}

export const describeBossFight = (fight: BossFight, { heavyHit, reaction, teamMult, ...input }: DescribeInput): BossFightView => {
    const { secondsToKill, willWin, deficitPct } = calculateBossTtk(fight, input);
    return {
        hasClock: fight.hasClock, milestone: fight.milestone,
        clockSeconds: fight.clockLeft / input.timerRate,
        clockPercent: Math.min(100, (fight.clockLeft / BOSS_CLOCK_SECONDS) * 100),
        killSeconds: secondsToKill, willWin, deficitPct, teamMult,
        shellLeft: fight.shellLeft, vulnerableLeft: fight.vulnerableLeft, heavyHit, reaction
    };
};
