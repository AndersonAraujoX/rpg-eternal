import { useCallback, useEffect, useRef, useState } from 'react';
import type { Building, LogEntry, MarketTrendType, Resources, Tower } from '../engine/types';
import { POTIONS } from '../engine/types';
import {
    claimAriaMission, generateAriaMission, updateAriaMissionsProgress,
    type AriaMission, type AriaMissionRewards, type MissionCategory
} from '../engine/ariaMissions';
import { getProgressionStage } from '../engine/ariaAdvisor';
import { getTransitionBoss, type BackroomsExplorer } from '../engine/backrooms';
import { FEATURES_LIST, getProgressionNodeById, type GameStateForUnlocks } from '../engine/features';
import { SEDATIVE_ITEM_ID } from '../engine/containmentBreach';
import { getBuildingUpgradeCost, getTrendEconomyEffects } from '../engine/marketDynamics';

/** Segundos online sem vencer chefe nem andar até Aria considerar o jogador travado (3 tentativas de chefe) */
export const STALL_SECONDS = 180;
/** Intervalo mínimo entre dois contratos, para que não virem fonte de renda */
export const OFFER_COOLDOWN_SECONDS = 600;
export const CONTRACT_BASE_SECONDS = 1800;
export const CONTRACT_SECONDS_PER_KILL = 120;
/** Contratos guardados ao mesmo tempo; no máximo um deles em andamento */
export const MAX_CONTRACTS = 3;
const MAX_STEP = 10;
const HEROIC_KILLS = 8;
const SUPPORT_STARLIGHT = 3;
const PERCENT_PER_ROOM = 20;
const MAX_CONTRACT_SECONDS = CONTRACT_BASE_SECONDS + CONTRACT_SECONDS_PER_KILL * 1000;

/** Categorias que o jogo informa por `trackProgress`; as demais o hook mede sozinho pelo estado. */
const EVENT_CATEGORIES: MissionCategory[] = ['boss_hunt', 'alchemical_synthesis', 'cosmic_trade'];
const CATEGORIES: MissionCategory[] = [...EVENT_CATEGORIES, 'industry_quota', 'backrooms_recon'];
/** Itens que entram no estoque industrial sem serem produzidos por máquinas */
const NOT_PRODUCED = ['gold', SEDATIVE_ITEM_ID];

export type ContractTracker = 'event' | 'production' | 'rooms' | 'building';

export interface AriaContract extends AriaMission {
    /** Fonte única de progresso deste contrato */
    tracker: ContractTracker;
    /** Só em `boss_hunt`: frente em que o abate conta */
    front: 'arena' | 'tower' | '';
    /** Só em `building`: edifício a construir */
    buildingId: string;
    /** Só em `rooms`: salas já mapeadas ao aceitar */
    baseline: number;
    /** Próximo sistema que o contrato ajuda a abrir */
    targetName: string;
    targetIcon: string;
    /** Destino da navegação da sidebar; vazio volta à arena */
    targetModal: string;
    actionLabel: string;
    expiresAtClock: number;
}

export interface AriaMissionsState {
    contracts: AriaContract[];
    /** Segundos online; prazos não correm com o jogo fechado */
    clock: number;
    lastAdvanceClock: number;
    nextOfferClock: number;
    issuedCount: number;
    completedCount: number;
}

export const INITIAL_ARIA_MISSIONS_STATE: AriaMissionsState = {
    contracts: [],
    clock: 0,
    lastAdvanceClock: 0,
    nextOfferClock: 0,
    issuedCount: 0,
    completedCount: 0
};

