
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
    territories: Territory[],
    territoryId?: string
): { updatedTerritories: Territory[]; eventTerritory: Territory | null } => {
    const candidates = territories.filter(t => t.owner !== 'Ocean' && (territoryId === undefined || t.id === territoryId));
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
                isLevelExclamation: true,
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

/** Uma fenda a cada 10 minutos, em média, com a M.E.G. em campo (um sorteio a cada 5 s) */
export const RIFT_OPEN_CHANCE = 5 / 600;
const LEVEL_EXCLAMATION_CHANCE = 0.1;

/** Sorteia a abertura de uma Fenda Liminar. Cada território só recebe uma, e só há uma do Nível ! por vez. */
export const rollLiminalRift = (
    territories: Territory[], isExploring: boolean, random: () => number = Math.random
): { territories: Territory[]; opened: Territory; isEvent: boolean } | null => {
    if (!isExploring || random() >= RIFT_OPEN_CHANCE) return null;
    const free = territories.filter(t => !t.isLiminalRift && t.owner !== 'Ocean');
    if (free.length === 0) return null;
    const target = free[Math.floor(random() * free.length)];
    const isEvent = !territories.some(t => t.isLevelExclamation) && random() < LEVEL_EXCLAMATION_CHANCE;
    if (isEvent) {
        const { updatedTerritories, eventTerritory } = spawnLevelExclamationRift(territories, target.id);
        return eventTerritory && { territories: updatedTerritories, opened: eventTerritory, isEvent };
    }
    const { updatedTerritories, corruptedTerritory } = corruptTerritoryWithRift(territories, target.id, 1);
    return corruptedTerritory && { territories: updatedTerritories, opened: corruptedTerritory, isEvent };
};

// ═══════════════════════════════════════════════════════════════
// Re-export do Sistema Unificado MOBA + Pega-Bandeira
// ═══════════════════════════════════════════════════════════════

export * from './guildWarMoba';

