import React from 'react';
import {
    Ghost, Coins, Crown, Hammer, Briefcase, Castle, Building as BuildingIcon, Key, Skull,
    Volume2, VolumeX, Zap, Settings, Swords, Scroll, Gem, Trophy, HelpCircle, BookOpen,
    BarChart2, Anchor, GraduationCap, FlaskConical, Map, Leaf, Home, Calendar, Flame, Clock, ShieldAlert,
    Lock, PawPrint, Droplets, Orbit, Compass, Sun, CloudRain, Wind, Eclipse, Waves,
    Snowflake, ThermometerSun, Sunrise, Sunset, Moon, TrendingUp, Cpu, Utensils,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { formatNumber } from '../utils';
import type { Boss, Resources, Tower, Guild, Building } from '../engine/types';
import type { WeatherType, DayNightPhase } from '../engine/weather'; // Phase 48
import { WEATHER_DATA, getDayNightPhase, getDayNightSecondsLeft, DAY_NIGHT_DATA } from '../engine/weather'; // Phase 48
import { canOpenGalaxy } from '../engine/accessRules';
import { isDestinationUnlocked, type ModalAccessState } from '../engine/shortcutGuard';

// Orçamento visual: uma superfície neutra para navegação e âmbar só para a ação disponível agora.
const BTN = 'btn-retro relative px-2 py-1 rounded border flex items-center gap-1';
const ACTION = `${BTN} bg-stone-800 text-stone-100 border-stone-600 hover:bg-stone-700`;
const PRIMARY = `${BTN} bg-amber-600 text-stone-950 font-semibold border-amber-500 hover:bg-amber-500`;
const LOCKED = `${BTN} bg-stone-900 text-stone-500 border-stone-800 cursor-not-allowed`;
const CHIP = 'bg-stone-950 px-2 py-1 rounded border border-stone-700 text-xs text-stone-300 flex items-center gap-1 tabular-nums';
const TOOLTIP = 'absolute top-full mt-2 bg-stone-900 border border-stone-600 p-2 rounded hidden group-hover:block group-focus-within:block z-50 text-[11px] text-stone-300';

const WEATHER_ICONS: Record<WeatherType, LucideIcon> = {
    Clear: Sun, Rain: CloudRain, Sandstorm: Wind, Eclipse: Eclipse, Aurora: Waves, Blizzard: Snowflake, Heatwave: ThermometerSun,
};
const DAY_NIGHT_ICONS: Record<DayNightPhase, LucideIcon> = { dawn: Sunrise, day: Sun, dusk: Sunset, night: Moon };

export type HeaderTabId = 'combat' | 'build' | 'empire' | 'cosmic';

export interface HeaderBadgeSummary {
    active: boolean;
    count: number | null;
}

export function resolveHeaderBadge(value: number | boolean | undefined): HeaderBadgeSummary {
    if (typeof value === 'boolean') {
        return { active: value, count: null };
    }
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        return { active: true, count: Math.floor(value) };
    }
    return { active: false, count: null };
}

export function getHeaderKeysBadge(
    keys: string[],
    pendingBadges?: Record<string, number | boolean>
): HeaderBadgeSummary {
    if (!pendingBadges || keys.length === 0) {
        return { active: false, count: null };
    }

    let maxNumeric: number | null = null;
    let hasBoolean = false;

    for (const key of keys) {
        const resolved = resolveHeaderBadge(pendingBadges[key]);
        if (!resolved.active) continue;
        if (resolved.count !== null) {
            maxNumeric = maxNumeric === null ? resolved.count : Math.max(maxNumeric, resolved.count);
        } else {
            hasBoolean = true;
        }
    }

    if (maxNumeric !== null) {
        return { active: true, count: maxNumeric };
    }
    return { active: hasBoolean, count: null };
}

interface NavActionItem {
    id: string;
    label: string;
    lockedLabel?: string;
    title: string;
    icon: LucideIcon;
    onClick: () => void;
    destination?: string;
    badgeKeys?: string[];
    primary?: boolean;
    showEventDot?: boolean;
}

interface HeaderTabConfig {
    id: HeaderTabId;
    label: string;
    icon: LucideIcon;
    badgeKeys: string[];
    items: NavActionItem[];
}

interface BadgeIndicatorProps {
    badge: HeaderBadgeSummary;
    testId: string;
    inline?: boolean;
}

