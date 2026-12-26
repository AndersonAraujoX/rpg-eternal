import { useState, useEffect, useRef, Suspense } from 'react';
import { useGame } from './hooks/useGame';
import { useIndustry } from './hooks/useIndustry';
import { Header } from './components/Header';
import { HeroList } from './components/HeroList';
import { BattleArea } from './components/BattleArea';
import { GameLog } from './components/GameLog';
import { PetList } from './components/PetList';
import { TownEventWidget } from './components/TownEventWidget';
import { NpcTutorialGuide } from './components/NpcTutorialGuide';
import { NpcGuideTab } from './components/NpcGuideTab';
import { AriaSidebar } from './components/AriaSidebar';
import { TUTORIAL_STEPS } from './data/npcTutorial';
import { GlobalDock } from './components/common/GlobalDock';
import { ModalLoadingFallback } from './components/common/ModalLoadingFallback';
import { lazyNamed } from './utils/lazy';
import {
  evaluateJourneyProgress,
  detectActiveBottlenecks,
  claimAllTerritoryTributes,
  autoEquipBestItems,
  feedAllPets,
  quickSanityRestore
} from './engine/smartTutorial';
import './index.css';
import { WeatherOverlays } from './components/WeatherOverlays';
import { analyzeCurseBuild } from './engine/synergies';
import { resolveCursedCombatProfile } from './engine/cursedRelics';
import { BreachAlertBanner } from './components/BreachAlertBanner';
import { PowerBreakdownPanel } from './components/PowerBreakdownPanel';

// Lazy-loaded modal components (Code Splitting)
const ShopModal = lazyNamed(() => import('./components/modals/ShopModal'), 'ShopModal');
const TavernModal = lazyNamed(() => import('./components/modals/TavernModal'), 'TavernModal');
const ForgeModal = lazyNamed(() => import('./components/modals/ForgeModal'), 'ForgeModal');
const StarChartModal = lazyNamed(() => import('./components/modals/StarChartModal'), 'StarChartModal');
const SettingsModal = lazyNamed(() => import('./components/modals/SettingsModal'), 'SettingsModal');
const InventoryModal = lazyNamed(() => import('./components/modals/InventoryModal'), 'InventoryModal');
const BestiaryModal = lazyNamed(() => import('./components/modals/BestiaryModal'), 'BestiaryModal');
const StatisticsModal = lazyNamed(() => import('./components/modals/StatisticsModal'), 'StatisticsModal');
const HelpModal = lazyNamed(() => import('./components/modals/HelpModal'), 'HelpModal');
const OfflineModal = lazyNamed(() => import('./components/modals/OfflineModal'), 'OfflineModal');
const DailyRewardsModal = lazyNamed(() => import('./components/modals/DailyRewardsModal'), 'DailyRewardsModal');
const VictoryModal = lazyNamed(() => import('./components/modals/VictoryModal'), 'VictoryModal');
const TowerModal = lazyNamed(() => import('./components/modals/TowerModal'), 'TowerModal');
const GuildModal = lazyNamed(() => import('./components/modals/GuildModal'), 'GuildModal');
const VoidModal = lazyNamed(() => import('./components/modals/VoidModal'), 'VoidModal');
const ArenaModal = lazyNamed(() => import('./components/modals/ArenaModal'), 'ArenaModal');
const JourneyModal = lazyNamed(() => import('./components/modals/JourneyModal'), 'JourneyModal');
const QuestModal = lazyNamed(() => import('./components/modals/QuestModal'), 'QuestModal');
const RuneModal = lazyNamed(() => import('./components/modals/RuneModal'), 'RuneModal');
const AchievementsModal = lazyNamed(() => import('./components/modals/AchievementsModal'), 'AchievementsModal');
const StarlightModal = lazyNamed(() => import('./components/modals/StarlightModal'), 'StarlightModal');
const LogModal = lazyNamed(() => import('./components/modals/LogModal'), 'LogModal');
const GalaxyModal = lazyNamed(() => import('./components/modals/GalaxyModal'), 'GalaxyModal');
const LeaderboardModal = lazyNamed(() => import('./components/modals/LeaderboardModal'), 'LeaderboardModal');
const DungeonModal = lazyNamed(() => import('./components/modals/DungeonModal'), 'DungeonModal');
const StarForgeModal = lazyNamed(() => import('./components/modals/StarForgeModal'), 'StarForgeModal');
const FishingModal = lazyNamed(() => import('./components/modals/FishingModal'), 'FishingModal');
const AlchemyModal = lazyNamed(() => import('./components/modals/AlchemyModal'), 'AlchemyModal');
const ExpeditionsModal = lazyNamed(() => import('./components/modals/ExpeditionsModal'), 'ExpeditionsModal');
const GardenModal = lazyNamed(() => import('./components/modals/GardenModal'), 'GardenModal');
const DungeonMasteryModal = lazyNamed(() => import('./components/modals/DungeonMasteryModal'), 'DungeonMasteryModal');
const MarketModal = lazyNamed(() => import('./components/modals/MarketModal'), 'MarketModal');
const RiftModal = lazyNamed(() => import('./components/modals/RiftModal'), 'RiftModal');
const BreedingModal = lazyNamed(() => import('./components/modals/BreedingModal'), 'BreedingModal');
const GuildWarModal = lazyNamed(() => import('./components/modals/GuildWarModal'), 'GuildWarModal');
const TownModal = lazyNamed(() => import('./components/modals/TownModal'), 'TownModal');
const MuseumModal = lazyNamed(() => import('./components/modals/MuseumModal'), 'MuseumModal');
const CampfireModal = lazyNamed(() => import('./components/modals/CampfireModal'), 'CampfireModal');
const WorldBossModal = lazyNamed(() => import('./components/modals/WorldBossModal'), 'WorldBossModal');
const IndustryModal = lazyNamed(() => import('./components/modals/IndustryModal'), 'IndustryModal');
const RoguelikeModal = lazyNamed(() => import('./components/modals/RoguelikeModal'), 'RoguelikeModal');
const BackroomsManagerModal = lazyNamed(() => import('./components/modals/BackroomsManagerModal'), 'BackroomsManagerModal');
const CardBattleModal = lazyNamed(() => import('./components/modals/CardBattleModal'), 'CardBattleModal');
const DevToolsModal = lazyNamed(() => import('./components/modals/DevToolsModal'), 'DevToolsModal');
const PortalResetModal = lazyNamed(() => import('./components/modals/PortalResetModal'), 'PortalResetModal');
const PrestigeTreeModal = lazyNamed(() => import('./components/modals/PrestigeTreeModal'), 'PrestigeTreeModal');
const PetSpaceModal = lazyNamed(() => import('./components/modals/PetSpaceModal'), 'PetSpaceModal');
const ElementalResonanceModal = lazyNamed(() => import('./components/modals/ElementalResonanceModal'), 'ElementalResonanceModal');
const RelicChamberModal = lazyNamed(() => import('./components/modals/RelicChamberModal'), 'RelicChamberModal');
const VoidInfusionModal = lazyNamed(() => import('./components/modals/VoidInfusionModal'), 'VoidInfusionModal');

