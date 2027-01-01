import { resetHero } from '../engine/heroProgression';
import { useCallback, useEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import type { Achievement, Boss, Building, Hero, Item, LogEntry } from '../engine/types';
import { INITIAL_BOSS, INITIAL_HEROES } from '../engine/initialData';
import { INITIAL_BUILDINGS } from '../data/buildings';
import {
    ASCENSION_DIVINITY, ASCENSION_MIN_FLOOR, DOCTRINES, REBIRTH_KEPT_BUILDINGS, getAscensionVoidMatter,
    type DoctrineId, type PortalKind
} from '../data/prestige.constants';
import { ASCENSION_MILESTONES, getAscensionMilestoneBonuses } from '../engine/ascensionMilestones';
import { getStarlightSynergyBonuses } from '../engine/starlight';
import { hydrateLayerAutomationConfig, type LayerAutomationConfig } from '../engine/layerAutomation';
import { soundManager } from '../engine/sound';

export const CLEAN_FUSION_TECH_ID = 'clean_fusion';
export const CLEAN_FUSION_SOULS_MULT = 1.2;
export const SOULS_PER_BOSS_LEVEL_STEP = 5;
export const SOULS_PRESTIGE_NODE_ID = 'souls_1';
export const SOULS_NODE_BONUS_PER_LEVEL = 0.2;
export const LEGEND_PRESTIGE_NODE_ID = 'legend_1';
export const LEGEND_NODE_LEVELS_PER_RANK = 2;

export interface RebirthPortalConfig {
    kind?: PortalKind;
    title: string;
    message: string;
    warning?: string;
    soulsGained?: number;
    rewardText?: string;
    offerDoctrine?: boolean;
    onConfirm: (preservedBuildingIds?: string[], preservedHeroId?: string, doctrineId?: DoctrineId) => void;
}

export interface RebirthPreservedState {
    layerAutomation: LayerAutomationConfig;
    unlockedEraAutomations: string[];
    starlightUpgrades: Record<string, number>;
    achievements: Achievement[];
    voidAscensions: number;
}

export interface RebirthCalculationInput {
    bossLevel: number;
    prestigeNodes?: Record<string, number> | null;
    backroomsUnlockedTechs?: string[] | null;
    soulMult?: number;
}

export interface BuildPostRebirthInput {
    boss?: Boss | null;
    gold?: number;
    souls?: number;
    items?: Item[] | null;
    heroes?: Hero[] | null;
    buildings?: Building[] | null;
    prestigeNodes?: Record<string, number> | null;
    backroomsUnlockedTechs?: string[] | null;
    doctrine?: DoctrineId | null;
    doctrineId?: DoctrineId | null;
    preservedBuildingIds?: string[] | null;
    preservedHeroId?: string | null;
    // Fatias permanentemente preservadas entre Ascensões
    layerAutomation?: LayerAutomationConfig | null;
    unlockedEraAutomations?: string[] | null;
    starlightUpgrades?: Record<string, number> | null;
    achievements?: Achievement[] | null;
    voidAscensions?: number | null;
    // Templates injetáveis para testabilidade sem acoplamento global
    heroTemplates?: Hero[];
    buildingTemplates?: Building[];
    initialBoss?: Boss;
    /** Bônus permanente de almas (constelação Fênix) */
    soulMult?: number;
    /** Nível inicial garantido (Coroa dos Reis) */
    minHeroLevel?: number;
}

export interface PostRebirthState extends RebirthPreservedState {
    soulsGained: number;
    baseHeroLevel: number;
    gold: number;
    souls: number;
    boss: Boss;
    items: Item[];
    heroes: Hero[];
    buildings: Building[];
    doctrine: DoctrineId | null;
    doctrineChanged: boolean;
    preserved: RebirthPreservedState;
}

export interface RebirthContext {
    boss: Boss;
    gold: number;
    souls: number;
    items: Item[];
    heroes: Hero[];
    buildings: Building[];
    prestigeNodes: Record<string, number>;
    backroomsUnlockedTechs: string[];
    doctrine?: DoctrineId | null;
    layerAutomation?: LayerAutomationConfig | null;
    unlockedEraAutomations?: string[] | null;
    starlightUpgrades?: Record<string, number> | null;
    achievements?: Achievement[] | null;
    voidAscensions?: number | null;
    soulMult?: number;
    minHeroLevel?: number;
    /** Andar atual da Torre: libera e paga a Ascensão */
    towerFloor?: number;
    /** Reinicia o que o hook não guarda (Torre e nível dos Pets); vale para os dois resets */
    resetWorld?: (startingFloor: number) => void;
    /** Zera a camada 1 (Árvore Eterna, talentos e Almas acumuladas) e paga a Ascensão */
    applyAscension?: (reward: { divinity: number; voidMatter: number }) => void;
    onAscended?: () => void;
    setSouls: Dispatch<SetStateAction<number>>;
    setGold: Dispatch<SetStateAction<number>>;
    setBoss: Dispatch<SetStateAction<Boss>>;
    setItems: Dispatch<SetStateAction<Item[]>>;
    setHeroes: Dispatch<SetStateAction<Hero[]>>;
    setBuildings: Dispatch<SetStateAction<Building[]>>;
    setPortalConfig: Dispatch<SetStateAction<RebirthPortalConfig | null>>;
    chooseDoctrine?: (doctrineId: DoctrineId) => void;
    setLayerAutomation?: Dispatch<SetStateAction<LayerAutomationConfig>>;
    setUnlockedEraAutomations?: Dispatch<SetStateAction<string[]>>;
    setStarlightUpgrades?: Dispatch<SetStateAction<Record<string, number>>>;
    setAchievements?: Dispatch<SetStateAction<Achievement[]>>;
    setVoidAscensions?: Dispatch<SetStateAction<number>>;
    addLog: (message: string, type?: LogEntry['type']) => void;
}

export interface RebirthOptions {
    heroTemplates?: Hero[];
    buildingTemplates?: Building[];
    initialBoss?: Boss;
    offerDoctrineOnRebirth?: boolean;
    onLevelUpSound?: () => void;
}

export interface RebirthResult {
    success: boolean;
    soulsGained: number;
    doctrine: DoctrineId | null;
    doctrineChanged: boolean;
    state?: PostRebirthState;
    error?: string;
}

const VALID_DOCTRINE_IDS = new Set<DoctrineId>(DOCTRINES.map(d => d.id));

const toNonNegativeInt = (value: unknown): number => {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return 0;
    return Math.floor(value);
};

export const isValidDoctrineId = (value: unknown): value is DoctrineId => {
    return typeof value === 'string' && VALID_DOCTRINE_IDS.has(value as DoctrineId);
};

/**
 * Calcula a quantidade de Almas Celestiais obtidas ao ascender.
 * Espelha a fórmula de `useGame.ts` com salvaguardas para valores inválidos.
 */
export const calculateRebirthSouls = (input: RebirthCalculationInput): number => {
    const safeLevel = toNonNegativeInt(input.bossLevel);
    if (safeLevel < SOULS_PER_BOSS_LEVEL_STEP) return 0;

    const nodes = input.prestigeNodes && typeof input.prestigeNodes === 'object' ? input.prestigeNodes : {};
    const techs = Array.isArray(input.backroomsUnlockedTechs) ? input.backroomsUnlockedTechs : [];

    const soulsNodeLevel = toNonNegativeInt(nodes[SOULS_PRESTIGE_NODE_ID]);
    const cleanFusionMult = techs.includes(CLEAN_FUSION_TECH_ID) ? CLEAN_FUSION_SOULS_MULT : 1.0;

    const baseSouls = Math.floor(safeLevel / SOULS_PER_BOSS_LEVEL_STEP);
    return Math.floor(baseSouls * (1 + soulsNodeLevel * SOULS_NODE_BONUS_PER_LEVEL) * cleanFusionMult * (input.soulMult ?? 1));
};

/**
 * Calcula o nível inicial dos heróis após o Rebirth com base no nó `legend_1`.
 */
export const resolveBaseHeroLevel = (prestigeNodes?: Record<string, number> | null): number => {
    const nodes = prestigeNodes && typeof prestigeNodes === 'object' ? prestigeNodes : {};
    const legendLevel = toNonNegativeInt(nodes[LEGEND_PRESTIGE_NODE_ID]);
    return 1 + legendLevel * LEGEND_NODE_LEVELS_PER_RANK;
};

const cloneStarlightUpgrades = (raw?: Record<string, number> | null): Record<string, number> => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const result: Record<string, number> = {};
    for (const [key, value] of Object.entries(raw)) {
        result[key] = toNonNegativeInt(value);
    }
    return result;
};

