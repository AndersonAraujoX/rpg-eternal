import { SIEGE_STRIKES, canPayItems, getFactoryPerks, type SiegeStrikeId } from '../engine/factoryBonuses';
import { toMegGuildStatus } from '../engine/megAdvisor';
import { Suspense, useEffect, useState } from 'react';
import { isFighting } from '../engine/arsenal';
import { checkScpUnlockCondition } from '../engine/scpFoundation';
import type { IndustryTab } from './modals/IndustryModal';
import type { MegSection } from '../engine/megTabs';
import type { useGame } from '../hooks/useGame';
import type { useIndustry } from '../hooks/useIndustry';
import { ModalLoadingFallback } from './common/ModalLoadingFallback';
import { TabbedHubModal } from './modals/TabbedHubModal';
import type { PetsHubTab } from './modals/PetsHubModal';
import { TownEventWidget } from './TownEventWidget';
import { lazyNamed } from '../utils/lazy';
import { analyzeCurseBuild } from '../engine/synergies';
import { SIEGE_SHIELD_ITEM } from '../engine/worldBoss';
import { resolveCursedCombatProfile } from '../engine/cursedRelics';
import { isDestinationUnlocked, type ModalAccessState } from '../engine/shortcutGuard';
import { computePowerHubSummary, getPowerHubLockedTabs, type PowerTabId } from '../engine/powerHub';
import { computeEconomyHubSummary, getEconomyHubLockedTabs, type EconomyTabId } from '../engine/economyHub';
import { getDoctrineEffects } from '../data/prestige.constants';
import { getStarlightSynergyBonuses, isComfortUpgradeUnlocked } from '../engine/starlight';
import type { OfficeId } from '../engine/offices';
import { OfficePostPanel } from './OfficePostPanel';
import { AlchemyPotionSelect, CurseChoices, ExpeditionTargetSelect, ForgeOreSelect, MerchantWishlist, OfferingLimits } from './OfficeSettings';
import type { EternityTabId } from './modals/EternityHubModal';
import { IncursionsHubModal, IncursionsDungeonLobby, type IncursionTabId } from './modals/IncursionsHubModal';

// Lazy-loaded modal components (Code Splitting)
const ShopModal = lazyNamed(() => import('./modals/ShopModal'), 'ShopModal');
const TavernModal = lazyNamed(() => import('./modals/TavernModal'), 'TavernModal');
const ForgeModal = lazyNamed(() => import('./modals/ForgeModal'), 'ForgeModal');
const StarChartModal = lazyNamed(() => import('./modals/StarChartModal'), 'StarChartModal');
const SettingsModal = lazyNamed(() => import('./modals/SettingsModal'), 'SettingsModal');
const InventoryModal = lazyNamed(() => import('./modals/InventoryModal'), 'InventoryModal');
const BestiaryModal = lazyNamed(() => import('./modals/BestiaryModal'), 'BestiaryModal');
const StatisticsModal = lazyNamed(() => import('./modals/StatisticsModal'), 'StatisticsModal');
const HelpModal = lazyNamed(() => import('./modals/HelpModal'), 'HelpModal');
const OfficesModal = lazyNamed(() => import('./modals/OfficesModal'), 'OfficesModal');
const OfflineModal = lazyNamed(() => import('./modals/OfflineModal'), 'OfflineModal');
const DailyRewardsModal = lazyNamed(() => import('./modals/DailyRewardsModal'), 'DailyRewardsModal');
const VictoryModal = lazyNamed(() => import('./modals/VictoryModal'), 'VictoryModal');
const TowerModal = lazyNamed(() => import('./modals/TowerModal'), 'TowerModal');
const GuildModal = lazyNamed(() => import('./modals/GuildModal'), 'GuildModal');
const VoidModal = lazyNamed(() => import('./modals/VoidModal'), 'VoidModal');
const ArenaModal = lazyNamed(() => import('./modals/ArenaModal'), 'ArenaModal');
const JourneyModal = lazyNamed(() => import('./modals/JourneyModal'), 'JourneyModal');
const QuestModal = lazyNamed(() => import('./modals/QuestModal'), 'QuestModal');
const RuneModal = lazyNamed(() => import('./modals/RuneModal'), 'RuneModal');
const AchievementsModal = lazyNamed(() => import('./modals/AchievementsModal'), 'AchievementsModal');
const StarlightModal = lazyNamed(() => import('./modals/StarlightModal'), 'StarlightModal');
const LogModal = lazyNamed(() => import('./modals/LogModal'), 'LogModal');
const GalaxyModal = lazyNamed(() => import('./modals/GalaxyModal'), 'GalaxyModal');
const LeaderboardModal = lazyNamed(() => import('./modals/LeaderboardModal'), 'LeaderboardModal');
const DungeonModal = lazyNamed(() => import('./modals/DungeonModal'), 'DungeonModal');
const StarForgeModal = lazyNamed(() => import('./modals/StarForgeModal'), 'StarForgeModal');
const FishingModal = lazyNamed(() => import('./modals/FishingModal'), 'FishingModal');
const AlchemyModal = lazyNamed(() => import('./modals/AlchemyModal'), 'AlchemyModal');
const ProvisionsHubModal = lazyNamed(() => import('./modals/ProvisionsHubModal'), 'ProvisionsHubModal');
const PowerHubModal = lazyNamed(() => import('./modals/PowerHubModal'), 'PowerHubModal');
const EconomyHubModal = lazyNamed(() => import('./modals/EconomyHubModal'), 'EconomyHubModal');
const PetsHubModal = lazyNamed(() => import('./modals/PetsHubModal'), 'PetsHubModal');
const EternityHubModal = lazyNamed(() => import('./modals/EternityHubModal'), 'EternityHubModal');
const EternityPortalOverview = lazyNamed(() => import('./modals/EternityHubModal'), 'EternityPortalOverview');
const EternityAscensionOverview = lazyNamed(() => import('./modals/EternityHubModal'), 'EternityAscensionOverview');
const GardenModal = lazyNamed(() => import('./modals/GardenModal'), 'GardenModal');
const DungeonMasteryModal = lazyNamed(() => import('./modals/DungeonMasteryModal'), 'DungeonMasteryModal');
const MarketModal = lazyNamed(() => import('./modals/MarketModal'), 'MarketModal');
const RiftModal = lazyNamed(() => import('./modals/RiftModal'), 'RiftModal');
const GuildWarModal = lazyNamed(() => import('./modals/GuildWarModal'), 'GuildWarModal');
const TownModal = lazyNamed(() => import('./modals/TownModal'), 'TownModal');
const MuseumModal = lazyNamed(() => import('./modals/MuseumModal'), 'MuseumModal');
const WorldBossModal = lazyNamed(() => import('./modals/WorldBossModal'), 'WorldBossModal');
const IndustryModal = lazyNamed(() => import('./modals/IndustryModal'), 'IndustryModal');
const BackroomsManagerModal = lazyNamed(() => import('./modals/BackroomsManagerModal'), 'BackroomsManagerModal');
const DevToolsModal = lazyNamed(() => import('./modals/DevToolsModal'), 'DevToolsModal');
const PortalResetModal = lazyNamed(() => import('./modals/PortalResetModal'), 'PortalResetModal');
const PrestigeTreeModal = lazyNamed(() => import('./modals/PrestigeTreeModal'), 'PrestigeTreeModal');
const ElementalResonanceModal = lazyNamed(() => import('./modals/ElementalResonanceModal'), 'ElementalResonanceModal');
const ClassMasteryModal = lazyNamed(() => import('./modals/ClassMasteryModal'), 'ClassMasteryModal');
const RelicChamberModal = lazyNamed(() => import('./modals/RelicChamberModal'), 'RelicChamberModal');
const VoidInfusionModal = lazyNamed(() => import('./modals/VoidInfusionModal'), 'VoidInfusionModal');

