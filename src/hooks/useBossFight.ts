import { monsterLabel } from '../utils/labels';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    EMPTY_DPS, FAILED_ATTEMPT_RECOVERY, BREAK_CLOCK_BONUS, VULNERABLE_SECONDS, breakShell, endBossTurn, getDamageTakenMult,
    getReaction, getTrackedDps, scaleTurnDamage, shouldReleaseUltimate, startBossFight, syncBossFight, trackDps, type BossFight, type BossFightView,
    type DpsTracker, type FightMode
} from '../engine/bossFight';
import { describeBossFight, diagnoseTimeoutFailure, getTeamElementalMult, type TeamMember } from '../engine/combatTactics';
import { DEFAULT_TACTICS, getStance, type CombatStanceId, type CombatTactics } from '../engine/combatStance';
import { combatSound } from '../engine/combatSound';
import type { Boss, CombatEvent, LogEntry } from '../engine/types';

interface EngineTurn {
    totalDmg: number;
    damageSources?: { heroes: number; reactions: number; pets: number };
    events: CombatEvent[];
    crits?: number;
}

interface TurnOptions<T> {
    mode: FightMode;
    boss: Boss;
    /** Heróis em combate, para ler a vantagem elemental */
    team: readonly TeamMember[];
    /** Carga do Ultimate antes do turno */
    charge: number;
    seconds: number;
    /** Ritmo do relógio fora da postura (Arsenal) */
    clockRate: number;
    isFrozen: (turn: T) => boolean;
    /** Calcula o dano do turno sem Carapaça nem vulnerabilidade */
    resolve: (isUltimate: boolean) => T;
}