export interface AriaMissionsContext {
    bossLevel: number;
    tower: Tower;
    voidAscensions: number;
    buildings: Building[];
    outerSpaceUnlocked: boolean;
    marketTrendType: MarketTrendType;
    gold: number;
    resources: Resources;
    backroomsUnlockedTechs: string[];
    backroomsFloor: number;
    backroomsFloorProgress: number;
    backroomsExplorers: BackroomsExplorer[];
    industryInventory: Record<string, number>;
    setGold: React.Dispatch<React.SetStateAction<number>>;
    setSouls: React.Dispatch<React.SetStateAction<number>>;
    setStarlight: React.Dispatch<React.SetStateAction<number>>;
    /** Quando presente, aplica o bônus do Observatório Celestial */
    gainStarlight?: (amount: number) => void;
    addLog: (message: string, type?: LogEntry['type']) => void;
}

// ── Hidratação ───────────────────────────────────────────────────────────

const toCount = (value: unknown, fallback = 0): number =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;

const toText = (value: unknown): string => (typeof value === 'string' ? value : '');

const TRACKERS: ContractTracker[] = ['event', 'production', 'rooms', 'building'];

const hydrateContract = (saved: unknown, clock: number): AriaContract | null => {
    if (!saved || typeof saved !== 'object') return null;
    const raw = saved as Partial<AriaContract>;
    const required = toCount(raw.objective?.required);
    if (!raw.id || typeof raw.id !== 'string' || raw.claimed || required <= 0) return null;
    if (!CATEGORIES.includes(raw.category as MissionCategory) || !TRACKERS.includes(raw.tracker as ContractTracker)) return null;
    const category = raw.category as MissionCategory;
    const current = Math.min(required, toCount(raw.objective?.current));
    const completed = current >= required;
    const souls = toCount(raw.rewards?.souls);
    return {
        id: raw.id,
        title: toText(raw.title),
        narrativeBriefing: toText(raw.narrativeBriefing),
        category,
        difficulty: raw.difficulty === 'heroic' ? 'heroic' : 'normal',
        objective: {
            type: category,
            targetDescription: toText(raw.objective?.targetDescription),
            current, required, completed
        },
        rewards: {
            gold: toCount(raw.rewards?.gold),
            starlight: toCount(raw.rewards?.starlight),
            ...(souls > 0 ? { souls } : {})
        },
        completed,
        claimed: false,
        tracker: raw.tracker as ContractTracker,
        front: raw.front === 'arena' || raw.front === 'tower' ? raw.front : '',
        buildingId: toText(raw.buildingId),
        baseline: toCount(raw.baseline),
        targetName: toText(raw.targetName),
        targetIcon: toText(raw.targetIcon),
        targetModal: toText(raw.targetModal),
        actionLabel: toText(raw.actionLabel) || 'Ir',
        expiresAtClock: Math.min(toCount(raw.expiresAtClock), clock + MAX_CONTRACT_SECONDS)
    };
};

/** Aceita saves antigos ou corrompidos: campo inválido volta ao inicial e contrato inválido é descartado. */
export const hydrateAriaMissionsState = (saved: unknown): AriaMissionsState => {
    if (!saved || typeof saved !== 'object') return INITIAL_ARIA_MISSIONS_STATE;
    const raw = saved as Partial<AriaMissionsState>;
    const clock = toCount(raw.clock);
    const seen = new Set<string>();
    let hasActive = false;
    const contracts = (Array.isArray(raw.contracts) ? raw.contracts : [])
        .map(c => hydrateContract(c, clock))
        .filter((c): c is AriaContract => {
            if (!c || seen.has(c.id) || (!c.completed && hasActive)) return false;
            seen.add(c.id);
            if (!c.completed) hasActive = true;
            return true;
        })
        .slice(0, MAX_CONTRACTS);
    return {
        contracts,
        clock,
        lastAdvanceClock: Math.min(clock, toCount(raw.lastAdvanceClock, clock)),
        nextOfferClock: Math.min(clock + OFFER_COOLDOWN_SECONDS, toCount(raw.nextOfferClock)),
        issuedCount: toCount(raw.issuedCount),
        completedCount: toCount(raw.completedCount)
    };
};

// ── Próximo sistema ──────────────────────────────────────────────────────

