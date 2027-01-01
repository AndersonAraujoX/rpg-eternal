import { getRocketFleetMult } from '../engine/rocketRewards';
import {
    INITIAL_GALAXY_PROJECT, completeStage, deliverOres, sanitizeGalaxyProject, type GalaxyProjectDefinition, type GalaxyProjectState
} from '../engine/galaxyProject';
import { INITIAL_GALAXY } from '../engine/galaxy';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { GalaxySector, Hero, LogEntry, MarketTrendType, Pet, Spaceship } from '../engine/types';
import type { BackroomsResources } from '../engine/backrooms';
import type { WeatherType } from '../engine/weather';
import type { IndustryState } from './useIndustry';
import { FISH_SPECIES, type FishSpecies } from '../engine/fishing';
import { applyDishBuff, cookDish, tickCookingBuffs, type ActiveDishBuff } from '../engine/tavernCooking';
import {
    CURSED_RELICS_CATALOG, CURSED_RELIC_PURIFY_VOID_MATTER, CURSED_RELIC_UNLOCK_SOULS,
    equipCursedRelic, purifyCursedRelic, unequipCursedRelic, type CursedRelic
} from '../engine/cursedRelics';
import {
    CATALOG_GENES, GENE_ANOMALY_COST, calculateSiteStability, createInitialGenome, decayGenome,
    isRiskyGenome, spliceGeneIntoPet, stabilizeGenome, type PetGenome
} from '../engine/geneHacking';
import {
    SEDATIVES_BY_SEVERITY, SEDATIVE_ITEM_ID, applyBreachPenalty, checkBreachTrigger, createBreachEvent,
    getBreachSeverity, resolveAlchemyNeutralization, resolveCombatNeutralization, scaleBreachThreat,
    type BreachSeverity, type ContainmentBreachEvent
} from '../engine/containmentBreach';
import {
    INITIAL_COMPANIES, anchorStockPrices, buyShares, createInitialPortfolio, distributeDividends,
    sellShares, tickStockMarket, type ListedCompany, type PlayerStockPortfolio
} from '../engine/marketStockExchange';
import {
    ARBITRAGE_CURRENCY_LABELS, MARKET_CONTRACT_RESET_SECONDS,
    getContractResetSecondsLeft, getMarketBuildingBonuses, validateAndExecuteContract
} from '../engine/marketLateGame';
import {
    AUTO_FUEL_RESERVE, MAX_FLEET_SIZE, SHIP_BLUEPRINTS, SPACE_ORES, assembleShip, claimMissionCargo, findMissionSite, getMiningSite,
    DREADNOUGHT_TECH_ID, dispatchFleetMission, getOreMult, getHazardPayout, getPropulsionMult, getVoidPortalLoot, restoreFleet, simulateFleetMissionTick, type MiningMission, type SpaceMiningShip
} from '../engine/spaceFleet';
import { INDUSTRY_ITEMS, getSurplusPrice } from '../engine/industry';
import { DOCTRINES, getDoctrineEffects, type DoctrineId } from '../data/prestige.constants';

export const BREACH_CHECK_SECONDS = 300;
export const STOCK_TICK_SECONDS = 30;
export const DIVIDEND_SECONDS = 3600;
export const REINFORCE_ANOMALY_COST = 10;
export const REINFORCE_STABILITY = 20;
export const STABILIZE_SEDATIVE_COST = 2;
const MAX_REINFORCEMENT = 50;
const TASK_FORCE_FATIGUE = 25;

export interface FusionState {
    fishSpecies: Record<string, number>;
    herbSpecies: Record<string, number>;
    dishBuffs: ActiveDishBuff[];
    ownedCursedRelics: CursedRelic[];
    equippedCursedRelicIds: string[];
    petGenomes: Record<string, PetGenome>;
    /** Reforço de contenção pago com Peças de Anomalia; decai 1 ponto por minuto */
    reinforcement: number;
    breach: ContainmentBreachEvent | null;
    companies: ListedCompany[];
    portfolio: PlayerStockPortfolio;
    ships: SpaceMiningShip[];
    missions: MiningMission[];
    spaceOres: Record<string, number>;
    /** Farol da Singularidade, o Projeto Final da Galáxia */
    galaxyProject: GalaxyProjectState;
    /** Coleta e reenvia sozinho as naves que têm rota */
    fleetAutoRenew: boolean;
    /** Doutrina da ascensão atual; vazio antes da primeira escolha */
    doctrine: DoctrineId | '';
    /** Compras de contratos de arbitragem no ciclo atual */
    contractPurchases: Record<string, number>;
    /** Segundos online acumulados; ritma brechas, bolsa e dividendos */
    clock: number;
}