const BadgeIndicator: React.FC<BadgeIndicatorProps> = ({ badge, testId, inline = false }) => {
    if (!badge.active) return null;
    if (badge.count !== null) {
        const display = badge.count > 99 ? '99+' : String(badge.count);
        return (
            <span
                data-testid={testId}
                title={`${badge.count} pendente(s)`}
                className={
                    inline
                        ? 'min-w-4 h-4 px-1 rounded-full bg-amber-500 text-stone-950 text-[10px] font-bold tabular-nums flex items-center justify-center'
                        : 'absolute -top-1.5 -right-1.5 z-10 min-w-4 h-4 px-1 rounded-full bg-red-600 text-stone-100 text-[10px] font-bold tabular-nums flex items-center justify-center'
                }
            >
                {display}
            </span>
        );
    }
    return (
        <span
            data-testid={testId}
            title="Há ações pendentes"
            className={
                inline
                    ? 'w-1.5 h-1.5 rounded-full bg-amber-500'
                    : 'absolute -top-1 -right-1 z-10 w-2 h-2 rounded-full bg-amber-500'
            }
        />
    );
};

interface HeaderProps {
    boss: Boss;
    souls: number;
    gold: number;
    divinity: number;
    resources: Resources;
    tower: Tower;
    guild: Guild | null;
    keys: number;
    voidMatter: number;
    dungeonActive: boolean;
    voidActive: boolean;
    voidTimer: number;
    isSoundOn: boolean;
    gameSpeed: number;
    actions: any;
    setShowShop: (v: boolean) => void;
    setShowTavern: (v: boolean) => void;
    setShowStars: (v: boolean) => void;
    setShowForge: (v: boolean) => void;
    setShowInventory: (v: boolean) => void;
    setShowBestiary: (v: boolean) => void;
    setShowStats: (v: boolean) => void;
    setShowTower: (v: boolean) => void;
    setShowGuild: (v: boolean) => void;
    setShowSettings: (v: boolean) => void;
    setShowVoid?: (v: boolean) => void;
    setShowArena?: (v: boolean) => void;
    setShowQuests: (v: boolean) => void;
    setShowDailyRewards?: (v: boolean) => void; // Phase 56
    setShowRunes: (v: boolean) => void;
    setShowAchievements: (v: boolean) => void;
    setShowStarlight: (v: boolean) => void;
    setShowGalaxy: (v: boolean) => void;
    setShowLeaderboard: (v: boolean) => void; // Phase 60
    setShowHelp: (v: boolean) => void;
    // PHASE 41
    setShowFishing?: (v: boolean) => void;
    setShowAlchemy?: (v: boolean) => void;
    setShowExpeditions?: (v: boolean) => void;
    setShowGarden?: (v: boolean) => void;
    setShowOffices?: (v: boolean) => void;
    setShowRiftModal?: (v: boolean) => void;
    setShowPetSpace?: (v: boolean) => void; // Phase 46
    setShowGuildWar?: (v: boolean) => void; // Phase 47
    weather?: WeatherType; // Phase 48
    weatherTimer?: number; // Phase 48
    setShowMuseum?: (v: boolean) => void; // Phase 49
    // Phase 53
    setShowTown?: (v: boolean) => void;
    setShowCampfire?: (v: boolean) => void; // Phase 80
    setShowStarForge?: (v: boolean) => void;
    // Phase 6
    setShowWorldBoss?: (v: boolean) => void;
    activeEvent?: import('../engine/townEvents').TownEvent | null; // Phase 92
    setShowDevTools?: (v: boolean) => void;
    outerSpaceUnlocked?: boolean;
    /** Maior chefe já alcançado: renascer não fecha o que foi aberto */
    recordBossLevel?: number;
    setShowPrestigeTree?: (v: boolean) => void;
    townVisited?: boolean;
    voidAscensions?: number;
    buildings?: Building[];
    setShowJourney: (v: boolean) => void;
    teamMorale?: number;
    setShowBossRush?: (v: boolean) => void;
    setShowElementalResonance?: (v: boolean) => void;
    setShowVoidInfusion?: (v: boolean) => void;
    setShowRelicChamber?: (v: boolean) => void;
    setShowClassMastery?: (v: boolean) => void;
    setShowRoguelike?: (v: boolean) => void;
    setShowBackrooms?: (v: boolean) => void;
    riftsUnlocked?: boolean;
    /** Mapa opcional de ações pendentes para destacar abas e botões correspondentes. */
    pendingBadges?: Record<string, number | boolean>;
    /** Prop opcional para abrir o Mercado diretamente pela aba Império & Economia. */
    setShowMarket?: (v: boolean) => void;
    /** Prop opcional para abrir a Indústria diretamente pela aba Império & Economia. */
    setShowIndustry?: (v: boolean) => void;
    /** Prop opcional indicando se a Indústria já está desbloqueada. */
    industryUnlocked?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
    boss, souls, gold, divinity, tower, keys, voidMatter, dungeonActive, voidActive, voidTimer, isSoundOn, gameSpeed, actions,
    setShowShop, setShowTavern, setShowStars, setShowForge, setShowInventory, setShowBestiary, setShowSettings, setShowStats,
    setShowTower, setShowGuild, setShowArena, setShowQuests, setShowDailyRewards, setShowRunes, setShowAchievements, setShowStarlight, setShowHelp, setShowGalaxy,
    setShowLeaderboard,
    setShowFishing, setShowAlchemy,
    setShowGarden,
    setShowOffices,
    setShowRiftModal,
    setShowPetSpace,
    setShowGuildWar,
    weather, weatherTimer,
    setShowMuseum,
    setShowTown,
    setShowCampfire,
    setShowStarForge,
    setShowWorldBoss,
    setShowDevTools,
    activeEvent,
    outerSpaceUnlocked,
    setShowPrestigeTree,
    voidAscensions = 0,
    buildings = [],
    setShowJourney,
    teamMorale = 100,
    setShowBossRush,
    setShowElementalResonance,
    setShowVoidInfusion,
    setShowRelicChamber,
    setShowClassMastery,
    setShowBackrooms,
    riftsUnlocked,
    pendingBadges,
    setShowMarket,
    setShowIndustry,
    industryUnlocked,
    recordBossLevel,
}) => {
    const [activeTab, setActiveTab] = React.useState<HeaderTabId>('combat');

    const accessState: ModalAccessState = React.useMemo(() => ({
        bossLevel: Math.max(boss?.level ?? 0, recordBossLevel ?? 0),
        highestFloor: tower?.maxFloor ?? 1,
        voidAscensions: voidAscensions ?? 0,
        buildings: buildings || [],
        outerSpaceUnlocked: Boolean(outerSpaceUnlocked),
        riftsUnlocked: Boolean(riftsUnlocked),
        industryUnlocked: Boolean(industryUnlocked),
    }), [boss?.level, recordBossLevel, tower?.maxFloor, voidAscensions, buildings, outerSpaceUnlocked, riftsUnlocked, industryUnlocked]);

    const tabs: HeaderTabConfig[] = React.useMemo(() => {
        const combatItems: NavActionItem[] = [
            {
                id: 'tower',
                label: `Torre ${tower?.floor ?? tower?.maxFloor ?? 1}`,
                title: 'Torre da Eternidade',
                icon: Castle,
                onClick: () => setShowTower(true),
                destination: 'tower',
                badgeKeys: ['tower'],
            },
            {
                id: 'dungeon',
                label: 'Masmorra',
                title: 'Entrar na Masmorra (Cofre)',
                icon: Castle,
                onClick: () => actions?.enterDungeon?.(),
                destination: 'dungeon',
                badgeKeys: ['dungeon', 'catacombs'],
            },
        ];
        if (setShowArena) {
            combatItems.push({
                id: 'arena',
                label: 'Arena',
                title: 'Arena PvP',
                icon: Swords,
                onClick: () => setShowArena(true),
                destination: 'arena',
                badgeKeys: ['arena'],
            });
        }
        if (setShowBossRush) {
            combatItems.push({
                id: 'boss_rush',
                label: 'Coliseu',
                title: 'Coliseu das Lendas (Boss Rush)',
                icon: Swords,
                onClick: () => setShowBossRush(true),
                destination: 'boss_rush',
                badgeKeys: ['boss_rush'],
            });
        }
        if (setShowWorldBoss) {
            combatItems.push({
                id: 'world_boss',
                label: 'Reide',
                title: 'Reide de Chefe Mundial',
                icon: Skull,
                onClick: () => setShowWorldBoss(true),
                destination: 'world_boss',
                badgeKeys: ['world_boss', 'raid'],
            });
        }
        if (setShowGuildWar) {
            combatItems.push({
                id: 'guild_war',
                label: 'Guerra',
                title: 'Guerras de Guilda [W]',
                icon: Swords,
                onClick: () => setShowGuildWar(true),
                destination: 'guild_war',
                badgeKeys: ['guild_war', 'tributes'],
            });
        }

        const buildItems: NavActionItem[] = [
            {
                id: 'inventory',
                label: 'Mochila',
                title: 'Inventário [I]',
                icon: Briefcase,
                onClick: () => setShowInventory(true),
                destination: 'inventory',
                badgeKeys: ['inventory'],
            },
            {
                id: 'tavern',
                label: 'Taverna',
                title: 'Taverna & Cozinha [T]',
                icon: Utensils,
                onClick: () => setShowTavern(true),
                destination: 'tavern',
                badgeKeys: ['tavern', 'kitchen', 'cooking'],
            },
            {
                id: 'forge',
                label: 'Forja',
                title: 'Oficina de Forja',
                icon: Hammer,
                onClick: () => setShowForge(true),
                destination: 'forge',
                badgeKeys: ['forge'],
            },
            {
                id: 'runes',
                label: 'Runas',
                title: 'Forja de Runas [R]',
                icon: Gem,
                onClick: () => setShowRunes(true),
                destination: 'runes',
                badgeKeys: ['runes'],
            },
        ];
        if (setShowAlchemy) {
            buildItems.push({
                id: 'alchemy',
                label: 'Alquimia',
                title: 'Laboratório de Alquimia',
                icon: FlaskConical,
                onClick: () => setShowAlchemy(true),
                destination: 'alchemy',
                badgeKeys: ['alchemy'],
            });
        }
        if (setShowPetSpace) {
            buildItems.push({
                id: 'pet_space',
                label: 'Espaço Pet',
                title: 'Espaço Pet & Gene-Hacking',
                icon: PawPrint,
                onClick: () => setShowPetSpace(true),
                destination: 'pet_space',
                badgeKeys: ['pet_space', 'pets', 'genes'],
            });
        }
        if (setShowElementalResonance) {
            buildItems.push({
                id: 'elemental_resonance',
                label: 'Templo',
                title: 'Templo Elemental (Ressonância)',
                icon: Droplets,
                onClick: () => setShowElementalResonance(true),
                destination: 'elemental_resonance',
                badgeKeys: ['elemental_resonance'],
            });
        }
        if (setShowRelicChamber) {
            buildItems.push({
                id: 'relic_chamber',
                label: 'Câmara',
                title: 'Câmara de Relíquias',
                icon: BookOpen,
                onClick: () => setShowRelicChamber(true),
                destination: 'relic_chamber',
                badgeKeys: ['relic_chamber', 'relics'],
            });
        }
        if (setShowClassMastery) {
            buildItems.push({
                id: 'class_mastery',
                label: 'Maestria',
                title: 'Maestria de Classe',
                icon: GraduationCap,
                onClick: () => setShowClassMastery(true),
                destination: 'class_mastery',
                badgeKeys: ['class_mastery'],
            });
        }
        if (setShowCampfire) {
            buildItems.push({
                id: 'campfire',
                label: 'Descansar',
                title: 'Fogueira',
                icon: Flame,
                onClick: () => setShowCampfire(true),
                destination: 'campfire',
                badgeKeys: ['campfire'],
            });
        }

        const empireItems: NavActionItem[] = [
            {
                id: 'journey',
                label: 'Jornada',
                title: 'Jornada de Destino',
                icon: Map,
                onClick: () => setShowJourney(true),
                destination: 'journey',
                badgeKeys: ['journey', 'aria'],
            },
        ];
        if (setShowTown) {
            empireItems.push({
                id: 'town',
                label: 'Vila',
                title: 'Vila da Aliança',
                icon: Home,
                onClick: () => setShowTown(true),
                destination: 'town',
                badgeKeys: ['town'],
                showEventDot: Boolean(activeEvent),
            });
        }
        if (setShowOffices) {
            empireItems.push({
                id: 'offices',
                label: 'Ofícios',
                title: 'Ofícios da Vila',
                icon: Briefcase,
                onClick: () => setShowOffices(true),
                destination: 'town',
            });
        }
        empireItems.push({
            id: 'guild',
            label: 'Guilda',
            title: 'Guilda [G]',
            icon: BuildingIcon,
            onClick: () => setShowGuild(true),
            destination: 'guild',
            badgeKeys: ['guild'],
        });
        if (setShowMarket) {
            empireItems.push({
                id: 'market',
                label: 'Mercado',
                title: 'Mercado & Bolsa [M]',
                icon: TrendingUp,
                onClick: () => setShowMarket(true),
                destination: 'market',
                badgeKeys: ['market', 'stock'],
            });
        }
        if (setShowIndustry) {
            empireItems.push({
                id: 'industry',
                label: 'Fábrica',
                title: 'Complexo Industrial & Logística',
                icon: Cpu,
                onClick: () => setShowIndustry(true),
                destination: 'industry',
                badgeKeys: ['industry', 'logistics'],
            });
        }
        if (setShowFishing) {
            empireItems.push({
                id: 'fishing',
                label: 'Pesca',
                title: 'Doca de Pesca',
                icon: Anchor,
                onClick: () => setShowFishing(true),
                destination: 'fishing',
                badgeKeys: ['fishing'],
            });
        }
        if (setShowGarden) {
            empireItems.push({
                id: 'garden',
                label: 'Jardim',
                title: 'Jardim Místico',
                icon: Leaf,
                onClick: () => setShowGarden(true),
                destination: 'garden',
                badgeKeys: ['garden', 'harvest'],
            });
        }
        empireItems.push({
            id: 'quests',
            label: 'Missões',
            title: 'Missões',
            icon: Scroll,
            onClick: () => setShowQuests(true),
            destination: 'quests',
            badgeKeys: ['quests'],
        });
        if (setShowDailyRewards) {
            empireItems.push({
                id: 'daily_rewards',
                label: 'Diárias',
                title: 'Recompensas Diárias',
                icon: Calendar,
                onClick: () => setShowDailyRewards(true),
                destination: 'daily_rewards',
                badgeKeys: ['daily', 'daily_rewards'],
            });
        }
        empireItems.push({
            id: 'achievements',
            label: 'Títulos',
            title: 'Títulos & Poder [A]',
            icon: Crown,
            onClick: () => setShowAchievements(true),
            destination: 'achievements',
            badgeKeys: ['achievements'],
        });
        if (setShowLeaderboard) {
            empireItems.push({
                id: 'leaderboard',
                label: 'Rank',
                title: 'Rankings',
                icon: Crown,
                onClick: () => setShowLeaderboard(true),
                destination: 'leaderboard',
            });
        }
        if (setShowMuseum) {
            empireItems.push({
                id: 'museum',
                label: 'Museu',
                title: 'O Museu',
                icon: BookOpen,
                onClick: () => setShowMuseum(true),
                destination: 'museum',
            });
        }
        empireItems.push(
            {
                id: 'stats',
                label: 'Status',
                title: 'Status',
                icon: BarChart2,
                onClick: () => setShowStats(true),
                destination: 'stats',
            },
            {
                id: 'bestiary',
                label: 'Bestiário',
                title: 'Bestiário [C]',
                icon: BookOpen,
                onClick: () => setShowBestiary(true),
                destination: 'bestiary',
            }
        );

        const cosmicItems: NavActionItem[] = [];
        if (setShowBackrooms) {
            cosmicItems.push({
                id: 'backrooms',
                label: 'Backrooms',
                title: 'Backrooms M.E.G. [B]',
                icon: Compass,
                onClick: () => setShowBackrooms(true),
                destination: 'backrooms',
                badgeKeys: ['backrooms', 'contraband', 'liminal'],
            });
        }
        if (setShowRiftModal) {
            cosmicItems.push({
                id: 'rifts',
                label: 'Fendas',
                title: 'Fendas Temporais',
                icon: Clock,
                onClick: () => setShowRiftModal(true),
                destination: 'rifts',
                badgeKeys: ['rifts', 'abyss'],
            });
        }
        if (setShowGalaxy) {
            cosmicItems.push({
                id: 'galaxy',
                label: 'Galáxia',
                title: 'Conquista Galáctica & Frota',
                icon: Crown,
                onClick: () => setShowGalaxy(true),
                destination: 'galaxy',
                badgeKeys: ['galaxy', 'fleet'],
            });
        }
        if (setShowStarForge) {
            cosmicItems.push({
                id: 'star_forge',
                label: 'Forja Estelar',
                title: 'Forja Estelar',
                icon: Flame,
                onClick: () => setShowStarForge(true),
                destination: 'star_forge',
                badgeKeys: ['star_forge'],
            });
        }
        if (setShowStarlight) {
            cosmicItems.push({
                id: 'starlight',
                label: 'Auto',
                title: 'Constelações de Automação',
                icon: Settings,
                onClick: () => setShowStarlight(true),
                destination: 'starlight',
                badgeKeys: ['starlight', 'automation'],
            });
        }
        if (setShowVoidInfusion) {
            cosmicItems.push({
                id: 'void_infusion',
                label: 'Forja Vazio',
                title: 'Forja do Vazio (Infusão)',
                icon: Zap,
                onClick: () => setShowVoidInfusion(true),
                destination: 'void_infusion',
                badgeKeys: ['void_infusion'],
            });
        }
        if (setShowPrestigeTree) {
            cosmicItems.push({
                id: 'prestige',
                label: 'Árvore',
                title: 'Árvore de Almas (Prestígio)',
                icon: Zap,
                onClick: () => setShowPrestigeTree(true),
                destination: 'prestige',
                badgeKeys: ['prestige', 'void'],
            });
        }
        if (!outerSpaceUnlocked && canOpenGalaxy(accessState).unlocked) {
            cosmicItems.push({
                id: 'unlock_outer_space',
                label: 'Liberar Espaço',
                title: 'Desbloquear Galáxia e Forja Estelar',
                icon: Zap,
                onClick: () => actions?.unlockOuterSpace?.(),
                primary: true,
            });
        }
        cosmicItems.push({
            id: 'rebirth',
            label: 'Ascender',
            title: 'Ascender (Reinicia ganhando Almas Celestiais)',
            icon: Ghost,
            onClick: () => actions?.triggerRebirth?.(),
        });

        return [
            {
                id: 'combat',
                label: 'Combate',
                icon: Swords,
                badgeKeys: ['combat', 'tower', 'dungeon', 'catacombs', 'arena', 'boss_rush', 'world_boss', 'raid', 'guild_war', 'tributes'],
                items: combatItems,
            },
            {
                id: 'build',
                label: 'Build & Equipe',
                icon: Hammer,
                badgeKeys: ['build', 'inventory', 'tavern', 'kitchen', 'cooking', 'forge', 'runes', 'alchemy', 'pet_space', 'pets', 'genes', 'elemental_resonance', 'relic_chamber', 'relics', 'class_mastery', 'campfire'],
                items: buildItems,
            },
            {
                id: 'empire',
                label: 'Império & Economia',
                icon: Home,
                badgeKeys: ['empire', 'journey', 'aria', 'town', 'guild', 'market', 'stock', 'industry', 'logistics', 'fishing', 'garden', 'harvest', 'quests', 'daily', 'daily_rewards', 'achievements'],
                items: empireItems,
            },
            {
                id: 'cosmic',
                label: 'Anômalo & Cósmico',
                icon: Orbit,
                badgeKeys: ['cosmic', 'backrooms', 'contraband', 'liminal', 'scp', 'breach', 'industry_scp', 'rifts', 'abyss', 'galaxy', 'fleet', 'star_forge', 'starlight', 'automation', 'void_infusion', 'prestige', 'void'],
                items: cosmicItems,
            },
        ];
    }, [
        tower?.floor, tower?.maxFloor, accessState, outerSpaceUnlocked, activeEvent, actions,
        setShowTower, setShowArena, setShowBossRush, setShowWorldBoss, setShowGuildWar,
        setShowInventory, setShowTavern, setShowForge, setShowRunes, setShowAlchemy,
        setShowPetSpace, setShowElementalResonance, setShowRelicChamber, setShowClassMastery, setShowCampfire,
        setShowJourney, setShowTown, setShowGuild, setShowMarket, setShowIndustry,
        setShowFishing, setShowGarden, setShowOffices, setShowQuests, setShowDailyRewards, setShowAchievements,
        setShowLeaderboard, setShowMuseum, setShowStats, setShowBestiary,
        setShowBackrooms, setShowRiftModal, setShowGalaxy, setShowStarForge,
        setShowStarlight, setShowVoidInfusion, setShowPrestigeTree,
    ]);

    const currentTab = tabs.find(t => t.id === activeTab) ?? tabs[0];

    const tabClass = (tabId: HeaderTabId) =>
        `relative px-3 py-1.5 -mb-px text-xs font-semibold border-b-2 transition-colors flex items-center gap-1 ${
            activeTab === tabId
                ? 'border-amber-600 text-stone-100'
                : 'border-transparent text-stone-400 hover:text-stone-100'
        }`;

    const renderNavButton = (item: NavActionItem) => {
        const Icon = item.icon;
        const access = item.destination
            ? isDestinationUnlocked(item.destination, accessState)
            : { unlocked: true };
        const isLocked = !access.unlocked;
        const tooltip = isLocked
            ? `Bloqueado: ${access.reason || 'Requisitos não atingidos.'}`
            : item.title;
        const badge = !isLocked && item.badgeKeys
            ? getHeaderKeysBadge(item.badgeKeys, pendingBadges)
            : { active: false, count: null };

        return (
            <button
                key={item.id}
                type="button"
                data-testid={`header-btn-${item.id}`}
                data-locked={isLocked ? 'true' : 'false'}
                disabled={isLocked}
                aria-disabled={isLocked}
                onClick={() => { if (!isLocked) item.onClick(); }}
                className={isLocked ? LOCKED : item.primary ? PRIMARY : ACTION}
                title={tooltip}
            >
                <Icon size={12} aria-hidden />
                <span>{isLocked ? (item.lockedLabel ?? '???') : item.label}</span>
                {isLocked && <Lock size={12} aria-hidden />}
                {badge.active ? (
                    <BadgeIndicator badge={badge} testId={`header-badge-${item.id}`} />
                ) : (
                    !isLocked && item.showEventDot && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" title="Evento ativo na Vila" />
                    )
                )}
            </button>
        );
    };

    return (
        <div className="bg-stone-900 p-2 border-b border-stone-700 flex flex-col gap-2 rounded-t relative z-20 flex-shrink-0">
            {/* Row 1: Stats & Resources */}
            <div className="flex flex-wrap justify-between items-center text-xs text-stone-100 gap-2">
                <div className="flex items-center gap-2">
                    <div className="px-1 text-sm font-bold tabular-nums">{tower.active ? `ANDAR ${tower.floor}` : `NVL ${boss.level}`}</div>
                    <button onClick={() => setShowShop(true)} className={`${ACTION} min-w-[60px] justify-center tabular-nums`} title="Loja de Almas [S]"> <Ghost size={12} /> {formatNumber(souls)} </button>
                    <button onClick={() => setShowTavern(true)} className={`${ACTION} min-w-[60px] justify-center tabular-nums`} title="Ouro / Taverna [T]"> <Coins size={12} className="text-yellow-400" /> {formatNumber(gold)} </button>
                    {divinity > 0 && <button onClick={() => setShowStars(true)} className={ACTION} title="Divindade / Estrelas"><Crown size={12} className="text-sky-400" /> <span className="tabular-nums">{formatNumber(divinity)}</span></button>}

                    {/* Morale Badge */}
                    <div className={`${CHIP} group relative cursor-help`} tabIndex={0}>
                        <Flame size={12} className="text-stone-400" aria-hidden />
                        <span>Moral: {Math.round(teamMorale)}%</span>
                        <div className={`${TOOLTIP} left-0 w-56`}>
                            <div className="font-semibold text-stone-100">Moral do time</div>
                            <div className="text-stone-400 mb-2">Reflete o desempenho e a sinergia recente da equipe.</div>
                            <dl className="divide-y divide-stone-800 [&>div]:flex [&>div]:justify-between [&>div]:py-1">
                                <div><dt>Vitória</dt><dd className="text-emerald-400">+5%</dd></div>
                                <div><dt>Queda de herói</dt><dd className="text-red-400">-10%</dd></div>
                                <div><dt>Fogueira, por herói</dt><dd className="text-emerald-400">+0.5%/s</dd></div>
                                <div><dt>Dano coletivo</dt><dd className="text-stone-100">{Math.round((0.5 + (teamMorale / 100) * 0.6) * 100)}%</dd></div>
                                <div><dt>Ganho de XP</dt><dd className="text-stone-100">{Math.round((0.5 + (teamMorale / 100) * 0.7) * 100)}%</dd></div>
                            </dl>
                        </div>
                    </div>

                    {/* Keys, Void & Raid Status (Indicadores Contínuos) */}
                    {keys > 0 && <span className={CHIP} title="Chaves de Masmorra"><Key size={12} /> {keys}</span>}
                    {keys > 0 && !dungeonActive && (
                        <button onClick={actions.enterDungeon} className={PRIMARY}>Cofre</button>
                    )}
                    {voidMatter > 0 && (
                        <span className={CHIP} title="Matéria do Vazio">
                            <Orbit size={12} aria-hidden /> {formatNumber(voidMatter)}
                        </span>
                    )}
                    {voidActive && <div className="text-yellow-400 font-semibold tabular-nums text-xs">Vazio: {Math.floor(voidTimer)}s</div>}
                </div>

                <div className="flex gap-1 items-center">
                    {/* Weather Check */}
                    {weather && weatherTimer && (
                        <div className={`${CHIP} group relative cursor-help`} tabIndex={0}>
                            {React.createElement(WEATHER_ICONS[weather], { size: 12, className: 'text-stone-400', 'aria-label': WEATHER_DATA[weather].name })}
                            <span>{Math.floor((weatherTimer || 0) / 60)}:{((weatherTimer || 0) % 60).toString().padStart(2, '0')}</span>

                            <div className={`${TOOLTIP} right-0 w-64`}>
                                <div className="font-semibold text-stone-100">
                                    {WEATHER_DATA[weather].name}
                                </div>
                                <div className="text-stone-400 mb-2">{WEATHER_DATA[weather].description}</div>

                                <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                                    {WEATHER_DATA[weather].bonus.value > 0 && (
                                        <div className="text-emerald-400 col-span-2">+{Math.round(WEATHER_DATA[weather].bonus.value * 100)}% {WEATHER_DATA[weather].bonus.stat.toUpperCase()}</div>
                                    )}
                                    {WEATHER_DATA[weather].bonus.value < 0 && (
                                        <div className="text-red-400 col-span-2">{Math.round(WEATHER_DATA[weather].bonus.value * 100)}% {WEATHER_DATA[weather].bonus.stat.toUpperCase()}</div>
                                    )}

                                    {Object.entries(WEATHER_DATA[weather].elementModifiers).map(([el, mult]) => (
                                        <div key={el} className={mult > 1 ? 'text-emerald-400' : 'text-red-400'}>
                                            {el}: {mult > 1 ? '+' : ''}{Math.round((mult - 1) * 100)}% Dano
                                        </div>
                                    ))}

                                    {WEATHER_DATA[weather].guildWarBonus.value !== 0 && (
                                        <div className={`col-span-2 mt-1 ${WEATHER_DATA[weather].guildWarBonus.value > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                            Guerra: {WEATHER_DATA[weather].guildWarBonus.value > 0 ? '+' : ''}{Math.round(WEATHER_DATA[weather].guildWarBonus.value * 100)}% {WEATHER_DATA[weather].guildWarBonus.stat.toUpperCase()}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Indicador Dia/Noite */}
                    {(() => {
                        const nowSec = Math.floor(Date.now() / 1000);
                        const phase = getDayNightPhase(nowSec);
                        const secsLeft = getDayNightSecondsLeft(nowSec);
                        const dn = DAY_NIGHT_DATA[phase];
                        const PhaseIcon = DAY_NIGHT_ICONS[phase];
                        const minsLeft = Math.floor(secsLeft / 60);
                        const secsPart = secsLeft % 60;
                        return (
                            <div className={`${CHIP} group relative cursor-help`} tabIndex={0}>
                                <PhaseIcon size={12} className="text-stone-400" aria-label={dn.name} />
                                <span>{minsLeft}:{String(secsPart).padStart(2, '0')}</span>
                                <div className={`${TOOLTIP} right-0 w-56`}>
                                    <div className="font-semibold text-stone-100">{dn.name}</div>
                                    <div className="text-stone-400 mb-2">{dn.description}</div>
                                    <div className="grid grid-cols-2 gap-1">
                                        {dn.goldMultiplier !== 1 && <div className="text-stone-100">Ouro: ×{dn.goldMultiplier}</div>}
                                        {dn.xpMultiplier !== 1 && <div className="text-stone-100">XP: ×{dn.xpMultiplier}</div>}
                                        {dn.damageMultiplier !== 1 && <div className="text-red-400">Dano: ×{dn.damageMultiplier}</div>}
                                        {Object.entries(dn.elementBonus).map(([el, v]) => (
                                            <div key={el} className={v > 1 ? 'text-emerald-400' : 'text-red-400'}>{el}: {v > 1 ? '+' : ''}{Math.round((v - 1) * 100)}%</div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        );
                    })()}

                    <button onClick={actions.toggleSound} className={ACTION} aria-label={isSoundOn ? 'Desligar som' : 'Ligar som'}>{isSoundOn ? <Volume2 size={12} /> : <VolumeX size={12} />}</button>
                    <button onClick={() => actions.setGameSpeed(gameSpeed === 1 ? 2 : gameSpeed === 2 ? 5 : gameSpeed === 5 ? 10 : gameSpeed === 10 ? 25 : 1)} className={`${ACTION} min-w-[40px] justify-center tabular-nums`} aria-label={`Velocidade do jogo: ${gameSpeed}x`}><Zap size={12} />{gameSpeed}x</button>
                </div>
            </div>

            {/* Row 2: 4 Continuous Hub Tabs + Compact System Utilities */}
            <div className="flex items-center justify-between gap-2 border-b border-stone-700">
                <div className="flex gap-1" role="tablist" aria-label="Navegação principal">
                    {tabs.map((tab) => {
                        const TabIcon = tab.icon;
                        const badge = getHeaderKeysBadge(tab.badgeKeys, pendingBadges);
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={activeTab === tab.id}
                                data-testid={`header-tab-${tab.id}`}
                                onClick={() => setActiveTab(tab.id)}
                                className={tabClass(tab.id)}
                            >
                                <TabIcon size={12} aria-hidden />
                                <span>{tab.label}</span>
                                <BadgeIndicator badge={badge} testId={`header-tab-badge-${tab.id}`} inline />
                            </button>
                        );
                    })}
                </div>
                <div className="flex items-center gap-1 pb-1">
                    <button type="button" onClick={() => setShowSettings(true)} className={ACTION} title="Configurações" aria-label="Configurações"><Settings size={12} /></button>
                    <button type="button" onClick={() => setShowHelp(true)} className={ACTION} title="Ajuda [H]" aria-label="Ajuda"><HelpCircle size={12} /></button>
                    {setShowDevTools && (
                        <button type="button" onClick={() => setShowDevTools(true)} className={ACTION} title="Ferramentas de Desenvolvedor" aria-label="Ferramentas de Desenvolvedor"><ShieldAlert size={12} /></button>
                    )}
                </div>
            </div>

            {/* Row 3: Action Buttons (Dynamic by Active Tab) */}
            <div className="flex flex-wrap items-center text-xs gap-2 min-h-[32px]" role="tabpanel" aria-label={currentTab.label}>
                {currentTab.items.map(renderNavButton)}
            </div>
        </div>
    );
};
