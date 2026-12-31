import React, { useMemo, useState } from 'react';
import {
    Castle,
    Compass,
    Swords,
    Cpu,
    ShieldAlert,
    Rocket,
    ChevronUp,
    ChevronDown,
    Skull,
    Clock,
    Shield,
    Utensils,
    Hammer,
    BookOpen,
    PawPrint,
    FlaskConical,
    TrendingUp,
    Anchor,
    Sprout,
    Star,
    Orbit,
    DoorOpen,
    Crosshair,
    Flag,
    Shirt,
    Milk,
    MessageCircle,
    Lock,
} from 'lucide-react';

const ACTIVE = 'bg-amber-600 border-amber-500 text-stone-950';
const IDLE = 'bg-stone-900 border-stone-700 text-stone-100 hover:bg-stone-800';
const CRITICAL = 'bg-red-950 border-red-500 text-red-200';
const QUICK_ACTION = 'p-1.5 rounded bg-stone-900 hover:bg-stone-800 border border-stone-700 text-[11px] text-stone-300 hover:text-stone-100 transition-colors flex items-center gap-1';

export type DockAxisId = 'combat' | 'build' | 'empire' | 'cosmic';

export type PendingBadgesMap = Record<string, number | boolean>;

export interface DockNavItem {
    id: string;
    modalKey: string;
    label: string;
    subtitle?: string;
    subtitleClassName?: string;
    testId: string;
    title: string;
    icon: React.ReactNode;
    badgeKeys: string[];
    activeClassName: string;
    alertActive?: boolean;
}

export interface DockAxisConfig {
    id: DockAxisId;
    label: string;
    testId: string;
    items: DockNavItem[];
}

export interface GlobalDockProps {
    onOpenModal: (modal: string) => void;
    activeModal?: string | null;
    towerFloor?: number;
    backroomsFloor?: number;
    backroomsScrap?: number;
    industryMetrics?: { powerGenerated?: number; powerConsumed?: number };
    isScpUnlocked?: boolean;
    scpActiveBreach?: boolean;
    playerTerritoriesCount?: number;
    hasTributesReady?: boolean;
    outerSpaceUnlocked?: boolean;
    currentJourneyStep?: { title: string; stepNumber: number };
    bottlenecksCount?: number;
    onQuickAction?: (action: 'claim_tributes' | 'auto_equip' | 'feed_pets' | 'quick_sanity') => void;
    isAriaOpen?: boolean;
    onToggleAria?: (open: boolean) => void;
    /** Mapa opcional de ações pendentes por chave (ex: { galaxy: 2, garden: true, aria: 1 }). */
    pendingBadges?: PendingBadgesMap;
    /** Mapa opcional de destinos bloqueados: modalKey -> motivo do bloqueio. */
    lockedDestinations?: Record<string, string>;
}

export interface BadgeSummary {
    active: boolean;
    count: number | null;
}

export function resolveBadgeValue(value: number | boolean | undefined): BadgeSummary {
    if (typeof value === 'boolean') {
        return { active: value, count: null };
    }
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        return { active: true, count: Math.floor(value) };
    }
    return { active: false, count: null };
}