function App() {
  const industry = useIndustry();
  const [showWorldBoss, setShowWorldBoss] = useState(false); // Phase 6 — must be before useGame
  const {
    heroes, boss, logs, gameSpeed, isSoundOn, souls, gold, divinity, pets, offlineGains,
    talents, artifacts, cards, constellations, keys, dungeonActive, dungeonTimer, resources, items,
    ultimateCharge, raidActive, tower, towerBoss, guild, voidMatter, voidActive, voidTimer, worldBossCooldownUntil,
    arenaRank, glory, quests, achievements, starlight, starlightUpgrades, autoSellRarity, autoFeedPets, arenaOpponents,
    victory, classMastery,
    actions, partyDps, partyPower, combatEvents, theme, galaxy, monsterKills, gameStats,
    outerSpaceUnlocked,
    assignHero, showCampfire, setShowCampfire, setOuterSpaceUnlocked,
    activeExpeditions, activePotions, gardenPlots, setGardenPlots, setResources, setGold,
    marketStock, marketTimer, buyMarketItem,
    setItems, setAchievements, setBuildings,
    dungeonMastery,
    buyMasteryUpgrade,
    activeRift, riftTimer, exitRift,
    startRift, selectBlessing, riftState, // Update 81
    worldBoss, worldBossDamage, worldBossCanClaim, // Phase 6
    breedPets, // Phase 46
    territories, attackTerritory, // Phase 47
    weather, weatherTimer, // Phase 48
    buildings, upgradeBuilding, // Phase 53
    dailyQuests, dailyLoginClaimed, claimLoginReward, claimDailyQuest, checkDailies, // Phase 56
    winCardBattle, // Phase 55
    spaceship, upgradeSpaceship, // Phase 59
    dungeonState, moveDungeon, exitDungeon, handleDungeonEvent, descendDungeon, // Phase 61 & 83
    synergies, // Fixed: Destructured from useGame
    globalSynergies,
    voidAscensions,
    formations, saveFormation, loadFormation, deleteFormation, // Update 74
    activeEvent,
    prestigeNodes, townVisited, triggerRebirth, guildQueue,
    setSouls, setDivinity, setStarlight, setHeroes, setGameSpeed, portalConfig, setPortalConfig,
    teamMorale, heroBonds, monuments, enshrineHero,
    patronDeity, deityLevel, deityFavor, deityEnergy, pledgeDeity, offerToDeity,
    runes, craftRune, socketRune, combineRunes, invokeWeather,
    bossTimer,
    roguelikeRun, emberFragments, roguelikeUpgrades, startRoguelikeRun, startPlanetaryRun, preparePlanetaryRun, clearPlanetaryExpedition, selectRoguelikeNode,
    performRoguelikeCombatAction, resolveRoguelikeRest, resolveRoguelikeEventOption,
    buyRoguelikeUpgrade, abandonRoguelikeRun,
    backroomsExplorers, backroomsOutpost, backroomsResources, backroomsLogs,
    recruitExplorer, sendExplorer, recallExplorer, restExplorer, useAlmondWater,
    upgradeOutpost, craftGear,
    backroomsUnlockedTechs, researchTech,
    backroomsFloor, isBackroomsUnlocked, backroomsFloorProgress, backroomsBossHp,
    containedEntities, sectorModules, activeNoclipEvent, dimensionalInstability,
    captureEntity, resolveNoclip, upgradeSectorModule, sealDimensionalRift, unlockExplorerTalent,
    fakePlayers,
    elementalResonance, elementalEssences, ownedRelics, equippedRelics,
    gvgWarState, startGvGWar, playerGvGAttack, currentTutorialIndex, town,
    mobaWarState, activeHeroes,
    globalModifiers, sellOre,
    isMiningFrenzy, setIsMiningFrenzy,
    starForgeDailyUses, lastStarForgeResetDate, arenaAdrenalineActive,
    hasDonatedHighTierIndustry, unpurifiedRelics, unlockedRiftPerks, purifyRelic, convertSeasonalFish,
    mechanizedCardsFused, fuseMechanizedCards,
    voidOvergrowthActive,
    fusion, marketTrend, powerBreakdown
  } = useGame(industry.inventory, industry.setIndustryState, showWorldBoss);

  const [scale, setScale] = useState(1);

  useEffect(() => {
    const handleResize = () => {
      const baseWidth = 850;
      const baseHeight = 880;
      const wScale = window.innerWidth / baseWidth;
      const hScale = (window.innerHeight - 16) / baseHeight;
      const newScale = Math.min(wScale, hScale);
      setScale(Math.max(0.4, Math.min(1.2, newScale)));
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [showShop, setShowShop] = useState(false);
  const [showTown, setShowTown] = useState(false); // Phase 53
  const [showIndustry, setShowIndustry] = useState(false);
  const [showCardBattle, setShowCardBattle] = useState(false); // Phase 55
  const [showDailyRewards, setShowDailyRewards] = useState(false); // Phase 56
  const [showMarket, setShowMarket] = useState(false);
  const [showMastery, setShowMastery] = useState(false);
  const [showRiftModal, setShowRiftModal] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showPrestigeTree, setShowPrestigeTree] = useState(false);
  const [showTavern, setShowTavern] = useState(false);
  // showCampfire managed by useGame (Phase 80)
  const [showStars, setShowStars] = useState(false);
  const [showBestiary, setShowBestiary] = useState(false);
  const [showDevTools, setShowDevTools] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showForge, setShowForge] = useState(false);
  const [showInventory, setShowInventory] = useState(false);
  const [showTower, setShowTower] = useState(false);
  const [showGuild, setShowGuild] = useState(false);
  const [showVoid, setShowVoid] = useState(false);
  const [showArena, setShowArena] = useState(false);
  const [showQuests, setShowQuests] = useState(false);
  const [showRunes, setShowRunes] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [showStarlight, setShowStarlight] = useState(false);
  const [showGalaxy, setShowGalaxy] = useState(false); // Phase Galaxy
  const [showStarForge, setShowStarForge] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  // PHASE 41

  const [showFishing, setShowFishing] = useState(false);
  const [showAlchemy, setShowAlchemy] = useState(false);
  const [showExpeditions, setShowExpeditions] = useState(false);
  const [showGarden, setShowGarden] = useState(false);
  const [showBreedingModal, setShowBreedingModal] = useState(false); // Phase 46
  const [showPetSpace, setShowPetSpace] = useState(false);
  const [showGuildWar, setShowGuildWar] = useState(false); // Phase 47
  const [showMuseum, setShowMuseum] = useState(false); // Phase 49
  const [showRoguelike, setShowRoguelike] = useState(false);
  const [showBackrooms, setShowBackrooms] = useState(false);
  const [showJourney, setShowJourney] = useState(false);
  const [showElementalResonance, setShowElementalResonance] = useState(false);
  const [showRelicChamber, setShowRelicChamber] = useState(false);
  const [showVoidInfusion, setShowVoidInfusion] = useState(false);
  const [bottomTab, setBottomTab] = useState<'heroes' | 'pets' | 'guide'>('heroes');
  const [isAriaSidebarOpen, setIsAriaSidebarOpen] = useState(false);

  const [importString, setImportString] = useState('');

  // Industry Tick Loop
  // A ref mantém o intervalo vivo: recriá-lo a cada render adiaria o tick indefinidamente.
  const industryTickRef = useRef<() => void>(() => { });
  useEffect(() => {
    industryTickRef.current = () => {
      const firePet = (pets || []).find(p => p.assignment === 'industry' && p.element === 'fire');
      let industrySpeedMult = 1.0 + (firePet ? firePet.level * 0.02 : 0);
      
      const isAssemblyActive = (globalSynergies || []).some(s => s.id === 'global_synergy_assembly');
      if (isAssemblyActive) {
        industrySpeedMult *= 1.30; // +30% speed boost from Linha de Montagem Mecânica
      }

      const relicGearCount = town?.relics?.find(r => r.id === 'relic_gear')?.count || 0;
      const costReduction = relicGearCount * 0.10;
      industrySpeedMult *= globalModifiers.doctrine.industrySpeed;
      industry.processTick(1 * industrySpeedMult, costReduction);

      // Auto-collect resources from Industry to main player balances/resources
      if (isAssemblyActive) {
        let collectedSomething = false;
        let goldToCollect = 0;
        let copperToCollect = 0;
        let ironToCollect = 0;

        if (industry.inventory['gold'] >= 1) {
          goldToCollect = Math.floor(industry.inventory['gold']);
          setGold(g => g + goldToCollect);
          collectedSomething = true;
        }

        if (industry.inventory['copper_ore'] >= 1) {
          copperToCollect = Math.floor(industry.inventory['copper_ore']);
          setResources(r => ({ ...r, copper: r.copper + copperToCollect }));
          collectedSomething = true;
        }

        if (industry.inventory['iron_ore'] >= 1) {
          ironToCollect = Math.floor(industry.inventory['iron_ore']);
          setResources(r => ({ ...r, iron: r.iron + ironToCollect }));
          collectedSomething = true;
        }

        if (collectedSomething) {
          industry.setIndustryState(prev => {
            const newInv = { ...prev.inventory };
            if (goldToCollect > 0) newInv['gold'] = (newInv['gold'] || 0) - goldToCollect;
            if (copperToCollect > 0) newInv['copper_ore'] = (newInv['copper_ore'] || 0) - copperToCollect;
            if (ironToCollect > 0) newInv['iron_ore'] = (newInv['iron_ore'] || 0) - ironToCollect;
            return {
              ...prev,
              inventory: newInv
            };
          });
        }
      }
    };
  });
  useEffect(() => {
    const interval = setInterval(() => industryTickRef.current(), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleOpenDockModal = (destination: string) => {
    if (destination === 'town') { actions.visitTown(); setShowTown(true); }
    else if (destination === 'tower') setShowTower(true);
    else if (destination === 'world_boss') setShowWorldBoss(true);
    else if (destination === 'guild') setShowGuild(true);
    else if (destination === 'guild_war') setShowGuildWar(true);
    else if (destination === 'backrooms') setShowBackrooms(true);
    else if (destination === 'industry' || destination === 'industry_scp') setShowIndustry(true);
    else if (destination === 'galaxy') setShowGalaxy(true);
    else if (destination === 'journey') setShowJourney(true);
    else if (destination === 'tavern') setShowTavern(true);
    else if (destination === 'forge') setShowForge(true);
    else if (destination === 'shop') setShowShop(true);
    else if (destination === 'market') setShowMarket(true);
    else if (destination === 'inventory') setShowInventory(true);
  };

  const handleQuickAction = (action: 'claim_tributes' | 'auto_equip' | 'feed_pets' | 'quick_sanity') => {
    if (action === 'claim_tributes') {
      const res = claimAllTerritoryTributes(territories || [], {
        gold,
        liminalFluid: resources?.liminalFluid || 0,
        voidAlloy: resources?.voidAlloy || 0,
        backroomsScrap: backroomsResources?.scrap || 0
      });
      if (res.claimedGold > 0) setGold(prev => prev + res.claimedGold);
      if (res.claimedFluid > 0 && setResources) {
        setResources((prev: any) => ({
          ...prev,
          liminalFluid: (prev.liminalFluid || 0) + res.claimedFluid,
          voidAlloy: (prev.voidAlloy || 0) + res.claimedVoidAlloy
        }));
      }
      (actions as any).addLog?.(res.message);
    } else if (action === 'auto_equip') {
      const res = autoEquipBestItems(heroes, items);
      if (res.equippedCount > 0) {
        res.updatedHeroes.forEach(updated => {
          const hero = heroes.find(h => h.id === updated.id);
          if (hero) hero.equipment = updated.equipment;
        });
        setItems(res.remainingItems);
      }
      (actions as any).addLog?.(res.message);
    } else if (action === 'feed_pets') {
      const foodCount = resources?.food || 10;
      const res = feedAllPets(pets, foodCount);
      if (res.fedCount > 0 && setResources) {
        setResources((prev: any) => ({ ...prev, food: Math.max(0, (prev.food || 0) - res.consumedFood) }));
      }
      (actions as any).addLog?.(res.message);
    } else if (action === 'quick_sanity') {
      const waterCount = backroomsResources?.almondWater || 0;
      const res = quickSanityRestore(backroomsExplorers || [], waterCount);
      if (res.restoredCount > 0) {
        (actions as any).addLog?.(res.message);
      }
    }
  };

  const fullGameState = {
    gold,
    souls,
    resources,
    buildings,
    heroes,
    boss,
    bossLevel: boss.level,
    highestFloor: tower.maxFloor || 1,
    tower,
    backroomsUnlockedTechs,
    backroomsFloor,
    backroomsResources,
    backroomsExplorers,
    outerSpaceUnlocked,
    hasGuild: !!buildings.find(b => b.id === 'guild_hall' && b.level > 0),
    mobaWarActive: mobaWarState?.battleActive,
    playerTerritoriesCount: (territories || []).filter(t => t.owner === 'player').length,
    territories: territories || [],
    industryUnlocked: !!buildings.find(b => b.id === 'industry' && b.level > 0),
    industryMetrics: industry.metrics,
    scpFoundation: industry.scpFoundation,
    rocketPartsBuilt: industry.rocketPartsBuilt || 0
  };

  const activeBottlenecks = detectActiveBottlenecks(fullGameState);
  const currentJourney = evaluateJourneyProgress(fullGameState);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') return;

      if (e.key === 'Escape' || e.key === 'Esc') {
        setShowShop(false); setShowTavern(false); setShowStars(false); setShowBestiary(false);
        setShowSettings(false); setShowForge(false); setShowInventory(false); setShowTower(false);
        setShowGuild(false); setShowVoid(false); setShowArena(false); setShowQuests(false);
        setShowRunes(false); setShowAchievements(false); setShowStarlight(false); setShowHelp(false);
        setShowLog(false); setShowFishing(false); setShowAlchemy(false); setShowExpeditions(false);
        setShowBackrooms(false); setShowJourney(false); setShowGuildWar(false); setShowRoguelike(false);
        setShowPetSpace(false); setShowBreedingModal(false); setShowGarden(false); setShowMuseum(false);
        setShowElementalResonance(false); setShowRelicChamber(false); setShowVoidInfusion(false);
        setShowTown(false); setShowIndustry(false); setShowCardBattle(false); setShowDailyRewards(false);
        setShowMarket(false); setShowMastery(false); setShowRiftModal(false); setShowPrestigeTree(false);
        setShowDevTools(false); setShowStats(false); setShowGalaxy(false); setShowStarForge(false);
        setShowLeaderboard(false);
        setIsAriaSidebarOpen(false);
      }
      if (e.key.toLowerCase() === 's') setShowShop(prev => !prev);
      if (e.key.toLowerCase() === 'i') setShowInventory(prev => !prev);
      if (e.key.toLowerCase() === 't') setShowTavern(prev => !prev);
      if (e.key.toLowerCase() === 'c') setShowBestiary(prev => !prev);
      if (e.key.toLowerCase() === 'h') setShowHelp(prev => !prev);
      if (e.key.toLowerCase() === 'g') setShowGuild(prev => !prev);
      if (e.key.toLowerCase() === 'r') setShowRunes(prev => !prev);
      if (e.key.toLowerCase() === 'a') setShowAchievements(prev => !prev);
      if (e.key.toLowerCase() === 'j') setIsAriaSidebarOpen(prev => !prev);
      if (e.key.toLowerCase() === 'b') setShowBackrooms(prev => !prev);
      if (e.key.toLowerCase() === 'm') setShowMarket(prev => !prev);
      if (e.key.toLowerCase() === 'w') setShowGuildWar(prev => !prev);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const getBackgroundClass = (level: number) => {
    if (riftState?.active) return 'bg-rift'; // Update 81
    if (dungeonActive) return 'bg-amber-500'; // Gold Vault
    if (voidActive) return 'bg-void animate-pulse'; // Void Dimension
    if (tower.active) return 'bg-slate-900'; // Tower
    if (level > 900) return 'bg-void';
    if (level > 40) return 'bg-lava';
    if (level > 20) return 'bg-ice';
    const biome = level % 3;
    if (biome === 1) return 'bg-forest';
    if (biome === 2) return 'bg-cave';
    return 'bg-dungeon';
  };

  const getThemeClasses = (t: string) => {
    switch (t) {
      case 'midnight': return 'bg-slate-900 border-blue-900 text-blue-100';
      case 'forest': return 'bg-green-950 border-green-800 text-green-100';
      case 'crimson': return 'bg-red-950 border-red-900 text-red-100';
      case 'void': return 'bg-purple-950 border-purple-900 text-purple-100';
      default: return 'bg-gray-800 border-gray-600 text-gray-200';
    }
  };

  // Phase 56: Auto-show Daily Rewards on new day/unclaimed
  // Phase 56: Auto-show Daily Rewards on new day/unclaimed
  useEffect(() => {
    // Check for reset on load
    if (checkDailies) checkDailies();

    // If not claimed, show modal
    if (dailyLoginClaimed === false) {
      setShowDailyRewards(true);
    }
  }, [dailyLoginClaimed]);

  const themeClass = getThemeClasses(theme);


  return (
    <div className={`h-screen w-full flex flex-col items-center justify-center p-2 relative overflow-hidden ${raidActive ? 'bg-red-900' : getBackgroundClass(boss.level)}`}>

      <div className="crt-overlay"></div>

      {/* WEATHER OVERLAYS */}
      <WeatherOverlays weather={weather} />

      {/* Game Container */}
      <div 
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          width: '850px',
          height: '880px',
          flexShrink: 0
        }}
        className={`flex flex-col bg-opacity-95 border-4 rounded-lg shadow-2xl relative z-10 backdrop-blur-sm transition-all duration-300 ${themeClass}`}
      >
        {/* TOWN EVENT WIDGET */}
        {activeEvent && <TownEventWidget event={activeEvent} actions={actions} onDismiss={actions.dismissEvent} />}

        {/* BREACH ALERT BANNER (CODE RED / ORANGE / YELLOW) */}
        {fusion?.state?.breach && (
          /* Acima dos modais: a contagem regressiva precisa ser resolvida de qualquer tela */
          <div className="fixed top-0 inset-x-0 z-[90]">
            <BreachAlertBanner
              breach={fusion.state.breach}
              onSedate={fusion.sedateBreach}
              onSendTaskForce={fusion.sendTaskForce}
              sedativesAvailable={industry.inventory['alchemy_sedative'] || 0}
              partyPower={partyPower}
            />
          </div>
        )}

        <Header
          boss={boss} souls={souls} gold={gold} divinity={divinity} resources={resources}
          tower={tower} guild={guild} keys={keys} voidMatter={voidMatter}
          dungeonActive={dungeonActive}
          voidActive={voidActive} voidTimer={voidTimer}
          isSoundOn={isSoundOn} gameSpeed={gameSpeed} actions={{ ...actions, triggerRebirth, visitTown: () => { actions.visitTown(); setShowTown(true); } }}
          setShowShop={setShowShop} setShowTavern={setShowTavern} setShowStars={setShowStars}
          setShowForge={setShowForge} setShowInventory={setShowInventory} setShowBestiary={setShowBestiary}
          setShowStats={setShowStats} setShowTower={setShowTower} setShowGuild={setShowGuild}
          setShowSettings={setShowSettings} setShowVoid={setShowVoid} setShowArena={setShowArena}
          setShowQuests={setShowQuests} setShowDailyRewards={setShowDailyRewards}
          setShowRunes={setShowRunes} setShowAchievements={setShowAchievements}

          setShowStarlight={setShowStarlight} setShowGalaxy={setShowGalaxy}
          setShowLeaderboard={setShowLeaderboard} setShowHelp={setShowHelp}
          setShowFishing={setShowFishing} setShowAlchemy={setShowAlchemy}
          setShowExpeditions={setShowExpeditions} setShowGarden={setShowGarden}
          setShowRiftModal={setShowRiftModal}
          setShowGuildWar={setShowGuildWar} weather={weather} weatherTimer={weatherTimer}
          setShowMuseum={setShowMuseum} setShowTown={(v) => { if (v) actions.visitTown(); setShowTown(v); }}
          setShowCampfire={setShowCampfire} setShowStarForge={setShowStarForge}
          setShowWorldBoss={setShowWorldBoss}
          setShowDevTools={setShowDevTools}
          outerSpaceUnlocked={outerSpaceUnlocked}
          riftsUnlocked={backroomsUnlockedTechs.includes('rift_tech')}
          setShowPrestigeTree={setShowPrestigeTree}
          setShowPetSpace={setShowPetSpace}
          townVisited={townVisited}
           voidAscensions={voidAscensions}
          buildings={buildings}
          teamMorale={teamMorale}
          setShowRoguelike={setShowRoguelike}
          setShowBackrooms={setShowBackrooms}
          setShowJourney={setShowJourney}
          setShowElementalResonance={setShowElementalResonance}
          setShowVoidInfusion={setShowVoidInfusion}
          setShowRelicChamber={setShowRelicChamber}
        />

         <BattleArea
          boss={tower.active ? towerBoss : boss} dungeonActive={dungeonActive} dungeonTimer={dungeonTimer}
          ultimateCharge={ultimateCharge} pets={pets} actions={actions} artifacts={artifacts} heroes={heroes} partyDps={partyDps} partyPower={partyPower}
          combatEvents={combatEvents}
          synergies={synergies}
          globalSynergies={globalSynergies}
          bossTimer={bossTimer}
          tower={tower}
        />

        {/* PAINEL COMPACTO DE FONTES DE PODER */}
        {globalModifiers && (
          <div className="px-2 py-0.5 flex-shrink-0">
            <PowerBreakdownPanel
              globalModifiers={globalModifiers}
              breakdown={powerBreakdown}
              doctrine={fusion?.state?.doctrine}
              dishBuffsCount={fusion?.state?.dishBuffs?.length || 0}
              cursedRelicsCount={fusion?.state?.equippedCursedRelicIds?.length || 0}
            />
          </div>
        )}

        <div className="flex-1 flex flex-col min-h-0 bg-gray-800 border-t-4 border-gray-600">
          <div className="flex border-b border-gray-700 bg-gray-900/40 p-1 gap-1">
            <button
              onClick={() => setBottomTab('heroes')}
              className={`flex-1 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-300 ${bottomTab === 'heroes' ? 'bg-amber-600 text-stone-950 font-black shadow-md' : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900/40'}`}
            >
              👥 Heróis ({heroes.filter(h => h.unlocked).length}/{heroes.length})
            </button>
            <button
              onClick={() => setBottomTab('pets')}
              className={`flex-1 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-300 ${bottomTab === 'pets' ? 'bg-amber-600 text-stone-950 font-black shadow-md' : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900/40'}`}
            >
              🐾 Mascotes ({pets.length})
            </button>
            <button
              onClick={() => setBottomTab('guide')}
              className={`flex-1 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-300 relative flex items-center justify-center gap-1.5 ${bottomTab === 'guide' ? 'bg-amber-600 text-stone-950 font-black shadow-md' : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900/40'}`}
            >
              <span>🧝‍♀️ Aria</span>
              {currentTutorialIndex < TUTORIAL_STEPS.length && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse inline-block" />
              )}
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto">
            {bottomTab === 'heroes' && (
              <HeroList
                heroes={heroes}
                activeSynergies={synergies}
                actions={{ ...actions, formations, saveFormation, loadFormation, deleteFormation }}
                buildings={buildings}
                heroBonds={heroBonds}
              />
            )}
            {bottomTab === 'pets' && (
              <PetList
                pets={pets}
                actions={actions}
                gold={gold}
                souls={souls}
                autoFeedPets={autoFeedPets}
              />
            )}
            {bottomTab === 'guide' && (
              <NpcGuideTab
                currentTutorialIndex={currentTutorialIndex}
                gameState={{
                  gold,
                  souls,
                  buildings,
                  heroes,
                  boss,
                  bossLevel: boss.level,
                  highestFloor: tower.maxFloor || 1,
                  tower,
                  backroomsUnlockedTechs,
                  backroomsFloor,
                  outerSpaceUnlocked,
                  hasGuild: !!buildings.find(b => b.id === 'guild_hall' && b.level > 0),
                  mobaWarActive: mobaWarState?.battleActive,
                  playerTerritoriesCount: (territories || []).filter(t => t.owner === 'player').length,
                  industryUnlocked: !!buildings.find(b => b.id === 'industry' && b.level > 0)
                }}
                onOpenModal={(targetModal) => {
                  if (targetModal === 'town') { actions.visitTown(); setShowTown(true); }
                  else if (targetModal === 'tower') setShowTower(true);
                  else if (targetModal === 'world_boss') setShowWorldBoss(true);
                  else if (targetModal === 'guild') setShowGuild(true);
                  else if (targetModal === 'guild_war') setShowGuildWar(true);
                  else if (targetModal === 'backrooms') setShowBackrooms(true);
                  else if (targetModal === 'industry') setShowIndustry(true);
                  else if (targetModal === 'galaxy') setShowGalaxy(true);
                  else if (targetModal === 'journey') setShowJourney(true);
                  else if (targetModal === 'tavern') setShowTavern(true);
                  else if (targetModal === 'forge') setShowForge(true);
                  else if (targetModal === 'shop') setShowShop(true);
                  else if (targetModal === 'inventory') setShowInventory(true);
                }}
              />
            )}
          </div>
        </div>


        <GameLog logs={logs} onShowHistory={() => setShowLog(true)} />

        {/* Footer */}
        <div className="bg-gray-800 p-1 border-t-4 border-gray-600 flex justify-between items-center text-[10px] text-gray-500">
          <span>Terras Eternas do Abismo v2.8 - {divinity > 0 ? `Divinity Rank ${divinity}` : 'Mortal Realm'}</span>
          <div className="text-[10px] text-gray-600">Phase 21: Mastery Update</div>
        </div>

      </div>

      {/* BARRA GUIA DA ARIA (COMPLETAMENTE NA PARTE DIREITA NESSA REGIÃO) */}
      {bottomTab !== 'guide' && !isAriaSidebarOpen && currentTutorialIndex < TUTORIAL_STEPS.length && (
        <div 
          data-testid="right-side-aria-guide-container"
          className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-40 w-[350px] sm:w-[380px] max-w-[calc(100vw-1.5rem)] select-none transition-all duration-300 pointer-events-auto"
        >
          <NpcTutorialGuide
            currentTutorialIndex={currentTutorialIndex}
            gameState={{
              gold,
              souls,
              buildings,
              heroes,
              boss,
              backroomsUnlockedTechs,
              backroomsFloor
            }}
            onOpenModal={(targetModal) => {
              if (targetModal === 'town') { actions.visitTown(); setShowTown(true); }
              else if (targetModal === 'backrooms') setShowBackrooms(true);
              else if (targetModal === 'tavern') setShowTavern(true);
              else if (targetModal === 'forge') setShowForge(true);
              else if (targetModal === 'shop') setShowShop(true);
              else if (targetModal === 'inventory') setShowInventory(true);
            }}
            onOpenAriaSidebar={() => setIsAriaSidebarOpen(true)}
          />
        </div>
      )}

      {/* MODALS RENDER */}
      <AriaSidebar
        isOpen={isAriaSidebarOpen}
        onToggle={setIsAriaSidebarOpen}
        currentTutorialIndex={currentTutorialIndex}
        gameState={fullGameState}
        onOpenModal={handleOpenDockModal}
        hideTrigger={bottomTab !== 'guide' && currentTutorialIndex < TUTORIAL_STEPS.length}
      />
      <Suspense fallback={<ModalLoadingFallback />}>
        {victory && <VictoryModal isOpen={victory} playTime={gameStats.playTime} ascensions={voidAscensions} onContinue={() => actions.setVictory(false)} />}
        {showLog && <LogModal isOpen={showLog} onClose={() => setShowLog(false)} logs={logs} />}
        {showHelp && <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />}
        {offlineGains && <OfflineModal offlineGains={offlineGains} onClose={actions.closeOfflineModal} />}
        {showStars && <StarChartModal isOpen={showStars} onClose={() => setShowStars(false)} divinity={divinity} constellations={constellations} actions={actions} />}
        {showBestiary && <BestiaryModal isOpen={showBestiary} onClose={() => setShowBestiary(false)} monsterKills={monsterKills} cards={cards} />}
        {showSettings && <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} actions={actions} importString={importString} setImportString={setImportString} autoSellRarity={autoSellRarity} autoFeedPets={autoFeedPets} theme={theme} />}
        {showShop && <ShopModal isOpen={true} onClose={() => setShowShop(false)} souls={souls} talents={talents} boss={boss} actions={actions} />}
        {showTavern && <TavernModal heroes={heroes} gold={gold} tavernPurchases={gameStats.tavernPurchases || 0} heroPity={gameStats.heroPity || 0} petPity={gameStats.petPity || 0} summonTavern={actions.summonTavernLine} onClose={() => setShowTavern(false)} setGold={setGold} onDiceWin={(actions as any).onDiceWin} onDicePerfectWin={(actions as any).onDicePerfectWin} backroomsFloor={backroomsFloor} isBackroomsUnlocked={isBackroomsUnlocked} fusionLoops={fusion} />}

      {showForge && (
         <ForgeModal
           resources={resources}
           forgeUpgrade={actions.forgeUpgrade}
           onClose={() => setShowForge(false)}
           setResources={setResources}
           backroomsFloor={backroomsFloor}
           isBackroomsUnlocked={isBackroomsUnlocked}
           isMiningFrenzy={isMiningFrenzy}
           setIsMiningFrenzy={setIsMiningFrenzy}
         />
       )}
      {showInventory && <InventoryModal isOpen={true} items={items} onClose={() => setShowInventory(false)} />}
      {showTower && <TowerModal isOpen={showTower} onClose={() => setShowTower(false)} tower={tower} freezeImmune={globalModifiers.combat.fusion.freezeImmune} actions={actions} starlight={starlight} />}
      {showGuild && <GuildModal isOpen={showGuild} onClose={() => setShowGuild(false)} guild={guild} gold={gold} actions={actions} guildQueue={guildQueue} />}
      {showVoid && <VoidModal isOpen={showVoid} onClose={() => setShowVoid(false)} voidMatter={voidMatter} actions={actions} voidAscensions={voidAscensions} voidActive={voidActive} voidTimer={voidTimer} />}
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
        />
      )}
      {showQuests && (
        <QuestModal
          quests={quests}
          onClose={() => setShowQuests(false)}
          onClaim={actions.claimQuest}
        />
      )}
      <RuneModal isOpen={showRunes} onClose={() => setShowRunes(false)} items={items} resources={resources} souls={souls} actions={{ craftRune, socketRune, combineRunes }} runes={runes || []} />
      {showAchievements && <AchievementsModal isOpen={showAchievements} achievements={achievements} stats={gameStats} onClose={() => setShowAchievements(false)} />}
      {showStats && <StatisticsModal isOpen={showStats} onClose={() => setShowStats(false)} stats={gameStats} />}
      {showStarlight && <StarlightModal isOpen={showStarlight} onClose={() => setShowStarlight(false)} starlight={starlight} upgrades={starlightUpgrades} onBuy={actions.buyStarlightUpgrade} industryInventory={industry.inventory} />}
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
          towerFloor={tower.floor}
          voidAscensions={voidAscensions}
          onAscend={actions.ascendToVoid}
          onPreparePlanetaryRun={(sector) => {
            preparePlanetaryRun(sector.id, sector.name, sector.type as any, sector.level);
            setShowGalaxy(false);
            setShowRoguelike(true);
          }}
          fusionLoops={fusion}
          industryInventory={industry.inventory}
        />
      )}

      {/* PHASE 41 Modals */}
      {showFishing && (
        <FishingModal
          isOpen={showFishing}
          onClose={() => setShowFishing(false)}
          fishCount={resources.fish || 0}
          legendaryCount={gameStats.legendaryFishCount || 0}
          onCast={() => actions.manualFish?.()}
          fishSpecies={fusion.state.fishSpecies}
          items={items}
          convertSeasonalFish={convertSeasonalFish}
        />
      )}

      {showAlchemy && <AlchemyModal isOpen={showAlchemy} onClose={() => setShowAlchemy(false)} resources={resources} activePotions={activePotions || []} brewPotion={actions.brewPotion} sedativeStock={Math.floor(industry.inventory['alchemy_sedative'] || 0)} />}

      {showExpeditions && <ExpeditionsModal isOpen={showExpeditions} onClose={() => setShowExpeditions(false)} activeExpeditions={activeExpeditions || []} heroes={heroes} startExpedition={actions.startExpedition} assignedPet={pets.find(p => p.assignment === 'expedition')} globalModifiers={globalModifiers} />}

      {showGarden && <GardenModal isOpen={showGarden} onClose={() => setShowGarden(false)} plots={gardenPlots || []} setPlots={setGardenPlots} resources={resources} setResources={setResources} gold={gold} setGold={setGold} gardenSpeedMult={(patronDeity === 'gaya' ? 1.15 + (deityLevel - 1) * 0.05 : 1.0) * (backroomsUnlockedTechs.includes('cult_rotation') ? 1.10 : 1.0) * (globalModifiers?.collection?.gardenSpeedMult || 1.0)} voidOvergrowthActive={voidOvergrowthActive} voidHarvestRuneFragments={globalModifiers?.layer5?.voidHarvestRuneFragments} voidHarvestRareMinerals={globalModifiers?.layer5?.voidHarvestRareMinerals} onHerbHarvested={fusion?.addHerbSpecies} />}

      {showMarket && <MarketModal isOpen={showMarket} onClose={() => setShowMarket(false)} stock={marketStock || []} buyItem={buyMarketItem} gold={gold} divinity={divinity} voidMatter={voidMatter} timer={marketTimer} resources={resources} sellOre={sellOre} globalModifiers={globalModifiers} fusionLoops={fusion} marketTrend={marketTrend} industryInventory={industry.inventory} />}

      {/* RIFT OVERLAY */}
      {activeRift && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-red-900/90 border-2 border-red-500 text-white px-6 py-2 rounded-full z-50 flex items-center gap-4 shadow-[0_0_20px_rgba(220,38,38,0.5)] animate-pulse backdrop-blur-md">
          <span className="font-bold uppercase tracking-widest text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            {activeRift.name}
          </span>
          <span className="font-mono text-xl text-yellow-300 font-bold">{riftTimer}s</span>
          <button
            onClick={() => exitRift(false)}
            className="bg-black/50 hover:bg-black/80 px-3 py-1 rounded text-xs border border-red-500/50 uppercase font-bold tracking-wider hover:text-red-400 transition-colors"
          >
            Abandon
          </button>
        </div>
      )}

      {showRiftModal && (
        <RiftModal
          isOpen={showRiftModal}
          onClose={() => setShowRiftModal(false)}
          riftState={riftState}
          startRift={startRift}
          selectBlessing={selectBlessing}
          exitRift={exitRift}
          gameStats={gameStats}
        />
      )}
      {showBreedingModal && <BreedingModal isOpen={true} onClose={() => setShowBreedingModal(false)} pets={pets} breedPets={breedPets} gold={gold} />}

      {showGuildWar && (() => {
        const handleBombard = (id: string, weaponId: 'siege_catapult' | 'plasma_cannon') => {
          const currentCount = industry.inventory[weaponId] || 0;
          if (currentCount >= 1) {
            industry.setIndustryState(prev => ({
              ...prev,
              inventory: {
                ...prev.inventory,
                [weaponId]: prev.inventory[weaponId] - 1
              }
            }));
            const multiplier = weaponId === 'siege_catapult' ? 0.5 : 0.1;
            const weaponName = weaponId === 'siege_catapult' ? 'Catapulta de Cerco' : 'Canhão de Plasma';
            actions.bombardTerritory(id, multiplier, weaponName);
          }
        };
        return (
          <GuildWarModal
            onClose={() => setShowGuildWar(false)}
            territories={territories}
            onAttack={attackTerritory}
            onUpgrade={actions.upgradeTerritory}
            onAdvanceMap={actions.advanceGuildWarMap}
            partyPower={partyPower}
            guild={guild}
            gold={gold}
            industryInventory={industry.inventory}
            onBombard={handleBombard}
            gvgWarState={gvgWarState}
            onStartGvG={() => startGvGWar(guild?.name || 'Sua Guilda')}
            onPlayerGvGAttack={playerGvGAttack}
            patronDeity={patronDeity}
            activeEvent={activeEvent}
            mobaWarState={mobaWarState}
            onStartMobaWar={(id) => actions.startMobaWar?.(id)}
            onSetMobaStance={(stance) => actions.setMobaStance?.(stance)}
            onUseMobaAbility={(abilityId, options) => actions.useMobaAbility?.(abilityId, options)}
            onMobaManualStrike={(targetId) => actions.strikeMobaTarget?.(targetId)}
            activeHeroes={activeHeroes}
            backroomsResources={backroomsResources}
            containedEntities={containedEntities.map((e: any) => e.id || e.entityId || e)}
            onUpgradeTerritoryModule={actions.upgradeTerritoryModule}
            onSummonMobaEntity={actions.summonMobaEntity}
            onMobaNoclipFlank={actions.mobaNoclipFlank}
            onMobaAlmondSurge={actions.mobaAlmondSurge}
          />
        );
      })()}

      {showPetSpace && <PetSpaceModal isOpen={true} onClose={() => setShowPetSpace(false)} pets={pets} gold={gold} souls={souls} autoFeedPets={autoFeedPets} onToggleAutoFeed={actions.toggleAutoFeedPets} onFeedGold={(id) => actions.feedPet('gold', id)} onFeedSouls={(id) => actions.feedPet('souls', id)} onAssignPet={(id, assign) => actions.assignPet && actions.assignPet(id, assign)} onBreed={() => { setShowPetSpace(false); setShowBreedingModal(true); }} fusionLoops={fusion} backroomsResources={backroomsResources} industryInventory={industry.inventory} />}
      {showTown && (
        <TownModal
          isOpen={showTown}
          onClose={() => setShowTown(false)}
          buildings={buildings}
          gold={gold}
          upgradeBuilding={upgradeBuilding}
          buildingCostMult={globalModifiers.market.buildingCostMultiplier}
          tower={tower}
          openIndustry={() => setShowIndustry(true)}
          openForge={() => setShowForge(true)}
          openFishing={() => setShowFishing(true)}
          openAlchemy={() => setShowAlchemy(true)}
          openExpeditions={() => setShowExpeditions(true)}
          openGarden={() => setShowGarden(true)}
          openRunes={() => { setShowRunes(true); setShowTown(false); }}
          heroes={heroes}
          monuments={monuments}
          enshrineHero={enshrineHero}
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
          openPetSpace={() => { setShowPetSpace(true); setShowTown(false); }}
          setBuildings={setBuildings}
          bossLevel={boss.level}
          voidAscensions={voidAscensions}
        />
      )}
      {showIndustry && (
        <IndustryModal 
          isOpen={showIndustry} 
          onClose={() => setShowIndustry(false)} 
          industryState={industry} 
          gold={gold} 
          buyMachine={(cost, execute) => { if (gold >= cost) { setGold(g => g - cost); execute(); } }} 
          assignedPet={pets.find(p => p.assignment === 'industry')}
          costReduction={town?.relics?.find(r => r.id === 'relic_gear')?.count ? (town.relics.find(r => r.id === 'relic_gear')!.count * 0.10) : 0} 
          backroomsFloor={backroomsFloor}
          backroomsUnlockedTechs={backroomsUnlockedTechs}
          heroes={heroes}
          partyPower={partyPower}
        />
      )}
      {showMuseum && <MuseumModal onClose={() => setShowMuseum(false)} heroes={heroes} pets={pets} cards={cards} items={items} onDuel={() => { setShowMuseum(false); setShowCardBattle(true); }} relics={town?.relics || []} />}
      {showCardBattle && <CardBattleModal isOpen={showCardBattle} onClose={() => setShowCardBattle(false)} cards={cards} onWin={winCardBattle} stats={gameStats} industryInventory={industry.inventory} mechanizedCardsFused={mechanizedCardsFused} fuseMechanizedCards={fuseMechanizedCards} />}

      {showLeaderboard && <LeaderboardModal isOpen={showLeaderboard} onClose={() => setShowLeaderboard(false)} entries={fakePlayers} currentPower={partyPower} />}
      {dungeonActive && (
        <DungeonModal
          dungeon={dungeonState}
          onMove={(dx, dy) => {
            const event = moveDungeon(dx, dy);
            if (event) handleDungeonEvent(event);
          }}
          onDescend={descendDungeon}
          onExit={exitDungeon}
          onOpenMastery={() => setShowMastery(true)}
        />
      )}

      {showMastery && (
        <DungeonMasteryModal
          isOpen={showMastery}
          onClose={() => setShowMastery(false)}
          mastery={dungeonMastery}
          tokens={resources.dungeonTokens || 0}
          buyUpgrade={buyMasteryUpgrade}
        />
      )}

      {activeEvent && (
        <TownEventWidget
          event={activeEvent}
          actions={actions}
          onDismiss={() => actions.dismissEvent()}
        />
      )}

      {showDailyRewards && (
        <DailyRewardsModal
          onClose={() => setShowDailyRewards(false)}
          dailyQuests={dailyQuests || []}
          gameStats={gameStats}
          claimLoginReward={claimLoginReward}
          claimDailyQuest={claimDailyQuest}
          dailyLoginClaimed={dailyLoginClaimed}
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
          perfectModChanceBonus={globalModifiers?.industry?.starForgePerfectModChance || 0}
          classMastery={classMastery}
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
          attackAction={actions.attackWorldBoss}
          claimAction={actions.claimWorldBossReward}
        />
      )}
      {showCampfire && (
        <CampfireModal
          isOpen={showCampfire}
          onClose={() => setShowCampfire(false)}
          heroes={heroes}
          onAssign={assignHero}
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
        />
      )}

      {/* PROGRESSION MODALS */}
      {!!portalConfig && (
        <PortalResetModal
          isOpen={!!portalConfig}
          title={portalConfig?.title}
          message={portalConfig?.message}
          warning={portalConfig?.warning}
          soulsGained={portalConfig?.soulsGained}
          rewardText={portalConfig?.rewardText}
          onConfirm={portalConfig?.onConfirm || (() => { })}
          onCancel={() => setPortalConfig(null)}
          hasRealityAnchor={(industry.inventory['reality_anchor'] || 0) >= 1}
          hasPortalStabilizer={(industry.inventory['portal_stabilizer'] || 0) >= 1}
          buildings={buildings}
          heroes={heroes}
          fusionLoops={portalConfig.offerDoctrine ? fusion : undefined}
        />
      )}

      {showPrestigeTree && (
        <PrestigeTreeModal
          isOpen={showPrestigeTree}
          onClose={() => setShowPrestigeTree(false)}
          souls={souls}
          prestigeNodes={prestigeNodes}
          onBuyNode={actions.buyPrestigeNode}
        />
      )}

      {showRoguelike && (
        <RoguelikeModal
          isOpen={showRoguelike}
          onClose={() => {
            if (roguelikeRun.status === 'none') {
              clearPlanetaryExpedition();
            }
            setShowRoguelike(false);
          }}
          run={roguelikeRun}
          emberFragments={emberFragments}
          upgrades={roguelikeUpgrades}
          actions={{
            startRoguelikeRun: (classType) => {
              if (roguelikeRun.planetaryExpedition) {
                startPlanetaryRun(
                  classType,
                  roguelikeRun.planetaryExpedition.sectorId,
                  roguelikeRun.planetaryExpedition.sectorName,
                  roguelikeRun.planetaryExpedition.biome,
                  roguelikeRun.planetaryExpedition.sectorLevel,
                  galaxy
                );
              } else {
                startRoguelikeRun(classType);
              }
            },
            selectRoguelikeNode: selectRoguelikeNode,
            performRoguelikeCombatAction: performRoguelikeCombatAction,
            resolveRoguelikeRest: resolveRoguelikeRest,
            resolveRoguelikeEventOption: resolveRoguelikeEventOption,
            buyRoguelikeUpgrade,
            abandonRoguelikeRun
          }}
        />
      )}

      {showBackrooms && (
        <BackroomsManagerModal
          isOpen={showBackrooms}
          onClose={() => setShowBackrooms(false)}
          currentTutorialIndex={currentTutorialIndex}
          explorers={backroomsExplorers}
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
          heroPower={partyPower}
          actions={{
            recruitExplorer,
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
            unlockExplorerTalent
          }}
        />
      )}

      {showJourney && (
        <JourneyModal
          isOpen={showJourney}
          onClose={() => setShowJourney(false)}
          state={{
            bossLevel: boss.level,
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
          onNavigate={(destination) => {
            if (destination === 'town') { actions.visitTown(); setShowTown(true); }
            else if (destination === 'tower') setShowTower(true);
            else if (destination === 'world_boss') setShowWorldBoss(true);
            else if (destination === 'guild') setShowGuild(true);
            else if (destination === 'guild_war') setShowGuildWar(true);
            else if (destination === 'backrooms') setShowBackrooms(true);
            else if (destination === 'industry') setShowIndustry(true);
            else if (destination === 'galaxy') setShowGalaxy(true);
          }}
        />
      )}

      {showElementalResonance && (
        <ElementalResonanceModal
          isOpen={showElementalResonance}
          onClose={() => setShowElementalResonance(false)}
          elementalResonance={elementalResonance}
          elementalEssences={elementalEssences}
          actions={actions}
        />
      )}

      {showRelicChamber && (
        <RelicChamberModal
          isOpen={showRelicChamber}
          onClose={() => setShowRelicChamber(false)}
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
      )}

      {showVoidInfusion && (
        <VoidInfusionModal
          isOpen={showVoidInfusion}
          onClose={() => setShowVoidInfusion(false)}
          items={items}
          voidMatter={voidMatter}
          actions={actions}
          industryInventory={industry.inventory}
        />
      )}
      </Suspense>

      {/* GLOBAL COMMAND & NAVIGATION DOCK */}
      <GlobalDock
        onOpenModal={handleOpenDockModal}
        towerFloor={tower.maxFloor || 1}
        backroomsFloor={backroomsFloor || 1}
        backroomsScrap={backroomsResources?.scrap || 0}
        industryMetrics={industry.metrics}
        isScpUnlocked={Boolean(industry.scpFoundation?.unlocked)}
        scpActiveBreach={Boolean(industry.scpFoundation?.activeBreach)}
        playerTerritoriesCount={(territories || []).filter(t => t.owner === 'player').length}
        hasTributesReady={(territories || []).some(t => t.owner === 'player' && ((t.defenseBonus || 0) > 0 || t.isLiminalRift))}
        outerSpaceUnlocked={Boolean(outerSpaceUnlocked)}
        currentJourneyStep={{ title: currentJourney.currentStep.title, stepNumber: currentJourney.currentStep.stepNumber }}
        bottlenecksCount={activeBottlenecks.length}
        onQuickAction={handleQuickAction}
        isAriaOpen={isAriaSidebarOpen}
        onToggleAria={setIsAriaSidebarOpen}
      />
    </div>
  );
}

export default App;