/** Postura, Ultimate e duelo com o Chefe. O laço do jogo chama `playTurn` a cada turno. */
export function useBossFight(addLog: (message: string, type?: LogEntry['type']) => void) {
    const [tactics, setTactics] = useState<CombatTactics>(DEFAULT_TACTICS);
    const tacticsRef = useRef(tactics);
    useEffect(() => { tacticsRef.current = tactics; }, [tactics]);
    const [view, setView] = useState<BossFightView | null>(null);

    // Uma luta por modo: sair da Torre e voltar não zera o relógio do outro Chefe
    const fights = useRef<Partial<Record<FightMode, BossFight>>>({});
    const dps = useRef<DpsTracker>(EMPTY_DPS);
    const ultimateRequested = useRef(false);
    const teamRef = useRef<readonly TeamMember[]>([]);

    const playTurn = useCallback(<T extends EngineTurn>({ mode, boss, team, charge, seconds, clockRate, isFrozen, resolve }: TurnOptions<T>) => {
        const { hp, maxHp } = boss.stats;
        teamRef.current = team;
        const teamMult = getTeamElementalMult(team, boss.element);
        const isUltimate = shouldReleaseUltimate(charge, tacticsRef.current.autoUltimate, ultimateRequested.current);
        // Um pedido vale só para a carga atual: clique repetido não guarda o próximo Ultimate
        ultimateRequested.current = false;

        const { fight, broke } = breakShell(syncBossFight(fights.current[mode], mode, boss.level, hp), isUltimate);
        if (broke) addLog(`💥 Carapaça quebrada! ${monsterLabel(boss.name)} fica vulnerável por ${VULNERABLE_SECONDS}s e o relógio ganha ${BREAK_CLOCK_BONUS}s.`, 'success');

        const raw = resolve(isUltimate);
        dps.current = trackDps(dps.current, raw.totalDmg, seconds);
        const turn = scaleTurnDamage(raw, getDamageTakenMult(fight));
        const defeated = turn.totalDmg >= hp;
        const rate = clockRate * getStance(tacticsRef.current.stance).clockRate;

        let recoveredHp = 0;
        let next = fight;
        let shellRaised = false;
        let failed = false;
        if (!defeated) {
            const outcome = endBossTurn(fight, { hp: hp - turn.totalDmg, maxHp, seconds, clockRate: rate, frozen: isFrozen(turn) });
            next = outcome.fight;
            recoveredHp = outcome.recoveredHp;
            shellRaised = outcome.shellRaised;
            failed = outcome.expired;
            if (outcome.shellRaised) addLog(`🛡️ ${monsterLabel(boss.name)} ergueu a Carapaça! Solte o Ultimate agora para quebrá-la.`, 'danger');
            if (outcome.expired) {
                const reason = diagnoseTimeoutFailure({
                    fight, hpLeft: hp - turn.totalDmg, bossElement: boss.element, stance: tacticsRef.current.stance, timerRate: rate, teamMult
                });
                addLog(`${fight.milestone
                    ? `⏱️ O tempo acabou! ${monsterLabel(boss.name)} recuperou ${FAILED_ATTEMPT_RECOVERY * 100}% do dano desta tentativa.`
                    : `⏱️ Tentativa falhou! O ${monsterLabel(boss.name)} ainda está vivo. Nova tentativa de 60s!`} ${reason}`, 'danger');
            }
        }
        const crit = (turn.crits ?? 0) > 0;
        const reaction = getReaction(turn.events);
        combatSound.playTurn({
            damage: turn.totalDmg, crit, reaction: reaction !== null, ultimate: isUltimate, shellRaised, shellBroken: broke, defeated, failed
        });
        fights.current[mode] = defeated ? undefined : next;
        setView(describeBossFight(next, {
            hp: defeated ? 0 : hp - turn.totalDmg + recoveredHp, maxHp, partyDps: getTrackedDps(dps.current), timerRate: rate, teamMult,
            heavyHit: isUltimate || crit || reaction !== null, reaction
        }));
        return { turn, isUltimate, defeated, recoveredHp };
    }, [addLog]);

    /** Chefe que acabou de chegar: relógio cheio já no primeiro quadro */
    const showNextBoss = useCallback((mode: FightMode, boss: Boss, clockRate: number) => {
        const { hp, maxHp } = boss.stats;
        setView(describeBossFight(startBossFight(mode, boss.level, hp), {
            hp, maxHp, partyDps: getTrackedDps(dps.current), timerRate: clockRate * getStance(tacticsRef.current.stance).clockRate,
            teamMult: getTeamElementalMult(teamRef.current, boss.element), heavyHit: false, reaction: null
        }));
    }, []);

    /** Dano de clique também respeita a Carapaça e a vulnerabilidade */
    const scaleClick = useCallback((mode: FightMode, damage: number) => {
        const fight = fights.current[mode];
        return fight ? Math.max(1, Math.floor(damage * getDamageTakenMult(fight))) : damage;
    }, []);

    const setStance = useCallback((stance: CombatStanceId) => {
        const from = getStance(tacticsRef.current.stance).damageMult;
        // A previsão responde na hora; os próximos turnos corrigem o resto
        dps.current = { ...dps.current, sum: dps.current.sum * (getStance(stance).damageMult / from) };
        tacticsRef.current = { ...tacticsRef.current, stance };
        setTactics(tacticsRef.current);
    }, []);

    const setAutoUltimate = useCallback((autoUltimate: boolean) => {
        ultimateRequested.current = false;
        tacticsRef.current = { ...tacticsRef.current, autoUltimate };
        setTactics(tacticsRef.current);
    }, []);

    const releaseUltimate = useCallback(() => { ultimateRequested.current = true; }, []);

    return useMemo(() => ({
        tactics, setTactics, tacticsRef, view, playTurn, showNextBoss, scaleClick, setStance, setAutoUltimate, releaseUltimate
    }), [tactics, view, playTurn, showNextBoss, scaleClick, setStance, setAutoUltimate, releaseUltimate]);
}

export type BossFightControls = ReturnType<typeof useBossFight>;