export interface AriaNextSystem {
    id: string;
    name: string;
    icon: string;
    requirement: string;
    /** `build`: requisito cumprido, falta erguer o edifício. `gate`: falta nível de chefe ou andar. */
    step: 'build' | 'gate';
    building?: Building;
    goal: number;
    /** Frentes que, sozinhas, abrem o sistema */
    fronts: ('arena' | 'tower')[];
}

const highestFloorOf = (ctx: AriaMissionsContext): number => ctx.tower.maxFloor || 1;

const toUnlockState = (ctx: AriaMissionsContext): GameStateForUnlocks => ({
    bossLevel: ctx.bossLevel,
    highestFloor: highestFloorOf(ctx),
    voidAscensions: ctx.voidAscensions,
    buildings: ctx.buildings,
    outerSpaceUnlocked: ctx.outerSpaceUnlocked,
    riftsUnlocked: ctx.backroomsUnlockedTechs.includes('rift_tech'),
    backroomsUnlockedTechs: ctx.backroomsUnlockedTechs,
    backroomsFloor: ctx.backroomsFloor
});

/** A Indústria não está em FEATURES_LIST: a Vila só mostra o edifício a partir do Andar 50. */
const INDUSTRY_FLOOR = 50;
const industryNode = getProgressionNodeById('industry');
const SYSTEMS: Pick<typeof FEATURES_LIST[number], 'id' | 'name' | 'icon' | 'unlockRequirementText' | 'checkUnlocked' | 'getProgress'>[] = [
    ...FEATURES_LIST,
    {
        id: 'industry',
        name: industryNode?.name ?? 'Indústria',
        icon: industryNode?.icon ?? '🏭',
        unlockRequirementText: `Backrooms + Andar ${INDUSTRY_FLOOR} na Torre`,
        checkUnlocked: state => state.highestFloor >= INDUSTRY_FLOOR
            && (getProgressionNodeById('backroom')?.checkUnlocked(state) ?? false),
        getProgress: state => ({
            current: Math.min(INDUSTRY_FLOOR, state.highestFloor), max: INDUSTRY_FLOOR,
            percentage: Math.min(100, Math.floor((state.highestFloor / INDUSTRY_FLOOR) * 100))
        })
    }
];

const costOf = (building: Building, ctx: AriaMissionsContext): number =>
    getBuildingUpgradeCost(building.cost, getTrendEconomyEffects(ctx.marketTrendType).buildingCostMult);

const levelFor = (front: 'arena' | 'tower', ctx: AriaMissionsContext): number =>
    front === 'arena' ? ctx.bossLevel : highestFloorOf(ctx);

/**
 * Sistema mais próximo de ser aberto. Edifício já pagável vem primeiro; depois, o requisito
 * de chefe/andar mais perto. Sistemas presos à Ascensão do Vazio ficam de fora: Aria não
 * empurra ninguém a reiniciar o próprio progresso.
 */
export const findNextSystem = (ctx: AriaMissionsContext): AriaNextSystem | null => {
    const state = toUnlockState(ctx);
    const hasTownHall = ctx.buildings.some(b => b.id === 'town_hall' && b.level > 0);
    const builds: AriaNextSystem[] = [];
    const gates: AriaNextSystem[] = [];

    for (const system of SYSTEMS) {
        const building = ctx.buildings.find(b => b.id === (system.id === 'town' ? 'town_hall' : system.id));
        if (building && building.level > 0) continue;
        const base = { id: system.id, name: system.name, icon: system.icon, requirement: system.unlockRequirementText };
        if (system.checkUnlocked(state)) {
            // Sem a Prefeitura a Vila não abre o modo construção
            const canBuild = building && (system.id === 'town' || hasTownHall) && ctx.gold >= costOf(building, ctx);
            if (canBuild) builds.push({ ...base, step: 'build', building, goal: 1, fronts: [] });
            continue;
        }
        const goal = system.getProgress(state).max;
        const fronts = (['arena', 'tower'] as const).filter(front => system.checkUnlocked({
            ...state,
            ...(front === 'arena' ? { bossLevel: goal } : { highestFloor: goal })
        }));
        if (fronts.length > 0) gates.push({ ...base, step: 'gate', goal, fronts });
    }

    const missing = (s: AriaNextSystem) => Math.min(...s.fronts.map(f => s.goal - levelFor(f, ctx)));
    builds.sort((a, b) => costOf(a.building!, ctx) - costOf(b.building!, ctx));
    gates.sort((a, b) => missing(a) - missing(b));
    return builds[0] ?? gates[0] ?? null;
};

