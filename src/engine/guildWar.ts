
import type { Territory } from './types';
import { getHops, mapDistanceSquared } from './warFront';

// INITIAL_TERRITORIES is now dynamic and moved to the bottom of the file

const MAP_NAMES = ['Fortaleza de Ferro', 'Garganta do Dragão', 'Ruínas Esquecidas', 'Pilar dos Deuses', 'Planície Sangrenta', 'Vale do Crepúsculo', 'Acampamento Titã', 'Montanhas Uivantes'];
const CLANS: Territory['owner'][] = ['Xang', 'Zhauw', 'Yang', 'Kael', 'Vyrn'];
const BONUS_TYPES: ('gold' | 'xp' | 'damage')[] = ['gold', 'xp', 'damage'];

const MAX_LANDS = 24;
/** Tentativas por ponto: fica o candidato mais longe dos outros, para as terras não se sobreporem na tela */
const PLACEMENT_TRIES = 25;

const placePoints = (count: number): { x: number; y: number }[] => {
    const points: { x: number; y: number }[] = [];
    for (let i = 0; i < count; i++) {
        let best = { x: 0, y: 0 };
        let bestDistance = -1;
        for (let k = 0; k < PLACEMENT_TRIES; k++) {
            const candidate = { x: Math.floor(Math.random() * 19) - 9, y: Math.floor(Math.random() * 19) - 9 };
            const distance = Math.min(Infinity, ...points.map(p => mapDistanceSquared(p, candidate)));
            if (distance > bestDistance) { best = candidate; bestDistance = distance; }
        }
        points.push(best);
    }
    return points;
};

/** Dá a cada clã uma região contínua em volta da sua capital, longe das outras. */
const assignClans = (lands: Territory[], hops: Map<string, number>): void => {
    const [landing, ...rest] = lands;
    const capitals: Territory[] = [];
    for (const clan of [...CLANS].sort(() => Math.random() - 0.5)) {
        const distance = (t: Territory) => Math.min(...[landing, ...capitals].map(c => mapDistanceSquared(c.coordinates, t.coordinates)));
        const capital = rest.filter(t => !capitals.includes(t)).sort((x, y) => distance(y) - distance(x))[0];
        capital.owner = clan;
        capitals.push(capital);
    }
    for (const land of rest) {
        if (capitals.includes(land)) continue;
        const nearest = [...capitals].sort((x, y) => mapDistanceSquared(x.coordinates, land.coordinates) - mapDistanceSquared(y.coordinates, land.coordinates))[0];
        // Perto do desembarque ainda há terra sem dono
        land.owner = hops.get(land.id) === 1 && Math.random() < 0.5 ? 'Neutral' : nearest.owner;
    }
};

/**
 * Mapa novo: a guilda desembarca numa ponta e as terras ficam mais fortes, e mais valiosas, quanto mais longe dela.
 */
export const generateGuildWarMap = (partyPower: number): Territory[] => {
    const tier = Math.max(1, Math.floor(Math.log10(Math.max(10, partyPower) / 10)));
    const landCount = Math.min(MAX_LANDS, Math.floor(Math.random() * 8) + 12 + tier);
    const oceanCount = Math.floor(Math.random() * 6) + 4; // 4 a 9 centros de mar
    const points = placePoints(landCount + oceanCount);

    const oceans = points.slice(landCount).map((coordinates, i): Territory => ({
        id: `ocean-${i}`,
        name: 'Mar Desconhecido',
        description: 'Águas profundas.',
        owner: 'Ocean',
        difficulty: 9999999,
        level: 1,
        upgradeCost: 0,
        bonus: { type: 'gold', value: 0 },
        coordinates
    }));

    const fromLeft = Math.random() < 0.5 ? 1 : -1;
    const stamp = Date.now();
    const lands = points.slice(0, landCount).sort((a, b) => (a.x - b.x) * fromLeft).map((coordinates, i): Territory => ({
        id: `gw-${stamp}-${i}`,
        name: `${MAP_NAMES[Math.floor(Math.random() * MAP_NAMES.length)]} ${Math.floor(Math.random() * 100)}`,
        description: 'Posto avançado inimigo ou terra devoluta.',
        owner: 'Neutral',
        difficulty: 0,
        level: 1,
        upgradeCost: 0,
        bonus: { type: BONUS_TYPES[Math.floor(Math.random() * BONUS_TYPES.length)], value: 0 },
        coordinates
    }));

    const hops = getHops(lands, lands[0].id);
    const farthest = Math.max(1, ...hops.values());
    assignClans(lands, hops);
    lands.forEach((land, i) => {
        // 0,2x no desembarque; depois de 0,3x a 1,5x do poder da equipe
        const depth = (hops.get(land.id) ?? farthest) / farthest;
        const multiplier = i === 0 ? 0.2 : Math.min(1.5, 0.3 + depth * 1.05 + Math.random() * 0.15);
        const difficulty = Math.max(500, partyPower * multiplier);
        land.difficulty = Math.floor(difficulty);
        land.upgradeCost = Math.floor(difficulty * 2);
        land.bonus.value = parseFloat((0.05 + (depth + Math.random()) * 0.05 * tier).toFixed(2));
    });
    lands[0].name = 'Ponto de Desembarque';

    return [...oceans, ...lands];
};

