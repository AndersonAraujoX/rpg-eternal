import { useCallback, useEffect, useRef, useState } from 'react';
import {
    INITIAL_GUILD_EXPEDITION, getExpeditionChance, getExpeditionPower, getExpeditionXp, isExpeditionUnlocked, setExpeditionEnabled, tickGuildExpedition,
    type GuildExpeditionState
} from '../engine/guildExpedition';
import type { Guild, LogEntry, Territory } from '../engine/types';
import { formatNumber } from '../utils';

interface GuildExpeditionInput {
    territories: Territory[];
    setTerritories: React.Dispatch<React.SetStateAction<Territory[]>>;
    partyPower: number;
    guild: Guild | null;
    /** Os membros lutam ao seu lado numa batalha: a marcha espera */
    isInBattle: () => boolean;
    gainGuildXp: (xp: number) => void;
    recordVictory: (clan: string) => void;
    /** Prêmios próprios do lugar, como as relíquias */
    onConquer: (territory: Territory) => void;
    addLog: (message: string, type?: LogEntry['type']) => void;
}

export function useGuildExpedition(input: GuildExpeditionInput) {
    const [guildExpedition, setState] = useState<GuildExpeditionState>(INITIAL_GUILD_EXPEDITION);
    const stateRef = useRef(guildExpedition);
    const inputRef = useRef(input);
    useEffect(() => { inputRef.current = input; });

    const setGuildExpedition = useCallback((next: GuildExpeditionState) => {
        stateRef.current = next;
        setState(next);
    }, []);

    useEffect(() => {
        let last = Date.now();
        const timer = setInterval(() => {
            const now = Date.now();
            const elapsed = now - last;
            last = now;
            const { territories, setTerritories, partyPower, guild, isInBattle, gainGuildXp, recordVictory, onConquer, addLog } = inputRef.current;
            if (!isExpeditionUnlocked(guild) || isInBattle()) return;
            const power = getExpeditionPower(partyPower, guild);
            const { state, event } = tickGuildExpedition(stateRef.current, elapsed, territories, power);
            if (state !== stateRef.current) setGuildExpedition(state);
            if (!event) return;

            const { territory } = event;
            if (event.type === 'march') {
                addLog(`🚩 Membros da guilda marcham sozinhos contra ${territory.name}, com ${Math.round(getExpeditionChance(power, territory) * 100)}% de chance.`, 'info');
            } else if (event.type === 'repelled') {
                addLog(`Os membros da guilda não conseguiram tomar ${territory.name} e voltaram em segurança.`, 'info');
            } else {
                const xp = getExpeditionXp(territory.difficulty);
                setTerritories(prev => prev.map(t => (t.id === territory.id ? { ...t, owner: 'player' } : t)));
                gainGuildXp(xp);
                recordVictory(territory.owner);
                onConquer(territory);
                addLog(`🚩 Os membros da guilda conquistaram ${territory.name} sozinhos! +${formatNumber(xp)} XP da guilda.`, 'achievement');
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [setGuildExpedition]);

    const toggleGuildExpedition = useCallback(() => {
        setGuildExpedition(setExpeditionEnabled(stateRef.current, !stateRef.current.enabled));
    }, [setGuildExpedition]);

    return { guildExpedition, setGuildExpedition, toggleGuildExpedition };
}
