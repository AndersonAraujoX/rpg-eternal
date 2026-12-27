import { useState, useEffect, useRef, useCallback } from 'react';
import type { WorldBoss, GameStats, LogEntry } from '../engine/types';
import { generateWorldBoss, simulateGlobalDamage, calculateWorldBossRewards, SIEGE_SHIELD_DAMAGE_BONUS, SIEGE_SHIELD_DURATION_MS } from '../engine/worldBoss';

export const useWorldBoss = (
    partyPower: number,
    gameStats: GameStats,
    addLog: (msg: string, type?: LogEntry['type']) => void,
    onWorldBossClaimed: (rewards: import('../engine/types').WorldBossRewards) => void,
    highestBackroomsLevel: number = 1,
    isBackroomsUnlocked: boolean = false
) => {
    const [worldBoss, setWorldBoss] = useState<WorldBoss | null>(null);
    const [personalDamage, setPersonalDamage] = useState(0);
    const [canClaim, setCanClaim] = useState(false);
    const [cooldownUntil, setCooldownUntil] = useState<number | null>(null);

    const [siegeShieldUntil, setSiegeShieldUntil] = useState(0);
    // O ref evita gastar dois escudos em cliques seguidos, antes do próximo render
    const siegeShieldUntilRef = useRef(0);

    const stateRef = useRef({ partyPower, onWorldBossClaimed, worldBoss, canClaim, personalDamage });
    useEffect(() => {
        stateRef.current = { partyPower, onWorldBossClaimed, worldBoss, canClaim, personalDamage };
    });

    // Cooldown tick
    useEffect(() => {
        if (cooldownUntil !== null) {
            const interval = setInterval(() => {
                if (Date.now() >= cooldownUntil) {
                    setCooldownUntil(null);
                }
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [cooldownUntil]);

    // Auto-generate boss if none exists
    useEffect(() => {
        if (!worldBoss && cooldownUntil === null) {
            const nextTier = Math.floor((gameStats.bossKills || 0) / 50) + 1;
            setWorldBoss(generateWorldBoss(nextTier));
            setPersonalDamage(0);
            setCanClaim(false);
        }
    }, [worldBoss, gameStats.bossKills, cooldownUntil]);

    /** Liga o bônus dos Escudos de Cerco; devolve true quando um escudo precisa ser gasto */
    const activateSiegeShield = useCallback((stock: number): boolean => {
        const { worldBoss } = stateRef.current;
        if (stock < 1 || !worldBoss || worldBoss.isDead) return false;
        if (Date.now() < siegeShieldUntilRef.current) return false;
        const until = Date.now() + SIEGE_SHIELD_DURATION_MS;
        siegeShieldUntilRef.current = until;
        setSiegeShieldUntil(until);
        return true;
    }, []);

    // Attack Action
    const attackWorldBoss = useCallback((manualDamage?: number) => {
        const { worldBoss, partyPower } = stateRef.current;
        if (!worldBoss || worldBoss.isDead) return;

        // Damage calculation (simulated crit or passive)
        let damage = manualDamage;
        let isCrit = false;

        if (damage === undefined) {
            let critChance = 0.1;
            let damageMult = 1.0;
            if (isBackroomsUnlocked && highestBackroomsLevel >= 100) {
                critChance += 0.1;
                damageMult += 0.2;
            }
            isCrit = Math.random() < critChance;
            damage = Math.floor(partyPower * damageMult * (isCrit ? 2.5 : 1));
        } else {
            if (isBackroomsUnlocked && highestBackroomsLevel >= 100) {
                damage = Math.floor(damage * 1.2);
            }
        }

        if (Date.now() < siegeShieldUntilRef.current) {
            damage = Math.round(damage * (1 + SIEGE_SHIELD_DAMAGE_BONUS));
        }

        setPersonalDamage(prev => prev + damage!);

        setWorldBoss(prev => {
            if (!prev) return null;
            const newHp = Math.max(0, prev.globalHp - damage!);
            return {
                ...prev,
                globalHp: newHp,
                isDead: newHp <= 0
            };
        });

        if (isCrit) addLog(`CRITICAL HIT! You dealt ${damage} damage to the World Boss!`, 'action');
    }, [addLog]);

    // Global Tick Simulation
    useEffect(() => {
        if (!worldBoss || worldBoss.isDead) return;

        const interval = setInterval(() => {
            setWorldBoss(prev => {
                if (!prev || prev.isDead) return prev;

                const updatedBoss = simulateGlobalDamage(prev);
                const finalHp = updatedBoss.globalHp; // We will handle additional damage via manual calls

                // Check if boss died
                if (finalHp <= 0) {
                    if (!prev.isDead) {
                        addLog(`WORLD BOSS DEFEATED! The ${prev.name} has fallen!`, 'achievement');
                        setCanClaim(true);
                    }
                    return { ...updatedBoss, isDead: true, globalHp: 0 };
                }

                return { ...updatedBoss, globalHp: finalHp };
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [worldBoss?.id, worldBoss?.isDead, partyPower, addLog]); // Depend on ID to reset on new boss

    // Claim Rewards
    const claimReward = useCallback(() => {
        const { worldBoss, canClaim, personalDamage } = stateRef.current;
        if (!worldBoss || !canClaim) return;

        const rewards = calculateWorldBossRewards(worldBoss.tier, personalDamage, worldBoss.maxGlobalHp);

        stateRef.current.onWorldBossClaimed(rewards);

        // Reset boss and start cooldown
        setWorldBoss(null);
        setCanClaim(false);
        setCooldownUntil(Date.now() + 30 * 60 * 1000); // 30 minutes
    }, []);

    return {
        worldBoss,
        setWorldBoss,
        personalDamage,
        setPersonalDamage,
        canClaim,
        setCanClaim,
        cooldownUntil,
        setCooldownUntil,
        siegeShieldUntil,
        activateSiegeShield,
        attackWorldBoss,
        claimReward
    };
};