const cloneUnlockedEraAutomations = (raw?: string[] | null): string[] => {
    if (!Array.isArray(raw)) return [];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const entry of raw) {
        if (typeof entry === 'string' && entry.length > 0 && !seen.has(entry)) {
            seen.add(entry);
            result.push(entry);
        }
    }
    return result;
};

const cloneAchievements = (raw?: Achievement[] | null): Achievement[] => {
    if (!Array.isArray(raw)) return [];
    return raw.map(a => ({ ...a }));
};

export const resolveStartingGold = (prestigeNodes?: Record<string, number>): number =>
    toNonNegativeInt(prestigeNodes?.fast_gold) * 500;

export const resolveStartingTowerFloor = (prestigeNodes?: Record<string, number>): number =>
    1 + toNonNegativeInt(prestigeNodes?.fast_tower) * 3;

const cloneBoss = (boss: Boss): Boss => ({
    ...boss,
    stats: boss.stats ? { ...boss.stats } : boss.stats
});

/**
 * Helper puro que constrói o estado pós-Rebirth sem depender de React.
 * Reseta apenas o progresso da run (níveis, ouro, chefe, itens, edifícios não preservados)
 * e preserva explicitamente automações, upgrades permanentes de Starlight, conquistas e Ascensões do Vazio.
 */
