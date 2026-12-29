import { useCallback, useEffect, useRef, useState } from 'react';
import {
    ASSAULT_WARNING_MS, INITIAL_CLAN_ASSAULT, formatAssaultTime, getReinforcementCost, tickClanAssault, type ClanAssaultState
} from '../engine/clanAssault';
import type { LogEntry, Territory } from '../engine/types';
import { soundManager } from '../engine/sound';
import { formatNumber } from '../utils';

interface ClanAssaultInput {
    territories: Territory[];
    setTerritories: React.Dispatch<React.SetStateAction<Territory[]>>;
    guildDefense: number;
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

    useEffect(() => {
        let last = Date.now();
        const timer = setInterval(() => {
            const now = Date.now();
            const elapsed = now - last;
            last = now;
            const { territories, guildDefense, setTerritories, gainGuildXp, recordVictory, addLog } = inputRef.current;
            const { state, event } = tickClanAssault(stateRef.current, elapsed, territories, guildDefense);
            if (state !== stateRef.current) setClanAssault(state);
            if (!event) return;

            const { territory, assault } = event;
            if (event.type === 'warning') {
                addLog(`⚔️ O clã ${assault.clan} marcha contra ${territory.name}! Chega em ${formatAssaultTime(ASSAULT_WARNING_MS)}. Reforce a defesa no mapa de guerra.`, 'danger');
                soundManager.playHit();
            } else if (event.type === 'held') {
                const xp = Math.floor(territory.difficulty / 2);
                gainGuildXp(xp);
                recordVictory(assault.clan);
                addLog(`🛡️ ${territory.name} resistiu ao clã ${assault.clan}! +${formatNumber(xp)} XP da guilda e 1 vitória contra ele.`, 'success');
            } else {
                setTerritories(prev => prev.map(t => (t.id === territory.id ? { ...t, owner: assault.clan } : t)));
                addLog(`🔥 O clã ${assault.clan} tomou ${territory.name}. O bônus parou até você reconquistar o território.`, 'danger');
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [setClanAssault]);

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

    return { clanAssault, setClanAssault, reinforceTerritory };
}
