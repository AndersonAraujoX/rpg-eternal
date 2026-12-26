import { useCallback, useMemo, useRef, useState } from 'react';
import type React from 'react';
import {
    DEFAULT_AUCTIONS,
    bidOnAuction,
    claimSmugglingConvoy,
    dispatchSmugglingConvoy,
    type BlackMarketAuctionItem,
    type SmugglingConvoy
} from '../engine/liminalInnovations';
import type { BackroomsResources } from '../engine/backrooms';
import type { LogEntry } from '../engine/types';

export const BLACK_MARKET_TECH_ID = 'tech_black_market';

export interface ConvoyRouteDefinition {
    id: string;
    name: string;
    riskLevel: 'low' | 'medium' | 'high';
    cargoRequired: Record<string, number>;
    rewardChaosMarks: number;
    rewardGold: number;
    durationSeconds: number;
}

export const DEFAULT_CONVOY_ROUTES: ConvoyRouteDefinition[] = [
    {
        id: 'route_scrap_courier',
        name: 'Corredor de Sucata',
        riskLevel: 'low',
        cargoRequired: { scrap: 25 },
        rewardChaosMarks: 10,
        rewardGold: 1500,
        durationSeconds: 30
    },
    {
        id: 'route_almond_express',
        name: 'Expresso Água de Amêndoa',
        riskLevel: 'medium',
        cargoRequired: { almondWater: 3, scrap: 15 },
        rewardChaosMarks: 25,
        rewardGold: 4000,
        durationSeconds: 60
    },
    {
        id: 'route_void_contraband',
        name: 'Fenda do Contrabando do Vazio',
        riskLevel: 'high',
        cargoRequired: { anomalyParts: 2, liminalFluid: 1 },
        rewardChaosMarks: 60,
        rewardGold: 10000,
        durationSeconds: 120
    }
];

export interface LiminalMarketState {
    auctions: BlackMarketAuctionItem[];
    convoys: SmugglingConvoy[];
    wonAuctionIds: string[];
    chaosMarks: number;
    totalConvoysCompleted: number;
    totalConvoysIntercepted: number;
    guildDefenseBonus: number;
}

export interface LiminalMarketActionResult {
    success: boolean;
    message: string;
}

export interface LiminalMarketClaimResult extends LiminalMarketActionResult {
    gainedChaosMarks: number;
    gainedGold: number;
    intercepted: boolean;
    defenseBonus: number;
}

export interface GuildMarketRewards {
    chaosMarks: number;
    gold: number;
    defenseBonus: number;
}

export interface LiminalMarketContext {
    gold?: number;
    setGold?: React.Dispatch<React.SetStateAction<number>>;
    unlockedTechs?: string[];
    backroomsResources?: BackroomsResources;
    setBackroomsResources?: React.Dispatch<React.SetStateAction<BackroomsResources>>;
    onDeliverGuildRewards?: (rewards: GuildMarketRewards) => void;
    addLog?: (message: string, type?: LogEntry['type']) => void;
}

export interface LiminalMarketHook {
    state: LiminalMarketState;
    isBlackMarketUnlocked: boolean;
    convoyRoutes: ConvoyRouteDefinition[];
    placeBid: (auctionId: string, bidAmount: number) => LiminalMarketActionResult;
    dispatchConvoy: (routeId: string) => LiminalMarketActionResult;
    claimConvoy: (convoyId: string, rng?: () => number) => LiminalMarketClaimResult;
    tick: (deltaSeconds?: number, now?: number) => void;
    hydrate: (saved: unknown) => void;
}

const cloneDefaultAuctions = (): BlackMarketAuctionItem[] =>
    DEFAULT_AUCTIONS.map(item => ({ ...item }));

export const INITIAL_LIMINAL_MARKET_STATE: LiminalMarketState = {
    auctions: cloneDefaultAuctions(),
    convoys: [],
    wonAuctionIds: [],
    chaosMarks: 0,
    totalConvoysCompleted: 0,
    totalConvoysIntercepted: 0,
    guildDefenseBonus: 0
};