export function getItemBadge(
    item: Pick<DockNavItem, 'badgeKeys' | 'alertActive'>,
    pendingBadges?: PendingBadgesMap
): BadgeSummary {
    if (item.alertActive) {
        const numericFromMap = findFirstPositiveNumber(item.badgeKeys, pendingBadges);
        return { active: true, count: numericFromMap };
    }

    if (!pendingBadges) {
        return { active: false, count: null };
    }

    let maxNumeric: number | null = null;
    let hasBoolean = false;

    for (const key of item.badgeKeys) {
        const resolved = resolveBadgeValue(pendingBadges[key]);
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

function findFirstPositiveNumber(keys: string[], pendingBadges?: PendingBadgesMap): number | null {
    if (!pendingBadges) return null;
    for (const key of keys) {
        const resolved = resolveBadgeValue(pendingBadges[key]);
        if (resolved.count !== null) return resolved.count;
    }
    return null;
}

export function getAxisBadgeSummary(
    axis: Pick<DockAxisConfig, 'id' | 'items'>,
    pendingBadges?: PendingBadgesMap
): BadgeSummary {
    let totalCount = 0;
    let hasAnyNumeric = false;
    let hasAnyBoolean = false;

    const directAxisBadge = resolveBadgeValue(pendingBadges?.[axis.id]);
    if (directAxisBadge.active) {
        if (directAxisBadge.count !== null) {
            totalCount += directAxisBadge.count;
            hasAnyNumeric = true;
        } else {
            hasAnyBoolean = true;
        }
    }

    for (const item of axis.items) {
        const badge = getItemBadge(item, pendingBadges);
        if (!badge.active) continue;
        if (badge.count !== null) {
            totalCount += badge.count;
            hasAnyNumeric = true;
        } else {
            hasAnyBoolean = true;
        }
    }

    if (hasAnyNumeric) {
        return { active: true, count: totalCount };
    }
    return { active: hasAnyBoolean, count: null };
}

interface BuildAxesParams {
    towerFloor: number;
    backroomsFloor: number;
    netPower: number;
    isScpUnlocked: boolean;
    scpActiveBreach: boolean;
    playerTerritoriesCount: number;
    hasTributesReady: boolean;
    outerSpaceUnlocked: boolean;
}

function buildDockAxes({
    towerFloor,
    backroomsFloor,
    netPower,
    isScpUnlocked,
    scpActiveBreach,
    playerTerritoriesCount,
    hasTributesReady,
    outerSpaceUnlocked,
}: BuildAxesParams): DockAxisConfig[] {
    const cosmicItems: DockNavItem[] = [
        {
            id: 'backrooms',
            modalKey: 'backrooms',
            label: 'M.E.G.',
            subtitle: `Nv.${backroomsFloor}`,
            testId: 'dock-btn-backrooms',
            title: 'Limiar & Contrabando (M.E.G.) [B]',
            icon: <Compass size={16} aria-hidden />,
            badgeKeys: ['backrooms', 'contraband', 'liminal'],
            activeClassName: ACTIVE,
        },
    ];

    if (isScpUnlocked) {
        cosmicItems.push({
            id: 'scp',
            modalKey: 'industry_scp',
            label: 'SCP-19',
            subtitle: scpActiveBreach ? 'BRECHA' : 'SEGURO',
            subtitleClassName: scpActiveBreach ? 'text-red-200 font-bold' : 'text-emerald-400',
            testId: 'dock-btn-scp',
            title: 'Sítio-19 (Contenção SCP)',
            icon: <ShieldAlert size={16} aria-hidden />,
            badgeKeys: ['industry_scp', 'scp', 'breach'],
            activeClassName: CRITICAL,
            alertActive: scpActiveBreach,
        });
    }

    if (outerSpaceUnlocked) {
        cosmicItems.push({
            id: 'galaxy',
            modalKey: 'galaxy',
            label: 'Galáxia',
            subtitle: 'Espaço',
            testId: 'dock-btn-galaxy',
            title: 'Conquista Galáctica & Frota [G]',
            icon: <Rocket size={16} aria-hidden />,
            badgeKeys: ['galaxy', 'fleet'],
            activeClassName: ACTIVE,
        });
    }

    cosmicItems.push(
        {
            id: 'starlight',
            modalKey: 'starlight',
            label: 'Starlight',
            testId: 'dock-btn-starlight',
            title: 'Constelações Starlight & Automação',
            icon: <Star size={16} aria-hidden />,
            badgeKeys: ['starlight', 'automation'],
            activeClassName: ACTIVE,
        },
        {
            id: 'prestige',
            modalKey: 'prestige',
            label: 'Vazio',
            testId: 'dock-btn-prestige',
            title: 'Prestígio & Vazio',
            icon: <Orbit size={16} aria-hidden />,
            badgeKeys: ['prestige', 'void'],
            activeClassName: ACTIVE,
        }
    );

    return [
        {
            id: 'combat',
            label: 'Combate',
            testId: 'dock-axis-combat',
            items: [
                {
                    id: 'tower',
                    modalKey: 'tower',
                    label: 'Torre',
                    subtitle: `F.${towerFloor}`,
                    testId: 'dock-btn-tower',
                    title: 'Torre Infinita',
                    icon: <Castle size={16} aria-hidden />,
                    badgeKeys: ['tower'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'dungeon',
                    modalKey: 'dungeon',
                    label: 'Masmorra',
                    testId: 'dock-btn-dungeon',
                    title: 'Masmorra & Catacumbas',
                    icon: <DoorOpen size={16} aria-hidden />,
                    badgeKeys: ['dungeon', 'catacombs'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'rifts',
                    modalKey: 'rifts',
                    label: 'Fendas',
                    testId: 'dock-btn-rifts',
                    title: 'Fendas & Abismo',
                    icon: <Clock size={16} aria-hidden />,
                    badgeKeys: ['rifts', 'abyss'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'world_boss',
                    modalKey: 'world_boss',
                    label: 'Boss',
                    testId: 'dock-btn-world-boss',
                    title: 'Boss Mundial (Reide)',
                    icon: <Skull size={16} aria-hidden />,
                    badgeKeys: ['world_boss', 'raid'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'arena',
                    modalKey: 'arena',
                    label: 'Arena',
                    testId: 'dock-btn-arena',
                    title: 'Arena PvP',
                    icon: <Crosshair size={16} aria-hidden />,
                    badgeKeys: ['arena'],
                    activeClassName: ACTIVE,
                },
            ],
        },
        {
            id: 'build',
            label: 'Build & Equipe',
            testId: 'dock-axis-build',
            items: [
                {
                    id: 'tavern',
                    modalKey: 'tavern',
                    label: 'Taverna',
                    testId: 'dock-btn-tavern',
                    title: 'Taverna & Cozinha',
                    icon: <Utensils size={16} aria-hidden />,
                    badgeKeys: ['tavern', 'kitchen', 'cooking'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'forge',
                    modalKey: 'forge',
                    label: 'Forja',
                    testId: 'dock-btn-forge',
                    title: 'Forja & Runas',
                    icon: <Hammer size={16} aria-hidden />,
                    badgeKeys: ['forge', 'runes'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'relic_chamber',
                    modalKey: 'relic_chamber',
                    label: 'Relíquias',
                    testId: 'dock-btn-relic-chamber',
                    title: 'Câmara de Relíquias',
                    icon: <BookOpen size={16} aria-hidden />,
                    badgeKeys: ['relic_chamber', 'relics'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'pet_space',
                    modalKey: 'pet_space',
                    label: 'Pets',
                    testId: 'dock-btn-pet-space',
                    title: 'Espaço Pet & Genes',
                    icon: <PawPrint size={16} aria-hidden />,
                    badgeKeys: ['pet_space', 'pets', 'genes'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'alchemy',
                    modalKey: 'alchemy',
                    label: 'Alquimia',
                    testId: 'dock-btn-alchemy',
                    title: 'Alquimia & Poções',
                    icon: <FlaskConical size={16} aria-hidden />,
                    badgeKeys: ['alchemy'],
                    activeClassName: ACTIVE,
                },
            ],
        },
        {
            id: 'empire',
            label: 'Império & Economia',
            testId: 'dock-axis-empire',
            items: [
                {
                    id: 'town',
                    modalKey: 'town',
                    label: 'Vila',
                    testId: 'dock-btn-town',
                    title: 'Vila e Torre Infinita [V]',
                    icon: <Shield size={16} aria-hidden />,
                    badgeKeys: ['town'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'market',
                    modalKey: 'market',
                    label: 'Mercado',
                    testId: 'dock-btn-market',
                    title: 'Mercado & Bolsa',
                    icon: <TrendingUp size={16} aria-hidden />,
                    badgeKeys: ['market', 'stock'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'industry',
                    modalKey: 'industry',
                    label: 'Fábrica',
                    subtitle: `${netPower >= 0 ? `+${netPower}` : netPower} MW`,
                    subtitleClassName: netPower < 0 ? 'text-red-400' : undefined,
                    testId: 'dock-btn-industry',
                    title: 'Complexo Industrial & Logística [I]',
                    icon: <Cpu size={16} aria-hidden />,
                    badgeKeys: ['industry', 'logistics'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'fishing',
                    modalKey: 'fishing',
                    label: 'Pesca',
                    testId: 'dock-btn-fishing',
                    title: 'Pesca',
                    icon: <Anchor size={16} aria-hidden />,
                    badgeKeys: ['fishing'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'garden',
                    modalKey: 'garden',
                    label: 'Jardim',
                    testId: 'dock-btn-garden',
                    title: 'Jardim & Colheita',
                    icon: <Sprout size={16} aria-hidden />,
                    badgeKeys: ['garden', 'harvest'],
                    activeClassName: ACTIVE,
                },
                {
                    id: 'guild_war',
                    modalKey: 'guild_war',
                    label: 'Guerra',
                    subtitle: `${playerTerritoriesCount} Terr.`,
                    testId: 'dock-btn-guild-war',
                    title: 'Guilda & Guerra de Territórios [T]',
                    icon: <Swords size={16} aria-hidden />,
                    badgeKeys: ['guild_war', 'guild', 'tributes'],
                    activeClassName: ACTIVE,
                    alertActive: hasTributesReady,
                },
            ],
        },
        {
            id: 'cosmic',
            label: 'Anômalo & Cósmico',
            testId: 'dock-axis-cosmic',
            items: cosmicItems,
        },
    ];
}

interface BadgeDotProps {
    badge: BadgeSummary;
    testId: string;
}

const BadgeIndicator: React.FC<BadgeDotProps> = ({ badge, testId }) => {
    if (!badge.active) return null;
    if (badge.count !== null) {
        return (
            <span
                data-testid={testId}
                className="absolute -top-1.5 -right-1.5 z-10 min-w-4 h-4 px-1 rounded-full bg-red-600 text-stone-100 text-[10px] font-bold tabular-nums flex items-center justify-center"
            >
                {badge.count > 99 ? '99+' : badge.count}
            </span>
        );
    }
    return (
        <span
            data-testid={testId}
            className="absolute -top-1 -right-1 z-10 w-2 h-2 rounded-full bg-emerald-500"
        />
    );
};

export const GlobalDock: React.FC<GlobalDockProps> = ({
    onOpenModal,
    activeModal,
    towerFloor = 1,
    backroomsFloor = 1,
    industryMetrics = { powerGenerated: 0, powerConsumed: 0 },
    isScpUnlocked = false,
    scpActiveBreach = false,
    playerTerritoriesCount = 0,
    hasTributesReady = false,
    outerSpaceUnlocked = false,
    bottlenecksCount = 0,
    onQuickAction,
    isAriaOpen = false,
    onToggleAria,
    pendingBadges,
    lockedDestinations = {},
}) => {
    const [collapsed, setCollapsed] = useState(false);
    const [focusedAxis, setFocusedAxis] = useState<DockAxisId | 'all'>('all');

    const netPower = Math.round((industryMetrics.powerGenerated || 0) - (industryMetrics.powerConsumed || 0));

    const axes = useMemo(
        () =>
            buildDockAxes({
                towerFloor,
                backroomsFloor,
                netPower,
                isScpUnlocked,
                scpActiveBreach,
                playerTerritoriesCount,
                hasTributesReady,
                outerSpaceUnlocked,
            }),
        [
            towerFloor,
            backroomsFloor,
            netPower,
            isScpUnlocked,
            scpActiveBreach,
            playerTerritoriesCount,
            hasTributesReady,
            outerSpaceUnlocked,
        ]
    );

    const ariaBadge = useMemo(
        () =>
            getItemBadge(
                { badgeKeys: ['aria', 'contract'], alertActive: bottlenecksCount > 0 },
                pendingBadges
            ),
        [bottlenecksCount, pendingBadges]
    );

    const totalPendingAria = ariaBadge.count ?? (bottlenecksCount > 0 ? bottlenecksCount : null);
    const visibleAxes = focusedAxis === 'all' ? axes : axes.filter((axis) => axis.id === focusedAxis);

    const handleToggleAxisFocus = (axisId: DockAxisId) => {
        setFocusedAxis((prev) => (prev === axisId ? 'all' : axisId));
    };

    return (
        <div
            data-testid="global-dock-container"
            className="fixed bottom-2 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center select-none max-w-[98vw]"
        >
            {/* Botão de Recolher / Expandir Dock */}
            <button
                data-testid="global-dock-toggle-btn"
                onClick={() => setCollapsed(!collapsed)}
                className="bg-stone-950 hover:bg-stone-900 border border-stone-700 text-stone-400 hover:text-stone-100 text-[10px] px-3 py-0.5 rounded-t flex items-center gap-1 transition-colors -mb-px"
                title={collapsed ? 'Expandir Barra de Navegação' : 'Recolher Barra de Navegação'}
            >
                {collapsed ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                <span>Atalhos</span>
                {(bottlenecksCount > 0 || ariaBadge.active) && (
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                )}
            </button>

            {/* Barra Principal organizada nos 4 Eixos Contínuos */}
            {!collapsed && (
                <div className="bg-stone-950 border border-stone-700 rounded p-1.5 flex flex-col gap-1.5 max-w-[98vw] overflow-x-auto">
                    {/* Seletor rápido dos 4 eixos com badges agregados */}
                    <div className="flex items-center justify-center gap-4 flex-wrap">
                        {axes.map((axis) => {
                            const axisBadge = getAxisBadgeSummary(axis, pendingBadges);
                            const isFocused = focusedAxis === axis.id;
                            return (
                                <button
                                    key={axis.id}
                                    data-testid={`dock-axis-tab-${axis.id}`}
                                    onClick={() => handleToggleAxisFocus(axis.id)}
                                    className={`relative px-1 py-0.5 border-b-2 text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                                        isFocused ? 'border-amber-600 text-stone-100' : 'border-transparent text-stone-400 hover:text-stone-100'
                                    }`}
                                    title={isFocused ? `Mostrar todos os eixos` : `Focar em ${axis.label}`}
                                >
                                    <span>{axis.label}</span>
                                    <BadgeIndicator badge={axisBadge} testId={`dock-axis-badge-${axis.id}`} />
                                </button>
                            );
                        })}
                    </div>

                    {/* Grupos dos 4 Eixos + Ella + Ações Rápidas */}
                    <div className="flex items-stretch divide-x divide-stone-700 overflow-x-auto pt-1.5">
                        {visibleAxes.map((axis) => (
                            <section
                                key={axis.id}
                                data-testid={axis.testId}
                                aria-label={axis.label}
                                className="flex items-center gap-1 px-2 first:pl-0"
                            >
                                {axis.items.map((item) => {
                                    const itemBadge = getItemBadge(item, pendingBadges);
                                    const isActive = activeModal === item.modalKey;
                                    const isScpBreach = item.id === 'scp' && scpActiveBreach;
                                    const lockReason = lockedDestinations[item.modalKey];
                                    const isLocked = Boolean(lockReason);

                                    return (
                                        <button
                                            key={item.id}
                                            data-testid={item.testId}
                                            disabled={isLocked}
                                            aria-disabled={isLocked || undefined}
                                            onClick={() => {
                                                if (!isLocked) onOpenModal(item.modalKey);
                                            }}
                                            className={`relative self-stretch px-1.5 py-1 rounded border flex flex-col items-center gap-0.5 transition-colors min-w-[48px] ${
                                                isLocked
                                                    ? 'bg-stone-950 border-stone-800 text-stone-500 opacity-55 cursor-not-allowed'
                                                    : isScpBreach
                                                    ? `${CRITICAL} animate-pulse`
                                                    : isActive
                                                    ? item.activeClassName
                                                    : IDLE
                                            }`}
                                            title={isLocked ? `Bloqueado: ${lockReason}` : item.title}
                                        >
                                            {isLocked ? <Lock size={14} aria-hidden /> : item.icon}
                                            <span className="text-[10px] font-semibold leading-tight whitespace-nowrap">{item.label}</span>
                                            {!isLocked && item.subtitle && (
                                                <span className={`text-[10px] leading-tight tabular-nums whitespace-nowrap ${isActive ? 'text-stone-950' : item.subtitleClassName ?? 'text-stone-400'}`}>
                                                    {item.subtitle}
                                                </span>
                                            )}
                                            {!isLocked && <BadgeIndicator badge={itemBadge} testId={`dock-badge-${item.id}`} />}
                                        </button>
                                    );
                                })}
                            </section>
                        ))}

                        {/* Guia Ella & Alertas */}
                        <div className="flex items-center gap-1 pl-2">
                            <button
                                data-testid="dock-btn-aria"
                                onClick={() => onToggleAria?.(!isAriaOpen)}
                                className={`relative self-stretch px-1.5 py-1 rounded border flex flex-col items-center gap-0.5 transition-colors min-w-[54px] ${isAriaOpen ? ACTIVE : IDLE}`}
                                title="Conselheira Tática Ella [J]"
                            >
                                <MessageCircle size={16} aria-hidden />
                                <span className="text-[10px] font-semibold leading-tight">Ella</span>
                                <span className={`text-[10px] leading-tight ${isAriaOpen ? 'text-stone-950' : 'text-stone-400'}`}>Guia [J]</span>
                                {ariaBadge.active && (
                                    <BadgeIndicator
                                        badge={{ active: true, count: totalPendingAria }}
                                        testId="dock-badge-aria"
                                    />
                                )}
                            </button>

                            {/* Ações Rápidas de Qualidade de Vida (Se fornecidas) */}
                            {onQuickAction && (
                                <div className="hidden sm:flex items-center gap-1 pl-2 border-l border-stone-700">
                                    <button
                                        data-testid="dock-quick-claim-btn"
                                        aria-label="Coletar tributos"
                                        onClick={() => onQuickAction('claim_tributes')}
                                        className={QUICK_ACTION}
                                        title="Coleta Rápida de Todos os Tributos Territoriais"
                                    >
                                        <Flag size={14} aria-hidden /> <span className="hidden md:inline">Coletar</span>
                                    </button>
                                    <button
                                        data-testid="dock-quick-autoequip-btn"
                                        aria-label="Equipar melhores itens"
                                        onClick={() => onQuickAction('auto_equip')}
                                        className={QUICK_ACTION}
                                        title="Auto-Equipar Melhores Itens nos Heróis"
                                    >
                                        <Shirt size={14} aria-hidden /> <span className="hidden md:inline">Equipar</span>
                                    </button>
                                    <button
                                        data-testid="dock-quick-sanity-btn"
                                        aria-label="Repor sanidade"
                                        onClick={() => onQuickAction('quick_sanity')}
                                        className={QUICK_ACTION}
                                        title="Repor Sanidade com Almond Water"
                                    >
                                        <Milk size={14} aria-hidden /> <span className="hidden md:inline">Sanidade</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
