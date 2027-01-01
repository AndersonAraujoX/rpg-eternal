import React, { useEffect, useState } from 'react';
import { Droplets, LogOut, Lock, Swords } from 'lucide-react';
import { BACKROOMS_RESEARCHES } from '../../engine/backrooms';
import { getMegHeroSlots } from '../../engine/megHeroes';
import {
    COLOSSEUM_LINE_LIMIT, COLOSSEUM_LINE_MULT, getColosseumPower, getDeepDiveWinChance,
    type ChimericInfusion, type ColosseumFormation, type FleetShipClass
} from '../../engine/liminalInnovations';
import {
    ARMADA_CAMPAIGNS, CHIMERA_GOLD_COST, DEEP_DIVE_DEPTHS, FRONTIER_DAILY_LIMIT, FRONTIER_TECHS, INFUSIONS,
    MAX_ARMADA_SIZE, SHIP_COSTS, getArmadaRating, getColosseumGold, getColosseumOpponentPower, getFrontierEntries, type MegFrontier
} from '../../hooks/useMegFrontier';
import type { Hero, Pet } from '../../engine/types';

const card = 'bg-stone-900 border border-stone-700 rounded p-3';
const primary = 'bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold px-3 py-2 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed';
const secondary = 'bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-xs font-bold px-3 py-2 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed';
const field = 'bg-stone-950 border border-stone-700 rounded px-2 py-1.5 text-xs text-stone-200';

interface PanelProps { frontier: MegFrontier }

/** Mostra o conteúdo só com a pesquisa feita; antes disso, diz qual falta e onde. */
const Gate: React.FC<PanelProps & { tech: string; children: React.ReactNode }> = ({ frontier, tech, children }) => {
    if (frontier.megTechs.includes(tech)) return <>{children}</>;
    const research = BACKROOMS_RESEARCHES.find(t => t.id === tech);
    return (
        <div className={`${card} text-xs text-stone-300 flex items-center gap-2`}>
            <Lock size={14} className="shrink-0" />
            <span>Depende da pesquisa <b>{research?.name}</b>, no andar {research?.minFloor} da M.E.G.</span>
        </div>
    );
};

const Title: React.FC<{ title: string; text: string; aside?: string }> = ({ title, text, aside }) => (
    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-700 pb-2">
        <div>
            <h3 className="text-sm font-bold text-stone-100">{title}</h3>
            <p className="text-[11px] text-stone-400">{text}</p>
        </div>
        {aside && <span className="text-[11px] text-stone-300 border border-stone-700 rounded px-2 py-1">{aside}</span>}
    </div>
);

const Result: React.FC<PanelProps & { mode: 'deepDive' | 'colosseum' }> = ({ frontier, mode }) => frontier.state.lastMessage?.mode === mode
    ? <p role="status" className={`${card} text-xs text-stone-200`}>{frontier.state.lastMessage.text}</p> : null;

const readyHeroes = (frontier: MegFrontier): Hero[] => frontier.heroes.filter(h => h.unlocked && !h.isDead);
const heroPower = (h: Hero) => (h.stats.attack || 0) + (h.stats.defense || 0);