export const calculateGuildDefenseBonus = (
    wonAuctionIds: string[],
    totalConvoysCompleted: number
): number => {
    const auctionBonus = wonAuctionIds.length * 0.05;
    const convoyBonus = Math.min(0.25, totalConvoysCompleted * 0.01);
    return Number((auctionBonus + convoyBonus).toFixed(4));
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const asNonNegativeNumber = (value: unknown, fallback = 0): number =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;

const asNonNegativeInt = (value: unknown, fallback = 0): number =>
    Math.floor(asNonNegativeNumber(value, fallback));

const VALID_RARITIES = new Set(['rare', 'epic', 'legendary', 'anomalous']);
const VALID_CURRENCIES = new Set(['gold', 'chaos_marks', 'void_alloy']);
const VALID_BIDDERS = new Set(['player', 'npc']);
const VALID_RISK_LEVELS = new Set(['low', 'medium', 'high']);

const isAuctionItem = (value: unknown): value is BlackMarketAuctionItem =>
    isRecord(value)
    && typeof value.id === 'string'
    && typeof value.name === 'string'
    && VALID_RARITIES.has(value.rarity as string)
    && typeof value.icon === 'string'
    && typeof value.description === 'string'
    && Number.isFinite(value.startingBid)
    && Number.isFinite(value.currentBid)
    && VALID_BIDDERS.has(value.highestBidder as string)
    && VALID_CURRENCIES.has(value.currency as string)
    && Number.isFinite(value.timeLeftSeconds)
    && typeof value.isWon === 'boolean';

const isSmugglingConvoy = (value: unknown): value is SmugglingConvoy =>
    isRecord(value)
    && typeof value.id === 'string'
    && typeof value.name === 'string'
    && VALID_RISK_LEVELS.has(value.riskLevel as string)
    && isRecord(value.cargoRequired)
    && Number.isFinite(value.rewardChaosMarks)
    && Number.isFinite(value.rewardGold)
    && Number.isFinite(value.durationSeconds)
    && Number.isFinite(value.dispatchedAt)
    && typeof value.completed === 'boolean'
    && typeof value.intercepted === 'boolean';

/** Hidratação tolerante a saves nulos, antigos ou corrompidos. */
export const hydrateLiminalMarketState = (saved: unknown): LiminalMarketState => {
    if (!isRecord(saved)) {
        return {
            ...INITIAL_LIMINAL_MARKET_STATE,
            auctions: cloneDefaultAuctions(),
            convoys: [],
            wonAuctionIds: []
        };
    }

    const auctions = Array.isArray(saved.auctions) && saved.auctions.length > 0
        ? saved.auctions.filter(isAuctionItem).map(a => ({ ...a }))
        : cloneDefaultAuctions();

    const convoys = Array.isArray(saved.convoys)
        ? saved.convoys.filter(isSmugglingConvoy).map(c => ({ ...c, cargoRequired: { ...c.cargoRequired } }))
        : [];

    const wonAuctionIds = Array.isArray(saved.wonAuctionIds)
        ? saved.wonAuctionIds.filter((id): id is string => typeof id === 'string')
        : [];

    const chaosMarks = asNonNegativeInt(saved.chaosMarks, 0);
    const totalConvoysCompleted = asNonNegativeInt(saved.totalConvoysCompleted, 0);
    const totalConvoysIntercepted = asNonNegativeInt(saved.totalConvoysIntercepted, 0);
    const computedBonus = calculateGuildDefenseBonus(wonAuctionIds, totalConvoysCompleted);
    const guildDefenseBonus = asNonNegativeNumber(saved.guildDefenseBonus, computedBonus);

    return {
        auctions: auctions.length > 0 ? auctions : cloneDefaultAuctions(),
        convoys,
        wonAuctionIds,
        chaosMarks,
        totalConvoysCompleted,
        totalConvoysIntercepted,
        guildDefenseBonus
    };
};

const toInventoryRecord = (res?: BackroomsResources): Record<string, number> => ({
    scrap: res?.scrap ?? 0,
    almondWater: res?.almondWater ?? 0,
    anomalyParts: res?.anomalyParts ?? 0,
    liminalFluid: res?.liminalFluid ?? 0,
    voidAlloy: res?.voidAlloy ?? 0
});

/** Avança o cronômetro dos leilões e identifica leilões vencidos pelo jogador. */
export const tickLiminalMarket = (
    state: LiminalMarketState,
    deltaSeconds: number
): { nextState: LiminalMarketState; newlyWonAuctions: BlackMarketAuctionItem[] } => {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
        return { nextState: state, newlyWonAuctions: [] };
    }

    const newlyWonAuctions: BlackMarketAuctionItem[] = [];
    let wonAuctionIds = state.wonAuctionIds;
    let changed = false;

    const auctions = state.auctions.map(auction => {
        if (auction.isWon || auction.timeLeftSeconds <= 0) {
            return auction;
        }
        changed = true;
        const nextTime = Math.max(0, auction.timeLeftSeconds - deltaSeconds);
        if (nextTime === 0 && auction.highestBidder === 'player') {
            const wonItem: BlackMarketAuctionItem = {
                ...auction,
                timeLeftSeconds: 0,
                isWon: true
            };
            newlyWonAuctions.push(wonItem);
            if (!wonAuctionIds.includes(auction.id)) {
                wonAuctionIds = [...wonAuctionIds, auction.id];
            }
            return wonItem;
        }
        return { ...auction, timeLeftSeconds: nextTime };
    });

    if (!changed) {
        return { nextState: state, newlyWonAuctions: [] };
    }

    const guildDefenseBonus = newlyWonAuctions.length > 0
        ? calculateGuildDefenseBonus(wonAuctionIds, state.totalConvoysCompleted)
        : state.guildDefenseBonus;

    return {
        nextState: {
            ...state,
            auctions,
            wonAuctionIds,
            guildDefenseBonus
        },
        newlyWonAuctions
    };
};

