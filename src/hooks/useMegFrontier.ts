import { useCallback, useEffect, useRef, useState } from 'react';
import type { Hero, LogEntry, Pet } from '../engine/types';
import type { BackroomsResources } from '../engine/backrooms';
import type { IndustryState } from './useIndustry';
import { getMegHeroSlots } from '../engine/megHeroes';
import {
    COLOSSEUM_LINE_LIMIT, buildFleetShip, calculateArmadaTotalPower, createChimericPet, infusePetBreeding,
    resolveDeepDiveAction, simulateColosseumBattle, startDeepDiveRun,
    type ChimericInfusion, type ColosseumFormation, type DeepDiveRunState, type FleetShip, type FleetShipClass
} from '../engine/liminalInnovations';

export const FRONTIER_TECHS = {
    deepDive: 'tech_deep_dive',
    chimera: 'tech_pet_bioengineering',
    colosseum: 'tech_colosseum',
    armada: 'tech_cosmic_fleets'
} as const;

export const FRONTIER_DAILY_LIMIT = 3;
export const DEEP_DIVE_DEPTHS = [25, 50, 75, 100] as const;
/** Fugir salva metade do saque; perder o combate deixa tudo para trás. */
export const DEEP_DIVE_FLEE_MULT = 0.5;
export const DEEP_DIVE_FATIGUE = 25;
export const CHIMERA_GOLD_COST = 5000;
export const MAX_ARMADA_SIZE = 5;

export const INFUSIONS: Record<ChimericInfusion, { label: string; source: string; itemId: string; amount: number; effect: string }> = {
    liminal_fluid: { label: 'Fluido Liminar', source: 'Limiar', itemId: 'liminalFluid', amount: 2, effect: '+25% Ataque, +15% Defesa, +40% Velocidade' },
    scp_999_gel: { label: 'Gel de SCP-999', source: 'Sítio-19', itemId: 'gel_999', amount: 1, effect: '+10% Ataque, +30% Defesa, +35% Velocidade' },
    scp_682_scale: { label: 'Quitina de SCP-682', source: 'Sítio-19', itemId: 'adaptive_carapace', amount: 1, effect: '+35% Ataque, +55% Defesa, +10% Velocidade' }
};

export interface ArmadaCampaign {
    id: string;
    name: string;
    rating: number;
    seconds: number;
    gold: number;
    voidAlloy: number;
}

export const ARMADA_CAMPAIGNS: ArmadaCampaign[] = [
    { id: 'patrol', name: 'Patrulha da Fronteira', rating: 1000, seconds: 600, gold: 25_000, voidAlloy: 2 },
    { id: 'blockade', name: 'Bloqueio da Nebulosa', rating: 6000, seconds: 1800, gold: 150_000, voidAlloy: 5 },
    { id: 'siege', name: 'Cerco ao Leviatã', rating: 20_000, seconds: 3600, gold: 750_000, voidAlloy: 12 }
];

/** Força da Armada com a escolta dos Couraçados da Frota de Mineração. */
export const getArmadaRating = (armada: FleetShip[], heroes: Hero[], escort = 1): number =>
    Math.floor(calculateArmadaTotalPower(armada, heroes).fleetRating * escort);

export const SHIP_COSTS: Record<FleetShipClass, { name: string; steel: number; circuits: number; engines: number }> = {
    frigate: { name: 'Fragata', steel: 20, circuits: 10, engines: 2 },
    carrier: { name: 'Porta-Naves', steel: 50, circuits: 25, engines: 5 },
    dreadnought: { name: 'Leviatã', steel: 100, circuits: 50, engines: 10 }
};

export interface MegFrontierState {
    deepDive: DeepDiveRunState | null;
    /** Entradas usadas no dia `date` */
    daily: { date: string; deepDive: number; colosseum: number };
    /** Vitórias seguidas na escada do Coliseu; cada degrau é mais forte */
    colosseumRank: number;
    armada: FleetShip[];
    campaign: { id: string; startedAt: number } | null;
    /** Último resultado, para a tela explicar o que aconteceu */
    lastMessage: { mode: 'deepDive' | 'colosseum'; text: string } | null;
}