export const INITIAL_TERRITORIES: Territory[] = generateGuildWarMap(100);

/** Chance de vencer pela razão entre as forças: 5% com metade, 50% no empate e 95% com o dobro. */
export const siegeWinChance = (ratio: number): number => {
    if (ratio >= 2) return 0.95;
    if (ratio <= 0.5) return 0.05;
    return ratio < 1
        ? 0.05 + (ratio - 0.5) * (0.45 / 0.5)
        : 0.50 + (ratio - 1.0) * 0.45;
};

export const simulateSiege = (territory: Territory, partyPower: number): boolean =>
    Math.random() < siegeWinChance(partyPower / territory.difficulty);

const UPGRADE_COST_GROWTH = 2.5;

/**
 * Returns the upgrade cost for the next level of a territory.
 */
export const upgradeCostForLevel = (baseCost: number, currentLevel: number): number => {
    return Math.floor(baseCost * Math.pow(UPGRADE_COST_GROWTH, currentLevel - 1));
};

/** Desfaz o custo que versões antigas multiplicavam de novo a cada nível. Níveis 1 e 2 já estavam certos. */
export const repairTerritoryUpgradeCost = (territory: Territory): Territory => {
    const extraSteps = ((territory.level - 1) * (territory.level - 2)) / 2;
    return extraSteps > 0
        ? { ...territory, upgradeCost: Math.max(1, Math.round(territory.upgradeCost / Math.pow(UPGRADE_COST_GROWTH, extraSteps))) }
        : territory;
};

/**
 * Applies an upgrade to a player-owned territory.
 * Increases bonus value by 25% and sets the next upgrade cost.
 */
export const applyTerritoryUpgrade = (territory: Territory): Territory => {
    const newLevel = territory.level + 1;
    return {
        ...territory,
        level: newLevel,
        bonus: {
            ...territory.bonus,
            value: parseFloat((territory.bonus.value * 1.25).toFixed(4)),
        },
        // upgradeCost já é o custo do nível atual: basta um passo de aumento
        upgradeCost: upgradeCostForLevel(territory.upgradeCost, 2),
    };
};

// ═══════════════════════════════════════════════════════════════
// GvG (Guilda vs Guilda) System
// ═══════════════════════════════════════════════════════════════

import type { FakePlayer } from './playerSimulation';

export interface GvGWarLog {
    message: string;
    type: 'info' | 'success' | 'danger' | 'achievement';
    timestamp: number;
}

export interface GvGTower {
    id: string;
    name: string;
    defenderName: string;
    defenderAvatar: string;
    defenderPower: number;
    maxHp: number;
    hp: number;
    destroyed: boolean;
}

export interface GvGWarState {
    playerGuildName: string;
    rivalGuildName: string;
    playerScore: number;
    rivalScore: number;
    towers: GvGTower[];
    playerAttacksLeft: number;
    warLogs: GvGWarLog[];
    tickCount: number;
    warActive: boolean;
    lastTickTime: number;
    alliedBotIds: string[];
    rivalBotIds: string[];
}