// ── Deep-Dive ────────────────────────────────────────────────────────────
export const DeepDivePanel: React.FC<PanelProps> = ({ frontier }) => {
    const [squad, setSquad] = useState<string[]>([]);
    const [depth, setDepth] = useState<number>(DEEP_DIVE_DEPTHS[0]);
    const { deepDive: run } = frontier.state;
    const size = getMegHeroSlots(frontier.megTechs);
    const entries = getFrontierEntries(frontier.state, 'deepDive');
    const chosen = squad.filter(id => readyHeroes(frontier).some(h => h.id === id)).slice(0, size);
    const node = run?.nodes[run.currentNodeIndex];
    const water = frontier.backroomsResources.almondWater || 0;

    return (
        <Gate frontier={frontier} tech={FRONTIER_TECHS.deepDive}>
            <div className="flex flex-col gap-3 tabular-nums" data-testid="deep-dive-panel">
                <Title title="Operação Deep-Dive" aside={`Entradas hoje: ${entries}/${FRONTIER_DAILY_LIMIT}`}
                    text="Cinco salas seguidas. Vencer rende tudo, fugir salva metade, perder deixa o saque para trás. Heróis não morrem, só voltam cansados." />
                <Result frontier={frontier} mode="deepDive" />
                {run && node ? (
                    <div className={`${card} space-y-3`}>
                        <div className="text-xs text-stone-300">Sala {run.currentNodeIndex + 1} de {run.nodes.length} · profundidade {run.floor}</div>
                        <div>
                            <div className="text-sm font-bold text-stone-100">{node.name}</div>
                            <p className="text-xs text-stone-400">{node.description}</p>
                        </div>
                        <div className="flex flex-wrap gap-4 text-xs text-stone-300">
                            <span>Vida do grupo: <b>{run.squadHpPercent}%</b></span>
                            <span>Sanidade: <b>{run.squadSanity}%</b></span>
                            <span>Saque: <b>{Math.floor(run.accumulatedLoot.scrap * run.floor / DEEP_DIVE_DEPTHS[0])} Sucata, {run.accumulatedLoot.relics.length} Relíquia(s)</b></span>
                            {node.enemyPower > 0 && <span>Chance de vitória: <b className="text-stone-100">{Math.round(getDeepDiveWinChance(run, frontier.heroes) * 100)}%</b></span>}
                        </div>
                        <p className="text-[11px] text-stone-400">Ferimentos e medo tiram até metade da força do grupo.</p>
                        <div className="flex flex-wrap gap-2">
                            <button className={primary} onClick={() => frontier.actDeepDive('advance')}>{node.enemyPower > 0 ? 'Lutar' : 'Entrar na sala'}</button>
                            <button className={secondary} disabled={water < 1} onClick={() => frontier.actDeepDive('drink_almond_water')}>
                                <Droplets size={12} className="inline mr-1" />Beber Água de Amêndoa ({water})
                            </button>
                            <button className={secondary} onClick={() => frontier.actDeepDive('flee')}><LogOut size={12} className="inline mr-1" />Fugir com metade</button>
                        </div>
                    </div>
                ) : (
                    <div className={`${card} space-y-3`}>
                        <div className="text-xs text-stone-300">Heróis: {chosen.length}/{size}. As vagas são as mesmas da M.E.G.; um grupo menor enfrenta inimigos menores.</div>
                        <div className="flex flex-wrap gap-2">
                            {readyHeroes(frontier).map(h => {
                                const on = chosen.includes(h.id);
                                return (
                                    <button key={h.id} aria-pressed={on} disabled={!on && chosen.length >= size}
                                        onClick={() => setSquad(on ? chosen.filter(id => id !== h.id) : [...chosen, h.id])}
                                        className={`text-xs px-2.5 py-1.5 rounded border disabled:opacity-40 ${on ? 'bg-amber-600 border-amber-500 text-stone-950 font-bold' : 'bg-stone-800 border-stone-700 text-stone-200'}`}>
                                        {h.emoji} {h.name} · {heroPower(h)}
                                    </button>
                                );
                            })}
                        </div>
                        <label className="text-xs text-stone-300 flex items-center gap-2">
                            Profundidade
                            <select className={field} value={depth} onChange={e => setDepth(Number(e.target.value))}>
                                {DEEP_DIVE_DEPTHS.map(d => (
                                    <option key={d} value={d} disabled={d > frontier.floor}>Andar {d} (saque ×{d / DEEP_DIVE_DEPTHS[0]})</option>
                                ))}
                            </select>
                        </label>
                        <button className={primary} disabled={chosen.length === 0 || entries <= 0} onClick={() => frontier.startDeepDive(chosen, depth)}>Iniciar descida</button>
                    </div>
                )}
            </div>
        </Gate>
    );
};