export const buildPostRebirthState = (input: BuildPostRebirthInput): PostRebirthState => {
    const heroTemplates = input.heroTemplates ?? INITIAL_HEROES;
    const buildingTemplates = input.buildingTemplates ?? INITIAL_BUILDINGS;
    const initialBoss = input.initialBoss ?? INITIAL_BOSS;

    const currentSouls = toNonNegativeInt(input.souls);
    const bossLevel = toNonNegativeInt(input.boss?.level);
    const ascBonuses = getAscensionMilestoneBonuses(toNonNegativeInt(input.voidAscensions));
    const starBonuses = getStarlightSynergyBonuses(input.starlightUpgrades ?? undefined);
    const rawSoulsGained = calculateRebirthSouls({
        bossLevel,
        prestigeNodes: input.prestigeNodes,
        backroomsUnlockedTechs: input.backroomsUnlockedTechs,
        soulMult: input.soulMult
    });
    const soulsGained = Math.floor(rawSoulsGained * ascBonuses.soulsMult * starBonuses.convergenceSoulsMult);
    const baseHeroLevel = Math.max(input.minHeroLevel ?? 1, resolveBaseHeroLevel(input.prestigeNodes));
    const startingGold = resolveStartingGold(input.prestigeNodes ?? undefined);

    const preservedBuildingsSet = new Set([
        ...REBIRTH_KEPT_BUILDINGS,
        ...(Array.isArray(input.preservedBuildingIds)
            ? input.preservedBuildingIds.filter((id): id is string => typeof id === 'string')
            : [])
    ]);
    const preservedHeroId = typeof input.preservedHeroId === 'string' && input.preservedHeroId.length > 0
        ? input.preservedHeroId
        : null;

    const currentHeroes = Array.isArray(input.heroes) ? input.heroes : [];
    const nextHeroes: Hero[] = currentHeroes.map(hero => {
        if (preservedHeroId && hero.id === preservedHeroId) {
            return { ...hero, stats: hero.stats ? { ...hero.stats } : hero.stats };
        }
        return resetHero(hero, heroTemplates.find(t => t.id === hero.id), baseHeroLevel);
    });

    const currentBuildings = Array.isArray(input.buildings) ? input.buildings : [];
    const nextBuildings: Building[] = currentBuildings.map(building => {
        if (preservedBuildingsSet.has(building.id)) {
            return { ...building };
        }
        const template = buildingTemplates.find(t => t.id === building.id) ?? building;
        const keepTownHallLvl = ascBonuses.keepTownHall && building.id === 'town_hall' ? 1 : 0;
        return {
            ...building,
            level: Math.max(template.level, keepTownHallLvl),
            cost: template.cost
        };
    });

    const previousDoctrine: DoctrineId | null = isValidDoctrineId(input.doctrine) ? input.doctrine : null;
    const requestedDoctrine: DoctrineId | null = isValidDoctrineId(input.doctrineId) ? input.doctrineId : null;
    const nextDoctrine: DoctrineId | null = requestedDoctrine ?? previousDoctrine;
    const doctrineChanged = requestedDoctrine !== null && requestedDoctrine !== previousDoctrine;

    const preserved: RebirthPreservedState = {
        layerAutomation: hydrateLayerAutomationConfig(input.layerAutomation),
        unlockedEraAutomations: cloneUnlockedEraAutomations(input.unlockedEraAutomations),
        starlightUpgrades: cloneStarlightUpgrades(input.starlightUpgrades),
        achievements: cloneAchievements(input.achievements),
        voidAscensions: toNonNegativeInt(input.voidAscensions)
    };

    return {
        soulsGained,
        baseHeroLevel,
        gold: startingGold,
        souls: currentSouls + soulsGained,
        boss: cloneBoss(initialBoss),
        items: [],
        heroes: nextHeroes,
        buildings: nextBuildings,
        doctrine: nextDoctrine,
        doctrineChanged,
        preserved,
        layerAutomation: preserved.layerAutomation,
        unlockedEraAutomations: preserved.unlockedEraAutomations,
        starlightUpgrades: preserved.starlightUpgrades,
        achievements: preserved.achievements,
        voidAscensions: preserved.voidAscensions
    };
};

