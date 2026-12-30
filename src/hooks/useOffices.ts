import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { rollFishSpecies, type FishSpecies } from '../engine/fishing';
import { tickGarden } from '../engine/garden';
import {
    LEGENDARY_FISH_CHANCE, OFFERING_COST, OFFICES, OFFICE_IDS, ORES_PER_FAVOR, ORE_RESERVE, PURIFY_COST, PURIFY_GOLD_SHARE, SEED_GOLD_SHARE, boostGrowth, canAffordPotion, createOfficesState, getAssignBlock,
    getBoostedTravelBonus, getCalmPerMinute, getFishPerMinute, getGardenBonus, getOfferingsPerMinute, getOfficeBoosts, getOresPerMinute, getPotionsPerMinute, getSellBonus, hydrateOffices, isIdealFor, isSellersMarket,
    pickCurse, pickExpeditionTeam, pickOffering, pickPatient, pickPurchase, refreshPost, shouldBrewOfficePotion, tendGarden,
    type ForgeOreType, type OfferingType, type OfficeId, type OfficePost, type OfficeSettings, type OfficesState
} from '../engine/offices';
import { describeOfflineOffices, simulateOfflineOffices } from '../engine/officesOffline';
import { getTrendEconomyEffects } from '../engine/marketDynamics';
import { takeFromStock } from '../engine/market';
import {
    EXPEDITIONS, POTIONS, SEEDS, type Expedition, type GameStats, type GardenPlot, type Hero, type LogEntry, type MarketItem,
    type MarketTrendType, type Resources
} from '../engine/types';

const ORE_LABELS: Record<ForgeOreType, string> = { copper: 'cobre', iron: 'ferro', mithril: 'mithril' };

export interface OfficesContext {
    heroes: Hero[];
    gold: number;
    gardenPlots: GardenPlot[];
    gardenSpeedMult: number;
    herbSpecies: Record<string, number>;
    /** Era Industrial: pesca devagar mesmo sem herói */
    passiveFishing: boolean;
    /** Era Industrial: minera devagar na Forja mesmo sem herói */
    passiveForge?: boolean;
    /** Era Industrial: acelera o Jardim mesmo sem herói */
    passiveGarden?: boolean;
    resources: Resources;
    activePotions: { id: string; endTime: number }[];
    brewPotion: (id: string) => boolean | void;
    addSedatives?: (amount: number) => void;
    divinity: number;
    voidMatter: number;
    activeExpeditions: Expedition[];
    marketStock: MarketItem[];
    marketTrendType: MarketTrendType;
    souls: number;
    monuments: (string | null)[];
    patronDeity: string | null;
    deityLevel: number;
    offerToDeity: (type: OfferingType) => void;
    addFavor: (amount: number) => void;
    /** Paga várias oferendas de uma vez, ao voltar */
    offerMany: (counts: Record<OfferingType, number>) => void;
    petTripReduction: number;
    setActiveExpeditions: React.Dispatch<React.SetStateAction<Expedition[]>>;
    /** Acrescenta linhas ao resumo de volta */
    addOfflineReport: (lines: string[]) => void;
    removeCurse: (heroId: string, curse: string) => void;
    /** Há prato da Taverna ativo */
    fed: boolean;
    startExpedition: (exp: Expedition, heroIds: string[]) => void;
    buyMarketItem: (item: MarketItem) => void;
    /** Vende minério e devolve o ouro obtido */
    sellOre: (ore: 'copper' | 'iron', amount: number, bonus: number) => number;
    setHeroes: React.Dispatch<React.SetStateAction<Hero[]>>;
    setGold: React.Dispatch<React.SetStateAction<number>>;
    setResources: React.Dispatch<React.SetStateAction<Resources>>;
    setGameStats: React.Dispatch<React.SetStateAction<GameStats>>;
    setGardenPlots: React.Dispatch<React.SetStateAction<GardenPlot[]>>;
    addFishSpecies: (species: FishSpecies, silent?: boolean, amount?: number) => void;
    addHerbSpecies: (herbId: string, amount: number) => void;
    addLog: (message: string, type?: LogEntry['type']) => void;
}

