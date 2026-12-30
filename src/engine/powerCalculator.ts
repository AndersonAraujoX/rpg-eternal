import { applySoftCap } from './modifiersManager';
import type { Hero, Pet } from './types';

export const POWER_SOULS_SOFT_CAP_START = 4;
export const POWER_SOULS_HARD_CAP = 25;

export type PowerPillarId = 'offense' | 'survivability' | 'critSpeed' | 'pets' | 'relicsAndMultipliers';

export interface PowerPillar {
    id: PowerPillarId;
    label: string;
    value: number;
    share: number;
}

export interface MonumentPowerMultipliers {
    attack?: number;
    maxHp?: number;
    defense?: number;
    speed?: number;
}

export interface CombatPowerInput {
    heroes: readonly Partial<Hero>[];
    pets?: readonly Partial<Pet>[];
    equippedRelics?: readonly string[];
    souls?: number;
    permanentAttackMult?: number;
    galaxyDamageMult?: number;
    monumentMultipliers?: MonumentPowerMultipliers;
}

export interface CombatPowerReport {
    totalPower: number;
    baseHeroPower: number;
    petsPower: number;
    relicBonusMult: number;
    soulBonusMult: number;
    globalMultiplier: number;
    pillars: PowerPillar[];
}

function safeNonNegative(value: unknown, fallback = 0): number {
    const num = typeof value === 'number' ? value : fallback;
    if (!Number.isFinite(num) || num < 0) return fallback;
    return num;
}

function safeMult(value: unknown, fallback = 1): number {
    const num = typeof value === 'number' ? value : fallback;
    if (!Number.isFinite(num) || num <= 0) return fallback;
    return num;
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

function toShare(value: number, total: number): number {
    if (total <= 0 || value <= 0) return 0;
    return Math.round((value / total) * 1000) / 10;
}

/**
 * Calcula o Poder de Combate Real da equipe considerando:
 * - Ofensiva (Ataque + Magia)
 * - Sobrevivência (HP Efetivo com mitigação de Defesa)
 * - Crítico & Velocidade (esperança de dano crítico + fator de ação)
 * - Pets de Combate (exclui pets alocados em indústria/jardim/etc.)
 * - Relíquias Equipadas e Multiplicadores Globais
 */
export function calculateCombatPower(input: CombatPowerInput): CombatPowerReport {
    const heroes = input.heroes ?? [];
    const pets = input.pets ?? [];
    const equippedRelics = input.equippedRelics ?? [];
    const monument = input.monumentMultipliers ?? {};

    const monAttack = safeMult(monument.attack, 1);
    const monHp = safeMult(monument.maxHp, 1);
    const monDef = safeMult(monument.defense, 1);
    const monSpeed = safeMult(monument.speed, 1);

    let offense = 0;
    let survivability = 0;
    let critSpeed = 0;

    for (const hero of heroes) {
        const stats = hero.stats;
        const mods = hero.passiveSkillTree?.modifiers as Record<string, number | undefined> | undefined;

        const attack = safeNonNegative(stats?.attack, 0) * safeMult(mods?.attackMult, 1) * monAttack;
        const magic = safeNonNegative(stats?.magic, 0) * safeMult(mods?.magicMult, 1) * monAttack;
        const maxHp = safeNonNegative(stats?.maxHp, 0) * safeMult(mods?.hpMult, 1) * monHp;
        const defense = safeNonNegative(stats?.defense, 0) * safeMult(mods?.defenseMult, 1) * monDef;
        const speed = safeNonNegative(stats?.speed, 10) * safeMult(mods?.speedMult, 1) * monSpeed;

        const rawCritChance = (hero as Record<string, unknown>).critChance ?? mods?.critChance ?? 0.05;
        const rawCritDamage = (hero as Record<string, unknown>).critDamage ?? mods?.critDamage ?? 1.5;
        const critChance = clamp(safeNonNegative(rawCritChance, 0.05), 0, 1);
        const critDamage = Math.max(1.5, safeNonNegative(rawCritDamage, 1.5));

        const heroOffense = attack * 1.35 + magic * 1.25;
        const effectiveHp = maxHp * (1 + defense / (defense + 100));
        const heroSurv = effectiveHp * 0.14 + defense * 1.1;

        const expectedCritFactor = 1 + critChance * (critDamage - 1);
        const speedFactor = 1 + Math.min(2.5, Math.max(0, (speed - 10) / 40));
        const heroCritSpeed = heroOffense * Math.max(0, expectedCritFactor * speedFactor - 1);

        offense += heroOffense;
        survivability += heroSurv;
        critSpeed += heroCritSpeed;
    }

    const petsPower = pets
        .filter(p => !p.assignment || p.assignment === 'combat')
        .reduce((sum, pet) => {
            const pStats = pet.stats;
            const atk = safeNonNegative(pStats?.attack, 0);
            const magic = safeNonNegative(pStats?.magic, 0);
            const def = safeNonNegative(pStats?.defense, 0);
            const maxHp = safeNonNegative(pStats?.maxHp, 0);
            return sum + (atk * 1.3 + magic * 1.2 + def * 1.0 + maxHp / 8);
        }, 0);

    const relicBonusMult = 1 + equippedRelics.length * 0.08;
    const rawSoulMult = 1 + safeNonNegative(input.souls, 0) * 0.05;
    const soulBonusMult = applySoftCap(rawSoulMult, POWER_SOULS_SOFT_CAP_START, POWER_SOULS_HARD_CAP);
    const permMult = safeMult(input.permanentAttackMult, 1);
    const galaxyMult = safeMult(1 + safeNonNegative(input.galaxyDamageMult, 0), 1);
    const globalMultiplier = permMult * galaxyMult * relicBonusMult * soulBonusMult;

    const baseHeroPower = Math.floor(offense + survivability + critSpeed);
    const rawSubtotal = offense + survivability + critSpeed + petsPower;
    const totalPower = Math.floor(rawSubtotal * globalMultiplier);
    const multipliersContribution = Math.max(0, totalPower - Math.floor(rawSubtotal));

    const offenseVal = Math.floor(offense);
    const survVal = Math.floor(survivability);
    const critSpeedVal = Math.floor(critSpeed);
    const petsVal = Math.floor(petsPower);

    const pillarTotal = offenseVal + survVal + critSpeedVal + petsVal + multipliersContribution;

    const pillars: PowerPillar[] = [
        { id: 'offense', label: 'Ofensiva', value: offenseVal, share: toShare(offenseVal, pillarTotal) },
        { id: 'survivability', label: 'Sobrevivência (EHP)', value: survVal, share: toShare(survVal, pillarTotal) },
        { id: 'critSpeed', label: 'Crítico & Velocidade', value: critSpeedVal, share: toShare(critSpeedVal, pillarTotal) },
        { id: 'pets', label: 'Pets de Combate', value: petsVal, share: toShare(petsVal, pillarTotal) },
        { id: 'relicsAndMultipliers', label: 'Relíquias & Multiplicadores', value: multipliersContribution, share: toShare(multipliersContribution, pillarTotal) }
    ];

    return {
        totalPower,
        baseHeroPower,
        petsPower: petsVal,
        relicBonusMult,
        soulBonusMult,
        globalMultiplier,
        pillars
    };
}