export interface ModalVisibilityState {
  showShop: boolean;
  setShowShop: (v: boolean) => void;
  showTown: boolean;
  setShowTown: (v: boolean) => void;
  showIndustry: boolean;
  setShowIndustry: (v: boolean) => void;
  /** Aba da Indústria mostrada ao abrir */
  industryTab?: IndustryTab;
  showDailyRewards: boolean;
  setShowDailyRewards: (v: boolean) => void;
  showMarket: boolean;
  setShowMarket: (v: boolean) => void;
  showMastery: boolean;
  setShowMastery: (v: boolean) => void;
  showRiftModal: boolean;
  setShowRiftModal: (v: boolean) => void;
  showHelp: boolean;
  setShowHelp: (v: boolean) => void;
  showPrestigeTree: boolean;
  setShowPrestigeTree: (v: boolean) => void;
  showTavern: boolean;
  setShowTavern: (v: boolean) => void;
  showStars: boolean;
  setShowStars: (v: boolean) => void;
  showBestiary: boolean;
  setShowBestiary: (v: boolean) => void;
  showDevTools: boolean;
  setShowDevTools: (v: boolean) => void;
  showStats: boolean;
  setShowStats: (v: boolean) => void;
  showSettings: boolean;
  setShowSettings: (v: boolean) => void;
  showForge: boolean;
  setShowForge: (v: boolean) => void;
  showInventory: boolean;
  setShowInventory: (v: boolean) => void;
  showTower: boolean;
  setShowTower: (v: boolean) => void;
  showGuild: boolean;
  setShowGuild: (v: boolean) => void;
  showVoid: boolean;
  setShowVoid: (v: boolean) => void;
  showArena: boolean;
  setShowArena: (v: boolean) => void;
  showQuests: boolean;
  setShowQuests: (v: boolean) => void;
  showRunes: boolean;
  setShowRunes: (v: boolean) => void;
  showAchievements: boolean;
  setShowAchievements: (v: boolean) => void;
  showLog: boolean;
  setShowLog: (v: boolean) => void;
  showStarlight: boolean;
  setShowStarlight: (v: boolean) => void;
  showGalaxy: boolean;
  setShowGalaxy: (v: boolean) => void;
  showStarForge: boolean;
  setShowStarForge: (v: boolean) => void;
  showLeaderboard: boolean;
  setShowLeaderboard: (v: boolean) => void;
  showFishing: boolean;
  setShowFishing: (v: boolean) => void;
  showAlchemy: boolean;
  setShowAlchemy: (v: boolean) => void;
  showExpeditions: boolean;
  setShowExpeditions: (v: boolean) => void;
  showOffices: boolean;
  setShowOffices: (v: boolean) => void;
  showGarden: boolean;
  setShowGarden: (v: boolean) => void;
  showBreedingModal: boolean;
  setShowBreedingModal: (v: boolean) => void;
  showPetSpace: boolean;
  setShowPetSpace: (v: boolean) => void;
  showGuildWar: boolean;
  setShowGuildWar: (v: boolean) => void;
  showMuseum: boolean;
  setShowMuseum: (v: boolean) => void;
  showBackrooms: boolean;
  setShowBackrooms: (v: boolean) => void;
  /** Área do M.E.G. pedida por um atalho; some ao fechar */
  megSection?: MegSection;
  setMegSection: (v: MegSection | undefined) => void;
  showJourney: boolean;
  setShowJourney: (v: boolean) => void;
  showElementalResonance: boolean;
  setShowElementalResonance: (v: boolean) => void;
  showRelicChamber: boolean;
  setShowRelicChamber: (v: boolean) => void;
  showClassMastery: boolean;
  setShowClassMastery: (v: boolean) => void;
  showVoidInfusion: boolean;
  setShowVoidInfusion: (v: boolean) => void;
  showWorldBoss: boolean;
  setShowWorldBoss: (v: boolean) => void;
}

export interface ModalHostProps {
  game: ReturnType<typeof useGame>;
  industry: ReturnType<typeof useIndustry>;
  modals: ModalVisibilityState;
  importString: string;
  setImportString: (v: string) => void;
  showLockedSystems?: boolean;
  onToggleShowLockedSystems?: () => void;
}

