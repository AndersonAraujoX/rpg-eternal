import { countAffordableTalents } from './engine/classMastery';
import { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Dna, Lock, PawPrint, Users } from 'lucide-react';
import { useGame } from './hooks/useGame';
import { useIndustry } from './hooks/useIndustry';
import { getFactoryPerks } from './engine/factoryBonuses';
import { getMegFactorySpeed } from './engine/industryMachines';
import { Header } from './components/Header';
import { EraMilestoneHudBar } from './components/EraMilestoneHudBar';
import { StarterBlessingCard } from './components/StarterBlessingCard';
import { ARIA_CONTRACTS_TARGET } from './engine/smartTutorial';
import { resolveHudMilestone } from './engine/hudMilestone';
import { HeroList } from './components/HeroList';
import { BattleArea } from './components/BattleArea';
import { GameLog } from './components/GameLog';
import { PetList } from './components/PetList';
import { TownEventWidget } from './components/TownEventWidget';
import { NpcGuideTab } from './components/NpcGuideTab';
import { AriaDialogueStage, AriaObjectivePill } from './components/AriaDialogueStage';
import { AriaSidebar } from './components/AriaSidebar';
import { TUTORIAL_STEPS } from './data/npcTutorial';
import { storyChapterToScene } from './data/ariaSystemDialogues';
import { resolveAriaEra } from './data/ariaEras';
import { useAriaDialogueSystem } from './hooks/useAriaDialogueSystem';
import { ModalHost } from './components/ModalHost';
import './index.css';
import { WeatherOverlays } from './components/WeatherOverlays';
import { BreachAlertBanner } from './components/BreachAlertBanner';
import { PowerBreakdownPanel } from './components/PowerBreakdownPanel';
import { UnlockMilestoneToast } from './components/UnlockMilestoneToast';
import { OngoingPanel } from './components/OngoingPanel';
import { getOngoingBoard, getSidePanelWidth, type OngoingTarget } from './engine/ongoing';
import { getArsenalEffects, isFighting } from './engine/arsenal';
import type { PowerDestination } from './engine/powerAdvisor';
import { getPowerAdvice } from './utils/powerAdvice';
import { getPendingEncounter } from './engine/megEncounters';
import type { MegSection } from './engine/megTabs';
import { getUnlocksState } from './engine/features';
import { detectNewlyUnlockedFeatures, type UnlockMilestoneNotice } from './engine/unlockNotifications';
import {
  isDestinationUnlocked,
  resolveKeyboardShortcut,
  type ModalAccessState
} from './engine/shortcutGuard';