const safeInvokeRollback = (fn: () => void) => {
    try {
        fn();
    } catch {
        // Ignora erro secundário para tentar restaurar as demais fatias de estado.
    }
};

/**
 * Hook dedicado ao fluxo de Ascensão/Rebirth com injeção de dependências via `ctx`.
 * Preserva explicitamente `layerAutomation`, `unlockedEraAutomations`, `starlightUpgrades`,
 * `achievements` e `voidAscensions`, com rollback seguro em caso de exceção.
 */
export function useRebirth(ctx: RebirthContext, options: RebirthOptions = {}) {
    const ctxRef = useRef(ctx);
    const optionsRef = useRef(options);

    useEffect(() => {
        ctxRef.current = ctx;
        optionsRef.current = options;
    });

    const getPotentialSouls = useCallback((): number => {
        const c = ctxRef.current;
        return calculateRebirthSouls({
            bossLevel: c.boss?.level ?? 0,
            prestigeNodes: c.prestigeNodes,
            backroomsUnlockedTechs: c.backroomsUnlockedTechs,
            soulMult: c.soulMult
        });
    }, []);

    const confirmRebirth = useCallback((
        preservedBuildingIds?: string[],
        preservedHeroId?: string,
        doctrineId?: DoctrineId
    ): RebirthResult => {
        const c = ctxRef.current;
        const opts = optionsRef.current;

        const prevSnapshot = {
            souls: c.souls,
            gold: c.gold,
            boss: c.boss,
            items: c.items,
            heroes: c.heroes,
            buildings: c.buildings,
            doctrine: isValidDoctrineId(c.doctrine) ? c.doctrine : null,
            layerAutomation: hydrateLayerAutomationConfig(c.layerAutomation),
            unlockedEraAutomations: cloneUnlockedEraAutomations(c.unlockedEraAutomations),
            starlightUpgrades: cloneStarlightUpgrades(c.starlightUpgrades),
            achievements: cloneAchievements(c.achievements),
            voidAscensions: toNonNegativeInt(c.voidAscensions)
        };

        let nextState: PostRebirthState;
        try {
            nextState = buildPostRebirthState({
                boss: c.boss,
                gold: c.gold,
                souls: c.souls,
                items: c.items,
                heroes: c.heroes,
                buildings: c.buildings,
                prestigeNodes: c.prestigeNodes,
                backroomsUnlockedTechs: c.backroomsUnlockedTechs,
                doctrine: prevSnapshot.doctrine,
                doctrineId: doctrineId ?? null,
                preservedBuildingIds,
                preservedHeroId,
                layerAutomation: prevSnapshot.layerAutomation,
                unlockedEraAutomations: prevSnapshot.unlockedEraAutomations,
                starlightUpgrades: prevSnapshot.starlightUpgrades,
                achievements: prevSnapshot.achievements,
                voidAscensions: prevSnapshot.voidAscensions,
                soulMult: c.soulMult,
                minHeroLevel: c.minHeroLevel,
                heroTemplates: opts.heroTemplates,
                buildingTemplates: opts.buildingTemplates,
                initialBoss: opts.initialBoss
            });
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            c.addLog(`Falha ao preparar o Renascimento: ${message}`, 'error');
            return {
                success: false,
                soulsGained: 0,
                doctrine: prevSnapshot.doctrine,
                doctrineChanged: false,
                error: message
            };
        }

        try {
            if (nextState.doctrineChanged && nextState.doctrine && c.chooseDoctrine) {
                c.chooseDoctrine(nextState.doctrine);
            }

            c.setSouls(nextState.souls);
            c.setHeroes(nextState.heroes);
            c.setBuildings(nextState.buildings);
            c.setGold(nextState.gold);
            c.setBoss(nextState.boss);
            c.setItems(nextState.items);

            // Reafirma explicitamente as fatias permanentes preservadas
            c.setLayerAutomation?.(nextState.layerAutomation);
            c.setUnlockedEraAutomations?.(nextState.unlockedEraAutomations);
            c.setStarlightUpgrades?.(nextState.starlightUpgrades);
            c.setAchievements?.(nextState.achievements);
            c.setVoidAscensions?.(nextState.voidAscensions);

            c.resetWorld?.(resolveStartingTowerFloor(c.prestigeNodes));
            c.onAscended?.();
            c.setPortalConfig(null);

            ctxRef.current = {
                ...c,
                souls: nextState.souls,
                gold: nextState.gold,
                boss: nextState.boss,
                items: nextState.items,
                heroes: nextState.heroes,
                buildings: nextState.buildings,
                doctrine: nextState.doctrine,
                layerAutomation: nextState.layerAutomation,
                unlockedEraAutomations: nextState.unlockedEraAutomations,
                starlightUpgrades: nextState.starlightUpgrades,
                achievements: nextState.achievements,
                voidAscensions: nextState.voidAscensions
            };

            c.addLog(`Renascimento concluído! Você obteve ${nextState.soulsGained} Almas Celestiais.`, 'achievement');
            c.addLog('A Vila recomeçou. Indústria, M.E.G. e Galáxia continuam de onde pararam.', 'info');
            if (opts.onLevelUpSound) {
                opts.onLevelUpSound();
            } else {
                soundManager.playLevelUp();
            }

            return {
                success: true,
                soulsGained: nextState.soulsGained,
                doctrine: nextState.doctrine,
                doctrineChanged: nextState.doctrineChanged,
                state: nextState
            };
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);

            // Rollback seguro de todas as fatias que podem ter sido parcialmente mutadas
            safeInvokeRollback(() => c.setSouls(prevSnapshot.souls));
            safeInvokeRollback(() => c.setGold(prevSnapshot.gold));
            safeInvokeRollback(() => c.setBoss(prevSnapshot.boss));
            safeInvokeRollback(() => c.setItems(prevSnapshot.items));
            safeInvokeRollback(() => c.setHeroes(prevSnapshot.heroes));
            safeInvokeRollback(() => c.setBuildings(prevSnapshot.buildings));
            safeInvokeRollback(() => c.setLayerAutomation?.(prevSnapshot.layerAutomation));
            safeInvokeRollback(() => c.setUnlockedEraAutomations?.(prevSnapshot.unlockedEraAutomations));
            safeInvokeRollback(() => c.setStarlightUpgrades?.(prevSnapshot.starlightUpgrades));
            safeInvokeRollback(() => c.setAchievements?.(prevSnapshot.achievements));
            safeInvokeRollback(() => c.setVoidAscensions?.(prevSnapshot.voidAscensions));
            if (nextState.doctrineChanged && prevSnapshot.doctrine && c.chooseDoctrine) {
                safeInvokeRollback(() => c.chooseDoctrine?.(prevSnapshot.doctrine as DoctrineId));
            }

            ctxRef.current = {
                ...c,
                ...prevSnapshot
            };

            c.addLog(`Falha no Renascimento: ${message}. Progresso restaurado.`, 'error');
            return {
                success: false,
                soulsGained: 0,
                doctrine: prevSnapshot.doctrine,
                doctrineChanged: false,
                error: message
            };
        }
    }, []);

    const triggerRebirth = useCallback((): RebirthPortalConfig => {
        const c = ctxRef.current;
        const opts = optionsRef.current;
        const soulsGained = getPotentialSouls();

        const warning = soulsGained > 0
            ? 'Ouro, itens, heróis, Pets, Chefe, Torre e Vila recomeçam, e você ganha Almas Celestiais. Indústria, M.E.G., Galáxia e melhorias permanentes continuam.'
            : 'Andar inicial sem Almas Celestiais suficientes para recompensa. Se confirmar agora, você receberá 0 Almas.';

        const config: RebirthPortalConfig = {
            kind: 'rebirth',
            title: 'PORTAL DE RENASCIMENTO',
            message: 'Um portal de pura energia celestial se abre diante de você.',
            warning,
            soulsGained,
            offerDoctrine: opts.offerDoctrineOnRebirth ?? false,
            onConfirm: (preservedBuildingIds, preservedHeroId, doctrineId) => {
                confirmRebirth(preservedBuildingIds, preservedHeroId, doctrineId);
            }
        };

        c.setPortalConfig(config);
        return config;
    }, [confirmRebirth, getPotentialSouls]);

    /** Única Ascensão do jogo: reinicia a camada 1 inteira em troca de poder permanente. */
    const confirmAscension = useCallback((doctrineId?: DoctrineId): boolean => {
        const c = ctxRef.current;
        const opts = optionsRef.current;
        const floor = toNonNegativeInt(c.towerFloor);
        if (floor < ASCENSION_MIN_FLOOR) {
            c.addLog(`Ascensão bloqueada: alcance o Andar ${ASCENSION_MIN_FLOOR} da Torre (atual: ${floor}).`, 'error');
            return false;
        }
        if (!isValidDoctrineId(doctrineId)) {
            c.addLog('Escolha uma Doutrina para ascender.', 'error');
            return false;
        }

        const ascensions = toNonNegativeInt(c.voidAscensions) + 1;
        const next = buildPostRebirthState({
            boss: c.boss,
            gold: c.gold,
            souls: 0,
            items: c.items,
            heroes: c.heroes,
            buildings: c.buildings,
            // A Árvore Eterna zera antes: nada dela atravessa a Ascensão
            prestigeNodes: {},
            backroomsUnlockedTechs: c.backroomsUnlockedTechs,
            voidAscensions: ascensions,
            minHeroLevel: c.minHeroLevel,
            heroTemplates: opts.heroTemplates,
            buildingTemplates: opts.buildingTemplates,
            initialBoss: opts.initialBoss
        });
        const reward = { divinity: ASCENSION_DIVINITY, voidMatter: getAscensionVoidMatter(floor) };

        c.chooseDoctrine?.(doctrineId);
        c.setSouls(0);
        c.setGold(next.gold);
        c.setBoss(next.boss);
        c.setItems(next.items);
        c.setHeroes(next.heroes);
        c.setBuildings(next.buildings);
        c.setVoidAscensions?.(ascensions);
        c.resetWorld?.(1);
        c.applyAscension?.(reward);
        c.onAscended?.();
        c.setPortalConfig(null);
        // Um segundo clique antes do próximo render não ascende de novo
        ctxRef.current = {
            ...c, souls: 0, gold: next.gold, boss: next.boss, items: next.items, heroes: next.heroes,
            buildings: next.buildings, prestigeNodes: {}, voidAscensions: ascensions, towerFloor: 1, doctrine: doctrineId
        };

        c.addLog(`Ascensão ${ascensions} concluída: +${reward.divinity} Divindade e +${reward.voidMatter} Matéria do Vazio.`, 'achievement');
        const milestone = ASCENSION_MILESTONES.find(m => m.ascension === ascensions);
        if (milestone) c.addLog(`Marco de Ascensão: ${milestone.title}. ${milestone.description}`, 'achievement');
        if (opts.onLevelUpSound) opts.onLevelUpSound();
        else soundManager.playLevelUp();
        return true;
    }, []);

    const triggerAscension = useCallback((): RebirthPortalConfig | null => {
        const c = ctxRef.current;
        const floor = toNonNegativeInt(c.towerFloor);
        if (floor < ASCENSION_MIN_FLOOR) {
            c.addLog(`Ascensão bloqueada: alcance o Andar ${ASCENSION_MIN_FLOOR} da Torre (atual: ${floor}).`, 'error');
            return null;
        }
        const config: RebirthPortalConfig = {
            kind: 'ascension',
            title: 'ASCENSÃO',
            message: 'O ciclo inteiro se desfaz. O que você leva adiante é uma doutrina.',
            warning: 'Almas, Árvore Eterna e talentos voltam a zero, junto com tudo o que o Renascer reinicia.',
            rewardText: `+${ASCENSION_DIVINITY} Divindade, +${getAscensionVoidMatter(floor)} Matéria do Vazio e +1 Ascensão`,
            offerDoctrine: true,
            onConfirm: (_buildings, _hero, doctrineId) => { confirmAscension(doctrineId); }
        };
        c.setPortalConfig(config);
        return config;
    }, [confirmAscension]);

    return {
        getPotentialSouls,
        triggerRebirth,
        confirmRebirth,
        triggerAscension,
        confirmAscension
    };
}
