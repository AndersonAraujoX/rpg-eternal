/** Regras do duelo com o Chefe: relógio, Carapaça dos Chefes de marco e previsão de vitória. */
import { getElementalMult } from './combat';
import type { CombatEvent, ElementType } from './types';

export const BOSS_CLOCK_SECONDS = 60;
export const MILESTONE_INTERVAL = 10;
export const SHELL_HP_RATIO = 0.5;
export const SHELL_SECONDS = 6;
export const SHELL_DAMAGE_MULT = 0.5;
export const BREAK_CLOCK_BONUS = 5;
export const VULNERABLE_SECONDS = 8;
export const VULNERABLE_DAMAGE_MULT = 2;
/** Parte do dano da tentativa que o Chefe de marco recupera quando o relógio zera */
export const FAILED_ATTEMPT_RECOVERY = 0.5;

export type FightMode = 'world' | 'tower';

export interface BossFight {
    /** Modo e nível do Chefe; muda quando o Chefe é outro */
    key: string;
    milestone: boolean;
    /** Na Torre, só os Chefes de marco têm relógio */
    hasClock: boolean;
    clockLeft: number;
    /** Vida do Chefe no começo da tentativa */
    startHp: number;
    lastHp: number;
    shellLeft: number;
    /** A Carapaça sobe uma vez por tentativa */
    shellUsed: boolean;
    vulnerableLeft: number;
}

export const isMilestoneBoss = (level: number): boolean => level > 0 && level % MILESTONE_INTERVAL === 0;

export function startBossFight(mode: FightMode, level: number, hp: number): BossFight {
    const milestone = isMilestoneBoss(level);
    return {
        key: `${mode}:${level}`, milestone, hasClock: mode === 'world' || milestone,
        clockLeft: BOSS_CLOCK_SECONDS, startHp: hp, lastHp: hp, shellLeft: 0, shellUsed: false, vulnerableLeft: 0
    };
}

/** Continua a luta atual ou começa outra: Chefe diferente, ou o mesmo de vida refeita. */
export const syncBossFight = (fight: BossFight | null | undefined, mode: FightMode, level: number, hp: number): BossFight =>
    fight && fight.key === `${mode}:${level}` && hp <= fight.lastHp ? fight : startBossFight(mode, level, hp);

export const getDamageTakenMult = (fight: BossFight): number =>
    fight.shellLeft > 0 ? SHELL_DAMAGE_MULT : fight.vulnerableLeft > 0 ? VULNERABLE_DAMAGE_MULT : 1;

/** O Ultimate solto na Carapaça a quebra antes de causar dano, então já acerta o Chefe vulnerável. */
export function breakShell(fight: BossFight, isUltimate: boolean): { fight: BossFight; broke: boolean } {
    if (!isUltimate || fight.shellLeft <= 0) return { fight, broke: false };
    return {
        fight: { ...fight, shellLeft: 0, vulnerableLeft: VULNERABLE_SECONDS, clockLeft: fight.clockLeft + BREAK_CLOCK_BONUS },
        broke: true
    };
}

export interface TurnOutcome {
    fight: BossFight;
    shellRaised: boolean;
    expired: boolean;
    /** Vida que o Chefe recupera pela tentativa perdida */
    recoveredHp: number;
}

/** Fecha um turno em que o Chefe sobreviveu com `hp`. */
export function endBossTurn(
    fight: BossFight, { hp, maxHp, seconds, clockRate, frozen }: { hp: number; maxHp: number; seconds: number; clockRate: number; frozen: boolean }
): TurnOutcome {
    const clockLeft = fight.hasClock && !frozen ? fight.clockLeft - seconds * clockRate : fight.clockLeft;
    if (clockLeft <= 0) {
        const recoveredHp = fight.milestone ? Math.max(0, Math.floor((fight.startHp - hp) * FAILED_ATTEMPT_RECOVERY)) : 0;
        const next = hp + recoveredHp;
        return {
            fight: { ...fight, clockLeft: BOSS_CLOCK_SECONDS, startHp: next, lastHp: next, shellLeft: 0, shellUsed: false, vulnerableLeft: 0 },
            shellRaised: false, expired: true, recoveredHp
        };
    }
    const shellRaised = fight.milestone && !fight.shellUsed && hp <= maxHp * SHELL_HP_RATIO;
    return {
        fight: {
            ...fight, clockLeft, lastHp: hp,
            shellLeft: shellRaised ? SHELL_SECONDS : Math.max(0, fight.shellLeft - seconds),
            shellUsed: fight.shellUsed || shellRaised,
            vulnerableLeft: Math.max(0, fight.vulnerableLeft - seconds)
        },
        shellRaised, expired: false, recoveredHp: 0
    };
}

interface TurnDamage {
    totalDmg: number;
    damageSources?: { heroes: number; reactions: number; pets: number };
    events: CombatEvent[];
}

/** Aplica a Carapaça ou a vulnerabilidade a todo o dano do turno, inclusive aos números na tela. */
export function scaleTurnDamage<T extends TurnDamage>(turn: T, mult: number): T {
    if (mult === 1) return turn;
    const scale = (n: number) => Math.floor(n * mult);
    return {
        ...turn,
        totalDmg: scale(turn.totalDmg),
        damageSources: turn.damageSources && {
            heroes: scale(turn.damageSources.heroes), reactions: scale(turn.damageSources.reactions), pets: scale(turn.damageSources.pets)
        },
        events: turn.events.map(e => e.type === 'damage' && /^\d+$/.test(e.text) ? { ...e, text: `${scale(Number(e.text))}` }
            : e.type === 'reaction' && e.value ? { ...e, value: scale(e.value) } : e)
    };
}

