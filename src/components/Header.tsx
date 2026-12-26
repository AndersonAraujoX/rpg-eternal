import React from 'react';
import { Ghost, Coins, Crown, Hammer, Briefcase, Castle, Building as BuildingIcon, Key, Skull, Volume2, VolumeX, Zap, Settings, Swords, Scroll, Gem, Trophy, HelpCircle, BookOpen, BarChart2, Anchor, FlaskConical, Map, Leaf, Home, Calendar, Flame, Clock, ShieldAlert, Lock, PawPrint, Droplets, Orbit, Compass, Sun, CloudRain, Wind, Eclipse, Waves, Snowflake, ThermometerSun, Sunrise, Sunset, Moon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { formatNumber } from '../utils';
import type { Boss, Resources, Tower, Guild, Building } from '../engine/types';
import type { WeatherType, DayNightPhase } from '../engine/weather'; // Phase 48
import { WEATHER_DATA, getDayNightPhase, getDayNightSecondsLeft, DAY_NIGHT_DATA } from '../engine/weather'; // Phase 48
import { getUnlocksState } from '../engine/features';

// Orçamento visual: uma superfície neutra para navegação e âmbar só para a ação disponível agora.
const BTN = 'btn-retro relative px-2 py-1 rounded border flex items-center gap-1';
const ACTION = `${BTN} bg-stone-800 text-stone-100 border-stone-600 hover:bg-stone-700`;
const PRIMARY = `${BTN} bg-amber-600 text-stone-950 font-semibold border-amber-500 hover:bg-amber-500`;
const LOCKED = `${BTN} bg-stone-900 text-stone-500 border-stone-800 cursor-not-allowed`;
const CHIP = 'bg-stone-950 px-2 py-1 rounded border border-stone-700 text-xs text-stone-300 flex items-center gap-1 tabular-nums';
const TOOLTIP = 'absolute top-full mt-2 bg-stone-900 border border-stone-600 p-2 rounded hidden group-hover:block group-focus-within:block z-50 text-[11px] text-stone-300';

const WEATHER_ICONS: Record<WeatherType, LucideIcon> = {
    Clear: Sun, Rain: CloudRain, Sandstorm: Wind, Eclipse: Eclipse, Aurora: Waves, Blizzard: Snowflake, Heatwave: ThermometerSun
};
const DAY_NIGHT_ICONS: Record<DayNightPhase, LucideIcon> = { dawn: Sunrise, day: Sun, dusk: Sunset, night: Moon };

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
    setShowRoguelike?: (v: boolean) => void;
    setShowBackrooms?: (v: boolean) => void;
    riftsUnlocked?: boolean;
    /** Mapa opcional de ações pendentes para destacar abas e indicadores contínuos. */
    pendingBadges?: Record<string, number | boolean>;
}

