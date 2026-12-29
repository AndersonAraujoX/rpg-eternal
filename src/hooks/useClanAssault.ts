import { useCallback, useEffect, useRef, useState } from 'react';
import {
    ASSAULT_WARNING_MS, INITIAL_CLAN_ASSAULT, formatAssaultTime, getDefenseBonus, getReinforcementCost, restClanAssault, tickClanAssault,
    type ClanAssault, type ClanAssaultState
} from '../engine/clanAssault';
import { getDefenseReward } from '../engine/guildWarMoba';
import type { LogEntry, Territory } from '../engine/types';
import { soundManager } from '../engine/sound';
import { formatNumber } from '../utils';

interface ClanAssaultInput {
    territories: Territory[];
    setTerritories: React.Dispatch<React.SetStateAction<Territory[]>>;
    guildDefense: number;
    /** A equipe está lutando pelo território agora: o relógio espera o resultado */
    isDefending: () => boolean;
    gold: number;
    setGold: React.Dispatch<React.SetStateAction<number>>;
    gainGuildXp: (xp: number) => void;
    recordVictory: (clan: string) => void;
    addLog: (message: string, type?: LogEntry['type']) => void;
}

export function useClanAssault(input: ClanAssaultInput) {
    const [clanAssault, setState] = useState<ClanAssaultState>(INITIAL_CLAN_ASSAULT);
    const stateRef = useRef(clanAssault);
    const inputRef = useRef(input);
    useEffect(() => { inputRef.current = input; });

    const setClanAssault = useCallback((next: ClanAssaultState) => {
        stateRef.current = next;
        setState(next);
    }, []);

    /** Desfecho único do ataque, tenha a equipe lutado ou não. */
    const settle = useCallback((held: boolean, assault: ClanAssault, territory: Territory, fought: boolean) => {
        const { setTerritories, setGold, gainGuildXp, recordVictory, addLog } = inputRef.current;
        if (!held) {
            setTerritories(prev => prev.map(t => (t.id === territory.id ? { ...t, owner: assault.clan } : t)));
            addLog(`🔥 O clã ${assault.clan} tomou ${territory.name}. O bônus parou até você reconquistar o território.`, 'danger');
            return;
        }
        const reward = getDefenseReward(territory.difficulty);
        const xp = fought ? reward.guildXp : Math.floor(reward.guildXp / 2);
        gainGuildXp(xp);
        recordVictory(assault.clan);
        if (fought) setGold(g => g + reward.gold);
        addLog(`🛡️ ${territory.name} resistiu ao clã ${assault.clan}! +${formatNumber(xp)} XP da guilda${fought ? `, +${formatNumber(reward.gold)} de ouro` : ''} e 1 vitória contra ele.`, 'success');
    }, []);

    useEffect(() => {
        let last = Date.now();
        const timer = setInterval(() => {
            const now = Date.now();
            const elapsed = now - last;
            last = now;
            const { territories, guildDefense, isDefending, addLog } = inputRef.current;
            if (isDefending()) return;
            const { state, event } = tickClanAssault(stateRef.current, elapsed, territories, guildDefense);
            if (state !== stateRef.current) setClanAssault(state);
            if (!event) return;

            const { territory, assault } = event;
            if (event.type === 'warning') {
                addLog(`⚔️ O clã ${assault.clan} marcha contra ${territory.name}! Chega em ${formatAssaultTime(ASSAULT_WARNING_MS)}. Defenda ou envie reforços no mapa de guerra.`, 'danger');
                soundManager.playHit();
            } else {
                settle(event.type === 'held', assault, territory, false);
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [setClanAssault, settle]);

    const reinforceTerritory = useCallback(() => {
        const { territories, gold, setGold, addLog } = inputRef.current;
        const { assault } = stateRef.current;
        const territory = territories.find(t => t.id === assault?.territoryId);
        if (!assault || !territory || assault.reinforced) return;
        const cost = getReinforcementCost(territory);
        if (gold < cost) {
            addLog(`Ouro insuficiente! Os reforços custam ${formatNumber(cost)}.`, 'error');
            return;
        }
        setGold(g => Math.max(0, g - cost));
        setClanAssault({ ...stateRef.current, assault: { ...assault, reinforced: true } });
        addLog(`Reforços enviados para ${territory.name}.`, 'action');
    }, [setClanAssault]);

    /** O que a batalha de defesa precisa saber, ou nada se não houver ataque em curso. */
    const getDefenseSetup = useCallback(() => {
        const { territories, guildDefense } = inputRef.current;
        const { assault } = stateRef.current;
        const territory = territories.find(t => t.id === assault?.territoryId && t.owner === 'player');
        if (!assault || !territory) return null;
        return { territory, clan: assault.clan, power: assault.power, bonus: getDefenseBonus(territory, guildDefense, assault.reinforced) };
    }, []);

    /** Encerra o ataque com o resultado da batalha jogada. */
    const finishDefense = useCallback((held: boolean, territoryId: string) => {
        const { assault } = stateRef.current;
        const territory = inputRef.current.territories.find(t => t.id === territoryId);
        if (!assault || !territory || assault.territoryId !== territoryId) return;
        setClanAssault(restClanAssault());
        settle(held, assault, territory, true);
    }, [setClanAssault, settle]);

    return { clanAssault, setClanAssault, reinforceTerritory, getDefenseSetup, finishDefense };
}