export function ModalHost({ game, industry, modals, importString, setImportString, showLockedSystems = false, onToggleShowLockedSystems }: ModalHostProps) {
  const {
    heroes, boss, logs, gameSpeed, souls, gold, divinity, pets, offlineGains,
    talents, cards, constellations, dungeonActive, resources, items, keys, riftFragments,
    tower, guild, voidMatter, voidActive, voidTimer, worldBossCooldownUntil, worldBossSiegeShieldUntil,
    arenaRank, glory, quests, achievements, starlight, starlightUpgrades, recordBossLevel, autoSellRarity, autoFeedPets, arenaOpponents,
    victory, classMastery, actions, partyPower, theme, galaxy, monsterKills, gameStats,
    outerSpaceUnlocked, assignHero, showCampfire, setShowCampfire, setOuterSpaceUnlocked,
    activeExpeditions, activePotions, gardenPlots, setGardenPlots, setResources, setGold,
    marketStock, marketTimer, buyMarketItem, setItems, setAchievements, setBuildings,
    dungeonMastery, buyMasteryUpgrade, activeRift, riftTimer, exitRift,
    startRift, selectBlessing, riftState, worldBoss, worldBossDamage, worldBossCanClaim,
    breedPets, territories, buildings, upgradeBuilding,
    dailyQuests, dailyLoginClaimed, claimLoginReward, claimDailyQuest, titleStats,
    spaceship, upgradeSpaceship, dungeonState, moveDungeon, exitDungeon,
    handleDungeonEvent, descendDungeon, synergies, voidAscensions, activeEvent,
    prestigeNodes, guildQueue, setSouls, setDivinity, setStarlight, setHeroes, setGameSpeed,
    portalConfig, setPortalConfig, monuments, enshrineHero,
    patronDeity, deityLevel, deityFavor, deityEnergy, pledgeDeity, offerToDeity,
    runes, craftRune, socketRune, combineRunes, invokeWeather,
    roguelikeRun,
    preparePlanetaryRun, clearPlanetaryExpedition,
    backroomsExplorers, backroomsOutpost, backroomsResources, backroomsLogs,
    recruitExplorer, enlistMegHero, dismissMegHero, sendExplorer, recallExplorer, restExplorer, useAlmondWater,
    upgradeOutpost, craftGear, backroomsUnlockedTechs, researchTech,
    backroomsFloor, isBackroomsUnlocked, backroomsFloorProgress, backroomsBossHp, foundEntrances, encounterChoices, chooseEncounter,
    clanAssault, guildDefense, reinforceTerritory, guildExpedition, toggleGuildExpedition,
    containedEntities, sectorModules, activeNoclipEvent, dimensionalInstability, laplaceState,
    captureEntity, resolveNoclip, upgradeSectorModule, sealDimensionalRift, unlockExplorerTalent, requestLaplaceAid,
    fakePlayers, elementalResonance, elementalEssences, ownedRelics, equippedRelics,
    combatPowerReport,
    cosmicCycle,
    refineSpaceOre,
     currentTutorialIndex, town,
    mobaWarState, activeHeroes, globalModifiers, sellOre,
    isMiningFrenzy, setIsMiningFrenzy, starForgeDailyUses,
    hasDonatedHighTierIndustry, unpurifiedRelics, unlockedRiftPerks, purifyRelic, convertSeasonalFish,
    mechanizedCardsFused, fuseMechanizedCards, voidOvergrowthActive,
    fusion, marketTrend, hybridAvatar, expeditionModes, logistics, liminalMarket, megFrontier,
    collectionBonus, socialBridges, unlockedEraAutomations, offices
  } = game;

  const {
    showShop, setShowShop, showTown, setShowTown, showIndustry, setShowIndustry, industryTab,
    showDailyRewards, setShowDailyRewards,
    showMarket, setShowMarket, showMastery, setShowMastery, showRiftModal, setShowRiftModal,
    showHelp, setShowHelp, showPrestigeTree, setShowPrestigeTree, showTavern, setShowTavern,
    showStars, setShowStars, showBestiary, setShowBestiary, showDevTools, setShowDevTools,
    showStats, setShowStats, showSettings, setShowSettings, showForge, setShowForge,
    showInventory, setShowInventory, showTower, setShowTower, showGuild, setShowGuild,
    showVoid, setShowVoid, showArena, setShowArena, showQuests, setShowQuests,
    showRunes, setShowRunes, showAchievements, setShowAchievements, showLog, setShowLog,
    showStarlight, setShowStarlight, showGalaxy, setShowGalaxy, showStarForge, setShowStarForge,
    showLeaderboard, setShowLeaderboard, showFishing, setShowFishing, showAlchemy, setShowAlchemy,
    showExpeditions, setShowExpeditions, showGarden, setShowGarden, showOffices, setShowOffices, showBreedingModal, setShowBreedingModal,
    showPetSpace, setShowPetSpace, showGuildWar, setShowGuildWar, showMuseum, setShowMuseum,
    showBackrooms, setShowBackrooms, megSection, setMegSection, showJourney, setShowJourney,
    showElementalResonance, setShowElementalResonance, showRelicChamber, setShowRelicChamber,
    showClassMastery, setShowClassMastery,
    showVoidInfusion, setShowVoidInfusion, showWorldBoss, setShowWorldBoss
  } = modals;

  const [townView, setTownView] = useState<'overview' | 'pantheon' | 'deities' | 'sanctuary'>('overview');
  const [showPortalOverview, setShowPortalOverview] = useState(false);
  const [showAscension, setShowAscension] = useState(false);
  const [incursionTabOverride, setIncursionTabOverride] = useState<IncursionTabId | null>(null);
  const [openTacticalInHub, setOpenTacticalInHub] = useState(false);
  // A Vila só abre direto numa aba quando vem da tela de Ofícios
  useEffect(() => { if (!showTown) setTownView('overview'); }, [showTown]);

  const getOfficeLocks = (): Partial<Record<OfficeId, string>> => {
    const access = { bossLevel: recordBossLevel, highestFloor: tower.maxFloor || 1, voidAscensions, buildings, outerSpaceUnlocked: Boolean(outerSpaceUnlocked) };
    const locks: Partial<Record<OfficeId, string>> = {};
    (['forge', 'fishing', 'alchemy', 'garden', 'market'] as const).forEach(id => {
      const { unlocked, reason } = isDestinationUnlocked(id, access);
      if (!unlocked) locks[id] = reason ?? 'Ainda bloqueado.';
    });
    Object.entries({ expeditions: 'expedition_post', altar: 'altar_deities', sanctuary: 'curse_sanctuary', pantheon: 'pantheon' }).forEach(([id, buildingId]) => {
      const building = buildings.find(b => b.id === buildingId);
      if (!building || building.level <= 0) locks[id as OfficeId] = `Construa na Vila: ${building?.name ?? 'prédio'}.`;
    });
    return locks;
  };

  const openOfficeScreen = (id: OfficeId) => {
    setShowOffices(false);
    if (id === 'forge') setShowForge(true);
    else if (id === 'fishing') setShowFishing(true);
    else if (id === 'alchemy') setShowAlchemy(true);
    else if (id === 'garden') setShowGarden(true);
    else if (id === 'expeditions') setShowExpeditions(true);
    else if (id === 'market') setShowMarket(true);
    else {
      setTownView(id === 'altar' ? 'deities' : id);
      setShowTown(true);
    }
  };

  const closeProvisionsHub = () => {
    setShowTavern(false);
    setShowFishing(false);
    setShowGarden(false);
    setShowAlchemy(false);
  };

  const closeEternityHub = () => {
    setPortalConfig(null);
    setShowPortalOverview(false);
    setShowAscension(false);
    setShowPrestigeTree(false);
    setShowVoid(false);
    setShowStars(false);
    setShowStarlight(false);
  };

  const activeEternityTab: EternityTabId | null =
    portalConfig?.kind === 'ascension' || (!portalConfig && showAscension) ? 'ascend'
      : portalConfig || showPortalOverview ? 'portal'
      : showPrestigeTree ? 'prestige'
        : showVoid ? 'void'
          : showStars ? 'stars'
            : showStarlight ? 'starlight'
              : null;

  const provisionsAccessState: ModalAccessState = {
    bossLevel: recordBossLevel,
    highestFloor: tower.maxFloor || 1,
    voidAscensions,
    buildings: buildings || [],
    outerSpaceUnlocked: Boolean(outerSpaceUnlocked),
    backroomsUnlockedTechs,
    riftsUnlocked: Boolean(backroomsUnlockedTechs?.includes('rift_tech')),
    industryUnlocked: Boolean(industry.scpFoundation?.unlocked) || (buildings || []).some(b => b.id === 'industry' && b.level > 0)
  };
  const provisionsLockedTabs: Partial<Record<'tavern' | 'fishing' | 'garden' | 'alchemy', string>> = {};
  for (const key of ['fishing', 'garden', 'alchemy'] as const) {
    const access = isDestinationUnlocked(key, provisionsAccessState);
    if (!access.unlocked) {
      provisionsLockedTabs[key] = access.reason || 'Requisitos não atingidos.';
    }
  }

  const hasIncursionOpen = Boolean(showRiftModal || dungeonActive || showMastery || openTacticalInHub);
  const activeIncursionTab: IncursionTabId | null = !hasIncursionOpen
    ? null
    : (incursionTabOverride ?? (showMastery ? 'mastery' : (dungeonActive || openTacticalInHub) ? 'dungeon' : 'rifts'));

  const incursionLockedTabs: Partial<Record<IncursionTabId, string>> = {};
  const riftsAccess = isDestinationUnlocked('rifts', provisionsAccessState);
  if (!riftsAccess.unlocked) {
    incursionLockedTabs.rifts = riftsAccess.reason || 'Requisitos não atingidos.';
  }
  const dungeonAccess = isDestinationUnlocked('dungeon', provisionsAccessState);
  if (!dungeonActive && !dungeonAccess.unlocked) {
    incursionLockedTabs.dungeon = dungeonAccess.reason || 'Requisitos não atingidos.';
    incursionLockedTabs.mastery = dungeonAccess.reason || 'Requisitos não atingidos.';
  }

  const closeIncursionsHub = () => {
    setIncursionTabOverride(null);
    setOpenTacticalInHub(false);
    setShowMastery(false);
    if (roguelikeRun.planetaryExpedition) {
      clearPlanetaryExpedition();
    }
    setShowRiftModal(false);
    if (dungeonActive) {
      exitDungeon();
    }
  };

  const selectIncursionTab = (tab: IncursionTabId) => {
    if (incursionLockedTabs[tab]) return;
    setIncursionTabOverride(tab);
    setShowRiftModal(tab === 'rifts');
    setShowMastery(tab === 'mastery');
  };

  const eternityLockedTabs: Partial<Record<EternityTabId, string>> = {};
  const prestigeAccess = isDestinationUnlocked('prestige', provisionsAccessState);
  if (souls <= 0 && !prestigeAccess.unlocked) {
    eternityLockedTabs.prestige = prestigeAccess.reason || 'Requisitos não atingidos.';
  }
  const starlightAccess = isDestinationUnlocked('starlight', provisionsAccessState);
  if (!starlightAccess.unlocked) {
    eternityLockedTabs.starlight = starlightAccess.reason || 'Requisitos não atingidos.';
  }

  const selectEternityTab = (tab: EternityTabId) => {
    if (eternityLockedTabs[tab]) return;
    if (tab === activeEternityTab) return;
    setPortalConfig(null);
    setShowPortalOverview(tab === 'portal');
    setShowAscension(tab === 'ascend');
    setShowPrestigeTree(tab === 'prestige');
    setShowVoid(tab === 'void');
    setShowStars(tab === 'stars');
    setShowStarlight(tab === 'starlight');
  };

  const selectProvisionsTab = (tab: 'tavern' | 'fishing' | 'garden' | 'alchemy') => {
    if (provisionsLockedTabs[tab]) return;
    setShowTavern(tab === 'tavern');
    setShowFishing(tab === 'fishing');
    setShowGarden(tab === 'garden');
    setShowAlchemy(tab === 'alchemy');
  };

  const closeJournalHub = () => {
    setShowQuests(false);
    setShowDailyRewards(false);
    setShowAchievements(false);
    setShowJourney(false);
  };

  const selectJournalTab = (tab: 'quests' | 'daily' | 'achievements' | 'journey') => {
    setShowQuests(tab === 'quests');
    setShowDailyRewards(tab === 'daily');
    setShowAchievements(tab === 'achievements');
    setShowJourney(tab === 'journey');
  };

  const activeJournalTab: 'quests' | 'daily' | 'achievements' | 'journey' | null =
    showQuests ? 'quests'
      : showDailyRewards ? 'daily'
        : showAchievements ? 'achievements'
          : showJourney ? 'journey'
            : null;

  const closeCodexHub = () => {
    setShowLeaderboard(false);
    setShowStats(false);
    setShowBestiary(false);
    setShowMuseum(false);
  };

  const selectCodexTab = (tab: 'leaderboard' | 'stats' | 'bestiary' | 'museum') => {
    setShowLeaderboard(tab === 'leaderboard');
    setShowStats(tab === 'stats');
    setShowBestiary(tab === 'bestiary');
    setShowMuseum(tab === 'museum');
  };

  const activeCodexTab: 'leaderboard' | 'stats' | 'bestiary' | 'museum' | null =
    showLeaderboard ? 'leaderboard'
      : showStats ? 'stats'
        : showBestiary ? 'bestiary'
          : showMuseum ? 'museum'
            : null;

  const activeProvisionsTab: 'tavern' | 'fishing' | 'garden' | 'alchemy' | null =
    showTavern ? 'tavern'
      : showFishing ? 'fishing'
        : showGarden ? 'garden'
          : showAlchemy ? 'alchemy'
            : null;

  const economyLockedTabs = getEconomyHubLockedTabs(provisionsAccessState);
  const closeEconomyHub = () => {
    setShowShop(false);
    setShowMarket(false);
  };
  const selectEconomyTab = (tab: EconomyTabId) => {
    if (economyLockedTabs[tab]) return;
    setShowShop(tab === 'shop');
    setShowMarket(tab === 'market');
  };
  const activeEconomyTab: EconomyTabId | null =
    showShop ? 'shop'
      : showMarket ? 'market'
        : null;
  const economyHubSummary = computeEconomyHubSummary({
    gold,
    souls,
    divinity,
    voidMatter,
    stock: marketStock,
    marketTrend,
    warEconomyPriceMultiplier: globalModifiers?.market?.warEconomyPriceMultiplier,
  });

  const powerLockedTabs = getPowerHubLockedTabs(provisionsAccessState);
  const closePowerHub = () => {
    setShowForge(false);
    setShowRunes(false);
    setShowElementalResonance(false);
    setShowVoidInfusion(false);
    setShowRelicChamber(false);
    setShowClassMastery(false);
  };
  const selectPowerTab = (tab: PowerTabId) => {
    if (powerLockedTabs[tab]) return;
    setShowForge(tab === 'forge');
    setShowRunes(tab === 'runes');
    setShowElementalResonance(tab === 'elemental_resonance');
    setShowVoidInfusion(tab === 'void_infusion');
    setShowRelicChamber(tab === 'relic_chamber');
    setShowClassMastery(tab === 'class_mastery');
  };
  const activePowerTab: PowerTabId | null =
    showForge ? 'forge'
      : showRunes ? 'runes'
        : showElementalResonance ? 'elemental_resonance'
          : showVoidInfusion ? 'void_infusion'
            : showRelicChamber ? 'relic_chamber'
              : showClassMastery ? 'class_mastery'
                : null;
  const maxCursedSlots = getDoctrineEffects(fusion?.state?.doctrine || null).cursedRelicSlots;
  const powerHubSummary = computePowerHubSummary({
    resources,
    runes,
    elementalEssences,
    voidMatter,
    equippedRelics,
    equippedCursedRelicIds: fusion?.state?.equippedCursedRelicIds,
    maxCursedSlots,
  });

  const [petsHubTab, setPetsHubTab] = useState<PetsHubTab>('care');
  const activePetsHubOpen = Boolean(showPetSpace || showBreedingModal);
  const resolvedPetsTab: PetsHubTab = showBreedingModal ? 'breeding' : petsHubTab;
  const closePetsHub = () => {
    setShowPetSpace(false);
    setShowBreedingModal(false);
    setPetsHubTab('care');
  };
  const selectPetsTab = (tab: PetsHubTab) => {
    setPetsHubTab(tab);
    setShowBreedingModal(tab === 'breeding');
    setShowPetSpace(tab !== 'breeding');
  };

  return (
    <Suspense fallback={<ModalLoadingFallback />}>
      {victory && <VictoryModal isOpen={victory} playTime={gameStats.playTime} ascensions={voidAscensions} onContinue={() => actions.setVictory(false)} />}
      {showLog && <LogModal isOpen={showLog} onClose={() => setShowLog(false)} logs={logs} />}
      {showHelp && <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />}
      {offlineGains && <OfflineModal offlineGains={offlineGains} factoryReport={industry.offlineReport} onClose={actions.closeOfflineModal} />}
      {showSettings && <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} actions={actions} importString={importString} setImportString={setImportString} autoSellRarity={autoSellRarity} autoSellUnlocked={isComfortUpgradeUnlocked('auto_sell', { starlightUpgrades, highestFloor: tower.maxFloor || 1, industryUnlocked: Boolean(industry.scpFoundation?.unlocked) || (buildings || []).some(b => b.id === 'industry' && b.level > 0), unlockedEraAutomations })} autoFeedPets={autoFeedPets} theme={theme} />}
      {showInventory && <InventoryModal isOpen={true} items={items} onClose={() => setShowInventory(false)} />}
      {showTower && <TowerModal isOpen={showTower} onClose={() => setShowTower(false)} tower={tower} freezeImmune={globalModifiers.combat.fusion.freezeImmune} actions={actions} starlight={starlight} />}
      {(showGuild || showExpeditions) && (
        <GuildModal
          isOpen={showGuild || showExpeditions}
          onClose={() => { setShowGuild(false); setShowExpeditions(false); }}
          guild={guild}
          gold={gold}
          actions={actions}
          guildQueue={guildQueue}
          initialTab={showExpeditions && !showGuild ? 'expeditions' : 'overview'}
          activeExpeditions={activeExpeditions || []}
          heroes={heroes}
          assignedPet={pets.find(p => p.assignment === 'expedition')}
          globalModifiers={globalModifiers}
          guildExpeditionSpeedup={backroomsFloor >= 72 && (backroomsFloor > 1 || backroomsUnlockedTechs.includes('meg_outpost')) ? 0.20 : 0}
          expeditionsOfficePanel={
            <OfficePostPanel office="expeditions" offices={offices} heroes={heroes}>
              <ExpeditionTargetSelect offices={offices} />
            </OfficePostPanel>
          }
        />
      )}
      {showArena && (
        <ArenaModal
          isOpen={showArena}
          onClose={() => setShowArena(false)}
          rank={arenaRank}
          glory={glory}
          heroes={heroes}
          opponents={arenaOpponents}
          onFight={actions.fightArena}
          adrenalineShotsAvailable={globalModifiers?.industry?.adrenalineShotsAvailable || 0}
          onUseAdrenalineShot={actions.useAdrenalineShot}
          socialBridges={socialBridges}
          megFrontier={megFrontier}
        />
      )}
      {/* HUB UNIFICADO: DIÁRIO (MISSÕES, DIÁRIAS, TÍTULOS & JORNADA) */}
      {activeJournalTab && (
        <TabbedHubModal
          isOpen
          title="Diário de Aventura"
          subtitle="Missões, recompensas diárias, títulos permanentes e árvore de jornada"
          testIdPrefix="journal-hub"
          tabs={[
            { id: 'quests', label: 'Missões' },
            { id: 'daily', label: 'Diárias' },
            { id: 'achievements', label: 'Títulos' },
            { id: 'journey', label: 'Jornada' }
          ]}
          activeTab={activeJournalTab}
          onSelectTab={selectJournalTab}
          onClose={closeJournalHub}
          renderTab={(tab) => {
            if (tab === 'quests') {
              return <QuestModal embedded quests={quests} onClose={closeJournalHub} onClaim={actions.claimQuest} />;
            }
            if (tab === 'daily') {
              return (
                <DailyRewardsModal
                  embedded
                  onClose={closeJournalHub}
                  dailyQuests={dailyQuests || []}
                  gameStats={gameStats}
                  claimLoginReward={claimLoginReward || actions.claimLoginReward}
                  claimDailyQuest={claimDailyQuest || actions.claimDailyQuest}
                  dailyLoginClaimed={dailyLoginClaimed}
                />
              );
            }
            if (tab === 'achievements') {
              return <AchievementsModal embedded isOpen achievements={achievements} stats={titleStats || gameStats} onClose={closeJournalHub} />;
            }
            return (
              <JourneyModal
                embedded
                isOpen
                onClose={closeJournalHub}
                state={{
                  bossLevel: recordBossLevel,
                  highestFloor: tower.maxFloor || 1,
                  voidAscensions,
                  buildings,
                  outerSpaceUnlocked,
                  riftsUnlocked: backroomsUnlockedTechs.includes('rift_tech'),
                  backroomsUnlockedTechs,
                  backroomsFloor: backroomsFloor || 1,
                  hasGuild: !!buildings.find(b => b.id === 'guild_hall' && b.level > 0),
                  mobaWarActive: mobaWarState?.battleActive,
                  playerTerritoriesCount: (territories || []).filter(t => t.owner === 'player').length,
                  industryUnlocked: !!buildings.find(b => b.id === 'industry' && b.level > 0)
                }}
                flowMetrics={{
                  scrap: backroomsResources?.scrap,
                  steelPlates: industry.inventory?.['steel_plate'],
                  industryPowerDeficit: industry.metrics.powerGenerated < industry.metrics.powerConsumed,
                  starlight,
                }}
                onNavigate={(destination) => {
                  closeJournalHub();
                  if (destination === 'town') { actions.visitTown(); setShowTown(true); }
                  else if (destination === 'tower') setShowTower(true);
                  else if (destination === 'world_boss') setShowWorldBoss(true);
                  else if (destination === 'guild') setShowGuild(true);
                  else if (destination === 'guild_war') setShowGuildWar(true);
                  else if (destination === 'backrooms') setShowBackrooms(true);
                  else if (destination === 'industry') setShowIndustry(true);
                  else if (destination === 'galaxy') setShowGalaxy(true);
                  else if (destination === 'starlight') setShowStarlight(true);
                }}
              />
            );
          }}
        />
      )}

      {/* HUB UNIFICADO: CÓDICE (RANK, STATUS, BESTIÁRIO & MUSEU) */}
      {activeCodexTab && (
        <TabbedHubModal
          isOpen
          title="Códice do Reino"
          subtitle="Classificação mundial, estatísticas, bestiário e museu de coleções"
          testIdPrefix="codex-hub"
          tabs={[
            { id: 'leaderboard', label: 'Rank' },
            { id: 'stats', label: 'Status' },
            { id: 'bestiary', label: 'Bestiário' },
            { id: 'museum', label: 'Museu' }
          ]}
          activeTab={activeCodexTab}
          onSelectTab={selectCodexTab}
          onClose={closeCodexHub}
          renderTab={(tab) => {
            if (tab === 'leaderboard') {
              return (
                <LeaderboardModal
                  embedded
                  isOpen
                  onClose={closeCodexHub}
                  entries={fakePlayers}
                  currentPower={partyPower}
                  combatPowerReport={combatPowerReport}
                  playerTowerFloor={tower?.maxFloor || tower?.floor || 1}
                  playerLevel={Math.max(1, ...(heroes || []).map(h => h.level || 1))}
                  playerGuildName={guild?.name}
                />
              );
            }
            if (tab === 'stats') {
              return (
                <StatisticsModal
                  embedded
                  isOpen
                  onClose={closeCodexHub}
                  stats={gameStats}
                  partyPower={partyPower}
                  partyDps={game.partyDps}
                  powerBreakdown={game.powerBreakdown}
                  team={activeHeroes}
                  recordBossLevel={recordBossLevel}
                  towerRecord={tower.maxFloor}
                  voidAscensions={voidAscensions}
                  achievements={{ unlocked: achievements.filter(a => a.isUnlocked).length, total: achievements.length }}
                />
              );
            }
            if (tab === 'bestiary') {
              return <BestiaryModal embedded isOpen onClose={closeCodexHub} monsterKills={monsterKills} cards={cards} collectionBonus={collectionBonus} />;
            }
            return (
              <MuseumModal
                embedded
                onClose={closeCodexHub}
                heroes={heroes}
                pets={pets}
                cards={cards}
                items={items}
                relics={town?.relics || []}
                collectionBonus={collectionBonus}
              />
            );
          }}
        />
      )}
      {showGalaxy && (
        <GalaxyModal
          isOpen={showGalaxy}
          onClose={() => setShowGalaxy(false)}
          galaxy={galaxy}
          onConquer={actions.attackSector}
          partyPower={partyPower}
          starlightUpgrades={starlightUpgrades}
          spaceship={spaceship}
          onUpgradeShip={upgradeSpaceship}
          onPreparePlanetaryRun={(sector) => {
            preparePlanetaryRun(sector.id, sector.name, sector.type as any, sector.level);
            setShowGalaxy(false);
            setShowRiftModal(true);
          }}
          fusionLoops={fusion}
          industryInventory={industry.inventory}
          rocketsLaunched={industry.rocketsLaunched}
          megTechs={backroomsUnlockedTechs}
          megFrontier={megFrontier}
          cosmicCycle={cosmicCycle}
          onOpenStarForge={() => {
            setShowGalaxy(false);
            setShowStarForge(true);
          }}
        />
      )}

      {/* HUB UNIFICADO: TAVERNA, PESCA, JARDIM & ALQUIMIA */}
      {activeProvisionsTab && (
        <ProvisionsHubModal
          isOpen
          activeTab={activeProvisionsTab}
          onSelectTab={selectProvisionsTab}
          onClose={closeProvisionsHub}
          summary={{
            fishCount: resources.fish || 0,
            herbsCount: resources.herbs || 0,
            activeDishesCount: fusion?.state?.dishBuffs?.length || 0,
            sedativeStock: Math.floor(industry.inventory['alchemy_sedative'] || 0)
          }}
          lockedTabs={provisionsLockedTabs}
          showLockedSystems={showLockedSystems}
          renderTab={(tab) => {
            if (tab === 'tavern') {
              return (
                <TavernModal
                  embedded
                  heroes={heroes}
                  gold={gold}
                  tavernPurchases={gameStats.tavernPurchases || 0}
                  heroPity={gameStats.heroPity || 0}
                  petPity={gameStats.petPity || 0}
                  summonTavern={actions.summonTavernLine}
                  onClose={closeProvisionsHub}
                  setGold={setGold}
                  onDiceWin={(actions as any).onDiceWin}
                  onDicePerfectWin={(actions as any).onDicePerfectWin}
                  backroomsFloor={backroomsFloor}
                  isBackroomsUnlocked={isBackroomsUnlocked}
                  fusionLoops={fusion}
                />
              );
            }
            if (tab === 'fishing') {
              return (
                <FishingModal
                  embedded
                  isOpen
                  onClose={closeProvisionsHub}
                  fishCount={resources.fish || 0}
                  legendaryCount={gameStats.legendaryFishCount || 0}
                  onCast={() => actions.manualFish?.()}
                  fishSpecies={fusion.state.fishSpecies}
                  items={items}
                  convertSeasonalFish={convertSeasonalFish}
                >
                  <OfficePostPanel office="fishing" offices={offices} heroes={heroes} />
                </FishingModal>
              );
            }
            if (tab === 'garden') {
              return (
                <GardenModal
                  embedded
                  isOpen
                  onClose={closeProvisionsHub}
                  plots={gardenPlots || []}
                  setPlots={setGardenPlots}
                  resources={resources}
                  setResources={setResources}
                  gold={gold}
                  setGold={setGold}
                  gardenSpeedMult={(patronDeity === 'gaya' ? 1.15 + (deityLevel - 1) * 0.05 : 1.0) * (backroomsUnlockedTechs.includes('cult_rotation') ? 1.10 : 1.0) * (globalModifiers?.collection?.gardenSpeedMult || 1.0)}
                  voidOvergrowthActive={voidOvergrowthActive}
                  voidHarvestRuneFragments={globalModifiers?.layer5?.voidHarvestRuneFragments}
                  voidHarvestRareMinerals={globalModifiers?.layer5?.voidHarvestRareMinerals}
                  onHerbHarvested={fusion?.addHerbSpecies}
                >
                  <OfficePostPanel office="garden" offices={offices} heroes={heroes} />
                </GardenModal>
              );
            }
            return (
              <AlchemyModal
                embedded
                isOpen
                onClose={closeProvisionsHub}
                resources={resources}
                activePotions={activePotions || []}
                brewPotion={actions.brewPotion}
                sedativeStock={Math.floor(industry.inventory['alchemy_sedative'] || 0)}
              >
                <OfficePostPanel office="alchemy" offices={offices} heroes={heroes}><AlchemyPotionSelect offices={offices} /></OfficePostPanel>
              </AlchemyModal>
            );
          }}
        />
      )}

      {showOffices && (
        <OfficesModal
          isOpen={showOffices}
          onClose={() => setShowOffices(false)}
          offices={offices}
          heroes={heroes}
          locks={getOfficeLocks()}
          onOpen={openOfficeScreen}
          automation={logistics.layerAutomation}
          onToggleAutomation={logistics.toggleLayerAutomation}
        />
      )}

      {/* HUB UNIFICADO: ECONOMIA & COMÉRCIO */}
      {activeEconomyTab && (
        <EconomyHubModal
          isOpen
          activeTab={activeEconomyTab}
          onSelectTab={selectEconomyTab}
          onClose={closeEconomyHub}
          summary={economyHubSummary}
          lockedTabs={economyLockedTabs}
          showLockedSystems={showLockedSystems}
          renderTab={(tab) => {
            if (tab === 'shop') {
              return (
                <ShopModal
                  embedded
                  isOpen
                  onClose={closeEconomyHub}
                  souls={souls}
                  talents={talents}
                  boss={boss}
                  actions={actions}
                />
              );
            }
            return (
              <MarketModal
                embedded
                isOpen
                onClose={closeEconomyHub}
                stock={marketStock || []}
                buyItem={buyMarketItem}
                gold={gold}
                divinity={divinity}
                voidMatter={voidMatter}
                timer={marketTimer}
                resources={resources}
                sellOre={sellOre}
                globalModifiers={globalModifiers}
                fusionLoops={fusion}
                marketTrend={marketTrend}
                industryInventory={industry.inventory}
                marketHallLevel={buildings.find(b => b.id === 'market_hall')?.level || 0}
                unlockedMegTechs={backroomsUnlockedTechs}
              >
                <OfficePostPanel office="market" offices={offices} heroes={heroes}>
                  <MerchantWishlist offices={offices} />
                </OfficePostPanel>
              </MarketModal>
            );
          }}
        />
      )}

      {/* RIFT OVERLAY */}
      {activeRift && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-stone-900 border border-stone-700 border-l-4 border-l-red-500 text-stone-100 px-4 py-2 rounded z-50 flex items-center gap-4">
          <span className="font-semibold text-sm">
            {activeRift.name}
          </span>
          <span className="text-xl tabular-nums text-yellow-400 font-bold">{riftTimer}s</span>
          <button
            onClick={() => exitRift(false)}
            className="bg-stone-800 hover:bg-stone-700 px-3 py-1 rounded text-xs border border-stone-600 font-semibold transition-colors"
          >
            Abandon
          </button>
        </div>
      )}

      {/* HUB UNIFICADO: FENDAS & MASMORRAS */}
      {activeIncursionTab && (
        <IncursionsHubModal
          isOpen
          activeTab={activeIncursionTab}
          onSelectTab={selectIncursionTab}
          onClose={closeIncursionsHub}
          summary={{
            keys: keys || 0,
            dungeonTokens: resources.dungeonTokens || 0,
            highestRiftFloor: gameStats?.highestRiftFloor || 0,
            riftFragments: riftFragments || 0,
            dungeonActive: Boolean(dungeonActive),
            riftActive: Boolean(riftState?.active),
          }}
          lockedTabs={incursionLockedTabs}
          showLockedSystems={showLockedSystems}
          renderTab={(tab) => {
            if (tab === 'rifts') {
              return (
                <RiftModal
                  embedded
                  isOpen
                  onClose={closeIncursionsHub}
                  riftState={riftState}
                  startRift={startRift}
                  selectBlessing={selectBlessing}
                  exitRift={exitRift}
                  gameStats={gameStats}
                  expeditionModes={expeditionModes}
                  cards={cards}
                  industryInventory={industry.inventory}
                  mechanizedCardsFused={mechanizedCardsFused}
                  fuseMechanizedCards={fuseMechanizedCards}
                  collectionBonus={collectionBonus}
                  resolveRiftEvent={actions.resolveRiftEvent}
                  planetaryExpedition={roguelikeRun.planetaryExpedition}
                />
              );
            }
            if (tab === 'mastery') {
              return (
                <DungeonMasteryModal
                  embedded
                  isOpen
                  onClose={closeIncursionsHub}
                  mastery={dungeonMastery}
                  tokens={resources.dungeonTokens || 0}
                  buyUpgrade={buyMasteryUpgrade}
                />
              );
            }
            if (dungeonActive || openTacticalInHub) {
              return (
                <DungeonModal
                  embedded
                  dungeon={dungeonState}
                  onMove={(dx, dy) => {
                    const event = moveDungeon(dx, dy);
                    if (event) handleDungeonEvent(event);
                  }}
                  onDescend={descendDungeon}
                  onExit={exitDungeon}
                  onOpenMastery={() => selectIncursionTab('mastery')}
                  expeditionModes={expeditionModes}
                  tacticalOpen={openTacticalInHub}
                  onCloseTactical={() => setOpenTacticalInHub(false)}
                />
              );
            }
            return (
              <IncursionsDungeonLobby
                keys={keys || 0}
                onEnterDungeon={() => actions.enterDungeon?.(boss?.level || 1)}
                onOpenTactical={expeditionModes ? () => setOpenTacticalInHub(true) : undefined}
              />
            );
          }}
        />
      )}
      {showGuildWar && (() => {
        const handleBombard = (id: string, strikeId: SiegeStrikeId) => {
          const strike = SIEGE_STRIKES[strikeId];
          if (canPayItems(industry.inventory, strike)) {
            industry.setIndustryState(prev => ({
              ...prev,
              inventory: {
                ...prev.inventory,
                [strike.itemId]: (prev.inventory[strike.itemId] || 0) - strike.amount
              }
            }));
            actions.bombardTerritory(id, strike.multiplier, strike.name);
          }
        };
        const closeProvisionsHub = () => {
    setShowTavern(false);
    setShowFishing(false);
    setShowGarden(false);
    setShowAlchemy(false);
  };

  const closeEternityHub = () => {
    setPortalConfig(null);
    setShowPortalOverview(false);
    setShowAscension(false);
    setShowPrestigeTree(false);
    setShowVoid(false);
    setShowStars(false);
    setShowStarlight(false);
  };

  const activeEternityTab: EternityTabId | null =
    portalConfig?.kind === 'ascension' || (!portalConfig && showAscension) ? 'ascend'
      : portalConfig || showPortalOverview ? 'portal'
      : showPrestigeTree ? 'prestige'
        : showVoid ? 'void'
          : showStars ? 'stars'
            : showStarlight ? 'starlight'
              : null;

  const provisionsAccessState: ModalAccessState = {
    bossLevel: recordBossLevel,
    highestFloor: tower.maxFloor || 1,
    voidAscensions,
    buildings: buildings || [],
    outerSpaceUnlocked: Boolean(outerSpaceUnlocked),
    backroomsUnlockedTechs,
    riftsUnlocked: Boolean(backroomsUnlockedTechs?.includes('rift_tech')),
    industryUnlocked: Boolean(industry.scpFoundation?.unlocked) || (buildings || []).some(b => b.id === 'industry' && b.level > 0)
  };
  const provisionsLockedTabs: Partial<Record<'tavern' | 'fishing' | 'garden' | 'alchemy', string>> = {};
  for (const key of ['fishing', 'garden', 'alchemy'] as const) {
    const access = isDestinationUnlocked(key, provisionsAccessState);
    if (!access.unlocked) {
      provisionsLockedTabs[key] = access.reason || 'Requisitos não atingidos.';
    }
  }

  const hasIncursionOpen = Boolean(showRiftModal || dungeonActive || showMastery || openTacticalInHub);
  const activeIncursionTab: IncursionTabId | null = !hasIncursionOpen
    ? null
    : (incursionTabOverride ?? (showMastery ? 'mastery' : (dungeonActive || openTacticalInHub) ? 'dungeon' : 'rifts'));

  const incursionLockedTabs: Partial<Record<IncursionTabId, string>> = {};
  const riftsAccess = isDestinationUnlocked('rifts', provisionsAccessState);
  if (!riftsAccess.unlocked) {
    incursionLockedTabs.rifts = riftsAccess.reason || 'Requisitos não atingidos.';
  }
  const dungeonAccess = isDestinationUnlocked('dungeon', provisionsAccessState);
  if (!dungeonActive && !dungeonAccess.unlocked) {
    incursionLockedTabs.dungeon = dungeonAccess.reason || 'Requisitos não atingidos.';
    incursionLockedTabs.mastery = dungeonAccess.reason || 'Requisitos não atingidos.';
  }

  const closeIncursionsHub = () => {
    setIncursionTabOverride(null);
    setOpenTacticalInHub(false);
    setShowMastery(false);
    if (roguelikeRun.planetaryExpedition) {
      clearPlanetaryExpedition();
    }
    setShowRiftModal(false);
    if (dungeonActive) {
      exitDungeon();
    }
  };

  const selectIncursionTab = (tab: IncursionTabId) => {
    if (incursionLockedTabs[tab]) return;
    setIncursionTabOverride(tab);
    setShowRiftModal(tab === 'rifts');
    setShowMastery(tab === 'mastery');
  };

  const eternityLockedTabs: Partial<Record<EternityTabId, string>> = {};
  const prestigeAccess = isDestinationUnlocked('prestige', provisionsAccessState);
  if (souls <= 0 && !prestigeAccess.unlocked) {
    eternityLockedTabs.prestige = prestigeAccess.reason || 'Requisitos não atingidos.';
  }
  const starlightAccess = isDestinationUnlocked('starlight', provisionsAccessState);
  if (!starlightAccess.unlocked) {
    eternityLockedTabs.starlight = starlightAccess.reason || 'Requisitos não atingidos.';
  }

  const selectEternityTab = (tab: EternityTabId) => {
    if (eternityLockedTabs[tab]) return;
    if (tab === activeEternityTab) return;
    setPortalConfig(null);
    setShowPortalOverview(tab === 'portal');
    setShowAscension(tab === 'ascend');
    setShowPrestigeTree(tab === 'prestige');
    setShowVoid(tab === 'void');
    setShowStars(tab === 'stars');
    setShowStarlight(tab === 'starlight');
  };

  const selectProvisionsTab = (tab: 'tavern' | 'fishing' | 'garden' | 'alchemy') => {
    if (provisionsLockedTabs[tab]) return;
    setShowTavern(tab === 'tavern');
    setShowFishing(tab === 'fishing');
    setShowGarden(tab === 'garden');
    setShowAlchemy(tab === 'alchemy');
  };

  const closeJournalHub = () => {
    setShowQuests(false);
    setShowDailyRewards(false);
    setShowAchievements(false);
    setShowJourney(false);
  };

  const selectJournalTab = (tab: 'quests' | 'daily' | 'achievements' | 'journey') => {
    setShowQuests(tab === 'quests');
    setShowDailyRewards(tab === 'daily');
    setShowAchievements(tab === 'achievements');
    setShowJourney(tab === 'journey');
  };

  const activeJournalTab: 'quests' | 'daily' | 'achievements' | 'journey' | null =
    showQuests ? 'quests'
      : showDailyRewards ? 'daily'
        : showAchievements ? 'achievements'
          : showJourney ? 'journey'
            : null;

  const closeCodexHub = () => {
    setShowLeaderboard(false);
    setShowStats(false);
    setShowBestiary(false);
    setShowMuseum(false);
  };

  const selectCodexTab = (tab: 'leaderboard' | 'stats' | 'bestiary' | 'museum') => {
    setShowLeaderboard(tab === 'leaderboard');
    setShowStats(tab === 'stats');
    setShowBestiary(tab === 'bestiary');
    setShowMuseum(tab === 'museum');
  };

  const activeCodexTab: 'leaderboard' | 'stats' | 'bestiary' | 'museum' | null =
    showLeaderboard ? 'leaderboard'
      : showStats ? 'stats'
        : showBestiary ? 'bestiary'
          : showMuseum ? 'museum'
            : null;

  const activeProvisionsTab: 'tavern' | 'fishing' | 'garden' | 'alchemy' | null =
    showTavern ? 'tavern'
      : showFishing ? 'fishing'
        : showGarden ? 'garden'
          : showAlchemy ? 'alchemy'
            : null;

  const economyLockedTabs = getEconomyHubLockedTabs(provisionsAccessState);
  const closeEconomyHub = () => {
    setShowShop(false);
    setShowMarket(false);
  };
  const selectEconomyTab = (tab: EconomyTabId) => {
    if (economyLockedTabs[tab]) return;
    setShowShop(tab === 'shop');
    setShowMarket(tab === 'market');
  };
  const activeEconomyTab: EconomyTabId | null =
    showShop ? 'shop'
      : showMarket ? 'market'
        : null;
  const economyHubSummary = computeEconomyHubSummary({
    gold,
    souls,
    divinity,
    voidMatter,
    stock: marketStock,
    marketTrend,
    warEconomyPriceMultiplier: globalModifiers?.market?.warEconomyPriceMultiplier,
  });

  const powerLockedTabs = getPowerHubLockedTabs(provisionsAccessState);
  const closePowerHub = () => {
    setShowForge(false);
    setShowRunes(false);
    setShowElementalResonance(false);
    setShowVoidInfusion(false);
    setShowRelicChamber(false);
    setShowClassMastery(false);
  };
  const selectPowerTab = (tab: PowerTabId) => {
    if (powerLockedTabs[tab]) return;
    setShowForge(tab === 'forge');
    setShowRunes(tab === 'runes');
    setShowElementalResonance(tab === 'elemental_resonance');
    setShowVoidInfusion(tab === 'void_infusion');
    setShowRelicChamber(tab === 'relic_chamber');
    setShowClassMastery(tab === 'class_mastery');
  };
  const activePowerTab: PowerTabId | null =
    showForge ? 'forge'
      : showRunes ? 'runes'
        : showElementalResonance ? 'elemental_resonance'
          : showVoidInfusion ? 'void_infusion'
            : showRelicChamber ? 'relic_chamber'
              : showClassMastery ? 'class_mastery'
                : null;
  const maxCursedSlots = getDoctrineEffects(fusion?.state?.doctrine || null).cursedRelicSlots;
  const powerHubSummary = computePowerHubSummary({
    resources,
    runes,
    elementalEssences,
    voidMatter,
    equippedRelics,
    equippedCursedRelicIds: fusion?.state?.equippedCursedRelicIds,
    maxCursedSlots,
  });

  return (
          <GuildWarModal
            onClose={() => setShowGuildWar(false)}
            territories={territories}
            onUpgrade={actions.upgradeTerritory}
            onAdvanceMap={actions.advanceGuildWarMap}
            partyPower={partyPower}
            guild={guild}
            backroomsFloor={isBackroomsUnlocked ? backroomsFloor : undefined}
            foundEntrances={foundEntrances}
            clanAssault={clanAssault.assault}
            guildDefense={guildDefense}
            onReinforce={reinforceTerritory}
            guildExpedition={guildExpedition}
            onToggleExpedition={toggleGuildExpedition}
            gold={gold}
            industryInventory={industry.inventory}
            onBombard={handleBombard}
            mobaWarState={mobaWarState}
            onStartMobaWar={(id) => actions.startMobaWar?.(id)}
            onDefendTerritory={() => actions.startTerritoryDefense?.()}
            onSetMobaStance={(stance) => actions.setMobaStance?.(stance)}
            onUseMobaAbility={(abilityId, options) => actions.useMobaAbility?.(abilityId, options)}
            onSetMobaLane={(unitId, lane) => actions.setMobaLane?.(unitId, lane)}
            activeHeroes={activeHeroes}
            backroomsResources={backroomsResources}
            containedEntities={containedEntities.map((e: any) => e.entityId || e.id || e)}
            onUpgradeTerritoryModule={actions.upgradeTerritoryModule}
            onSummonMobaEntity={actions.summonMobaEntity}
            onMobaNoclipFlank={actions.mobaNoclipFlank}
            socialBridges={socialBridges}
          />
        );
      })()}

      {activePetsHubOpen && (
        <PetsHubModal
          isOpen
          activeTab={resolvedPetsTab}
          onSelectTab={selectPetsTab}
          onClose={closePetsHub}
          pets={pets}
          gold={gold}
          souls={souls}
          autoFeedPets={autoFeedPets}
          onToggleAutoFeed={actions.toggleAutoFeedPets}
          onFeedGold={(id) => actions.feedPet('gold', id)}
          onFeedSouls={(id) => actions.feedPet('souls', id)}
          onAssignPet={(id, assign) => actions.assignPet && actions.assignPet(id, assign)}
          breedPets={breedPets}
          fusionLoops={fusion}
          backroomsResources={backroomsResources}
          industryInventory={industry.inventory}
          hybridAvatar={hybridAvatar}
          megFrontier={megFrontier}
        />
      )}
      {showTown && (
        <TownModal
          isOpen={showTown}
          initialView={townView}
          onClose={() => setShowTown(false)}
          buildings={buildings}
          gold={gold}
          upgradeBuilding={upgradeBuilding}
          buildingCostMult={globalModifiers.market.buildingCostMultiplier}
          tower={tower}
          openIndustry={() => { setShowIndustry(true); setShowTown(false); }}
          openForge={() => { setShowForge(true); setShowTown(false); }}
          openFishing={() => { setShowFishing(true); setShowTown(false); }}
          openAlchemy={() => { setShowAlchemy(true); setShowTown(false); }}
          openExpeditions={() => { setShowExpeditions(true); setShowTown(false); }}
          openGarden={() => { setShowGarden(true); setShowTown(false); }}
          openRunes={() => { setShowRunes(true); setShowTown(false); }}
          heroes={heroes}
          monuments={monuments}
          enshrineHero={enshrineHero}
          officePanels={{
            altar: <OfficePostPanel office="altar" offices={offices} heroes={heroes}><OfferingLimits offices={offices} /></OfficePostPanel>,
            sanctuary: <OfficePostPanel office="sanctuary" offices={offices} heroes={heroes}><CurseChoices offices={offices} /></OfficePostPanel>,
            pantheon: <OfficePostPanel office="pantheon" offices={offices} heroes={heroes} />
          }}
          patronDeity={patronDeity}
          deityLevel={deityLevel}
          deityFavor={deityFavor}
          deityEnergy={deityEnergy}
          pledgeDeity={pledgeDeity}
          offerToDeity={offerToDeity}
          hasDonatedHighTierIndustry={hasDonatedHighTierIndustry}
          industryInventory={industry.inventory}
          souls={souls}
          divinity={divinity}
          invokeWeather={invokeWeather}
          resources={resources}
          openBackrooms={() => { setShowBackrooms(true); setShowTown(false); }}
          openGuild={() => { setShowGuild(true); setShowTown(false); }}
          openMarket={() => { setShowMarket(true); setShowTown(false); }}
          openPetSpace={() => { setShowPetSpace(true); setShowTown(false); }}
          setBuildings={setBuildings}
          bossLevel={recordBossLevel}
          backroomsUnlockedTechs={backroomsUnlockedTechs}
          voidAscensions={voidAscensions}
        />
      )}
      {showIndustry && (
        <IndustryModal
          logistics={logistics}
          isOpen={showIndustry}
          onClose={() => setShowIndustry(false)}
          industryState={industry}
          gold={gold}
          buyMachine={(cost, execute) => { if (gold >= cost) { setGold(g => g - cost); execute(); } }}
          assignedPet={pets.find(p => p.assignment === 'industry')}
          orderClients={{ town: true, guild: Boolean(guild), meg: backroomsFloor > 1 || backroomsUnlockedTechs.length > 0 }}
          onOrderReward={actions.payIndustryOrder}
          onRocketLaunched={actions.claimRocketLaunch}
          costReduction={town?.relics?.find(r => r.id === 'relic_gear')?.count ? (town.relics.find(r => r.id === 'relic_gear')!.count * 0.10) : 0}
          backroomsFloor={backroomsFloor}
          backroomsUnlockedTechs={backroomsUnlockedTechs}
          fighting={isFighting(heroes, tower)}
          initialTab={industryTab}
          onOpenScpSite={() => { setMegSection('sitio19'); setShowIndustry(false); setShowBackrooms(true); }}
        />
      )}
      {activeEvent && (
        <TownEventWidget
          event={activeEvent}
          actions={actions}
          onDismiss={() => actions.dismissEvent()}
        />
      )}

      {showStarForge && (
        <StarForgeModal
          isOpen={showStarForge}
          onClose={() => setShowStarForge(false)}
          starFragments={resources.starFragments || 0}
          gold={gold}
          onCraft={actions.craftStarForgedItem}
          dailyUsesRemaining={Math.max(0, 5 + (globalModifiers?.industry?.starForgeExtraAttempts || 0) - starForgeDailyUses)}
          maxDailyUses={5 + (globalModifiers?.industry?.starForgeExtraAttempts || 0)}
          perfectModChanceBonus={(globalModifiers?.industry?.starForgePerfectModChance || 0) + (cosmicCycle?.starForgeSynergy.fleetPerfectBonus || 0)}
          classMastery={classMastery}
          cosmicCycle={cosmicCycle}
          spaceOres={fusion.state.spaceOres}
          onRefineSpaceOre={refineSpaceOre}
        />
      )}
      {showWorldBoss && (
        <WorldBossModal
          isOpen={showWorldBoss}
          onClose={() => setShowWorldBoss(false)}
          worldBoss={worldBoss || null}
          personalDamage={worldBossDamage || 0}
          canClaim={worldBossCanClaim || false}
          cooldownUntil={worldBossCooldownUntil}
          siegeShieldStock={industry.inventory[SIEGE_SHIELD_ITEM] || 0}
          siegeShieldUntil={worldBossSiegeShieldUntil}
          attackAction={actions.attackWorldBoss}
          claimAction={actions.claimWorldBossReward}
        />
      )}
      {showDevTools && (
        <DevToolsModal
          isOpen={showDevTools}
          onClose={() => setShowDevTools(false)}
          setGold={setGold}
          setSouls={setSouls}
          setDivinity={setDivinity}
          setStarlight={setStarlight}
          setHeroes={setHeroes}
          setItems={setItems}
          setAchievements={setAchievements}
          setBuildings={setBuildings}
          setGameSpeed={setGameSpeed}
          gameSpeed={gameSpeed}
          setOuterSpaceUnlocked={setOuterSpaceUnlocked}
          showLockedSystems={showLockedSystems}
          onToggleShowLockedSystems={onToggleShowLockedSystems}
        />
      )}

      {/* HUB UNIFICADO: ETERNIDADE & PRESTÍGIO */}
      {activeEternityTab && (
        <EternityHubModal
          isOpen
          activeTab={activeEternityTab}
          onSelectTab={selectEternityTab}
          onClose={closeEternityHub}
          summary={{
            souls,
            divinity,
            voidMatter,
            voidAscensions,
            starlight,
          }}
          lockedTabs={eternityLockedTabs}
          showLockedSystems={showLockedSystems}
          onTriggerRebirth={() => actions.triggerRebirth?.()}
          renderTab={(tab) => {
            if (tab === 'portal' || tab === 'ascend') {
              if (portalConfig) {
                return (
                  <PortalResetModal
                    embedded
                    isOpen
                    kind={portalConfig.kind}
                    title={portalConfig.title}
                    message={portalConfig.message}
                    warning={portalConfig.warning}
                    soulsGained={portalConfig.soulsGained}
                    currentSouls={souls}
                    voidAscensions={voidAscensions}
                    extraBuildingSlots={getStarlightSynergyBonuses(starlightUpgrades).extraPreservationSlots}
                    rewardText={portalConfig.rewardText}
                    onConfirm={portalConfig.onConfirm || (() => {})}
                    onCancel={() => setPortalConfig(null)}
                    hasRealityAnchor={getFactoryPerks(industry.era, industry.keptPerks).includes('reality_anchor')}
                    hasPortalStabilizer={getFactoryPerks(industry.era, industry.keptPerks).includes('portal_stabilizer')}
                    buildings={buildings}
                    heroes={heroes}
                    fusionLoops={portalConfig.offerDoctrine ? fusion : undefined}
                  />
                );
              }
              if (tab === 'ascend') {
                return (
                  <EternityAscensionOverview
                    towerFloor={tower.floor}
                    voidAscensions={voidAscensions}
                    onTriggerAscension={() => actions.triggerAscension()}
                  />
                );
              }
              return (
                <EternityPortalOverview
                  souls={souls}
                  voidAscensions={voidAscensions}
                  onTriggerRebirth={() => actions.triggerRebirth?.()}
                />
              );
            }
            if (tab === 'prestige') {
              return (
                <PrestigeTreeModal
                  embedded
                  isOpen
                  onClose={closeEternityHub}
                  souls={souls}
                  prestigeNodes={prestigeNodes}
                  onBuyNode={actions.buyPrestigeNode}
                />
              );
            }
            if (tab === 'void') {
              return (
                <VoidModal
                  embedded
                  isOpen
                  onClose={closeEternityHub}
                  voidMatter={voidMatter}
                  actions={actions}
                  voidAscensions={voidAscensions}
                  voidActive={voidActive}
                  voidTimer={voidTimer}
                />
              );
            }
            if (tab === 'stars') {
              return (
                <StarChartModal
                  embedded
                  isOpen
                  onClose={closeEternityHub}
                  divinity={divinity}
                  constellations={constellations}
                  actions={actions}
                />
              );
            }
            return (
              <StarlightModal
                embedded
                isOpen
                onClose={closeEternityHub}
                starlight={starlight}
                upgrades={starlightUpgrades}
                onBuy={actions.buyStarlightUpgrade}
                industryInventory={industry.inventory}
                layerAutomation={{
                  config: logistics.layerAutomation,
                  onToggle: logistics.toggleLayerAutomation
                }}
                eraAutomations={unlockedEraAutomations}
              />
            );
          }}
        />
      )}

      {showBackrooms && (
        <BackroomsManagerModal
          isOpen={showBackrooms}
          onClose={() => { setShowBackrooms(false); setMegSection(undefined); }}
          initialSection={megSection}
          scpSite={industry}
          scpOpen={Boolean(industry.scpFoundation?.unlocked) || checkScpUnlockCondition(industry, [], backroomsFloor)}
          currentTutorialIndex={currentTutorialIndex}
          explorers={backroomsExplorers}
          heroes={heroes}
          outpost={backroomsOutpost}
          resources={backroomsResources}
          logs={backroomsLogs}
          unlockedTechs={backroomsUnlockedTechs}
          floor={backroomsFloor}
          floorProgress={backroomsFloorProgress}
          bossHp={backroomsBossHp}
          containedEntities={containedEntities}
          sectorModules={sectorModules}
          activeNoclipEvent={activeNoclipEvent}
          dimensionalInstability={dimensionalInstability}
          encounterChoices={encounterChoices}
          laplaceState={laplaceState}
          isSoundOn={game.isSoundOn}
          heroPower={partyPower}
          guildStatus={toMegGuildStatus(guild, foundEntrances)}
          onNavigate={(target) => {
            setShowBackrooms(false);
            // Sem a Sede da Guilda construída, o caminho começa na Vila
            if (!buildings.some(b => b.id === 'guild_hall' && b.level > 0)) { actions.visitTown(); setShowTown(true); }
            else if (target === 'guild') setShowGuild(true);
            else setShowGuildWar(true);
          }}
          liminalMarket={liminalMarket}
          megFrontier={megFrontier}
          actions={{
            recruitExplorer,
            enlistMegHero,
            dismissMegHero,
            sendExplorer,
            recallExplorer,
            restExplorer,
            useAlmondWater,
            upgradeOutpost,
            craftGear,
            researchTech,
            captureEntity,
            resolveNoclip,
            upgradeSectorModule,
            sealDimensionalRift,
            unlockExplorerTalent,
            requestLaplaceAid,
            chooseEncounter
          }}
        />
      )}

      {/* HUB UNIFICADO: FORJA & PODER */}
      {activePowerTab && (
        <PowerHubModal
          isOpen
          activeTab={activePowerTab}
          onSelectTab={selectPowerTab}
          onClose={closePowerHub}
          summary={powerHubSummary}
          lockedTabs={powerLockedTabs}
          showLockedSystems={showLockedSystems}
          renderTab={(tab) => {
            if (tab === 'forge') {
              return (
                <ForgeModal
                  embedded
                  resources={resources}
                  forgeUpgrade={actions.forgeUpgrade}
                  starlightUpgrades={starlightUpgrades}
                  onOreMined={actions.recordOreMined}
                  onClose={closePowerHub}
                  setResources={setResources}
                  backroomsFloor={backroomsFloor}
                  isBackroomsUnlocked={isBackroomsUnlocked}
                  isMiningFrenzy={isMiningFrenzy}
                  setIsMiningFrenzy={setIsMiningFrenzy}
                >
                  <OfficePostPanel office="forge" offices={offices} heroes={heroes}><ForgeOreSelect offices={offices} /></OfficePostPanel>
                </ForgeModal>
              );
            }
            if (tab === 'runes') {
              return (
                <RuneModal
                  embedded
                  isOpen
                  onClose={closePowerHub}
                  items={items}
                  resources={resources}
                  souls={souls}
                  actions={{ craftRune, socketRune, combineRunes }}
                  runes={runes || []}
                />
              );
            }
            if (tab === 'elemental_resonance') {
              return (
                <ElementalResonanceModal
                  embedded
                  isOpen
                  onClose={closePowerHub}
                  elementalResonance={elementalResonance}
                  elementalEssences={elementalEssences}
                  actions={actions}
                />
              );
            }
            if (tab === 'void_infusion') {
              return (
                <VoidInfusionModal
                  embedded
                  isOpen
                  onClose={closePowerHub}
                  items={items}
                  voidMatter={voidMatter}
                  actions={actions}
                  industryInventory={industry.inventory}
                />
              );
            }
            if (tab === 'relic_chamber') {
              return (
                <RelicChamberModal
                  embedded
                  isOpen
                  onClose={closePowerHub}
                  ownedRelics={ownedRelics}
                  equippedRelics={equippedRelics}
                  gold={gold}
                  souls={souls}
                  voidMatter={voidMatter}
                  actions={actions}
                  unpurifiedRelics={unpurifiedRelics}
                  unlockedRiftPerks={unlockedRiftPerks}
                  purifyRelic={purifyRelic}
                  fusionLoops={fusion}
                  curseBuild={analyzeCurseBuild(heroes, synergies, {
                    ...globalModifiers.combat.fusion,
                    skillHealMult: resolveCursedCombatProfile(globalModifiers.combat.fusion.cursedRelics).skillHealMult
                  })}
                />
              );
            }
            return (
              <ClassMasteryModal
                embedded
                isOpen
                onClose={closePowerHub}
                classMastery={classMastery}
                heroes={heroes}
                onBuyTalent={actions.buyClassTalent}
              />
            );
          }}
        />
      )}
    </Suspense>
  );
}