export const INITIAL_FUSION_STATE: FusionState = {
    fishSpecies: {},
    herbSpecies: {},
    dishBuffs: [],
    ownedCursedRelics: [],
    equippedCursedRelicIds: [],
    petGenomes: {},
    reinforcement: 0,
    breach: null,
    companies: INITIAL_COMPANIES,
    portfolio: createInitialPortfolio(),
    ships: [],
    missions: [],
    spaceOres: {},
    galaxyProject: INITIAL_GALAXY_PROJECT,
    fleetAutoRenew: false,
    doctrine: '',
    contractPurchases: {},
    clock: 0
};

/** Aceita saves antigos ou parciais: campo ausente ou de tipo errado volta ao valor inicial. */
export const hydrateFusionState = (saved: unknown): FusionState => {
    if (!saved || typeof saved !== 'object') return INITIAL_FUSION_STATE;
    const raw = saved as Record<string, unknown>;
    const next = { ...INITIAL_FUSION_STATE } as Record<string, unknown>;
    for (const [key, initial] of Object.entries(INITIAL_FUSION_STATE)) {
        const value = raw[key];
        if (value === undefined || value === null) continue;
        const sameShape = initial === null
            ? typeof value === 'object'
            : typeof value === typeof initial && Array.isArray(value) === Array.isArray(initial);
        if (sameShape) next[key] = value;
    }
    if (!DOCTRINES.some(d => d.id === next.doctrine)) next.doctrine = '';
    const state = next as unknown as FusionState;
    return { ...state, ...restoreFleet(state.ships, state.missions, INITIAL_GALAXY), galaxyProject: sanitizeGalaxyProject(state.galaxyProject) };
};

/** Tudo o que acelera a Frota além do casco: Doutrina, propulsão da M.E.G. e foguetes. */
export const getFleetSpeed = (doctrine: DoctrineId | '', techs: readonly string[], rocketsLaunched?: number): number =>
    getDoctrineEffects(doctrine || null).fleetSpeed * getPropulsionMult(techs) * getRocketFleetMult(rocketsLaunched);

export const getEquippedCursedRelics = (state: FusionState): CursedRelic[] =>
    state.ownedCursedRelics.filter(r => state.equippedCursedRelicIds.includes(r.id));

/** Genomas de pets que ainda existem (fusões consomem os pais). */
export const getLiveGenomes = (state: FusionState, pets: Pet[]): PetGenome[] =>
    pets.map(p => state.petGenomes[p.id]).filter((g): g is PetGenome => Boolean(g));

const toBreachWeather = (weather: WeatherType): string | undefined =>
    weather === 'Eclipse' ? 'eclipse' : weather === 'Sandstorm' || weather === 'Blizzard' ? 'storm' : undefined;

export interface FusionLoopsContext {
    gold: number;
    souls: number;
    voidMatter: number;
    pets: Pet[];
    partyPower: number;
    weather: WeatherType;
    townProsperity: number;
    marketTrendType: MarketTrendType;
    surplusSellMultiplier: number;
    spaceship: Spaceship;
    backroomsResources: BackroomsResources;
    industryInventory: Record<string, number>;
    setGold: React.Dispatch<React.SetStateAction<number>>;
    setSouls: React.Dispatch<React.SetStateAction<number>>;
    setVoidMatter: React.Dispatch<React.SetStateAction<number>>;
    setHeroes: React.Dispatch<React.SetStateAction<Hero[]>>;
    setSpaceship: React.Dispatch<React.SetStateAction<Spaceship>>;
    setBackroomsResources: React.Dispatch<React.SetStateAction<BackroomsResources>>;
    setIndustryState?: React.Dispatch<React.SetStateAction<IndustryState>>;
    setCosmicDust?: React.Dispatch<React.SetStateAction<number>>;
    setStarlight?: React.Dispatch<React.SetStateAction<number>>;
    onSoulsEarned?: (amount: number) => void;
    marketHallLevel?: number;
    /** Pesquisas da M.E.G.; sem a lista, nenhuma nave é travada */
    megTechs?: string[];
    /** Cada foguete lançado pela Indústria melhora a Frota */
    rocketsLaunched?: number;
    /** A Frota só minera setores conquistados */
    galaxy: GalaxySector[];
    /** Paga Luz Estelar já com os bônus do reino; sem ele, credita direto */
    gainStarlight?: (amount: number) => void;
    /** Injetável para teste */
    rng?: () => number;
    addLog: (message: string, type?: LogEntry['type']) => void;
}

/** Envia a nave a um setor conquistado. Recusas viram exceção, como nos motores. */
const launchShip = (s: FusionState, c: FusionLoopsContext, shipId: string, sectorId: string): { state: FusionState; fuelConsumed: number } => {
    const ship = s.ships.find(sh => sh.id === shipId);
    const sector = c.galaxy.find(g => g?.id === sectorId);
    if (!ship || !sector) return { state: s, fuelConsumed: 0 };
    if (!sector.isOwned) throw new Error(`Conquiste ${sector.name} antes de minerar lá.`);
    const { mission, fuelConsumed } = dispatchFleetMission(
        { ...ship, speedMultiplier: ship.speedMultiplier * getFleetSpeed(s.doctrine, c.megTechs ?? [], c.rocketsLaunched) },
        getMiningSite(sector), Date.now(), c.spaceship.fuel, { shields: c.spaceship.parts?.shields, rng: c.rng }
    );
    return {
        state: {
            ...s,
            ships: s.ships.map(sh => sh.id === shipId ? { ...sh, isBusy: true, route: sectorId } : sh),
            missions: [...s.missions, mission]
        },
        fuelConsumed
    };
};