export interface OfficeView {
    post: OfficePost;
    worker: Hero | null;
    rateLabel: string;
    warning: string | null;
    note: string | null;
    /** Bônus vindos do Altar e do Panteão, ex.: "Gaya +20%" */
    boosts: string[];
}

export const useOffices = (ctx: OfficesContext) => {
    const [state, setState] = useState<OfficesState>(createOfficesState);
    const stateRef = useRef(state);
    const ctxRef = useRef(ctx);
    useEffect(() => { ctxRef.current = ctx; });

    const commit = useCallback((next: OfficesState) => {
        stateRef.current = next;
        setState(next);
    }, []);

    const hydrate = useCallback((saved: unknown) => commit(hydrateOffices(saved)), [commit]);

    /** Segundos fora à espera de cálculo; só roda depois que o save inteiro foi aplicado */
    const [pendingOffline, setPendingOffline] = useState(0);
    useEffect(() => {
        if (pendingOffline <= 0) return;
        // Espera os outros sistemas receberem os dados do save
        const timer = setTimeout(() => {
            const c = ctxRef.current;
            const now = Date.now();
            const res = simulateOfflineOffices({
                ...c, seconds: pendingOffline, now, offices: stateRef.current,
                ores: { copper: c.resources.copper || 0, iron: c.resources.iron || 0 },
                resources: c.resources
            });
            setPendingOffline(0);

            let saleGold = 0;
            if (res.sale) {
                // O preço sai da tendência atual; corrige para a que valia na hora da venda
                const { copper, iron, bonus, trend, withPriest } = res.sale;
                const price = bonus * getTrendEconomyEffects(trend).surplusSellMult / getTrendEconomyEffects(c.marketTrendType).surplusSellMult;
                saleGold = c.sellOre('copper', copper, price) + c.sellOre('iron', iron, price);
                if (withPriest) c.addFavor((copper + iron) / ORES_PER_FAVOR);
            }
            commit({ ...res.offices, market: { ...res.offices.market, produced: res.offices.market.produced + saleGold } });

            const totalOresMined = res.oresMined.copper + res.oresMined.iron + res.oresMined.mithril;
            if (totalOresMined > 0) {
                c.setResources(r => ({
                    ...r,
                    copper: (r.copper || 0) + res.oresMined.copper,
                    iron: (r.iron || 0) + res.oresMined.iron,
                    mithril: (r.mithril || 0) + res.oresMined.mithril
                }));
                c.setGameStats(s => ({ ...s, oreMined: (s.oreMined || 0) + totalOresMined }));
            }

            if (res.sedativesBrewed > 0) {
                c.setResources(r => ({
                    ...r,
                    herbs: Math.max(0, (r.herbs || 0) - res.alchemySpent.herbs),
                    fish: Math.max(0, (r.fish || 0) - res.alchemySpent.fish)
                }));
                c.addSedatives?.(res.sedativesBrewed);
            }

            if (res.fish > 0) {
                Object.entries(res.fishSpecies).forEach(([species, amount]) => c.addFishSpecies(species as FishSpecies, true, amount));
                c.setGameStats(s => ({
                    ...s, fishCaught: (s.fishCaught || 0) + res.fish, legendaryFishCount: (s.legendaryFishCount || 0) + res.legendaryFish
                }));
            }
            const herbs = Object.values(res.herbs).reduce((a, b) => a + b, 0);
            Object.entries(res.herbs).forEach(([id, amount]) => c.addHerbSpecies(id, amount));
            if (res.fish + herbs > 0) c.setResources(r => ({ ...r, fish: (r.fish || 0) + res.fish, herbs: (r.herbs || 0) + herbs }));
            if (res.seedGold > 0) c.setGold(g => Math.max(0, g - res.seedGold));
            if (res.gardenPlots !== c.gardenPlots) c.setGardenPlots(res.gardenPlots);
            if (res.offerings.souls + res.offerings.divinity > 0) c.offerMany(res.offerings);

            // As viagens prontas entram como ativas: o jogo entrega as recompensas pelo caminho normal
            if (res.trips.length > 0) c.setActiveExpeditions(prev => [...prev, ...res.trips]);
            const lastTrip = res.trips[res.trips.length - 1];
            const traveling = new Set(lastTrip?.heroIds);
            const applyHeroes = (list: Hero[]): Hero[] => list.map(h => ({
                ...h,
                fatigue: res.fatigue[h.id] ?? h.fatigue,
                insanity: Math.max(0, (h.insanity || 0) - (res.calmed[h.id] || 0)),
                assignment: traveling.has(h.id) ? 'expedition' : h.assignment
            }));
            c.setHeroes(applyHeroes);

            const lines = describeOfflineOffices(res, saleGold, now);
            if (lines.length > 0) c.addOfflineReport(lines);
        }, 0);
        return () => clearTimeout(timer);
    }, [pendingOffline, commit]);

    const updateSettings = useCallback((changes: Partial<OfficeSettings>) => {
        commit({ ...stateRef.current, settings: { ...stateRef.current.settings, ...changes } });
    }, [commit]);

    const setAssignment = useCallback((heroId: string, assignment: Hero['assignment']) => {
        const apply = (list: Hero[]) => list.map(h => (h.id === heroId ? { ...h, assignment } : h));
        ctxRef.current = { ...ctxRef.current, heroes: apply(ctxRef.current.heroes) };
        ctxRef.current.setHeroes(apply);
    }, []);

    const release = useCallback((office: OfficeId, slot: number) => {
        const post = stateRef.current[office];
        const heroId = post.slots[slot];
        if (!heroId) return;
        commit({
            ...stateRef.current,
            [office]: { ...post, slots: post.slots.map((id, i) => (i === slot ? null : id)), resting: post.resting.filter(id => id !== heroId) }
        });
        if (ctxRef.current.heroes.find(h => h.id === heroId)?.assignment === 'office') setAssignment(heroId, 'none');
    }, [commit, setAssignment]);

    const assign = useCallback((office: OfficeId, slot: number, heroId: string) => {
        const c = ctxRef.current;
        const hero = c.heroes.find(h => h.id === heroId);
        const block = getAssignBlock(hero, c.heroes);
        if (block || !hero || stateRef.current[office].slots[slot] === undefined) {
            c.addLog(`❌ ${block ?? 'Posto inválido.'}`, 'error');
            return;
        }
        release(office, slot);
        const post = stateRef.current[office];
        commit({ ...stateRef.current, [office]: { ...post, slots: post.slots.map((id, i) => (i === slot ? heroId : id)) } });
        setAssignment(heroId, 'office');
        c.addLog(`${hero.name} assumiu o posto de ${OFFICES[office].title}${isIdealFor(hero.class, office) ? ' e rende o dobro' : ''}.`, 'success');
    }, [commit, release, setAssignment]);

    /** Heróis trabalhando neste momento: são os que cansam. */
    const workingIds = useRef<ReadonlySet<string>>(new Set());

    const tick = useCallback((seconds: number, now: number = Date.now()) => {
        const c = ctxRef.current;
        const current = stateRef.current;
        const forge = refreshPost(current.forge, c.heroes);
        const fishing = refreshPost(current.fishing, c.heroes);
        const alchemy = refreshPost(current.alchemy, c.heroes);
        const garden = refreshPost(current.garden, c.heroes);
        const expeditions = refreshPost(current.expeditions, c.heroes);
        const market = refreshPost(current.market, c.heroes);
        const altar = refreshPost(current.altar, c.heroes);
        const sanctuary = refreshPost(current.sanctuary, c.heroes);
        const pantheon = refreshPost(current.pantheon, c.heroes);
        const boosts = getOfficeBoosts({ ...c, guardian: pantheon.worker });
        workingIds.current = new Set([forge, fishing, alchemy, garden, expeditions, market, altar, sanctuary, pantheon].map(p => p.worker?.id).filter((id): id is string => Boolean(id)));

        let forgePost = forge.post;
        const forgeRate = getOresPerMinute(forge.worker, current.settings.forgeOre, Boolean(c.passiveForge));
        if (forgeRate > 0) {
            const ore = current.settings.forgeOre;
            const total = forgePost.progress + (forgeRate * boosts.forge.mult * seconds) / 60;
            const mined = Math.floor(total);
            forgePost = { ...forgePost, progress: total - mined, produced: forgePost.produced + mined };
            if (mined > 0) {
                const { resources } = ctxRef.current;
                ctxRef.current = { ...ctxRef.current, resources: { ...resources, [ore]: (resources[ore] || 0) + mined } };
                c.setResources(r => ({ ...r, [ore]: (r[ore] || 0) + mined }));
                c.setGameStats(s => ({ ...s, oreMined: (s.oreMined || 0) + mined }));
            }
        }

        let fishPost = fishing.post;
        const rate = getFishPerMinute(fishing.worker, c.passiveFishing) * boosts.fishing.mult;
        if (rate > 0) {
            const total = fishPost.progress + (rate * seconds) / 60;
            const caught = Math.floor(total);
            fishPost = { ...fishPost, progress: total - caught, produced: fishPost.produced + caught };
            if (caught > 0) {
                const luck = fishing.worker && isIdealFor(fishing.worker.class, 'fishing') ? LEGENDARY_FISH_CHANCE : 0;
                let legendary = 0;
                for (let i = 0; i < caught; i++) {
                    const species = rollFishSpecies();
                    if (species) c.addFishSpecies(species, true);
                    if (Math.random() < luck) legendary++;
                }
                const { resources } = ctxRef.current;
                ctxRef.current = { ...ctxRef.current, resources: { ...resources, fish: (resources.fish || 0) + caught } };
                c.setResources(r => ({ ...r, fish: (r.fish || 0) + caught }));
                c.setGameStats(s => ({
                    ...s, fishCaught: (s.fishCaught || 0) + caught, legendaryFishCount: (s.legendaryFishCount || 0) + legendary
                }));
                if (legendary > 0) c.addLog(`🎣 ${fishing.worker?.name} pescou um PEIXE LENDÁRIO!`, 'achievement');
            }
        }

        let alchemyPost = alchemy.post;
        if (alchemy.worker) {
            const potion = POTIONS.find(p => p.id === current.settings.alchemyPotionId);
            const progress = Math.min(1, alchemyPost.progress + (getPotionsPerMinute(alchemy.worker) * boosts.alchemy.mult * seconds) / 60);
            const shouldBrew = Boolean(
                potion && progress >= 1 && shouldBrewOfficePotion(potion, ctxRef.current.resources, c.activePotions, ctxRef.current.heroes, now)
            );
            let brewed = false;
            if (shouldBrew && potion) {
                const result = c.brewPotion(potion.id);
                brewed = result !== false;
                if (brewed) {
                    const { resources } = ctxRef.current;
                    const updated = { ...resources };
                    potion.cost.forEach(entry => { updated[entry.type] = Math.max(0, (updated[entry.type] || 0) - entry.amount); });
                    ctxRef.current = { ...ctxRef.current, resources: updated };
                }
            }
            alchemyPost = { ...alchemyPost, progress: brewed ? 0 : progress, produced: alchemyPost.produced + (brewed ? 1 : 0) };
        }

        let gardenPost = garden.post;
        // Os canteiros crescem com a tela do Jardim fechada
        const grown = tickGarden(boostGrowth(c.gardenPlots, seconds, getGardenBonus(garden.worker, Boolean(c.passiveGarden)) * boosts.garden.mult), now, c.gardenSpeedMult);
        let plots = grown.some((p, i) => p !== c.gardenPlots[i]) ? grown : c.gardenPlots;
        if (garden.worker) {
            const res = tendGarden(plots, c.herbSpecies, c.gold);
            plots = res.plots;
            if (res.goldSpent > 0) c.setGold(g => Math.max(0, g - res.goldSpent));
            if (res.herbs > 0 && res.herbId) {
                gardenPost = { ...gardenPost, produced: gardenPost.produced + res.herbs };
                c.setResources(r => ({ ...r, herbs: (r.herbs || 0) + res.herbs }));
                c.addHerbSpecies(res.herbId, res.herbs);
            }
        }
        if (plots !== c.gardenPlots) {
            ctxRef.current = { ...c, gardenPlots: plots };
            c.setGardenPlots(plots);
        }

        let expeditionPost = expeditions.post;
        const target = EXPEDITIONS.find(e => e.id === current.settings.expeditionId);
        if (expeditions.worker && target && !c.activeExpeditions.some(e => e.id === target.id)) {
            const team = pickExpeditionTeam(c.heroes);
            if (team.length > 0) {
                const duration = Math.floor(target.duration * (1 - getBoostedTravelBonus(expeditions.worker, boosts.expeditions.mult)));
                // Adianta o contexto: outro ciclo pode rodar antes do próximo render
                ctxRef.current = {
                    ...ctxRef.current,
                    activeExpeditions: [...c.activeExpeditions, target],
                    heroes: c.heroes.map(h => (team.includes(h.id) ? { ...h, assignment: 'expedition' } : h))
                };
                c.startExpedition({ ...target, duration }, team);
                expeditionPost = { ...expeditionPost, produced: expeditionPost.produced + 1 };
            }
        }

        let marketPost = market.post;
        if (market.worker) {
            if (isSellersMarket(c.marketTrendType)) {
                const bonus = 1 + getSellBonus(market.worker) * boosts.market.mult;
                let earned = 0;
                (['copper', 'iron'] as const).forEach(ore => {
                    const surplus = Math.floor((c.resources[ore] || 0) - ORE_RESERVE);
                    if (surplus <= 0) return;
                    earned += c.sellOre(ore, surplus, bonus);
                    if (altar.worker && c.patronDeity) c.addFavor(surplus / ORES_PER_FAVOR);
                    const { resources } = ctxRef.current;
                    ctxRef.current = { ...ctxRef.current, resources: { ...resources, [ore]: resources[ore] - surplus } };
                });
                if (earned > 0) marketPost = { ...marketPost, produced: marketPost.produced + earned };
            }
            const item = pickPurchase(c.marketStock, current.settings.wishlist, c);
            if (item) {
                ctxRef.current = {
                    ...ctxRef.current,
                    marketStock: takeFromStock(c.marketStock, item.id),
                    [item.currency]: ctxRef.current[item.currency] - item.cost
                };
                c.buyMarketItem(item);
            }
        }

        let altarPost = altar.post;
        if (altar.worker && c.patronDeity) {
            const progress = Math.min(1, altarPost.progress + (getOfferingsPerMinute(altar.worker) * boosts.altar.mult * seconds) / 60);
            const offering = progress >= 1 ? pickOffering(current.settings.offerings, ctxRef.current) : null;
            if (offering) {
                ctxRef.current = { ...ctxRef.current, [offering]: ctxRef.current[offering] - OFFERING_COST[offering] };
                c.offerToDeity(offering);
            }
            // Sem o que oferecer, a oferenda fica pronta esperando
            altarPost = { ...altarPost, progress: offering ? 0 : progress, produced: altarPost.produced + (offering ? 1 : 0) };
        }

        let sanctuaryPost = sanctuary.post;
        if (sanctuary.worker) {
            const patient = pickPatient(ctxRef.current.heroes);
            if (patient) {
                const total = sanctuaryPost.progress + (getCalmPerMinute(sanctuary.worker) * boosts.sanctuary.mult * seconds) / 60;
                const calmed = Math.min(patient.insanity, Math.floor(total));
                sanctuaryPost = { ...sanctuaryPost, progress: total % 1, produced: sanctuaryPost.produced + calmed };
                if (calmed > 0) {
                    const calm = (list: Hero[]) => list.map(h => (h.id === patient.id ? { ...h, insanity: Math.max(0, h.insanity - calmed) } : h));
                    ctxRef.current = { ...ctxRef.current, heroes: calm(ctxRef.current.heroes) };
                    c.setHeroes(calm);
                }
            }
            const cure = pickCurse(ctxRef.current.heroes, current.settings.cureCurses, ctxRef.current.gold);
            if (cure) {
                ctxRef.current = {
                    ...ctxRef.current,
                    gold: ctxRef.current.gold - PURIFY_COST,
                    heroes: ctxRef.current.heroes.map(h => (h.id === cure.heroId ? { ...h, curses: h.curses?.filter(x => x !== cure.curse) } : h))
                };
                c.removeCurse(cure.heroId, cure.curse);
                sanctuaryPost = { ...sanctuaryPost, produced: sanctuaryPost.produced + 1 };
            }
        }

        if (forgePost !== current.forge || alchemyPost !== current.alchemy
            || altarPost !== current.altar || sanctuaryPost !== current.sanctuary || pantheon.post !== current.pantheon
            || fishPost !== current.fishing || gardenPost !== current.garden
            || expeditionPost !== current.expeditions || marketPost !== current.market) {
            commit({
                ...current, forge: forgePost, fishing: fishPost, alchemy: alchemyPost, garden: gardenPost, expeditions: expeditionPost, market: marketPost,
                altar: altarPost, sanctuary: sanctuaryPost, pantheon: pantheon.post
            });
        }
        return plots;
    }, [commit]);

    const { heroes, gold, gardenPlots, passiveFishing, passiveForge = false, passiveGarden = false, activeExpeditions, marketTrendType, resources, activePotions, fed, souls, divinity, monuments, patronDeity, deityLevel } = ctx;
    const views = useMemo((): Record<OfficeId, OfficeView> => {
        const boosts = getOfficeBoosts({ heroes, monuments, patronDeity, deityLevel, guardian: refreshPost(state.pantheon, heroes).worker });
        const { settings } = state;
        const selectedPotion = POTIONS.find(p => p.id === settings.alchemyPotionId);
        const cursed = heroes.some(h => h.unlocked && h.curses?.some(x => settings.cureCurses.includes(x)));
        const now = Date.now();
        return Object.fromEntries(OFFICE_IDS.map(id => {
        const { post, worker } = refreshPost(state[id], heroes);
        const staffed = post.slots.some(Boolean);
        const cheapest = Math.min(...Object.values(SEEDS).map(s => s.cost));
        const { mult, sources } = boosts[id];
        const rate = getFishPerMinute(worker, passiveFishing) * mult;
        const warning = staffed && !worker ? 'Todos descansando. Um reserva evita a parada.'
            : id === 'alchemy' && worker && selectedPotion && !canAffordPotion(selectedPotion, resources)
                ? 'Faltam ingredientes para a poção escolhida.'
            : id === 'garden' && worker && gardenPlots.some(p => p.unlocked && !p.seed) && gold * SEED_GOLD_SHARE < cheapest
                ? `Sem plantar: usa até ${SEED_GOLD_SHARE * 100}% do ouro, e faltam ${Math.ceil(cheapest / SEED_GOLD_SHARE - gold)} de ouro.`
                : id === 'expeditions' && worker && pickExpeditionTeam(heroes).length === 0
                    && !activeExpeditions.some(e => e.id === state.settings.expeditionId)
                    ? 'Nenhum herói livre para viajar. Tire alguém do combate ou recrute.'
                : id === 'altar' && !patronDeity ? 'Escolha um deus padroeiro para receber as oferendas.'
                : id === 'altar' && worker && !Object.values(settings.offerings).some(o => o.enabled) ? 'Marque abaixo o que pode ser oferecido.'
                : id === 'sanctuary' && worker && cursed && gold * PURIFY_GOLD_SHARE < PURIFY_COST
                    ? `Maldição à espera: usa até ${PURIFY_GOLD_SHARE * 100}% do ouro, então precisa de ${(PURIFY_COST / PURIFY_GOLD_SHARE).toLocaleString('pt-BR')}.`
                    : null;
        const holdsOre = (resources.copper || 0) > ORE_RESERVE || (resources.iron || 0) > ORE_RESERVE;
        const note = id === 'alchemy' && worker && selectedPotion && selectedPotion.duration > 0
                && activePotions.some(p => p.id === selectedPotion.id && p.endTime > now)
                ? 'Elixir ativo; renova assim que acabar.'
            : id === 'expeditions' && fed ? 'Equipe alimentada pela Taverna: viagem 15% mais rápida.'
            : id === 'market' && worker && holdsOre && !isSellersMarket(marketTrendType) ? 'Guardando os minérios até a alta do mercado.'
            : id === 'altar' && worker && patronDeity && state.altar.progress >= 1 && Object.values(settings.offerings).some(o => o.enabled)
                && !pickOffering(settings.offerings, { souls, divinity }) ? 'Oferenda pronta, esperando passar da reserva.'
            : id === 'sanctuary' && worker && !cursed && !pickPatient(heroes) ? 'Nenhum herói abalado no momento.'
                : null;
        const num = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
        const labels: Record<OfficeId, () => string> = {
            forge: () => `${num(getOresPerMinute(worker, settings.forgeOre, passiveForge) * mult)} ${ORE_LABELS[settings.forgeOre]}/min`,
            fishing: () => `${num(rate)} peixe(s) por minuto`,
            alchemy: () => `${num(getPotionsPerMinute(worker) * mult * 60)} poção(ões)/hora`,
            garden: () => `Crescimento +${Math.round(getGardenBonus(worker, passiveGarden) * mult * 100)}%`,
            expeditions: () => `Viagem ${Math.round(getBoostedTravelBonus(worker, mult) * 100)}% mais rápida`,
            market: () => `Vende ${Math.round(getSellBonus(worker) * mult * 100)}% mais caro`,
            altar: () => `${num(getOfferingsPerMinute(worker) * mult * 60)} oferenda(s) por hora`,
            sanctuary: () => `${num(getCalmPerMinute(worker) * mult)} de insanidade por minuto`,
            pantheon: () => `Outros ofícios ${boosts.sanctuary.sources.find(s => s.startsWith('Guardião'))?.replace('Guardião ', '') ?? ''}`
        };
        const rateLabel = worker || (id === 'fishing' && rate > 0) ? labels[id]() : 'Parado';
        return [id, { post, worker, rateLabel, warning, note, boosts: sources }];
        })) as Record<OfficeId, OfficeView>;
    }, [state, heroes, gold, gardenPlots, passiveFishing, passiveForge, passiveGarden, activeExpeditions, marketTrendType, resources, activePotions, fed, souls, divinity, monuments, patronDeity, deityLevel]);

    return useMemo(
        () => ({ state, views, hydrate, assign, release, updateSettings, runOffline: setPendingOffline, tick, workingIds }),
        [state, views, hydrate, assign, release, updateSettings, tick]
    );
};

export type Offices = ReturnType<typeof useOffices>;