const GVG_TOWER_NAMES = [
    'Torre da Perdição', 'Bastião Sombrio', 'Pilar de Obsidiana',
    'Sentinela de Ferro', 'Cidadela do Crepúsculo'
];

const GVG_RIVAL_GUILDS = [
    'Legião Carmesim', 'Pacto das Sombras', 'Ordem do Abismo',
    'Clã dos Imortais', 'Aliança Negra', 'Guardiões do Caos',
    'Irmandade Fantasma', 'Conselho das Trevas'
];

/**
 * Initialize a new GvG war by partitioning the fake players into
 * allied and rival pools and creating 5 defensive towers.
 */
export const initGvGWar = (
    playerPower: number,
    fakePlayers: FakePlayer[],
    playerGuildName: string
): GvGWarState => {
    // Pick a rival guild name
    const rivalGuildName = GVG_RIVAL_GUILDS[Math.floor(Math.random() * GVG_RIVAL_GUILDS.length)];

    // Partition bots into allied and rival pools
    const shuffled = [...fakePlayers].sort(() => Math.random() - 0.5);
    const half = Math.ceil(shuffled.length / 2);
    const alliedBots = shuffled.slice(0, half);
    const rivalBots = shuffled.slice(half);

    // Create 5 towers with rival defenders
    const towers: GvGTower[] = GVG_TOWER_NAMES.map((name, idx) => {
        // Pick a rival bot for each tower, cycle if fewer than 5 rivals
        const defender = rivalBots[idx % rivalBots.length];
        // Scale tower power around player power (60% to 140%)
        const scaledPower = Math.floor(playerPower * (0.6 + Math.random() * 0.8));
        const towerHp = Math.floor(scaledPower * 2) + 500;

        return {
            id: `gvg-tower-${idx}`,
            name,
            defenderName: defender?.name || `Rival_${idx}`,
            defenderAvatar: defender?.avatar || '💀',
            defenderPower: scaledPower,
            maxHp: towerHp,
            hp: towerHp,
            destroyed: false
        };
    });

    return {
        playerGuildName,
        rivalGuildName,
        playerScore: 0,
        rivalScore: 0,
        towers,
        playerAttacksLeft: 3,
        warLogs: [{
            message: `⚔️ Guerra iniciada: ${playerGuildName} vs ${rivalGuildName}!`,
            type: 'achievement',
            timestamp: Date.now()
        }],
        tickCount: 0,
        warActive: true,
        lastTickTime: Date.now(),
        alliedBotIds: alliedBots.map(b => b.id),
        rivalBotIds: rivalBots.map(b => b.id)
    };
};

/**
 * Calculate a simple combat win chance based on power ratio.
 */
const gvgWinChance = (attackerPower: number, defenderPower: number): number => {
    const ratio = attackerPower / Math.max(1, defenderPower);
    if (ratio >= 2) return 0.90;
    if (ratio <= 0.5) return 0.10;
    // Linear interpolation between 0.10 and 0.90
    return 0.10 + (ratio - 0.5) * (0.80 / 1.5);
};

/**
 * Run one tick of the GvG war simulation.
 * An allied bot attacks a random standing tower.
 * A rival bot attacks back (scoring points if successful).
 */