/** Descarrega uma missão concluída, paga o que ela trouxe e libera a nave. */
const unloadMission = (s: FusionState, c: FusionLoopsContext, missionId: string) => {
    const mission = s.missions.find(m => m.id === missionId);
    const ship = s.ships.find(sh => sh.id === mission?.shipId);
    if (!mission || !ship) return null;
    const techs = c.megTechs ?? [];
    const { freedShip, oreGained } = claimMissionCargo(mission, ship);
    const site = findMissionSite(mission.sectorId, c.galaxy);
    const payout = getHazardPayout(site, mission.hazardHit);
    const amount = Math.round(oreGained.amount * getOreMult(techs) * getRocketFleetMult(c.rocketsLaunched) * payout.oreMult);
    const portal = getVoidPortalLoot(techs, site?.richnessMultiplier ?? 1);
    if (portal.cosmicDust > 0) c.setCosmicDust?.(v => v + portal.cosmicDust);
    if (portal.voidMatter > 0) c.setVoidMatter(v => v + portal.voidMatter);
    if (payout.starlight > 0) {
        if (c.gainStarlight) c.gainStarlight(payout.starlight);
        else c.setStarlight?.(v => v + payout.starlight);
    }
    return {
        state: {
            ...s,
            ships: s.ships.map(sh => sh.id === ship.id ? freedShip : sh),
            missions: s.missions.filter(m => m.id !== missionId),
            spaceOres: { ...s.spaceOres, [oreGained.oreType]: (s.spaceOres[oreGained.oreType] || 0) + amount }
        },
        ore: oreGained.oreType, amount, portal, starlight: payout.starlight, hit: mission.hazardHit === true, shipName: ship.name
    };
};

/** Reenvio automático: descarrega o que chegou e manda de volta quem tem rota e combustível acima da reserva. */
const renewFleet = (start: FusionState, c: FusionLoopsContext): { state: FusionState; fuelConsumed: number } => {
    let state = start;
    let fuelConsumed = 0;
    for (const m of start.missions.filter(x => x.completed && !x.claimed)) state = unloadMission(state, c, m.id)?.state ?? state;
    for (const ship of state.ships) {
        const owned = c.galaxy.some(g => g?.id === ship.route && g.isOwned);
        const fuel = c.spaceship.fuel - fuelConsumed;
        if (ship.isBusy || !ship.route || !owned || fuel - AUTO_FUEL_RESERVE < ship.fuelCostPerMission) continue;
        const sent = launchShip(state, { ...c, spaceship: { ...c.spaceship, fuel } }, ship.id, ship.route);
        state = sent.state;
        fuelConsumed += sent.fuelConsumed;
    }
    return { state, fuelConsumed };
};

/**
 * Estado e ações dos quatro ciclos fechados: cozinha, relíquias amaldiçoadas,
 * eixo anômalo e economia. As regras ficam nos motores; aqui só há ligação.
 */