// ── Emissão de contratos ─────────────────────────────────────────────────

type ContractPlan = Pick<AriaContract, 'category' | 'tracker' | 'targetModal' | 'actionLabel'> & {
    title: string;
    description: string | ((required: number) => string);
    /** Quantidade fixa, ou teto aplicado à quantidade sorteada pelo motor */
    required?: number;
    maxRequired?: number;
    front?: 'arena' | 'tower';
    buildingId?: string;
    baseline?: number;
    support?: boolean;
};

const exploredRooms = (ctx: AriaMissionsContext): number =>
    ((ctx.backroomsFloor - 1) * 100 + ctx.backroomsFloorProgress) / PERCENT_PER_ROOM;

/** Contratos de apoio que o jogador consegue cumprir agora com o que já possui. */
const getSupportPlans = (ctx: AriaMissionsContext, productionPerSecond: number): ContractPlan[] => {
    const plans: ContractPlan[] = [];
    const hasBuilding = (id: string) => ctx.buildings.some(b => b.id === id && b.level > 0);

    const canExplore = hasBuilding('backrooms_manager')
        && ctx.backroomsExplorers.some(e => e.status !== 'lost')
        && getTransitionBoss(ctx.backroomsFloor) === null; // o chefe de transição congela o avanço
    if (canExplore) plans.push({
        category: 'backrooms_recon', tracker: 'rooms', support: true, baseline: exploredRooms(ctx),
        title: 'Mapeamento de Salas Liminares',
        description: n => `Mapeie ${n} salas das Backrooms (cada uma vale ${PERCENT_PER_ROOM}% de um andar).`,
        targetModal: 'backrooms', actionLabel: 'Abrir Backrooms'
    });

    const producible = Math.floor(productionPerSecond * CONTRACT_BASE_SECONDS / 3);
    if (hasBuilding('industry') && producible >= 1) plans.push({
        category: 'industry_quota', tracker: 'production', support: true, maxRequired: producible,
        title: 'Cota de Produção Estratégica',
        description: n => `Produza ${n} itens nas linhas da Indústria.`,
        targetModal: 'industry', actionLabel: 'Abrir Indústria'
    });

    const brewable = Math.max(...POTIONS.map(p => Math.min(
        ...p.cost.map(c => Math.floor((ctx.resources[c.type as keyof Resources] || 0) / c.amount))
    )));
    if (hasBuilding('alchemy_lab') && brewable >= 1) plans.push({
        category: 'alchemical_synthesis', tracker: 'event', support: true, maxRequired: Math.min(3, brewable),
        title: 'Transmutação Catalítica',
        description: n => `Destile ${n} poção(ões) no Laboratório de Alquimia da Vila.`,
        targetModal: 'town', actionLabel: 'Ir ao Laboratório'
    });

    const ore = Math.max(ctx.resources.copper || 0, ctx.resources.iron || 0);
    if (ore >= 20) plans.push({
        category: 'cosmic_trade', tracker: 'event', support: true, required: Math.min(200, Math.floor(ore / 2)),
        title: 'Arbitragem de Minérios',
        description: n => `Venda ${n} minérios de Cobre ou Ferro no Mercado.`,
        targetModal: 'market', actionLabel: 'Abrir Mercado'
    });
    return plans;
};