// ── Quimeras ─────────────────────────────────────────────────────────────
export const ChimeraPanel: React.FC<PanelProps & { pets: Pet[] }> = ({ frontier, pets }) => {
    const [ids, setIds] = useState<[string, string]>(['', '']);
    const [infusion, setInfusion] = useState<ChimericInfusion>('liminal_fluid');
    const alive = pets.filter(p => !p.isDead);
    const [p1, p2] = ids.map(id => alive.find(p => p.id === id));
    const stockOf = (key: ChimericInfusion) => Math.floor(INFUSIONS[key].itemId === 'liminalFluid'
        ? frontier.backroomsResources.liminalFluid || 0 : frontier.industryInventory[INFUSIONS[key].itemId] || 0);
    const ready = p1 && p2 && p1.id !== p2.id && stockOf(infusion) >= INFUSIONS[infusion].amount && frontier.gold >= CHIMERA_GOLD_COST;

    return (
        <Gate frontier={frontier} tech={FRONTIER_TECHS.chimera}>
            <div className="flex flex-col gap-3 tabular-nums" data-testid="chimera-panel">
                <Title title="Laboratório Quimérico" text="Funde dois pets com um insumo anômalo. A quimera nasce mais forte que a fusão comum. Os dois pets são consumidos." />
                <div className="flex flex-wrap gap-3">
                    {([0, 1] as const).map(slot => (
                        <label key={slot} className="text-xs text-stone-300 flex flex-col gap-1">
                            {slot === 0 ? 'Primeiro pet' : 'Segundo pet'}
                            <select className={field} value={ids[slot]} onChange={e => setIds(slot === 0 ? [e.target.value, ids[1]] : [ids[0], e.target.value])}>
                                <option value="">Escolher</option>
                                {alive.filter(p => p.id !== ids[slot === 0 ? 1 : 0]).map(p => <option key={p.id} value={p.id}>{p.emoji} {p.name} (Nv. {p.level})</option>)}
                            </select>
                        </label>
                    ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {(Object.keys(INFUSIONS) as ChimericInfusion[]).map(key => {
                        const info = INFUSIONS[key];
                        return (
                            <button key={key} aria-pressed={infusion === key} onClick={() => setInfusion(key)}
                                className={`text-left ${card} ${infusion === key ? '!border-amber-600' : ''}`}>
                                <div className="text-xs font-bold text-stone-100">{info.label}</div>
                                <div className="text-[11px] text-stone-300">{info.effect}</div>
                                <div className={`text-[11px] ${stockOf(key) >= info.amount ? 'text-emerald-400' : 'text-red-400'}`}>{stockOf(key)}/{info.amount} · {info.source}</div>
                            </button>
                        );
                    })}
                </div>
                <button className={`${primary} self-start`} disabled={!ready}
                    onClick={() => { if (p1 && p2 && frontier.infusePets(p1, p2, infusion)) setIds(['', '']); }}>
                    Criar quimera ({CHIMERA_GOLD_COST.toLocaleString()} ouro)
                </button>
            </div>
        </Gate>
    );
};

// ── Coliseu ──────────────────────────────────────────────────────────────
const LINES: Array<{ id: keyof ColosseumFormation; name: string }> = [
    { id: 'vanguard', name: 'Vanguarda' }, { id: 'mid', name: 'Meio' }, { id: 'rear', name: 'Retaguarda' }
];

export const ColosseumPanel: React.FC<PanelProps> = ({ frontier }) => {
    const [formation, setFormation] = useState<ColosseumFormation>({ vanguard: [], mid: [], rear: [] });
    const heroes = readyHeroes(frontier);
    const rank = frontier.state.colosseumRank;
    const entries = getFrontierEntries(frontier.state, 'colosseum');
    const power = Math.floor(getColosseumPower(formation, heroes));
    const rival = getColosseumOpponentPower(rank);
    const count = LINES.reduce((sum, l) => sum + formation[l.id].length, 0);

    const place = (line: keyof ColosseumFormation, slot: number, heroId: string) => setFormation(prev => {
        const next = Object.fromEntries(LINES.map(l => [l.id, prev[l.id].filter(id => id !== heroId)])) as unknown as ColosseumFormation;
        const row = [...prev[line]];
        row[slot] = heroId;
        next[line] = [...new Set(row.filter((id, i) => id && (id !== heroId || i === slot)))];
        return next;
    });

    return (
        <Gate frontier={frontier} tech={FRONTIER_TECHS.colosseum}>
            <div className="flex flex-col gap-3 tabular-nums" data-testid="colosseum-panel">
                <Title title={`Coliseu das Lendas · degrau ${rank}`} aside={`Lutas hoje: ${entries}/${FRONTIER_DAILY_LIMIT}`}
                    text="Vence quem tiver mais força. Cada linha multiplica a força dos heróis nela, e cada vitória traz um rival 25% mais forte." />
                <Result frontier={frontier} mode="colosseum" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {LINES.map(line => (
                        <div key={line.id} className={`${card} space-y-2`}>
                            <div className="text-xs font-bold text-stone-100">{line.name} <span className="text-stone-400">×{COLOSSEUM_LINE_MULT[line.id]}</span></div>
                            {Array.from({ length: COLOSSEUM_LINE_LIMIT }, (_, slot) => (
                                <select key={slot} aria-label={`${line.name} ${slot + 1}`} className={`${field} w-full`} value={formation[line.id][slot] ?? ''} onChange={e => place(line.id, slot, e.target.value)}>
                                    <option value="">Vazio</option>
                                    {heroes.map(h => <option key={h.id} value={h.id}>{h.emoji} {h.name} · {heroPower(h)}</option>)}
                                </select>
                            ))}
                        </div>
                    ))}
                </div>
                <div className={`${card} flex flex-wrap items-center justify-between gap-3 text-xs text-stone-300`}>
                    <span>Sua força: <b className={power >= rival ? 'text-emerald-400' : 'text-red-400'}>{power.toLocaleString()}</b> · Rival: <b className="text-stone-100">{rival.toLocaleString()}</b></span>
                    <span>Vitória: 150 Glória e {getColosseumGold(rank).toLocaleString()} Ouro · Derrota: 25 Glória</span>
                    <button className={primary} disabled={count === 0 || entries <= 0} onClick={() => frontier.fightColosseum(formation)}><Swords size={12} className="inline mr-1" />Lutar</button>
                </div>
            </div>
        </Gate>
    );
};

// ── Armada ───────────────────────────────────────────────────────────────
export const ArmadaPanel: React.FC<PanelProps> = ({ frontier }) => {
    const { armada, campaign } = frontier.state;
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        if (!campaign) return;
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [campaign]);
    const inv = frontier.industryInventory;
    const rating = getArmadaRating(armada, frontier.heroes, frontier.armadaEscort);
    const active = ARMADA_CAMPAIGNS.find(c => c.id === campaign?.id);
    const left = active && campaign ? Math.max(0, Math.ceil(active.seconds - (now - campaign.startedAt) / 1000)) : 0;

    return (
        <Gate frontier={frontier} tech={FRONTIER_TECHS.armada}>
            <div className="flex flex-col gap-4 tabular-nums" data-testid="armada-panel">
                <Title title="Armada Cósmica" text="Naves de guerra feitas com peças da Indústria. A força da Armada decide quais campanhas ela vence."
                    aside={`Força ${rating.toLocaleString()} · ${armada.length}/${MAX_ARMADA_SIZE} naves`} />
                <p className="text-xs text-stone-300">
                    {frontier.armadaEscort > 1
                        ? `Couraçados da Frota parados na base: +${Math.round((frontier.armadaEscort - 1) * 100)}% de força.`
                        : 'Cada Couraçado da Frota de Mineração parado na base soma +10% de força à Armada.'}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {(Object.keys(SHIP_COSTS) as FleetShipClass[]).map(id => {
                        const cost = SHIP_COSTS[id];
                        const can = (inv.steel_plate || 0) >= cost.steel && (inv.basic_circuit || 0) >= cost.circuits && (inv.engine_unit || 0) >= cost.engines;
                        return (
                            <div key={id} className={`${card} space-y-2`}>
                                <div className="text-xs font-bold text-stone-100">{cost.name}</div>
                                <div className={`text-[11px] ${can ? 'text-emerald-400' : 'text-red-400'}`}>{cost.steel} Aço · {cost.circuits} Circuitos · {cost.engines} Motores</div>
                                <button className={secondary} disabled={!can || armada.length >= MAX_ARMADA_SIZE} onClick={() => frontier.buildWarship(id)}>Construir</button>
                            </div>
                        );
                    })}
                </div>
                {armada.map(ship => (
                    <div key={ship.id} className={`${card} flex flex-wrap items-center justify-between gap-2 text-xs text-stone-300`}>
                        <span><b className="text-stone-100">{ship.name}</b> · Casco {ship.hull} · Escudo {ship.shields} · Fogo {ship.firepower}</span>
                        <label className="flex items-center gap-2">Almirante
                            <select className={field} value={ship.assignedAdmiralHeroId ?? ''} onChange={e => frontier.assignAdmiral(ship.id, e.target.value || null)}>
                                <option value="">Nenhum</option>
                                {readyHeroes(frontier).map(h => <option key={h.id} value={h.id}>{h.emoji} {h.name}</option>)}
                            </select>
                        </label>
                    </div>
                ))}
                {ARMADA_CAMPAIGNS.map(c => (
                    <div key={c.id} className={`${card} flex flex-wrap items-center justify-between gap-2 text-xs text-stone-300`}>
                        <span><b className="text-stone-100">{c.name}</b> · força {c.rating.toLocaleString()} · {c.seconds / 60} min · {c.gold.toLocaleString()} Ouro e {c.voidAlloy} Liga do Vazio</span>
                        {active?.id === c.id
                            ? <button className={primary} disabled={left > 0} onClick={frontier.claimCampaign}>{left > 0 ? `Volta em ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Receber recompensa'}</button>
                            : <button className={secondary} disabled={Boolean(campaign) || rating < c.rating} onClick={() => frontier.startCampaign(c.id)}>Enviar Armada</button>}
                    </div>
                ))}
            </div>
        </Gate>
    );
};