export function useFusionLoops(ctx: FusionLoopsContext) {
    const [state, setState] = useState<FusionState>(INITIAL_FUSION_STATE);
    const stateRef = useRef(state);
    const ctxRef = useRef(ctx);
    useEffect(() => { ctxRef.current = ctx; });

    // A ref é a fonte de verdade: cliques seguidos no mesmo render não gastam o recurso duas vezes.
    const commit = useCallback((next: FusionState) => {
        stateRef.current = next;
        setState(next);
    }, []);

    const patch = useCallback((changes: Partial<FusionState>) => {
        commit({ ...stateRef.current, ...changes });
    }, [commit]);

    const hydrate = useCallback((saved: unknown) => commit(hydrateFusionState(saved)), [commit]);

    /** Executa uma ação dos motores (que sinalizam recusa com exceções) e registra a falha no log. */
    const attempt = useCallback((action: () => void) => {
        try {
            action();
        } catch (e) {
            ctxRef.current.addLog(`❌ ${e instanceof Error ? e.message : 'Ação indisponível.'}`, 'error');
        }
    }, []);

    const addIndustryItem = useCallback((itemId: string, delta: number) => {
        ctxRef.current.setIndustryState?.(prev => ({
            ...prev,
            inventory: { ...prev.inventory, [itemId]: Math.max(0, (prev.inventory[itemId] || 0) + delta) }
        }));
    }, []);

    // ── Ciclo 1: Pesca + Jardim → Culinária ──────────────────────────────
    const addFishSpecies = useCallback((species: FishSpecies, silent = false, amount = 1) => {
        const { fishSpecies } = stateRef.current;
        patch({ fishSpecies: { ...fishSpecies, [species]: (fishSpecies[species] || 0) + amount } });
        if (!silent) ctxRef.current.addLog(`🎣 ${FISH_SPECIES[species].emoji} ${FISH_SPECIES[species].name} capturado! A Taverna pode cozinhá-lo.`, 'loot');
    }, [patch]);

    const addHerbSpecies = useCallback((herbId: string, amount: number) => {
        const { herbSpecies } = stateRef.current;
        patch({ herbSpecies: { ...herbSpecies, [herbId]: (herbSpecies[herbId] || 0) + amount } });
    }, [patch]);

    const cook = useCallback((recipeId: string) => attempt(() => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const result = cookDish(recipeId, s.fishSpecies, s.herbSpecies, c.gold);
        c.setGold(g => g - result.recipe.cost.goldCost);
        patch({
            fishSpecies: result.newFishInventory,
            herbSpecies: result.newHerbInventory,
            dishBuffs: applyDishBuff(s.dishBuffs, result.recipe)
        });
        c.addLog(`${result.recipe.icon} ${result.recipe.name} servido! ${result.recipe.description}`, 'success');
    }), [attempt, patch]);

    // ── Ciclo 2: Relíquias Amaldiçoadas ──────────────────────────────────
    const unlockCursedRelic = useCallback((relicId: string) => attempt(() => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const relic = CURSED_RELICS_CATALOG[relicId];
        if (!relic || s.ownedCursedRelics.some(r => r.id === relicId)) return;
        if (c.souls < CURSED_RELIC_UNLOCK_SOULS) throw new Error(`Requer ${CURSED_RELIC_UNLOCK_SOULS} Almas.`);
        c.setSouls(v => v - CURSED_RELIC_UNLOCK_SOULS);
        patch({ ownedCursedRelics: [...s.ownedCursedRelics, relic] });
        c.addLog(`${relic.icon} Pacto selado: ${relic.name}.`, 'achievement');
    }), [attempt, patch]);

    const toggleCursedRelic = useCallback((relicId: string) => attempt(() => {
        const s = stateRef.current;
        const relic = s.ownedCursedRelics.find(r => r.id === relicId);
        if (!relic) return;
        const equipped = getEquippedCursedRelics(s);
        const next = s.equippedCursedRelicIds.includes(relicId)
            ? unequipCursedRelic(equipped, relicId)
            : equipCursedRelic(equipped, relic, getDoctrineEffects(s.doctrine || null).cursedRelicSlots);
        patch({ equippedCursedRelicIds: next.map(r => r.id) });
    }), [attempt, patch]);

    const purifyCursed = useCallback((relicId: string) => attempt(() => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const relic = s.ownedCursedRelics.find(r => r.id === relicId);
        if (!relic) return;
        const { purifiedRelic } = purifyCursedRelic(relic, c.voidMatter, CURSED_RELIC_PURIFY_VOID_MATTER);
        c.setVoidMatter(v => v - CURSED_RELIC_PURIFY_VOID_MATTER);
        patch({ ownedCursedRelics: s.ownedCursedRelics.map(r => r.id === relicId ? purifiedRelic : r) });
        c.addLog(`${relic.icon} ${relic.name} purificada: penalidade reduzida à metade.`, 'success');
    }), [attempt, patch]);

    // ── Ciclo 3: Limiar → Genes → Brecha → Alquimia ───────────────────
    const spendAnomalyParts = useCallback((amount: number) => {
        const c = ctxRef.current;
        if (c.backroomsResources.anomalyParts < amount) {
            throw new Error(`Requer ${amount} Peças de Anomalia (explore o Limiar).`);
        }
        c.setBackroomsResources(r => ({ ...r, anomalyParts: r.anomalyParts - amount }));
    }, []);

    const openBreach = useCallback((genome: PetGenome, severity: BreachSeverity) => {
        const c = ctxRef.current;
        const pet = c.pets.find(p => p.id === genome.petId);
        const breach = scaleBreachThreat(
            createBreachEvent(genome.petId, pet?.name || 'Anomalia', severity), c.partyPower
        );
        patch({ breach });
        c.addLog(`🚨 BRECHA DE CONTENÇÃO: ${breach.anomalyName} escapou! Use sedativos ou a força-tarefa.`, 'danger');
    }, [patch]);

    const spliceGene = useCallback((petId: string, geneId: string) => attempt(() => {
        const s = stateRef.current;
        const gene = CATALOG_GENES[geneId];
        const pet = ctxRef.current.pets.find(p => p.id === petId);
        if (!gene || !pet) return;
        const genome = spliceGeneIntoPet(s.petGenomes[petId] || createInitialGenome(petId), gene);
        spendAnomalyParts(GENE_ANOMALY_COST[gene.classification]);
        patch({ petGenomes: { ...s.petGenomes, [petId]: genome } });
        ctxRef.current.addLog(`🧬 ${gene.name} inserido em ${pet.name}. Estabilidade: ${Math.round(genome.stability)}%.`, 'success');
        if (genome.isBreached && !stateRef.current.breach) openBreach(genome, 'code_red');
    }), [attempt, openBreach, patch, spendAnomalyParts]);

    const stabilizePet = useCallback((petId: string) => attempt(() => {
        const s = stateRef.current;
        const genome = s.petGenomes[petId];
        if (!genome || genome.stability >= 100) return;
        const inventory = ctxRef.current.industryInventory;
        if ((inventory['panacea_pill'] || 0) >= 1) addIndustryItem('panacea_pill', -1);
        else if ((inventory[SEDATIVE_ITEM_ID] || 0) >= STABILIZE_SEDATIVE_COST) addIndustryItem(SEDATIVE_ITEM_ID, -STABILIZE_SEDATIVE_COST);
        else throw new Error(`Requer 1 Pílula Panaceia ou ${STABILIZE_SEDATIVE_COST} Sedativos Alquímicos.`);
        patch({ petGenomes: { ...s.petGenomes, [petId]: stabilizeGenome(genome, 1) } });
    }), [addIndustryItem, attempt, patch]);

    const purgeGenes = useCallback((petId: string) => {
        const petGenomes = { ...stateRef.current.petGenomes };
        delete petGenomes[petId];
        patch({ petGenomes });
    }, [patch]);

    const reinforceContainment = useCallback(() => attempt(() => {
        const s = stateRef.current;
        if (s.reinforcement >= MAX_REINFORCEMENT) throw new Error('A contenção já está no reforço máximo.');
        spendAnomalyParts(REINFORCE_ANOMALY_COST);
        patch({ reinforcement: Math.min(MAX_REINFORCEMENT, s.reinforcement + REINFORCE_STABILITY) });
        // As mesmas peças reforçam as câmaras ativas do Sítio-19
        ctxRef.current.setIndustryState?.(prev => prev.scpFoundation ? {
            ...prev,
            scpFoundation: {
                ...prev.scpFoundation,
                anomalies: prev.scpFoundation.anomalies.map(a => a.active && !a.breached
                    ? { ...a, stability: Math.min(100, a.stability + REINFORCE_STABILITY) }
                    : a)
            }
        } : prev);
    }), [attempt, patch, spendAnomalyParts]);

    const finishBreach = useCallback((breach: ContainmentBreachEvent, message: string) => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const genome = s.petGenomes[breach.anomalyId];
        patch({
            breach: null,
            reinforcement: Math.min(MAX_REINFORCEMENT, s.reinforcement + breach.rewards.stabilityRestored),
            // Um genoma que zerou volta estável o bastante para não ficar em brecha permanente
            petGenomes: genome?.isBreached
                ? { ...s.petGenomes, [genome.petId]: stabilizeGenome(genome, 1) }
                : s.petGenomes
        });
        c.setBackroomsResources(r => ({ ...r, voidAlloy: (r.voidAlloy || 0) + breach.rewards.anomalousAlloy }));
        c.addLog(`🛡️ ${message} +${breach.rewards.anomalousAlloy} Liga do Vazio.`, 'achievement');
    }, [patch]);

    const sedateBreach = useCallback(() => {
        const breach = stateRef.current.breach;
        if (!breach) return;
        const amount = SEDATIVES_BY_SEVERITY[breach.severity];
        const result = resolveAlchemyNeutralization(breach, ctxRef.current.industryInventory, SEDATIVE_ITEM_ID, amount);
        if (!result.success) return ctxRef.current.addLog(`❌ ${result.message}`, 'error');
        addIndustryItem(SEDATIVE_ITEM_ID, -amount);
        finishBreach(breach, result.message);
    }, [addIndustryItem, finishBreach]);

    const sendTaskForce = useCallback(() => {
        const breach = stateRef.current.breach;
        const c = ctxRef.current;
        if (!breach) return;
        const result = resolveCombatNeutralization(breach, c.partyPower);
        if (!result.success) return c.addLog(`❌ ${result.message}`, 'error');
        c.setHeroes(prev => prev.map(h => h.assignment === 'combat'
            ? { ...h, fatigue: Math.min(100, (h.fatigue || 0) + TASK_FORCE_FATIGUE) }
            : h));
        finishBreach(breach, result.message);
    }, [finishBreach]);

    const failBreach = useCallback((breach: ContainmentBreachEvent) => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const { goldLost } = applyBreachPenalty(breach, c.gold);
        const genome = s.petGenomes[breach.anomalyId];
        c.setGold(g => Math.max(0, g - goldLost));
        patch({
            breach: null,
            petGenomes: genome ? { ...s.petGenomes, [genome.petId]: { ...genome, isBreached: true } } : s.petGenomes
        });
        c.addLog(`💀 Contenção falhou! -${goldLost.toLocaleString()} Ouro, e os genes de ${breach.anomalyName} ficam inertes até serem estabilizados.`, 'danger');
    }, [patch]);

    // ── Ciclo 4: Bolsa, Frota e Excedentes ───────────────────────────────
    const tradeShares = useCallback((companyId: string, shares: number) => attempt(() => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const company = s.companies.find(co => co.id === companyId);
        if (!company || shares === 0) return;
        // O ouro do jogador é o caixa da corretora
        const wallet = { ...s.portfolio, cash: c.gold };
        const after = shares > 0
            ? buyShares(wallet, company, shares)
            : sellShares(wallet, company, -shares).updatedPortfolio;
        const goldDelta = after.cash - c.gold;
        c.setGold(g => g + goldDelta);
        ctxRef.current = { ...c, gold: after.cash };
        patch({ portfolio: { ...after, cash: 0 } });
    }), [attempt, patch]);

    // Vale já para o próximo envio do mesmo quadro: duas naves não gastam o mesmo combustível
    const spendFuel = useCallback((c: FusionLoopsContext, amount: number) => {
        ctxRef.current = { ...c, spaceship: { ...c.spaceship, fuel: Math.max(0, c.spaceship.fuel - amount) } };
        c.setSpaceship(sp => ({ ...sp, fuel: Math.max(0, sp.fuel - amount) }));
    }, []);

    const buildShip = useCallback((blueprintId: string) => attempt(() => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const bp = SHIP_BLUEPRINTS.find(b => b.id === blueprintId);
        if (!bp) return;
        if (c.megTechs && bp.id === 'dreadnought' && !c.megTechs.includes(DREADNOUGHT_TECH_ID)) {
            throw new Error('O Couraçado depende da pesquisa Casco de Liga Hiper-Densa na M.E.G.');
        }
        if (s.ships.length >= MAX_FLEET_SIZE) throw new Error(`A frota comporta no máximo ${MAX_FLEET_SIZE} naves.`);
        if (c.gold < bp.goldCost) throw new Error(`Requer ${bp.goldCost.toLocaleString()} Ouro.`);
        if ((c.industryInventory['steel_plate'] || 0) < bp.steelCost) throw new Error(`Requer ${bp.steelCost} Placas de Aço da Indústria.`);
        c.setGold(g => g - bp.goldCost);
        addIndustryItem('steel_plate', -bp.steelCost);
        const ship = assembleShip(`ship_${Date.now()}`, `${bp.name} ${s.ships.length + 1}`, bp.hull, bp.engine, bp.tool);
        patch({ ships: [...s.ships, ship] });
        c.addLog(`🚀 ${ship.name} entrou em serviço!`, 'success');
    }), [addIndustryItem, attempt, patch]);

    const dispatchShip = useCallback((shipId: string, sectorId: string) => attempt(() => {
        const c = ctxRef.current;
        const { state: next, fuelConsumed } = launchShip(stateRef.current, c, shipId, sectorId);
        if (fuelConsumed === 0) return;
        spendFuel(c, fuelConsumed);
        commit(next);
    }), [attempt, commit, spendFuel]);

    const claimMission = useCallback((missionId: string) => attempt(() => {
        const c = ctxRef.current;
        const res = unloadMission(stateRef.current, c, missionId);
        if (!res) return;
        commit(res.state);
        c.addLog(`📦 +${res.amount} ${SPACE_ORES[res.ore]?.name}. ${res.hit ? `${res.shipName} foi atingida e perdeu metade da carga.` : 'Venda no Mercado ou refine na Forja Estelar.'}`
            + (res.starlight > 0 ? ' O setor perigoso também rendeu Luz Estelar.' : '')
            + (res.portal.voidMatter > 0 ? ` O Portal trouxe +${res.portal.cosmicDust} Poeira Cósmica e +${res.portal.voidMatter} Matéria do Vazio.` : ''), 'loot');
    }), [attempt, commit]);

    /** Define para onde a nave volta a cada viagem; `null` a deixa parada depois da próxima coleta. */
    const setShipRoute = useCallback((shipId: string, sectorId: string | null) => {
        patch({ ships: stateRef.current.ships.map(sh => sh.id === shipId ? { ...sh, route: sectorId ?? undefined } : sh) });
    }, [patch]);

    const setFleetAutoRenew = useCallback((on: boolean) => patch({ fleetAutoRenew: on }), [patch]);

    const sellSpaceOre = useCallback((oreType: string) => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const amount = s.spaceOres[oreType] || 0;
        const ore = SPACE_ORES[oreType];
        if (!ore || amount <= 0) return;
        const { sellPriceMultiplier } = getMarketBuildingBonuses(c.marketHallLevel ?? 0);
        const total = Math.floor(amount * ore.price * c.surplusSellMultiplier * sellPriceMultiplier);
        patch({ spaceOres: { ...s.spaceOres, [oreType]: 0 } });
        c.setGold(g => g + total);
        c.addLog(`💰 Vendeu ${amount} ${ore.name} por ${total.toLocaleString()} Ouro!`, 'loot');
    }, [patch]);

    const consumeSpaceOre = useCallback((oreType: string, amount: number): boolean => {
        const s = stateRef.current;
        const needed = Math.floor(amount);
        const current = Math.floor(s.spaceOres[oreType] || 0);
        if (!oreType || needed <= 0 || current < needed) return false;
        patch({ spaceOres: { ...s.spaceOres, [oreType]: current - needed } });
        return true;
    }, [patch]);

    const addSpaceOre = useCallback((oreType: string, amount: number) => {
        if (!(amount > 0)) return;
        const { spaceOres } = stateRef.current;
        patch({ spaceOres: { ...spaceOres, [oreType]: (spaceOres[oreType] || 0) + amount } });
    }, [patch]);

    // ── Projeto Final da Galáxia ─────────────────────────────────────────
    const deliverProjectOres = useCallback(() => {
        const s = stateRef.current;
        const res = deliverOres(s.galaxyProject, s.spaceOres);
        if (!res) return;
        patch({ galaxyProject: res.project, spaceOres: res.spaceOres });
        ctxRef.current.addLog(`Farol da Singularidade: entregou ${Object.entries(res.spent).map(([id, n]) => `${n} ${SPACE_ORES[id]?.name}`).join(' e ')}.`, 'action');
    }, [patch]);

    /** Devolve a etapa concluída, para a tela contar a história, ou `null` se ainda falta algo. */
    const completeProjectStage = useCallback((): GalaxyProjectDefinition | null => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const res = completeStage({ project: s.galaxyProject, galaxy: c.galaxy, rocketsLaunched: c.rocketsLaunched, megTechs: c.megTechs });
        if (!res) return null;
        patch({ galaxyProject: res.project });
        c.addLog(`Farol da Singularidade: ${res.completed.name} concluída! ${res.completed.reward}.`, 'achievement');
        return res.completed;
    }, [patch]);

    const sellSurplus = useCallback((itemId: string, amount: number) => {
        const c = ctxRef.current;
        const toSell = Math.min(Math.floor(c.industryInventory[itemId] || 0), amount);
        const price = getSurplusPrice(itemId);
        if (toSell <= 0 || price <= 0) return;
        const { sellPriceMultiplier } = getMarketBuildingBonuses(c.marketHallLevel ?? 0);
        const total = Math.floor(toSell * price * c.surplusSellMultiplier * sellPriceMultiplier);
        ctxRef.current = {
            ...c,
            industryInventory: { ...c.industryInventory, [itemId]: c.industryInventory[itemId] - toSell }
        };
        addIndustryItem(itemId, -toSell);
        c.setGold(g => g + total);
        c.addLog(`💰 Vendeu ${toSell} ${INDUSTRY_ITEMS.find(i => i.id === itemId)?.name} por ${total.toLocaleString()} Ouro!`, 'loot');
    }, [addIndustryItem]);

    const executeContract = useCallback((contractId: string) => attempt(() => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const currentPurchases = s.contractPurchases[contractId] || 0;
        const result = validateAndExecuteContract(
            contractId,
            c.gold,
            c.marketHallLevel ?? 0,
            c.marketTrendType,
            currentPurchases,
            c.megTechs ?? []
        );
        c.setGold(g => g - result.goldSpent);
        ctxRef.current = { ...c, gold: Math.max(0, c.gold - result.goldSpent) };
        if (result.rewardCurrency === 'souls') {
            c.setSouls(v => v + result.rewardAmount);
            c.onSoulsEarned?.(result.rewardAmount);
        } else if (result.rewardCurrency === 'cosmicDust') {
            c.setCosmicDust?.(v => v + result.rewardAmount);
        } else if (result.rewardCurrency === 'starlight') {
            c.setStarlight?.(v => v + result.rewardAmount);
        } else if (result.rewardCurrency === 'voidMatter') {
            c.setVoidMatter(v => v + result.rewardAmount);
        }
        patch({
            contractPurchases: {
                ...s.contractPurchases,
                [contractId]: result.nextPurchasesCount,
            }
        });
        c.addLog(
            `📜 ${result.contract.name}: -${result.goldSpent.toLocaleString()} Ouro → +${result.rewardAmount.toLocaleString()} ${ARBITRAGE_CURRENCY_LABELS[result.rewardCurrency]}.`,
            'success'
        );
    }), [attempt, patch]);

    // ── Doutrina de Ascensão ─────────────────────────────────────────────
    const chooseDoctrine = useCallback((id: DoctrineId) => {
        const s = stateRef.current;
        const doctrine = DOCTRINES.find(d => d.id === id);
        if (!doctrine) return;
        patch({
            doctrine: id,
            // Sair da Doutrina Anômala devolve o slot extra
            equippedCursedRelicIds: s.equippedCursedRelicIds.slice(0, getDoctrineEffects(id).cursedRelicSlots)
        });
        ctxRef.current.addLog(`${doctrine.icon} ${doctrine.name} adotada. ${doctrine.boon} ${doctrine.drawback}`, 'achievement');
    }, [patch]);

    // ── Relógio único (1s) ───────────────────────────────────────────────
    const tick = useCallback(() => {
        const s = stateRef.current;
        const c = ctxRef.current;
        const now = Date.now();
        const clock = s.clock + 1;
        const doctrine = getDoctrineEffects(s.doctrine || null);
        const next: FusionState = { ...s, clock };

        const dishBuffs = tickCookingBuffs(s.dishBuffs, now);
        if (dishBuffs.length !== s.dishBuffs.length) {
            next.dishBuffs = dishBuffs;
            c.addLog('🍽️ O efeito de um prato da Taverna acabou.', 'info');
        }

        if (s.missions.some(m => !m.completed)) {
            next.missions = s.missions.map(m => {
                const ship = s.ships.find(sh => sh.id === m.shipId);
                const sector = findMissionSite(m.sectorId, c.galaxy);
                if (!ship || !sector) return m;
                // Pelo relógio real, para que a missão avance com o jogo fechado
                const drill = { ...ship, miningRatePerSecond: ship.miningRatePerSecond * getFleetSpeed(s.doctrine, c.megTechs ?? [], c.rocketsLaunched) };
                return simulateFleetMissionTick(m, drill, sector, (now - m.startedAt) / 1000 - m.elapsedSeconds);
            });
        }

        if (s.fleetAutoRenew) {
            const renewed = renewFleet(next, c);
            next.ships = renewed.state.ships;
            next.missions = renewed.state.missions;
            next.spaceOres = renewed.state.spaceOres;
            if (renewed.fuelConsumed > 0) spendFuel(c, renewed.fuelConsumed);
        }

        if (clock % 60 === 0) {
            next.reinforcement = Math.max(0, s.reinforcement - 1);
            next.petGenomes = Object.fromEntries(Object.entries(s.petGenomes).map(([id, g]) => [id, decayGenome(g)]));
        }
        if (clock % STOCK_TICK_SECONDS === 0) {
            next.companies = anchorStockPrices(tickStockMarket(s.companies, c.marketTrendType), c.marketTrendType);
        }
        if (clock % MARKET_CONTRACT_RESET_SECONDS === 0 && Object.keys(s.contractPurchases).length > 0) {
            next.contractPurchases = {};
        }
        if (clock % DIVIDEND_SECONDS === 0) {
            const { dividendMultiplier } = getMarketBuildingBonuses(c.marketHallLevel ?? 0);
            const paid = distributeDividends(s.portfolio, next.companies, Math.min(100, c.townProsperity), dividendMultiplier);
            if (paid.totalDividendsPaid > 0) {
                next.portfolio = { ...paid.updatedPortfolio, cash: 0 };
                c.setGold(g => g + paid.totalDividendsPaid);
                c.addLog(`📈 Dividendos: +${paid.totalDividendsPaid.toLocaleString()} Ouro.`, 'success');
            }
        }

        if (s.breach) {
            const timeRemainingSeconds = s.breach.timeRemainingSeconds - 1;
            next.breach = { ...s.breach, timeRemainingSeconds };
            commit(next);
            if (timeRemainingSeconds <= 0) failBreach(next.breach);
            return;
        }
        commit(next);

        if (clock % (BREACH_CHECK_SECONDS / doctrine.breachFrequency) === 0) {
            const genomes = getLiveGenomes(next, c.pets);
            const risky = genomes.filter(g => isRiskyGenome(g) && !g.isBreached);
            const stability = calculateSiteStability(genomes, next.reinforcement);
            if (risky.length > 0 && checkBreachTrigger(stability, toBreachWeather(c.weather))) {
                const weakest = risky.reduce((a, b) => (b.stability < a.stability ? b : a));
                openBreach(weakest, getBreachSeverity(stability));
            }
        }
    }, [commit, failBreach, openBreach, spendFuel]);

    useEffect(() => {
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
    }, [tick]);

    return {
        state,
        hydrate,
        addIndustryItem,
        addFishSpecies,
        addHerbSpecies,
        cook,
        unlockCursedRelic,
        toggleCursedRelic,
        purifyCursed,
        spliceGene,
        stabilizePet,
        purgeGenes,
        reinforceContainment,
        sedateBreach,
        sendTaskForce,
        tradeShares,
        buildShip,
        dispatchShip,
        claimMission,
        setShipRoute,
        setFleetAutoRenew,
        sellSpaceOre,
        consumeSpaceOre,
        addSpaceOre,
        deliverProjectOres,
        completeProjectStage,
        sellSurplus,
        executeContract,
        contractResetSecondsLeft: getContractResetSecondsLeft(state.clock),
        chooseDoctrine
    };
}

export type FusionLoops = ReturnType<typeof useFusionLoops>;