const planHunt = (front: 'arena' | 'tower', goal: number, ctx: AriaMissionsContext): ContractPlan => {
    // Após a Ascensão da Torre, o andar atual recomeça abaixo do recorde
    const from = front === 'arena' ? ctx.bossLevel : Math.min(ctx.tower.floor || 1, highestFloorOf(ctx));
    const required = goal - from;
    return front === 'arena'
        ? {
            category: 'boss_hunt', tracker: 'event', front, required,
            title: 'Caçada na Arena',
            description: `Derrote ${required} chefe(s) na Arena, fora da Torre, rumo ao Chefe Nv. ${goal}.`,
            targetModal: ctx.tower.active ? 'tower' : '',
            actionLabel: ctx.tower.active ? 'Recuar da Torre' : 'Voltar à Arena'
        }
        : {
            category: 'boss_hunt', tracker: 'event', front, required,
            title: 'Escalada da Torre',
            description: `Vença ${required} andar(es) da Torre rumo ao Andar ${goal}.`,
            targetModal: 'tower', actionLabel: 'Abrir Torre'
        };
};

const choosePlan = (
    target: AriaNextSystem, ctx: AriaMissionsContext, productionPerSecond: number, turn: number
): ContractPlan => {
    if (target.building) return {
        category: 'cosmic_trade', tracker: 'building', buildingId: target.building.id, required: 1,
        title: `Fundação: ${target.building.name}`,
        description: `Construa ${target.building.name} na Vila (${costOf(target.building, ctx).toLocaleString('pt-BR')} de Ouro).`,
        targetModal: 'town', actionLabel: 'Ir para a Vila'
    };

    // Chefe e andar de mesmo número têm os mesmos atributos: o recorde de uma frente é alcançável na outra
    const proven = target.fronts
        .map(front => ({ front, ceiling: levelFor(front === 'arena' ? 'tower' : 'arena', ctx), level: levelFor(front, ctx) }))
        .filter(f => f.ceiling > f.level)
        .sort((a, b) => (b.ceiling - b.level) - (a.ceiling - a.level))[0];
    if (proven) return planHunt(proven.front, Math.min(target.goal, proven.ceiling, proven.level + MAX_STEP), ctx);

    // As duas frentes bateram no teto: alterna reforço por outros sistemas com um único abate.
    // O dano ao chefe se acumula entre tentativas, então um abate é sempre possível.
    const front = target.fronts.reduce((a, b) => (levelFor(b, ctx) > levelFor(a, ctx) ? b : a));
    const options = [...getSupportPlans(ctx, productionPerSecond), planHunt(front, levelFor(front, ctx) + 1, ctx)];
    return options[turn % options.length];
};

/** Monta o contrato que leva ao próximo sistema, ou `null` quando não resta sistema a abrir. */
export const createAriaContract = (
    ctx: AriaMissionsContext, clock: number, turn = 0, productionPerSecond = 0, rng: () => number = Math.random
): AriaContract | null => {
    const target = findNextSystem(ctx);
    if (!target) return null;
    const plan = choosePlan(target, ctx, productionPerSecond, turn);
    const difficulty = plan.category === 'boss_hunt' && (plan.required ?? 0) >= HEROIC_KILLS ? 'heroic' : 'normal';
    const mission = generateAriaMission({
        stage: getProgressionStage(toUnlockState(ctx)),
        highestFloor: highestFloorOf(ctx),
        unlockedFeatures: {}
    }, plan.category, difficulty, rng);

    const required = plan.required ?? Math.min(plan.maxRequired ?? Infinity, mission.objective.required);
    const { souls } = mission.rewards;
    // Marcas do Caos não têm carteira no jogo: só entram recompensas que o jogador de fato recebe
    const rewards: AriaMissionRewards = {
        gold: target.building ? Math.min(mission.rewards.gold, costOf(target.building, ctx)) : mission.rewards.gold,
        starlight: plan.support ? SUPPORT_STARLIGHT : mission.rewards.starlight,
        ...(souls ? { souls } : {})
    };
    return {
        ...mission,
        title: plan.title,
        narrativeBriefing: target.building
            ? `O requisito de ${target.name} já foi cumprido. Só falta erguer o edifício!`
            : `Percebi que o avanço parou. Este contrato aproxima você de: ${target.name} (${target.requirement}).`,
        objective: {
            ...mission.objective,
            required,
            targetDescription: typeof plan.description === 'string' ? plan.description : plan.description(required)
        },
        rewards,
        tracker: plan.tracker,
        front: plan.front ?? '',
        buildingId: plan.buildingId ?? '',
        baseline: plan.baseline ?? 0,
        targetName: target.name,
        targetIcon: target.icon,
        targetModal: plan.targetModal,
        actionLabel: plan.actionLabel,
        expiresAtClock: clock + CONTRACT_BASE_SECONDS
            + (plan.category === 'boss_hunt' ? CONTRACT_SECONDS_PER_KILL * required : 0)
    };
};