/** Automático solta ao carregar; manual segura em 100 até o pedido do jogador. */
export const shouldReleaseUltimate = (charge: number, auto: boolean, requested: boolean): boolean => charge >= 100 && (auto || requested);

const DPS_WINDOW_SECONDS = 12;

/** Média móvel do dano por segundo, sem o efeito da Carapaça nem da vulnerabilidade. */
export interface DpsTracker { sum: number; weight: number }
export const EMPTY_DPS: Readonly<DpsTracker> = { sum: 0, weight: 0 };

export function trackDps(tracker: DpsTracker, damage: number, seconds: number): DpsTracker {
    if (!(seconds > 0) || !Number.isFinite(damage)) return tracker;
    const share = 1 - Math.exp(-seconds / DPS_WINDOW_SECONDS);
    return { sum: tracker.sum * (1 - share) + (damage / seconds) * share, weight: tracker.weight * (1 - share) + share };
}

export const getTrackedDps = (tracker: DpsTracker): number => tracker.weight > 0 ? tracker.sum / tracker.weight : 0;

/** Segundos até derrotar o Chefe, contando a Carapaça que ainda vai subir. Infinito sem dano. */
export function estimateKillSeconds(fight: BossFight, hp: number, maxHp: number, dps: number): number {
    if (hp <= 0) return 0;
    if (!(dps > 0)) return Infinity;
    const phases: { mult: number; seconds: number }[] = [];
    if (fight.shellLeft > 0) phases.push({ mult: SHELL_DAMAGE_MULT, seconds: fight.shellLeft });
    else if (fight.vulnerableLeft > 0) phases.push({ mult: VULNERABLE_DAMAGE_MULT, seconds: fight.vulnerableLeft });
    else if (fight.milestone && !fight.shellUsed) {
        phases.push({ mult: 1, seconds: Math.max(0, hp - maxHp * SHELL_HP_RATIO) / dps }, { mult: SHELL_DAMAGE_MULT, seconds: SHELL_SECONDS });
    }
    let elapsed = 0;
    let left = hp;
    for (const { mult, seconds } of phases) {
        if (left <= dps * mult * seconds) return elapsed + left / (dps * mult);
        left -= dps * mult * seconds;
        elapsed += seconds;
    }
    return elapsed + left / dps;
}

export const formatFightTime = (seconds: number): string => {
    if (!Number.isFinite(seconds)) return 'sem dano';
    if (seconds < 100) return `${Math.max(1, Math.ceil(seconds))}s`;
    if (seconds < 5400) return `${Math.round(seconds / 60)} min`;
    return seconds < 360_000 ? `${Math.round(seconds / 3600)} h` : 'mais de 100 h';
};

const ATTACK_ELEMENTS: readonly ElementType[] = ['fire', 'water', 'nature', 'light', 'dark'];
export const ELEMENT_LABELS: Record<ElementType, string> = {
    fire: 'Fogo', water: 'Água', nature: 'Natureza', light: 'Luz', dark: 'Trevas', neutral: 'Neutro'
};

/** Elemento que causa mais dano ao Chefe, lido da mesma tabela do combate. */
export function getWeakness(element: string): { element: ElementType; bonusPercent: number } | null {
    const weak = ATTACK_ELEMENTS.find(atk => getElementalMult(atk, element) > 1);
    return weak ? { element: weak, bonusPercent: Math.round((getElementalMult(weak, element) - 1) * 100) } : null;
}

/** O que a tela de combate mostra do duelo. */
export interface BossFightView {
    hasClock: boolean;
    milestone: boolean;
    /** Segundos reais até o relógio zerar, já no ritmo atual */
    clockSeconds: number;
    clockPercent: number;
    killSeconds: number;
    shellLeft: number;
    vulnerableLeft: number;
    /** O último turno teve crítico ou Ultimate */
    heavyHit: boolean;
    reaction: { id: string; text: string; value: number } | null;
}

const REACTION_LABELS: Record<string, string> = { 'QUEIMADURA!': 'Queimadura' };

export const getReaction = (events: readonly CombatEvent[]): BossFightView['reaction'] => {
    const event = events.filter(e => e.type === 'reaction').at(-1);
    return event ? { id: event.id, text: REACTION_LABELS[event.text] ?? event.text, value: event.value ?? 0 } : null;
};

export const describeBossFight = (
    fight: BossFight,
    { hp, maxHp, dps, clockRate, heavyHit, reaction }: { hp: number; maxHp: number; dps: number; clockRate: number } & Pick<BossFightView, 'heavyHit' | 'reaction'>
): BossFightView => ({
    hasClock: fight.hasClock, milestone: fight.milestone,
    clockSeconds: fight.clockLeft / clockRate,
    clockPercent: Math.min(100, (fight.clockLeft / BOSS_CLOCK_SECONDS) * 100),
    killSeconds: estimateKillSeconds(fight, hp, maxHp, dps),
    shellLeft: fight.shellLeft, vulnerableLeft: fight.vulnerableLeft, heavyHit, reaction
});