export const simulateGvGTick = (
    state: GvGWarState,
    fakePlayers: FakePlayer[],
    activeEvent?: any,
    gvgDefenseBonus: number = 0
): GvGWarState => {
    if (!state.warActive) return state;

    const now = Date.now();
    const newLogs: GvGWarLog[] = [];
    let { playerScore, rivalScore, towers } = state;
    towers = towers.map(t => ({ ...t })); // shallow clone

    const standingTowers = towers.filter(t => !t.destroyed);
    const alliedBots = fakePlayers.filter(b => state.alliedBotIds.includes(b.id));
    const rivalBots = fakePlayers.filter(b => state.rivalBotIds.includes(b.id));

    // === Allied bot attacks a random enemy tower ===
    if (standingTowers.length > 0 && alliedBots.length > 0) {
        const attacker = alliedBots[Math.floor(Math.random() * alliedBots.length)];
        const targetIdx = Math.floor(Math.random() * standingTowers.length);
        const target = standingTowers[targetIdx];

        let attackerPower = attacker.power;
        if (activeEvent?.type === 'festival') {
            attackerPower = Math.floor(attackerPower * 1.15);
        }

        const won = Math.random() < gvgWinChance(attackerPower, target.defenderPower);

        if (won) {
            const damage = Math.floor(attackerPower * (0.3 + Math.random() * 0.4));
            const towerRef = towers.find(t => t.id === target.id)!;
            towerRef.hp = Math.max(0, towerRef.hp - damage);

            if (towerRef.hp <= 0) {
                towerRef.destroyed = true;
                playerScore += 500;
                newLogs.push({
                    message: `🏰 ${attacker.name} destruiu a ${target.name}! +500 pts`,
                    type: 'achievement',
                    timestamp: now
                });
            } else {
                playerScore += 50;
                if (Math.random() < 0.3) {
                    newLogs.push({
                        message: `⚔️ ${attacker.name} atacou ${target.name} (-${damage} HP)`,
                        type: 'success',
                        timestamp: now
                    });
                }
            }
        } else {
            rivalScore += 25;
            if (Math.random() < 0.2) {
                newLogs.push({
                    message: `🛡️ ${target.defenderName} defendeu ${target.name} contra ${attacker.name}`,
                    type: 'danger',
                    timestamp: now
                });
            }
        }
    }

    // === Rival bot counter-attack (scores points) ===
    if (rivalBots.length > 0) {
        const attacker = rivalBots[Math.floor(Math.random() * rivalBots.length)];
        const defender = alliedBots.length > 0
            ? alliedBots[Math.floor(Math.random() * alliedBots.length)]
            : null;

        let defPower = defender ? defender.power : 100;
        if (activeEvent?.type === 'crisis' || activeEvent?.type === 'raid') {
            defPower = Math.floor(defPower * 0.90);
        }
        if (gvgDefenseBonus > 0) {
            defPower = Math.floor(defPower * (1 + gvgDefenseBonus));
        }
        const won = Math.random() < gvgWinChance(attacker.power, defPower);

        if (won) {
            rivalScore += 75;
            if (Math.random() < 0.2) {
                newLogs.push({
                    message: `💥 ${attacker.name} (rival) venceu um confronto! +75 pts para ${state.rivalGuildName}`,
                    type: 'danger',
                    timestamp: now
                });
            }
        } else {
            playerScore += 30;
        }
    }

    // Check if all towers destroyed -> war ends
    const allDestroyed = towers.every(t => t.destroyed);
    let warActive: boolean = state.warActive;

    if (allDestroyed) {
        warActive = false;
        const isVictory = playerScore > rivalScore;
        newLogs.push({
            message: isVictory
                ? `🏆 VITÓRIA! ${state.playerGuildName} venceu a guerra com ${playerScore} pts!`
                : `💀 DERROTA! ${state.rivalGuildName} venceu com ${rivalScore} pts.`,
            type: isVictory ? 'achievement' : 'danger',
            timestamp: now
        });
    }

    // Also end war after 60 ticks to prevent stalemates
    const newTickCount = state.tickCount + 1;
    if (newTickCount >= 60 && warActive) {
        warActive = false;
        const isVictory = playerScore > rivalScore;
        newLogs.push({
            message: isVictory
                ? `🏆 Tempo esgotado! ${state.playerGuildName} vence por ${playerScore} a ${rivalScore}!`
                : `💀 Tempo esgotado! ${state.rivalGuildName} vence por ${rivalScore} a ${playerScore}.`,
            type: isVictory ? 'achievement' : 'danger',
            timestamp: now
        });
    }

    return {
        ...state,
        playerScore,
        rivalScore,
        towers,
        warLogs: [...newLogs, ...state.warLogs].slice(0, 30),
        tickCount: newTickCount,
        warActive,
        lastTickTime: now
    };
};

/**
 * Resolve a manual player attack against a specific tower.
 * Awards bonus points on victory.
 */
