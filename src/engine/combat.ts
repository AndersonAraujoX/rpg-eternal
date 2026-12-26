import type { Hero, Boss, Pet, ConstellationNode, Talent, Artifact, MonsterCard, Achievement, CombatEvent } from './types';
import type { Synergy } from './synergies';
import { checkActiveCombos, type ComboDefinition } from './combos';
import { type TowerMutator } from './mutators';
import type { FusionCombatModifiers } from './modifiersManager';
import { resolveCursedCombatProfile, calculateSelfDamageOnAttack } from './cursedRelics';
import { type WeatherType, WEATHER_DATA, getDayNightPhase, DAY_NIGHT_DATA } from './weather';

export const getElementalMult = (atkEl: string, defEl: string) => {
    if (atkEl === 'neutral' || defEl === 'neutral') return 1;
    if (atkEl === 'fire' && defEl === 'nature') return 1.5;
    if (atkEl === 'nature' && defEl === 'water') return 1.5;
    if (atkEl === 'water' && defEl === 'fire') return 1.5;
    if (atkEl === 'fire' && defEl === 'water') return 0.5;
    if (atkEl === 'nature' && defEl === 'fire') return 0.5;
    if (atkEl === 'water' && defEl === 'nature') return 0.5;
    if ((atkEl === 'light' && defEl === 'dark') || (atkEl === 'dark' && defEl === 'light')) return 1.5;
    return 1;
};

export const calculateHeroPower = (hero: Hero): number => {
    const stats = { ...hero.stats };
    if (hero.passiveSkillTree?.modifiers) {
        const mods = hero.passiveSkillTree.modifiers;
        stats.attack = Math.floor(stats.attack * mods.attackMult);
        stats.magic = Math.floor(stats.magic * mods.magicMult);
        stats.hp = Math.floor(stats.hp * mods.hpMult);
        stats.maxHp = Math.floor(stats.maxHp * mods.hpMult);
        stats.defense = Math.floor(stats.defense * mods.defenseMult);
        stats.speed = Math.floor(stats.speed * mods.speedMult);
    }

    const baseScore = (stats.attack + (stats.magic * 0.5) + (stats.hp * 0.1) + (stats.defense * 0.2)) * 0.5;
    let power = Math.floor(baseScore * (1 + (stats.speed * 0.05)));


    // Phase 80: Fatigue Penalty
    if (hero.fatigue) {
        if (hero.fatigue >= 80) power = Math.floor(power * 0.7);
        else if (hero.fatigue >= 50) power = Math.floor(power * 0.9);
    }

    return power;
};

export const calculateDamageMultiplier = (souls: number, talents: Talent[], constellations: ConstellationNode[], artifacts: Artifact[], _boss: Boss, cards: MonsterCard[], achievements: Achievement[] = [], pets: Pet[] = [], galaxyDamageMult: number = 0) => {
    const _talents = talents || [];
    const _constellations = constellations || [];
    const _artifacts = artifacts || [];
    const _cards = cards || [];
    const _pets = pets || [];
    const _achievements = achievements || [];

    // Base multiplier starts at 1
    let totalBonus = 0;
    
    // Additive Soul Bonus
    totalBonus += (souls * 0.05);

    // Additive Talent Bonus
    const dmgTalent = _talents.find(t => t.stat === 'attack');
    if (dmgTalent) totalBonus += (dmgTalent.level * dmgTalent.valuePerLevel);

    // Additive Constellation Bonus
    const cScale = _constellations.find(c => c.bonusType === 'bossDamage');
    if (cScale) totalBonus += (cScale.level * cScale.valuePerLevel);

    // Additive Void Artifact Bonus
    let hasVoidStone = false;
    for (let i = 0; i < _artifacts.length; i++) {
        if (_artifacts[i].id === 'a2') {
            hasVoidStone = true;
            break;
        }
    }
    if (hasVoidStone) totalBonus += 0.5;

    // Additive Cards Bonus
    let cardsBonus = 0;
    for (let i = 0; i < _cards.length; i++) {
        const c = _cards[i];
        if (c.stat === 'attack') {
            cardsBonus += c.count * c.value;
        }
    }
    totalBonus += cardsBonus;

    // Additive Achievements Bonus
    let achievementCount = 0;
    for (let i = 0; i < _achievements.length; i++) {
        if (_achievements[i].isUnlocked) {
            achievementCount++;
        }
    }
    totalBonus += achievementCount * 0.01;

    // Additive Pets Bonus (Dano Crítico e outros buffs viram dps aditivo)
    const petDamageBonus = _pets.reduce((acc, p) => {
        if (p.isDead) return acc;
        if (p.bonus.includes('DPS') || p.bonus.includes('Attack')) {
            const match = p.bonus.match(/(\d+)%/);
            return acc + (match ? parseInt(match[1]) / 100 : 0.1);
        }
        return acc;
    }, 0);
    totalBonus += petDamageBonus * 0.5; // Scale pet dps bonus down

    // Additive Galaxy Bonus
    totalBonus += galaxyDamageMult;

    // Return final linear multiplier to prevent infinite scaling (and guarantee positive value)
    return Math.max(0.1, 1 + totalBonus);
};