export const Header: React.FC<HeaderProps> = ({
    boss, souls, gold, divinity, tower, keys, voidMatter, dungeonActive, voidActive, voidTimer, isSoundOn, gameSpeed, actions,
    setShowShop, setShowTavern, setShowStars, setShowForge, setShowInventory, setShowBestiary, setShowSettings, setShowStats,
    setShowTower, setShowGuild, setShowVoid, setShowArena, setShowQuests, setShowDailyRewards, setShowRunes, setShowAchievements, setShowStarlight, setShowHelp, setShowGalaxy,
    setShowLeaderboard,
    setShowFishing, setShowAlchemy, setShowExpeditions,
    setShowGarden,
    setShowRiftModal, // Update 81: Active
    setShowPetSpace, // Phase 46
    setShowGuildWar, // Phase 47
    weather, weatherTimer, // Phase 48
    setShowMuseum, // Phase 49
    setShowTown, // Phase 53
    setShowCampfire, // Phase 80
    setShowStarForge,
    setShowWorldBoss,
    setShowDevTools,
    activeEvent,
    outerSpaceUnlocked,
    setShowPrestigeTree,
    townVisited,
    voidAscensions = 0,
    buildings = [],
    setShowJourney,
    teamMorale = 100,
    setShowBossRush,
    setShowElementalResonance,
    setShowVoidInfusion,
    setShowRelicChamber,
    setShowRoguelike,
    setShowBackrooms,
    riftsUnlocked,
    pendingBadges
}) => {
    const [activeTab, setActiveTab] = React.useState<'main' | 'combat' | 'skills' | 'system'>('main');

    const hasBadge = (keys: string[]) =>
        !!pendingBadges &&
        keys.some((k) => {
            const val = pendingBadges[k];
            return val === true || (typeof val === 'number' && Number.isFinite(val) && val > 0);
        });

    const unlocks = getUnlocksState({
        bossLevel: boss.level,
        highestFloor: tower.maxFloor || 1,
        voidAscensions: voidAscensions,
        buildings: buildings || [],
        outerSpaceUnlocked: !!outerSpaceUnlocked,
        riftsUnlocked: !!riftsUnlocked
    });

    const tabClass = (tab: typeof activeTab, locked = false) => `px-3 py-1.5 -mb-px text-xs font-semibold border-b-2 transition-colors flex items-center gap-1 ${locked ? 'border-transparent text-stone-500 cursor-not-allowed' : activeTab === tab ? 'border-amber-600 text-stone-100' : 'border-transparent text-stone-400 hover:text-stone-100'}`;

    // Button Groups
    const renderMainButtons = () => (
        <>
            <button onClick={() => setShowJourney(true)} className={ACTION} title="Jornada de Destino"><Map size={12} /> Jornada</button>
            <button onClick={() => setShowInventory(true)} className={ACTION} title="Inventário"><Briefcase size={12} /> Mochila</button>
            <button
                onClick={() => setShowGuild(true)}
                disabled={!buildings.find(b => b.id === 'guild_hall' && b.level > 0)}
                className={buildings.find(b => b.id === 'guild_hall' && b.level > 0) ? ACTION : LOCKED}
                title={buildings.find(b => b.id === 'guild_hall' && b.level > 0) ? "Guilda" : "Bloqueado: Requer Sede da Guilda na Vila"}
            >
                <BuildingIcon size={12} /> {buildings.find(b => b.id === 'guild_hall' && b.level > 0) ? "Guilda" : "???"}
                {!buildings.find(b => b.id === 'guild_hall' && b.level > 0) && <Lock size={12} />}
            </button>
            {setShowTown && (
                <button
                    onClick={() => { if (unlocks.town) setShowTown(true); }}
                    className={unlocks.town ? ACTION : LOCKED}
                    title={unlocks.town ? "Vila" : "Bloqueado: Requer Chefe Nível 10"}
                >
                    <Home size={12} /> {unlocks.town ? "Vila" : "???"}
                    {!unlocks.town && <Lock size={12} />}
                    {unlocks.town && activeEvent && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />}
                </button>
            )}
            {setShowPrestigeTree && voidAscensions > 0 && (
                <button onClick={() => setShowPrestigeTree(true)} className={ACTION} title="Árvore de Almas">
                    <Zap size={12} /> Árvore
                </button>
            )}
            {setShowCampfire && <button onClick={() => setShowCampfire(true)} className={ACTION} title="Fogueira"><Flame size={12} /> Descansar</button>}
        </>
    );

    const renderCombatButtons = () => (
        <>
            <button onClick={() => setShowTower(true)} className={ACTION} title="Torre (também no Dock)"><Castle size={12} /> {tower.floor}</button>
            <button onClick={actions.enterDungeon} className={ACTION} title="Entrar na Masmorra"><Castle size={12} /> Masmorra</button>
            <button onClick={() => setShowArena && setShowArena(true)} className={ACTION} title="Arena (também no Dock)"><Swords size={12} /> Arena</button>
            {/* GALAXY BUTTON */}
            {setShowGalaxy && (
                <button
                    onClick={() => outerSpaceUnlocked && setShowGalaxy(true)}
                    className={outerSpaceUnlocked ? ACTION : LOCKED}
                    title={outerSpaceUnlocked ? "Conquista Galáctica" : "Bloqueado: Requer Espaço Externo"}
                >
                    <Crown size={12} className="rotate-180" /> {outerSpaceUnlocked ? "Galáxia" : "???"}
                </button>
            )}
            {setShowStarForge && (
                <button
                    onClick={() => outerSpaceUnlocked && setShowStarForge(true)}
                    className={outerSpaceUnlocked ? ACTION : LOCKED}
                    title={outerSpaceUnlocked ? "Forja Estelar" : "Bloqueado: Requer Espaço Externo"}
                >
                    <Flame size={12} /> {outerSpaceUnlocked ? "Forja Estelar" : "???"}
                </button>
            )}
            {setShowRiftModal && (
                <button
                    onClick={() => { if (unlocks.rifts) setShowRiftModal(true); }}
                    className={unlocks.rifts ? ACTION : LOCKED}
                    title={unlocks.rifts ? "Fendas Temporais" : "Bloqueado: Requer Andar 120"}
                >
                    <Clock size={12} /> {unlocks.rifts ? "Fendas" : "???"}
                    {!unlocks.rifts && <Lock size={12} />}
                </button>
            )}
            {setShowWorldBoss && (
                <button
                    onClick={() => { if (unlocks.world_boss) setShowWorldBoss(true); }}
                    className={unlocks.world_boss ? ACTION : LOCKED}
                    title={unlocks.world_boss ? "Reide de Chefe Mundial" : "Bloqueado: Requer Chefe Nível 150"}
                >
                    <Skull size={12} /> {unlocks.world_boss ? "Reide" : "???"}
                    {!unlocks.world_boss && <Lock size={12} />}
                </button>
            )}
            {setShowBossRush && (
                <button
                    onClick={() => { if (unlocks.boss_rush) setShowBossRush(true); }}
                    className={unlocks.boss_rush ? ACTION : LOCKED}
                    title={unlocks.boss_rush ? "Coliseu das Lendas (Boss Rush)" : "Bloqueado: Requer Chefe Nível 80"}
                >
                    <Swords size={12} /> {unlocks.boss_rush ? "Coliseu" : "???"}
                    {!unlocks.boss_rush && <Lock size={12} />}
                </button>
            )}

            {/* Vazio e Fogueira removidos a pedido do usuário */}
            {/* Phase 47: Guild War */}
            <button onClick={() => setShowGuildWar && setShowGuildWar(true)} className={ACTION} title="Guerras de Guilda"><Swords size={12} /> Guerra</button>

            {setShowBackrooms && (
                <button
                    onClick={() => setShowBackrooms(true)}
                    disabled={!buildings.find(b => b.id === 'backrooms_manager' && b.level > 0)}
                    className={buildings.find(b => b.id === 'backrooms_manager' && b.level > 0) ? ACTION : LOCKED}
                    title={buildings.find(b => b.id === 'backrooms_manager' && b.level > 0) ? "Backrooms MEG (Manager)" : "Bloqueado: Requer Posto Avançado M.E.G. na Vila"}
                >
                    <Compass size={12} /> {buildings.find(b => b.id === 'backrooms_manager' && b.level > 0) ? "Backrooms" : "???"}
                    {!buildings.find(b => b.id === 'backrooms_manager' && b.level > 0) && <Lock size={12} />}
                </button>
            )}
        </>
    );

    const renderSkillsButtons = () => {
        const hasBreeding = buildings.find(b => b.id === 'breeding_center' && b.level > 0);
        const hasRunes = buildings.find(b => b.id === 'rune_sanctuary' && b.level > 0);

        return (
            <>
                {setShowPetSpace && (
                    <button
                        onClick={() => setShowPetSpace(true)}
                        disabled={!hasBreeding}
                        className={hasBreeding ? ACTION : LOCKED}
                        title={hasBreeding ? "Espaço Pet (Gerenciar e Evoluir)" : "Bloqueado: Requer Centro de Criação na Vila"}
                    >
                        <PawPrint size={12} /> {hasBreeding ? "Espaço Pet" : "???"}
                        {!hasBreeding && <Lock size={12} />}
                    </button>
                )}

                <button
                    onClick={() => setShowRunes && setShowRunes(true)}
                    disabled={!hasRunes}
                    className={hasRunes ? ACTION : LOCKED}
                    title={hasRunes ? "Forja de Runas" : "Bloqueado: Requer Santuário de Runas na Vila"}
                >
                    <Gem size={12} /> {hasRunes ? "Runas" : "???"}
                    {!hasRunes && <Lock size={12} />}
                </button>
                {setShowElementalResonance && (
                    <button
                        onClick={() => { if (unlocks.elemental_resonance) setShowElementalResonance(true); }}
                        className={unlocks.elemental_resonance ? ACTION : LOCKED}
                        title={unlocks.elemental_resonance ? "Templo Elemental (Ressonância)" : "Bloqueado: Requer Andar 150"}
                    >
                        <Droplets size={12} /> {unlocks.elemental_resonance ? "Templo" : "???"}
                        {!unlocks.elemental_resonance && <Lock size={12} />}
                    </button>
                )}
                {setShowVoidInfusion && (
                    <button
                        onClick={() => { if (unlocks.void_infusion) setShowVoidInfusion(true); }}
                        className={unlocks.void_infusion ? ACTION : LOCKED}
                        title={unlocks.void_infusion ? "Forja do Vazio (Infusão)" : "Bloqueado: Requer 3 Ascensões"}
                    >
                        <Zap size={12} /> {unlocks.void_infusion ? "Forja Vazio" : "???"}
                        {!unlocks.void_infusion && <Lock size={12} />}
                    </button>
                )}
            </>
        );
    };

    const renderSystemButtons = () => (
        <>
            <button onClick={() => setShowQuests && setShowQuests(true)} className={ACTION} title="Missões"><Scroll size={12} /> Missões</button>
            {setShowDailyRewards && <button onClick={() => setShowDailyRewards(true)} className={ACTION} title="Recompensas Diárias"><Calendar size={12} /> Diárias</button>}
            <button onClick={() => setShowAchievements && setShowAchievements(true)} className={ACTION} title="Conquistas"><Trophy size={12} /> Troféus</button>
            {setShowLeaderboard && <button onClick={() => setShowLeaderboard(true)} className={ACTION} title="Rankings"><Crown size={12} /> Rank</button>}
            {setShowMuseum && <button onClick={() => setShowMuseum(true)} className={ACTION} title="O Museu"><BookOpen size={12} /> Museu</button>}
            <button onClick={() => setShowStats(true)} className={ACTION} title="Status"><BarChart2 size={12} /> Status</button>
            <button onClick={() => setShowBestiary(true)} className={ACTION} title="Bestiário (Registro de Monstros)"><BookOpen size={12} /> Bestiário</button>
            {setShowStarlight && (
                <button
                    onClick={() => { if (unlocks.starlight) setShowStarlight(true); }}
                    className={unlocks.starlight ? ACTION : LOCKED}
                    title={unlocks.starlight ? "Constelações de Automação" : "Bloqueado: Requer Andar 180"}
                >
                    <Settings size={12} /> {unlocks.starlight ? "Auto" : "???"}
                    {!unlocks.starlight && <Lock size={12} />}
                </button>
            )}
            {setShowRelicChamber && (
                <button
                    onClick={() => { if (unlocks.relic_chamber) setShowRelicChamber(true); }}
                    className={unlocks.relic_chamber ? ACTION : LOCKED}
                    title={unlocks.relic_chamber ? "Câmara de Relíquias" : "Bloqueado: Requer Andar 220"}
                >
                    <BookOpen size={12} /> {unlocks.relic_chamber ? "Câmara" : "???"}
                    {!unlocks.relic_chamber && <Lock size={12} />}
                </button>
            )}
            <button onClick={() => setShowSettings(true)} className={ACTION} title="Configurações"><Settings size={12} /></button>
            <button onClick={() => setShowHelp(true)} className={ACTION} title="Ajuda"><HelpCircle size={12} /></button>
            {!outerSpaceUnlocked && boss.level >= 50 && (
                <button
                    onClick={actions.unlockOuterSpace}
                    className={PRIMARY}
                    title="Desbloquear Galáxia e Forja Estelar"
                >
                    <Zap size={12} /> Liberar Espaço Externo
                </button>
            )}
            {/* Renascer button with Portal Animation */}
            <button
                onClick={actions.triggerRebirth}
                className={ACTION}
                title="Ascender (Reinicia ganhando Almas Celestiais)"
            >
                <Ghost size={12} />
                Ascender
            </button>
            {setShowDevTools && <button onClick={() => setShowDevTools(true)} className={ACTION} title="Ferramentas de Desenvolvedor"><ShieldAlert size={12} /></button>}
        </>
    );

    return (
        <div className="bg-stone-900 p-2 border-b border-stone-700 flex flex-col gap-2 rounded-t relative z-20 flex-shrink-0">
            {/* Row 1: Stats & Resources */}
            <div className="flex flex-wrap justify-between items-center text-xs text-stone-100 gap-2">
                <div className="flex items-center gap-2">
                    <div className="px-1 text-sm font-bold tabular-nums">{tower.active ? `ANDAR ${tower.floor}` : `NVL ${boss.level}`}</div>
                    <button onClick={() => setShowShop(true)} className={`${ACTION} min-w-[60px] justify-center tabular-nums`}> <Ghost size={12} /> {formatNumber(souls)} </button>
                    <button onClick={() => setShowTavern(true)} className={`${ACTION} min-w-[60px] justify-center tabular-nums`}> <Coins size={12} className="text-yellow-400" /> {formatNumber(gold)} </button>
                    {divinity > 0 && <button onClick={() => setShowStars(true)} className={ACTION}><Crown size={12} className="text-sky-400" /> <span className="tabular-nums">{formatNumber(divinity)}</span></button>}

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
                                <span>{minsLeft}:{String(secsPart).padStart(2,'0')}</span>
                                <div className={`${TOOLTIP} right-0 w-56`}>
                                    <div className="font-semibold text-stone-100">{dn.name}</div>
                                    <div className="text-stone-400 mb-2">{dn.description}</div>
                                    <div className="grid grid-cols-2 gap-1">
                                        {dn.goldMultiplier !== 1 && <div className="text-stone-100">Ouro: ×{dn.goldMultiplier}</div>}
                                        {dn.xpMultiplier !== 1 && <div className="text-stone-100">XP: ×{dn.xpMultiplier}</div>}
                                        {dn.damageMultiplier !== 1 && <div className="text-red-400">Dano: ×{dn.damageMultiplier}</div>}
                                        {Object.entries(dn.elementBonus).map(([el, v]) => (
                                            <div key={el} className={v > 1 ? 'text-emerald-400' : 'text-red-400'}>{el}: {v > 1 ? '+' : ''}{Math.round((v-1)*100)}%</div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        );
                    })()}

                    <button onClick={actions.toggleSound} className={ACTION} aria-label={isSoundOn ? "Desligar som" : "Ligar som"}>{isSoundOn ? <Volume2 size={12} /> : <VolumeX size={12} />}</button>
                    <button onClick={() => actions.setGameSpeed(gameSpeed === 1 ? 2 : gameSpeed === 2 ? 5 : gameSpeed === 5 ? 10 : gameSpeed === 10 ? 25 : 1)} className={`${ACTION} min-w-[40px] justify-center tabular-nums`} aria-label={`Velocidade do jogo: ${gameSpeed}x`}><Zap size={12} />{gameSpeed}x</button>
                </div>
            </div>

            {/* Tab Navigation (alinhada ao Dock Global para reduzir redundância visual) */}
            <div className="flex items-center justify-between gap-2 border-b border-stone-700">
                <div className="flex gap-1">
                    <button
                        onClick={() => setActiveTab('main')}
                        className={tabClass('main')}
                    >
                        <Home size={12} /> Geral
                        {hasBadge(['town', 'guild', 'journey', 'empire']) && (
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" title="Há ações pendentes" />
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('combat')}
                        className={tabClass('combat')}
                    >
                        <Swords size={12} /> Combate
                        {hasBadge(['combat', 'tower', 'dungeon', 'rifts', 'world_boss', 'arena', 'guild_war', 'backrooms', 'galaxy']) && (
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" title="Há ações pendentes" />
                        )}
                    </button>
                    <button
                        disabled={boss.level < 10 || !townVisited}
                        onClick={() => setActiveTab('skills')}
                        className={tabClass('skills', boss.level < 10 || !townVisited)}
                        title={boss.level < 10 || !townVisited ? "Desbloqueia no Nível 10 após visitar a Vila" : "Habilidades e Ofícios"}
                    >
                        <Leaf size={12} /> Habilidades
                        {hasBadge(['build', 'pet_space', 'forge', 'runes', 'alchemy', 'tavern']) && (
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" title="Há ações pendentes" />
                        )}
                        {(boss.level < 10 || !townVisited) && <Lock size={12} />}
                    </button>
                    <button
                        onClick={() => setActiveTab('system')}
                        className={tabClass('system')}
                    >
                        <Settings size={12} /> Sistema
                        {hasBadge(['starlight', 'relic_chamber', 'prestige', 'cosmic']) && (
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" title="Há ações pendentes" />
                        )}
                    </button>
                </div>
                <span className="hidden md:inline text-[10px] text-stone-400" title="Use os 4 eixos no Dock inferior para navegação contínua">
                    Atalhos principais no dock
                </span>
            </div>

            {/* Row 3: Action Buttons (Dynamic) */}
            <div className="flex flex-wrap items-center text-xs gap-2 min-h-[32px]">
                {activeTab === 'main' && renderMainButtons()}
                {activeTab === 'combat' && renderCombatButtons()}
                {activeTab === 'skills' && renderSkillsButtons()}
                {activeTab === 'system' && renderSystemButtons()}
            </div>
        </div>
    );
};
