import { ROCKET_FLEET_BONUS, ROCKET_REWARDS, getRocketStarlight, refuelFromRocket } from '../engine/rocketRewards';
import { getGuildClassMult } from '../engine/guild';
import { getNewRecruits, getRoleBonus } from '../engine/guildChampions';
import { calculateGuildContrabandDefenseBonus } from '../engine/socialBridges';
import { useClanAssault } from './useClanAssault';
import { useGuildExpedition } from './useGuildExpedition';
import { SIEGE_SHIELD_ITEM } from '../engine/worldBoss';
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
    AWAKENING_GOLD_COST, AWAKENING_MIN_LEVEL, AWAKENING_SOULS_COST,
    FORGE_BASE_SUCCESS, FORGE_RECIPES, createForgedItem, findCompletedAchievements, getForgeCost, getMasteryBonuses,
    getSellValue, pickLoot, resolveLifetimeSouls, resolvePermanentBonuses, shouldAutoSell, type ForgeMaterial
} from '../engine/permanentBonuses';
import { getDungeonReward, getMasteryCost } from '../engine/dungeonRewards';
import { gainHeroXp, resetHero } from '../engine/heroProgression';
import { canOpenGalaxy, type AccessRuleState } from '../engine/accessRules';

import type { Hero, Boss, LogEntry, Item, Quest, ArenaOpponent, Achievement, GameStats, Resources, Building, DailyQuest, CombatEvent, Potion, MarketItem, GardenPlot, Expedition, GameActions, Stats, Pet, Rift, RiftBlessing, DungeonInteraction, ClassMastery, HeroClass, ElementType, WorldBossRewards } from '../engine/types';
import { getStarlightSynergyBonuses, getStarlightUpgradeCost, STARLIGHT_UPGRADES } from '../engine/starlight';
import { getAscensionMilestoneBonuses } from '../engine/ascensionMilestones';
import { calculateDarkGiftSoulBonus, getVoidDarkGiftById } from '../engine/mysteriousEntity';
import {
    checkDailyReset,
    generateDailyQuests,
    getLoginStreak,
    resolveLoginReward,
    advanceDailyQuests,
    claimDailyQuestReward
} from '../engine/dailies';
import { formatNumber } from '../utils';
import { soundManager } from '../engine/sound';
import { usePersistence } from './usePersistence';
import { useWorldBoss } from './useWorldBoss';
import { usePets } from './usePets';
import { useGuild } from './useGuild';
import { useGalaxy } from './useGalaxy';
import { useWorld } from './useWorld';
import { calculateDamageMultiplier, processCombatTurn } from '../engine/combat';
import { checkSynergies } from '../engine/synergies';
import { generateLoot } from '../engine/loot';
import { shouldSummonTavern } from '../engine/automation';
import { simulateTavernSummon } from '../engine/tavern';
import { processMining } from '../engine/mining';
import { rollFishSpecies } from '../engine/fishing';
import { transmuteResources, ELIXIRS } from '../engine/alchemy';
import { startExpedition, claimExpeditionRewards } from '../engine/expeditions';
import { mysticReforge } from '../engine/starForge';
import { processGlobalAutomation } from '../engine/automation';
import { initOrUpdateHeroPassiveTree } from '../data/skillTreeData';
import { calculateBreedingResult } from '../engine/breeding';

import { generateTownEvent } from '../engine/townEvents';
import { validateGuildExpeditionTeam } from '../engine/guildExpeditions';
import { useVoidGuardian } from './useVoidGuardian';
import { calculateVoidGuardianRewards } from '../engine/voidBoss';
import { PRESTIGE_CLASSES, getBaseClass, getDamageStat, isMagicClass } from '../engine/classes';
import { autoAllocateHeroStats } from '../engine/statAllocation';
import { getPantheonTotals } from '../engine/pantheon';
import { CLASS_TALENTS } from '../data/masteryData';
import { PRESTIGE_NODES, getPrestigeNodeCost, getDoctrineEffects, type DoctrineId, type PortalKind } from '../data/prestige.constants';
import { MONSTERS } from '../engine/bestiary';
import { useRoguelike } from './useRoguelike';
import { getPlanetaryRunRewards } from '../engine/roguelike';
import { computeRiftFloorRewards } from '../engine/riftRun';
import { useBackrooms } from './useBackrooms';
import { BACKROOMS_RESEARCHES } from '../engine/backrooms';
import { getResearchBlock } from '../engine/megContainment';
import { toMegGuildStatus } from '../engine/megAdvisor';
import { getUnlocksState } from '../engine/features';
import {
    aggregateProtocolEffects,
    checkGlobalSynergies,
    getProtocolSlotLimit,
    hydrateEquippedProtocols,
    resolveActiveProtocols,
    toggleSynergyProtocolSlot,
    type GlobalSynergyId
} from '../engine/globalSynergies';
import { buildPowerFactors, calculateGlobalModifiers, calculatePowerBreakdown, calcOfflineRiftFragments, COSMIC_DUST_PER_REACTION_TICK, DICE_LUCK_BUFF_DURATION_MS, type DamageSources, type PowerBreakdown, type PowerFactor } from '../engine/modifiersManager';
import { calculateCombatPower } from '../engine/powerCalculator';
import { getLeaguePassiveMultipliers } from '../engine/worldRank';
import { computeCosmicCycleSummary, refineSpaceOreToStarFragments } from '../engine/cosmicCycle';

import { INITIAL_HEROES, INITIAL_BOSS, INITIAL_ACHIEVEMENTS, INITIAL_GAME_STATS, INITIAL_SPACESHIP, INITIAL_CONSTELLATIONS, INITIAL_CLASS_MASTERY, RARE_ARTIFACTS, INITIAL_PETS, INITIAL_TALENTS } from '../engine/initialData';
import { INITIAL_BUILDINGS } from '../data/buildings';
import { INITIAL_GALAXY } from '../engine/galaxy';
import { calculateWinChance } from '../engine/arena';
import {
    INITIAL_TERRITORIES, applyTerritoryUpgrade, generateGuildWarMap,
    upgradeTerritoryMegModule, calculateTerritoryLiminalYield, corruptTerritoryWithRift, spawnLevelExclamationRift
} from '../engine/guildWar';
import { isReachable } from '../engine/warFront';
import {
    initGuildWarMobaBattle,
    simulateGuildWarMobaTick,
    setMobaTacticalStance,
    executeMobaCommanderAbility,
    assignMobaLane,
    PREP_SECONDS,
    summonLiminalEntity,
    executeNoclipFlank,
    canBesiege,
    getSiegeCost,
    getSiegeReward,
    type GuildWarMobaState,
    type MobaTacticalStance,
    type MobaAbilityId,
    type MobaAbilityOptions,
    type MobaLane
} from '../engine/guildWarMoba';
import type { IndustryState } from './useIndustry';
import { NEUTRAL_ARSENAL, getArsenalPower, type ArsenalEffects } from '../engine/arsenal';
import { INITIAL_TOWN, INITIAL_MARKET_TREND, ANCIENT_RELICS } from '../engine/initialData';
import { generateRandomTrend, getTrendEconomyEffects, MARKET_TRENDS } from '../engine/marketDynamics';
import { resolveCursedCombatProfile } from '../engine/cursedRelics';
import { calculateSplicedStats } from '../engine/geneHacking';
import { getTowerFloorMutator, type TowerMutator } from '../engine/mutators';
import { getEquippedCursedRelics, useFusionLoops } from './useFusionLoops';
import { getDiscountedMarketCost } from '../engine/marketLateGame';
import { useHybridAvatar } from './useHybridAvatar';
import { useExpeditionModes } from './useExpeditionModes';
import { useLogistics } from './useLogistics';
import { useMegFrontier } from './useMegFrontier';
import { getVoidPortalLoot } from '../engine/spaceFleet';
import { boostGalaxyIncome, isSectorVisible } from '../engine/galaxy';
import { useAriaMissions } from './useAriaMissions';
import { useLiminalMarket } from './useLiminalMarket';
import { useTownEconomy } from './useTownEconomy';
import { useProgression } from './useProgression';
import { useRebirth } from './useRebirth';
import {
    DEFAULT_BOSS_TIMER_SECONDS,
    calculateBossRewards,
    nextUltimateCharge,
    smoothDamageSources,
} from './useCombatLoop';
import { evaluateUnlockedEraAutomations, isEraAutomationUnlocked, type EraAutomationId } from '../engine/eraAutomation';
import { runAutoGarden, selectNextAutoDish } from '../engine/layerAutomation';
import type { GuildRole, MarketTrend, TownState, AncientRelic } from '../engine/types';
import { generateMarketStock, getMarketReward, takeFromStock } from '../engine/market';
import { CHAMBER_RELICS } from '../engine/relics';
import { WEATHER_DATA, applyWarWeather } from '../engine/weather';
import { getOutpostDefense } from '../engine/clanAssault';
import { TUTORIAL_STEPS } from '../data/npcTutorial';
import { useStoryTutorial } from './useStoryTutorial';
import { useOffices } from './useOffices';
import { CARD_FUSION_COST, DEITY_OFFERING, VOID_STABILIZER_COST, canPayItems, type FactoryPerkId } from '../engine/factoryBonuses';
import type { IndustryEra } from '../engine/industryEras';
import { runIndustryOffline } from '../engine/industryProgress';
import { FED_TRAVEL_BONUS, OFFERING_COST, OFFERING_FAVOR, PURIFY_COST, applyFavor, getPetTripReduction } from '../engine/offices';
import { tickCookingBuffs } from '../engine/tavernCooking';
import { computeBossStats, type BossScalingMode } from '../engine/bossScaling';
import { planTalentPurchase } from '../engine/soulTalents';
import { applyPetXp, awardCombatPetsXp, resetPetLevel } from '../engine/petProgression';

import { INITIAL_GARDEN } from '../engine/garden';
import { generateInitialBots, tickFakePlayers, selectArenaOpponents } from '../engine/playerSimulation';
import type { FakePlayer } from '../engine/playerSimulation';

const getNextBoss = (level: number, mode: BossScalingMode = 'normal'): Boss => {
    const monster = MONSTERS[Math.floor(Math.random() * MONSTERS.length)];
    return {
        id: `boss-${Date.now()}`,
        name: monster.name,
        emoji: monster.emoji,
        type: 'boss',
        level,
        isDead: false,
        element: 'neutral',
        stats: computeBossStats(level, mode)
    };
};

const NO_PERKS: readonly FactoryPerkId[] = [];