export const processCombatTurn = (
    heroes: Hero[],
    boss: Boss,
    damageMult: number,
    critChance: number,
    isUltimate: boolean,
    pets: Pet[] = [],
    tickDuration: number = 1000,
    _defenseMult: number = 1,
    activeSynergies: Synergy[] = [],
    riftRestriction?: 'no_heal' | 'phys_immune' | 'magic_immune' | 'no_ult' | 'time_crunch',
    mutator?: TowerMutator,
    weather?: WeatherType,
    divinity: number = 0,
    bonds?: Record<string, { xp: number; level: number; type: string }>,
    monumentEffects?: { defense: number; speed: number; maxHp: number; lifesteal: number },
    equippedRelics: string[] = [],
    activeGlobalSynergyIds: string[] = [],
    backroomsFloor: number = 1,
    isBackroomsUnlocked: boolean = false,
    divineSmiteHealExtension: number = 0,
    fusion?: FusionCombatModifiers,
    /** HP atual / máximo por herói; sem isso, usa os stats recebidos */
    vitalityByHero?: Record<string, number>
) => {
    let totalDmg = 0;
    let reactionDmg = 0;
    let petDmg = 0;
    const reactionMult = fusion?.reactionMult ?? 1;
    let crits = 0;
    const events: CombatEvent[] = [];
    let freezeBossDuration = 0;
    let healOverTime: { turnsRemaining: number; healPerTurn: number } | undefined = undefined;
 
    // Extract Synergy Effects
    const lifeSteal = (activeSynergies.find(s => s.type === 'vampirism')?.value || 0) + (monumentEffects?.lifesteal || 0) + (fusion?.petLifesteal || 0);
    let cdReduction = activeSynergies.find(s => s.type === 'cd_reduction')?.value || 0;
    if (isBackroomsUnlocked && backroomsFloor >= 55) {
        cdReduction += 0.30;
    }
    const critDmgBonus = (activeSynergies.find(s => s.type === 'crit_dmg')?.value || 0) + (fusion?.critDamageBonus || 0);
    const attackSpeedBonus = (activeSynergies.find(s => s.type === 'attackSpeed')?.value || 0) + (fusion?.attackSpeedBonus || 0);
    const cursedRelics = fusion?.cursedRelics || [];
    const turnRegen = (fusion?.cookingRegen || 0) + (fusion?.petRegen || 0);

    // Elemental Reactions
    const burnEffect = activeSynergies.find(s => s.type === 'burn');
    const freezeEffect = activeSynergies.find(s => s.type === 'freeze');

    // Apply Attack Speed logic: scale additively but cap the max impact 
    // to prevent astronomical numbers or intervals hitting 0.
    const cappedSpeedBonus = Math.min(attackSpeedBonus, 3.0); // Max +300% effective speed gain
    const effectiveDamageMult = damageMult * (1 + cappedSpeedBonus) * (1 + (fusion?.petAuraDamage || 0));

    // Burn Damage (DoT)
    if (burnEffect && !boss.isDead) {
        // Capped to prevent exponential scaling cheese on astronomical tower bosses.
        let burnVal = burnEffect.value;
        if (activeGlobalSynergyIds.includes('global_synergy_ignition')) {
            burnVal *= 2.0; // 100% burn damage boost
        }
        let burnDmgMult = 1.0;
        if (activeGlobalSynergyIds.includes('overcharged_ammo_buff')) {
            burnDmgMult += 3.0; // +300% damage boost
        }
        const burnDmg = Math.floor(boss.stats.maxHp * burnVal * burnDmgMult * (tickDuration / 1000));
        const totalAtk = heroes.reduce((sum, h) => sum + (h.stats?.attack || 0), 0);
        const cappedBurn = Math.min(burnDmg, totalAtk * 10);
        const actualBurn = Math.max(1, Math.floor(cappedBurn * reactionMult));
        totalDmg += actualBurn;
        reactionDmg += actualBurn;

        // Add Burn Event (throttled visually or just added)
        if (Math.random() < 0.2) { // Don't spam particles every tick
            events.push({
                id: `burn-${Date.now()}-${Math.random()}`,
                type: 'reaction',
                text: 'BURN!',
                value: actualBurn,
                element: 'fire',
                x: 50 + (Math.random() * 10 - 5),
                y: 40
            });
        }
    }

    if (freezeEffect) {
        if (Math.random() < 0.05) { // Occasional freeze status
            events.push({
                id: `freeze-${Date.now()}-${Math.random()}`,
                type: 'status',
                text: 'FROZEN',
                element: 'water',
                x: 50,
                y: 30
            });
        }
    }

    if (isBackroomsUnlocked && backroomsFloor >= 2) {
        const activeCombos = checkActiveCombos(heroes);
        const hasAbsoluteZero = activeCombos.some(c => c.id === 'blizzard') || freezeEffect;
        if (hasAbsoluteZero && !boss.isDead) {
            const freezeDmg = Math.floor(boss.stats.maxHp * 0.03);
            const totalAtk = heroes.reduce((sum, h) => sum + (h.stats?.attack || 0), 0);
            const cappedFreezeDmg = Math.max(1, Math.floor(Math.min(freezeDmg, totalAtk * 10) * reactionMult));
            totalDmg += cappedFreezeDmg;
            reactionDmg += cappedFreezeDmg;
            events.push({
                id: `siphon-${Date.now()}-${Math.random()}`,
                type: 'reaction',
                text: 'SIFÃO CRIOGÊNICO',
                value: cappedFreezeDmg,
                element: 'water',
                x: 50,
                y: 30
            });
        }
    }

    const heroHeals = new Map<string, number>();

    // Lightning Reaction (Light + Nature)
    const lightningEffect = activeSynergies.find(s => s.id === 'reaction_lightning');
    if (lightningEffect && !boss.isDead) {
        const lightningDmg = Math.floor(boss.stats.maxHp * 0.05 * (tickDuration / 1000));
        const totalAtk = heroes.reduce((sum, h) => sum + (h.stats?.attack || 0), 0);
        const cappedLightning = Math.min(lightningDmg, totalAtk * 10);
        const actualLightning = Math.max(1, Math.floor(cappedLightning * reactionMult));
        totalDmg += actualLightning;
        reactionDmg += actualLightning;

        if (Math.random() < 0.2) {
            events.push({
                id: `lightning-${Date.now()}-${Math.random()}`,
                type: 'reaction',
                text: '⚡ SOBRECARGA!',
                value: actualLightning,
                element: 'light',
                x: 50 + (Math.random() * 10 - 5),
                y: 40
            });
        }

        if (activeGlobalSynergyIds.includes('divine_retribution')) {
            if (Math.random() < 0.25) {
                const combatants = heroes.filter(h => h.assignment === 'combat' && h.unlocked);
                if (combatants.length > 0) {
                    const targetHero = combatants[Math.floor(Math.random() * combatants.length)];
                    const healAmt = Math.floor((targetHero.stats.maxHp || 100) * 0.15 * resolveCursedCombatProfile(cursedRelics).skillHealMult);
                    heroHeals.set(targetHero.id, (heroHeals.get(targetHero.id) || 0) + healAmt);
                    events.push({
                        id: `divine-retribution-heal-${Date.now()}`,
                        type: 'heal',
                        text: `⛪ RETRIBUIÇÃO DIVINA`,
                        value: healAmt,
                        x: 50,
                        y: 45
                    });
                }
            }
        }
    }

    let updatedHeroes = heroes.map((h) => {
        if (h.assignment !== 'combat' || !h.unlocked) return h;

        const stats = { ...h.stats };
        // Apply Passive Skill Tree modifiers
        if (h.passiveSkillTree?.modifiers) {
            const mods = h.passiveSkillTree.modifiers;
            stats.attack = Math.floor(stats.attack * mods.attackMult);
            stats.magic = Math.floor(stats.magic * mods.magicMult);
            stats.maxHp = Math.floor(stats.maxHp * mods.hpMult);
            stats.defense = Math.floor(stats.defense * mods.defenseMult);
            stats.speed = Math.floor(stats.speed * mods.speedMult);
        }

        // Apply Divinity
        if (divinity > 0) {
            const multiplier = 1 + (divinity * 0.1);
            stats.attack = Math.floor(stats.attack * multiplier);
            stats.defense = Math.floor(stats.defense * multiplier);
            stats.hp = Math.floor(stats.hp * multiplier);
            stats.maxHp = Math.floor(stats.maxHp * multiplier);
            stats.magic = Math.floor(stats.magic * multiplier);
            stats.speed = Math.floor(stats.speed * multiplier);
        }

 
        // Apply Monument Bonuses
        if (monumentEffects) {
            stats.defense = Math.floor(stats.defense * monumentEffects.defense);
            stats.speed = Math.floor(stats.speed * monumentEffects.speed);
            stats.maxHp = Math.floor(stats.maxHp * monumentEffects.maxHp);
        }
 
        let hp = h.stats.hp;

        // Relíquias Amaldiçoadas: bênçãos escalam com a vitalidade do herói
        const curse = resolveCursedCombatProfile(cursedRelics, vitalityByHero?.[h.id] ?? (h.stats.hp / h.stats.maxHp));
        stats.attack = Math.floor(stats.attack * curse.attackMult);
        stats.maxHp = Math.max(1, Math.floor(stats.maxHp * curse.maxHpMult));
        hp = Math.min(hp, stats.maxHp);

        // Regeneração de pratos e pets (não é magia, funciona sob qualquer maldição)
        if (turnRegen > 0) {
            hp = Math.min(stats.maxHp, hp + stats.maxHp * turnRegen);
        }

        // Maldição do Sangue: perde 1% HP por tick
        if (h.curses?.includes('blood') && !h.isDead) {
            hp = Math.max(1, hp - Math.floor(stats.maxHp * 0.01));
            if (Math.random() < 0.1) {
                events.push({ id: `bloodcurse-${h.id}-${Date.now()}`, type: 'status', text: '🩸 Sangramento', x: 50, y: 50, value: 0 });
            }
        }

        // Phase 91: Insanity System
        const insanityGain = 0;
        const newInsanity = Math.min(100, (h.insanity || 0) + insanityGain);

        let skipTurn = false;
        let attackAlly = false;

        if (newInsanity >= 75) {
            if (Math.random() < 0.2) {
                skipTurn = true;
                events.push({ id: `madness-${h.id}-${Date.now()}`, type: 'status', text: 'MADNESS', element: 'dark', x: 50, y: 50, value: 0 });
            }
        }

        if (!skipTurn && newInsanity >= 50) {
            if (Math.random() < 0.1) {
                attackAlly = true;
                events.push({ id: `betrayal-${h.id}-${Date.now()}`, type: 'damage', text: 'BETRAYAL!', element: 'dark', x: 50, y: 50, value: 0 });
            }
        }

        // Permafrost (andares glaciais da Torre): herói congelado perde o turno
        if (mutator?.id === 'permafrost' && !fusion?.freezeImmune && !boss.isDead && Math.random() < mutator.value) {
            skipTurn = true;
            events.push({ id: `permafrost-${h.id}-${Date.now()}`, type: 'status', text: '🧊 CONGELADO', element: 'water', x: 50, y: 50, value: 0 });
        }

        let activeDamageMult = effectiveDamageMult * (1 + curse.attackSpeedBonus);
        if (newInsanity >= 100) {
            activeDamageMult *= 0.5;
        }

        // Camaradas: +15% dano
        let comradesActive = false;
        const otherLivingCombatants = heroes.filter(oth => oth.id !== h.id && oth.assignment === 'combat');
        otherLivingCombatants.forEach(oth => {
            const key = [h.id, oth.id].sort().join('-');
            const bond = bonds?.[key];
            if (bond && bond.level >= 3 && bond.type === 'comrades') {
                comradesActive = true;
            }
        });
        if (comradesActive) activeDamageMult *= 1.15;

        // Almas Gêmeas: +50% dano se o parceiro estiver caído
        let soulmateBerserk = false;
        // Soulmate berserk: no longer triggers since heroes don't die
        const otherDeadCombatants: typeof heroes = [];
        otherDeadCombatants.forEach(oth => {
            const key = [h.id, oth.id].sort().join('-');
            const bond = bonds?.[key];
            if (bond && bond.level >= 3 && bond.type === 'soulmates') {
                soulmateBerserk = true;
            }
        });
        if (soulmateBerserk) {
            activeDamageMult *= 1.5;
            if (Math.random() < 0.1) {
                events.push({ id: `soulmate-berserk-${h.id}-${Date.now()}`, type: 'status', text: '💕 FÚRIA ALMA GÊMEA', x: 50, y: 50, value: 0 });
            }
        }

        // Maldição do Sangue: dano dobrado
        if (h.curses?.includes('blood')) {
            activeDamageMult *= 2;
        }

        let baseDmg = stats.attack * activeDamageMult * getElementalMult(h.element, boss.element);
        if (isBackroomsUnlocked && backroomsFloor >= 2 && h.element === 'water') {
            baseDmg *= 1.25;
        }

        if (weather && WEATHER_DATA[weather]?.elementModifiers[h.element]) {
            baseDmg *= WEATHER_DATA[weather].elementModifiers[h.element]!;
        }

        // 🌙 Bônus do Ciclo Dia/Noite
        const dayNightPhase = getDayNightPhase(Math.floor(Date.now() / 1000));
        const dayNightEffect = DAY_NIGHT_DATA[dayNightPhase];
        baseDmg *= dayNightEffect.damageMultiplier;
        // Bônus elemental do ciclo (ex: dark +50% à noite)
        if (dayNightEffect.elementBonus[h.element]) {
            baseDmg *= dayNightEffect.elementBonus[h.element]!;
        }

        // 🧬 Mutação Berserk: +40% dano, mas pode atacar aliados
        if (h.isMutated) {
            baseDmg *= 1.4;
            if (Math.random() < 0.15) {
                attackAlly = true;
                events.push({ id: `mutation-${h.id}-${Date.now()}`, type: 'damage', text: '☠️ FRENESI!', element: 'dark', x: 50, y: 50, value: 0 });
            }
        }

        if (skipTurn || attackAlly) {
            baseDmg = 0;
        }

        let skillDmg = 0;
        // Active Skills Logic
        if (h.skills && !skipTurn && !attackAlly) {
            h.skills.forEach(s => {
                if (s.type === 'active') {
                    if (s.currentCooldown > 0) {
                        if (mutator?.id === 'elemental_chaos' && h.element !== 'neutral') {
                            baseDmg *= 2;
                        }
                        const reductionMult = 1 + cdReduction + curse.cooldownRateBonus;
                        s.currentCooldown = Math.max(0, s.currentCooldown - ((tickDuration / 1000) * reductionMult));
                    }

                    if (s.currentCooldown <= 0) {
                        let canCast = true;
                        if (isUltimate && riftRestriction === 'no_ult') canCast = false;

                        const processedSkill = { ...s };
                        let isHealConverted = false;
                        if (processedSkill.effectType === 'heal' && mutator?.id === 'bloodthirst') {
                            processedSkill.effectType = 'damage';
                            processedSkill.value *= 1.5;
                            isHealConverted = true;
                        }

                        if (processedSkill.effectType === 'heal' && riftRestriction === 'no_heal') canCast = false;

                        if (canCast) {
                             if (processedSkill.effectType === 'damage') {
                                let rawSkillDmg = (stats.attack * activeDamageMult) * processedSkill.value;

                                if (processedSkill.element) {
                                    rawSkillDmg *= getElementalMult(processedSkill.element, boss.element);
                                    if (weather && WEATHER_DATA[weather]?.elementModifiers[processedSkill.element]) {
                                        rawSkillDmg *= WEATHER_DATA[weather].elementModifiers[processedSkill.element]!;
                                    }
                                }

                                if (riftRestriction === 'phys_immune' && ['Warrior', 'Rogue', 'Berserker'].includes(h.class)) rawSkillDmg = 0;
                                if (riftRestriction === 'magic_immune' && ['Mage', 'Warlock', 'Sorcerer'].includes(h.class)) rawSkillDmg = 0;

                                if (isHealConverted && Math.random() < 0.2) events.push({ id: `blood-${h.id}-${Date.now()}`, type: 'status', text: 'Bloodthirst!', value: 0 });

                                skillDmg += rawSkillDmg;
                            } else if (processedSkill.effectType === 'heal') {
                                // HEAL LOGIC
                                let targetHero = h;
                                if (processedSkill.target === 'lowest_hp') {
                                    const allies = heroes.filter(a => a.unlocked && !a.isDead);
                                    if (allies.length > 0) {
                                       targetHero = allies.sort((a, b) => (a.stats.hp / a.stats.maxHp) - (b.stats.hp / b.stats.maxHp))[0];
                                    }
                                }

                                const healAmount = stats.maxHp * processedSkill.value * curse.skillHealMult;
                                heroHeals.set(targetHero.id, (heroHeals.get(targetHero.id) || 0) + healAmount);
                                events.push({ id: `heal-${h.id}-${Date.now()}`, type: 'status', text: healAmount > 0 ? 'HEAL' : '🩸 CURA ANULADA', value: healAmount, x: 50, y: 50 });
                            }
                            s.currentCooldown = s.cooldown;
                        }
                    }
                }
            });
        }

        const critRoll = Math.random();
        const passiveCritChance = h.passiveSkillTree?.modifiers?.critChanceBonus || 0;
        
        let quantumTriggered = false;
        const activeCombosForQuantum = checkActiveCombos(heroes);
        if (isUltimate && h.quantumStealth && activeCombosForQuantum.length > 0) {
            quantumTriggered = true;
        }

        const isCrit = quantumTriggered || (critRoll < critChance + (h.class === 'Rogue' ? 0.3 : 0) + passiveCritChance);
        if (isCrit) {
            const passiveCritDmg = h.passiveSkillTree?.modifiers?.critDamageBonus || 0;
            let critMult = 2 + critDmgBonus + passiveCritDmg + curse.critDamageBonus;
            if (quantumTriggered) {
                critMult *= 2;
                events.push({ id: `quantum-stealth-event-${h.id}-${Date.now()}`, type: 'status', text: '💥 FURTIVIDADE QUÂNTICA', x: 50, y: 55 });
            }
            baseDmg *= critMult;
            skillDmg *= critMult;
            crits++;
        }


        let totalHeroAttack = baseDmg + skillDmg;

        if (isUltimate) {
            const activeCombos = checkActiveCombos(heroes);
            if (activeCombos.length > 0) {
                const bestCombo = activeCombos.sort((a: ComboDefinition, b: ComboDefinition) => b.multiplier - a.multiplier)[0];
                totalHeroAttack *= bestCombo.multiplier;
                if (Math.random() < 0.2) {
                    events.push({ id: `combo-${Date.now()}-${Math.random()}`, type: 'damage', text: `COMBO: ${bestCombo.name}!`, value: 0, x: 50, y: 20 });
                }

                // Acelerador Temporal (Lvl 55) - Chance de congelar boss em DIVINE JUDGEMENT
                if (isBackroomsUnlocked && backroomsFloor >= 55 && bestCombo.id === 'divine_smite') {
                    if (Math.random() < 0.15) {
                        freezeBossDuration = 1.5;
                        events.push({
                            id: `freeze-boss-${Date.now()}`,
                            type: 'status',
                            text: '❄️ TEMPO CONGELADO',
                            element: 'light',
                            x: 50,
                            y: 30
                        });
                    }
                }

                // Automação Sacra: Extend divine_smite heal over time
                if (bestCombo.id === 'divine_smite' && divineSmiteHealExtension > 0) {
                    const totalAtk = heroes.reduce((sum, h) => sum + (h.stats?.attack || 0), 0);
                    const healPerTurn = Math.floor(totalAtk * 0.15);
                    healOverTime = { turnsRemaining: divineSmiteHealExtension, healPerTurn };
                    events.push({
                        id: `divine-heal-ext-${Date.now()}`,
                        type: 'heal',
                        text: `🕌 CURA SACRA (+${divineSmiteHealExtension} turnos)`,
                        x: 50,
                        y: 15
                    });
                }

                // Supercompressor de Matéria Escura (Lvl 85) - Vacuum Explosion
                if (isBackroomsUnlocked && backroomsFloor >= 85) {
                    if (Math.random() < 0.10) {
                        const vacuumDmg = Math.floor(boss.stats.hp * 0.15);
                        const cappedVacuumDmg = Math.min(vacuumDmg, Math.floor(boss.stats.maxHp * 0.10));
                        totalDmg += cappedVacuumDmg;
                        events.push({
                            id: `vacuum-${Date.now()}-${Math.random()}`,
                            type: 'reaction',
                            text: '💥 EXPLOSÃO DE VÁCUO',
                            value: cappedVacuumDmg,
                            element: 'dark',
                            x: 50,
                            y: 35
                        });
                    }
                }
            } else {
                totalHeroAttack *= 5;
            }
        }

        let heroDamageDealt = Math.max(0, Math.floor(totalHeroAttack));

        // execute logic
        const voidExecuteCount = activeSynergies.find(s => s.type === 'void_execute')?.value || 0;
        if (voidExecuteCount > 0 && boss.stats.hp > 0 && (boss.stats.hp / boss.stats.maxHp) <= 0.20) {
            const executeChance = 0.10 * voidExecuteCount;
            if (Math.random() < executeChance) {
                const remainingHp = boss.stats.hp;
                heroDamageDealt += remainingHp;
                events.push({ id: `execute-${h.id}-${Date.now()}`, type: 'reaction', text: 'EXECUÇÃO ABISSAL!', element: 'dark', x: 50, y: 35 });
            }
        }

        totalDmg += heroDamageDealt;

        if (heroDamageDealt > 0) {
            events.push({
                id: `heroatk-${h.id}-${Date.now()}-${Math.random()}`,
                type: 'damage',
                text: `${heroDamageDealt}`,
                isCrit,
                x: 45 + (Math.random() * 20 - 10),
                y: 45 + (Math.random() * 10 - 5)
            });
        }

        if (heroDamageDealt > 0 && lifeSteal > 0) {
            hp = Math.min(stats.maxHp, hp + (heroDamageDealt * lifeSteal));
        }

        if (heroDamageDealt > 0) {
            hp = Math.max(1, hp - calculateSelfDamageOnAttack(cursedRelics, hp));
        }

        // BOSS ATTACK LOGIC — heroes cannot die, minimum 1 HP
        const attackChance = 0.3 * (tickDuration / 1000);

        if (!boss.isDead && Math.random() < attackChance) {
            const dodgeChance = activeSynergies.find(s => s.type === 'void_dodge')?.value || 0;
            const isDodged = Math.random() < dodgeChance;
            if (isDodged) {
                events.push({ id: `dodge-${h.id}-${Date.now()}`, type: 'status', text: 'DESVIOU!', element: 'light', x: 45 + (Math.random() * 10 - 5), y: 25 });
                if (isBackroomsUnlocked && backroomsFloor >= 30) {
                    h.quantumStealth = true;
                }
            } else {
                let bossDmg = Math.max(1, (boss.stats.attack * 2) - stats.defense);
                if (h.passiveSkillTree?.modifiers?.damageMitigation) {
                    bossDmg = Math.floor(bossDmg * (1 - h.passiveSkillTree.modifiers.damageMitigation));
                }
                if (equippedRelics.includes('relic_void_orb')) {
                    bossDmg = Math.floor(bossDmg * 0.88);
                }
                if (activeGlobalSynergyIds.includes('escudos_de_cerco_ativo') && ['Warrior', 'Paladin'].includes(h.class)) {
                    bossDmg = Math.floor(bossDmg * 0.85);
                }
                bossDmg = Math.max(1, bossDmg);
                // Heroes are immortal — HP never drops below 1
                hp = Math.max(1, hp - bossDmg);
                events.push({ id: `bossatk-${h.id}-${Date.now()}`, type: 'damage', text: `${h.emoji} -${Math.floor(bossDmg)}`, x: 45 + (Math.random() * 10 - 5), y: 25 });
            }
        }


        // 🧬 Auto-corrupção ao atingir insanidade 100
        const shouldMutate = newInsanity >= 100 && !h.isMutated;
        const MUTATION_TYPES: Hero['mutationType'][] = ['berserk', 'shadow', 'arcane', 'cursed'];
        const randomMutation = MUTATION_TYPES[Math.floor(Math.random() * MUTATION_TYPES.length)];

        return {
            ...h,
            insanity: newInsanity,
            isMutated: h.isMutated || shouldMutate,
            mutationType: shouldMutate ? randomMutation : h.mutationType,
            stats: { ...h.stats, hp },
            skills: h.skills,
            isDead: false, // Heroes are immortal
            quantumStealth: quantumTriggered ? false : h.quantumStealth
        };
    });

    // Final pass to apply heals (Referential stability: only clone if changed)
    updatedHeroes = updatedHeroes.map((h, i) => {
        const heal = heroHeals.get(h.id);
        const originalHero = heroes[i]; // Reference to initial input

        if (heal) {
            const newHp = Math.min(h.stats.maxHp, h.stats.hp + heal);
            // If even after heal/insanity/damage nothing changed significantly from the START of the turn
            // we could return originalHero. But usually combat implies changes.
            return { ...h, isDead: false, stats: { ...h.stats, hp: newHp } };
        }

        // Deep check: did insanity OR hp change from the HEROES array passed in?
        const hasDmg = h.stats.hp !== originalHero.stats.hp;
        const hasInsanity = h.insanity !== originalHero.insanity;
        const hasSkillChange = h.skills !== originalHero.skills; // skills are mutated in-place sometimes in the loop above? No, let's be safe.

        if (!hasDmg && !hasInsanity && !hasSkillChange && h.isDead === originalHero.isDead) {
            return originalHero;
        }

        return h;
    });

    if (pets && pets.length > 0) {
        pets.forEach(p => {
            petDmg += Math.max(0, Math.floor((p.stats?.attack || 0) * (boss.level * 0.5)));
        });
        totalDmg += petDmg;
    }

    const damageSources = { heroes: Math.max(0, totalDmg - reactionDmg - petDmg), reactions: reactionDmg, pets: petDmg };

    return { updatedHeroes, totalDmg: Math.max(0, totalDmg), damageSources, crits, events, freezeBossDuration, healOverTime };
};
