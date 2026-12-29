import { useCallback, useEffect, useRef, useState } from 'react';
import type { Guild, GuildRole, LogEntry, WeeklyTask } from '../engine/types';
import { WEEKLY_POINTS, advanceWeekly } from '../engine/guildWeekly';
import { addChampions, setChampionRole as withChampionRole, type Recruit } from '../engine/guildChampions';
import {
    CLAN_TECHNIQUES, MONUMENT_DEFINITIONS, applyGuildXp, cleanGuildName, createGuild, getClanVictories, getGuildNameError,
    getMonumentCost, getTechniqueLevel, learnTechnique, recordClanVictory
} from '../engine/guild';
import { soundManager } from '../engine/sound';
import { formatNumber } from '../utils';

export const useGuild = (
    initialGuild: Guild | null,
    gold: number,
    setGold: React.Dispatch<React.SetStateAction<number>>,
    addLog: (message: string, type?: LogEntry['type']) => void,
    guildXpMultiplier: number = 1.0
) => {
    const [guild, setGuild] = useState<Guild | null>(initialGuild);

    // Um aviso só para todas as fontes de XP: doação, conquista, Arena e World Boss
    const lastSeen = useRef(guild);
    useEffect(() => {
        const before = lastSeen.current;
        lastSeen.current = guild;
        if (!guild || before?.id !== guild.id) return;
        CLAN_TECHNIQUES
            .filter(t => getClanVictories(before, t.clan) < t.victories && getClanVictories(guild, t.clan) >= t.victories)
            .forEach(t => addLog(`Vitória contra ${t.clan}: a guilda já pode aprender ${t.name}.`, 'achievement'));
        if ((guild.bonusPoints || 0) > (before.bonusPoints || 0)) {
            addLog(`Objetivo da semana concluído! +${WEEKLY_POINTS} ponto de técnica para a guilda.`, 'achievement');
        }
        if (guild.level <= before.level) return;
        const gained = guild.level - before.level;
        addLog(`A guilda ${guild.name} chegou ao nível ${guild.level}! +${gained} ${gained === 1 ? 'ponto' : 'pontos'} de técnica.`, 'achievement');
        soundManager.playLevelUp();
    }, [guild, addLog]);

    const gainGuildXp = useCallback((xp: number, newMembers = 0) => {
        setGuild(prev => (prev ? applyGuildXp(prev, xp, newMembers) : prev));
    }, []);

    /** Lutadores da Arena: +1 membro e +500 XP cada, e os mais fortes viram campeões */
    const recruitFighters = useCallback((recruits: Recruit[]) => {
        setGuild(prev => (prev ? addChampions(applyGuildXp(prev, recruits.length * 500, recruits.length), recruits) : prev));
    }, []);

    const setChampionRole = useCallback((name: string, role: GuildRole) => {
        setGuild(prev => (prev ? withChampionRole(prev, name, role) : prev));
    }, []);

    const advanceWeeklyTask = useCallback((task: WeeklyTask, amount = 1) => {
        const now = Date.now();
        setGuild(prev => (prev ? advanceWeekly(prev, task, amount, now) : prev));
    }, []);

    /** Vitória em batalha; repetir a luta em um território já seu não conta */
    const recordVictory = useCallback((owner: string) => {
        if (owner === 'player') return;
        setGuild(prev => (prev ? recordClanVictory(prev, owner) : prev));
        advanceWeeklyTask('war');
    }, [advanceWeeklyTask]);

    const foundGuild = (name: string) => {
        if (guild || getGuildNameError(name)) return;
        const next = createGuild(name);
        setGuild(next);
        addLog(`Você fundou a guilda ${next.name}!`, 'achievement');
        soundManager.playLevelUp();
    };

    const renameGuild = (name: string) => {
        const clean = cleanGuildName(name);
        if (!guild || clean === guild.name || getGuildNameError(name)) return;
        setGuild(prev => (prev ? { ...prev, name: clean } : prev));
        addLog(`Sua guilda agora se chama ${clean}.`, 'action');
    };

    const learnClanTechnique = (id: string) => {
        const technique = CLAN_TECHNIQUES.find(t => t.id === id);
        if (!guild || !technique || learnTechnique(guild, id) === guild) return;
        setGuild(prev => (prev ? learnTechnique(prev, id) : prev));
        addLog(`${technique.name} (${technique.clan}) chegou ao nível ${getTechniqueLevel(guild, id) + 1}.`, 'craft');
        soundManager.playLevelUp();
    };

    const contributeGuild = (amount: number) => {
        if (!guild || gold < amount) return;
        setGold(g => Math.max(0, g - amount));
        setGuild(prev => {
            if (!prev) return null;
            const next = applyGuildXp(prev, (amount / 10) * guildXpMultiplier);
            return { ...next, totalContribution: (prev.totalContribution || 0) + amount };
        });
        addLog(`Você doou ${formatNumber(amount)} de ouro à guilda.`, 'action');
    };

    const upgradeMonument = (monumentId: string) => {
        if (!guild) return;
        const monument = MONUMENT_DEFINITIONS.find(m => m.id === monumentId);
        if (!monument) return;

        const currentLevel = guild.monuments[monumentId] || 0;
        if (currentLevel >= monument.maxLevel) return;
        if (currentLevel >= guild.level) {
            addLog(`O nível da guilda é baixo demais para melhorar: ${monument.name}.`, 'error');
            return;
        }

        const cost = getMonumentCost(monument.baseCost, currentLevel, monument.costScaling);
        if (gold >= cost) {
            setGold(g => Math.max(0, g - cost));
            setGuild(prev => ({
                ...prev!,
                monuments: {
                    ...prev!.monuments,
                    [monumentId]: currentLevel + 1
                }
            }));
            addLog(`${monument.name} chegou ao nível ${currentLevel + 1}!`, 'craft');
            soundManager.playLevelUp();
        } else {
            addLog(`Ouro insuficiente! Faltam ${formatNumber(cost - gold)}.`, 'error');
        }
    };

    return {
        guild,
        setGuild,
        gainGuildXp,
        recordVictory,
        advanceWeeklyTask,
        recruitFighters,
        setChampionRole,
        foundGuild,
        renameGuild,
        learnTechnique: learnClanTechnique,
        contributeGuild,
        upgradeMonument
    };
};