export const INITIAL_MEG_FRONTIER_STATE: MegFrontierState = {
    deepDive: null,
    daily: { date: '', deepDive: 0, colosseum: 0 },
    colosseumRank: 1,
    armada: [],
    campaign: null,
    lastMessage: null
};

type Raw = Record<string, unknown>;
const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;

const isRun = (v: unknown): v is DeepDiveRunState => isObject(v) && v.active === true
    && Array.isArray(v.squadHeroIds) && Array.isArray(v.nodes) && v.nodes.length > 0
    && v.nodes.every(n => isObject(n) && typeof n.name === 'string' && typeof n.type === 'string' && isCount(n.enemyPower) && isCount(n.rewardScrap))
    && isCount(v.currentNodeIndex) && v.currentNodeIndex < v.nodes.length
    && isCount(v.floor) && isCount(v.squadHpPercent) && isCount(v.squadSanity)
    && isObject(v.accumulatedLoot) && Array.isArray(v.accumulatedLoot.relics)
    && [v.accumulatedLoot.scrap, v.accumulatedLoot.almondWater, v.accumulatedLoot.anomalyParts].every(isCount);

const isShip = (v: unknown): v is FleetShip => isObject(v) && typeof v.id === 'string' && typeof v.name === 'string'
    && [v.hull, v.shields, v.firepower].every(isCount) && String(v.shipClass) in SHIP_COSTS;

/** Aceita saves antigos ou corrompidos: cada parte inválida volta ao início sem afetar o resto. */
export const hydrateMegFrontierState = (saved: unknown): MegFrontierState => {
    if (!isObject(saved)) return INITIAL_MEG_FRONTIER_STATE;
    const daily = isObject(saved.daily) ? saved.daily : {};
    const campaign = isObject(saved.campaign) ? saved.campaign : null;
    return {
        deepDive: isRun(saved.deepDive) ? saved.deepDive : null,
        daily: {
            date: typeof daily.date === 'string' ? daily.date : '',
            deepDive: isCount(daily.deepDive) ? daily.deepDive : 0,
            colosseum: isCount(daily.colosseum) ? daily.colosseum : 0
        },
        colosseumRank: isCount(saved.colosseumRank) ? Math.max(1, Math.floor(saved.colosseumRank)) : 1,
        armada: Array.isArray(saved.armada) ? saved.armada.filter(isShip).slice(0, MAX_ARMADA_SIZE) : [],
        campaign: campaign && ARMADA_CAMPAIGNS.some(c => c.id === campaign.id) && isCount(campaign.startedAt)
            ? { id: campaign.id as string, startedAt: campaign.startedAt } : null,
        lastMessage: isObject(saved.lastMessage) && typeof saved.lastMessage.text === 'string'
            && (saved.lastMessage.mode === 'deepDive' || saved.lastMessage.mode === 'colosseum')
            ? { mode: saved.lastMessage.mode, text: saved.lastMessage.text } : null
    };
};

export const getFrontierEntries = (state: MegFrontierState, mode: 'deepDive' | 'colosseum', now = Date.now()): number =>
    Math.max(0, FRONTIER_DAILY_LIMIT - (state.daily.date === new Date(now).toDateString() ? state.daily[mode] : 0));

export const getColosseumOpponentPower = (rank: number): number => Math.round(300 * Math.pow(1.25, rank - 1));
export const getColosseumGold = (rank: number): number => 2000 * rank;

export interface MegFrontierContext {
    /** Heróis já com o bônus de equipamento */
    heroes: Hero[];
    gold: number;
    floor: number;
    megTechs: string[];
    backroomsResources: BackroomsResources;
    industryInventory: Record<string, number>;
    /** Multiplicador dos Couraçados parados na base */
    armadaEscort?: number;
    setHeroes: React.Dispatch<React.SetStateAction<Hero[]>>;
    setPets: React.Dispatch<React.SetStateAction<Pet[]>>;
    setGold: React.Dispatch<React.SetStateAction<number>>;
    setGlory: React.Dispatch<React.SetStateAction<number>>;
    setUnpurifiedRelics: React.Dispatch<React.SetStateAction<number>>;
    setBackroomsResources: React.Dispatch<React.SetStateAction<BackroomsResources>>;
    setIndustryState?: React.Dispatch<React.SetStateAction<IndustryState>>;
    addLog: (message: string, type?: LogEntry['type']) => void;
    /** Injetáveis para teste */
    rng?: () => number;
    now?: () => number;
}