export const useGame = (
    industryInventory?: Record<string, number>,
    setIndustryState?: React.Dispatch<React.SetStateAction<IndustryState>>,
    isWorldBossModalActive?: boolean,
    industryPowerSurplusMW: number = 0,
    /** Bônus das linhas do Arsenal que a fábrica está abastecendo */
    arsenal: ArsenalEffects = NEUTRAL_ARSENAL,
    rocketsLaunched: number = 0,
    factoryPerks: readonly FactoryPerkId[] = NO_PERKS,
    /** Era da Indústria; libera os drones */
    industryEra?: IndustryEra
) => {
    const arsenalRef = useRef(arsenal);
    useEffect(() => { arsenalRef.current = arsenal; }, [arsenal]);
    // CORE STATE
    const [heroes, setHeroes] = useState<Hero[]>(INITIAL_HEROES);
    const [teamMorale, setTeamMorale] = useState<number>(100);
    const [heroBonds, setHeroBonds] = useState<Record<string, { xp: number, level: number, type: 'comrades' | 'rivals' | 'soulmates' }>>({});
    const [monuments, setMonuments] = useState<(string | null)[]>([null, null, null]);
    const [classMastery, setClassMastery] = useState<Record<string, ClassMastery>>(INITIAL_CLASS_MASTERY);
    const [boss, setBoss] = useState<Boss>(INITIAL_BOSS);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [runes, setRunes] = useState<import('../engine/types').Rune[]>([]); // ADDED RUNES STATE
    const [gameSpeed, setGameSpeed] = useState<number>(1);
    const [isSoundOn, setIsSoundOn] = useState<boolean>(false);
    const [items, setItems] = useState<Item[]>([]);
    const MAX_INVENTORY_SIZE = 50; // Jogo mais compacto na memoria
    const [souls, setSouls] = useState<number>(0);
    const [gold, setGold] = useState<number>(0);
    const [divinity, setDivinity] = useState<number>(0);
    const [voidMatter, setVoidMatter] = useState<number>(0);
    const [voidAscensions, setVoidAscensions] = useState<number>(0);
    const [victory, setVictory] = useState(false);
    const [mechanizedCardsFused, setMechanizedCardsFused] = useState<boolean>(false);
    const [fakePlayers, setFakePlayers] = useState<FakePlayer[]>(() => generateInitialBots(20));
    const [mobaWarState, setMobaWarState] = useState<GuildWarMobaState | null>(null);
    // A batalha muda a cada segundo e também por clique: a ref guarda sempre a versão mais nova, para um não apagar o outro
    const mobaWarRef = useRef<GuildWarMobaState | null>(null);
    const commitMobaWar = useCallback((next: GuildWarMobaState | null) => {
        mobaWarRef.current = next;
        setMobaWarState(next);
    }, []);
    const lastLiminalTickRef = useRef<number>(0);
    const supportScrapRef = useRef(0);
    const exploreTicksRef = useRef(0);
    const [currentTutorialIndex, setCurrentTutorialIndex] = useState<number>(0);
    const [offlineGains, setOfflineGains] = useState<string | null>(null);
    const [talents, setTalents] = useState<import('../engine/types').Talent[]>(INITIAL_TALENTS);
    const [artifacts, setArtifacts] = useState<import('../engine/types').Artifact[]>(RARE_ARTIFACTS);
    const [cards, setCards] = useState<import('../engine/types').MonsterCard[]>([]);
    const [monsterKills, setMonsterKills] = useState<Record<string, number>>({});
    const [constellations, setConstellations] = useState<import('../engine/types').ConstellationNode[]>(INITIAL_CONSTELLATIONS);
    const [keys, setKeys] = useState<number>(0);
    const [resources, setResources] = useState<Resources>({ copper: 0, iron: 0, mithril: 0, fish: 0, herbs: 0, starFragments: 0 });
    const [buildings, setBuildings] = useState<Building[]>(INITIAL_BUILDINGS);
    const [dailyQuests, setDailyQuests] = useState<DailyQuest[]>(() => generateDailyQuests());
    const [dailyLoginClaimed, setDailyLoginClaimed] = useState<boolean>(false);
    const [lastDailyReset, setLastDailyReset] = useState<number>(Date.now());
    const prevDailyStatsRef = useRef<{ totalKills: number; oreMined: number; itemsForged: number; totalGoldEarned: number } | null>(null);
    const [activeExpeditions, setActiveExpeditions] = useState<Expedition[]>([]);
    const [activePotions, setActivePotions] = useState<{ id: string, name: string, effect: Potion['effect'], value: number, endTime: number }[]>([]);
    const [gardenPlots, setGardenPlots] = useState<GardenPlot[]>(INITIAL_GARDEN);
    const [patronDeity, setPatronDeity] = useState<string | null>(null);
    const [deityLevel, setDeityLevel] = useState<number>(1);
    const [deityFavor, setDeityFavor] = useState<number>(0);
    const [deityEnergy, setDeityEnergy] = useState<number>(0);
    const [elementalResonance, setElementalResonance] = useState<Record<string, number>>({
        fire: 0, water: 0, earth: 0, wind: 0, light: 0, dark: 0, neutral: 0
    });
    const [elementalEssences, setElementalEssences] = useState<Record<string, number>>({
        fire: 0, water: 0, earth: 0, wind: 0, light: 0, dark: 0, neutral: 0
    });
    const [ownedRelics, setOwnedRelics] = useState<string[]>([]);
    const [equippedRelics, setEquippedRelics] = useState<string[]>([]);
    const [bossRushWave, setBossRushWave] = useState<number>(1);
    const [bossRushMaxWave, setBossRushMaxWave] = useState<number>(1);
    const [marketStock, setMarketStock] = useState<MarketItem[]>([]);
    const [marketTimer, setMarketTimer] = useState<number>(0);
    const [ultimateCharge, setUltimateCharge] = useState<number>(0);
    const [raidActive, setRaidActive] = useState(false);
    const [raidTimer, setRaidTimer] = useState(0);
    const [voidActive, setVoidActive] = useState(false);
    const [voidTimer, setVoidTimer] = useState(0);
    const [starlight, setStarlight] = useState(0);
    const [starlightUpgrades, setStarlightUpgrades] = useState<Record<string, number>>({});
    const [isStarlightModalOpen, setIsStarlightModalOpen] = useState(false);
    const [theme, setTheme] = useState('default');
    const [autoSellRarity, setAutoSellRarity] = useState<'none' | 'common' | 'rare'>('none');
    const [autoFeedPets, setAutoFeedPets] = useState<boolean>(false);
    const [showCampfire, setShowCampfire] = useState(false);
    const [bossTimer, setBossTimer] = useState<number>(60);
    const bossTimerRef = useRef<number>(60);
    const [bossFrozenTimeRemaining, setBossFrozenTimeRemaining] = useState<number>(0);
    const bossFrozenTimeRemainingRef = useRef<number>(0);
    useEffect(() => {
        bossFrozenTimeRemainingRef.current = bossFrozenTimeRemaining;
    }, [bossFrozenTimeRemaining]);
    const [isMiningFrenzy, setIsMiningFrenzy] = useState<boolean>(false);
    const [dungeonMastery, setDungeonMastery] = useState<import('../engine/types').DungeonMastery>({
        explorerLevel: 0, slayerLevel: 0, looterLevel: 0, trapSenseLevel: 0
    });
    const [activeEvent, setActiveEvent] = useState<import('../engine/types').TownEvent | null>(null);
    const [outerSpaceUnlocked, setOuterSpaceUnlocked] = useState(false);
    const [prestigeNodes, setPrestigeNodes] = useState<Record<string, number>>({});
    const [townVisited, setTownVisited] = useState(false);
    const [town, setTown] = useState<TownState>(INITIAL_TOWN);
    const [marketTrend, setMarketTrend] = useState<MarketTrend>(INITIAL_MARKET_TREND);
    const [portalConfig, setPortalConfig] = useState<{
        kind?: PortalKind;
        title: string;
        message: string;
        warning?: string;
        soulsGained?: number;
        rewardText?: string;
        /** Exige a escolha de uma Doutrina de Ascensão antes de confirmar */
        offerDoctrine?: boolean;
        onConfirm: (preservedBuildingIds?: string[], preservedHeroId?: string, doctrineId?: DoctrineId) => void;
    } | null>(null);

    // ── Sinergias Transversais Globais (modifiersManager) ──
    /** Poeira Cósmica acumulada por reações de combate (Sinergia 4) */
    const [cosmicDust, setCosmicDust] = useState<number>(0);
    /** Fragmentos de Fenda gerados durante tempo offline (Sinergia 3) */
    const [riftFragments, setRiftFragments] = useState<number>(0);
    /** Timestamp até o qual o buff "Sorte do Conquistador" está ativo (ms) */
    const [diceLuckUntil, setDiceLuckUntil] = useState<number>(0);
    /** Timestamp até o qual o buff "Vitória Perfeita" nos dados (Vila ouro +25%) está ativo */
    const [dicePerfectWinUntil, setDicePerfectWinUntil] = useState<number>(0);
    /** Flag indicando que o buff de primeiro tick da Dungeon está ativo (Sinergia Industrial 2) */
    const [dungeonFirstTickBuff, setDungeonFirstTickBuff] = useState<boolean>(false);

    // ── Sinergias Globais de Indústria ──
    const [starForgeDailyUses, setStarForgeDailyUses] = useState<number>(0);
    const [lastStarForgeResetDate, setLastStarForgeResetDate] = useState<string>('');
    const [arenaAdrenalineActive, setArenaAdrenalineActive] = useState<boolean>(false);

    // ── Quarta Camada de Sinergias Globais ──
    const [hasDonatedHighTierIndustry, setHasDonatedHighTierIndustry] = useState<boolean>(false);
    const [unpurifiedRelics, setUnpurifiedRelics] = useState<number>(0);
    const [unlockedRiftPerks, setUnlockedRiftPerks] = useState<string[]>([]);

    // ── Quinta Camada de Sinergias Globais ──
    /** Void Overgrowth ativo: Jardim/Pesca produz fragmentos de Runa+minérios, mas dobra tempo de maturação */
    const [voidOvergrowthActive, setVoidOvergrowthActive] = useState<boolean>(false);
    // ── Automação Progressiva por Era (persistente entre Rebirths) ──
    const [unlockedEraAutomations, setUnlockedEraAutomations] = useState<EraAutomationId[]>([]);

    const damageAccumulator = useRef(0);
    /** Dano recente por origem (média móvel) e fatores do último turno, lidos pelo painel de Fontes de Poder */
    const damageSourcesRef = useRef<DamageSources>({ heroes: 0, reactions: 0, pets: 0 });
    const powerFactorsRef = useRef<PowerFactor[]>([]);
    const [powerBreakdown, setPowerBreakdown] = useState<PowerBreakdown>({ shares: [], penalties: [] });
    const fishAccumulator = useRef(0);
    const favorAccumulator = useRef(0);
    const lastDpsUpdate = useRef(Date.now());
    const bondXpAccumulatorRef = useRef<{ [key: string]: number }>({});
    const bondTicksRef = useRef<number>(0);

    const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
        const newLog: LogEntry = { id: (Date.now() + Math.random()).toString(), message, type, timestamp: Date.now() };
        setLogs(prev => [newLog, ...prev].slice(0, 5));
    }, []);

    const resolvedIndustryInventory = useMemo(() => {
        if (industryInventory) return industryInventory;
        try {
            const raw = localStorage.getItem('rpg_eternal_industry');
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && parsed.inventory) {
                    return parsed.inventory;
                }
            }
        } catch (e) {
            console.error(e);
        }
        return {};
    }, [industryInventory]);

    const finalIndustryInventory = industryInventory || resolvedIndustryInventory;

    // SUB-HOOKS
    const backrooms = useBackrooms();
    const isBackroomsUnlocked = backrooms.backroomsUnlockedTechs.includes('meg_outpost') || backrooms.backroomsFloor > 1;
    const guildXpMultiplier = (isBackroomsUnlocked && backrooms.backroomsFloor >= 18) ? 1.10 : 1.0;
    const guildState = useGuild(null, gold, setGold, addLog, guildXpMultiplier);
    const petsState = usePets(INITIAL_PETS, gold, souls, setGold, setSouls, addLog);
    const world = useWorld({ floor: 1, active: false, maxFloor: 1 }, { active: false, floor: 1, blessings: [], tempHeroes: [], maxFloor: 1 }, addLog);
    const galaxyState = useGalaxy(INITIAL_GALAXY, INITIAL_TERRITORIES, INITIAL_SPACESHIP, gold, setGold, addLog);
    const roguelike = useRoguelike();

    const researchTech = useCallback((techId: string) => {
        const tech = BACKROOMS_RESEARCHES.find(t => t.id === techId);
        if (!tech) return;

        const blocked = getResearchBlock(tech, {
            floor: backrooms.backroomsFloor, resources: backrooms.backroomsResources,
            unlockedTechs: backrooms.backroomsUnlockedTechs, contained: backrooms.containedEntities
        });

        backrooms.researchTech(techId);

        if (!blocked) {
            if (techId === 'superconductors_liminal') {
                addLog("⚡ Supercondutores Liminares pesquisados! Petróleo, Painel Solar e máquinas Mk2 liberados na Indústria!", "achievement");
            } else if (techId === 'liminal_beacons') {
                addLog("📡 Balizas de Frequência Liminar pesquisadas! A fábrica inteira ficou 10% mais rápida!", "achievement");
            } else if (techId === 'quantum_automation') {
                addLog("🤖 Automação Quântica pesquisada! A fábrica inteira ficou 10% mais rápida!", "achievement");
            } else if (techId === 'dimensional_science_pack') {
                addLog("🧪 Pacote de Ciência Dimensional pesquisado! A fábrica ficou 10% mais rápida!", "achievement");
            } else if (techId === 'cosmic_radar') {
                addLog("🛰️ Radar Cósmico Transdimensional ativo! Setores cósmicos profundos (Nv. 50-250) revelados na Galáxia!", "achievement");
            } else if (techId === 'antimatter_reactor') {
                addLog("⚛️ Reator de Antimatéria pesquisado! A fábrica inteira ficou 15% mais rápida!", "achievement");
            } else if (techId === 'hyperdense_alloy_hull') {
                addLog("🛸 Casco de Liga Hiper-Densa pesquisado! Couraçado Dreadnought liberado na Nave Espacial!", "achievement");
            } else if (techId === 'space_warp' || techId === 'space_tech') {
                setOuterSpaceUnlocked(true);
                addLog("🚀 Estudos de Dobra Espacial concluídos! Salto de Dobra Instantâneo e Espaço Sideral liberados!", "achievement");
            } else if (techId === 'stellar_void_portal') {
                addLog("🌌 Portal do Vazio Estelar sintonizado! Expedições galácticas coletam poeira cósmica e starlight!", "achievement");
            } else if (techId === 'dimensional_singularity') {
                setVictory(true);
                addLog("🌀 Singularidade Inter-Dimensional ativada! Vitória dimensional suprema alcançada!", "achievement");
            }
        }
    }, [backrooms.backroomsUnlockedTechs, backrooms.backroomsResources, backrooms.backroomsFloor, backrooms.containedEntities, backrooms.researchTech, setOuterSpaceUnlocked, addLog, setVictory]);

    useEffect(() => {
        if (backrooms.backroomsUnlockedTechs.includes('space_tech') || backrooms.backroomsUnlockedTechs.includes('space_warp')) {
            setOuterSpaceUnlocked(true);
        }
        if (backrooms.backroomsUnlockedTechs.includes('dimensional_singularity')) {
            setVictory(true);
        }
    }, [backrooms.backroomsUnlockedTechs]);

    const [glory, setGlory] = useState<number>(0);
    const [partyDps, setPartyDps] = useState(0);
    const [partyPower, setPartyPower] = useState(0);
    const [arenaRank, setArenaRank] = useState<number>(1000);
    const [arenaOpponents, setArenaOpponents] = useState<ArenaOpponent[]>([]);
    const [guildQueue, setGuildQueue] = useState<{ name: string; emoji: string; power: number }[]>([]);
    const [gameStats, setGameStats] = useState<GameStats>(INITIAL_GAME_STATS);
    const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
    const [quests, setQuests] = useState<Quest[]>([]);

    const [combatEvents, setCombatEvents] = useState<CombatEvent[]>([]);

    const handleVoidGuardianFinish = useCallback((dmg: number) => {
        const rewards = calculateVoidGuardianRewards(dmg);
        setGold(g => g + rewards.gold);
        setSouls(s => s + rewards.souls);
        setGameStats(prev => {
            if (dmg > (prev.voidGuardianHighestDamage || 0)) {
                return { ...prev, voidGuardianHighestDamage: dmg };
            }
            return prev;
        });
    }, []);

    const voidGuardian = useVoidGuardian(partyPower, addLog, handleVoidGuardianFinish);

    const handleWorldBossClaimed = useCallback((rewards: WorldBossRewards) => {
        setGold(g => g + rewards.gold);
        setSouls(s => s + rewards.souls);

        if (rewards.guildXp > 0 || rewards.guildMembers > 0) {
            guildState.gainGuildXp(rewards.guildXp, rewards.guildMembers);
        }
        guildState.advanceWeeklyTask('worldBoss');

        if (rewards.petXp > 0) {
            petsState.setPets(prev => prev.map(p => applyPetXp(p, rewards.petXp).pet));
        }

        if (rewards.wonPet) {
            const randomPets = [
                { id: `pet-${Date.now()}`, name: 'Cão Infernal', emoji: '🐕', level: 1, xp: 0, maxXp: 100, bonus: '+10% Dano Crítico' },
                { id: `pet-${Date.now()}`, name: 'Corvo Sombrio', emoji: '🐦‍⬛', level: 1, xp: 0, maxXp: 100, bonus: '+20% Poder Sombrio' },
                { id: `pet-${Date.now()}`, name: 'Espírito Ancestral', emoji: '👻', level: 1, xp: 0, maxXp: 100, bonus: '+5% Defesa Mágica' },
            ] as import('../engine/types').Pet[];
            const petDrop = randomPets[Math.floor(Math.random() * randomPets.length)];
            petsState.setPets(prev => [...prev, petDrop]);
            addLog(`VOCÊ ENCONTROU UM PET LENDÁRIO NA REIDE: ${petDrop.name}!`, 'achievement');
        }

        addLog(`Recompensas da Reide: ${formatNumber(rewards.gold)} Ouro, ${rewards.souls} Almas, ${rewards.guildXp} Guild XP, ${rewards.guildMembers} Novos Membros!`, 'achievement');
    }, [addLog, guildState.gainGuildXp, guildState.advanceWeeklyTask, petsState.setPets]);

    const worldBossState = useWorldBoss(partyPower, gameStats, addLog, handleWorldBossClaimed, backrooms.backroomsFloor, isBackroomsUnlocked);

    // ── Ciclos fechados: Cozinha, Relíquias Amaldiçoadas, Anomalias e Economia ──
    const marketHallLevel = buildings.find(b => b.id === 'market_hall')?.level || 0;
    const fusion = useFusionLoops({
        gold, souls, voidMatter,
        pets: petsState.pets,
        partyPower,
        weather: world.weather,
        townProsperity: town.prosperity,
        marketTrendType: marketTrend.type,
        surplusSellMultiplier: getTrendEconomyEffects(marketTrend.type).surplusSellMult,
        spaceship: galaxyState.spaceship,
        backroomsResources: backrooms.backroomsResources,
        industryInventory: finalIndustryInventory,
        setGold, setSouls, setVoidMatter, setHeroes,
        setSpaceship: galaxyState.setSpaceship,
        setBackroomsResources: backrooms.setBackroomsResources,
        setIndustryState,
        setCosmicDust,
        setStarlight,
        onSoulsEarned: (amount) => setGameStats(prev => ({ ...prev, totalSoulsEarned: (prev.totalSoulsEarned || 0) + amount })),
        marketHallLevel,
        megTechs: backrooms.backroomsUnlockedTechs,
        rocketsLaunched,
        addLog
    });
    const { addFishSpecies, addIndustryItem, chooseDoctrine } = fusion;
    const doctrine = fusion.state.doctrine || null;

    const hybridAvatar = useHybridAvatar({
        heroes, pets: petsState.pets, ownedRelics, equippedRelics, souls, voidMatter,
        setPets: petsState.setPets, setOwnedRelics, setSouls, setVoidMatter, addLog
    });

    const expeditionModes = useExpeditionModes({
        heroes, gold, backroomsResources: backrooms.backroomsResources,
        setHeroes, setGold, setKeys, setRiftFragments,
        setBackroomsResources: backrooms.setBackroomsResources, addLog
    });

    // Mesma conta que o ModalHost passa ao GardenModal
    const gardenSpeedMult = (patronDeity === 'gaya' ? 1.15 + (deityLevel - 1) * 0.05 : 1)
            * (backrooms.backroomsUnlockedTechs.includes('cult_rotation') ? 1.10 : 1)
            * (factoryPerks.includes('garden_irrigation') ? 1.25 : 1)
            * (factoryPerks.includes('garden_condenser') ? 1.20 : 1)
            * (activeEvent?.type === 'festival' ? 1.43 : 1)
            * (voidOvergrowthActive ? 0.5 : 1);

    const logistics = useLogistics({
        gold, resources, gardenPlots, starlightUpgrades,
        industryInventory: finalIndustryInventory,
        powerAvailableMW: industryPowerSurplusMW,
        automationMult: getDoctrineEffects(doctrine).automationMult,
        gardenSpeedMult,
        setGold, setResources, setGardenPlots, setIndustryState,
        addHerbSpecies: fusion.addHerbSpecies, addLog,
        megTechs: backrooms.backroomsUnlockedTechs,
        industryEra
    });

    // Preenchidas mais abaixo, quando as ações existem
    const officeActionsRef = useRef<Pick<GameActions, 'startExpedition' | 'buyMarketItem' | 'offerToDeity' | 'removeCurse'> | null>(null);
    const townEconomyRef = useRef<ReturnType<typeof useTownEconomy> | null>(null);
    const offices = useOffices({
        heroes, gold, gardenPlots, gardenSpeedMult,
        herbSpecies: fusion.state.herbSpecies,
        passiveFishing: isEraAutomationUnlocked(unlockedEraAutomations, 'fishing_passive'),
        passiveForge: isEraAutomationUnlocked(unlockedEraAutomations, 'forge_passive'),
        passiveGarden: isEraAutomationUnlocked(unlockedEraAutomations, 'garden_harvest'),
        resources, activePotions,
        brewPotion: (id) => townEconomyRef.current?.brewPotion(id) ?? false,
        addSedatives: (amount) => setIndustryState?.(prev => ({
            ...prev,
            inventory: { ...prev.inventory, alchemy_sedative: (prev.inventory['alchemy_sedative'] || 0) + amount }
        })),
        divinity, voidMatter, activeExpeditions, marketStock, marketTrendType: marketTrend.type,
        fed: tickCookingBuffs(fusion.state.dishBuffs).length > 0,
        souls, monuments, patronDeity, deityLevel,
        offerToDeity: (type) => officeActionsRef.current?.offerToDeity(type),
        addFavor: (amount) => { favorAccumulator.current += amount; },
        offerMany: (counts) => {
            setSouls(s => s - counts.souls * OFFERING_COST.souls);
            setDivinity(d => d - counts.divinity * OFFERING_COST.divinity);
            favorAccumulator.current += (counts.souls + counts.divinity) * OFFERING_FAVOR * (hasDonatedHighTierIndustry ? 1.25 : 1);
        },
        petTripReduction: getPetTripReduction(petsState.pets),
        setActiveExpeditions,
        addOfflineReport: (lines) => setOfflineGains(prev => [prev, 'Ofícios da Vila', ...lines].filter(Boolean).join('\n')),
        removeCurse: (heroId, curse) => officeActionsRef.current?.removeCurse(heroId, curse),
        startExpedition: (exp, heroIds) => officeActionsRef.current?.startExpedition(exp, heroIds),
        buyMarketItem: (item) => officeActionsRef.current?.buyMarketItem(item),
        sellOre: (ore, amount, bonus) => townEconomyRef.current?.sellOre(ore, amount, bonus, true) ?? 0,
        setHeroes, setGold, setResources, setGameStats, setGardenPlots,
        addFishSpecies: fusion.addFishSpecies, addHerbSpecies: fusion.addHerbSpecies, addLog
    });

    const gainStarlightRef = useRef<(amount: number) => void>(() => undefined);
    const ariaMissions = useAriaMissions({
        bossLevel: boss.level, tower: world.tower, voidAscensions, buildings, outerSpaceUnlocked,
        marketTrendType: marketTrend.type, gold, resources,
        backroomsUnlockedTechs: backrooms.backroomsUnlockedTechs, backroomsFloor: backrooms.backroomsFloor,
        backroomsFloorProgress: backrooms.backroomsFloorProgress, backroomsExplorers: backrooms.backroomsExplorers,
        industryInventory: finalIndustryInventory, setGold, setSouls, setStarlight, gainStarlight: (amount) => gainStarlightRef.current(amount), addLog
    });
    const { trackProgress } = ariaMissions;

    const liminalMarket = useLiminalMarket({
        gold,
        setGold,
        unlockedTechs: backrooms.backroomsUnlockedTechs,
        backroomsResources: backrooms.backroomsResources,
        setBackroomsResources: backrooms.setBackroomsResources,
        onDeliverGuildRewards: ({ defenseBonus, chaosMarks }) => {
            if (chaosMarks > 0) {
                addLog(`🕶️ Contrabando entregue à Guilda: +${chaosMarks} Marcas do Caos (Defesa +${Math.round(defenseBonus * 100)}%).`, 'success');
            }
        },
        addLog
    });

    // Renascer devolve o chefe ao nível 1, mas não fecha o que o recorde já abriu
    const recordBossLevel = Math.max(boss.level || 1, gameStats.highestBossLevel || 0);
    useEffect(() => {
        setGameStats(s => (s.highestBossLevel || 0) >= boss.level ? s : { ...s, highestBossLevel: boss.level });
    }, [boss.level]);
    const accessRef = useRef<AccessRuleState>({});
    accessRef.current = {
        bossLevel: recordBossLevel, highestFloor: world.tower.maxFloor || 1, buildings, outerSpaceUnlocked,
        backroomsUnlockedTechs: backrooms.backroomsUnlockedTechs
    };

    const townUnlocked = useMemo(
        () => buildings.some(b => b.id === 'town_hall' && b.level > 0) || townVisited || (world.tower.maxFloor || 1) >= 10 || recordBossLevel >= 10,
        [buildings, townVisited, world.tower.maxFloor, recordBossLevel]
    );
    const industryUnlocked = useMemo(
        () => buildings.some(b => b.id === 'industry' && b.level > 0),
        [buildings]
    );

    useEffect(() => {
        setUnlockedEraAutomations(prev => {
            const next = evaluateUnlockedEraAutomations({
                townUnlocked,
                industryUnlocked,
                starlight,
                starlightUpgrades,
                voidAscensions,
                outerSpaceUnlocked,
                highestFloor: world.tower.maxFloor || 1,
                bossLevel: recordBossLevel,
            }, prev);
            if (next.length === prev.length && next.every((id, i) => id === prev[i])) return prev;
            return next;
        });
    }, [townUnlocked, industryUnlocked, starlight, starlightUpgrades, voidAscensions, outerSpaceUnlocked, world.tower.maxFloor, recordBossLevel]);

    const progression = useProgression({
        gateState: {
            bossLevel: recordBossLevel,
            highestFloor: world.tower.maxFloor || 1,
            voidAscensions,
            buildings,
            backroomsUnlockedTechs: backrooms.backroomsUnlockedTechs,
            backroomsFloor: backrooms.backroomsFloor,
            industryUnlocked,
            industryInventory: finalIndustryInventory,
            outerSpaceUnlocked,
        },
        currentTutorialIndex,
        gold,
        souls,
        buildings,
        backroomsUnlockedTechs: backrooms.backroomsUnlockedTechs,
        backroomsFloor: backrooms.backroomsFloor,
        setCurrentTutorialIndex,
        setGold,
        setSouls,
        setBuildings,
        setBackroomsResources: backrooms.setBackroomsResources,
        addLog,
    });
    const progressionRef = useRef(progression);
    progressionRef.current = progression;

    const storyTutorial = useStoryTutorial({
        gameState: {
            gold,
            souls,
            heroes,
            boss,
            highestFloor: world.tower.maxFloor || 1,
            tower: world.tower,
            buildings,
            gameStats,
            fusionState: fusion.state,
            backroomsUnlockedTechs: backrooms.backroomsUnlockedTechs,
            backroomsFloor: backrooms.backroomsFloor,
            guild: guildState.guild,
            territories: galaxyState.territories,
            galaxy: galaxyState.galaxy,
            starForgeDailyUses,
            starFragments: resources.starFragments || 0,
            outerSpaceUnlocked,
            voidAscensions,
            industryUnlocked: buildings.some(b => b.id === 'industry' && b.level > 0),
            scpUnlocked: buildings.some(b => b.id === 'industry' && b.level >= 3),
        },
        setGold,
        setSouls,
        setBackroomsResources: backrooms.setBackroomsResources,
        addLog,
    });

    // Defesa geral dos territórios: contrabando, terras dominadas, relíquia Estandarte Destruído e campeões na defesa
    const guildDefense = calculateGuildContrabandDefenseBonus(
        liminalMarket.state.guildDefenseBonus,
        galaxyState.territories.filter(t => t.owner === 'player').length
    ) + (town?.relics?.find(r => r.id === 'relic_banner')?.count || 0) * 0.05 + getRoleBonus(guildState.guild, 'defense') + getOutpostDefense(backrooms.backroomsFloor);
    const { clanAssault, setClanAssault, reinforceTerritory, getDefenseSetup, finishDefense } = useClanAssault({
        isDefending: () => mobaWarRef.current?.battleActive === true && mobaWarRef.current.mode === 'defense',
        territories: galaxyState.territories, setTerritories: galaxyState.setTerritories, guildDefense, gold, setGold,
        gainGuildXp: guildState.gainGuildXp, recordVictory: guildState.recordVictory, addLog
    });

    // Todo território conquistado revela a próxima entrada do Limiar
    const { registerConquests } = backrooms;
    useEffect(() => {
        registerConquests(galaxyState.territories);
    }, [galaxyState.territories, registerConquests]);

    // Vagas da M.E.G. acompanham os heróis recrutados (o Renascimento tranca os demais)
    const { syncMegHeroes } = backrooms;
    const unlockedHeroKey = heroes.filter(h => h.unlocked).map(h => h.id).join(',');
    useEffect(() => {
        syncMegHeroes(unlockedHeroKey.split(','));
    }, [unlockedHeroKey, backrooms.backroomsExplorers, syncMegHeroes]);

    const storyTutorialRef = useRef(storyTutorial);
    storyTutorialRef.current = storyTutorial;

    useEffect(() => {
        storyTutorialRef.current.checkAndAdvanceStory();
    }, [
        gold,
        recordBossLevel,
        heroes,
        buildings,
        world.tower.maxFloor,
        gameStats.itemsForged,
        fusion.state.dishBuffs.length,
        backrooms.backroomsUnlockedTechs,
        backrooms.backroomsFloor,
        guildState.guild,
        galaxyState.territories,
        outerSpaceUnlocked,
        voidAscensions,
    ]);

    const rebirth = useRebirth({
        boss,
        gold,
        souls,
        items,
        heroes,
        buildings,
        prestigeNodes,
        backroomsUnlockedTechs: backrooms.backroomsUnlockedTechs,
        doctrine,
        layerAutomation: logistics.layerAutomation,
        unlockedEraAutomations,
        starlightUpgrades,
        achievements,
        voidAscensions,
        soulMult: resolvePermanentBonuses({ constellations }).souls,
        minHeroLevel: artifacts.some(a => a.id === 'a1' && a.unlocked) ? 5 : 1,
        towerFloor: world.tower.floor,
        resetWorld: (startingFloor) => {
            // O recorde fica: o que ele abriu continua aberto
            world.setTower(t => ({ ...t, floor: startingFloor, maxFloor: Math.max(t.maxFloor, startingFloor), active: false }));
            petsState.setPets(prev => prev.map(resetPetLevel));
        },
        applyAscension: ({ divinity: gained, voidMatter: matter }) => {
            setPrestigeNodes({});
            setTalents(INITIAL_TALENTS);
            // O dano usa as Almas acumuladas, não o saldo: sem zerar isto, a Ascensão não reiniciaria nada
            setGameStats(s => ({ ...s, totalSoulsEarned: 0 }));
            setDivinity(d => d + gained);
            setVoidMatter(v => v + matter);
        },
        onAscended: () => setGameStats(s => ({ ...s, ascensions: (s.ascensions || 0) + 1 })),
        setSouls,
        setGold,
        setBoss,
        setItems,
        setHeroes,
        setBuildings,
        setPortalConfig,
        chooseDoctrine,
        setUnlockedEraAutomations: setUnlockedEraAutomations as React.Dispatch<React.SetStateAction<string[]>>,
        setStarlightUpgrades,
        setAchievements,
        setVoidAscensions,
        addLog,
    }, {
        heroTemplates: INITIAL_HEROES,
        buildingTemplates: INITIAL_BUILDINGS,
        initialBoss: INITIAL_BOSS,
    });
    const rebirthRef = useRef(rebirth);
    rebirthRef.current = rebirth;

    const automationRef = useRef({
        logistics,
        offices,
        fusion,
        gardenPlots,
        gold,
        marketTrend,
        resources,
        liminalMarket,
        setGardenPlots,
        setGold,
        setResources,
        addLog
    });
    automationRef.current = {
        logistics,
        offices,
        fusion,
        gardenPlots,
        gold,
        marketTrend,
        resources,
        liminalMarket,
        setGardenPlots,
        setGold,
        setResources,
        addLog
    };

    /** Entradas dos ciclos fechados para o modifiersManager */
    const fusionInputs = useMemo(() => ({
        dishBuffs: fusion.state.dishBuffs,
        cursedRelics: getEquippedCursedRelics(fusion.state),
        pets: petsState.pets,
        petGenomes: fusion.state.petGenomes,
        marketTrendType: marketTrend.type,
        doctrine,
        activeAvatar: hybridAvatar.activeAvatar
        // eslint-disable-next-line react-hooks/exhaustive-deps -- o relógio muda `state` a cada segundo; só estas fatias importam
    }), [fusion.state.dishBuffs, fusion.state.ownedCursedRelics, fusion.state.equippedCursedRelicIds, fusion.state.petGenomes, petsState.pets, marketTrend.type, doctrine, hybridAvatar.activeAvatar]);

    const activeHeroes = useMemo(() => (heroes || []).filter(h => h.assignment === 'combat' && h.unlocked), [heroes]);

    const itemStats = useMemo(() => {
        const totals = { attack: 0, maxHp: 0, defense: 0, magic: 0, speed: 0 };
        items.forEach(item => {
            if (item.stat && item.value) {
                totals[item.stat as keyof typeof totals] = (totals[item.stat as keyof typeof totals] || 0) + item.value;
            }
            item.runes?.forEach(r => {
                if (r.type && r.value) {
                    totals[r.type as keyof typeof totals] = (totals[r.type as keyof typeof totals] || 0) + r.value;
                }
            });
        });
        return totals;
    }, [items]);

    // Tudo que o jogador comprou ou conquistou: mesma conta para o Poder exibido e para o combate
    const permanentBonuses = useMemo(() => resolvePermanentBonuses({
        buildings, prestigeNodes, talents, constellations, cards, achievements, artifacts,
        territories: galaxyState.territories, guild: guildState.guild, activePotions
    }), [buildings, prestigeNodes, talents, constellations, cards, achievements, artifacts, galaxyState.territories, guildState.guild, activePotions]);
    const permanentRef = useRef(permanentBonuses);
    permanentRef.current = permanentBonuses;

    /** Luz Estelar é rara: a fração do Observatório acumula em vez de sumir no arredondamento. */
    const starlightFraction = useRef(0);
    const gainStarlight = useCallback((amount: number) => {
        const total = amount * permanentRef.current.starlight + starlightFraction.current;
        const whole = Math.floor(total + 1e-9);
        starlightFraction.current = Math.max(0, total - whole);
        if (whole > 0) setStarlight(s => s + whole);
    }, []);

    gainStarlightRef.current = gainStarlight;

    /** Mochila cheia vende o item mais fraco, venha ele do saque ou da forja. */
    const addToInventory = useCallback((item: Item) => {
        setItems(prev => {
            const next = [...prev, item];
            if (next.length <= MAX_INVENTORY_SIZE) return next;
            const sorted = next.sort((a, b) => a.value - b.value);
            const excess = sorted.length - MAX_INVENTORY_SIZE;
            const sold = sorted.slice(0, excess).reduce((sum, i) => sum + getSellValue(i), 0);
            setGold(g => g + sold);
            return sorted.slice(excess);
        });
    }, []);

    // Títulos: a meta cumprida libera o título e o poder acumulado automaticamente
    const enrichedTitleStats = useMemo(() => {
        const invValues = Object.values(finalIndustryInventory || {});
        return {
            ...gameStats,
            highestTowerFloor: world.tower.maxFloor || 1,
            megFloor: backrooms.backroomsFloor,
            megEntities: backrooms.containedEntities.length,
            megTechs: backrooms.backroomsUnlockedTechs.length,
            laplaceHelps: backrooms.laplaceState.helpCount,
            industryMachines: invValues.filter(v => (Number(v) || 0) > 0).length,
            industryItems: Math.floor(invValues.reduce<number>((sum, v) => sum + Math.max(0, Number(v) || 0), 0)),
            galaxySectors: galaxyState.galaxy.filter(s => s.isOwned).length,
            starlightTotal: Math.floor(starlight),
            guildTerritories: galaxyState.territories.filter(t => t.owner === 'player').length
        };
    }, [
        gameStats,
        world.tower.maxFloor,
        backrooms.backroomsFloor,
        backrooms.containedEntities.length,
        backrooms.backroomsUnlockedTechs.length,
        backrooms.laplaceState.helpCount,
        finalIndustryInventory,
        galaxyState.galaxy,
        galaxyState.territories,
        starlight
    ]);

    useEffect(() => {
        const done = findCompletedAchievements(achievements, enrichedTitleStats);
        if (done.length === 0) return;
        const ids = new Set(done.map(a => a.id));
        setAchievements(prev => prev.map(a => ids.has(a.id) ? { ...a, isUnlocked: true } : a));
        done.forEach(a => addLog(`Título Conquistado: ${a.name} (${a.rewardText})`, 'achievement'));
    }, [achievements, enrichedTitleStats, addLog]);

    const festivalMult = (buff: 'damage' | 'gold' | 'xp') =>
        1 + (activeEvent?.type === 'festival' && activeEvent.buffType === buff ? (activeEvent.buffValue || 0) : 0);
    const permanentAttackMult = permanentBonuses.attack * festivalMult('damage');

    const activeHeroesWithBonusStats = useMemo(() => {
        const ascBonuses = getAscensionMilestoneBonuses(voidAscensions);
        const starBonuses = getStarlightSynergyBonuses(starlightUpgrades);
        const drawbackReduction = ascBonuses.doctrineDrawbackReduction + starBonuses.doctrineDrawbackReduction;
        const { heroBaseMult, gearMult } = getDoctrineEffects(doctrine, drawbackReduction);

        const hasChalice = equippedRelics.includes('relic_chalice');
        const voidCritDmgCount = items.filter(item => item.voidAffix?.id === 'void_crit_dmg').length;

        return activeHeroes.map(h => {
            const mastery = getMasteryBonuses(h.class, classMastery);
            const guildMult = getGuildClassMult(guildState.guild, h.class);
            const attack = Math.floor(((h.stats.attack || 0) * heroBaseMult + itemStats.attack * gearMult) * (1 + mastery.attack) * guildMult);
            let maxHp = (h.stats.maxHp || 0) + (itemStats.maxHp || 0);
            let defense = Math.floor(((h.stats.defense || 0) + (itemStats.defense || 0)) * permanentBonuses.defense * (1 + mastery.defense));
            const magic = Math.floor(((h.stats.magic || 0) * heroBaseMult + itemStats.magic * gearMult) * (1 + mastery.magic) * (isMagicClass(h.class) ? guildMult : 1));
            const speed = (h.stats.speed || 0) + (itemStats.speed || 0);

            maxHp = Math.floor(maxHp * permanentBonuses.hp * (1 + mastery.maxHp));
            if (hasChalice) {
                maxHp = Math.floor(maxHp * 1.25);
            }
            if (voidCritDmgCount > 0) {
                defense = Math.floor(defense * (1 - 0.12 * voidCritDmgCount));
            }
            const cardBattleHpBonus = mechanizedCardsFused ? 0.10 : 0.0;
            if (cardBattleHpBonus > 0) {
                maxHp = Math.floor(maxHp * (1 + cardBattleHpBonus));
            }

            return {
                ...h,
                stats: {
                    ...h.stats,
                    attack,
                    maxHp,
                    defense,
                    magic,
                    speed,
                    hp: Math.min(maxHp, h.stats.hp ?? maxHp)
                }
            };
        });
    }, [activeHeroes, items, itemStats, equippedRelics, mechanizedCardsFused, doctrine, classMastery, permanentBonuses.hp, permanentBonuses.defense, guildState.guild]);

    // Heróis em combate entram com o equipamento; os demais, com os atributos próprios
    const equippedHeroes = useMemo(
        () => heroes.map(h => activeHeroesWithBonusStats.find(a => a.id === h.id) ?? h),
        [heroes, activeHeroesWithBonusStats]
    );
    const megFrontier = useMegFrontier({
        heroes: equippedHeroes, gold, floor: backrooms.backroomsFloor, megTechs: backrooms.backroomsUnlockedTechs,
        backroomsResources: backrooms.backroomsResources, industryInventory: finalIndustryInventory,
        setHeroes, setPets: petsState.setPets, setGold, setGlory, setUnpurifiedRelics,
        setBackroomsResources: backrooms.setBackroomsResources, setIndustryState, addLog
    });

    const galaxyBuffs = galaxyState.galaxyBuffs;
    const cosmicCycle = useMemo(() => computeCosmicCycleSummary({
        galaxy: galaxyState.galaxy,
        megTechs: backrooms.backroomsUnlockedTechs,
        ships: fusion.state.ships,
        missions: fusion.state.missions
    }), [galaxyState.galaxy, backrooms.backroomsUnlockedTechs, fusion.state.ships, fusion.state.missions]);

    const refineSpaceOre = useCallback((oreId: string) => {
        const res = refineSpaceOreToStarFragments(oreId, fusion.state.spaceOres);
        if (!res.ok) {
            if (res.reason === 'insufficient_ore') {
                addLog('Minério espacial insuficiente para refinar em Fragmentos Estelares.', 'error');
            }
            return;
        }
        const consumed = fusion.consumeSpaceOre(res.oreId, res.oreSpent);
        if (!consumed) return;
        setResources(r => ({ ...r, starFragments: (r.starFragments || 0) + res.starFragmentsGained }));
        addLog(`Forja Estelar: refinou ${res.oreSpent} ${res.oreId} em +${res.starFragmentsGained} Fragmentos Estelares.`, 'loot');
    }, [fusion, setResources, addLog]);


    const activeSynergies = useMemo(() => checkSynergies(activeHeroesWithBonusStats.map(h => ({
        ...h, stats: { ...h.stats, attack: Math.floor(h.stats.attack * permanentAttackMult * (1 + galaxyBuffs.damageMult)) }
    }))), [activeHeroesWithBonusStats, permanentAttackMult, galaxyBuffs.damageMult]);

    const [equippedProtocolIds, setEquippedProtocolIds] = useState<GlobalSynergyId[]>(() => {
        try {
            const raw = localStorage.getItem('eternal_rpg_synergy_protocols');
            if (!raw) return [];
            return hydrateEquippedProtocols(JSON.parse(raw));
        } catch {
            return [];
        }
    });

    const protocolSlotLimit = useMemo(() => getProtocolSlotLimit({
        highestFloor: world.tower.maxFloor || 1,
        voidAscensions,
        outerSpaceUnlocked: Boolean(outerSpaceUnlocked),
    }), [world.tower.maxFloor, voidAscensions, outerSpaceUnlocked]);

    const availableProtocols = useMemo(() => {
        const unlocks = getUnlocksState({
            bossLevel: recordBossLevel,
            highestFloor: world.tower.maxFloor || 1,
            voidAscensions: voidAscensions,
            buildings: buildings || [],
            outerSpaceUnlocked: !!outerSpaceUnlocked,
            riftsUnlocked: backrooms.backroomsUnlockedTechs.includes('rift_tech')
        });

        return checkGlobalSynergies({
            activeSynergies,
            unlockedFeatures: unlocks,
            heroes,
            backroomsExplorers: backrooms.backroomsExplorers,
            buildings,
            riftsActive: world.riftState.active,
            activeDishCount: fusion?.state?.dishBuffs?.length || 0,
            voidAscensions,
            arenaUnlocked: (world.tower.maxFloor || 1) >= 15 || recordBossLevel >= 15,
            equippedRelicsCount: (equippedRelics?.filter(Boolean).length || 0) + (fusion?.state?.equippedCursedRelicIds?.length || 0),
        });
    }, [
        activeSynergies,
        recordBossLevel,
        world.tower.maxFloor,
        voidAscensions,
        buildings,
        outerSpaceUnlocked,
        backrooms.backroomsUnlockedTechs,
        backrooms.backroomsExplorers,
        world.riftState.active,
        heroes,
        fusion?.state?.dishBuffs?.length,
        fusion?.state?.equippedCursedRelicIds?.length,
        equippedRelics,
    ]);

    const globalSynergies = useMemo(
        () => resolveActiveProtocols(availableProtocols, equippedProtocolIds, protocolSlotLimit),
        [availableProtocols, equippedProtocolIds, protocolSlotLimit]
    );

    const protocolEffects = useMemo(
        () => aggregateProtocolEffects(globalSynergies),
        [globalSynergies]
    );

    const isProtocolSwapLocked = Boolean(world.riftState.active || world.dungeonActive);

    const toggleSynergyProtocol = useCallback((protocolId: GlobalSynergyId) => {
        const eligibleIds = availableProtocols.map(p => p.id);
        const result = toggleSynergyProtocolSlot(
            globalSynergies.map(p => p.id),
            protocolId,
            eligibleIds,
            protocolSlotLimit,
            isProtocolSwapLocked
        );
        if (!result.changed) {
            if (result.error) addLog(result.error, 'warning');
            return result;
        }
        setEquippedProtocolIds(result.nextEquipped);
        try {
            localStorage.setItem('eternal_rpg_synergy_protocols', JSON.stringify(result.nextEquipped));
        } catch {
            // ignore storage quota errors
        }
        return result;
    }, [availableProtocols, globalSynergies, protocolSlotLimit, isProtocolSwapLocked, addLog]);

    const getMonumentMultipliers = useCallback(() => {
        const statues = getPantheonTotals(monuments, heroes);
        let gold = 1 + statues.gold / 100;
        let attack = 1 + statues.attack / 100;
        let defense = 1 + statues.defense / 100;
        let speed = 1 + statues.speed / 100;
        let maxHp = 1 + statues.maxHp / 100;
        let lifesteal = statues.lifesteal / 100;

        // Deity Passives
        if (patronDeity === 'aurelius') {
            attack *= 1.15 + (deityLevel - 1) * 0.05;
        } else if (patronDeity === 'tenebris') {
            lifesteal += 0.15 + (deityLevel - 1) * 0.05;
        } else if (patronDeity === 'gaya') {
            maxHp *= 1.15 + (deityLevel - 1) * 0.05;
            gold *= 1.15 + (deityLevel - 1) * 0.05;
        }

        // Equipment and Runes Passive bonuses
        let totalAttackVal = 0;
        let totalDefenseVal = 0;
        let totalSpeedVal = 0;
        let totalHpVal = 0;
        let totalLifestealVal = 0;

        (items || []).forEach(item => {
            if (item.stat === 'attack') totalAttackVal += item.value;
            else if (item.stat === 'defense') totalDefenseVal += item.value;
            else if (item.stat === 'hp') totalHpVal += item.value;
            else if (item.stat === 'magic') totalAttackVal += item.value;
            else if (item.stat === 'speed') totalSpeedVal += item.value;

            (item.runes || []).forEach(rune => {
                if (rune.stat === 'attack') totalAttackVal += rune.value;
                else if (rune.stat === 'defense') totalDefenseVal += rune.value;
                else if (rune.stat === 'hp' || rune.stat === 'maxHp') totalHpVal += rune.value;
                else if (rune.stat === 'magic') totalAttackVal += rune.value;
                else if (rune.stat === 'speed') totalSpeedVal += rune.value;
                else if (rune.stat === 'lifesteal') totalLifestealVal += rune.value;
            });
        });

        // 1 value in item stats = +0.2% boost
        attack += totalAttackVal * 0.002;
        defense += totalDefenseVal * 0.002;
        speed += totalSpeedVal * 0.001;
        maxHp += totalHpVal * 0.002;
        lifesteal += totalLifestealVal * 0.001;

        // Fission Nuclear Tech (+20% HP and Attack)
        if (backrooms.backroomsUnlockedTechs.includes('fission_nuclear')) {
            attack *= 1.20;
            maxHp *= 1.20;
        }

        return { gold, attack, defense, speed, maxHp, lifesteal };
    }, [monuments, heroes, patronDeity, deityLevel, items, backrooms.backroomsUnlockedTechs]);


    const petStats = useMemo(() => {
        return (petsState.pets || [])
            .filter(p => !p.assignment || p.assignment === 'combat')
            .reduce((acc, p) => {
                acc.attack = (acc.attack || 0) + (p.stats?.attack || 0);
                acc.hp = (acc.hp || 0) + (p.stats?.maxHp || 0);
                acc.defense = (acc.defense || 0) + (p.stats?.defense || 0);
                acc.magic = (acc.magic || 0) + (p.stats?.magic || 0);
                return acc;
            }, { attack: 0, hp: 0, defense: 0, magic: 0 } as Record<string, number>);
    }, [petsState.pets]);

    const totalAtkMult = permanentAttackMult * (1 + galaxyBuffs.damageMult);

    const prevSoulsRef = useRef(souls);
    useEffect(() => {
        const delta = souls - prevSoulsRef.current;
        const previousSouls = prevSoulsRef.current;
        prevSoulsRef.current = souls;
        if (delta > 0) {
            setGameStats(prev => ({
                ...prev,
                totalSoulsEarned: Math.max(prev.totalSoulsEarned || 0, previousSouls) + delta
            }));
        }
    }, [souls]);

    const lifetimeSouls = useMemo(
        () => resolveLifetimeSouls(souls, gameStats.totalSoulsEarned),
        [souls, gameStats.totalSoulsEarned]
    );
    const lifetimeSoulsRef = useRef(lifetimeSouls);
    lifetimeSoulsRef.current = lifetimeSouls;

    const combatPowerReport = useMemo(() => {
        if (!heroes) {
            return calculateCombatPower({ heroes: [] });
        }
        return calculateCombatPower({
            heroes: activeHeroesWithBonusStats,
            pets: petsState.pets,
            equippedRelics,
            souls: lifetimeSouls,
            permanentAttackMult,
            galaxyDamageMult: galaxyBuffs.damageMult,
            monumentMultipliers: getMonumentMultipliers()
        });
    }, [heroes, activeHeroesWithBonusStats, petsState.pets, equippedRelics, lifetimeSouls, permanentAttackMult, galaxyBuffs.damageMult, getMonumentMultipliers]);

    const calculatedPartyPower = combatPowerReport.totalPower;
    const worldLeagueBuffs = useMemo(
        () => getLeaguePassiveMultipliers(calculatedPartyPower),
        [calculatedPartyPower]
    );
    const worldLeagueBuffsRef = useRef(worldLeagueBuffs);
    worldLeagueBuffsRef.current = worldLeagueBuffs;


    const artifactMultipliers = useMemo(() => {
        const mults = { gold: 1, xp: 1, damage: 1, defense: 1, speed: 1 };
        artifacts.forEach(a => {
            if (a.unlocked && a.bonusType) {
                mults[a.bonusType] *= (1 + a.bonusValue);
            }
        });
        return mults;
    }, [artifacts]);

    // Sync calculated power to state for UI and other hooks
    useEffect(() => {
        setPartyPower(calculatedPartyPower);
    }, [calculatedPartyPower]);

    // REFS FOR LOOP STABILITY
    const backroomsResourcesRef = useRef(backrooms.backroomsResources);
    useEffect(() => { backroomsResourcesRef.current = backrooms.backroomsResources; }, [backrooms.backroomsResources]);

    /** Aplica o resultado de um comando na batalha. Devolve se ele aconteceu, para só então cobrar o custo. */
    const applyMobaAction = useCallback((result: { updatedState: GuildWarMobaState; success: boolean; message?: string }): boolean => {
        if (!result.success) {
            if (result.message) addLog(`[MOBA] ${result.message}`, 'info');
            return false;
        }
        commitMobaWar(result.updatedState);
        const latest = result.updatedState.warLogs[0];
        if (latest) addLog(`[MOBA] ${latest.message}`, latest.type as any);
        return true;
    }, [addLog, commitMobaWar]);

    const stateRef = useRef({
        heroes, souls, talents, constellations, artifacts, cards, achievements,
        pets: petsState.pets, activeSynergies: activeSynergies as any[],
        boss, ultimateCharge, gold, gameSpeed,
        galaxyDamageMult: galaxyBuffs.damageMult,
        classMastery,
        artifactMultipliers,
        globalSynergies: [] as any[],
        galaxy: galaxyState.galaxy,
        spaceship: galaxyState.spaceship,
        patronDeity, deityLevel, deityFavor, deityEnergy,
        divinity,
        resources, items, runes, elementalEssences, elementalResonance,
        tower: world.tower,
        towerBoss: world.towerBoss,
        fakePlayers,
        mobaWarState: null as GuildWarMobaState | null,
        activeHeroes: [] as Hero[],
        currentTutorialIndex,
        backroomsUnlockedTechs: backrooms.backroomsUnlockedTechs,
        backroomsFloor: backrooms.backroomsFloor,
        teamMorale,
        prestigeNodes,
        activeEvent,
        town,
        marketTrend,
        arenaRank,
        glory,
        guildQueue,
        arenaOpponents,
        marketStock,
        quests,
        dailyQuests,
        activePotions,
        activeExpeditions,
        theme,
        autoSellRarity,
        autoFeedPets,
        offlineGains,
        voidActive,
        voidTimer,
        voidAscensions,
        raidActive,
        raidTimer,
        dailyLoginClaimed,
        townVisited,
        partyPower,
        monuments,
        buildings,
        voidMatter,
        lastDailyReset,
        starlightUpgrades,
        starlight,
        guild: guildState.guild,
        territories: galaxyState.territories,
        weather: world.weather,
        gameStats,
        dungeonMastery,
        ownedRelics,
        equippedRelics,
        // Sinergias Transversais
        cosmicDust,
        riftFragments,
        diceLuckUntil,
        dicePerfectWinUntil,
        dungeonFirstTickBuff,
        industryInventory: finalIndustryInventory,
        starForgeDailyUses,
        lastStarForgeResetDate,
        arenaAdrenalineActive,
        hasDonatedHighTierIndustry,
        unpurifiedRelics,
        unlockedRiftPerks,
        // Quinta Camada
        voidOvergrowthActive,
        monsterKills
    });

    useEffect(() => {
        stateRef.current = {
            heroes, souls, talents, constellations, artifacts, cards, achievements,
            pets: petsState.pets, activeSynergies: activeSynergies as any[],
            boss, ultimateCharge, gold, gameSpeed,
            galaxyDamageMult: galaxyBuffs.damageMult,
            classMastery,
            artifactMultipliers,
            patronDeity, deityLevel, deityFavor, deityEnergy,
            divinity,
            resources, items, runes, elementalEssences, elementalResonance,
            tower: world.tower,
            towerBoss: world.towerBoss,
            fakePlayers,
            mobaWarState,
            activeHeroes,
            currentTutorialIndex,
            backroomsUnlockedTechs: backrooms.backroomsUnlockedTechs,
            backroomsFloor: backrooms.backroomsFloor,
            teamMorale,
            prestigeNodes,
            activeEvent,
            town,
            marketTrend,
            arenaRank,
            glory,
            guildQueue,
            arenaOpponents,
            marketStock,
            quests,
            dailyQuests,
            activePotions,
            activeExpeditions,
            theme,
            autoSellRarity,
            autoFeedPets,
            offlineGains,
            voidActive,
            voidTimer,
            voidAscensions,
            raidActive,
            raidTimer,
            dailyLoginClaimed,
            townVisited,
            partyPower,
            monuments,
            buildings,
            voidMatter,
            lastDailyReset,
            starlightUpgrades,
            starlight,
            guild: guildState.guild,
            territories: galaxyState.territories,
            weather: world.weather,
            gameStats,
            dungeonMastery,
            ownedRelics,
            equippedRelics,
            globalSynergies,
            galaxy: galaxyState.galaxy,
            spaceship: galaxyState.spaceship,
            // Sinergias Transversais
            cosmicDust,
            riftFragments,
            diceLuckUntil,
            dicePerfectWinUntil,
            dungeonFirstTickBuff,
            industryInventory: finalIndustryInventory,
            starForgeDailyUses,
            lastStarForgeResetDate,
            arenaAdrenalineActive,
            hasDonatedHighTierIndustry,
            unpurifiedRelics,
            unlockedRiftPerks,
            // Quinta Camada
            voidOvergrowthActive,
            monsterKills
        };
    }, [heroes, souls, talents, constellations, artifacts, cards, achievements, petsState.pets, activeSynergies, boss, ultimateCharge, gold, gameSpeed, galaxyBuffs.damageMult, classMastery, artifactMultipliers, patronDeity, deityLevel, deityFavor, deityEnergy, divinity, resources, items, runes, world.tower, world.towerBoss, fakePlayers, mobaWarState, currentTutorialIndex, backrooms.backroomsUnlockedTechs, backrooms.backroomsFloor, teamMorale, prestigeNodes, activeEvent, town, marketTrend, arenaRank, glory, guildQueue, arenaOpponents, marketStock, quests, dailyQuests, activePotions, activeExpeditions, theme, autoSellRarity, autoFeedPets, offlineGains, voidActive, voidTimer, voidAscensions, raidActive, raidTimer, dailyLoginClaimed, townVisited, partyPower, monuments, buildings, voidMatter, lastDailyReset, starlightUpgrades, starlight, guildState.guild, galaxyState.territories, world.weather, gameStats, dungeonMastery, ownedRelics, equippedRelics, globalSynergies, galaxyState.galaxy, galaxyState.spaceship, cosmicDust, riftFragments, diceLuckUntil, dicePerfectWinUntil, dungeonFirstTickBuff, finalIndustryInventory, starForgeDailyUses, lastStarForgeResetDate, arenaAdrenalineActive, hasDonatedHighTierIndustry, unpurifiedRelics, unlockedRiftPerks, voidOvergrowthActive, monsterKills]);

    // O loop de combate vive em uma closure antiga: tudo que muda durante a luta é lido daqui
    const combatRef = useRef({ heroes: activeHeroesWithBonusStats, itemStats, fusionInputs });
    useEffect(() => {
        combatRef.current = { heroes: activeHeroesWithBonusStats, itemStats, fusionInputs };
    }, [activeHeroesWithBonusStats, itemStats, fusionInputs]);

    // ── Domínio de Profissões & Economia da Vila (upgrades, pesca, alquimia, venda de minérios) ──
    const townEconomy = useTownEconomy({
        gold,
        buildings,
        resources,
        marketTrend,
        equippedRelics,
        achievements,
        activeEventType: activeEvent?.type ?? null,
        autoSellSurplusEnabled: Boolean(logistics.layerAutomation?.autoSellSurplus),
        getOreMarketModifiers: () => {
            const globalMods = calculateGlobalModifiers({
                heroes: stateRef.current.heroes,
                activeSynergies: stateRef.current.activeSynergies as any,
                buildings: stateRef.current.buildings,
                items: stateRef.current.items,
                highestRiftFloor: stateRef.current.gameStats.highestRiftFloor || 0,
                diceLuckUntil: stateRef.current.diceLuckUntil,
                cosmicDust: stateRef.current.cosmicDust,
                industryInventory: finalIndustryInventory,
                factoryPerks,
                starlightUpgrades: stateRef.current.starlightUpgrades,
                dungeonFirstTickBuff: stateRef.current.dungeonFirstTickBuff,
                backroomsFloor: stateRef.current.backroomsFloor,
                isBackroomsUnlocked: stateRef.current.backroomsFloor > 1 || stateRef.current.backroomsUnlockedTechs.includes('meg_outpost'),
                patronDeity: stateRef.current.patronDeity,
                starForgeDailyUses: stateRef.current.starForgeDailyUses,
                // ── 5ª Camada ────────────────────────────────────────
                voidMatter,
                voidOvergrowthActive: stateRef.current.voidOvergrowthActive,
                runes: stateRef.current.runes,
                deityFavor: stateRef.current.deityFavor,
                isWorldBossAlive: !!(worldBossState.worldBoss && !worldBossState.worldBoss.isDead),
                // ── 6ª Camada ────────────────────────────────────────
                mechanizedCardsFused,
                isWorldBossModalActive,
                ...combatRef.current.fusionInputs
            });
            return {
                metalOrePriceBonus: globalMods.market?.metalOrePriceBonus ?? 1.0,
                warEconomyPriceMultiplier: globalMods.market?.warEconomyPriceMultiplier ?? 1.0,
                surplusSellMultiplier: globalMods.market.surplusSellMultiplier
            };
        },
        addFishSpecies,
        addIndustryItem,
        trackProgress: (objectiveId, amount) => trackProgress(objectiveId as Parameters<typeof trackProgress>[0], amount),
        setGold,
        setBuildings,
        setResources,
        setActivePotions,
        setGameStats,
        setItems,
        healHeroes: (amount) => setHeroes(prev => prev.map(h => h.assignment === 'combat'
            ? { ...h, stats: { ...h.stats, hp: (h.stats.hp ?? 0) + amount } } // o tick seguinte limita ao teto
            : h)),
        addLog
    });
    townEconomyRef.current = townEconomy;

    // Side Effects
    useEffect(() => {
        const timer = setInterval(() => {
            const rewards = boostGalaxyIncome(galaxyState.galaxyRewards, backrooms.backroomsUnlockedTechs);
            if (rewards) {
                if (rewards.gold > 0) setGold(g => g + rewards.gold);
                if (rewards.mithril > 0) setResources(r => ({ ...r, mithril: r.mithril + (rewards.mithril || 0) }));
                if (rewards.souls > 0) setSouls(s => s + rewards.souls);
                if (rewards.starlight > 0) gainStarlight(rewards.starlight);
            }
        }, 10000);
        return () => clearInterval(timer);
    }, [galaxyState.galaxyRewards, backrooms.backroomsUnlockedTechs]);

    useEffect(() => {
        if (arenaOpponents.length === 0 && fakePlayers.length > 0) {
            setArenaOpponents(selectArenaOpponents(fakePlayers, arenaRank));
        }
    }, [arenaOpponents.length, arenaRank, fakePlayers]);

    useEffect(() => {
        const dpsTimer = setInterval(() => {
            const now = Date.now();
            const timeDiff = (now - lastDpsUpdate.current) / 1000;
            if (timeDiff >= 1) {
                const currentDps = Math.round(damageAccumulator.current / timeDiff);
                setPartyDps(prev => Math.round(prev * 0.7 + currentDps * 0.3));
                damageAccumulator.current = 0;
                lastDpsUpdate.current = now;
                setPowerBreakdown(calculatePowerBreakdown(damageSourcesRef.current, powerFactorsRef.current));
            }
        }, 1000);
        return () => clearInterval(dpsTimer);
    }, []);

    useEffect(() => {
        setPartyDps(0);
        damageAccumulator.current = 0;
    }, [boss.id, world.towerBoss.id, world.tower.active]);

    useEffect(() => {
        const timer = setInterval(() => {
            world.setWeatherTimer((prev: number) => prev <= 1 ? 300 : prev - 1);
            setActiveEvent(prev => {
                if (!prev) {
                    if (Math.random() < 0.002) {
                        const event = generateTownEvent(boss.level, []);
                        if (event) {
                            addLog(`📣 Novo evento na cidade: ${event.name}!`, 'achievement');
                            return event;
                        }
                    }
                    return null;
                }
                const remaining = prev.duration - 1;
                return remaining <= 0 ? null : { ...prev, duration: remaining };
            });

            if (raidActive) {
                setRaidTimer(prev => {
                    if (prev <= 1) {
                        setRaidActive(false);
                        // Raid rewards: scale with party power and boss level
                        const raidPower = calculatedPartyPower || 1;
                        const raidBossLevel = stateRef.current.boss.level || 1;
                        const goldReward = Math.floor(raidPower * 2.5 + raidBossLevel * 50);
                        const soulReward = Math.floor(raidBossLevel / 5) + 1;
                        const starReward = Math.floor(Math.random() * 3) + 1;
                        const deityMult = stateRef.current.patronDeity === 'aurelius' ? 1.15 + (stateRef.current.deityLevel - 1) * 0.05 : 1.0;
                        const finalStar = Math.floor(starReward * deityMult);
                        const dropItem = Math.random() < 0.4;
                        setGold(g => g + goldReward);
                        setSouls(s => s + soulReward);
                        gainStarlight(finalStar);
                        if (dropItem) {
                            const item = generateLoot(raidBossLevel);
                            setItems(inv => [...inv.slice(-199), item]);
                            addLog(`🏆 Reide Concluída! +${goldReward} Ouro, +${soulReward} Almas, +${finalStar} ⭐ Luz Estelar, item encontrado: ${item.name}!`, 'achievement');
                        } else {
                            addLog(`🏆 Reide Concluída! +${goldReward} Ouro, +${soulReward} Almas, +${finalStar} ⭐ Luz Estelar!`, 'achievement');
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }

            if (voidActive) {
                setVoidTimer(prev => {
                    if (prev <= 1) {
                        setVoidActive(false);
                        setVoidMatter(m => m + 1);
                        addLog("Distorção do Vazio dissipada! +1 Matéria do Vazio obtida.", "achievement");
                        return 0;
                    }
                    return prev - 1;
                });
            }

            if (world.dungeonActive) {
                world.setDungeonTimer(prev => {
                    if (prev <= 1) {
                        world.exitDungeon();
                        return 0;
                    }
                    return prev - 1;
                });
            }

            if (world.riftState.active) {
                world.setRiftTimer(prev => {
                    if (prev <= 1) {
                        world.exitRift(false);
                        return 0;
                    }
                    return prev - 1;
                });
            }

            // Market updates: estoque novo só quando o relógio acaba; esvaziar a loja não a repõe
            setMarketTimer(prev => {
                if (prev <= 1) {
                    setMarketStock(generateMarketStock(stateRef.current.backroomsUnlockedTechs));
                    return 3600; // 1 hour
                }
                return prev - 1;
            });

            if (worldBossState.worldBoss && !worldBossState.worldBoss.isDead) {
                const passiveDmg = Math.floor(calculatedPartyPower * 0.05);
                if (passiveDmg > 0) { /* Handled in sub-hook */ }
            }

            // Update play time
            setGameStats(prev => ({
                ...prev,
                playTime: (prev.playTime || 0) + 1
            }));

            // Poção vencida sai da lista, senão o bônus ficaria para sempre
            setActivePotions(prev => prev.some(p => p.endTime <= Date.now()) ? prev.filter(p => p.endTime > Date.now()) : prev);

            // Tick Mercado Negro & Contrabando (Liminal Innovations)
            automationRef.current.liminalMarket.tick(1);

            // Executa Automação de Camadas quando os toggles estão ativos
            const autoCtx = automationRef.current;
            const autoCfg = autoCtx.logistics.layerAutomation;
            const plots = autoCtx.offices.tick(1);
            if (autoCfg) {
                const now = Date.now();
                // Com jardineiro no posto, é ele quem colhe e planta
                if (autoCfg.autoGarden && !autoCtx.offices.views.garden.worker && plots.length > 0) {
                    const gardenRes = runAutoGarden(plots, autoCtx.gold, autoCfg.defaultSeed, now);
                    if (gardenRes.harvestedCount > 0 || gardenRes.replantedCount > 0) {
                        autoCtx.setGardenPlots(gardenRes.plots);
                        if (gardenRes.goldSpent > 0) {
                            autoCtx.setGold(g => Math.max(0, g - gardenRes.goldSpent));
                        }
                        if (gardenRes.herbsGained > 0) {
                            autoCtx.setResources(r => ({ ...r, herbs: (r.herbs || 0) + gardenRes.herbsGained }));
                        }
                        Object.entries(gardenRes.herbSpeciesGained).forEach(([herbId, count]) => {
                            if (count > 0) autoCtx.fusion.addHerbSpecies(herbId, count);
                        });
                    }
                }
                if (autoCfg.autoCook) {
                    const nextRecipe = selectNextAutoDish(
                        autoCtx.fusion.state.dishBuffs,
                        autoCtx.fusion.state.fishSpecies,
                        autoCtx.fusion.state.herbSpecies,
                        autoCtx.gold,
                        now
                    );
                    if (nextRecipe) {
                        autoCtx.fusion.cook(nextRecipe.id);
                    }
                }
                // O mercador vende melhor que a venda automática da era
                if (!autoCtx.offices.views.market.worker) townEconomyRef.current?.autoSellSurplusOres();
            }

            // ── Sinergia 4 (Monopólio Industrial) ──
            const coilsCount = stateRef.current.industryInventory?.['magnetic_coil'] || 0;
            setMarketTrend(prev => {
                if (coilsCount >= 1000) {
                    if (prev.type !== 'monopoly') {
                        addLog("🧲 Monopólio Industrial ativado! O estoque de Bobinas Magnéticas elevou o preço dos minérios em +50%!", 'success');
                        setMarketStock(generateMarketStock(stateRef.current.backroomsUnlockedTechs));
                        setMarketTimer(3600);
                        return {
                            type: 'monopoly',
                            multiplier: 1.5,
                            name: 'Monopólio Industrial',
                            description: 'Bobinas Magnéticas em massa! Preço de minérios brutos +50%.',
                            endTime: Date.now() + 3600000
                        };
                    }
                    return prev;
                } else {
                    if (prev.type === 'monopoly') {
                        const nextTrend = generateRandomTrend(30);
                        addLog(`Economia da Cidade normalizada para: ${nextTrend.name}!`, 'action');
                        setMarketStock(generateMarketStock(stateRef.current.backroomsUnlockedTechs));
                        setMarketTimer(3600);
                        return nextTrend;
                    }
                    if (Date.now() >= prev.endTime) {
                        const nextTrend = generateRandomTrend(30);
                        addLog(`Economia da Cidade mudou para: ${nextTrend.name}!`, 'action');
                        // Refresh market stock on trend change
                        setMarketStock(generateMarketStock(stateRef.current.backroomsUnlockedTechs));
                        setMarketTimer(3600);
                        return nextTrend;
                    }
                    return prev;
                }
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [raidActive, voidActive, calculatedPartyPower]);

    // Spaceship fuel & hull passive regeneration (every 5 seconds)
    useEffect(() => {
        const fuelTimer = setInterval(() => {
            galaxyState.refuelShip();
        }, 5000);
        return () => clearInterval(fuelTimer);
    }, []);


    const consumeIndustryItem = useCallback((itemId: string, amount: number = 1) => {
        if (setIndustryState) {
            setIndustryState((prev: IndustryState) => {
                if (!prev) return prev;
                const current = prev.inventory?.[itemId] || 0;
                if (current < amount) return prev;
                return {
                    ...prev,
                    inventory: {
                        ...prev.inventory,
                        [itemId]: current - amount
                    }
                };
            });
        } else {
            try {
                const raw = localStorage.getItem('rpg_eternal_industry');
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && parsed.inventory) {
                        const current = parsed.inventory[itemId] || 0;
                        if (current >= amount) {
                            parsed.inventory[itemId] = current - amount;
                            localStorage.setItem('rpg_eternal_industry', JSON.stringify(parsed));
                        }
                    }
                }
            } catch (e) {
                console.error(e);
            }
        }
    }, [setIndustryState]);

    const ACTIONS: GameActions = useMemo(() => {
        const baseActions = {
            toggleSound: () => setIsSoundOn(p => !p),
            setGameSpeed: (s: number) => setGameSpeed(s),
            spendStatPoint: (id: string, s: keyof Stats) => setHeroes(p => p.map(h => h.id === id && h.statPoints > 0 ? { ...h, statPoints: h.statPoints - 1, stats: { ...h.stats, [s]: (h.stats[s] || 0) + 1 } } : h)),
            recruitHero: (id: string) => setHeroes(p => p.map(h => h.id === id ? { ...h, unlocked: true } : h)),
            buyHero: (id: string) => {
                const h = stateRef.current.heroes.find(x => x.id === id);
                const cost = 5000; // Fixed cost for direct recruitment
                if (h && !h.unlocked && stateRef.current.gold >= cost) {
                    setGold(g => g - cost);
                    setHeroes(p => p.map(curr => curr.id === id ? { ...curr, unlocked: true } : curr));
                    addLog(`Recrutou ${h.name} diretamente!`, 'success');
                } else if (stateRef.current.gold < cost) {
                    addLog(`Ouro insuficiente para recrutar ${h?.name || 'herói'}. Precisa de ${cost}.`, 'error');
                }
            },
            evolveHero: (id: string) => {
                const h = stateRef.current.heroes.find(x => x.id === id);
                if (h && h.level >= 50) setHeroes(p => p.map(curr => curr.id === id ? initOrUpdateHeroPassiveTree({ ...curr, class: (PRESTIGE_CLASSES as any)[h.class] || h.class, level: 1 }) : curr));
            },
            awakenHero: (id: string) => {
                const h = stateRef.current.heroes.find(x => x.id === id);
                const goldCost = AWAKENING_GOLD_COST;
                const soulsCost = AWAKENING_SOULS_COST;
                if (h && h.level >= AWAKENING_MIN_LEVEL && !h.isAwakened && stateRef.current.gold >= goldCost && stateRef.current.souls >= soulsCost) {
                    setGold(g => g - goldCost);
                    setSouls(s => s - soulsCost);
                    setHeroes(p => p.map(curr => curr.id === id ? initOrUpdateHeroPassiveTree({
                        ...curr,
                        isAwakened: true,
                        awakeningTitle: 'Desperto',
                        awakenedAt: Date.now(), // ⏰ Timestamp para o Hall of Fame
                        level: Math.max(AWAKENING_MIN_LEVEL, curr.level),
                        stats: {
                            ...curr.stats,
                            maxHp: Math.floor(curr.stats.maxHp * 1.5),
                            hp: Math.floor(curr.stats.maxHp * 1.5),
                            attack: Math.floor(curr.stats.attack * 1.5),
                            defense: Math.floor(curr.stats.defense * 1.5),
                            magic: Math.floor(curr.stats.magic * 1.5)
                        }
                    }) : curr));
                    addLog(`☄️ LIMIT BREAK! ${h.name} alcançou o Despertar! Seus atributos explodiram de poder!`, 'achievement');
                    soundManager.playLevelUp();

                } else if (h && (stateRef.current.gold < goldCost || stateRef.current.souls < soulsCost)) {
                    addLog(`Recursos insuficientes. O Despertar exige ${goldCost.toLocaleString()} Ouro e ${soulsCost.toLocaleString()} Almas.`, 'error');
                } else if (h && h.level < AWAKENING_MIN_LEVEL) {
                    addLog(`Herói não está pronto. O Despertar exige Nível ${AWAKENING_MIN_LEVEL}.`, 'info');
                }
            },
            toggleAssignment: (id: string) => {
                const h = stateRef.current.heroes.find(x => x.id === id);
                if (h && h.curses?.includes('abyss') && h.assignment === 'combat') {
                    addLog(`${h.name} está preso pelas Correntes do Abismo e não pode deixar o combate!`, 'error');
                    return;
                }
                setHeroes(p => p.map(h => h.id === id ? { ...h, assignment: h.assignment === 'combat' ? 'none' : 'combat' } : h));
            },
            purifyHero: (id: string) => {
                if (stateRef.current.gold >= 1000) {
                    setGold(g => g - 1000);
                    setHeroes(p => p.map(h => h.id === id ? { ...h, insanity: 0, isMutated: false, mutationType: undefined } : h));
                    addLog("Herói purificado! Insanidade e Corrupção removidas.", "success");
                }
            },
            // Purifica a mutação sem resetar insanidade (custo maior)
            purifyMutation: (id: string) => {
                const h = stateRef.current.heroes.find(x => x.id === id);
                const cost = 25000;
                if (h && h.isMutated && stateRef.current.gold >= cost) {
                    setGold(g => g - cost);
                    setHeroes(p => p.map(curr => curr.id === id ? { ...curr, isMutated: false, mutationType: undefined, insanity: Math.max(0, (curr.insanity || 0) - 40) } : curr));
                    addLog(`✨ ${h.name} foi purificado da Corrupção por ${cost} Ouro!`, 'success');
                } else if (h && !h.isMutated) {
                    addLog(`${h?.name} não está corrompido.`, 'info');
                } else {
                    addLog(`Precisa de ${cost} Ouro para purificar a Mutação.`, 'error');
                }
            },
            reviveHero: (id: string) => { setHeroes(p => p.map(h => h.id === id ? { ...h, isDead: false, stats: { ...h.stats, hp: h.stats.maxHp } } : h)); addLog("Hero revived!", "success"); },
            renameHero: (id: string, name: string) => setHeroes(p => p.map(h => h.id === id ? { ...h, name } : h)),
            changeHeroEmoji: (id: string, e: string) => setHeroes(p => p.map(h => h.id === id ? { ...h, emoji: e } : h)),
            buyTalent: (id: string, amount = 1) => {
                const talent = stateRef.current.talents.find(t => t.id === id);
                if (!talent) return;
                const { levels, total, nextCost } = planTalentPurchase(talent, amount, stateRef.current.souls);
                if (levels === 0) return;
                setSouls(s => Math.max(0, s - total));
                setTalents(p => p.map(t => t.id === id ? { ...t, level: talent.level + levels, cost: nextCost } : t));
            },
            buyConstellation: (id: string) => {
                const node = stateRef.current.constellations.find(c => c.id === id);
                if (node && stateRef.current.divinity >= node.cost && node.level < node.maxLevel) {
                    setDivinity(d => d - node.cost);
                    setConstellations(p => p.map(c => c.id === id ? { ...c, level: c.level + 1 } : c));
                    addLog(`Benção Celestial: ${node.name} Nvl ${node.level + 1}!`, 'success');
                }
            },
            unlockArtifact: (id: string) => {
                setArtifacts(prev => prev.map(a => a.id === id ? { ...a, unlocked: true } : a));
                const art = RARE_ARTIFACTS.find(a => a.id === id);
                if (art) addLog(`Relíquia Descoberta: ${art.name}!`, 'achievement');
            },
            buyClassTalent: (className: HeroClass, talentId: string) => {
                const mastery = stateRef.current.classMastery[className];
                const talents = CLASS_TALENTS[className] || [];
                const talent = talents.find(t => t.id === talentId);

                if (mastery && talent && mastery.points >= talent.pointsCost && !mastery.unlockedTalents.includes(talentId)) {
                    setClassMastery(prev => ({
                        ...prev,
                        [className]: {
                            ...mastery,
                            points: mastery.points - talent.pointsCost,
                            unlockedTalents: [...mastery.unlockedTalents, talentId]
                        }
                    }));
                    addLog(`Talento Desbloqueado: ${talent.name}!`, 'success');
                }
            },
            buyStarlightUpgrade: (id: string) => {
                const u = STARLIGHT_UPGRADES.find(x => x.id === id); if (!u) return;
                const level = stateRef.current.starlightUpgrades[id] || 0;
                if (level >= u.maxLevel) return;
                const cost = getStarlightUpgradeCost(u, level);
                if (stateRef.current.starlight >= cost) {
                    if (id === 'auto_sell' && stateRef.current.autoSellRarity === 'none') setAutoSellRarity('common'); setStarlight(s => Math.max(0, s - cost)); setStarlightUpgrades(p => ({ ...p, [id]: (p[id] || 0) + 1 })); }
            },
            enterTower: () => {
                const wasActive = stateRef.current.tower.active;
                const currentFloor = stateRef.current.tower.floor || 1;

                // Persistence FIX: Don't reset floor to 1 if we're entering.
                // If exiting, keep the floor. If entering, keep the floor.
                world.setTower(p => ({ ...p, active: !p.active, floor: currentFloor }));

                if (!wasActive) {
                    addLog(`Entrou na Torre da Eternidade! (Andar ${currentFloor})`, "danger");
                    soundManager.playHit();
                    // Ensure the tower boss is ready for this floor
                    const tBoss = getNextBoss(currentFloor, 'tower');
                    world.setTowerBoss({ ...tBoss, id: `tower-${currentFloor}` });
                } else {
                    addLog("Recuou da Torre.", "info");
                }
            },
            triggerRebirth: () => {
                const cfg = rebirthRef.current.triggerRebirth();
                if (!cfg.offerDoctrine) {
                    const { offerDoctrine: _omit, ...rest } = cfg;
                    setPortalConfig(rest);
                }
            },
            confirmRebirth: (preservedBuildingIds?: string[], preservedHeroId?: string, doctrineId?: DoctrineId) => {
                rebirthRef.current.confirmRebirth(preservedBuildingIds, preservedHeroId, doctrineId);
            },
            buyPrestigeNode: (nodeId: string) => {
                const node = PRESTIGE_NODES.find((n: import('../data/prestige.constants').PrestigeNode) => n.id === nodeId);
                const currentLevel = stateRef.current.prestigeNodes[nodeId] || 0;
                if (node?.requires && !stateRef.current.prestigeNodes[node.requires]) return;
                if (node && currentLevel < node.maxLevel) {
                    const cost = getPrestigeNodeCost(node, currentLevel);
                    if (stateRef.current.souls >= cost) {
                        setSouls(s => Math.max(0, s - cost));
                        setPrestigeNodes(p => ({ ...p, [nodeId]: currentLevel + 1 }));
                        addLog(`Poder Desbloqueado: ${node.name} Lv${currentLevel + 1}!`, 'success');
                    }
                }
            },
            refundIndustry: (refund: number) => {
                setGold(g => g + refund);
                addLog(`A Indústria agora usa níveis Mk1 a Mk3: ${refund.toLocaleString('pt-BR')} de ouro devolvidos pelas máquinas que saíram.`, 'success');
            },
            payIndustryOrder: ({ gold: paid = 0, guildXp = 0, scrap = 0, almondWater = 0, anomalyParts = 0 }) => {
                if (paid > 0) setGold(g => g + paid);
                if (guildXp > 0) guildState.gainGuildXp(guildXp);
                if (scrap + almondWater + anomalyParts > 0) {
                    backrooms.setBackroomsResources(r => ({
                        ...r,
                        scrap: (r.scrap || 0) + scrap,
                        almondWater: (r.almondWater || 0) + almondWater,
                        anomalyParts: (r.anomalyParts || 0) + anomalyParts
                    }));
                }
                addLog('Encomenda da Indústria entregue e paga.', 'success');
            },
            claimRocketLaunch: (previousLaunches: number) => {
                galaxyState.setSpaceship(refuelFromRocket);
                gainStarlight(getRocketStarlight(previousLaunches));
                addLog(`Foguete em órbita! Tanque da nave cheio e +${ROCKET_REWARDS.fuelCapacity} de capacidade, Luz Estelar recebida e Frota +${Math.round(ROCKET_FLEET_BONUS * 100)}%.`, 'achievement');
            },
            visitTown: () => {
                setTownVisited(true);
                setTown(t => ({ ...t, prosperity: t.prosperity + 1 }));
            },
            prestigeTower: () => {
                // Paga pelo andar atual: pelo recorde, dava para repetir a ascensão sem subir nada
                if (stateRef.current.tower.floor >= 20) {
                    const gain = Math.floor(stateRef.current.tower.floor / 10);
                    setPortalConfig({
                        kind: 'tower',
                        title: "REINICIAR A TORRE",
                        message: "A energia da torre converge para um novo começo.",
                        rewardText: `${gain} Luz Estelar`,
                        onConfirm: () => {
                            const deityMult = stateRef.current.patronDeity === 'aurelius' ? 1.15 + (stateRef.current.deityLevel - 1) * 0.05 : 1.0;
                            const finalGain = Math.floor(gain * deityMult);
                            gainStarlight(finalGain);
                            world.setTower({ floor: 1, maxFloor: stateRef.current.tower.maxFloor, active: false });
                            addLog(`Torre reiniciada: +${finalGain} Luz Estelar.`, "achievement");
                            soundManager.playLevelUp();
                            setPortalConfig(null);
                        }
                    });
                }
            },
            enterDungeon: (lvl: number) => {
                if (finalIndustryInventory && (finalIndustryInventory['overcharged_ammo'] || 0) > 0) {
                    if (setIndustryState) {
                        setIndustryState((prev: IndustryState) => {
                            const current = prev.inventory['overcharged_ammo'] || 0;
                            if (current > 0) {
                                return {
                                    ...prev,
                                    inventory: {
                                        ...prev.inventory,
                                        ['overcharged_ammo']: current - 1
                                    }
                                };
                            }
                            return prev;
                        });
                    } else {
                        try {
                            const raw = localStorage.getItem('rpg_eternal_industry');
                            if (raw) {
                                const parsed = JSON.parse(raw);
                                if (parsed && parsed.inventory && (parsed.inventory['overcharged_ammo'] || 0) > 0) {
                                    parsed.inventory['overcharged_ammo']--;
                                    localStorage.setItem('rpg_eternal_industry', JSON.stringify(parsed));
                                }
                            }
                        } catch (e) {
                            console.error(e);
                        }
                    }
                    setDungeonFirstTickBuff(true);
                    addLog("⚡ Carga Bélica Sobrecarregada ativada! O primeiro combo elemental causará +300% de dano.", "success");
                }
                world.enterDungeon(lvl);
            },
            descendDungeon: () => world.descendDungeon(),
            exitDungeon: () => world.exitDungeon(),
            moveDungeon: (x: number, y: number): DungeonInteraction | null => world.moveDungeon(x, y),
            handleDungeonEvent: (e: DungeonInteraction) => {
                const { gold: dungeonGold, xp: dungeonXp, tokens, itemChance } = getDungeonReward(e, stateRef.current.dungeonMastery);
                if (dungeonGold > 0) setGold(old => old + dungeonGold);
                if (tokens > 0) setResources(r => ({ ...r, dungeonTokens: (r.dungeonTokens || 0) + tokens }));
                if (dungeonXp > 0) setHeroes(prev => prev.map(h => h.assignment === 'combat' && h.unlocked ? { ...h, ...gainHeroXp(h, dungeonXp) } : h));
                if (Math.random() < itemChance) addToInventory(generateLoot(e.level));
                if (dungeonGold > 0 || dungeonXp > 0) {
                    addLog(`Masmorra: +${tokens} Fichas${dungeonGold > 0 ? `, +${dungeonGold} Ouro` : ''}${dungeonXp > 0 ? `, +${dungeonXp} XP` : ''}.`, 'loot');
                }
                if (e.type === 'exit') {
                    if (Math.random() < 0.3) {
                        const combatants = stateRef.current.heroes.filter(h => h.assignment === 'combat');
                        if (combatants.length > 0) {
                            const luckyHero = combatants[Math.floor(Math.random() * combatants.length)];
                            const curseList = ['blood', 'evil', 'abyss'];
                            const currentCurses = luckyHero.curses || [];
                            const availableCurses = curseList.filter(c => !currentCurses.includes(c));
                            if (availableCurses.length > 0) {
                                const newCurse = availableCurses[Math.floor(Math.random() * availableCurses.length)];
                                setHeroes(prev => prev.map(h => h.id === luckyHero.id ? { ...h, curses: [...(h.curses || []), newCurse] } : h));
                                addLog(`⚠️ ${luckyHero.name} foi amaldiçoado com ${newCurse === 'blood' ? 'Maldição do Sangue 🩸' : newCurse === 'evil' ? 'Olho Maligno 👁️' : 'Correntes do Abismo ⛓️'}!`, 'danger');
                            }
                        }
                    }
                }
            },
            toggleRaid: () => {
                if (!stateRef.current.raidActive) {
                    setRaidTimer(60);
                    addLog("Uma Reide começou!", "danger");
                }
                setRaidActive(p => !p);
            },
            fightArena: (opponent: ArenaOpponent) => {
                const adrenalineActive = stateRef.current.arenaAdrenalineActive;
                const playerPower = stateRef.current.partyPower;
                const effectivePower = adrenalineActive ? playerPower * 1.3 : playerPower;

                if (adrenalineActive) {
                    addLog("💉 Adrenalina Injetada! Imunidade a debuffs ativada para esta luta.", "info");
                }

                const winChance = calculateWinChance(effectivePower, opponent.power);
                const won = winChance > Math.random();

                setArenaAdrenalineActive(false);

                if (won) {
                    const nextRank = Math.max(1, stateRef.current.arenaRank - 20);
                    setArenaRank(nextRank);
                    const gloryGain = 10 + Math.floor(opponent.power / 50);
                    setGlory(g => g + gloryGain);
                    const goldReward = Math.floor(50 + opponent.power * 0.5);
                    setGold(g => g + goldReward);

                    // Defeated fighter always joins guild (or waits in queue)
                    if (stateRef.current.guild) {
                        const recruits = [{ name: opponent.name, emoji: opponent.avatar, power: opponent.power }];
                        const isNew = getNewRecruits(stateRef.current.guild, recruits).length > 0;
                        guildState.recruitFighters(recruits);
                        addLog(`⚔️ ${opponent.name} foi derrotado${isNew ? ' e juntou-se à sua Guilda' : ' de novo e já é membro da sua Guilda'}! (${isNew ? '+1 Membro, ' : ''}+500 XP da Guilda, +${gloryGain} Glória, +${goldReward} Ouro)`, 'achievement');
                    } else {
                        setGuildQueue(q => [...q, { name: opponent.name, emoji: opponent.avatar, power: opponent.power }]);
                        addLog(`⚔️ ${opponent.name} foi derrotado e aguarda na Fila de Recrutas! Funde sua guilda para aceitá-lo (+${gloryGain} Glória, +${goldReward} Ouro).`, 'achievement');
                    }

                    // 25% chance of unlocking a locked hero from the hero roster (Party Recruitment)
                    const lockedHeroes = stateRef.current.heroes.filter(h => !h.unlocked);
                    if (lockedHeroes.length > 0 && Math.random() < 0.25) {
                        const randomLockedHero = lockedHeroes[Math.floor(Math.random() * lockedHeroes.length)];
                        setHeroes(prev => prev.map(h => h.id === randomLockedHero.id ? { ...h, unlocked: true } : h));
                        addLog(`🎉 RECRUTAMENTO DE HERÓI! ${randomLockedHero.name} (${randomLockedHero.class}) ${randomLockedHero.emoji} juntou-se ao seu grupo de heróis!`, 'achievement');
                        soundManager.playLevelUp();
                    }

                    // Update bot stats and select new arena opponents
                    setFakePlayers(prevBots => {
                        const updatedBots = prevBots.map(b => {
                            if (b.id === opponent.id) {
                                return { ...b, power: Math.max(10, Math.floor(b.power * 0.95)) };
                            }
                            return b;
                        });
                        setArenaOpponents(selectArenaOpponents(updatedBots, nextRank));
                        return updatedBots;
                    });

                } else {
                    const nextRank = Math.min(9999, stateRef.current.arenaRank + 5);
                    setArenaRank(nextRank);
                    addLog(`Derrota na Arena contra ${opponent.name}... Continue treinando!`, 'danger');

                    // Update bot stats and select new arena opponents
                    setFakePlayers(prevBots => {
                        const updatedBots = prevBots.map(b => {
                            if (b.id === opponent.id) {
                                return { ...b, power: Math.floor(b.power * 1.05) + 10 };
                            }
                            return b;
                        });
                        setArenaOpponents(selectArenaOpponents(updatedBots, nextRank));
                        return updatedBots;
                    });
                }
            },
            useAdrenalineShot: () => {
                const hasShot = (finalIndustryInventory['adrenaline_shot'] || 0) > 0;
                if (!hasShot) return;

                consumeIndustryItem('adrenaline_shot', 1);
                setArenaAdrenalineActive(true);
                addLog("💉 Injeção de Adrenalina preparada para a próxima luta na Arena!", "success");
            },
            attackSector: (id: string) => galaxyState.attackSector(id),
            upgradeTerritory: (id: string) => {
                const t = stateRef.current.territories.find((t: any) => t.id === id);
                if (!t || t.owner !== 'player') return;
                const cost = t.upgradeCost || 5000;
                if (stateRef.current.gold < cost) { addLog(`Ouro insuficiente! Precisa de ${cost} para melhorar ${t.name}.`, 'info'); return; }
                setGold(g => g - cost);
                galaxyState.setTerritories((prev: any[]) => prev.map((ter: any) =>
                    ter.id === id ? applyTerritoryUpgrade(ter) : ter
                ));
                addLog(`✨ ${t.name} melhorado para Nível ${(t.level || 1) + 1}! Bônus aumentado.`, 'success');
            },
            bombardTerritory: (id: string, multiplier: number, weaponName: string) => {
                const t = stateRef.current.territories.find((t: any) => t.id === id);
                if (!t || t.owner === 'player') return;

                let actualMultiplier = multiplier;
                if (stateRef.current.patronDeity === 'aurelius') {
                    const normalDamage = 1 - multiplier;
                    const boostedDamage = normalDamage * 1.20;
                    actualMultiplier = Math.max(0, 1 - boostedDamage);
                }

                galaxyState.setTerritories((prev: any[]) => prev.map((ter: any) =>
                    ter.id === id ? { ...ter, difficulty: Math.max(1, Math.floor(ter.difficulty * actualMultiplier)) } : ter
                ));
                addLog(`💥 ${weaponName} disparada! As defesas de ${t.name} desmoronaram e a dificuldade despencou!`, 'achievement');
                soundManager.playHit();
            },
            advanceGuildWarMap: () => {
                if (mobaWarRef.current?.battleActive) {
                    addLog('Termine a batalha em andamento antes de marchar para outro mapa.', 'info');
                    return;
                }
                const newMap = generateGuildWarMap(stateRef.current.partyPower);
                galaxyState.setTerritories(newMap);
                addLog("O exército da guilda marchou para uma nova e perigosa fronteira!", "achievement");
            },
            startMobaWar: (territoryId: string) => {
                if (mobaWarRef.current?.battleActive) {
                    addLog('Sua guilda já está em batalha. Termine esse cerco primeiro.', 'info');
                    return;
                }
                const t = stateRef.current.territories.find((x: any) => x.id === territoryId);
                if (!t || !canBesiege(t)) return;
                if (!isReachable(stateRef.current.territories, territoryId)) {
                    addLog(`${t.name} está fora de alcance: conquiste antes uma terra vizinha.`, 'info');
                    return;
                }
                const cost = getSiegeCost(t);
                if (stateRef.current.gold < cost) {
                    addLog(`Ouro insuficiente! O cerco a ${t.name} custa ${formatNumber(cost)} de ouro em suprimentos.`, 'info');
                    return;
                }
                setGold(g => g - cost);
                commitMobaWar({ prepLeft: PREP_SECONDS, ...initGuildWarMobaBattle(
                    t,
                    stateRef.current.activeHeroes,
                    stateRef.current.fakePlayers,
                    stateRef.current.guild?.name || 'Sua Guilda',
                    stateRef.current.partyPower,
                    stateRef.current.guild
                ) });
                addLog(`⚔️ Cerco a ${t.name} iniciado! -${formatNumber(cost)} Ouro em suprimentos.`, 'achievement');
            },
            startTerritoryDefense: () => {
                if (mobaWarRef.current?.battleActive) {
                    addLog('Sua guilda já está em batalha. Sem ela, a guarnição do território defende sozinha.', 'info');
                    return;
                }
                const setup = getDefenseSetup();
                if (!setup) return;
                commitMobaWar({ prepLeft: PREP_SECONDS, ...initGuildWarMobaBattle(
                    setup.territory,
                    stateRef.current.activeHeroes,
                    stateRef.current.fakePlayers,
                    stateRef.current.guild?.name || 'Sua Guilda',
                    stateRef.current.partyPower,
                    stateRef.current.guild,
                    setup
                ) });
                addLog(`🛡️ Sua guilda foi defender ${setup.territory.name} do clã ${setup.clan}!`, 'achievement');
            },
            setMobaStance: (stance: MobaTacticalStance) => {
                if (mobaWarRef.current) commitMobaWar(setMobaTacticalStance(mobaWarRef.current, stance));
            },
            useMobaAbility: (abilityId: MobaAbilityId, options?: MobaAbilityOptions) => {
                if (mobaWarRef.current) applyMobaAction(executeMobaCommanderAbility(mobaWarRef.current, abilityId, options));
            },
            setMobaLane: (unitId: string, lane: MobaLane) => {
                if (mobaWarRef.current) applyMobaAction(assignMobaLane(mobaWarRef.current, unitId, lane));
            },
            upgradeTerritoryModule: (territoryId: string, moduleType: 'radioTower' | 'waterCondenser' | 'guardSoldiers') => {
                const t = stateRef.current.territories.find((x: any) => x.id === territoryId);
                if (!t || t.owner !== 'player') return;
                const result = upgradeTerritoryMegModule(t, moduleType, backroomsResourcesRef.current);
                if (result.success) {
                    galaxyState.setTerritories((prev: any[]) => prev.map((ter: any) =>
                        ter.id === territoryId ? result.updatedTerritory : ter
                    ));
                    backrooms.setBackroomsResources((prev: any) => ({
                        ...prev,
                        ...result.updatedResources
                    }));
                    addLog(`🏗️ ${result.message}`, 'success');
                } else {
                    addLog(`❌ ${result.message}`, 'danger');
                }
            },
            summonMobaEntity: (entityId: any, lane: MobaLane = 'mid') => {
                if (!mobaWarRef.current) return;
                const cost = 2;
                if ((backroomsResourcesRef.current.liminalFluid || 0) < cost) {
                    addLog(`❌ Fluido Liminar insuficiente! Requer ${cost} para invocar entidade.`, 'danger');
                    return;
                }
                if (applyMobaAction(summonLiminalEntity(mobaWarRef.current, entityId, lane))) {
                    backrooms.setBackroomsResources((r: any) => ({ ...r, liminalFluid: Math.max(0, (r.liminalFluid || 0) - cost) }));
                }
            },
            mobaNoclipFlank: (lane: MobaLane = 'mid') => {
                if (mobaWarRef.current) applyMobaAction(executeNoclipFlank(mobaWarRef.current, lane));
            },
            unlockOuterSpace: () => {
                const gate = canOpenGalaxy(accessRef.current);
                if (!gate.unlocked) {
                    addLog(gate.reason ?? 'Espaço Sideral bloqueado.', 'error');
                    return;
                }
                setOuterSpaceUnlocked(true);
                addLog("O Espaço Externo foi desbloqueado! Galáxia e Forja Estelar agora estão disponíveis.", "achievement");
                soundManager.playLevelUp();
            },
            researchTech: (techId: string) => {
                backrooms.researchTech(techId);
            },
            breedPets: (p1: Pet, p2: Pet) => {
                // A animação dura alguns segundos: um dos pais pode ter sido selado no Altar Híbrido
                if (![p1, p2].every(p => stateRef.current.pets.some(x => x.id === p.id))) return;
                const cost = 1000;
                if (stateRef.current.gold < cost) {
                    addLog(`Not enough gold to breed pets! Need ${cost} Gold.`, 'error');
                    return;
                }
                setGold(g => g - cost);
                const newPet = calculateBreedingResult(p1, p2);
                petsState.setPets(prev => [...prev.filter(p => p.id !== p1.id && p.id !== p2.id), newPet]);
                addLog(`Successfully fused ${p1.name} and ${p2.name} into ${newPet.name}!`, 'achievement');
                soundManager.playLevelUp();
            },
            feedPet: (type: 'gold' | 'souls', id?: string) => {
                const currentPets = stateRef.current.pets || [];
                if (!id && currentPets.length === 0) return;
                const targetPet = id ? currentPets.find(p => p.id === id) : currentPets[0];
                if (!targetPet) return;
                const cost = 100;
                if (type === 'gold' && stateRef.current.gold < cost) return;
                if (type === 'souls' && stateRef.current.souls < cost) return;

                if (type === 'gold') setGold(g => Math.max(0, g - cost));
                else setSouls(s => Math.max(0, s - cost));

                petsState.setPets(prev => prev.map(p => {
                    if (p.id === targetPet.id) {
                        const xpGain = type === 'gold' ? 50 : 150;
                        return applyPetXp(p, xpGain).pet;
                    }
                    return p;
                }));

            },
            assignPet: (petId: string, assignment: 'combat' | 'industry' | 'expedition') => {
                petsState.setPets(prev => prev.map(p => {
                    if (p.id === petId) {
                        return { ...p, assignment };
                    }
                    if (assignment !== 'combat' && p.assignment === assignment) {
                        return { ...p, assignment: 'combat' };
                    }
                    return p;
                }));
                addLog(`Mascote designado para ${assignment === 'industry' ? 'Indústria' : assignment === 'expedition' ? 'Expedição' : 'Combate'}!`, 'action');
            },
            toggleAutoFeedPets: () => setAutoFeedPets(prev => !prev),
            setAutoFeedPets: (enabled: boolean) => setAutoFeedPets(enabled),

            // ── Sinergia 2: Sorte do Conquistador (Dados ⇄ Forja/Runas) ──
            // Acionado quando o jogador vence uma partida de dados na Taverna.
            // Ativa um buff de 5 minutos que aumenta a taxa de sucesso da Forja/Runas.
            onDiceWin: () => {
                const buffUntil = Date.now() + DICE_LUCK_BUFF_DURATION_MS;
                setDiceLuckUntil(buffUntil);
                addLog('🎲 "Sorte do Conquistador" ativada! +10% de taxa de sucesso na Forja e Runas por 5 minutos!', 'achievement');
            },
            onDicePerfectWin: () => {
                const buffUntil = Date.now() + 10 * 60 * 1000; // 10 minutes
                setDicePerfectWinUntil(buffUntil);
                addLog('🎲 "Vitória Perfeita nos Dados" ativada! +25% de ouro de produção na Vila por 10 minutos!', 'achievement');
            },

            forgeUpgrade: (m: ForgeMaterial) => {
                const cost = getForgeCost(m, stateRef.current.starlightUpgrades);
                const { label } = FORGE_RECIPES[m];
                if (stateRef.current.resources[m] < cost) {
                    addLog(`${label} insuficiente para forjar (precisa de ${cost}).`, 'error');
                    return;
                }
                // ── Sinergia 2: aplica bônus de sucesso se buff ativo ──
                const diceLuckBonus = stateRef.current.diceLuckUntil && Date.now() < stateRef.current.diceLuckUntil ? 0.10 : 0;
                if (Math.random() >= FORGE_BASE_SUCCESS + diceLuckBonus + permanentRef.current.forgeSuccess) {
                    setResources(r => ({ ...r, [m]: r[m] - Math.floor(cost * 0.5) }));
                    addLog(`A forja falhou: metade do ${label} foi perdida.`, 'error');
                    return;
                }
                const item = createForgedItem(m);
                setResources(r => ({ ...r, [m]: r[m] - cost }));
                addToInventory(item);
                setGameStats(s => ({ ...s, itemsForged: (s.itemsForged || 0) + 1 }));
                addLog(`Forjado: ${item.name} (+${item.value}).${diceLuckBonus > 0 ? ' Sorte do Conquistador ativa.' : ''}`, 'success');
            },

            craftRune: () => {
                const costMithril = 10;
                const costSouls = 50;
                if (stateRef.current.resources.mithril >= costMithril && stateRef.current.souls >= costSouls) {
                    setResources(r => ({ ...r, mithril: r.mithril - costMithril }));
                    setSouls(s => s - costSouls);

                    const rand = Math.random();
                    let rarity: import('../engine/types').ItemRarity = 'common';
                    let valMultiplier = 1;
                    if (rand < 0.03) {
                        rarity = 'legendary';
                        valMultiplier = 10;
                    } else if (rand < 0.15) {
                        rarity = 'epic';
                        valMultiplier = 5;
                    } else if (rand < 0.40) {
                        rarity = 'rare';
                        valMultiplier = 2.5;
                    }

                    const statsPool: ('attack' | 'defense' | 'hp' | 'speed' | 'lifesteal')[] = ['attack', 'defense', 'hp', 'speed', 'lifesteal'];
                    const stat = statsPool[Math.floor(Math.random() * statsPool.length)];

                    const baseVal = Math.floor(Math.random() * 5) + 5;
                    let val = Math.floor(baseVal * valMultiplier);
                    if (stat === 'speed') val = Math.max(1, Math.floor(val * 0.2));
                    if (stat === 'lifesteal') val = Math.max(1, Math.floor(val * 0.1));

                    const statNameMap = {
                        attack: 'Força',
                        defense: 'Proteção',
                        hp: 'Vitalidade',
                        speed: 'Rapidez',
                        lifesteal: 'Vampirismo'
                    };
                    const runeName = `Runa da ${statNameMap[stat]}`;

                    const emojiMap = {
                        attack: '⚔️',
                        defense: '🛡️',
                        hp: '💚',
                        speed: '⚡',
                        lifesteal: '🩸'
                    };
                    const emoji = emojiMap[stat];

                    const newRune: import('../engine/types').Rune = {
                        id: `rune-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                        name: runeName,
                        stat: stat === 'hp' ? 'hp' : stat,
                        value: val,
                        emoji,
                        rarity,
                        description: `Aumenta ${stat} em +${val}`
                    };

                    setRunes(prev => [...prev, newRune]);
                    addLog(`🔮 Runa Criada: ${newRune.name} (${newRune.rarity.toUpperCase()}) +${newRune.value} ${newRune.stat}!`, 'success');
                } else {
                    addLog('Recursos insuficientes para forjar uma runa.', 'error');
                }
            },
            socketRune: (itemId: string, runeId: string) => {
                const item = stateRef.current.items.find(i => i.id === itemId);
                const rune = stateRef.current.runes.find(r => r.id === runeId);

                if (!item || !rune) {
                    addLog('Item ou Runa não encontrados.', 'error');
                    return;
                }

                const currentRunes = item.runes || [];
                const maxSockets = item.sockets || 0;

                if (currentRunes.length >= maxSockets) {
                    addLog('Este item não possui engastes vazios disponíveis.', 'error');
                    return;
                }

                setRunes(prev => prev.filter(r => r.id !== runeId));
                setItems(prevItems => prevItems.map(i => {
                    if (i.id === itemId) {
                        return {
                            ...i,
                            runes: [...(i.runes || []), rune]
                        };
                    }
                    return i;
                }));

                addLog(`✨ Runa ${rune.name} engastada com sucesso no item ${item.name}!`, 'success');
            },
            combineRunes: (runeIds: string[]) => {
                if (runeIds.length !== 3) {
                    addLog('Selecione exatamente 3 runas para fundir.', 'error');
                    return;
                }
                const runesToCombine = stateRef.current.runes.filter(r => runeIds.includes(r.id));
                if (runesToCombine.length !== 3) {
                    addLog('Algumas runas selecionadas não foram encontradas no inventário.', 'error');
                    return;
                }

                const [r1, r2, r3] = runesToCombine;
                if (r1.rarity !== r2.rarity || r2.rarity !== r3.rarity) {
                    addLog('Todas as 3 runas devem ser da mesma raridade para fundir.', 'error');
                    return;
                }

                const currentRarity = r1.rarity;
                let nextRarity: import('../engine/types').ItemRarity;
                let valMultiplier = 1;

                if (currentRarity === 'common') {
                    nextRarity = 'rare';
                    valMultiplier = 2.5;
                } else if (currentRarity === 'rare') {
                    nextRarity = 'epic';
                    valMultiplier = 5;
                } else if (currentRarity === 'epic') {
                    nextRarity = 'legendary';
                    valMultiplier = 10;
                } else {
                    addLog('Apenas runas Comuns, Raras ou Épicas podem ser fundidas.', 'error');
                    return;
                }

                const costSouls = 50;
                if (stateRef.current.souls < costSouls) {
                    addLog(`Almas insuficientes para fundir. Requer ${costSouls} Almas.`, 'error');
                    return;
                }

                setSouls(s => s - costSouls);
                setRunes(prev => prev.filter(r => !runeIds.includes(r.id)));

                // Roll new stats for fused rune
                const statsPool: ('attack' | 'defense' | 'hp' | 'speed' | 'lifesteal')[] = ['attack', 'defense', 'hp', 'speed', 'lifesteal'];
                const stat = statsPool[Math.floor(Math.random() * statsPool.length)];

                const baseVal = Math.floor(Math.random() * 5) + 5;
                let val = Math.floor(baseVal * valMultiplier);
                if (stat === 'speed') val = Math.max(1, Math.floor(val * 0.2));
                if (stat === 'lifesteal') val = Math.max(1, Math.floor(val * 0.1));

                const statNameMap = {
                    attack: 'Força',
                    defense: 'Proteção',
                    hp: 'Vitalidade',
                    speed: 'Rapidez',
                    lifesteal: 'Vampirismo'
                };
                const runeName = `Runa da ${statNameMap[stat]}`;

                const emojiMap = {
                    attack: '⚔️',
                    defense: '🛡️',
                    hp: '💚',
                    speed: '⚡',
                    lifesteal: '🩸'
                };
                const emoji = emojiMap[stat];

                const newRune: import('../engine/types').Rune = {
                    id: `rune-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                    name: runeName,
                    stat: stat === 'hp' ? 'hp' : stat,
                    value: val,
                    emoji,
                    rarity: nextRarity,
                    description: `Aumenta ${stat} em +${val}`
                };

                setRunes(prev => [...prev, newRune]);

                // ── Sinergia 2: Sorte do Conquistador — bônus de fusão ──
                const hasLuckBuff = stateRef.current.diceLuckUntil && Date.now() < stateRef.current.diceLuckUntil;
                const bonusText = hasLuckBuff ? ' 🎲 [+Sorte do Conquistador]' : '';
                addLog(`🔮 Fusão de Runas Concluída: ${newRune.name} (${newRune.rarity.toUpperCase()}) +${newRune.value} ${newRune.stat}!${bonusText}`, 'success');
            },
            invokeWeather: (weatherType: import('../engine/weather').WeatherType) => {
                const hasAltar = buildings.find(b => b.id === 'altar_deities' && b.level > 0);
                if (!hasAltar) {
                    addLog('Requer o Altar dos Deuses na Vila construído.', 'error');
                    return;
                }
                const herbCost = 10;
                const soulsCost = 100;

                if (stateRef.current.resources.herbs < herbCost || stateRef.current.souls < soulsCost) {
                    addLog(`Recursos insuficientes. Requer ${herbCost} Ervas e ${soulsCost} Almas.`, 'error');
                    return;
                }

                setResources(r => ({ ...r, herbs: r.herbs - herbCost }));
                setSouls(s => s - soulsCost);

                world.setWeather(weatherType);
                world.setWeatherTimer(300);
                addLog(`⛪ Ritual do Clima realizado! O tempo mudou para: ${WEATHER_DATA[weatherType].name}!`, 'success');
            },
            craftStarForgedItem: (item: Item, gCost: number, fCost: number) => {
                const globalMods = calculateGlobalModifiers({
                    heroes: stateRef.current.heroes,
                    activeSynergies: stateRef.current.activeSynergies as any,
                    buildings: stateRef.current.buildings,
                    items: stateRef.current.items,
                    highestRiftFloor: stateRef.current.gameStats.highestRiftFloor || 0,
                    diceLuckUntil: stateRef.current.diceLuckUntil,
                    cosmicDust: stateRef.current.cosmicDust,
                    industryInventory: finalIndustryInventory,
                    factoryPerks,
                    starlightUpgrades: stateRef.current.starlightUpgrades,
                    dungeonFirstTickBuff: stateRef.current.dungeonFirstTickBuff,
                    backroomsFloor: stateRef.current.backroomsFloor,
                    isBackroomsUnlocked: stateRef.current.backroomsFloor > 1 || stateRef.current.backroomsUnlockedTechs.includes('meg_outpost'),
                    patronDeity: stateRef.current.patronDeity,
                    starForgeDailyUses: stateRef.current.starForgeDailyUses,
                    // ── 5ª Camada ────────────────────────────────────────
                    voidMatter,
                    voidOvergrowthActive: stateRef.current.voidOvergrowthActive,
                    runes: stateRef.current.runes,
                    deityFavor: stateRef.current.deityFavor,
                    isWorldBossAlive: !!(worldBossState.worldBoss && !worldBossState.worldBoss.isDead),
                    // ── 6ª Camada ────────────────────────────────────────
                    mechanizedCardsFused,
                    isWorldBossModalActive,
                    ...combatRef.current.fusionInputs
                });
                const limit = 5 + globalMods.industry.starForgeExtraAttempts;
                if (stateRef.current.starForgeDailyUses >= limit) {
                    addLog("⚠️ Limite diário de tentativas da Forja Estelar atingido!", "warning");
                    return;
                }
                if (stateRef.current.gold >= gCost && stateRef.current.resources.starFragments >= fCost) {
                    setGold(g => g - gCost);
                    setResources(r => ({ ...r, starFragments: r.starFragments - fCost }));
                    setItems(p => [...p, item]);
                    setStarForgeDailyUses(u => u + 1);
                    addLog(`Forged ${item.name}!`, 'achievement');
                }
            },
            foundGuild: (name: string) => guildState.foundGuild(name),
            renameGuild: (name: string) => guildState.renameGuild(name),
            learnTechnique: (id: string) => guildState.learnTechnique(id),
            setChampionRole: (name: string, role: GuildRole) => guildState.setChampionRole(name, role),
            contributeGuild: (amt: number) => guildState.contributeGuild(amt),
            claimGuildRecruits: () => {
                if (!stateRef.current.guild || stateRef.current.guildQueue.length === 0) return;
                const count = stateRef.current.guildQueue.length;
                const xpGain = count * 500;
                const newMembers = getNewRecruits(stateRef.current.guild, stateRef.current.guildQueue).length;
                guildState.recruitFighters(stateRef.current.guildQueue);
                setGuildQueue([]);
                addLog(`🎖️ A fila da Arena entrou na sua Guilda! (+${newMembers} ${newMembers === 1 ? 'Membro' : 'Membros'}, +${xpGain} XP da Guilda)`, 'achievement');
                soundManager.playLevelUp();
            },
            summonTavernLine: (amount: number) => {
                const res = simulateTavernSummon(amount, stateRef.current.gold, stateRef.current.gameStats.tavernPurchases || 0, stateRef.current.heroes, stateRef.current.artifacts, stateRef.current.pets, 1, stateRef.current.gameStats.heroPity || 0, stateRef.current.gameStats.petPity || 0);
                if (res.success) {
                    setGold(g => g - res.cost);
                    setGameStats(s => ({
                        ...s,
                        tavernPurchases: (s.tavernPurchases || 0) + amount,
                        heroPity: res.nextHeroPity,
                        petPity: res.nextPetPity
                    }));
                    setHeroes(p => [...p.map(h => res.unlockedHeroIds.includes(h.id) ? { ...h, unlocked: true } : h), ...res.newHeroes]);
                    if (res.pendingPets.length > 0) {
                        petsState.setPets(prev => [...prev, ...res.pendingPets]);
                    }
                    res.logs.forEach(l => addLog(l, 'info'));
                } else {
                    addLog(res.logs[0], 'error');
                }
            },
            upgradeBuilding: townEconomy.upgradeBuilding,
            upgradeSpaceship: (part: keyof import('../engine/types').Spaceship['parts']) => galaxyState.upgradeSpaceship(part),
            claimLoginReward: () => {
                if (stateRef.current.dailyLoginClaimed) return;
                const currentStreak = stateRef.current.gameStats.loginStreak || 1;
                const r = resolveLoginReward(currentStreak);
                if (r.type === 'gold') setGold(g => g + r.amount);
                else if (r.type === 'souls') setSouls(s => s + r.amount);
                else if (r.type === 'starlight') gainStarlight(r.amount);
                setDailyLoginClaimed(true);
                setGameStats(s => ({ ...s, lastLogin: Date.now(), loginStreak: currentStreak }));
                addLog(`Recompensa Diária (Dia ${r.day}): +${r.label}`, 'success');
            },
            claimDailyQuest: (id: string) => {
                const { updatedQuests, reward } = claimDailyQuestReward(stateRef.current.dailyQuests, id);
                if (!reward) return;
                setDailyQuests(updatedQuests);
                if (reward.type === 'gold') setGold(g => g + reward.amount);
                else if (reward.type === 'souls') setSouls(s => s + reward.amount);
                else if (reward.type === 'starlight') gainStarlight(reward.amount);
                addLog(`Missão Diária concluída! Recompensa: +${reward.amount} ${reward.type.toUpperCase()}`, 'success');
            },
            checkDailies: () => {
                const now = Date.now();
                if (checkDailyReset(stateRef.current.lastDailyReset, now)) {
                    const lastLogin = stateRef.current.gameStats.lastLogin || stateRef.current.lastDailyReset;
                    const nextStreak = getLoginStreak(lastLogin, stateRef.current.gameStats.loginStreak || 1, now);
                    setLastDailyReset(now);
                    setDailyQuests(generateDailyQuests(now));
                    setDailyLoginClaimed(false);
                    setGameStats(s => ({ ...s, loginStreak: nextStreak }));
                } else if (!stateRef.current.dailyQuests || stateRef.current.dailyQuests.length === 0) {
                    setDailyQuests(generateDailyQuests(now));
                }
            },
            enterVoid: () => {
                if (!stateRef.current.voidActive) {
                    setVoidActive(true);
                    setVoidTimer(30);
                    addLog("Você mergulhou na Dimensão do Vazio...", "danger");
                }
            },
            // ── Sinergia L5-1: Ativação do Void Overgrowth ─────────────────
            activateVoidOvergrowth: () => {
                const COST = 50; // VOID_OVERGROWTH_COST
                const currentVoidMatter = stateRef.current.voidMatter || 0;
                const alreadyActive = stateRef.current.voidOvergrowthActive;
                if (alreadyActive) {
                    addLog('☢️ Void Overgrowth já está ativo! Aguarde a colheita para desativá-lo.', 'info');
                    return;
                }
                if (currentVoidMatter < COST) {
                    addLog(`☢️ Void Matter insuficiente! Requer ${COST} Void Matter para ativar o Void Overgrowth.`, 'error');
                    return;
                }
                setVoidMatter((v: number) => v - COST);
                setVoidOvergrowthActive(true);
                addLog('☢️ VOID OVERGROWTH ATIVADO! O solo do Jardim e da Pesca foi corrompido pelo Vazio. A maturação dobrou, mas a colheita garantirá fragmentos de Runa e minérios raros!', 'danger');
            },
            triggerAscension: () => { rebirthRef.current.triggerAscension(); },
            recordOreMined: (amount: number) => setGameStats(s => ({ ...s, oreMined: (s.oreMined || 0) + amount })),
            buyDarkGift: (cost: number, effectId: string) => {
                const gift = getVoidDarkGiftById(effectId);
                if (!gift) {
                    const effectiveCost = Math.max(1, cost || 1);
                    if (stateRef.current.voidMatter < effectiveCost) return;
                    if (stateRef.current.ultimateCharge >= 100) {
                        addLog('O Ultimate já está carregado.', 'info');
                        return;
                    }
                    setVoidMatter(v => v - effectiveCost);
                    setUltimateCharge(100);
                    addLog('Carga do Vazio: Ultimate pronto.', 'success');
                    return;
                }
                if (stateRef.current.voidAscensions < gift.minAscensions) {
                    addLog(`Dom "${gift.name}" requer Ascensão ${gift.minAscensions}.`, 'error');
                    return;
                }
                if (stateRef.current.voidMatter < gift.cost) {
                    addLog('Matéria do Vazio insuficiente.', 'error');
                    return;
                }
                if (gift.chargesUltimate && gift.soulBaseMultiplier <= 0 && stateRef.current.ultimateCharge >= 100) {
                    addLog('O Ultimate já está carregado.', 'info');
                    return;
                }
                setVoidMatter(v => v - gift.cost);
                const soulGain = calculateDarkGiftSoulBonus(gift.id, stateRef.current.voidAscensions);
                if (soulGain > 0) {
                    setSouls(s => s + soulGain);
                }
                if (gift.chargesUltimate) {
                    setUltimateCharge(100);
                }
                const rewardSummary = [
                    soulGain > 0 ? `+${formatNumber(soulGain)} Almas` : '',
                    gift.chargesUltimate ? 'Ultimate pronto' : '',
                ].filter(Boolean).join(' e ');
                addLog(`${gift.name}: ${rewardSummary}.`, 'success');
            },
            transmuteResources: (from: keyof Resources, to: keyof Resources, amount: number) => {
                const res = transmuteResources(from, to, amount, stateRef.current.resources);
                if (res.success) {
                    setResources(r => {
                        const next = { ...r };
                        if (res.cost && from in res.cost) {
                            (next as any)[from] -= (res.cost[from] || 0);
                        }
                        if (res.gain && to in res.gain) {
                            (next as any)[to] += (res.gain[to] || 0);
                        }
                        return next;
                    });
                    addLog(`Transmutação concluída: ${amount} ${to} obtidos!`, 'success');
                } else {
                    addLog(res.error || "Transmutação falhou", 'error');
                }
            },
            useElixir: (heroId: string) => {
                const elixir = ELIXIRS.ELIXIR_OF_ETERNITY;
                const hero = stateRef.current.heroes.find(h => h.id === heroId);
                const hasResources = elixir.cost.every(c => (stateRef.current.resources[c.type as keyof Resources] || 0) >= c.amount);

                if (hero && hasResources) {
                    setResources(r => {
                        const next = { ...r };
                        elixir.cost.forEach(c => (next as any)[c.type] -= c.amount);
                        return next;
                    });
                    setHeroes(p => p.map(h => h.id === heroId ? {
                        ...h,
                        stats: { ...h.stats, [elixir.stat]: h.stats[elixir.stat] + elixir.value }
                    } : h));
                    addLog(`${hero.name} consumiu o Elixir da Eternidade! +${elixir.value} ${elixir.stat}`, 'success');
                } else {
                    addLog("Recursos insuficientes para o Elixir!", 'error');
                }
            },
            toggleAutomation: (type: keyof GameStats['automationActive']) => {
                setGameStats(prev => ({
                    ...prev,
                    automationActive: {
                        ...prev.automationActive,
                        [type]: !prev.automationActive[type]
                    }
                }));
            },
            manualFish: townEconomy.manualFish,
            brewPotion: townEconomy.brewPotion,
            startExpedition: (e: Expedition, heroIds?: string[]) => {
                const team = heroIds || e.heroIds || [];
                let durationMult = 1 - getPetTripReduction(stateRef.current.pets || []);
                if (tickCookingBuffs(automationRef.current.fusion.state.dishBuffs).length > 0) durationMult -= FED_TRAVEL_BONUS;
                const duration = Math.max(10, Math.floor(e.duration * durationMult));
                const expWithTeam = { ...e, heroIds: team, duration, startTime: Date.now() };

                setHeroes(prev => startExpedition(expWithTeam, prev));
                setActiveExpeditions(p => [...p, expWithTeam]);
                addLog(`Expedição ${e.name} iniciada! Tempo de duração: ${duration}s.`, 'success');
            },
            startGuildExpedition: (e: Expedition) => {
                if (validateGuildExpeditionTeam(e.heroIds, stateRef.current.heroes)) {
                    let duration = e.duration;
                    const isBackroomsUnlocked = backrooms.backroomsFloor > 1 || backrooms.backroomsUnlockedTechs.includes('meg_outpost');
                    if (isBackroomsUnlocked && backrooms.backroomsFloor >= 72) {
                        duration = Math.max(10, Math.floor(duration * 0.80));
                    }
                    const expWithDuration = { ...e, duration };
                    setHeroes(startExpedition(expWithDuration, stateRef.current.heroes));
                    setActiveExpeditions(p => [...p, { ...expWithDuration, startTime: Date.now() }]);
                    addLog(`Expedição de Guilda ${e.name} iniciada!`, 'success');
                } else {
                    addLog("Falha ao iniciar expedição: heróis ocupados ou inválidos.", "error");
                }
            },
            startVoidChallenge: () => voidGuardian.startChallenge(),
            setTheme: (t: string) => setTheme(t),
            setAutoSellRarity: (r: 'none' | 'common' | 'rare') => setAutoSellRarity(r),
            resetSave: () => { localStorage.clear(); window.location.reload(); },
            exportSave: () => btoa(localStorage.getItem('rpg_eternal_save_v6') || ''),
            importSave: (s: string) => { try { localStorage.setItem('rpg_eternal_save_v6', atob(s)); window.location.reload(); } catch { alert("Invalid"); } },
            closeOfflineModal: () => setOfflineGains(null),
            claimQuest: (id: string) => setQuests(p => p.map(q => q.id === id && q.progress >= q.target ? { ...q, isClaimed: true } : q)),
            buyMarketItem: (item: MarketItem) => {
                const s = stateRef.current;
                const currentMarketLevel = s.buildings.find(b => b.id === 'market_hall')?.level || 0;
                const effectiveCost = getDiscountedMarketCost(item.cost, currentMarketLevel);
                const wallet = { gold: s.gold, divinity: s.divinity, voidMatter: s.voidMatter }[item.currency] ?? 0;
                if (!s.marketStock.some(i => i.id === item.id) || wallet < effectiveCost) return;
                const reward = getMarketReward(item, s.boss.level);
                if (!reward) {
                    addLog(`${item.name} não está mais à venda.`, 'info');
                    return;
                }
                if (item.currency === 'gold') setGold(g => g - effectiveCost);
                else if (item.currency === 'divinity') setDivinity(d => d - effectiveCost);
                else setVoidMatter(v => v - effectiveCost);
                setMarketStock(p => takeFromStock(p, item.id));

                if (reward.gold) setGold(g => g + reward.gold!);
                if (reward.divinity) setDivinity(d => d + reward.divinity!);
                if (reward.voidMatter) setVoidMatter(v => v + reward.voidMatter!);
                if (reward.copper || reward.iron) {
                    setResources(prev => ({
                        ...prev,
                        copper: (prev.copper || 0) + (reward.copper || 0),
                        iron: (prev.iron || 0) + (reward.iron || 0),
                    }));
                }
                if (reward.anomalyParts) {
                    backrooms.setBackroomsResources(prev => ({
                        ...prev,
                        anomalyParts: (prev.anomalyParts || 0) + reward.anomalyParts!,
                    }));
                }
                if (reward.cosmicDust) {
                    setCosmicDust(prev => prev + reward.cosmicDust!);
                }
                if (reward.pet) {
                    const pet = { ...reward.pet, id: `pet-${Date.now()}-${Math.floor(Math.random() * 1000)}` };
                    // Mascote repetido vira experiência, como na Taverna
                    petsState.setPets(prev => prev.some(p => p.name === pet.name)
                        ? prev.map(p => p.name === pet.name ? applyPetXp(p, 150).pet : p)
                        : [...prev, pet]);
                }
                if (reward.insanity) {
                    const team = s.heroes.filter(h => h.unlocked && h.assignment === 'combat');
                    const victim = team[Math.floor(Math.random() * team.length)];
                    if (victim) {
                        setHeroes(p => p.map(h => h.id === victim.id ? { ...h, insanity: Math.min(100, (h.insanity || 0) + reward.insanity!) } : h));
                        addLog(`O pergaminho abalou ${victim.name}: +${reward.insanity} de insanidade.`, 'danger');
                    }
                }
                const gains = [
                    reward.gold && `+${reward.gold.toLocaleString('pt-BR')} de Ouro`,
                    reward.divinity && `+${reward.divinity} de Divindade`,
                    reward.voidMatter && `+${reward.voidMatter} de Matéria do Vazio`,
                    reward.copper && `+${reward.copper} de Cobre`,
                    reward.iron && `+${reward.iron} de Ferro`,
                    reward.anomalyParts && `+${reward.anomalyParts} Peças de Anomalia`,
                    reward.cosmicDust && `+${reward.cosmicDust} de Poeira Cósmica`,
                    reward.pet && `${reward.pet.emoji} ${reward.pet.name}`
                ].filter(Boolean).join(', ');
                addLog(`${item.name}: ${gains}.`, 'success');
            },
            enterRift: (rift: Rift) => world.enterRift(rift),
            exitRift: (success: boolean) => {
                world.exitRift(success);
                if (success) {
                    // Mapeamento Estelar (Roguelike Rifts ⇄ Galáxia)
                    const activeGs = stateRef.current.globalSynergies || [];
                    const isMappingActive = activeGs.some((s: any) => s.id === 'global_synergy_mapping');

                    if (isMappingActive) {
                        // Grant 30 spaceship fuel
                        galaxyState.setSpaceship((prev: any) => ({
                            ...prev,
                            fuel: Math.min(prev.maxFuel, prev.fuel + 30)
                        }));

                        // Check unowned sectors
                        const galaxySectors = stateRef.current.galaxy || [];
                        const unownedSectors = galaxySectors.filter((s: any) => !s.isOwned && isSectorVisible(s, backrooms.backroomsUnlockedTechs));

                        if (unownedSectors.length > 0) {
                            const target = unownedSectors[Math.floor(Math.random() * unownedSectors.length)];
                            galaxyState.setGalaxy((prev: any) =>
                                prev.map((s: any) => (s.id === target.id ? { ...s, isOwned: true } : s))
                            );
                            addLog(`🌌 Mapeamento Estelar: Completar o Rift revelou e conquistou o setor oculto ${target.name} na Galáxia!`, 'success');
                        } else {
                            // Stellar bonus if all owned
                            setSouls((s: number) => s + 500);
                            gainStarlight(5);
                            addLog(`🌌 Mapeamento Estelar: Todos os setores da Galáxia já foram mapeados! Concedido bônus estelar de +500 Almas e +5 Luz Estelar.`, 'success');
                        }
                    }

                    if (Math.random() < 0.4) {
                        const combatants = stateRef.current.heroes.filter(h => h.assignment === 'combat');
                        if (combatants.length > 0) {
                            const luckyHero = combatants[Math.floor(Math.random() * combatants.length)];
                            const curseList = ['blood', 'evil', 'abyss'];
                            const currentCurses = luckyHero.curses || [];
                            const availableCurses = curseList.filter(c => !currentCurses.includes(c));
                            if (availableCurses.length > 0) {
                                const newCurse = availableCurses[Math.floor(Math.random() * availableCurses.length)];
                                setHeroes(prev => prev.map(h => h.id === luckyHero.id ? { ...h, curses: [...(h.curses || []), newCurse] } : h));
                                addLog(`⚠️ ${luckyHero.name} foi amaldiçoado com ${newCurse === 'blood' ? 'Maldição do Sangue 🩸' : newCurse === 'evil' ? 'Olho Maligno 👁️' : 'Correntes do Abismo ⛓️'}!`, 'danger');
                            }
                        }
                    }
                }
            },
            startRift: () => world.startRift(stateRef.current.heroes),
            selectBlessing: (b: RiftBlessing) => {
                const prevFloor = world.riftState?.floor ?? 1;
                const reached = world.selectBlessing(b);
                if (reached > prevFloor) {
                    const rewards = computeRiftFloorRewards(prevFloor);
                    setGold(g => g + rewards.gold);
                    setRiftFragments(rf => rf + rewards.riftFragments);
                    addLog(`Recompensa da Fenda (Andar ${prevFloor}): +${rewards.gold} Ouro · +${rewards.riftFragments} Frag. de Fenda.`, 'loot');
                }
                setGameStats(s => reached > (s.highestRiftFloor || 0) ? { ...s, highestRiftFloor: reached } : s);
            },
            resolveRiftEvent: world.resolveRiftEvent,
            saveFormation: (n: string) => world.saveFormation(n, activeHeroes.map(h => h.id)),
            loadFormation: (id: string) => {
                const formation = world.loadFormation(id);
                if (formation) {
                    setHeroes(prev => prev.map(h => {
                        const inFormation = formation.heroIds.includes(h.id);
                        if (inFormation) {
                            return { ...h, assignment: 'combat' };
                        } else if (h.assignment === 'combat') {
                            if (h.curses?.includes('abyss')) {
                                return h;
                            }
                            return { ...h, assignment: 'none' };
                        }
                        return h;
                    }));
                    addLog(`Formação carregada: ${formation.name}`, 'success');
                }
            },
            deleteFormation: (id: string) => world.deleteFormation(id),
            upgradeMonument: (id: string) => guildState.upgradeMonument(id),

            attackWorldBoss: () => {
                if (worldBossState.activateSiegeShield(finalIndustryInventory[SIEGE_SHIELD_ITEM] || 0)) {
                    consumeIndustryItem(SIEGE_SHIELD_ITEM, 1);
                    addLog('Escudos de Cerco ativados: +15% de dano no World Boss por 60s.', 'success');
                }
                worldBossState.attackWorldBoss();
            },
            claimWorldBossReward: () => worldBossState.claimReward(),
            challengeVoidCore: () => { if (voidMatter >= 10) addLog("Challenging Void Core...", "danger"); },
            setVictory: (v: boolean) => setVictory(v),
            interactWithEvent: (id: string, action: 'buy' | 'defend' | 'join', data?: any) => {
                if (activeEvent?.id === id && action === 'buy') {
                    const item = data?.item;
                    if (!item) return;
                    const cost = item.value;
                    if (stateRef.current.gold >= cost) {
                        setGold(g => g - cost);
                        setActiveEvent(prev => {
                            if (!prev || !prev.items) return prev;
                            return { ...prev, items: prev.items.filter(i => i.id !== item.id) };
                        });

                        if (item.name.includes('Convite')) {
                            const locked = stateRef.current.heroes.filter(h => !h.unlocked);
                            if (locked.length > 0) {
                                const recruit = locked[Math.floor(Math.random() * locked.length)];
                                setHeroes(p => p.map(h => h.id === recruit.id ? { ...h, unlocked: true } : h));
                                addLog(`🎪 Circo: Você recrutou ${recruit.name}!`, 'success');
                            } else {
                                addLog(`🎪 Circo: Todos os heróis já estão recrutados. Reembolsando custo...`, 'info');
                                setGold(g => g + cost);
                            }
                        } else if (item.name.includes('Saco Misterioso')) {
                            const randVal = Math.random();
                            if (randVal < 0.4) {
                                const soulsGained = 500;
                                setSouls(s => s + soulsGained);
                                addLog(`🎪 Circo: O Saco Misterioso continha ${soulsGained} Almas!`, 'success');
                            } else if (randVal < 0.8) {
                                const goldGained = 5000;
                                setGold(g => g + goldGained);
                                addLog(`🎪 Circo: O Saco Misterioso continha ${goldGained} Ouro!`, 'success');
                            } else {
                                const newPet = {
                                    id: `pet-circus-${Date.now()}`,
                                    name: 'Coelho da Cartola',
                                    type: 'pet',
                                    emoji: '🐇',
                                    rarity: Math.random() < 0.7 ? 'common' : Math.random() < 0.9 ? 'rare' : 'epic',
                                    level: 1,
                                    xp: 0,
                                    maxXp: 100,
                                    bonus: Math.random() < 0.7 ? '+5% Speed' : Math.random() < 0.9 ? '+10% Speed' : '+20% Speed',
                                    stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 1, defense: 0, magic: 1, speed: 10 },
                                    isDead: false
                                };
                                petsState.setPets(p => [...p, newPet as any]);
                                addLog(`🎪 Circo: Você ganhou um Pet raro: ${newPet.name}!`, 'success');
                            }
                        } else {
                            setItems(p => [...p, item]);
                            addLog(`🎪 Circo: Comprou ${item.name}!`, 'success');
                        }
                    } else {
                        addLog(`Ouro insuficiente para comprar este item.`, 'error');
                    }
                }
            },
            removeCurse: (heroId: string, curse: string) => {
                const h = stateRef.current.heroes.find(x => x.id === heroId);
                const cost = PURIFY_COST;
                if (h && h.curses?.includes(curse) && stateRef.current.gold >= cost) {
                    setGold(g => g - cost);
                    setHeroes(p => p.map(curr => curr.id === heroId ? { ...curr, curses: (curr.curses || []).filter(c => c !== curse) } : curr));
                    addLog(`✨ A maldição foi purificada de ${h.name} por ${cost} Ouro!`, 'success');
                } else if (h && !h.curses?.includes(curse)) {
                    addLog(`${h.name} não possui essa maldição.`, 'info');
                } else {
                    addLog(`Ouro insuficiente para purificar a maldição (${cost} Ouro).`, 'error');
                }
            },
            pledgeDeity: (deityId: string | null) => {
                setPatronDeity(deityId);
                setDeityLevel(1);
                setDeityFavor(0);
                setDeityEnergy(0);
                if (deityId) {
                    const DEITIES_MOCK = [
                        { id: 'aurelius', name: 'Aurelius, o Pai do Sol' },
                        { id: 'tenebris', name: 'Tenebris, o Tecelão do Vazio' },
                        { id: 'gaya', name: 'Gaya, a Matriarca da Terra' }
                    ];
                    const d = DEITIES_MOCK.find(x => x.id === deityId);
                    addLog(`🏛️ Sua guilda se consagrou a ${d ? d.name : deityId}!`, 'success');
                } else {
                    addLog(`🏛️ Sua guilda renegou seu antigo deus padroeiro.`, 'info');
                }
            },
            offerToDeity: (offeringType: 'souls' | 'divinity' | 'high_tier_industry') => {
                let costMet = false;
                let gainedFavor = OFFERING_FAVOR;
                if (offeringType === 'souls' && stateRef.current.souls >= OFFERING_COST.souls) {
                    setSouls(s => s - OFFERING_COST.souls);
                    costMet = true;
                    addLog(`⛪ Você ofereceu 5000 Almas ao seu Deus Padroeiro!`, 'success');
                } else if (offeringType === 'divinity' && stateRef.current.divinity >= OFFERING_COST.divinity) {
                    setDivinity(d => d - OFFERING_COST.divinity);
                    costMet = true;
                    addLog(`⛪ Você ofereceu 100 de Divindade ao seu Deus Padroeiro!`, 'success');
                } else if (offeringType === 'high_tier_industry') {
                    if (canPayItems(stateRef.current.industryInventory, DEITY_OFFERING)) {
                        consumeIndustryItem(DEITY_OFFERING.itemId, DEITY_OFFERING.amount);
                        costMet = true;
                        setHasDonatedHighTierIndustry(true);
                        gainedFavor = 2000;
                        addLog(`⛪ Você ofereceu ${DEITY_OFFERING.amount} Unidades de Processamento ao seu Deus Padroeiro! +25% de aceleração de favor permanente desbloqueada!`, 'success');
                    } else {
                        addLog(`Faltam Unidades de Processamento para a oferenda (${DEITY_OFFERING.amount}).`, 'error');
                    }
                } else {
                    addLog(`Recursos insuficientes para a oferenda.`, 'error');
                }

                if (costMet) {
                    const currentLevel = stateRef.current.deityLevel;
                    const currentFavor = stateRef.current.deityFavor;
                    const favorBonus = stateRef.current.hasDonatedHighTierIndustry ? 1.25 : 1.00;
                    const next = applyFavor(currentLevel, currentFavor, Math.floor(gainedFavor * favorBonus));
                    if (next.level > currentLevel) {
                        setDeityLevel(next.level);
                        addLog(`✨ O favor de seu Deus aumentou! Nível do Padroeiro subiu para ${next.level}!`, 'achievement');
                    }
                    setDeityFavor(next.favor);
                }
            },
            purifyRelic: () => {
                if (stateRef.current.unpurifiedRelics >= 1) {
                    setUnpurifiedRelics(r => r - 1);
                    const perks = ['rift_perk_gold', 'rift_perk_speed', 'rift_perk_shield'];
                    const lockedPerks = perks.filter(p => !stateRef.current.unlockedRiftPerks.includes(p));
                    
                    if (lockedPerks.length > 0) {
                        const unlocked = lockedPerks[Math.floor(Math.random() * lockedPerks.length)];
                        setUnlockedRiftPerks(prev => [...prev, unlocked]);
                        const perkNames: Record<string, string> = {
                            rift_perk_gold: 'Bolsa de Provisões Cósmica (+20 Ouro Inicial)',
                            rift_perk_speed: 'Propulsor Espacial Célere (+3 Velocidade Inicial)',
                            rift_perk_shield: 'Escudo Defletor Estelar (+15 HP Inicial)'
                        };
                        addLog(`🔮 Purificação Concluída! Você obteve o perk: ${perkNames[unlocked] || unlocked}`, 'success');
                    } else {
                        setSouls(s => s + 1000);
                        addLog(`🔮 Purificação Concluída! Todos os perks já foram desbloqueados. Concedido +1000 Almas!`, 'success');
                    }
                } else {
                    addLog(`Nenhuma Relíquia Não Purificada disponível!`, 'error');
                }
            },
            convertSeasonalFish: () => {
                const seasonalFish = stateRef.current.items.filter(item => item.id === 'seasonal_fish' || item.name === 'Peixe Sazonal');
                if (seasonalFish.length > 0) {
                    const count = seasonalFish.length;
                    setItems(prev => prev.filter(item => item.id !== 'seasonal_fish' && item.name !== 'Peixe Sazonal'));
                    setSouls(s => s + count * 500);
                    addLog(`🎣 Convertido ${count} Peixe(s) Sazonal(is) em ${count * 500} Almas!`, 'success');
                } else {
                    addLog(`Nenhum Peixe Sazonal no inventário!`, 'error');
                }
            },
            enshrineHero: (slotIndex: number, heroId: string | null) => {
                if (heroId) {
                    const hero = stateRef.current.heroes.find(h => h.id === heroId);
                    if (!hero || !hero.isAwakened) {
                        addLog(`Apenas heróis Despertados podem ser consagrados no Panteão!`, 'error');
                        return;
                    }
                }
                setMonuments(prev => {
                    const next = [...prev];
                    if (heroId) {
                        const existingIndex = prev.indexOf(heroId);
                        if (existingIndex !== -1 && existingIndex !== slotIndex) {
                            next[existingIndex] = null;
                        }
                    }
                    next[slotIndex] = heroId;
                    return next;
                });
                if (heroId) {
                    const hero = stateRef.current.heroes.find(h => h.id === heroId);
                    addLog(`🏛️ ${hero ? hero.name : 'Herói'} consagrado no Panteão da Eternidade!`, 'success');
                } else {
                    addLog(`🏛️ Estátua removida do Panteão.`, 'info');
                }
            },
            dismissEvent: () => setActiveEvent(null),
            buyMasteryUpgrade: (type: keyof import('../engine/types').DungeonMastery) => {
                const cost = getMasteryCost(stateRef.current.dungeonMastery[type]);
                if ((stateRef.current.resources.dungeonTokens || 0) >= cost) {
                    setResources(r => ({ ...r, dungeonTokens: (r.dungeonTokens || 0) - cost }));
                    setDungeonMastery(prev => ({ ...prev, [type]: prev[type] + 1 }));
                }
            },
            assignHero: (id: string, assignment?: Hero['assignment']) => {
                const h = stateRef.current.heroes.find(x => x.id === id);
                if (h && h.curses?.includes('abyss') && h.assignment === 'combat') {
                    addLog(`${h.name} está preso pelas Correntes do Abismo e não pode deixar o combate!`, 'error');
                    return;
                }
                setHeroes(p => p.map(h => {
                    if (h.id === id) {
                        if (assignment) {
                            return { ...h, assignment };
                        }
                        return { ...h, assignment: h.assignment === 'combat' ? 'none' : 'combat' };
                    }
                    return h;
                }));
            },
            manualAttack: () => {
                const dmg = Math.max(1, Math.floor(stateRef.current.partyPower * 0.05 * permanentRef.current.clickDamage)); // 5% of party power per click

                // Track click stat
                setGameStats(s => ({ ...s, clicks: (s.clicks || 0) + 1, totalDamageDealt: (s.totalDamageDealt || 0) + dmg }));

                // Add click damage to dps accumulator
                damageAccumulator.current += dmg;

                // Deal damage (will be processed on next tick or instantly depending on HP)
                if (stateRef.current.tower.active) {
                    world.setTowerBoss(p => ({ ...p, stats: { ...p.stats, hp: p.stats.hp - dmg } }));
                } else {
                    setBoss(p => ({ ...p, stats: { ...p.stats, hp: p.stats.hp - dmg } }));
                }

                // Visual feedback sound (optional)
                // soundManager.playHit();
            },
            collectRelic: (relic: AncientRelic) => {
                setTown(prev => {
                    const existing = prev.relics.find(r => r.id === relic.id);
                    let newRelics;
                    if (existing) {
                        newRelics = prev.relics.map(r => r.id === relic.id ? { ...r, count: (r.count || 0) + 1 } : r);
                    } else {
                        newRelics = [...prev.relics, { ...relic, count: 1 }];
                    }
                    return { ...prev, relics: newRelics, prosperity: prev.prosperity + 10 };
                });
                addLog(`Relíquia Antiga instalada: ${relic.name}!`, 'success');
            },
            buyRelic: (relicId: string) => {
                const relic = CHAMBER_RELICS.find(r => r.id === relicId);
                if (!relic) return;
                if (stateRef.current.ownedRelics.includes(relicId)) return;

                if (relic.currency === 'gold') {
                    if (stateRef.current.gold >= relic.cost) {
                        setGold(g => g - relic.cost);
                    } else {
                        addLog(`Gold insuficiente para comprar ${relic.name}!`, 'danger');
                        return;
                    }
                } else if (relic.currency === 'souls') {
                    if (stateRef.current.souls >= relic.cost) {
                        setSouls(s => s - relic.cost);
                    } else {
                        addLog(`Almas insuficientes para comprar ${relic.name}!`, 'danger');
                        return;
                    }
                } else if (relic.currency === 'voidMatter') {
                    if (stateRef.current.voidMatter >= relic.cost) {
                        setVoidMatter(v => v - relic.cost);
                    } else {
                        addLog(`Matéria do Vazio insuficiente para comprar ${relic.name}!`, 'danger');
                        return;
                    }
                }

                setOwnedRelics(prev => [...prev, relicId]);
                addLog(`Relíquia desbloqueada: ${relic.name}!`, 'success');
            },
            equipRelic: (relicId: string, slotIndex: number) => {
                if (!stateRef.current.ownedRelics.includes(relicId)) return;
                setEquippedRelics(prev => {
                    const next = [...prev];
                    while (next.length <= slotIndex) {
                        next.push('');
                    }
                    const existingIndex = next.indexOf(relicId);
                    if (existingIndex !== -1) {
                        next[existingIndex] = '';
                    }
                    next[slotIndex] = relicId;
                    return next;
                });
                const relic = CHAMBER_RELICS.find(r => r.id === relicId);
                addLog(`Relíquia equipada no Slot ${slotIndex + 1}: ${relic ? relic.name : relicId}`, 'success');
            },
            unequipRelic: (slotIndex: number) => {
                setEquippedRelics(prev => {
                    const next = [...prev];
                    if (slotIndex < next.length) {
                        const relicId = next[slotIndex];
                        next[slotIndex] = '';
                        const relic = CHAMBER_RELICS.find(r => r.id === relicId);
                        addLog(`Relíquia removida do Slot ${slotIndex + 1}: ${relic ? relic.name : relicId}`, 'info');
                    }
                    return next;
                });
            },
            upgradeResonance: (element: ElementType) => {
                const level = stateRef.current.elementalResonance?.[element] || 0;
                const cost = Math.floor(10 * Math.pow(1.5, level));
                const essence = stateRef.current.elementalEssences?.[element] || 0;

                if (essence >= cost) {
                    setElementalEssences(prevEss => ({
                        ...prevEss,
                        [element]: prevEss[element] - cost
                    }));
                    setElementalResonance(prevRes => ({
                        ...prevRes,
                        [element]: level + 1
                    }));
                    addLog(`🏛️ Ressonância Elemental de ${element} melhorada para Nível ${level + 1}!`, 'success');
                } else {
                    addLog(`Essência de ${element} insuficiente!`, 'danger');
                }
            },
            startBossRush: () => {
                addLog("Boss Rush não está disponível nesta versão.", "info");
            },
            infuseItemWithVoid: (itemId: string, useInjector?: boolean) => {
                if (stateRef.current.voidMatter < 50) {
                    addLog("Matéria do Vazio insuficiente!", "danger");
                    return;
                }
                if (useInjector && !canPayItems(stateRef.current.industryInventory, VOID_STABILIZER_COST)) {
                    addLog("Circuitos Avançados insuficientes para estabilizar a infusão!", "danger");
                    return;
                }
                const affixes = [
                    { id: 'void_execute', name: 'Toque Abissal', stat: 'execute', value: 0.1 },
                    { id: 'void_lifesteal', name: 'Dreno de Vácuo', stat: 'lifesteal', value: 0.025 },
                    { id: 'void_damage', name: 'Entropia', stat: 'damage', value: 0.2 },
                    { id: 'void_dodge', name: 'Dobra Espacial', stat: 'dodge', value: 0.12 },
                    { id: 'void_crit_dmg', name: 'Pacto Sombrio', stat: 'crit_dmg', value: 0.35 }
                ];
                
                const filteredAffixes = useInjector
                    ? affixes.filter(a => a.id !== 'void_damage' && a.id !== 'void_crit_dmg')
                    : affixes;

                const randomAffix = filteredAffixes[Math.floor(Math.random() * filteredAffixes.length)];
                
                setItems(prevItems => {
                    const exists = prevItems.some(i => i.id === itemId);
                    if (!exists) return prevItems;
                    
                    setVoidMatter(v => v - 50);

                    if (useInjector) {
                        consumeIndustryItem(VOID_STABILIZER_COST.itemId, VOID_STABILIZER_COST.amount);
                    }

                    return prevItems.map(item => {
                        if (item.id === itemId) {
                            addLog(`🌌 Item ${item.name} infundido com ${randomAffix.name}!`, 'achievement');
                            return {
                                ...item,
                                voidAffix: randomAffix
                            };
                        }
                        return item;
                    });
                });
            },
            sellOre: townEconomy.sellOre,
            fuseMechanizedCards: () => {
                if (mechanizedCardsFused) {
                    addLog("Cartas mecanizadas já foram fundidas!", "info");
                    return;
                }
                if (!canPayItems(stateRef.current.industryInventory, CARD_FUSION_COST)) {
                    addLog("Unidades de Processamento insuficientes para fusão!", "danger");
                    return;
                }
                consumeIndustryItem(CARD_FUSION_COST.itemId, CARD_FUSION_COST.amount);
                setMechanizedCardsFused(true);
                addLog("🏆 Fusão de cartas mecanizadas concluída! Modificador permanente de +10% de HP ativado.", "achievement");
            }
        };
        return baseActions as any as GameActions;
    }, [petsState.setPets, guildState.setGuild, guildState.foundGuild, guildState.renameGuild, guildState.learnTechnique, guildState.recordVictory, guildState.recruitFighters, guildState.setChampionRole, guildState.contributeGuild, guildState.upgradeMonument, galaxyState.setTerritories, galaxyState.setSpaceship, galaxyState.setGalaxy, galaxyState.attackSector, galaxyState.upgradeSpaceship, world.setTower, world.setTowerBoss, world.setWeather, world.setWeatherTimer, world.enterDungeon, world.descendDungeon, world.exitDungeon, world.moveDungeon, world.enterRift, world.exitRift, world.startRift, world.selectBlessing, world.resolveRiftEvent, world.saveFormation, world.loadFormation, world.deleteFormation, world.setDungeonActive, voidGuardian.startChallenge, worldBossState.attackWorldBoss, worldBossState.claimReward, backrooms.researchTech, backrooms.setBackroomsResources, addLog, setIsSoundOn, setGameSpeed, setHeroes, setGold, setSouls, setTalents, setDivinity, setConstellations, setArtifacts, setClassMastery, setStarlightUpgrades, setStarlight, setPrestigeNodes, setTownVisited, setTown, setMarketStock, setArenaOpponents, setArenaRank, setGlory, setGuildQueue, setFakePlayers, setCurrentTutorialIndex, setActiveEvent, setDailyLoginClaimed, setDailyQuests, setLastDailyReset, setVoidActive, setVoidTimer, setRaidActive, setRaidTimer, setMonuments, setDungeonMastery, setTheme, setAutoSellRarity, setOfflineGains, ownedRelics, equippedRelics, elementalResonance, elementalEssences, voidMatter, finalIndustryInventory, setIndustryState, setLastStarForgeResetDate, setStarForgeDailyUses, mechanizedCardsFused, isWorldBossModalActive, backrooms.backroomsUnlockedTechs]);

    /** Alguns lugares guardam uma relíquia para quem os conquista */
    const collectTerritoryRelic = (territoryName: string) => {
        const relicId = territoryName.includes('Fortaleza de Ferro') ? 'relic_banner' : territoryName.includes('Acampamento Titã') ? 'relic_gear' : null;
        const relic = ANCIENT_RELICS.find(r => r.id === relicId);
        if (relic) ACTIONS.collectRelic(relic);
    };
    const { guildExpedition, setGuildExpedition, toggleGuildExpedition } = useGuildExpedition({
        territories: galaxyState.territories, setTerritories: galaxyState.setTerritories, partyPower, guild: guildState.guild,
        isInBattle: () => mobaWarRef.current?.battleActive === true,
        gainGuildXp: guildState.gainGuildXp, recordVictory: guildState.recordVictory,
        onConquer: territory => collectTerritoryRelic(territory.name), addLog
    });
    useEffect(() => { officeActionsRef.current = ACTIONS; }, [ACTIONS]);

    // CORE LOOP: o relógio é único e nunca reinicia; o corpo do tick é renovado a cada render,
    // então prédios, técnicas e bônus comprados no meio da luta valem no tick seguinte.
    const runTickRef = useRef<() => number>(() => 1000);
    useEffect(() => {
        runTickRef.current = () => {
            // Daily reset for StarForge
            const todayStr = new Date().toDateString();
            if (stateRef.current.lastStarForgeResetDate !== todayStr) {
                setLastStarForgeResetDate(todayStr);
                setStarForgeDailyUses(0);
            }

            const { souls, talents, constellations, artifacts, cards, achievements, pets, activeSynergies, boss, ultimateCharge, gold, gameSpeed, galaxyDamageMult, artifactMultipliers, tower, towerBoss } = stateRef.current;
            const hasCombat = activeHeroes.length > 0 || tower.active;
            let res: { totalDmg: number; damageSources?: DamageSources; events: any[]; updatedHeroes: any[]; freezeBossDuration?: number; healOverTime?: { turnsRemaining: number; healPerTurn: number } } = { totalDmg: 0, events: [], updatedHeroes: [] };
            let bossDefeated = false;

            const monumentMults = getMonumentMultipliers();
            const combatHeroes = combatRef.current.heroes;
            const { cursedRelics, petGenomes } = combatRef.current.fusionInputs;
            const { maxHpMult: curseHpMult, naturalRegenMult } = resolveCursedCombatProfile(cursedRelics);
            const getHpCap = (h: Hero) => Math.max(1, Math.floor((h.stats.maxHp || 100) * curseHpMult * permanentBonuses.hp * (1 + getMasteryBonuses(h.class, classMastery).maxHp)));

            const globalMods = calculateGlobalModifiers({
                heroes,
                activeSynergies: activeSynergies as any,
                buildings,
                items,
                highestRiftFloor: gameStats.highestRiftFloor || 0,
                diceLuckUntil,
                cosmicDust,
                industryInventory: finalIndustryInventory,
                factoryPerks,
                starlightUpgrades,
                dungeonFirstTickBuff,
                backroomsFloor: stateRef.current.backroomsFloor,
                isBackroomsUnlocked: stateRef.current.backroomsFloor > 1 || stateRef.current.backroomsUnlockedTechs.includes('meg_outpost'),
                patronDeity: stateRef.current.patronDeity,
                starForgeDailyUses: stateRef.current.starForgeDailyUses,
                // ── 5ª Camada ────────────────────────────────────────────────
                voidMatter,
                voidOvergrowthActive: stateRef.current.voidOvergrowthActive,
                runes,
                deityFavor,
                isWorldBossAlive: !!(worldBossState.worldBoss && !worldBossState.worldBoss.isDead),
                // ── 6ª Camada ────────────────────────────────────────────────
                mechanizedCardsFused,
                isWorldBossModalActive,
                ...combatRef.current.fusionInputs,
                // ── Soft Bridges (Onda 2) ────────────────────────────────────
                weather: stateRef.current.weather,
                monsterKills: stateRef.current.monsterKills,
                cards: stateRef.current.cards,
                museumItems: stateRef.current.items,
                relicsCount: (stateRef.current.town?.relics || []).length,
                arenaGlory: stateRef.current.glory,
                arenaRank: stateRef.current.arenaRank,
                restingHeroesCount: (stateRef.current.heroes || []).filter(h => h.assignment === 'campfire').length,
                liminalDefenseBonus: automationRef.current.liminalMarket?.state?.guildDefenseBonus ?? 0,
                ownedTerritoriesCount: (stateRef.current.territories || []).filter(t => t.owner === 'player').length,
                teamMorale: stateRef.current.teamMorale,
            });


            const isTower = tower.active;
            let targetBoss = isTower ? towerBoss : boss;

            // Sync check: Ensure tower boss stats match the current floor, resolving loaded discrepancies.
            if (isTower && towerBoss.level !== tower.floor) {
                const correctedBoss = getNextBoss(tower.floor, 'tower');
                correctedBoss.id = `tower-${tower.floor}`;
                world.setTowerBoss(correctedBoss);
                targetBoss = correctedBoss;
            }

            // VOID BOSS EMOJI FIX
            if (voidActive && !isTower) {
                targetBoss = {
                    ...targetBoss,
                    name: "Entidade Galáctica",
                    emoji: "🌌"
                };
            }

            const currentBoss = { ...targetBoss };
            const dicePerfectWinMult = stateRef.current.dicePerfectWinUntil && Date.now() < stateRef.current.dicePerfectWinUntil ? 1.25 : 1.0;
            const steamEngineMult = backrooms.backroomsUnlockedTechs.includes('steam_engine') ? 1.15 : 1.0;
            const cleanFusionMult = backrooms.backroomsUnlockedTechs.includes('clean_fusion') ? 1.20 : 1.0;
            const resonanceGoldMult = 1 + (elementalResonance.neutral || 0) * 0.015;
            const finalGoldMult = permanentBonuses.gold * festivalMult('gold') * (1 + (galaxyState.galaxyBuffs.goldMult || 0)) * dicePerfectWinMult * monumentMults.gold * steamEngineMult * cleanFusionMult * resonanceGoldMult * (1 + globalMods.combat.fusion.bossGoldBonus) * worldLeagueBuffsRef.current.goldMult;
            const resonanceXpMult = 1 + (elementalResonance.neutral || 0) * 0.015;
            const finalXpMult = permanentBonuses.xp * festivalMult('xp') * (1 + (galaxyState.galaxyBuffs.xpMult || 0)) * cleanFusionMult * resonanceXpMult * worldLeagueBuffsRef.current.xpMult;
            const moraleXpMult = 0.5 + (teamMorale / 100) * 0.7;

            const windmillsMult = backrooms.backroomsUnlockedTechs.includes('windmills') ? 1.05 : 1.0;
            const effectiveGameSpeed = gameSpeed * (equippedRelics.includes('relic_hourglass') ? 1.10 : 1.0);
            let attackSpeedBonusSum = (activeSynergies || []).filter(s => s.type === 'attackSpeed').reduce((acc, s) => acc + s.value, 0) + (elementalResonance.nature || 0) * 0.02 + permanentBonuses.attackSpeed;
            if (isMiningFrenzy) {
                attackSpeedBonusSum += 0.10;
            }
            const tick = Math.max(100, (1000 / (effectiveGameSpeed * windmillsMult)) * (1 - attackSpeedBonusSum));

            if (shouldSummonTavern(gold, starlightUpgrades)) ACTIONS.summonTavernLine(1);

            // Passive recovery of team morale (campfire/combat fatigue removed)
            const moraleRecovery = 0.15;
            if (stateRef.current.teamMorale < 100) {
                setTeamMorale(prev => Math.min(100, prev + moraleRecovery));
            }

            if (hasCombat) {
            // Accumulate bond XP for combat partners
            const livingCombatants = stateRef.current.heroes.filter(h => h.assignment === 'combat');
            if (livingCombatants.length >= 2) {
                let anyLevelUp = false;
                for (let i = 0; i < livingCombatants.length; i++) {
                    for (let j = i + 1; j < livingCombatants.length; j++) {
                        const id1 = livingCombatants[i].id;
                        const id2 = livingCombatants[j].id;
                        const key = [id1, id2].sort().join('-');

                        const current = heroBonds[key] || { xp: 0, level: 1, type: 'comrades' };
                        if (current.level >= 3) continue;

                        bondXpAccumulatorRef.current[key] = (bondXpAccumulatorRef.current[key] || 0) + 1;
                        const accumulatedXp = current.xp + bondXpAccumulatorRef.current[key];
                        const maxXP = current.level === 2 ? 300 : 100;
                        if (accumulatedXp >= maxXP) {
                            anyLevelUp = true;
                        }
                    }
                }

                bondTicksRef.current += 1;

                if (anyLevelUp || bondTicksRef.current >= 10) {
                    setHeroBonds(prev => {
                        const next = { ...prev };
                        let updated = false;

                        Object.entries(bondXpAccumulatorRef.current).forEach(([key, accumulatedXp]) => {
                            if (accumulatedXp <= 0) return;
                            const current = next[key] || { xp: 0, level: 1, type: 'comrades' };
                            if (current.level >= 3) return;

                            let nextXp = current.xp + accumulatedXp;
                            let nextLvl = current.level;
                            let maxXP = nextLvl === 2 ? 300 : 100;

                            while (nextXp >= maxXP && nextLvl < 3) {
                                nextXp -= maxXP;
                                nextLvl++;
                                if (nextLvl === 2) {
                                    const types: ('comrades' | 'rivals' | 'soulmates')[] = ['comrades', 'rivals', 'soulmates'];
                                    current.type = types[Math.floor(Math.random() * types.length)];
                                }
                                const [id1, id2] = key.split('-');
                                const h1 = stateRef.current.heroes.find(h => h.id === id1);
                                const h2 = stateRef.current.heroes.find(h => h.id === id2);
                                const name1 = h1 ? h1.name : "Herói 1";
                                const name2 = h2 ? h2.name : "Herói 2";
                                addLog(`💞 O vínculo entre ${name1} e ${name2} subiu para o Nível ${nextLvl}!`, 'achievement');
                                maxXP = nextLvl === 2 ? 300 : 100;
                            }

                            next[key] = { xp: nextXp, level: nextLvl, type: current.type };
                            updated = true;
                        });

                        return updated ? next : prev;
                    });

                    bondXpAccumulatorRef.current = {};
                    bondTicksRef.current = 0;
                }
            }

            const voidExecuteCount = items.filter(item => item.voidAffix?.id === 'void_execute').length;
            const voidDodgeCount = items.filter(item => item.voidAffix?.id === 'void_dodge').length;
            const voidLifestealCount = items.filter(item => item.voidAffix?.id === 'void_lifesteal').length;
            const voidDamageCount = items.filter(item => item.voidAffix?.id === 'void_damage').length;

            if (voidDamageCount > 0 && !targetBoss.isDead) {
                setHeroes(prev => prev.map(h => {
                    if (h.assignment === 'combat' && h.unlocked && !h.isDead) {
                        const selfDmg = Math.max(1, Math.floor(h.stats.maxHp * 0.01 * voidDamageCount));
                        const newHp = Math.max(1, (h.stats.hp ?? h.stats.maxHp) - selfDmg);
                        return { ...h, stats: { ...h.stats, hp: newHp } };
                    }
                    return h;
                }));
            }

            const moraleDamageMult = 0.5 + (teamMorale / 100) * 0.6;
            const fireResMult = 1 + (elementalResonance.fire || 0) * 0.025;
            const entropyDmgMult = 1 + voidDamageCount * 0.20;
            const legacyMult = calculateDamageMultiplier(lifetimeSoulsRef.current, talents, constellations, artifacts, targetBoss, cards, achievements, pets, galaxyDamageMult);
            const { avatar } = globalMods.combat;
            const totalDmgMult = legacyMult * artifactMultipliers.damage * moraleDamageMult * monumentMults.attack * fireResMult * entropyDmgMult * (1 + avatar.attackBonus) * permanentAttackMult * worldLeagueBuffsRef.current.damageMult * arsenalRef.current.damageMult;
            
            // Cópias: os bônus abaixo são somados no próprio objeto
            const synergiesForCombat = activeSynergies.map(s => ({ ...s }));
            if (backrooms.backroomsUnlockedTechs.includes('quantum_computing')) {
                const existingIndex = synergiesForCombat.findIndex(s => s.type === 'crit_dmg');
                if (existingIndex !== -1) {
                    synergiesForCombat[existingIndex] = {
                        ...synergiesForCombat[existingIndex],
                        value: synergiesForCombat[existingIndex].value + 0.25
                    };
                } else {
                    synergiesForCombat.push({ type: 'crit_dmg', value: 0.25 } as any);
                }
            }

            if (permanentBonuses.critDamage > 0) {
                const idx = synergiesForCombat.findIndex(s => s.type === 'crit_dmg');
                if (idx !== -1) synergiesForCombat[idx].value += permanentBonuses.critDamage;
                else synergiesForCombat.push({ type: 'crit_dmg', value: permanentBonuses.critDamage } as any);
            }

            // Nature speed resonance
            const natureSpeed = (elementalResonance.nature || 0) * 0.02;
            if (natureSpeed > 0) {
                const idx = synergiesForCombat.findIndex(s => s.type === 'attackSpeed');
                if (idx !== -1) synergiesForCombat[idx].value += natureSpeed;
                else synergiesForCombat.push({ type: 'attackSpeed', value: natureSpeed } as any);
            }

            // Light lifesteal resonance + Void lifesteal
            const lifestealBonus = (elementalResonance.light || 0) * 0.01 + voidLifestealCount * 0.025;
            if (lifestealBonus > 0) {
                const idx = synergiesForCombat.findIndex(s => s.type === 'vampirism');
                if (idx !== -1) synergiesForCombat[idx].value += lifestealBonus;
                else synergiesForCombat.push({ type: 'vampirism', value: lifestealBonus } as any);
            }

            // Dark crit damage resonance
            const darkCritDmg = (elementalResonance.dark || 0) * 0.02;
            if (darkCritDmg > 0) {
                const idx = synergiesForCombat.findIndex(s => s.type === 'crit_dmg');
                if (idx !== -1) synergiesForCombat[idx].value += darkCritDmg;
                else synergiesForCombat.push({ type: 'crit_dmg', value: darkCritDmg } as any);
            }

            // Void dodge
            if (voidDodgeCount > 0) {
                synergiesForCombat.push({ type: 'void_dodge', value: voidDodgeCount * 0.12 } as any);
            }

            // Void execute
            if (voidExecuteCount > 0) {
                synergiesForCombat.push({ type: 'void_execute', value: voidExecuteCount } as any);
            }

            // globalMods already calculated at start of runTick

            const hasReactionActive = synergiesForCombat.some(s =>
                (s.id === 'reaction_burn' || s.id === 'reaction_freeze') && s.isActive !== false
            );

            const activeGlobalSynergyIds = [...globalSynergies.map(s => s.id), ...globalMods.activeSynergyIds];
            if (globalMods.combat.dungeonFirstTickBonus && hasReactionActive) {
                activeGlobalSynergyIds.push('overcharged_ammo_buff');
                setDungeonFirstTickBuff(false);
            }

            const isBackroomsUnlocked = backrooms.backroomsUnlockedTechs.includes('meg_outpost') || backrooms.backroomsFloor > 1;
            // HP base / teto: equipamentos aumentam o máximo, mas a cura só preenche a barra base
            const vitalityByHero = Object.fromEntries(stateRef.current.activeHeroes.map(h => [
                h.id, Math.min(1, (h.stats.hp ?? h.stats.maxHp) / getHpCap(h))
            ]));
            const { keterGeneMult } = globalMods.doctrine;
            const combatPets = (pets || []).map(p => petGenomes[p.id]
                ? { ...p, stats: calculateSplicedStats(p.stats, petGenomes[p.id], keterGeneMult) }
                : p);
            const floorMutator = isTower ? ((targetBoss as { mutator?: TowerMutator }).mutator || getTowerFloorMutator(tower.floor)) : undefined;

            res = processCombatTurn(
                combatHeroes,
                targetBoss,
                totalDmgMult,
                0.1 + avatar.critChanceBonus + permanentBonuses.critChance + arsenalRef.current.critChance,
                ultimateCharge >= 100,
                combatPets,
                tick,
                1,
                synergiesForCombat,
                world.riftState.active ? (world.activeRift?.restriction || undefined) : undefined,
                floorMutator,
                world.weather,
                divinity,
                heroBonds,
                { ...monumentMults, defense: monumentMults.defense * (1 + avatar.defenseBonus) },
                stateRef.current.equippedRelics,
                activeGlobalSynergyIds,
                backrooms.backroomsFloor,
                isBackroomsUnlocked,
                globalMods.industry.divineSmiteHealExtension,
                arsenalRef.current.freezeImmune ? { ...globalMods.combat.fusion, freezeImmune: true } : globalMods.combat.fusion,
                vitalityByHero
            );
            
            if (res.freezeBossDuration && res.freezeBossDuration > 0) {
                setBossFrozenTimeRemaining(res.freezeBossDuration);
                bossFrozenTimeRemainingRef.current = res.freezeBossDuration;
            }

            damageAccumulator.current += res.totalDmg;

            // ── Fontes de Poder ──
            const synergyBonus = (type: string) => activeSynergies.find(s => s.type === type)?.value || 0;
            const vitalities = Object.values(vitalityByHero);
            const guildClassMult = combatHeroes.length > 0
                ? combatHeroes.reduce((sum, h) => sum + getGuildClassMult(guildState.guild, h.class), 0) / combatHeroes.length
                : 1;
            // Mesmo atributo que o combate usa: Magia para magos, Ataque para os demais
            const damageStatOf = new Map(combatHeroes.map(h => [h.id, getDamageStat(h.class, h.stats)]));
            powerFactorsRef.current = buildPowerFactors({
                heroAttack: stateRef.current.activeHeroes.reduce((sum, h) => sum + (h.stats[damageStatOf.get(h.id) ?? 'attack'] || 0), 0),
                gearAttack: combatHeroes.reduce((sum, h) => sum + (combatRef.current.itemStats[damageStatOf.get(h.id) ?? 'attack'] || 0), 0),
                synergies: { attackSpeed: synergyBonus('attackSpeed'), critDamage: synergyBonus('crit_dmg') },
                resonance: {
                    attackSpeed: natureSpeed,
                    critDamage: darkCritDmg + (backrooms.backroomsUnlockedTechs.includes('quantum_computing') ? 0.25 : 0),
                    damageMult: fireResMult
                },
                fusion: globalMods.combat.fusion,
                doctrine: globalMods.doctrine,
                vitality: vitalities.length > 0 ? vitalities.reduce((a, b) => a + b, 0) / vitalities.length : 1,
                critChance: 0.1,
                legacyMult,
                permanentMult: guildClassMult * permanentAttackMult * (1 + (0.1 + permanentBonuses.critChance) * (1 + permanentBonuses.critDamage)) / 1.1,
                arsenalMult: getArsenalPower(
                    arsenalRef.current, 0.1 + avatar.critChanceBonus + permanentBonuses.critChance,
                    synergiesForCombat.find(s => s.type === 'crit_dmg')?.value ?? 0
                ),
                artifactMult: artifactMultipliers.damage,
                monumentMult: monumentMults.attack,
                voidGearMult: entropyDmgMult,
                moraleMult: moraleDamageMult,
                divinity,
                avatar
            });
            const turnSources = res.damageSources;
            if (turnSources) {
                damageSourcesRef.current = smoothDamageSources(damageSourcesRef.current, turnSources);
            }

            // ── Sinergia 4: Combustível Residual (Combate ⇄ Automação Starlight) ──
            // Cada tick com reação elemental ativa (burn/freeze) gera Poeira Cósmica
            if (hasReactionActive && !targetBoss.isDead) {
                setCosmicDust(prev => prev + COSMIC_DUST_PER_REACTION_TICK);
            }

            if (stateRef.current.patronDeity && !targetBoss.isDead) {
                setDeityEnergy(prev => {
                    const next = prev + 1; // 1% charge per tick
                    if (next >= 100) {
                        const level = stateRef.current.deityLevel;
                        if (stateRef.current.patronDeity === 'aurelius') {
                            const avgAtk = activeHeroesWithBonusStats.length > 0
                                ? activeHeroesWithBonusStats.reduce((sum, h) => sum + h.stats.attack, 0) / activeHeroesWithBonusStats.length
                                : 20;
                            const activeSpellDmg = Math.floor(avgAtk * 50 * level);
                            damageAccumulator.current += activeSpellDmg;
                            addLog(`✨ Aurelius, o Pai do Sol conjura Meteoro Solar causando ${activeSpellDmg.toLocaleString()} de dano!`, 'success');
                        } else if (stateRef.current.patronDeity === 'tenebris') {
                            setHeroes(prevHeroes => prevHeroes.map(h => {
                                if (h.assignment === 'combat' && !h.isDead) {
                                    const healAmount = Math.floor(h.stats.maxHp * 0.3 * level);
                                    const newHp = Math.min(h.stats.maxHp, h.stats.hp + healAmount);
                                    return { ...h, stats: { ...h.stats, hp: newHp } };
                                }
                                return h;
                            }));
                            addLog(`🌌 Tenebris, o Tecelão do Vazio invoca Barreira Entrópica protegendo a equipe!`, 'success');
                        } else if (stateRef.current.patronDeity === 'gaya') {
                            setHeroes(prevHeroes => prevHeroes.map(h => {
                                if (h.assignment === 'combat' && !h.isDead) {
                                    return { ...h, stats: { ...h.stats, hp: h.stats.maxHp, mp: h.stats.maxMp } };
                                }
                                return h;
                            }));
                            addLog(`🌿 Gaya, a Matriarca da Terra canaliza Rejuvenescimento Telúrico restaurando toda a equipe!`, 'success');
                        }
                        return 0;
                    }
                    return next;
                });
            }

            if (res.events && res.events.length > 0) {
                setCombatEvents(prev => [...prev, ...res.events].slice(-5));
            }

            const petDpsBonus = (pets || []).filter(p => !p.assignment || p.assignment === 'combat').reduce((sum, pet) => sum + (pet.level * 5), 0);
            if (petDpsBonus > 0) damageAccumulator.current += petDpsBonus * (tick / 1000);

            const { nextCharge } = nextUltimateCharge(ultimateCharge, arsenalRef.current.ultimateMult);
            setUltimateCharge(nextCharge);

            bossDefeated = false;

            if (res.totalDmg >= currentBoss.stats.hp) {
                bossDefeated = true;
                trackProgress('boss_hunt', 1);

                // Aumenta a moral nas vitórias
                if (stateRef.current.teamMorale < 100) {
                    setTeamMorale(prev => Math.min(100, prev + 5));
                }

                const { goldGain, xpGain } = calculateBossRewards({
                    bossLevel: currentBoss.level,
                    finalGoldMult,
                    finalXpMult,
                    moraleXpMult,
                });

                // Combat pets gain XP alongside heroes when defeating monsters/bosses
                if (xpGain > 0) {
                    petsState.setPets(prev => awardCombatPetsXp(prev, xpGain).updatedPets);
                }

                setGold(g => g + goldGain);
                setGameStats(s => ({
                    ...s,
                    bossKills: (s.bossKills || 0) + 1,
                    totalKills: (s.totalKills || 0) + 1,
                    totalGoldEarned: (s.totalGoldEarned || 0) + goldGain
                }));

                if (Math.random() < permanentBonuses.soulDropChance) {
                    const drop = Math.max(1, Math.floor((1 + currentBoss.level / 20) * permanentBonuses.souls));
                    setSouls(s => s + drop);
                    addLog(`O Altar colheu ${drop} Alma(s) de ${currentBoss.name}.`, 'loot');
                }

                setMonsterKills(prev => ({ ...prev, [currentBoss.name]: (prev[currentBoss.name] || 0) + 1 }));

                // Increase variety and level
                if (isTower) {
                    const nextLevel = tower.floor + 1;
                    const nextBossData = getNextBoss(nextLevel, 'tower');
                    world.setTower(p => ({ ...p, floor: p.floor + 1, maxFloor: Math.max(p.maxFloor, p.floor + 1) }));
                    world.setTowerBoss({ ...nextBossData, id: `tower-${nextLevel}` });
                    addLog(`Torre Andar ${tower.floor} Concluído! Heróis ganharam ${xpGain} XP. Próximo: ${nextBossData.name}`, 'success');
                } else {
                    const nextLevel = currentBoss.level + 1;
                    const nextBossData = getNextBoss(nextLevel);
                    setBoss(p => ({ ...p, ...nextBossData }));
                    addLog(`Boss ${currentBoss.name} Derrotado! Heróis ganharam ${xpGain} XP. Próximo: ${nextBossData.name}`, 'success');
                }
                // Reset timer on boss kill (advance to next level)
                bossTimerRef.current = DEFAULT_BOSS_TIMER_SECONDS;
                setBossTimer(DEFAULT_BOSS_TIMER_SECONDS);

                // Award Class Mastery XP
                const combatClasses = new Set(activeHeroesWithBonusStats.map(h => getBaseClass(h.class)));
                combatClasses.forEach(cls => {
                    const masteryXP = Math.floor(currentBoss.level * 2);
                    setClassMastery(prev => {
                        const m = prev[cls] || { level: 1, xp: 0, maxXp: 100, points: 0, unlockedTalents: [] };
                        let newXP = m.xp + masteryXP;
                        let newLvl = m.level;
                        let newMaxXP = m.maxXp;
                        let newPoints = m.points;

                        while (newXP >= newMaxXP) {
                            newXP -= newMaxXP;
                            newLvl++;
                            newMaxXP = Math.floor(newMaxXP * 1.5);
                            newPoints++;
                            addLog(`Maestria de ${cls} subiu para o Nível ${newLvl}! +1 Ponto de Talento.`, 'achievement');
                        }

                        return { ...prev, [cls]: { ...m, level: newLvl, xp: newXP, maxXp: newMaxXP, points: newPoints } };
                    });
                });
            } else {
                // Tick the boss timer down proportionally to tick duration
                const timerDelta = tick / 1000;
                
                const isFrozen = bossFrozenTimeRemainingRef.current > 0;
                if (isFrozen) {
                    const nextFreeze = Math.max(0, bossFrozenTimeRemainingRef.current - timerDelta);
                    setBossFrozenTimeRemaining(nextFreeze);
                    bossFrozenTimeRemainingRef.current = nextFreeze;
                    
                    if (isTower) {
                        world.setTowerBoss(p => ({ ...p, stats: { ...p.stats, hp: p.stats.hp - res.totalDmg } }));
                    } else {
                        setBoss(p => ({ ...p, stats: { ...p.stats, hp: p.stats.hp - res.totalDmg } }));
                    }
                } else {
                    const newTimerVal = bossTimerRef.current - timerDelta * arsenalRef.current.bossTimerRate;

                    if (newTimerVal <= 0 && !isTower) {
                        // Timer expired — boss stays alive, just reset timer for a new attempt
                        bossTimerRef.current = 60;
                        setBossTimer(60);
                        addLog(`⏱️ Tentativa falhou! O ${currentBoss.name} ainda está vivo. Nova tentativa de 60s!`, 'danger');
                        // Still apply damage from this tick
                        setBoss(p => ({ ...p, stats: { ...p.stats, hp: p.stats.hp - res.totalDmg } }));
                    } else {
                        bossTimerRef.current = Math.max(0, newTimerVal);
                        setBossTimer(Math.ceil(bossTimerRef.current));
                        if (isTower) {
                            world.setTowerBoss(p => ({ ...p, stats: { ...p.stats, hp: p.stats.hp - res.totalDmg } }));
                        } else {
                            setBoss(p => ({ ...p, stats: { ...p.stats, hp: p.stats.hp - res.totalDmg } }));
                        }
                    }
                }
            }

            // Passive Raid Contribution (1% of total DMG)
            if (res.totalDmg > 0 && worldBossState.worldBoss && !worldBossState.worldBoss.isDead) {
                const passiveContribution = Math.floor(res.totalDmg * 0.01);
                if (passiveContribution > 0) {
                    worldBossState.attackWorldBoss(passiveContribution);
                }
            }

            if (bossDefeated && Math.random() < 0.4) {
                const lootItem = pickLoot(() => generateLoot(currentBoss.level), starlightUpgrades);
                if (shouldAutoSell(lootItem, autoSellRarity, starlightUpgrades)) setGold(g => g + getSellValue(lootItem));
                else addToInventory(lootItem);
            }
            }

            setHeroes(prev => {
                const miners = (prev || []).filter(h => h.assignment === 'mine');
                let mYield = processMining(miners);

                // Passive extraction from vacuum_siphon
                if (!mYield && backrooms.backroomsUnlockedTechs.includes('vacuum_siphon') && Math.random() < 0.15) {
                    const roll = Math.random();
                    if (roll < 0.10) {
                        mYield = { mithril: 1 };
                    } else if (roll < 0.40) {
                        mYield = { iron: 1 };
                    } else {
                        mYield = { copper: 1 };
                    }
                }

                if (mYield) {
                    let copperGain = mYield.copper || 0;
                    let ironGain = mYield.iron || 0;
                    let mithrilGain = mYield.mithril || 0;

                    if (backrooms.backroomsUnlockedTechs.includes('iron_metallurgy')) {
                        if (copperGain > 0 && Math.random() < 0.15) copperGain++;
                        if (ironGain > 0 && Math.random() < 0.15) ironGain++;
                    }

                    if (backrooms.backroomsUnlockedTechs.includes('large_mining')) {
                        if (copperGain > 0 && Math.random() < 0.25) copperGain++;
                        if (ironGain > 0 && Math.random() < 0.25) ironGain++;
                        if (mithrilGain > 0 && Math.random() < 0.25) mithrilGain++;
                    }

                    if (globalMods?.layer6?.doubleIronDrop) {
                        ironGain *= 2;
                    }

                    if (Math.random() < permanentBonuses.miningBonus) {
                        if (copperGain > 0) copperGain++;
                        else if (ironGain > 0) ironGain++;
                        else if (mithrilGain > 0) mithrilGain++;
                    }

                    if (copperGain > 0 || ironGain > 0 || mithrilGain > 0) {
                        setGameStats(s => ({ ...s, oreMined: (s.oreMined || 0) + copperGain + ironGain + mithrilGain }));
                        setResources(r => ({
                            ...r,
                            copper: r.copper + copperGain,
                            iron: r.iron + ironGain,
                            mithril: r.mithril + mithrilGain
                        }));
                    }
                }

                let changed = false;
                const combatHeroMap = new Map(res.updatedHeroes.map(h => [h.id, h]));
                const hpBeforeTurn = new Map(combatHeroes.map(h => [h.id, h.stats.hp]));
                const insanityBeforeTurn = new Map(combatHeroes.map(h => [h.id, h.insanity || 0]));
                const combatHeroList = prev.filter(oth => oth.assignment === 'combat');
                const rivalXpMults = new Map<string, number>();
                if (bossDefeated) {
                    combatHeroList.forEach(ch => {
                        let mult = finalXpMult;
                        combatHeroList.forEach(oth => {
                            if (oth.id !== ch.id) {
                                const key = ch.id < oth.id ? `${ch.id}-${oth.id}` : `${oth.id}-${ch.id}`;
                                const bond = heroBonds[key];
                                if (bond && bond.level >= 3 && bond.type === 'rivals') {
                                    mult *= 1.2;
                                }
                            }
                        });
                        rivalXpMults.set(ch.id, mult);
                    });
                }

                const nextHeroes = prev.map(oldHero => {
                    const combatHero = combatHeroMap.get(oldHero.id);
                    // CRITICAL: Always use oldHero (base truth) as the foundation.
                    // combatHero is transient / contains item bonuses and stale closure properties.
                    // O turno é aplicado como diferença, para não desfazer curas e danos registrados em paralelo.
                    const hpCap = combatHero ? getHpCap(oldHero) : (oldHero.stats.maxHp || 100);
                    const regenMult = (combatHero ? naturalRegenMult : 1) * permanentBonuses.regen;
                    const currentHp = oldHero.stats.hp ?? hpCap;
                    const turnHpDelta = combatHero ? (combatHero.stats?.hp ?? currentHp) - (hpBeforeTurn.get(oldHero.id) ?? currentHp) : 0;
                    let h: Hero = {
                        ...oldHero,
                        insanity: Math.max(0, (oldHero.insanity ?? 0) + (combatHero ? (combatHero.insanity ?? 0) - (insanityBeforeTurn.get(oldHero.id) ?? 0) : 0)),
                        isMutated: combatHero?.isMutated ?? oldHero.isMutated ?? false,
                        mutationType: combatHero?.mutationType ?? oldHero.mutationType,
                        skills: combatHero?.skills ?? oldHero.skills,
                        isDead: false, // Heroes are immortal
                        stats: {
                            ...oldHero.stats,
                            hp: bossDefeated
                                ? hpCap // Full heal on boss victory
                                : Math.max(1, Math.min(hpCap, currentHp + turnHpDelta + Math.ceil(hpCap * 0.05 * regenMult))) // 5% passive regen per tick
                        }
                    };

                    if (bossDefeated && combatHero) {
                        // Rivals bond: +20% XP
                        const xpMult = rivalXpMults.get(h.id) ?? finalXpMult;

                        const xpGain = Math.max(1, Math.floor(currentBoss.level * 10 * xpMult * moraleXpMult));
                        Object.assign(h, gainHeroXp(oldHero, xpGain));
                    }

                    const fatigueDelta = offices.workingIds.current.has(h.id) ? 0.1 : -1;
                    const prevFatigue = oldHero.fatigue || 0;
                    const newFatigue = Math.max(0, Math.min(100, prevFatigue + fatigueDelta));
                    h.fatigue = newFatigue;

                    // Auto-evolve if level >= 50 and prestige class is available
                    if (h.level >= 50 && (PRESTIGE_CLASSES as any)[h.class]) {
                        const nextClass = (PRESTIGE_CLASSES as any)[h.class];
                        h.class = nextClass;
                        h.level = 1;
                        h.xp = 0;
                        h.maxXp = 100;
                        addLog(`🚀 Evolução Automática: ${h.name} evoluiu para ${nextClass}!`, 'success');
                    }

                    // Auto-allocate stat points
                    if (h.statPoints > 0) {
                        h = autoAllocateHeroStats(h);
                    }

                    if (h.level !== oldHero.level || h.class !== oldHero.class || !h.passiveSkillTree) {
                        h = initOrUpdateHeroPassiveTree(h);
                    }

                    if (
                        h.xp !== oldHero.xp ||
                        h.level !== oldHero.level ||
                        h.statPoints !== oldHero.statPoints ||
                        h.insanity !== oldHero.insanity ||
                        h.isMutated !== oldHero.isMutated ||
                        h.fatigue !== oldHero.fatigue ||
                        h.stats.hp !== oldHero.stats.hp ||
                        h.class !== oldHero.class ||
                        h.skills !== oldHero.skills
                    ) {
                        changed = true;
                    }
                    return h;
                });


                return changed ? nextHeroes : prev;
            });

            // Global Automation Processing
            const automationMult = globalMods.doctrine.automationMult;
            const autoResult = Math.random() < automationMult
                ? processGlobalAutomation(gameStats, resources, activeExpeditions, equippedRelics)
                : { resources: {}, stats: {} };
            if (autoResult.resources && Object.values(autoResult.resources).some(v => v > 0)) {
                setResources(prev => {
                    const next = { ...prev };
                    Object.entries(autoResult.resources).forEach(([k, v]) => (next as any)[k] += v);
                    return next;
                });
            }

            // ── Sinergia 1 (Dredges): Coleta Passiva de Peixe ──
            if (globalMods.collection?.passiveFishPerHour > 0) {
                fishAccumulator.current += (globalMods.collection.passiveFishPerHour * (tick / 1000)) / 3600;
                if (fishAccumulator.current >= 1) {
                    const fishToGain = Math.floor(fishAccumulator.current);
                    fishAccumulator.current -= fishToGain;
                    setResources(prev => ({ ...prev, fish: (prev.fish || 0) + fishToGain }));
                    setGameStats(s => ({ ...s, fishCaught: (s.fishCaught || 0) + fishToGain }));
                    const species = rollFishSpecies();
                    if (species) addFishSpecies(species);
                    addLog(`🎣 Coletado ${fishToGain} peixe(s) passivamente pela pesca da fábrica!`, 'loot');
                }
            }

            // ── Sinergia Industrial 2: Automação Sacra (Favor Divino passivo) ──
            // Em combate o Templo rende um décimo; sem lutar, rende tudo.
            if (globalMods.industry?.divineFavorPerTick > 0) {
                favorAccumulator.current += globalMods.industry.divineFavorPerTick
                    * (hasDonatedHighTierIndustry ? 1.25 : 1.0) * (hasCombat ? 0.1 : 1);
            }
            if (favorAccumulator.current >= 1) {
                const favorGain = Math.floor(favorAccumulator.current);
                favorAccumulator.current -= favorGain;
                setDeityFavor(prev => {
                    const currentLevel = stateRef.current.deityLevel;
                    const next = applyFavor(currentLevel, prev, favorGain);
                    if (next.level > currentLevel) {
                        setDeityLevel(next.level);
                        addLog(`✨ O favor de seu Deus aumentou! Nível do Padroeiro subiu para ${next.level}!`, 'achievement');
                    }
                    return next.favor;
                });
            }

            // Collect all stats updates including combat damage
            const statsDelta = (Object.keys(autoResult.stats).length > 0) || (res.totalDmg > 0);
            if (statsDelta) {
                setGameStats(prev => {
                    let nextStats = { ...prev };
                    if (Object.keys(autoResult.stats).length > 0) {
                        nextStats = { ...nextStats, ...autoResult.stats };
                    }

                    // Track damage if we're attacking
                    if (res.totalDmg > 0) {
                        nextStats.totalDamageDealt = (nextStats.totalDamageDealt || 0) + res.totalDmg;
                    }

                    return nextStats;
                });
            }

            // Auto-awakening logic
            let goldDeduction = 0;
            let soulsDeduction = 0;
            const awakenedHeroIds: string[] = [];

            stateRef.current.heroes.forEach(h => {
                if (h.unlocked && h.level >= AWAKENING_MIN_LEVEL && !h.isAwakened) {
                    const currentGold = stateRef.current.gold - goldDeduction;
                    const currentSouls = stateRef.current.souls - soulsDeduction;
                    if (currentGold >= AWAKENING_GOLD_COST && currentSouls >= AWAKENING_SOULS_COST) {
                        goldDeduction += AWAKENING_GOLD_COST;
                        soulsDeduction += AWAKENING_SOULS_COST;
                        awakenedHeroIds.push(h.id);
                    }
                }
            });

            if (awakenedHeroIds.length > 0) {
                setGold(g => Math.max(0, g - goldDeduction));
                setSouls(s => Math.max(0, s - soulsDeduction));
                setHeroes(prev => prev.map(h => {
                    if (awakenedHeroIds.includes(h.id)) {
                        addLog(`☄️ LIMIT BREAK! ${h.name} alcançou o Despertar automaticamente! Seus atributos explodiram de poder!`, 'achievement');
                        soundManager.playLevelUp();
                        return initOrUpdateHeroPassiveTree({
                            ...h,
                            isAwakened: true,
                            awakeningTitle: 'Desperto',
                            awakenedAt: Date.now(),
                            level: Math.max(AWAKENING_MIN_LEVEL, h.level),
                            stats: {
                                ...h.stats,
                                maxHp: Math.floor(h.stats.maxHp * 1.5),
                                hp: Math.floor(h.stats.maxHp * 1.5),
                                attack: Math.floor(h.stats.attack * 1.5),
                                defense: Math.floor(h.stats.defense * 1.5),
                                magic: Math.floor(h.stats.magic * 1.5)
                            }
                        });

                    }
                    return h;
                }));
            }

            // Auto-feeding pets logic (only when enabled by player)
            if (stateRef.current.autoFeedPets && stateRef.current.pets && stateRef.current.pets.length > 0) {
                const currentGold = stateRef.current.gold - goldDeduction;
                const currentSouls = stateRef.current.souls - soulsDeduction;

                // Prioritize feeding with gold if gold > 1000
                if (currentGold > 1000) {
                    // Find pet with lowest level (and lowest XP to break ties)
                    let lowestPet = stateRef.current.pets[0];
                    for (let i = 1; i < stateRef.current.pets.length; i++) {
                        const p = stateRef.current.pets[i];
                        if (p.level < lowestPet.level || (p.level === lowestPet.level && p.xp < lowestPet.xp)) {
                            lowestPet = p;
                        }
                    }

                    // Deduct gold
                    setGold(g => Math.max(0, g - 100));

                    // Upgrade pet
                    petsState.setPets(prev => prev.map(p => {
                        if (p.id === lowestPet.id) {
                            let newXp = p.xp + 50;
                            let newLevel = p.level;
                            let newMaxXp = p.maxXp;
                            const newStats = p.stats ? { ...p.stats } : { attack: 0, hp: 0, maxHp: 0, mp: 0, maxMp: 0, defense: 0, magic: 0, speed: 0 };

                            while (newXp >= newMaxXp) {
                                newLevel++;
                                newXp -= newMaxXp;
                                newMaxXp = Math.floor(newMaxXp * 1.5);
                                newStats.attack = (newStats.attack || 0) + 1;
                                newStats.maxHp = (newStats.maxHp || 0) + 5;
                                newStats.hp = (newStats.hp || 0) + 5;
                                newStats.defense = (newStats.defense || 0) + 1;
                            }

                            return { ...p, level: newLevel, xp: newXp, maxXp: newMaxXp, stats: newStats };
                        }
                        return p;
                    }));
                } else if (currentSouls > 5000) {
                    // Feed with souls if gold is low but souls are high
                    let lowestPet = stateRef.current.pets[0];
                    for (let i = 1; i < stateRef.current.pets.length; i++) {
                        const p = stateRef.current.pets[i];
                        if (p.level < lowestPet.level || (p.level === lowestPet.level && p.xp < lowestPet.xp)) {
                            lowestPet = p;
                        }
                    }

                    // Deduct souls
                    setSouls(s => Math.max(0, s - 100));

                    // Upgrade pet
                    petsState.setPets(prev => prev.map(p => {
                        if (p.id === lowestPet.id) {
                            let newXp = p.xp + 150;
                            let newLevel = p.level;
                            let newMaxXp = p.maxXp;
                            const newStats = p.stats ? { ...p.stats } : { attack: 0, hp: 0, maxHp: 0, mp: 0, maxMp: 0, defense: 0, magic: 0, speed: 0 };

                            while (newXp >= newMaxXp) {
                                newLevel++;
                                newXp -= newMaxXp;
                                newMaxXp = Math.floor(newMaxXp * 1.5);
                                newStats.attack = (newStats.attack || 0) + 1;
                                newStats.maxHp = (newStats.maxHp || 0) + 5;
                                newStats.hp = (newStats.hp || 0) + 5;
                                newStats.defense = (newStats.defense || 0) + 1;
                            }

                            return { ...p, level: newLevel, xp: newXp, maxXp: newMaxXp, stats: newStats };
                        }
                        return p;
                    }));
                }
            }

            // Regular/Guild Expedition completion check
            const ongoingExpeditions = stateRef.current.activeExpeditions || [];
            if (ongoingExpeditions.length > 0) {
                const nowTimestamp = Date.now();
                const completedExpeditions: Expedition[] = [];
                const activeStill: Expedition[] = [];

                ongoingExpeditions.forEach(exp => {
                    const elapsed = nowTimestamp - (exp.startTime || 0);
                    const reduction = globalMods?.layer6?.expeditionTimeReduction || 0.0;
                    const effectiveDuration = exp.duration * (1 - reduction);
                    if (elapsed >= effectiveDuration * 1000) {
                        completedExpeditions.push(exp);
                    } else {
                        activeStill.push(exp);
                    }
                });

                if (completedExpeditions.length > 0) {
                    let heroesToFree: string[] = [];
                    const artifactsFound = new Set<string>();
                    completedExpeditions.forEach(exp => {
                        heroesToFree = [...heroesToFree, ...(exp.heroIds || [])];

                        // Siege Drones (Lvl 72): reward a random Rune + 5 riftFragments upon completion of Guild Expedition
                        if (exp.guild) {
                            const isBackroomsUnlocked = backrooms.backroomsFloor > 1 || backrooms.backroomsUnlockedTechs.includes('meg_outpost');
                            if (isBackroomsUnlocked && backrooms.backroomsFloor >= 72) {
                                setRiftFragments(rf => rf + 5);
                                
                                const statsPool: ('attack' | 'defense' | 'hp' | 'speed' | 'lifesteal')[] = ['attack', 'defense', 'hp', 'speed', 'lifesteal'];
                                const stat = statsPool[Math.floor(Math.random() * statsPool.length)];
                                const val = Math.floor(Math.random() * 5) + 5;
                                const emojiMap = { attack: '⚔️', defense: '🛡️', hp: '💚', speed: '⚡', lifesteal: '🩸' };
                                const newRune = {
                                    id: `rune-exp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                                    name: `Runa da Fenda (${stat})`,
                                    stat: stat === 'hp' ? 'hp' : stat,
                                    value: val,
                                    emoji: emojiMap[stat],
                                    rarity: 'rare' as const,
                                    description: `Aumenta ${stat} em +${val}`
                                };
                                setRunes(prevRunes => [...prevRunes, newRune]);
                                addLog(`🛸 Drones de Cerco: Encontrada uma ${newRune.name} e +5 Fragmentos de Fenda!`, 'success');
                            }
                        }

                        // Roll rewards
                        const rewards = claimExpeditionRewards(exp);

                        // Mascot bonus:
                        const petForExp = (stateRef.current.pets || []).find(p => p.assignment === 'expedition');
                        if (petForExp && (petForExp.rarity === 'chimera' || petForExp.chimera || petForExp.rarity === 'legendary')) {
                            // Boost reward chance: 40% chance to double the rewards or add extra Mithril / rare item!
                            if (Math.random() < 0.4) {
                                rewards.push({ type: 'mithril', amount: Math.floor(Math.random() * 2) + 2 });
                                addLog(`🎁 Bônus de Mascote de Expedição: ${petForExp.name} encontrou Mithril extra!`, 'achievement');
                            }
                            // Bonus item chance: 30% chance for a rare item if pet is Chimera
                            if ((petForExp.rarity === 'chimera' || petForExp.chimera) && Math.random() < 0.3) {
                                const bonusItem = generateLoot(exp.difficulty * 2);
                                setItems(prev => [...prev, bonusItem]);
                                addLog(`🎁 Bônus de Mascote Chimera: ${petForExp.name} desenterrou um item raro: ${bonusItem.name}!`, 'achievement');
                            }
                        }

                        // Apply rewards
                        let goldEarned = 0;
                        let xpEarned = 0;
                        let starFragmentsEarned = 0;

                        rewards.forEach(r => {
                            if (r.type === 'gold') {
                                goldEarned += r.amount;
                            } else if (r.type === 'xp') {
                                xpEarned += r.amount;
                            } else if (r.type === 'starFragments' || r.type === 'starfragments') {
                                starFragmentsEarned += r.amount;
                            } else if (r.type === 'artifact') {
                                const locked = stateRef.current.artifacts.filter(a => !a.unlocked && !artifactsFound.has(a.id));
                                const found = locked[Math.floor(Math.random() * locked.length)];
                                if (found) {
                                    artifactsFound.add(found.id);
                                    setArtifacts(prev => prev.map(a => a.id === found.id ? { ...a, unlocked: true } : a));
                                    addLog(`${found.emoji} Artefato encontrado: ${found.name}!`, 'achievement');
                                } else {
                                    // Coleção completa: o achado vira Mithril
                                    setResources(res => ({ ...res, mithril: (res.mithril || 0) + 5 * r.amount }));
                                }
                            } else if (r.type === 'mithril') {
                                setResources(res => ({ ...res, mithril: (res.mithril || 0) + r.amount }));
                            } else if (r.type === 'item') {
                                for (let k = 0; k < r.amount; k++) {
                                    setItems(prev => [...prev, generateLoot(exp.difficulty)]);
                                }
                            }
                        });

                        if (goldEarned > 0) setGold(g => g + goldEarned);
                        if (starFragmentsEarned > 0) setResources(res => ({ ...res, starFragments: (res.starFragments || 0) + starFragmentsEarned }));

                        // Give XP to heroes on this expedition
                        if (xpEarned > 0 && exp.heroIds && exp.heroIds.length > 0) {
                            setHeroes(prevHeroes => prevHeroes.map(h => {
                                if (exp.heroIds.includes(h.id)) {
                                    return { ...h, ...gainHeroXp(h, xpEarned) };
                                }
                                return h;
                            }));
                        }

                        addLog(`Expedição ${exp.name} concluída! Recompensas recebidas.`, 'success');
                    });

                    // Free heroes; quem já partiu em outra viagem continua fora
                    const stillAway = new Set(activeStill.flatMap(e => e.heroIds || []));
                    heroesToFree = heroesToFree.filter(id => !stillAway.has(id));
                    if (heroesToFree.length > 0) {
                        setHeroes(prev => prev.map(h => {
                            if (heroesToFree.includes(h.id) && h.assignment === 'expedition') {
                                return { ...h, assignment: 'none' };
                            }
                            return h;
                        }));
                    }

                    setActiveExpeditions(prev => prev.filter(e => !completedExpeditions.some(d => d.id === e.id && d.startTime === e.startTime)));
                }
            }

            // Fake Players (Bots) Simulation Tick
            const botsResult = tickFakePlayers(stateRef.current.fakePlayers, calculatedPartyPower);
            if (botsResult.updatedBots) {
                setFakePlayers(botsResult.updatedBots);
            }
            if (botsResult.logEntries && botsResult.logEntries.length > 0) {
                botsResult.logEntries.forEach(log => {
                    addLog(log.message, log.type as any);
                });
            }
            // Guild War MOBA + CTF Simulation Tick (every ~1 second)
            if (mobaWarRef.current?.battleActive) {
                const mobaNow = Date.now();
                const mobaLast = mobaWarRef.current.lastTickTime || 0;
                if (mobaNow - mobaLast >= 1000) {
                    const mobaResult = simulateGuildWarMobaTick(mobaWarRef.current, 1);
                    commitMobaWar(mobaResult);

                    // Check if battle just concluded
                    if (!mobaResult.battleActive && mobaResult.winner && mobaResult.mode === 'defense') {
                        finishDefense(mobaResult.winner === 'allied', mobaResult.territoryId);
                    } else if (!mobaResult.battleActive && mobaResult.winner) {
                        if (mobaResult.winner === 'allied') {
                            galaxyState.setTerritories((prev: any[]) => prev.map((pt: any) => pt.id === mobaResult.territoryId ? { ...pt, owner: 'player' } : pt));
                            const t = stateRef.current.territories.find((x: any) => x.id === mobaResult.territoryId);
                            // Vale a força do território no início do cerco: bombardear no meio da luta não muda o prêmio
                            const { gold: goldReward, guildXp: xpReward } = applyWarWeather(getSiegeReward(mobaResult.territoryDifficulty), stateRef.current.weather);
                            setGold(g => g + goldReward);
                            guildState.gainGuildXp(xpReward);
                            if (t) guildState.recordVictory(t.owner);
                            addLog(`👑 Vitória Épica no MOBA! Território ${mobaResult.territoryName} conquistado! +${formatNumber(goldReward)} Ouro, +${formatNumber(xpReward)} XP da Guilda!`, 'achievement');

                            collectTerritoryRelic(mobaResult.territoryName);
                        } else {
                            addLog(`💀 Derrota no confronto MOBA em ${mobaResult.territoryName}. A guilda rival manteve o controle.`, 'danger');
                        }
                    }
                }
            }

            // Limiar Simulation Tick
            backrooms.processBackroomsTick(1, globalSynergies.some(s => s.id === 'global_synergy_explorers'),
                toMegGuildStatus(guildState.guild, backrooms.foundEntrances));

            // Liminal Territory Yield & Instability Transflow (every 5 seconds)
            const liminalTickNow = Date.now();
            if (!lastLiminalTickRef.current || liminalTickNow - lastLiminalTickRef.current >= 5000) {
                lastLiminalTickRef.current = liminalTickNow;
                const liminalYield = calculateTerritoryLiminalYield(stateRef.current.territories || []);
                if (liminalYield.liminalFluid > 0 || liminalYield.voidAlloy > 0 || liminalYield.backroomsScrap > 0 || liminalYield.almondWater > 0) {
                    backrooms.setBackroomsResources((prev: any) => ({
                        ...prev,
                        liminalFluid: (prev.liminalFluid || 0) + liminalYield.liminalFluid,
                        voidAlloy: (prev.voidAlloy || 0) + liminalYield.voidAlloy,
                        scrap: (prev.scrap || 0) + liminalYield.backroomsScrap,
                        almondWater: (prev.almondWater || 0) + liminalYield.almondWater
                    }));
                }

                // Objetivo da semana: 12 tiques de 5 s com alguém em campo valem 1 minuto
                if (backrooms.backroomsExplorers.some(e => e.status === 'exploring')) exploreTicksRef.current += 1;
                if (exploreTicksRef.current >= 12) {
                    exploreTicksRef.current = 0;
                    guildState.advanceWeeklyTask('explore');
                }

                // Campeões no apoio juntam sucata; a fração espera o próximo tique
                if (isBackroomsUnlocked) {
                    supportScrapRef.current += getRoleBonus(guildState.guild, 'support') / 12;
                    const scrap = Math.floor(supportScrapRef.current + 1e-9);
                    if (scrap > 0) {
                        supportScrapRef.current -= scrap;
                        backrooms.setBackroomsResources((prev: any) => ({ ...prev, scrap: (prev.scrap || 0) + scrap }));
                    }
                }

                // Dimensional Instability overflow to territories
                if (backrooms.dimensionalInstability >= 100) {
                    const hasExclamation = (stateRef.current.territories || []).some((t: any) => t.isLevelExclamation);
                    if (!hasExclamation) {
                        const { updatedTerritories, eventTerritory } = spawnLevelExclamationRift(stateRef.current.territories || []);
                        if (eventTerritory) {
                            galaxyState.setTerritories(updatedTerritories);
                            addLog(`🚨 EVENTO GLOBAL: A Fenda do Nível ! abriu-se em ${eventTerritory.name}! Dispute o núcleo dimensional!`, 'danger');
                        }
                    }
                } else if (backrooms.dimensionalInstability >= 50 && Math.random() < 0.2) {
                    const uncorrupted = (stateRef.current.territories || []).filter((t: any) => !t.isLiminalRift && t.owner !== 'Ocean');
                    if (uncorrupted.length > 0) {
                        const target = uncorrupted[Math.floor(Math.random() * uncorrupted.length)];
                        const { updatedTerritories, corruptedTerritory } = corruptTerritoryWithRift(stateRef.current.territories || [], target.id, 1);
                        if (corruptedTerritory) {
                            galaxyState.setTerritories(updatedTerritories);
                            addLog(`🌀 Instabilidade dimensional transbordou! Fenda Liminar detectada em ${corruptedTerritory.name}!`, 'info');
                        }
                    }
                }
            }

            // Tutorial progress check (delegated to useProgression)
            progressionRef.current.checkAndAdvanceTutorial();

            return tick;
        };
    });

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        const loop = () => { timer = setTimeout(loop, runTickRef.current()); };
        timer = setTimeout(loop, 1000);
        return () => clearTimeout(timer);
    }, []);

    usePersistence({
        heroes, setHeroes, boss, setBoss, towerBoss: world.towerBoss, setTowerBoss: world.setTowerBoss, items, setItems, souls, setSouls, gold, setGold, divinity, setDivinity,
        pets: petsState.pets, setPets: petsState.setPets, talents, setTalents, artifacts, setArtifacts, cards, setCards,
        constellations, setConstellations, keys, setKeys, resources, setResources, tower: world.tower, setTower: world.setTower,
        guild: guildState.guild, setGuild: guildState.setGuild, guildQueue, setGuildQueue, voidMatter, setVoidMatter, arenaRank, setArenaRank, glory, setGlory,
        quests, setQuests, runes, setRunes, achievements, setAchievements, starlight, setStarlight, starlightUpgrades, setStarlightUpgrades,
        autoSellRarity, setAutoSellRarity, autoFeedPets, setAutoFeedPets, theme, setTheme, galaxy: galaxyState.galaxy, setGalaxy: galaxyState.setGalaxy,
        monsterKills, setMonsterKills, gameStats, setGameStats, activeExpeditions, setActiveExpeditions, activePotions, setActivePotions,
        buildings, setBuildings, dailyQuests, setDailyQuests, dailyLoginClaimed, setDailyLoginClaimed, lastDailyReset, setLastDailyReset,
        territories: galaxyState.territories, setTerritories: galaxyState.setTerritories, spaceship: galaxyState.spaceship, setSpaceship: galaxyState.setSpaceship,
        weather: world.weather, setWeather: world.setWeather, formations: world.formations, setFormations: world.setFormations,
        outerSpaceUnlocked, setOuterSpaceUnlocked,
        prestigeNodes, setPrestigeNodes,
        voidAscensions, setVoidAscensions,
        dungeonMastery, setDungeonMastery,
        cosmicDust, setCosmicDust,
        teamMorale, setTeamMorale,
        heroBonds, setHeroBonds,
        monuments, setMonuments,
        gardenPlots, setGardenPlots,
        elementalResonance, setElementalResonance,
        elementalEssences, setElementalEssences,
        ownedRelics, setOwnedRelics,
        equippedRelics, setEquippedRelics,
        bossRushWave, setBossRushWave,
        bossRushMaxWave, setBossRushMaxWave,
        patronDeity, setPatronDeity, deityLevel, setDeityLevel, deityFavor, setDeityFavor, deityEnergy, setDeityEnergy,
        emberFragments: roguelike.emberFragments,
        setEmberFragments: roguelike.setEmberFragments,
        roguelikeUpgrades: roguelike.roguelikeUpgrades,
        setRoguelikeUpgrades: roguelike.setRoguelikeUpgrades,
        backroomsExplorers: backrooms.backroomsExplorers,
        setBackroomsExplorers: backrooms.setBackroomsExplorers,
        backroomsOutpost: backrooms.backroomsOutpost,
        setBackroomsOutpost: backrooms.setBackroomsOutpost,
        backroomsResources: backrooms.backroomsResources,
        setBackroomsResources: backrooms.setBackroomsResources,
        backroomsUnlockedTechs: backrooms.backroomsUnlockedTechs,
        setBackroomsUnlockedTechs: backrooms.setBackroomsUnlockedTechs,
        containedEntities: backrooms.containedEntities,
        setContainedEntities: backrooms.setContainedEntities,
        sectorModules: backrooms.sectorModules,
        setSectorModules: backrooms.setSectorModules,
        backroomsFloor: backrooms.backroomsFloor,
        setBackroomsFloor: backrooms.setBackroomsFloor,
        backroomsFloorProgress: backrooms.backroomsFloorProgress,
        setBackroomsFloorProgress: backrooms.setBackroomsFloorProgress,
        backroomsBossHp: backrooms.backroomsBossHp,
        setBackroomsBossHp: backrooms.setBackroomsBossHp,
        foundEntrances: backrooms.foundEntrances,
        setFoundEntrances: backrooms.setFoundEntrances,
        encounterChoices: backrooms.encounterChoices,
        setEncounterChoices: backrooms.setEncounterChoices,
        laplaceState: backrooms.laplaceState,
        setLaplaceState: backrooms.setLaplaceState,
        clanAssault,
        setClanAssault,
        guildExpedition,
        setGuildExpedition,
        fakePlayers,
        setFakePlayers,
        mobaWarState,
        hydrateMobaWar: commitMobaWar,
        currentTutorialIndex,
        setCurrentTutorialIndex,
        storyTutorialState: storyTutorial.state,
        hydrateStoryTutorial: storyTutorial.hydrate,
        officesState: offices.state, hydrateOffices: offices.hydrate, runOfficesOffline: offices.runOffline,
        runFactoryOffline: seconds => setIndustryState?.(prev => {
            const { state, report } = runIndustryOffline(prev, seconds, prev.tickSpeed, prev.tickCostReduction);
            return { ...state, offlineReport: report };
        }),
        arenaOpponents, setArenaOpponents, setRaidActive, setOfflineGains,
        classMastery, setClassMastery,
        town, setTown,
        townVisited, setTownVisited,
        dungeonActive: world.dungeonActive, setDungeonActive: world.setDungeonActive,
        dungeonTimer: world.dungeonTimer, setDungeonTimer: world.setDungeonTimer,
        dungeonState: world.dungeonState, setDungeonState: world.setDungeonState,
        riftState: world.riftState, setRiftState: world.setRiftState,
        riftTimer: world.riftTimer, setRiftTimer: world.setRiftTimer,
        activeRift: world.activeRift, setActiveRift: world.setActiveRift,
        worldBoss: worldBossState.worldBoss, setWorldBoss: worldBossState.setWorldBoss,
        personalDamage: worldBossState.personalDamage, setPersonalDamage: worldBossState.setPersonalDamage,
        canClaim: worldBossState.canClaim, setCanClaim: worldBossState.setCanClaim,
        cooldownUntil: worldBossState.cooldownUntil, setCooldownUntil: worldBossState.setCooldownUntil,
        marketStock, setMarketStock,
        marketTimer, setMarketTimer,
        marketTrend, setMarketTrend,
        fusionState: fusion.state, hydrateFusion: fusion.hydrate,
        hybridAvatarState: hybridAvatar.state, hydrateHybridAvatar: hybridAvatar.hydrate,
        expeditionModesState: expeditionModes.state, hydrateExpeditionModes: expeditionModes.hydrate,
        logisticsState: logistics.state, hydrateLogistics: logistics.hydrate,
        ariaMissionsState: ariaMissions.state, hydrateAriaMissions: ariaMissions.hydrate,
        liminalMarketState: liminalMarket.state, hydrateLiminalMarket: liminalMarket.hydrate,
        megFrontierState: megFrontier.state, hydrateMegFrontier: megFrontier.hydrate,
        // Sinergias Transversais (modifiersManager)
        highestRiftFloor: gameStats.highestRiftFloor || 0,
        riftFragments,
        setRiftFragments,
        dungeonFirstTickBuff,
        setDungeonFirstTickBuff,
        // Sinergias Globais de Indústria
        starForgeDailyUses,
        setStarForgeDailyUses,
        lastStarForgeResetDate,
        setLastStarForgeResetDate,
        arenaAdrenalineActive,
        setArenaAdrenalineActive,
        hasDonatedHighTierIndustry,
        setHasDonatedHighTierIndustry,
        unpurifiedRelics,
        setUnpurifiedRelics,
        unlockedRiftPerks,
        setUnlockedRiftPerks,
        mechanizedCardsFused,
        setMechanizedCardsFused,
        unlockedEraAutomations,
        setUnlockedEraAutomations
    });

    const abandonRoguelikeRun = useCallback(() => {
        const run = roguelike.roguelikeRun;
        if (run.planetaryExpedition) {
            const victory = run.status === 'victory';
            const sectorId = run.planetaryExpedition.sectorId;
            const sectorLevel = run.planetaryExpedition.sectorLevel;
            const biome = run.planetaryExpedition.biome;
            const sectorName = run.planetaryExpedition.sectorName;

            const rewards = getPlanetaryRunRewards(sectorLevel, biome, victory);

            galaxyState.rewardPlanetaryRun(rewards.fuelReward, rewards.hullRepair, rewards.shipUpgrade);

            if (rewards.emberBonus > 0) {
                roguelike.setEmberFragments(prev => prev + rewards.emberBonus);
            }

            // Verify if the sector was already owned
            const sector = galaxyState.galaxy.find(s => s.id === sectorId);
            const wasAlreadyOwned = sector ? sector.isOwned : false;

            if (victory) {
                const relicGained = Math.floor(Math.random() * 2) + 1;
                setUnpurifiedRelics(r => r + relicGained);
                const portal = getVoidPortalLoot(backrooms.backroomsUnlockedTechs, 1 + sectorLevel / 100);
                if (portal.voidMatter > 0) {
                    setCosmicDust(d => d + portal.cosmicDust);
                    setVoidMatter(v => v + portal.voidMatter);
                    addLog(`🌌 O Portal do Vazio Estelar trouxe +${portal.cosmicDust} Poeira Cósmica e +${portal.voidMatter} Matéria do Vazio.`, 'loot');
                }
                addLog(`Expedição Planetária em ${sectorName} concluída com sucesso! Combustível +${rewards.fuelReward}, Casco +${rewards.hullRepair}, Frags +${rewards.emberBonus}`, 'achievement');
                addLog(`✨ Relíquias Não Purificadas encontradas: +${relicGained}! Purifique-as na Câmara de Relíquias.`, 'success');
                if (!wasAlreadyOwned) {
                    galaxyState.setGalaxy(prev => prev.map(s => s.id === sectorId ? { ...s, isOwned: true } : s));
                    soundManager.playLevelUp();
                    const loot = sectorLevel * 1000;
                    setGold(g => g + loot);
                    addLog(`Setor ${sectorName} foi totalmente conquistado para o império! +${loot} Ouro.`, 'achievement');
                }
            } else {
                addLog(`Expedição Planetária em ${sectorName} falhou! Nave recuperada com combustível mínimo (+${rewards.fuelReward}).`, 'danger');
                if (!wasAlreadyOwned) {
                    const hullDmg = Math.min(10 + sectorLevel, galaxyState.spaceship.hull);
                    galaxyState.setSpaceship(prev => ({ ...prev, hull: Math.max(0, prev.hull - hullDmg) }));
                    addLog(`Derrota na incursão de conquista! Recuando com danos ao casco: -${hullDmg} HP.`, 'danger');
                    soundManager.playHit();
                }
            }
        }
        roguelike.abandonRoguelikeRun();
    }, [roguelike.roguelikeRun, roguelike.abandonRoguelikeRun, roguelike.setEmberFragments, galaxyState.rewardPlanetaryRun, galaxyState.galaxy, galaxyState.setGalaxy, galaxyState.spaceship, galaxyState.setSpaceship, addLog, setGold, backrooms.backroomsUnlockedTechs]);

    const memoGlobalModifiers = useMemo(() => calculateGlobalModifiers({
        heroes,
        activeSynergies: activeSynergies as any,
        buildings,
        items,
        highestRiftFloor: gameStats.highestRiftFloor || 0,
        diceLuckUntil,
        cosmicDust,
        industryInventory: finalIndustryInventory,
        factoryPerks,
        starlightUpgrades,
        dungeonFirstTickBuff,
        backroomsFloor: backrooms.backroomsFloor,
        isBackroomsUnlocked,
        patronDeity,
        starForgeDailyUses,
        hasDonatedHighTierIndustry,
        activeEvent,
        // 5ª Camada
        voidMatter,
        voidOvergrowthActive,
        runes,
        deityFavor,
        isWorldBossAlive: !!(worldBossState.worldBoss && !worldBossState.worldBoss.isDead),
        // 6ª Camada
        mechanizedCardsFused,
        isWorldBossModalActive,
        ...fusionInputs,
        // Soft Bridges (Onda 2)
        weather: world.weather,
        monsterKills,
        cards,
        museumItems: items,
        relicsCount: (town?.relics || []).length,
        arenaGlory: glory,
        arenaRank,
        restingHeroesCount: (heroes || []).filter(h => h.assignment === 'campfire').length,
        liminalDefenseBonus: liminalMarket.state.guildDefenseBonus,
        ownedTerritoriesCount: (galaxyState.territories || []).filter(t => t.owner === 'player').length,
        teamMorale,
    }), [
        heroes, activeSynergies, buildings, items, gameStats.highestRiftFloor, diceLuckUntil,
        cosmicDust, finalIndustryInventory, starlightUpgrades, dungeonFirstTickBuff,
        backrooms.backroomsFloor, isBackroomsUnlocked, patronDeity, starForgeDailyUses,
        hasDonatedHighTierIndustry, activeEvent, voidMatter, voidOvergrowthActive, runes,
        deityFavor, worldBossState.worldBoss, mechanizedCardsFused, isWorldBossModalActive,
        fusionInputs, world.weather, monsterKills, cards, town?.relics, glory, arenaRank,
        liminalMarket.state.guildDefenseBonus, galaxyState.territories, teamMorale
    ]);

    // Sync daily quest progress from cumulative gameStats deltas
    useEffect(() => {
        const current = {
            totalKills: gameStats.totalKills || 0,
            oreMined: gameStats.oreMined || 0,
            itemsForged: gameStats.itemsForged || 0,
            totalGoldEarned: gameStats.totalGoldEarned || 0,
        };
        const prev = prevDailyStatsRef.current;
        prevDailyStatsRef.current = current;
        if (!prev) return;

        const deltas = {
            kill: Math.max(0, current.totalKills - prev.totalKills),
            mine: Math.max(0, current.oreMined - prev.oreMined),
            craft: Math.max(0, current.itemsForged - prev.itemsForged),
            gold_earn: Math.max(0, current.totalGoldEarned - prev.totalGoldEarned),
        };
        if (deltas.kill === 0 && deltas.mine === 0 && deltas.craft === 0 && deltas.gold_earn === 0) return;

        setDailyQuests(qs => advanceDailyQuests(qs, deltas));
    }, [gameStats.totalKills, gameStats.oreMined, gameStats.itemsForged, gameStats.totalGoldEarned]);

    const result = useMemo(() => {
        const setUIState = { setVictory, setMarketTimer, setRaidTimer, setVoidActive, setVoidTimer, setIsStarlightModalOpen, setPartyPower, setCombatEvents, setGameSpeed, setTheme, setIsSoundOn, setShowCampfire, setResources, setGold, setSouls, setHeroes, setItems, setDungeonMastery, setGardenPlots, setDivinity, setStarlight, setStarlightUpgrades, setAchievements, setBuildings, setOuterSpaceUnlocked, setRunes, setPatronDeity, setDeityLevel, setDeityFavor, setDeityEnergy, setElementalResonance, setElementalEssences, setOwnedRelics, setEquippedRelics, setBossRushWave, setBossRushMaxWave, setVoidMatter, setPets: petsState.setPets, setActiveExpeditions, setTerritories: galaxyState.setTerritories, setMechanizedCardsFused };
        return {
            gold, souls, divinity, starlight, heroes, items, inventory: items, runes,
            mechanizedCardsFused,
            dungeonMastery, gardenPlots, lastDailyReset, dailyLoginClaimed, dailyQuests, gameStats,
            guild: guildState.guild, activeHeroes: activeHeroesWithBonusStats, partyPower, partyDps, activeEvent,
            victory, boss, resources, starlightUpgrades, achievements, combatEvents,
            logs, isSoundOn, voidAscensions, offlineGains, marketStock, marketTimer, raidActive,
            raidTimer, voidActive, voidTimer, isStarlightModalOpen, cards, constellations, keys,
            monsterKills, activeExpeditions, activePotions, ultimateCharge, voidMatter, showCampfire,
            outerSpaceUnlocked, prestigeNodes, townVisited, portalConfig, guildQueue,
            arenaRank, glory, quests, theme, autoSellRarity, autoFeedPets, setAutoFeedPets, arenaOpponents,
            starForgeDailyUses, lastStarForgeResetDate, arenaAdrenalineActive,
            fakePlayers, setFakePlayers,
            town,
            mobaWarState,

            // App.tsx State
            gameSpeed, pets: petsState.pets, artifacts, talents, classMastery,
            dungeonActive: world.dungeonActive,
            dungeonTimer: world.dungeonTimer,
            tower: world.tower,
            towerBoss: world.towerBoss,
            dungeonState: world.dungeonState,
            weather: world.weather,
            weatherTimer: world.weatherTimer,
            activeRift: world.activeRift,
            riftTimer: world.riftTimer,
            riftState: world.riftState,
            formations: world.formations,
            spaceship: galaxyState.spaceship,
            territories: galaxyState.territories,
            galaxy: galaxyState.galaxy,
            synergies: activeSynergies,
            globalSynergies,
            availableProtocols,
            equippedProtocolIds: globalSynergies.map(p => p.id),
            protocolSlotLimit,
            protocolEffects,
            isProtocolSwapLocked,
            toggleSynergyProtocol,
            buildings,

            voidGuardian,
            monuments,
            teamMorale,
            heroBonds,
            patronDeity,
            deityLevel,
            deityFavor,
            deityEnergy,
            elementalResonance,
            elementalEssences,
            ownedRelics,
            equippedRelics,
            bossRushWave,
            bossRushMaxWave,
            actions: ACTIONS,
            // Root actions for legacy compatibility
            ...ACTIONS,
            ...setUIState,
            setPortalConfig,
            removeCurse: ACTIONS.removeCurse,
            enshrineHero: ACTIONS.enshrineHero,
            pledgeDeity: ACTIONS.pledgeDeity,
            offerToDeity: ACTIONS.offerToDeity,
            craftRune: ACTIONS.craftRune,
            socketRune: ACTIONS.socketRune,
            combineRunes: ACTIONS.combineRunes,
            invokeWeather: ACTIONS.invokeWeather,
            worldBoss: worldBossState.worldBoss, worldBossDamage: worldBossState.personalDamage, worldBossCanClaim: worldBossState.canClaim, worldBossCooldownUntil: worldBossState.cooldownUntil, worldBossSiegeShieldUntil: worldBossState.siegeShieldUntil,
            setGameStats,
            titleStats: enrichedTitleStats,
            bossTimer,

            // Roguelike State & Actions
            roguelikeRun: roguelike.roguelikeRun,
            emberFragments: roguelike.emberFragments,
            roguelikeUpgrades: roguelike.roguelikeUpgrades,
            startRoguelikeRun: (classType: any) => roguelike.startRoguelikeRun(classType, unlockedRiftPerks),
            startPlanetaryRun: (classType: any, sectorId: string, sectorName: string, biome: any, sectorLevel: number, galaxySectors: any[]) =>
                roguelike.startPlanetaryRun(classType, sectorId, sectorName, biome, sectorLevel, galaxySectors, unlockedRiftPerks),
            preparePlanetaryRun: roguelike.preparePlanetaryRun,
            clearPlanetaryExpedition: roguelike.clearPlanetaryExpedition,
            selectRoguelikeNode: roguelike.selectNode,
            performRoguelikeCombatAction: roguelike.performCombatAction,
            resolveRoguelikeRest: roguelike.resolveRest,
            resolveRoguelikeEventOption: roguelike.resolveEventOption,
            buyRoguelikeUpgrade: roguelike.buyRoguelikeUpgrade,
            abandonRoguelikeRun: abandonRoguelikeRun,

            // Limiar State & Actions
            backroomsExplorers: backrooms.backroomsExplorers,
            backroomsOutpost: backrooms.backroomsOutpost,
            backroomsResources: backrooms.backroomsResources,
            backroomsLogs: backrooms.backroomsLogs,
            recruitExplorer: backrooms.recruitExplorer,
            enlistMegHero: backrooms.enlistMegHero,
            dismissMegHero: backrooms.dismissMegHero,
            sendExplorer: backrooms.sendExplorer,
            recallExplorer: backrooms.recallExplorer,
            restExplorer: backrooms.restExplorer,
            useAlmondWater: backrooms.useAlmondWater,
            upgradeOutpost: backrooms.upgradeOutpost,
            craftGear: backrooms.craftGear,
            backroomsUnlockedTechs: backrooms.backroomsUnlockedTechs,
            researchTech,
            backroomsFloor: backrooms.backroomsFloor,
            isBackroomsUnlocked,
            backroomsFloorProgress: backrooms.backroomsFloorProgress,
            backroomsBossHp: backrooms.backroomsBossHp,
            foundEntrances: backrooms.foundEntrances,
            encounterChoices: backrooms.encounterChoices,
            chooseEncounter: backrooms.chooseEncounter,
            clanAssault,
            guildDefense,
            reinforceTerritory,
            guildExpedition,
            toggleGuildExpedition,
            containedEntities: backrooms.containedEntities,
            sectorModules: backrooms.sectorModules,
            activeNoclipEvent: backrooms.activeNoclipEvent,
            dimensionalInstability: backrooms.dimensionalInstability,
            laplaceState: backrooms.laplaceState,
            requestLaplaceAid: backrooms.requestLaplaceAid,
            captureEntity: backrooms.captureEntity,
            resolveNoclip: backrooms.resolveNoclip,
            upgradeSectorModule: backrooms.upgradeSectorModule,
            sealDimensionalRift: (method: 'scrap' | 'heroCombat') => backrooms.sealDimensionalRift(method, partyPower),
            unlockExplorerTalent: backrooms.unlockExplorerTalent,
            currentTutorialIndex,
            storyTutorial,

            // ── Sinergias Transversais Globais (modifiersManager) ──
            cosmicDust,
            setCosmicDust,
            riftFragments,
            setRiftFragments,
            diceLuckUntil,
            setDiceLuckUntil,
            dungeonFirstTickBuff,
            setDungeonFirstTickBuff,
            isMiningFrenzy,
            setIsMiningFrenzy,
            hasDonatedHighTierIndustry,
            setHasDonatedHighTierIndustry,
            unpurifiedRelics,
            setUnpurifiedRelics,
            unlockedRiftPerks,
            setUnlockedRiftPerks,
            // ── Quinta Camada ──
            voidOvergrowthActive,
            setVoidOvergrowthActive,
            /** Modificadores globais calculados a partir das sinergias transversais */
            globalModifiers: memoGlobalModifiers,
            weatherMatrix: memoGlobalModifiers.weatherMatrix,
            collectionBonus: memoGlobalModifiers.collectionBonus,
            socialBridges: memoGlobalModifiers.socialBridges,
            unlockedEraAutomations,
            hardGates: progression.gates,
            fusion,
            fusionLoops: fusion,
            hybridAvatar,
            expeditionModes,
            offices,
            logistics,
            ariaMissions,
            liminalMarket,
            megFrontier,
            marketTrend,
            powerBreakdown,
            combatPowerReport,
            worldLeagueBuffs,
            cosmicCycle,
            refineSpaceOre,
            recordBossLevel,
        };
    }, [mobaWarState, clanAssault, guildDefense, reinforceTerritory, guildExpedition, toggleGuildExpedition, buildings, gold, items, heroes, souls, resources, divinity, activeEvent, starlight, starlightUpgrades, partyPower, artifacts, petsState, guildState, galaxyState, gameStats, activeHeroes, boss.level, lastDailyReset, voidMatter, voidActive, voidTimer, world, worldBossState, dungeonMastery, classMastery, town, marketTrend, teamMorale, heroBonds, monuments, patronDeity, deityLevel, deityFavor, deityEnergy, runes, roguelike.roguelikeRun, roguelike.emberFragments, roguelike.roguelikeUpgrades, roguelike.startPlanetaryRun, roguelike.preparePlanetaryRun, roguelike.clearPlanetaryExpedition, abandonRoguelikeRun, backrooms.backroomsExplorers, backrooms.backroomsOutpost, backrooms.backroomsResources, backrooms.backroomsLogs, backrooms.backroomsFloor, backrooms.backroomsFloorProgress, backrooms.backroomsBossHp, backrooms.encounterChoices, fakePlayers, currentTutorialIndex, globalSynergies, cosmicDust, riftFragments, diceLuckUntil, activeSynergies, finalIndustryInventory, setIndustryState, dungeonFirstTickBuff, isMiningFrenzy, starForgeDailyUses, lastStarForgeResetDate, arenaAdrenalineActive, hasDonatedHighTierIndustry, unpurifiedRelics, unlockedRiftPerks, voidOvergrowthActive, mechanizedCardsFused, isWorldBossModalActive, autoFeedPets, fusionInputs, fusion.state, powerBreakdown, combatPowerReport, worldLeagueBuffs, cosmicCycle, refineSpaceOre, hybridAvatar, expeditionModes.state, logistics, offices, ariaMissions, liminalMarket, memoGlobalModifiers, unlockedEraAutomations, progression.gates, megFrontier]);


    return result;
};