interface Sample {
    bossLevel: number;
    maxFloor: number;
    floor: number;
    inventory: Record<string, number>;
}

const takeSample = (ctx: AriaMissionsContext): Sample => ({
    bossLevel: ctx.bossLevel,
    maxFloor: highestFloorOf(ctx),
    floor: ctx.tower.floor,
    inventory: ctx.industryInventory
});

const producedSince = (before: Record<string, number>, after: Record<string, number>): number =>
    before === after ? 0 : Object.entries(after).reduce((sum, [id, amount]) =>
        NOT_PRODUCED.includes(id) ? sum : sum + Math.max(0, amount - (before[id] || 0)), 0);

/** Média móvel de ~50s da produção industrial */
const PRODUCTION_DECAY = 0.98;

/**
 * Contratos da Aria: observa o jogo, percebe quando o jogador trava e oferece um objetivo
 * possível que o aproxima do próximo sistema.
 */
export function useAriaMissions(ctx: AriaMissionsContext) {
    const [state, setState] = useState<AriaMissionsState>(INITIAL_ARIA_MISSIONS_STATE);
    const stateRef = useRef(state);
    const ctxRef = useRef(ctx);
    useEffect(() => { ctxRef.current = ctx; });
    const sampleRef = useRef<Sample | null>(null);
    const productionRef = useRef(0);

    // A ref é a fonte de verdade: dois cliques no mesmo render não resgatam duas vezes.
    const commit = useCallback((next: AriaMissionsState) => {
        stateRef.current = next;
        setState(next);
    }, []);

    const hydrate = useCallback((saved: unknown) => {
        sampleRef.current = null;
        commit(hydrateAriaMissionsState(saved));
    }, [commit]);

    const advance = useCallback((contracts: AriaContract[], id: string, amount: number): AriaContract[] =>
        contracts.map(c => {
            if (c.id !== id || c.completed) return c;
            const next = updateAriaMissionsProgress([c], c.category, amount)[0] as AriaContract;
            if (next.completed) ctxRef.current.addLog(`📜 Contrato cumprido: ${c.title}! Resgate a recompensa com a Ella.`, 'success');
            return next;
        }), []);

    /**
     * Informa um evento do jogo: `boss_hunt` (abates), `alchemical_synthesis` (poções) e
     * `cosmic_trade` (minérios vendidos). Produção industrial e Backrooms são medidas pelo
     * estado, e por isso ignoradas aqui: cada contrato tem uma só fonte de progresso.
     */
    const trackProgress = useCallback((category: MissionCategory, amount: number = 1) => {
        if (!Number.isFinite(amount) || amount <= 0) return;
        const s = stateRef.current;
        const active = s.contracts.find(c => !c.completed && c.tracker === 'event' && c.category === category);
        if (!active) return;
        const front = ctxRef.current.tower.active ? 'tower' : 'arena';
        if (active.front && active.front !== front) return;
        commit({ ...s, contracts: advance(s.contracts, active.id, amount) });
    }, [advance, commit]);

    const claim = useCallback((contractId: string) => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const contract = s.contracts.find(x => x.id === contractId);
        if (!contract || !contract.completed || contract.claimed) return;
        const { rewardsClaimed } = claimAriaMission(contract);
        commit({
            ...s,
            contracts: s.contracts.filter(x => x.id !== contractId),
            completedCount: s.completedCount + 1
        });
        const { gold, starlight, souls = 0 } = rewardsClaimed;
        if (gold > 0) c.setGold(g => g + gold);
        if (starlight > 0) {
            if (c.gainStarlight) c.gainStarlight(starlight);
            else c.setStarlight(v => v + starlight);
        }
        if (souls > 0) c.setSouls(v => v + souls);
        c.addLog(
            `🧝‍♀️ Contrato resgatado: +${gold.toLocaleString('pt-BR')} Ouro, +${starlight} Luz Estelar${souls > 0 ? `, +${souls} Almas` : ''}.`,
            'achievement'
        );
    }, [commit]);

    /** Desiste do contrato em andamento; o intervalo entre ofertas continua valendo. */
    const abandon = useCallback((contractId: string) => {
        const s = stateRef.current;
        if (!s.contracts.some(c => c.id === contractId && !c.completed)) return;
        commit({ ...s, contracts: s.contracts.filter(c => c.id !== contractId) });
    }, [commit]);

    const tick = useCallback(() => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const clock = s.clock + 1;
        const now = takeSample(c);
        const before = sampleRef.current ?? now;
        sampleRef.current = now;

        const produced = producedSince(before.inventory, now.inventory);
        productionRef.current = productionRef.current * PRODUCTION_DECAY + produced;

        // Renascer ou ascender também conta: a queda de nível abre um ciclo novo, não é travamento
        const moved = now.bossLevel !== before.bossLevel || now.floor !== before.floor || now.maxFloor !== before.maxFloor;
        const lastAdvanceClock = moved ? clock : s.lastAdvanceClock;

        let contracts = s.contracts;
        const active = contracts.find(x => !x.completed);
        if (active) {
            let gained = 0;
            if (active.tracker === 'production') gained = produced;
            else if (active.tracker === 'rooms') gained = exploredRooms(c) - active.baseline - active.objective.current;
            else if (active.tracker === 'building') gained = c.buildings.some(b => b.id === active.buildingId && b.level > 0) ? 1 : 0;
            if (gained > 0) contracts = advance(contracts, active.id, gained);
            if (clock >= active.expiresAtClock && contracts.some(x => x.id === active.id && !x.completed)) {
                contracts = contracts.filter(x => x.id !== active.id);
                c.addLog(`⌛ O contrato "${active.title}" expirou. Ella preparará outro se você continuar travado.`, 'info');
            }
        }

        const next: AriaMissionsState = { ...s, clock, contracts, lastAdvanceClock };
        const canOffer = clock - lastAdvanceClock >= STALL_SECONDS
            && clock >= s.nextOfferClock
            && contracts.length < MAX_CONTRACTS
            && contracts.every(x => x.completed);
        if (canOffer) {
            const contract = createAriaContract(c, clock, s.issuedCount, productionRef.current * (1 - PRODUCTION_DECAY));
            if (contract) {
                next.contracts = [...contracts, contract];
                next.issuedCount = s.issuedCount + 1;
                next.nextOfferClock = clock + OFFER_COOLDOWN_SECONDS;
                c.addLog(`🧝‍♀️ Ella tem um contrato para você: ${contract.title} (rumo a ${contract.targetName}).`, 'info');
            }
        }
        commit(next);
    }, [advance, commit]);

    useEffect(() => {
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
    }, [tick]);

    return {
        state,
        hydrate,
        trackProgress,
        claim,
        abandon,
        isStalled: state.clock - state.lastAdvanceClock >= STALL_SECONDS,
        nextSystem: findNextSystem(ctx)
    };
}

export type AriaMissions = ReturnType<typeof useAriaMissions>;