export const playerAttackTower = (
    state: GvGWarState,
    towerId: string,
    playerPower: number,
    activeEvent?: any
): { updatedState: GvGWarState; won: boolean; damage: number } => {
    if (!state.warActive || state.playerAttacksLeft <= 0) {
        return { updatedState: state, won: false, damage: 0 };
    }

    const towers = state.towers.map(t => ({ ...t }));
    const tower = towers.find(t => t.id === towerId);

    if (!tower || tower.destroyed) {
        return { updatedState: state, won: false, damage: 0 };
    }

    let attackerPower = playerPower;
    if (activeEvent?.type === 'festival') {
        attackerPower = Math.floor(attackerPower * 1.15);
    }

    const won = Math.random() < gvgWinChance(attackerPower, tower.defenderPower);
    const newLogs: GvGWarLog[] = [];
    let { playerScore } = state;
    let damage = 0;

    if (won) {
        damage = Math.floor(attackerPower * (0.5 + Math.random() * 0.5));
        tower.hp = Math.max(0, tower.hp - damage);

        if (tower.hp <= 0) {
            tower.destroyed = true;
            playerScore += 1000; // Bonus for manual kill
            newLogs.push({
                message: `🔥 VOCÊ destruiu a ${tower.name}! +1000 pts bônus!`,
                type: 'achievement',
                timestamp: Date.now()
            });
        } else {
            playerScore += 200; // Bonus for manual hit
            newLogs.push({
                message: `⚔️ Ataque manual em ${tower.name}! -${damage} HP, +200 pts`,
                type: 'success',
                timestamp: Date.now()
            });
        }
    } else {
        newLogs.push({
            message: `🛡️ ${tower.defenderName} repeliu seu ataque em ${tower.name}!`,
            type: 'danger',
            timestamp: Date.now()
        });
    }

    // Check if all towers destroyed
    const allDestroyed = towers.every(t => t.destroyed);
    let warActive: boolean = state.warActive;

    if (allDestroyed) {
        warActive = false;
        newLogs.push({
            message: `🏆 VITÓRIA TOTAL! Todas as torres caíram! ${state.playerGuildName} reina suprema!`,
            type: 'achievement',
            timestamp: Date.now()
        });
    }

    return {
        updatedState: {
            ...state,
            playerScore,
            towers,
            playerAttacksLeft: state.playerAttacksLeft - 1,
            warLogs: [...newLogs, ...state.warLogs].slice(0, 30),
            warActive
        },
        won,
        damage
    };
};

// ═══════════════════════════════════════════════════════════════
// Sistema de Territórios Liminares & Módulos M.E.G.
// ═══════════════════════════════════════════════════════════════

export interface TerritoryModuleCosts {
    scrap: number;
    almondWater: number;
    liminalFluid?: number;
}

export const TERRITORY_MODULE_UPGRADE_COSTS: Record<'radioTower' | 'waterCondenser' | 'guardSoldiers', TerritoryModuleCosts> = {
    radioTower: { scrap: 30, almondWater: 5, liminalFluid: 2 },
    waterCondenser: { scrap: 25, almondWater: 10, liminalFluid: 1 },
    guardSoldiers: { scrap: 40, almondWater: 8, liminalFluid: 3 }
};

/**
 * Aplica corrupção dimensional de fenda em um território
 */
export const corruptTerritoryWithRift = (
    territories: Territory[],
    territoryId: string,
    riftLevel: number = 1
): { updatedTerritories: Territory[]; corruptedTerritory: Territory | null } => {
    let corrupted: Territory | null = null;
    const updated = territories.map(t => {
        if (t.id === territoryId && t.owner !== 'Ocean') {
            const exoticYield = {
                liminalFluid: riftLevel * 2,
                voidAlloy: Math.max(1, Math.floor(riftLevel / 2)),
                backroomsScrap: riftLevel * 10
            };
            corrupted = {
                ...t,
                isLiminalRift: true,
                riftLevel,
                exoticYield,
                difficulty: Math.floor(t.difficulty * (1 + riftLevel * 0.2))
            };
            return corrupted;
        }
        return t;
    });
    return { updatedTerritories: updated, corruptedTerritory: corrupted };
};

/**
 * Aprimora um módulo defensivo M.E.G. em um território possuído
 */