export const useLiminalMarket = (ctx: LiminalMarketContext = {}): LiminalMarketHook => {
    const [state, setState] = useState<LiminalMarketState>(() => ({
        ...INITIAL_LIMINAL_MARKET_STATE,
        auctions: cloneDefaultAuctions()
    }));

    const ctxRef = useRef(ctx);
    ctxRef.current = ctx;

    const stateRef = useRef(state);
    stateRef.current = state;

    const isBlackMarketUnlocked = useMemo(
        () => (ctx.unlockedTechs ?? []).includes(BLACK_MARKET_TECH_ID),
        [ctx.unlockedTechs]
    );

    const placeBid = useCallback((auctionId: string, bidAmount: number): LiminalMarketActionResult => {
        const currentCtx = ctxRef.current;
        const unlocked = (currentCtx.unlockedTechs ?? []).includes(BLACK_MARKET_TECH_ID);
        const currentState = stateRef.current;
        const auction = currentState.auctions.find(a => a.id === auctionId);

        if (!auction) {
            return { success: false, message: '❌ Leilão não encontrado.' };
        }

        if (!Number.isFinite(bidAmount) || bidAmount <= 0) {
            return { success: false, message: '❌ Valor de lance inválido.' };
        }

        const funds = auction.currency === 'chaos_marks'
            ? currentState.chaosMarks
            : auction.currency === 'void_alloy'
                ? (currentCtx.backroomsResources?.voidAlloy ?? 0)
                : (currentCtx.gold ?? 0);

        const result = bidOnAuction(auction, bidAmount, funds, unlocked);
        if (!result.success) {
            return { success: false, message: result.message };
        }

        const spent = funds - result.remainingFunds;

        if (auction.currency === 'gold' && currentCtx.setGold) {
            currentCtx.setGold(prev => Math.max(0, prev - spent));
        } else if (auction.currency === 'void_alloy' && currentCtx.setBackroomsResources) {
            currentCtx.setBackroomsResources(prev => ({
                ...prev,
                voidAlloy: Math.max(0, (prev.voidAlloy ?? 0) - spent)
            }));
        }

        const nextState: LiminalMarketState = {
            ...currentState,
            chaosMarks: auction.currency === 'chaos_marks'
                ? Math.max(0, currentState.chaosMarks - spent)
                : currentState.chaosMarks,
            auctions: currentState.auctions.map(a => (a.id === auctionId ? result.updatedAuction : a))
        };
        stateRef.current = nextState;
        setState(nextState);

        currentCtx.addLog?.(result.message, 'info');
        return { success: true, message: result.message };
    }, []);

    const dispatchConvoy = useCallback((routeId: string): LiminalMarketActionResult => {
        const currentCtx = ctxRef.current;
        const unlocked = (currentCtx.unlockedTechs ?? []).includes(BLACK_MARKET_TECH_ID);
        const route = DEFAULT_CONVOY_ROUTES.find(r => r.id === routeId);

        if (!route) {
            return { success: false, message: '❌ Rota de contrabando desconhecida.' };
        }

        const inventory = toInventoryRecord(currentCtx.backroomsResources);
        const now = Date.now();
        const uniqueConvoyDef = {
            ...route,
            id: `${route.id}_${now}_${Math.random().toString(36).slice(2, 6)}`
        };

        const result = dispatchSmugglingConvoy(uniqueConvoyDef, inventory, unlocked, now);
        if (!result.success || !result.convoy) {
            return { success: false, message: result.message };
        }

        if (currentCtx.setBackroomsResources) {
            currentCtx.setBackroomsResources(prev => ({
                ...prev,
                scrap: result.updatedInventory.scrap ?? prev.scrap,
                almondWater: result.updatedInventory.almondWater ?? prev.almondWater,
                anomalyParts: result.updatedInventory.anomalyParts ?? prev.anomalyParts,
                liminalFluid: result.updatedInventory.liminalFluid ?? prev.liminalFluid,
                voidAlloy: result.updatedInventory.voidAlloy ?? prev.voidAlloy
            }));
        }

        const nextState: LiminalMarketState = {
            ...stateRef.current,
            convoys: [...stateRef.current.convoys, result.convoy as SmugglingConvoy]
        };
        stateRef.current = nextState;
        setState(nextState);

        currentCtx.addLog?.(result.message, 'info');
        return { success: true, message: result.message };
    }, []);

    const claimConvoy = useCallback((
        convoyId: string,
        rng: () => number = Math.random
    ): LiminalMarketClaimResult => {
        const currentCtx = ctxRef.current;
        const currentState = stateRef.current;
        const convoy = currentState.convoys.find(c => c.id === convoyId);

        if (!convoy) {
            return {
                success: false,
                message: '❌ Comboio não encontrado.',
                gainedChaosMarks: 0,
                gainedGold: 0,
                intercepted: false,
                defenseBonus: currentState.guildDefenseBonus
            };
        }

        if (convoy.completed) {
            return {
                success: false,
                message: '❌ Este comboio já foi coletado.',
                gainedChaosMarks: 0,
                gainedGold: 0,
                intercepted: convoy.intercepted,
                defenseBonus: currentState.guildDefenseBonus
            };
        }

        const result = claimSmugglingConvoy(convoy, Date.now(), rng);
        if (!result.success) {
            return {
                success: false,
                message: result.message,
                gainedChaosMarks: 0,
                gainedGold: 0,
                intercepted: false,
                defenseBonus: currentState.guildDefenseBonus
            };
        }

        const nextCompleted = currentState.totalConvoysCompleted + 1;
        const nextDefenseBonus = calculateGuildDefenseBonus(currentState.wonAuctionIds, nextCompleted);
        const nextState: LiminalMarketState = {
            ...currentState,
            convoys: currentState.convoys.map(c => (c.id === convoyId ? result.completedConvoy : c)),
            chaosMarks: currentState.chaosMarks + result.gainedChaosMarks,
            totalConvoysCompleted: nextCompleted,
            totalConvoysIntercepted: currentState.totalConvoysIntercepted + (result.completedConvoy.intercepted ? 1 : 0),
            guildDefenseBonus: nextDefenseBonus
        };
        stateRef.current = nextState;
        setState(nextState);

        if (result.gainedGold > 0 && currentCtx.setGold) {
            currentCtx.setGold(prev => prev + result.gainedGold);
        }

        currentCtx.onDeliverGuildRewards?.({
            chaosMarks: result.gainedChaosMarks,
            gold: result.gainedGold,
            defenseBonus: nextDefenseBonus
        });

        currentCtx.addLog?.(result.message, result.completedConvoy.intercepted ? 'warning' : 'success');

        return {
            success: true,
            message: result.message,
            gainedChaosMarks: result.gainedChaosMarks,
            gainedGold: result.gainedGold,
            intercepted: result.completedConvoy.intercepted,
            defenseBonus: nextDefenseBonus
        };
    }, []);

    const tick = useCallback((deltaSeconds = 1): void => {
        const currentState = stateRef.current;
        const { nextState, newlyWonAuctions } = tickLiminalMarket(currentState, deltaSeconds);
        if (nextState === currentState) return;

        stateRef.current = nextState;
        setState(nextState);

        if (newlyWonAuctions.length > 0) {
            const currentCtx = ctxRef.current;
            newlyWonAuctions.forEach(item => {
                currentCtx.addLog?.(`🏆 Leilão vencido no Mercado Negro: ${item.name}!`, 'success');
            });
            currentCtx.onDeliverGuildRewards?.({
                chaosMarks: 0,
                gold: 0,
                defenseBonus: nextState.guildDefenseBonus
            });
        }
    }, []);

    const hydrate = useCallback((saved: unknown): void => {
        const hydrated = hydrateLiminalMarketState(saved);
        stateRef.current = hydrated;
        setState(hydrated);
    }, []);

    return {
        state,
        isBlackMarketUnlocked,
        convoyRoutes: DEFAULT_CONVOY_ROUTES,
        placeBid,
        dispatchConvoy,
        claimConvoy,
        tick,
        hydrate
    };
};
