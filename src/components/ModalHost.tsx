import { toMegGuildStatus } from '../engine/megAdvisor';
import { Suspense, useEffect, useState } from 'react';
import type { useGame } from '../hooks/useGame';
import type { useIndustry } from '../hooks/useIndustry';
import { ModalLoadingFallback } from './common/ModalLoadingFallback';
import { TabbedHubModal } from './modals/TabbedHubModal';
import { TownEventWidget } from './TownEventWidget';
import { lazyNamed } from '../utils/lazy';
import { analyzeCurseBuild } from '../engine/synergies';
import { SIEGE_SHIELD_ITEM } from '../engine/worldBoss';
import { resolveCursedCombatProfile } from '../engine/cursedRelics';
import { isDestinationUnlocked, type ModalAccessState } from '../engine/shortcutGuard';
import { getStarlightSynergyBonuses } from '../engine/starlight';
import type { OfficeId } from '../engine/offices';
import { OfficePostPanel } from './OfficePostPanel';
import { AlchemyPotionSelect, CurseChoices, ExpeditionTargetSelect, ForgeOreSelect, MerchantWishlist, OfferingLimits } from './OfficeSettings';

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
const ExpeditionsModal = lazyNamed(() => import('./modals/ExpeditionsModal'), 'ExpeditionsModal');
const GardenModal = lazyNamed(() => import('./modals/GardenModal'), 'GardenModal');
const DungeonMasteryModal = lazyNamed(() => import('./modals/DungeonMasteryModal'), 'DungeonMasteryModal');
const MarketModal = lazyNamed(() => import('./modals/MarketModal'), 'MarketModal');
const RiftModal = lazyNamed(() => import('./modals/RiftModal'), 'RiftModal');
const BreedingModal = lazyNamed(() => import('./modals/BreedingModal'), 'BreedingModal');
const GuildWarModal = lazyNamed(() => import('./modals/GuildWarModal'), 'GuildWarModal');
const TownModal = lazyNamed(() => import('./modals/TownModal'), 'TownModal');
const MuseumModal = lazyNamed(() => import('./modals/MuseumModal'), 'MuseumModal');
const WorldBossModal = lazyNamed(() => import('./modals/WorldBossModal'), 'WorldBossModal');
const IndustryModal = lazyNamed(() => import('./modals/IndustryModal'), 'IndustryModal');
const RoguelikeModal = lazyNamed(() => import('./modals/RoguelikeModal'), 'RoguelikeModal');
const BackroomsManagerModal = lazyNamed(() => import('./modals/BackroomsManagerModal'), 'BackroomsManagerModal');
const CardBattleModal = lazyNamed(() => import('./modals/CardBattleModal'), 'CardBattleModal');
const DevToolsModal = lazyNamed(() => import('./modals/DevToolsModal'), 'DevToolsModal');
const PortalResetModal = lazyNamed(() => import('./modals/PortalResetModal'), 'PortalResetModal');
const PrestigeTreeModal = lazyNamed(() => import('./modals/PrestigeTreeModal'), 'PrestigeTreeModal');
const PetSpaceModal = lazyNamed(() => import('./modals/PetSpaceModal'), 'PetSpaceModal');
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
  showCardBattle: boolean;
  setShowCardBattle: (v: boolean) => void;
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
  showRoguelike: boolean;
  setShowRoguelike: (v: boolean) => void;
  showBackrooms: boolean;
  setShowBackrooms: (v: boolean) => void;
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
    talents, cards, constellations, dungeonActive, resources, items,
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
    winCardBattle, spaceship, upgradeSpaceship, dungeonState, moveDungeon, exitDungeon,
    handleDungeonEvent, descendDungeon, synergies, voidAscensions, activeEvent,
    prestigeNodes, guildQueue, setSouls, setDivinity, setStarlight, setHeroes, setGameSpeed,
    portalConfig, setPortalConfig, monuments, enshrineHero,
    patronDeity, deityLevel, deityFavor, deityEnergy, pledgeDeity, offerToDeity,
    runes, craftRune, socketRune, combineRunes, invokeWeather,
    roguelikeRun, emberFragments, roguelikeUpgrades, startRoguelikeRun, startPlanetaryRun,
    preparePlanetaryRun, clearPlanetaryExpedition, selectRoguelikeNode,
    performRoguelikeCombatAction, resolveRoguelikeRest, resolveRoguelikeEventOption,
    buyRoguelikeUpgrade, abandonRoguelikeRun,
    backroomsExplorers, backroomsOutpost, backroomsResources, backroomsLogs,
    recruitExplorer, enlistMegHero, dismissMegHero, sendExplorer, recallExplorer, restExplorer, useAlmondWater,
    upgradeOutpost, craftGear, backroomsUnlockedTechs, researchTech,
    backroomsFloor, isBackroomsUnlocked, backroomsFloorProgress, backroomsBossHp, foundEntrances,
    clanAssault, guildDefense, reinforceTerritory,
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
    showShop, setShowShop, showTown, setShowTown, showIndustry, setShowIndustry,
    showCardBattle, setShowCardBattle, showDailyRewards, setShowDailyRewards,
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
    showRoguelike, setShowRoguelike, showBackrooms, setShowBackrooms, showJourney, setShowJourney,
    showElementalResonance, setShowElementalResonance, showRelicChamber, setShowRelicChamber,
    showClassMastery, setShowClassMastery,
    showVoidInfusion, setShowVoidInfusion, showWorldBoss, setShowWorldBoss
  } = modals;

  const [townView, setTownView] = useState<'overview' | 'pantheon' | 'deities' | 'sanctuary'>('overview');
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
  const canOpenIndustryFromHub = isDestinationUnlocked('industry', provisionsAccessState).unlocked;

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

  return (
    <Suspense fallback={<ModalLoadingFallback />}>
      {victory && <VictoryModal isOpen={victory} playTime={gameStats.playTime} ascensions={voidAscensions} onContinue={() => actions.setVictory(false)} />}
      {showLog && <LogModal isOpen={showLog} onClose={() => setShowLog(false)} logs={logs} />}
      {showHelp && <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />}
      {offlineGains && <OfflineModal offlineGains={offlineGains} onClose={actions.closeOfflineModal} />}
      {showStars && <StarChartModal isOpen={showStars} onClose={() => setShowStars(false)} divinity={divinity} constellations={constellations} actions={actions} />}
      {showSettings && <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} actions={actions} importString={importString} setImportString={setImportString} autoSellRarity={autoSellRarity} autoSellUnlocked={(starlightUpgrades?.auto_sell || 0) > 0} autoFeedPets={autoFeedPets} theme={theme} />}
      {showShop && <ShopModal isOpen={true} onClose={() => setShowShop(false)} souls={souls} talents={talents} boss={boss} actions={actions} />}

      {showForge && (
        <ForgeModal
          resources={resources}
          forgeUpgrade={actions.forgeUpgrade}
          starlightUpgrades={starlightUpgrades}
          onOreMined={actions.recordOreMined}
          onClose={() => setShowForge(false)}
          setResources={setResources}
          backroomsFloor={backroomsFloor}
          isBackroomsUnlocked={isBackroomsUnlocked}
          isMiningFrenzy={isMiningFrenzy}
          setIsMiningFrenzy={setIsMiningFrenzy}
        >
          <OfficePostPanel office="forge" offices={offices} heroes={heroes}><ForgeOreSelect offices={offices} /></OfficePostPanel>
        </ForgeModal>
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
          socialBridges={socialBridges}
          megFrontier={megFrontier}
        />
      )}
      <RuneModal isOpen={showRunes} onClose={() => setShowRunes(false)} items={items} resources={resources} souls={souls} actions={{ craftRune, socketRune, combineRunes }} runes={runes || []} />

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
                onDuel={() => { closeCodexHub(); setShowCardBattle(true); }}
                relics={town?.relics || []}
                collectionBonus={collectionBonus}
              />
            );
          }}
        />
      )}
      {showStarlight && (
        <StarlightModal
          isOpen={showStarlight}
          onClose={() => setShowStarlight(false)}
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
          onOpenIndustry={canOpenIndustryFromHub ? () => {
            closeProvisionsHub();
            setShowIndustry(true);
          } : undefined}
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

      {showExpeditions && <ExpeditionsModal isOpen={showExpeditions} onClose={() => setShowExpeditions(false)} activeExpeditions={activeExpeditions || []} heroes={heroes} startExpedition={actions.startExpedition} assignedPet={pets.find(p => p.assignment === 'expedition')} globalModifiers={globalModifiers}><OfficePostPanel office="expeditions" offices={offices} heroes={heroes}><ExpeditionTargetSelect offices={offices} /></OfficePostPanel></ExpeditionsModal>}

      {showMarket && <MarketModal isOpen={showMarket} onClose={() => setShowMarket(false)} stock={marketStock || []} buyItem={buyMarketItem} gold={gold} divinity={divinity} voidMatter={voidMatter} timer={marketTimer} resources={resources} sellOre={sellOre} globalModifiers={globalModifiers} fusionLoops={fusion} marketTrend={marketTrend} industryInventory={industry.inventory} marketHallLevel={buildings.find(b => b.id === 'market_hall')?.level || 0} unlockedMegTechs={backroomsUnlockedTechs}><OfficePostPanel office="market" offices={offices} heroes={heroes}><MerchantWishlist offices={offices} /></OfficePostPanel></MarketModal>}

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

      {showRiftModal && (
        <RiftModal
          isOpen={showRiftModal}
          onClose={() => setShowRiftModal(false)}
          riftState={riftState}
          startRift={startRift}
          selectBlessing={selectBlessing}
          exitRift={exitRift}
          gameStats={gameStats}
          expeditionModes={expeditionModes}
        />
      )}
      {showBreedingModal && <BreedingModal isOpen={true} onClose={() => setShowBreedingModal(false)} pets={pets} breedPets={breedPets} gold={gold} hybridAvatar={hybridAvatar} megFrontier={megFrontier} />}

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
        const closeProvisionsHub = () => {
    setShowTavern(false);
    setShowFishing(false);
    setShowGarden(false);
    setShowAlchemy(false);
  };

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
  const canOpenIndustryFromHub = isDestinationUnlocked('industry', provisionsAccessState).unlocked;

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

      {showPetSpace && <PetSpaceModal isOpen={true} onClose={() => setShowPetSpace(false)} pets={pets} gold={gold} souls={souls} autoFeedPets={autoFeedPets} onToggleAutoFeed={actions.toggleAutoFeedPets} onFeedGold={(id) => actions.feedPet('gold', id)} onFeedSouls={(id) => actions.feedPet('souls', id)} onAssignPet={(id, assign) => actions.assignPet && actions.assignPet(id, assign)} onBreed={() => { setShowPetSpace(false); setShowBreedingModal(true); }} fusionLoops={fusion} backroomsResources={backroomsResources} industryInventory={industry.inventory} />}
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
          costReduction={town?.relics?.find(r => r.id === 'relic_gear')?.count ? (town.relics.find(r => r.id === 'relic_gear')!.count * 0.10) : 0}
          backroomsFloor={backroomsFloor}
          backroomsUnlockedTechs={backroomsUnlockedTechs}
          heroes={heroes}
          partyPower={partyPower}
        />
      )}
      {showCardBattle && <CardBattleModal isOpen={showCardBattle} onClose={() => setShowCardBattle(false)} cards={cards} onWin={winCardBattle} stats={gameStats} industryInventory={industry.inventory} mechanizedCardsFused={mechanizedCardsFused} fuseMechanizedCards={fuseMechanizedCards} collectionBonus={collectionBonus} />}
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
          expeditionModes={expeditionModes}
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

      {/* PROGRESSION MODALS */}
      {!!portalConfig && (
        <PortalResetModal
          isOpen={!!portalConfig}
          title={portalConfig?.title}
          message={portalConfig?.message}
          warning={portalConfig?.warning}
          soulsGained={portalConfig?.soulsGained}
          currentSouls={souls}
          voidAscensions={voidAscensions}
          extraBuildingSlots={getStarlightSynergyBonuses(starlightUpgrades).extraPreservationSlots}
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
            selectRoguelikeNode,
            performRoguelikeCombatAction,
            resolveRoguelikeRest,
            resolveRoguelikeEventOption,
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
          laplaceState={laplaceState}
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
            requestLaplaceAid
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

      {showClassMastery && (
        <ClassMasteryModal
          isOpen={showClassMastery}
          onClose={() => setShowClassMastery(false)}
          classMastery={classMastery}
          heroes={heroes}
          onBuyTalent={actions.buyClassTalent}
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
  );
}