export const upgradeTerritoryMegModule = (
    territory: Territory,
    moduleType: 'radioTower' | 'waterCondenser' | 'guardSoldiers',
    currentResources: { scrap?: number; almondWater?: number; liminalFluid?: number }
): { updatedTerritory: Territory; updatedResources: typeof currentResources; success: boolean; message: string } => {
    const costs = TERRITORY_MODULE_UPGRADE_COSTS[moduleType];
    const currentScrap = currentResources.scrap ?? 0;
    const currentWater = currentResources.almondWater ?? 0;
    const currentFluid = currentResources.liminalFluid ?? 0;

    if (currentScrap < costs.scrap || currentWater < costs.almondWater || currentFluid < (costs.liminalFluid || 0)) {
        return {
            updatedTerritory: territory,
            updatedResources: currentResources,
            success: false,
            message: `Recursos insuficientes para aprimorar ${moduleType}.`
        };
    }

    const currentLevel = territory.modules?.[moduleType] || 0;
    if (currentLevel >= 5) {
        return {
            updatedTerritory: territory,
            updatedResources: currentResources,
            success: false,
            message: `Módulo ${moduleType} já atingiu o nível máximo (5).`
        };
    }

    const updatedModules = {
        ...(territory.modules || {}),
        [moduleType]: currentLevel + 1
    };

    const radioBonus = (updatedModules.radioTower || 0) * 0.15;
    const soldierBonus = (updatedModules.guardSoldiers || 0) * 0.10;
    const totalDefenseBonus = Number((radioBonus + soldierBonus).toFixed(2));

    const updatedTerritory: Territory = {
        ...territory,
        modules: updatedModules,
        defenseBonus: totalDefenseBonus
    };

    const updatedResources = {
        ...currentResources,
        scrap: currentScrap - costs.scrap,
        almondWater: currentWater - costs.almondWater,
        liminalFluid: currentFluid - (costs.liminalFluid || 0)
    };

    return {
        updatedTerritory,
        updatedResources,
        success: true,
        message: `Módulo ${moduleType} aprimorado com sucesso para o Nível ${currentLevel + 1}!`
    };
};

/**
 * Calcula o rendimento passivo exótico gerado pelos territórios do jogador
 */
export const calculateTerritoryLiminalYield = (
    territories: Territory[]
): { liminalFluid: number; voidAlloy: number; backroomsScrap: number; almondWater: number } => {
    let liminalFluid = 0;
    let voidAlloy = 0;
    let backroomsScrap = 0;
    let almondWater = 0;

    territories.forEach(t => {
        if (t.owner === 'player') {
            if (t.isLiminalRift && t.exoticYield) {
                liminalFluid += t.exoticYield.liminalFluid || 0;
                voidAlloy += t.exoticYield.voidAlloy || 0;
                backroomsScrap += t.exoticYield.backroomsScrap || 0;
            }
            if (t.modules?.waterCondenser) {
                almondWater += t.modules.waterCondenser * 1;
            }
        }
    });

    return { liminalFluid, voidAlloy, backroomsScrap, almondWater };
};

/**
 * Gera evento da Fenda do Nível ! (Corredor Carmim) no mapa de territórios
 */
export const spawnLevelExclamationRift = (
    territories: Territory[]
): { updatedTerritories: Territory[]; eventTerritory: Territory | null } => {
    const candidates = territories.filter(t => t.owner !== 'Ocean');
    if (candidates.length === 0) return { updatedTerritories: territories, eventTerritory: null };

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    let eventTerritory: Territory | null = null;

    const updated = territories.map(t => {
        if (t.id === chosen.id) {
            eventTerritory = {
                ...t,
                name: `🚨 Nível ! (Fenda Carmim) - ${t.name}`,
                description: 'Um corredor carmesim de alerta máximo se abriu neste território. Fuga e cerco iminente!',
                isLiminalRift: true,
                riftLevel: 5,
                exoticYield: {
                    liminalFluid: 15,
                    voidAlloy: 8,
                    backroomsScrap: 100
                },
                difficulty: Math.floor(t.difficulty * 2.2)
            };
            return eventTerritory;
        }
        return t;
    });

    return { updatedTerritories: updated, eventTerritory };
};

// ═══════════════════════════════════════════════════════════════
// Re-export do Sistema Unificado MOBA + Pega-Bandeira
// ═══════════════════════════════════════════════════════════════

export * from './guildWarMoba';