/** Operações que as pesquisas finais da M.E.G. abrem: Deep-Dive, Quimeras, Coliseu e Armada. */
export function useMegFrontier(ctx: MegFrontierContext) {
    const [state, setState] = useState<MegFrontierState>(INITIAL_MEG_FRONTIER_STATE);
    const stateRef = useRef(state);
    const ctxRef = useRef(ctx);
    useEffect(() => { ctxRef.current = ctx; });

    // A ref é a fonte de verdade: cliques seguidos no mesmo render não cobram nem pagam duas vezes.
    const patch = useCallback((changes: Partial<MegFrontierState>) => {
        stateRef.current = { ...stateRef.current, ...changes };
        setState(stateRef.current);
    }, []);

    const hydrate = useCallback((saved: unknown) => patch(hydrateMegFrontierState(saved)), [patch]);

    const attempt = useCallback((tech: string, action: () => void) => {
        const c = ctxRef.current;
        try {
            if (!c.megTechs.includes(tech)) throw new Error('Depende de uma pesquisa da M.E.G.');
            action();
        } catch (e) {
            c.addLog(`❌ ${e instanceof Error ? e.message.replace(/^❌ /, '') : 'Ação indisponível.'}`, 'error');
        }
    }, []);

    const takeEntry = useCallback((mode: 'deepDive' | 'colosseum') => {
        const now = (ctxRef.current.now ?? Date.now)();
        const s = stateRef.current;
        if (getFrontierEntries(s, mode, now) <= 0) throw new Error(`Limite de ${FRONTIER_DAILY_LIMIT} entradas por dia atingido.`);
        const date = new Date(now).toDateString();
        const used = s.daily.date === date ? s.daily : { date, deepDive: 0, colosseum: 0 };
        return { ...used, [mode]: used[mode] + 1 };
    }, []);

    const moveBackrooms = useCallback((change: (r: BackroomsResources) => BackroomsResources) => {
        const c = ctxRef.current;
        ctxRef.current = { ...c, backroomsResources: change(c.backroomsResources) };
        c.setBackroomsResources(change);
    }, []);

    const spendIndustry = useCallback((items: Record<string, number>) => {
        const c = ctxRef.current;
        const spend = (inv: Record<string, number>) => {
            const next = { ...inv };
            for (const [id, n] of Object.entries(items)) next[id] = Math.max(0, (next[id] || 0) - n);
            return next;
        };
        ctxRef.current = { ...c, industryInventory: spend(c.industryInventory) };
        c.setIndustryState?.(prev => ({ ...prev, inventory: spend(prev.inventory) }));
    }, []);

    // ── Deep-Dive ────────────────────────────────────────────────────────
    const startDeepDive = useCallback((squad: string[], depth: number) => attempt(FRONTIER_TECHS.deepDive, () => {
        const c = ctxRef.current;
        if (stateRef.current.deepDive) return;
        if (!DEEP_DIVE_DEPTHS.some(d => d === depth) || depth > c.floor) throw new Error('A M.E.G. ainda não alcançou essa profundidade.');
        const ready = c.heroes.filter(h => h.unlocked && !h.isDead);
        const team = [...new Set(squad)];
        const slots = getMegHeroSlots(c.megTechs);
        if (team.length < 1 || team.length > slots) throw new Error(`Leve de 1 a ${slots} heróis.`);
        const daily = takeEntry('deepDive');
        const res = startDeepDiveRun(team, ready, depth, true, team.length);
        if (!res.runState) throw new Error(res.message);
        patch({ deepDive: res.runState, daily, lastMessage: { mode: 'deepDive', text: res.message } });
        c.addLog(res.message, 'action');
    }), [attempt, patch, takeEntry]);

    const actDeepDive = useCallback((action: 'advance' | 'drink_almond_water' | 'flee') => {
        const run = stateRef.current.deepDive;
        if (!run) return;
        const c = ctxRef.current;
        const water = c.backroomsResources.almondWater || 0;
        const res = resolveDeepDiveAction(run, action, c.heroes, { almondWater: water }, c.rng);
        if ((res.updatedInventory.almondWater || 0) < water) moveBackrooms(r => ({ ...r, almondWater: Math.max(0, r.almondWater - 1) }));
        if (res.updatedRun.active) {
            patch({ deepDive: res.updatedRun, lastMessage: { mode: 'deepDive', text: res.message } });
            return;
        }
        // Encerrou: paga uma única vez e apaga a corrida no mesmo passo. Heróis não morrem, só cansam.
        const share = res.updatedRun.isVictory ? 1 : action === 'flee' ? DEEP_DIVE_FLEE_MULT : 0;
        const depthMult = run.floor / DEEP_DIVE_DEPTHS[0];
        const { scrap, almondWater, anomalyParts, relics } = res.updatedRun.accumulatedLoot;
        const loot = {
            scrap: Math.floor(scrap * depthMult * share),
            almondWater: Math.floor(almondWater * depthMult * share),
            anomalyParts: Math.floor(anomalyParts * depthMult * share),
            relics: Math.floor(relics.length * share)
        };
        moveBackrooms(r => ({
            ...r, scrap: r.scrap + loot.scrap, almondWater: r.almondWater + loot.almondWater, anomalyParts: r.anomalyParts + loot.anomalyParts
        }));
        if (loot.relics > 0) c.setUnpurifiedRelics(v => v + loot.relics);
        c.setHeroes(prev => prev.map(h => run.squadHeroIds.includes(h.id)
            ? { ...h, fatigue: Math.min(h.maxFatigue || 100, (h.fatigue || 0) + DEEP_DIVE_FATIGUE) } : h));
        const message = `${res.message} Saque: ${share > 0
            ? `+${loot.scrap} Sucata, +${loot.almondWater} Água, +${loot.anomalyParts} Peças, +${loot.relics} Relíquia(s) não purificada(s).`
            : 'nenhum. O esquadrão voltou vivo, mas exausto.'}`;
        patch({ deepDive: null, lastMessage: { mode: 'deepDive', text: message } });
        c.addLog(message, share > 0 ? 'loot' : 'danger');
    }, [moveBackrooms, patch]);

    // ── Quimeras ─────────────────────────────────────────────────────────
    const infusePets = useCallback((parent1: Pet, parent2: Pet, infusion: ChimericInfusion): boolean => {
        let done = false;
        attempt(FRONTIER_TECHS.chimera, () => {
            const c = ctxRef.current;
            if (parent1.id === parent2.id) throw new Error('Escolha dois pets diferentes.');
            if (c.gold < CHIMERA_GOLD_COST) throw new Error(`Requer ${CHIMERA_GOLD_COST.toLocaleString()} Ouro.`);
            const res = infusePetBreeding(parent1, parent2, infusion,
                { ...c.industryInventory, liminalFluid: c.backroomsResources.liminalFluid || 0 }, true);
            if (!res.chimericPet) throw new Error(res.message);
            const pet = createChimericPet(parent1, parent2, res.chimericPet);
            const { itemId, amount } = INFUSIONS[infusion];
            if (itemId === 'liminalFluid') moveBackrooms(r => ({ ...r, liminalFluid: Math.max(0, (r.liminalFluid || 0) - amount) }));
            else spendIndustry({ [itemId]: amount });
            ctxRef.current = { ...ctxRef.current, gold: c.gold - CHIMERA_GOLD_COST };
            c.setGold(g => g - CHIMERA_GOLD_COST);
            c.setPets(prev => [...prev.filter(p => p.id !== parent1.id && p.id !== parent2.id), pet]);
            c.addLog(res.message, 'achievement');
            done = true;
        });
        return done;
    }, [attempt, moveBackrooms, spendIndustry]);

    // ── Coliseu ──────────────────────────────────────────────────────────
    const fightColosseum = useCallback((formation: ColosseumFormation) => attempt(FRONTIER_TECHS.colosseum, () => {
        const c = ctxRef.current;
        if (Object.values(formation).some((line: string[]) => line.length > COLOSSEUM_LINE_LIMIT)) {
            throw new Error(`Cada linha comporta até ${COLOSSEUM_LINE_LIMIT} heróis.`);
        }
        const daily = takeEntry('colosseum');
        const rank = stateRef.current.colosseumRank;
        const rival = { id: 'colosseum_rival', stats: { attack: getColosseumOpponentPower(rank) / 1.1 - 1, defense: 1 } };
        const ready = c.heroes.filter(h => h.unlocked && !h.isDead);
        const { report, message } = simulateColosseumBattle(
            formation, { vanguard: [], mid: [rival.id], rear: [] }, [...ready, rival], true
        );
        if (!report) throw new Error(message);
        const gold = report.victory ? getColosseumGold(rank) : 0;
        c.setGlory(g => g + report.gloryPointsGained);
        if (gold > 0) c.setGold(g => g + gold);
        const text = `${message} +${report.gloryPointsGained} Glória${gold > 0 ? `, +${gold.toLocaleString()} Ouro` : ''}.`;
        patch({ daily, colosseumRank: report.victory ? rank + 1 : rank, lastMessage: { mode: 'colosseum', text } });
        c.addLog(text, report.victory ? 'achievement' : 'info');
    }), [attempt, patch, takeEntry]);

    // ── Armada ───────────────────────────────────────────────────────────
    const buildWarship = useCallback((shipClass: FleetShipClass) => attempt(FRONTIER_TECHS.armada, () => {
        const c = ctxRef.current;
        const { armada } = stateRef.current;
        if (armada.length >= MAX_ARMADA_SIZE) throw new Error(`A Armada comporta no máximo ${MAX_ARMADA_SIZE} naves.`);
        const res = buildFleetShip(shipClass, c.industryInventory, true);
        if (!res.ship) throw new Error(res.message);
        const cost = SHIP_COSTS[shipClass];
        spendIndustry({ steel_plate: cost.steel, basic_circuit: cost.circuits, engine_unit: cost.engines });
        patch({ armada: [...armada, res.ship] });
        c.addLog(res.message, 'success');
    }), [attempt, patch, spendIndustry]);

    /** Um herói comanda só uma nave: assumir outra o tira da anterior. */
    const assignAdmiral = useCallback((shipId: string, heroId: string | null) => {
        patch({
            armada: stateRef.current.armada.map(s => s.id === shipId ? { ...s, assignedAdmiralHeroId: heroId }
                : heroId && s.assignedAdmiralHeroId === heroId ? { ...s, assignedAdmiralHeroId: null } : s)
        });
    }, [patch]);

    const startCampaign = useCallback((id: string) => attempt(FRONTIER_TECHS.armada, () => {
        const c = ctxRef.current;
        const campaign = ARMADA_CAMPAIGNS.find(x => x.id === id);
        if (!campaign || stateRef.current.campaign) return;
        if (getArmadaRating(stateRef.current.armada, c.heroes, c.armadaEscort) < campaign.rating) throw new Error(`A campanha exige força ${campaign.rating.toLocaleString()}.`);
        patch({ campaign: { id, startedAt: (c.now ?? Date.now)() } });
        c.addLog(`🚀 A Armada partiu: ${campaign.name}.`, 'action');
    }), [attempt, patch]);

    const claimCampaign = useCallback(() => {
        const c = ctxRef.current;
        const active = stateRef.current.campaign;
        const campaign = ARMADA_CAMPAIGNS.find(x => x.id === active?.id);
        if (!active || !campaign || (c.now ?? Date.now)() - active.startedAt < campaign.seconds * 1000) return;
        patch({ campaign: null });
        c.setGold(g => g + campaign.gold);
        moveBackrooms(r => ({ ...r, voidAlloy: (r.voidAlloy || 0) + campaign.voidAlloy }));
        c.addLog(`🏆 ${campaign.name} vencida! +${campaign.gold.toLocaleString()} Ouro, +${campaign.voidAlloy} Liga do Vazio.`, 'achievement');
    }, [moveBackrooms, patch]);

    return {
        state, hydrate, heroes: ctx.heroes, megTechs: ctx.megTechs, floor: ctx.floor, gold: ctx.gold,
        backroomsResources: ctx.backroomsResources, industryInventory: ctx.industryInventory,
        armadaEscort: ctx.armadaEscort ?? 1,
        startDeepDive, actDeepDive, infusePets, fightColosseum, buildWarship, assignAdmiral, startCampaign, claimCampaign
    };
}

export type MegFrontier = ReturnType<typeof useMegFrontier>;