function App() {
  const industry = useIndustry();
  const arsenalRunning = industry.arsenal?.running;
  const arsenalEffects = useMemo(() => getArsenalEffects(arsenalRunning), [arsenalRunning]);
  const [showWorldBoss, setShowWorldBoss] = useState(false); // Phase 6 — must be before useGame
  const [unlockNotices, setUnlockNotices] = useState<UnlockMilestoneNotice[]>([]);
  const prevUnlocksRef = useRef<Record<string, boolean> | null>(null);
  const factoryPerks = useMemo(() => getFactoryPerks(industry.era, industry.keptPerks), [industry.era, industry.keptPerks]);
  const game = useGame(
    industry.inventory, industry.setIndustryState, showWorldBoss,
    industry.metrics.powerGenerated - industry.metrics.powerConsumed,
    arsenalEffects,
    industry.rocketsLaunched,
    factoryPerks,
    industry.era
  );
  const {
    heroes, boss, recordBossLevel, logs, gameSpeed, isSoundOn, souls, gold, divinity, pets,
    resources, items,
    ultimateCharge, raidActive, tower, towerBoss, guild, voidMatter, voidActive, voidTimer,
    autoFeedPets, actions, partyDps, partyPower, combatEvents, theme,
    outerSpaceUnlocked, setResources, setGold,
    riftState, territories, weather, weatherTimer, buildings,
    dailyLoginClaimed, checkDailies, synergies, globalSynergies,
    availableProtocols, protocolSlotLimit, protocolEffects, isProtocolSwapLocked, toggleSynergyProtocol,
    voidAscensions, formations, saveFormation, loadFormation, deleteFormation,
    activeEvent, townVisited, teamMorale, heroBonds, bossFight,
    backroomsUnlockedTechs, backroomsFloor, backroomsResources, backroomsExplorers,
    currentTutorialIndex, town, mobaWarState, globalModifiers,
    gardenPlots, spaceship, fusion, marketTrend, powerBreakdown, logistics, ariaMissions, liminalMarket,
    storyTutorial, clanAssault
  } = game;

  const [scale, setScale] = useState(1);
  const [sidePanelWidth, setSidePanelWidth] = useState<number | null>(null);

  useEffect(() => {
    const handleResize = () => {
      const baseWidth = 850;
      const baseHeight = 880;
      const wScale = window.innerWidth / baseWidth;
      const hScale = (window.innerHeight - 16) / baseHeight;
      const newScale = Math.min(wScale, hScale);
      const nextScale = Math.max(0.4, Math.min(1.2, newScale));
      setScale(nextScale);
      setSidePanelWidth(getSidePanelWidth(window.innerWidth, baseWidth * nextScale));
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [showShop, setShowShop] = useState(false);
  const [showTown, setShowTown] = useState(false); // Phase 53
  // 'arsenal' abre a Indústria já na aba do Arsenal
  const [industryScreen, setShowIndustry] = useState<boolean | 'arsenal'>(false);
  const showIndustry = Boolean(industryScreen);
  const [showSynergyTracker, setShowSynergyTracker] = useState(false);
  const [showDailyRewards, setShowDailyRewards] = useState(false); // Phase 56
  const [showMarket, setShowMarket] = useState(false);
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
  const [showOffices, setShowOffices] = useState(false);
  const [showBreedingModal, setShowBreedingModal] = useState(false); // Phase 46
  const [showPetSpace, setShowPetSpace] = useState(false);
  const [showGuildWar, setShowGuildWar] = useState(false); // Phase 47
  const [showMuseum, setShowMuseum] = useState(false); // Phase 49
  const [showBackrooms, setShowBackrooms] = useState(false);
  const [megSection, setMegSection] = useState<MegSection | undefined>(undefined);
  const [showJourney, setShowJourney] = useState(false);
  const [showElementalResonance, setShowElementalResonance] = useState(false);
  const [showRelicChamber, setShowRelicChamber] = useState(false);
  const [showClassMastery, setShowClassMastery] = useState(false);
  const [showVoidInfusion, setShowVoidInfusion] = useState(false);
  const [bottomTab, setBottomTab] = useState<'heroes' | 'pets' | 'guide'>('heroes');
  const [isAriaSidebarOpen, setIsAriaSidebarOpen] = useState(false);
  const [ariaContractsRequest, setAriaContractsRequest] = useState(0);

  const [importString, setImportString] = useState('');
  const [showLockedSystems, setShowLockedSystems] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage?.getItem('eternal_rpg_dev_show_locked') === '1';
    } catch {
      return false;
    }
  });
  const toggleShowLockedSystems = () => {
    setShowLockedSystems(prev => {
      const next = !prev;
      try {
        window.localStorage?.setItem('eternal_rpg_dev_show_locked', next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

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
      industrySpeedMult *= globalModifiers.doctrine.industrySpeed * getMegFactorySpeed(backroomsUnlockedTechs)
        * (1 + game.cosmicCycle.buffs.miningSpeedBonus); // setores conquistados e naves da Frota
      industry.processTick(1 * industrySpeedMult, costReduction, isFighting(heroes, tower));

      // Máquinas que saíram do jogo: o ouro volta uma única vez, já com o save carregado
      const refund = industry.refund ?? 0;
      if (refund > 0) {
        industry.clearRefund();
        actions.refundIndustry(refund);
      }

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

        // Com a rota de drones ativa, o minério segue para a Indústria em vez de voltar à Mina
        if (!logistics.state.routes.mine_copper?.active && industry.inventory['copper_ore'] >= 1) {
          copperToCollect = Math.floor(industry.inventory['copper_ore']);
          setResources(r => ({ ...r, copper: r.copper + copperToCollect }));
          collectedSomething = true;
        }

        if (!logistics.state.routes.mine_iron?.active && industry.inventory['iron_ore'] >= 1) {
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

  const modalAccessState: ModalAccessState = {
    bossLevel: recordBossLevel,
    highestFloor: tower.maxFloor || 1,
    voidAscensions,
    buildings: buildings || [],
    outerSpaceUnlocked: Boolean(outerSpaceUnlocked),
    backroomsUnlockedTechs,
    riftsUnlocked: Boolean(backroomsUnlockedTechs?.includes('rift_tech')),
    industryUnlocked: Boolean(industry.scpFoundation?.unlocked) || (buildings || []).some(b => b.id === 'industry' && b.level > 0)
  };
  const modalAccessStateRef = useRef<ModalAccessState>(modalAccessState);
  modalAccessStateRef.current = modalAccessState;

  const powerRecommendations = getPowerAdvice(game, industry, modalAccessState);
  /** Leva à ação sugerida: troca a aba do hub Forja & Poder ou fecha o hub e abre a outra tela. */
  const openPowerDestination = (destination: PowerDestination) => {
    setShowForge(destination === 'forge');
    setShowRunes(destination === 'runes');
    setShowElementalResonance(destination === 'elemental_resonance');
    setShowVoidInfusion(destination === 'void_infusion');
    setShowRelicChamber(destination === 'relic_chamber');
    setShowClassMastery(destination === 'class_mastery');
    if (destination === 'arsenal') setShowIndustry('arsenal');
    else if (destination === 'prestige') setShowPrestigeTree(true);
    else if (destination === 'shop') setShowShop(true);
    else if (destination === 'synergy_protocols') setShowSynergyTracker(true);
  };

  const openDestinationModal = (destination: string) => {
    if (destination === 'town') { actions.visitTown(); setShowTown(true); }
    else if (destination === 'tower') setShowTower(true);
    else if (destination === 'world_boss') setShowWorldBoss(true);
    else if (destination === 'guild') setShowGuild(true);
    else if (destination === 'guild_war') setShowGuildWar(true);
    else if (destination === 'backrooms') setShowBackrooms(true);
    else if (destination === 'industry_scp') { setMegSection('sitio19'); setShowBackrooms(true); }
    else if (destination === 'industry') setShowIndustry(true);
    else if (destination === 'galaxy') setShowGalaxy(true);
    else if (destination === 'star_forge') setShowStarForge(true);
    else if (destination === 'journey') setShowJourney(true);
    else if (destination === 'tavern') setShowTavern(true);
    else if (destination === 'forge') setShowForge(true);
    else if (destination === 'shop') setShowShop(true);
    else if (destination === 'market') setShowMarket(true);
    else if (destination === 'inventory') setShowInventory(true);
    else if (destination === 'rifts') setShowRiftModal(true);
    else if (destination === 'arena') setShowArena(true);
    else if (destination === 'relic_chamber') setShowRelicChamber(true);
    else if (destination === 'class_mastery') setShowClassMastery(true);
    else if (destination === 'pet_space') setShowPetSpace(true);
    else if (destination === 'alchemy') setShowAlchemy(true);
    else if (destination === 'starlight') setShowStarlight(true);
    else if (destination === 'prestige') setShowPrestigeTree(true);
    else if (destination === 'fishing') setShowFishing(true);
    else if (destination === 'garden') setShowGarden(true);
    else if (destination === 'runes') setShowRunes(true);
  };

  const handleOpenDockModal = (destination: string) => {
    if (destination === ARIA_CONTRACTS_TARGET) {
      setAriaContractsRequest(n => n + 1);
      setIsAriaSidebarOpen(true);
      return;
    }
    const access = isDestinationUnlocked(destination, modalAccessStateRef.current);
    if (!access.unlocked) {
      (actions as any).addLog?.(`Bloqueado: ${access.reason || 'Requisitos não atingidos.'}`);
      return;
    }
    openDestinationModal(destination);
  };

  const fullGameState = {
    gold,
    souls,
    resources,
    buildings,
    heroes,
    boss,
    bossLevel: recordBossLevel,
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
    clanAssault: clanAssault.assault,
    industryUnlocked: modalAccessState.industryUnlocked,
    industryMetrics: industry.metrics,
    industryInventory: industry.inventory,
    scpFoundation: industry.scpFoundation,
    rocketPartsBuilt: industry.rocketPartsBuilt || 0,
    fusionState: fusion?.state,
    marketTrend,
    spaceship,
    ariaMissions,
    liminalMarketState: liminalMarket?.state,
    gardenPlots,
    voidAscensions,
    dimensionalInstability: (game as any).dimensionalInstability,
    laplaceState: (game as any).laplaceState
  };
  const hudMilestone = resolveHudMilestone(fullGameState, Date.now(), currentTutorialIndex);
  const fullGameStateRef = useRef(fullGameState);
  fullGameStateRef.current = fullGameState;

  const ariaDialogue = useAriaDialogueSystem();
  const activeSystemId: string | null = showTown ? 'town'
    : showTower ? 'tower'
    : showTavern ? 'tavern'
    : showForge ? 'forge'
    : showMarket ? 'market'
    : showIndustry ? 'industry'
    : showBackrooms ? 'backrooms'
    : showGalaxy || showStarForge ? 'galaxy'
    : showFishing ? 'fishing'
    : showGarden ? 'garden'
    : showAlchemy ? 'alchemy'
    : showRiftModal ? 'rifts'
    : showGuild ? 'guild'
    : showGuildWar ? 'guild_war'
    : showRelicChamber ? 'relic_chamber'
    : showPetSpace ? 'pet_space'
    : showStarlight ? 'starlight'
    : showPrestigeTree ? 'prestige'
    : showArena ? 'arena'
    : showWorldBoss ? 'world_boss'
    : showShop ? 'shop'
    : showInventory ? 'inventory'
    : showRunes ? 'runes'
    : null;

  const hasActiveStoryCutscene = Boolean(storyTutorial?.activeCutscene);
  useEffect(() => {
    if (!activeSystemId || hasActiveStoryCutscene) return;
    ariaDialogue.notifySystemOpen(activeSystemId, fullGameStateRef.current);
  }, [activeSystemId, hasActiveStoryCutscene, ariaDialogue.notifySystemOpen]);

  const activeAriaScene = storyTutorial?.activeCutscene
    ? storyChapterToScene(storyTutorial.activeCutscene, storyTutorial.chapters.length)
    : ariaDialogue.activeSystemScene;

  const activeStoryChapter = storyTutorial?.currentChapter ?? null;
  const currentAriaEra = resolveAriaEra({
    act: activeStoryChapter?.act,
    chapterIndex: storyTutorial?.isStoryComplete ? Number.POSITIVE_INFINITY : storyTutorial?.state?.currentChapterIndex,
    outerSpaceUnlocked,
    hasMeg: buildings.some(b => b.id === 'backrooms_manager' && b.level > 0),
    hasTown: recordBossLevel >= 10
  });
  const pillProgress = activeStoryChapter
    ? activeStoryChapter.calculateProgress({
        gold,
        souls,
        buildings,
        heroes,
        boss,
        highestFloor: tower.maxFloor || 1,
        tower,
        gameStats: game.gameStats,
        fusionState: fusion?.state,
        backroomsUnlockedTechs,
        backroomsFloor,
        guild,
        territories
      })
    : null;

  const nowMs = Date.now();
  const readyAriaContractsCount = (ariaMissions?.state?.contracts || []).filter(
    (c: any) => c && c.completed === true && !c.claimed
  ).length;
  const readyFleetMissionsCount = (fusion?.state?.missions || []).filter(
    (m: any) => m && !m.completed && typeof m.endsAt === 'number' && nowMs >= m.endsAt
  ).length;
  const readyHarvestPlotsCount = (gardenPlots || []).filter(
    p => p && p.unlocked && p.seed && p.growth >= 100
  ).length;
  const readyLiminalConvoysCount = (liminalMarket?.state?.convoys || []).filter(
    c => !c.completed && nowMs - c.dispatchedAt >= c.durationSeconds * 1000
  ).length;
  const scpBreachActive = Boolean(industry.scpFoundation?.activeBreach);

  const pendingBadges: Record<string, number | boolean> = {
    scp: scpBreachActive,
    breach: scpBreachActive,
    aria: readyAriaContractsCount,
    journey: readyAriaContractsCount,
    galaxy: readyFleetMissionsCount,
    fleet: readyFleetMissionsCount,
    garden: readyHarvestPlotsCount,
    town: readyHarvestPlotsCount,
    backrooms: readyLiminalConvoysCount,
    contraband: readyLiminalConvoysCount,
    guild_war: clanAssault.assault !== null,
    class_mastery: countAffordableTalents(game.classMastery)
  };

  const ongoingBoard = sidePanelWidth === null ? null : getOngoingBoard({
    now: nowMs,
    expeditions: game.activeExpeditions,
    expeditionTimeReduction: globalModifiers?.layer6?.expeditionTimeReduction,
    gardenPlots,
    offices: game.offices?.views,
    missions: fusion?.state?.missions,
    convoys: liminalMarket?.state?.convoys,
    dailyQuests: game.dailyQuests,
    contracts: ariaMissions?.state?.contracts,
    worldBossCanClaim: game.worldBossCanClaim,
    assault: clanAssault.assault,
    territories,
    megEncounter: game.isBackroomsUnlocked ? getPendingEncounter(backroomsFloor, game.encounterChoices)?.title : undefined,
    // A brecha da fusão já tem o próprio aviso, com as ações, no topo da tela
    scpBreach: industry.scpFoundation?.activeBreach
  });
  const openOngoing = (target: OngoingTarget) => {
    if (target === 'aria') setIsAriaSidebarOpen(true);
    else if (target === 'expeditions') setShowExpeditions(true);
    else if (target === 'offices') setShowOffices(true);
    else if (target === 'daily_rewards') setShowDailyRewards(true);
    else handleOpenDockModal(target);
  };

  // Notify player visually when a new milestone feature unlocks
  useEffect(() => {
    const nextUnlocks = getUnlocksState({
      bossLevel: recordBossLevel,
      highestFloor: tower?.maxFloor || 1,
      voidAscensions,
      buildings,
      outerSpaceUnlocked,
      riftsUnlocked: backroomsUnlockedTechs.includes('rift_tech'),
      industryUnlocked: buildings.some(b => b.id === 'industry' && b.level > 0),
    });
    const newlyUnlocked = detectNewlyUnlockedFeatures(prevUnlocksRef.current, nextUnlocks);
    prevUnlocksRef.current = nextUnlocks;
    if (newlyUnlocked.length > 0) {
      setUnlockNotices(prev => [...prev, ...newlyUnlocked]);
    }
  }, [recordBossLevel, tower?.maxFloor, voidAscensions, buildings, outerSpaceUnlocked, backroomsUnlockedTechs]);

  useEffect(() => {
    if (unlockNotices.length === 0) return;
    const timeout = setTimeout(() => {
      setUnlockNotices(prev => prev.slice(1));
    }, 7000);
    return () => clearTimeout(timeout);
  }, [unlockNotices.length]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const shortcut = resolveKeyboardShortcut(e.key, {
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        altKey: e.altKey
      });
      if (!shortcut) return;

      if (shortcut.action === 'escape') {
        setShowShop(false); setShowTavern(false); setShowStars(false); setShowBestiary(false);
        setShowSettings(false); setShowForge(false); setShowInventory(false); setShowTower(false);
        setShowGuild(false); setShowVoid(false); setShowArena(false); setShowQuests(false);
        setShowRunes(false); setShowAchievements(false); setShowStarlight(false); setShowHelp(false);
        setShowLog(false); setShowFishing(false); setShowAlchemy(false); setShowExpeditions(false);
        setShowBackrooms(false); setMegSection(undefined); setShowJourney(false); setShowGuildWar(false);
        setShowPetSpace(false); setShowBreedingModal(false); setShowGarden(false); setShowOffices(false); setShowMuseum(false);
        setShowElementalResonance(false); setShowRelicChamber(false); setShowVoidInfusion(false);
        setShowClassMastery(false);
        setShowTown(false); setShowIndustry(false); setShowDailyRewards(false);
        setShowMarket(false); setShowRiftModal(false); setShowPrestigeTree(false);
        setShowDevTools(false); setShowStats(false); setShowGalaxy(false); setShowStarForge(false);
        setShowLeaderboard(false);
        setIsAriaSidebarOpen(false);
        return;
      }

      if (shortcut.action === 'aria') {
        setIsAriaSidebarOpen(prev => !prev);
        return;
      }

      const toggleWithGuard = (setter: React.Dispatch<React.SetStateAction<boolean>>, destination: string) => {
        setter(prev => {
          if (prev) return false;
          const access = isDestinationUnlocked(destination, modalAccessStateRef.current);
          if (!access.unlocked) {
            (actions as any).addLog?.(`Bloqueado: ${access.reason || 'Requisitos não atingidos.'}`);
            return false;
          }
          return true;
        });
      };

      if (shortcut.action !== 'toggle') return;
      const d = shortcut.destination;
      if (d === 'shop') toggleWithGuard(setShowShop, d);
      else if (d === 'inventory') toggleWithGuard(setShowInventory, d);
      else if (d === 'tavern') toggleWithGuard(setShowTavern, d);
      else if (d === 'bestiary') toggleWithGuard(setShowBestiary, d);
      else if (d === 'help') toggleWithGuard(setShowHelp, d);
      else if (d === 'guild') toggleWithGuard(setShowGuild, d);
      else if (d === 'runes') toggleWithGuard(setShowRunes, d);
      else if (d === 'achievements') toggleWithGuard(setShowAchievements, d);
      else if (d === 'backrooms') toggleWithGuard(setShowBackrooms, d);
      else if (d === 'market') toggleWithGuard(setShowMarket, d);
      else if (d === 'guild_war') toggleWithGuard(setShowGuildWar, d);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [actions]);

  const getBackgroundClass = (level: number) => {
    if (riftState?.active) return 'bg-rift'; // Update 81
    if (voidActive) return 'bg-void'; // Void Dimension
    if (tower.active) return 'bg-slate-900'; // Tower
    if (level > 900) return 'bg-void';
    if (level > 40) return 'bg-lava';
    if (level > 20) return 'bg-ice';
    const biome = level % 3;
    if (biome === 1) return 'bg-forest';
    if (biome === 2) return 'bg-cave';
    return 'bg-stone-dots';
  };

  const getThemeClasses = (t: string) => {
    switch (t) {
      case 'midnight': return 'bg-slate-900 border-blue-900 text-blue-100';
      case 'forest': return 'bg-green-950 border-green-800 text-green-100';
      case 'crimson': return 'bg-red-950 border-red-900 text-red-100';
      case 'void': return 'bg-purple-950 border-purple-900 text-purple-100';
      default: return 'bg-stone-950 border-stone-700 text-stone-100';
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
  const bottomTabClass = (tab: typeof bottomTab) => `flex-1 py-2 text-xs font-semibold border-b-2 transition-colors flex items-center justify-center gap-1.5 focus-visible:outline-offset-[-2px] ${bottomTab === tab ? 'border-amber-600 bg-stone-950 text-stone-100' : 'border-transparent text-stone-400 hover:text-stone-100 hover:bg-stone-800'}`;
  const breedingUnlocked = buildings.some(b => b.id === 'breeding_center' && b.level > 0);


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
        className={`flex flex-col border-2 rounded relative z-10 ${themeClass}`}
      >
        {/* TOWN EVENT WIDGET */}
        {activeEvent && <TownEventWidget event={activeEvent} actions={actions} onDismiss={actions.dismissEvent} />}

        {/* Portal: a escala do jogo cria um contexto próprio, que deixaria o alerta atrás dos modais */}
        {fusion?.state?.breach && createPortal(
          <div className="fixed top-0 inset-x-0 z-[90]">
            <BreachAlertBanner
              breach={fusion.state.breach}
              onSedate={fusion.sedateBreach}
              onSendTaskForce={fusion.sendTaskForce}
              sedativesAvailable={industry.inventory['alchemy_sedative'] || 0}
              partyPower={partyPower}
            />
          </div>,
          document.body
        )}

        <Header
          boss={boss} souls={souls} gold={gold} divinity={divinity} resources={resources}
          tower={tower} guild={guild} voidMatter={voidMatter}
          voidActive={voidActive} voidTimer={voidTimer}
          isSoundOn={isSoundOn} gameSpeed={gameSpeed} actions={{ ...actions, triggerRebirth: game.triggerRebirth, visitTown: () => { actions.visitTown(); setShowTown(true); } }}
          setShowShop={setShowShop} setShowTavern={setShowTavern} setShowStars={setShowStars}
          setShowForge={setShowForge} setShowInventory={setShowInventory} setShowBestiary={setShowBestiary}
          setShowStats={setShowStats} setShowTower={setShowTower} setShowGuild={setShowGuild}
          setShowSettings={setShowSettings} setShowVoid={setShowVoid} setShowArena={setShowArena}
          setShowQuests={setShowQuests} setShowDailyRewards={setShowDailyRewards}
          setShowRunes={setShowRunes} setShowAchievements={setShowAchievements}

          setShowStarlight={setShowStarlight} setShowGalaxy={setShowGalaxy}
          setShowLeaderboard={setShowLeaderboard} setShowHelp={setShowHelp}
          setShowFishing={setShowFishing} setShowAlchemy={setShowAlchemy}
          setShowExpeditions={setShowExpeditions} setShowGarden={setShowGarden} setShowOffices={setShowOffices}
          setShowRiftModal={setShowRiftModal}
          setShowGuildWar={setShowGuildWar} weather={weather} weatherTimer={weatherTimer}
          setShowMuseum={setShowMuseum} setShowTown={(v) => { if (v) actions.visitTown(); setShowTown(v); }}
          setShowCampfire={game.setShowCampfire} setShowStarForge={setShowStarForge}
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
          setShowBackrooms={setShowBackrooms}
          setShowJourney={setShowJourney}
          setShowElementalResonance={setShowElementalResonance}
          setShowVoidInfusion={setShowVoidInfusion}
          setShowRelicChamber={setShowRelicChamber}
          setShowClassMastery={setShowClassMastery}
          setShowMarket={setShowMarket}
          setShowIndustry={setShowIndustry}
          industryUnlocked={modalAccessState.industryUnlocked}
          showLockedSystems={showLockedSystems}
          recordBossLevel={recordBossLevel}
          pendingBadges={pendingBadges}
        />

        {game.starterBlessing.isOffered && <StarterBlessingCard onChoose={game.starterBlessing.choose} />}

         <BattleArea
          boss={tower.active ? towerBoss : boss}
          ultimateCharge={ultimateCharge} actions={actions} artifacts={game.artifacts} partyDps={partyDps} partyPower={partyPower}
          combatEvents={combatEvents}
          synergies={synergies}
          globalSynergies={globalSynergies}
          availableProtocols={availableProtocols}
          protocolSlotLimit={protocolSlotLimit}
          protocolEffects={protocolEffects}
          isProtocolSwapLocked={isProtocolSwapLocked}
          onToggleProtocol={toggleSynergyProtocol}
          combat={bossFight}
          tower={tower}
          synergyTrackerOpen={showSynergyTracker}
          onSynergyTrackerChange={setShowSynergyTracker}
          arsenal={{
            arsenal: industry.arsenal,
            inventory: industry.inventory,
            netPerSecond: itemId => (industry.metrics.flowPerSecond[itemId] || 0) * (industry.tickSpeed ?? 1),
            fighting: isFighting(heroes, tower),
            onOpen: () => setShowIndustry('arsenal')
          }}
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
              starterBlessing={game.starterBlessing.id}
              recommendations={powerRecommendations}
              onOpenDestination={openPowerDestination}
            />
          </div>
        )}

        <div className="flex-1 flex flex-col min-h-0 bg-stone-950 border-t border-stone-700">
          <div className="flex border-b border-stone-700 bg-stone-900">
            <button
              onClick={() => setBottomTab('heroes')}
              className={bottomTabClass('heroes')}
            >
              <Users size={14} aria-hidden />
              <span className="tabular-nums">Heróis ({heroes.filter(h => h.unlocked).length}/{heroes.length})</span>
            </button>
            <button
              onClick={() => setBottomTab('pets')}
              className={bottomTabClass('pets')}
            >
              <PawPrint size={14} aria-hidden />
              <span className="tabular-nums">Mascotes ({pets.length})</span>
            </button>
            <button
              onClick={() => setBottomTab('guide')}
              className={bottomTabClass('guide')}
            >
              <BookOpen size={14} aria-hidden />
              <span>Ella</span>
              {(currentTutorialIndex < TUTORIAL_STEPS.length || hudMilestone.tacticalObjective.priority === 'high') && (
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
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
              <>
                <button
                  type="button"
                  onClick={() => setShowBreedingModal(true)}
                  disabled={!breedingUnlocked}
                  className="m-2 mb-0 px-3 py-2 rounded text-xs font-semibold flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 border border-amber-500 text-stone-950 transition-colors disabled:bg-stone-800 disabled:border-stone-700 disabled:text-stone-500 disabled:cursor-not-allowed"
                >
                  {breedingUnlocked ? <Dna size={14} aria-hidden /> : <Lock size={14} aria-hidden />}
                  {breedingUnlocked ? 'Pets & Genética (Cuidado, Fusão & Gene-Hacking)' : 'Pets & Genética: requer o Espaço Pet na Vila'}
                </button>
                <PetList
                  pets={pets}
                  actions={actions}
                  gold={gold}
                  souls={souls}
                  autoFeedPets={autoFeedPets}
                />
              </>
            )}
            {bottomTab === 'guide' && (
              <>
              <EraMilestoneHudBar
                snapshot={hudMilestone}
                onNavigate={handleOpenDockModal}
              />
              <NpcGuideTab
                currentTutorialIndex={currentTutorialIndex}
                isSoundOn={isSoundOn}
                storyTutorial={storyTutorial}
                gameState={{
                  gold,
                  souls,
                  buildings,
                  heroes,
                  boss,
                  bossLevel: recordBossLevel,
                  highestFloor: tower.maxFloor || 1,
                  tower,
                  backroomsUnlockedTechs,
                  backroomsFloor,
                  guild,
                  territories,
                  outerSpaceUnlocked,
                  hasGuild: !!buildings.find(b => b.id === 'guild_hall' && b.level > 0),
                  mobaWarActive: mobaWarState?.battleActive,
                  playerTerritoriesCount: (territories || []).filter(t => t.owner === 'player').length,
                  industryUnlocked: modalAccessState.industryUnlocked
                }}
                onOpenModal={(targetModal) => {
                  if (targetModal === 'town') { actions.visitTown(); setShowTown(true); }
                  else if (targetModal === 'tower') setShowTower(true);
                  else if (targetModal === 'world_boss') setShowWorldBoss(true);
                  else if (targetModal === 'guild') setShowGuild(true);
                  else if (targetModal === 'guild_war') setShowGuildWar(true);
                  else if (targetModal === 'backrooms') setShowBackrooms(true);
                  else if (targetModal === 'industry_scp') { setMegSection('sitio19'); setShowBackrooms(true); }
                  else if (targetModal === 'industry') setShowIndustry(true);
                  else if (targetModal === 'galaxy') setShowGalaxy(true);
                  else if (targetModal === 'star_forge') setShowStarForge(true);
                  else if (targetModal === 'prestige') setShowPrestigeTree(true);
                  else if (targetModal === 'journey') setShowJourney(true);
                  else if (targetModal === 'tavern') setShowTavern(true);
                  else if (targetModal === 'forge') setShowForge(true);
                  else if (targetModal === 'shop') setShowShop(true);
                  else if (targetModal === 'inventory') setShowInventory(true);
                }}
              />
              </>
            )}
          </div>
        </div>


        <GameLog logs={logs} onShowHistory={() => setShowLog(true)} />

        {/* Footer */}
        <div className="bg-stone-900 px-2 py-1 border-t border-stone-700 text-[10px] text-stone-400 tabular-nums">
          <span>Terras Eternas do Abismo v2.8 - {divinity > 0 ? `Divinity Rank ${divinity}` : 'Mortal Realm'}</span>
        </div>

      </div>

      {ongoingBoard && sidePanelWidth !== null && <OngoingPanel board={ongoingBoard} width={sidePanelWidth} onOpen={openOngoing} />}

      {/* INDICADOR COMPACTO DE OBJETIVO DA ARIA (substitui o card fixo) */}
      {!activeAriaScene && bottomTab !== 'guide' && !isAriaSidebarOpen && (!storyTutorial?.isStoryComplete || currentTutorialIndex < TUTORIAL_STEPS.length) && (
        <AriaObjectivePill
          title={activeStoryChapter ? activeStoryChapter.title : (TUTORIAL_STEPS[currentTutorialIndex]?.objectiveDescription || 'Ella · Guia')}
          progressLabel={pillProgress?.label ?? activeStoryChapter?.objectiveDescription}
          percentage={pillProgress?.percentage ?? 0}
          era={currentAriaEra.id}
          emotion={activeStoryChapter?.emotion ?? 'neutral'}
          actionLabel={activeStoryChapter?.actionLabel}
          onSpeak={() => {
            if (activeStoryChapter) {
              storyTutorial?.replayChapter(activeStoryChapter.id);
            } else {
              const step = TUTORIAL_STEPS[currentTutorialIndex];
              if (step) {
                ariaDialogue.triggerCustomScene({
                  id: `manual_${step.id}`,
                  mode: 'story',
                  title: step.npcName,
                  badge: `Passo ${currentTutorialIndex + 1}/${TUTORIAL_STEPS.length}`,
                  era: currentAriaEra.id,
                  emotion: 'neutral',
                  lines: [step.dialogue],
                  objectiveDescription: step.objectiveDescription,
                  actionLabel: step.actionLabel,
                  targetModal: step.targetModal
                });
              }
            }
          }}
          onAction={activeStoryChapter?.targetModal ? () => {
            if (activeStoryChapter.targetModal === 'town') { actions.visitTown(); setShowTown(true); }
            else handleOpenDockModal(activeStoryChapter.targetModal);
          } : undefined}
          onOpenSidebar={() => setIsAriaSidebarOpen(true)}
        />
      )}

      {/* PALCO ANIMADO DE DIÁLOGO RPG RETRÔ DA ARIA (HISTÓRIA + REAÇÃO DE SISTEMAS) */}
      <AriaDialogueStage
        scene={activeAriaScene}
        era={currentAriaEra.id}
        isSoundOn={isSoundOn}
        muteSystemTips={ariaDialogue.muteSystemTips}
        onToggleMuteSystemTips={ariaDialogue.toggleMuteSystemTips}
        onClose={() => {
          if (storyTutorial?.activeCutscene) {
            storyTutorial.dismissCutscene();
          } else {
            ariaDialogue.dismissSystemScene();
          }
        }}
        onAction={(targetModal) => {
          if (targetModal === 'town') { actions.visitTown(); setShowTown(true); }
          else handleOpenDockModal(targetModal);
        }}
      />

      {/* MODALS RENDER */}
      <UnlockMilestoneToast
        notice={unlockNotices[0] ?? null}
        onDismiss={() => setUnlockNotices(prev => prev.slice(1))}
        onOpenJourney={() => setShowJourney(true)}
      />
      <AriaSidebar
        isOpen={isAriaSidebarOpen}
        onToggle={setIsAriaSidebarOpen}
        contractsRequest={ariaContractsRequest}
        currentTutorialIndex={currentTutorialIndex}
        isSoundOn={isSoundOn}
        gameState={fullGameState}
        ariaMissions={ariaMissions}
        onOpenModal={handleOpenDockModal}
        hideTrigger={bottomTab !== 'guide' && (!storyTutorial?.isStoryComplete || currentTutorialIndex < TUTORIAL_STEPS.length)}
      />
      <ModalHost
        game={game}
        industry={industry}
        importString={importString}
        setImportString={setImportString}
        showLockedSystems={showLockedSystems}
        onToggleShowLockedSystems={toggleShowLockedSystems}
        onAriaScene={ariaDialogue.triggerCustomScene}
        powerRecommendations={powerRecommendations}
        onOpenPowerDestination={openPowerDestination}
        modals={{
          showShop, setShowShop,
          showTown, setShowTown,
          showIndustry, setShowIndustry, industryTab: industryScreen === 'arsenal' ? 'arsenal' : undefined,
          showDailyRewards, setShowDailyRewards,
          showMarket, setShowMarket,
          showRiftModal, setShowRiftModal,
          showHelp, setShowHelp,
          showPrestigeTree, setShowPrestigeTree,
          showTavern, setShowTavern,
          showStars, setShowStars,
          showBestiary, setShowBestiary,
          showDevTools, setShowDevTools,
          showStats, setShowStats,
          showSettings, setShowSettings,
          showForge, setShowForge,
          showInventory, setShowInventory,
          showTower, setShowTower,
          showGuild, setShowGuild,
          showVoid, setShowVoid,
          showArena, setShowArena,
          showQuests, setShowQuests,
          showRunes, setShowRunes,
          showAchievements, setShowAchievements,
          showLog, setShowLog,
          showStarlight, setShowStarlight,
          showGalaxy, setShowGalaxy,
          showStarForge, setShowStarForge,
          showLeaderboard, setShowLeaderboard,
          showFishing, setShowFishing,
          showAlchemy, setShowAlchemy,
          showExpeditions, setShowExpeditions,
          showGarden, setShowGarden,
          showOffices, setShowOffices,
          showBreedingModal, setShowBreedingModal,
          showPetSpace, setShowPetSpace,
          showGuildWar, setShowGuildWar,
          showMuseum, setShowMuseum,
          showBackrooms, setShowBackrooms, megSection, setMegSection,
          showJourney, setShowJourney,
          showElementalResonance, setShowElementalResonance,
          showRelicChamber, setShowRelicChamber,
          showClassMastery, setShowClassMastery,
          showVoidInfusion, setShowVoidInfusion,
          showWorldBoss, setShowWorldBoss
        }}
      />
    </div>
  );
}

export default App;
