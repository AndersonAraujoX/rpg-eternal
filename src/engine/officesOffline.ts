import { rollFishSpecies, type FishSpecies } from './fishing';
import { SEED_HERBS, tickGarden } from './garden';
import { generateRandomTrend } from './marketDynamics';
import {
    LEGENDARY_FISH_CHANCE, OFFERING_COST, OFFICE_IDS, ORE_RESERVE, boostGrowth, getBoostedTravelBonus, getCalmPerMinute,
    getFishPerMinute, getGardenBonus, getOfferingsPerMinute, getOfficeBoosts, getOresPerMinute, getPotionsPerMinute, getSellBonus, isIdealFor, isSellersMarket,
    pickExpeditionTeam, pickOffering, pickPatient, refreshPost, tendGarden,
    type ForgeOreType, type OfferingType, type OfficeBoost, type OfficeId, type OfficesState
} from './offices';
import { EXPEDITIONS, POTIONS, SEEDS, type Expedition, type GardenPlot, type Hero, type MarketTrendType, type Resources } from './types';

const STEP_SECONDS = 30;
const HOUR = 3600;
/** Mesmos ritmos do jogo aberto: +0,1 por segundo trabalhando, -1 parado */
const FATIGUE_PER_SECOND = 0.1;
const REST_PER_SECOND = 1;

export interface OfflineInput {
    seconds: number;
    now: number;
    offices: OfficesState;
    heroes: Hero[];
    gold: number;
    souls: number;
    divinity: number;
    ores: { copper: number; iron: number };
    resources?: Partial<Resources>;
    herbSpecies: Record<string, number>;
    gardenPlots: GardenPlot[];
    gardenSpeedMult: number;
    passiveFishing: boolean;
    passiveForge?: boolean;
    passiveGarden?: boolean;
    activeExpeditions: Expedition[];
    /** Fração do tempo de viagem que o mascote economiza */
    petTripReduction: number;
    monuments: (string | null)[];
    patronDeity: string | null;
    deityLevel: number;
}

export interface OfflineResult {
    offices: OfficesState;
    /** Fadiga final de quem tem ofício */
    fatigue: Record<string, number>;
    oresMined: Record<ForgeOreType, number>;
    sedativesBrewed: number;
    alchemySpent: { herbs: number; fish: number };
    fish: number;
    legendaryFish: number;
    fishSpecies: Partial<Record<FishSpecies, number>>;
    herbs: Record<string, number>;
    seedGold: number;
    gardenPlots: GardenPlot[];
    /** Viagens feitas; a última pode ainda estar em andamento */
    trips: Expedition[];
    /** Venda na primeira alta do mercado */
    sale: { copper: number; iron: number; bonus: number; trend: MarketTrendType; withPriest: boolean } | null;
    offerings: Record<OfferingType, number>;
    /** Insanidade removida por herói */
    calmed: Record<string, number>;
}

/** Repete, em passos curtos, o que os ofícios fariam com o jogo aberto. */
export const simulateOfflineOffices = (input: OfflineInput, random: () => number = Math.random): OfflineResult => {
    const { now, patronDeity } = input;
    const seconds = Math.max(0, Math.floor(input.seconds));
    const start = now - seconds * 1000;

    const posts = Object.fromEntries(OFFICE_IDS.map(id => [id, { ...input.offices[id] }])) as Record<OfficeId, OfficesState[OfficeId]>;
    const staffIds = new Set(OFFICE_IDS.flatMap(id => posts[id].slots.filter((s): s is string => s !== null)));
    const staff = input.heroes.filter(h => staffIds.has(h.id)).map(h => ({ ...h }));
    const patients = input.heroes.map(h => ({ ...h }));

    const out: OfflineResult = {
        offices: input.offices, fatigue: {}, oresMined: { copper: 0, iron: 0, mithril: 0 }, sedativesBrewed: 0, alchemySpent: { herbs: 0, fish: 0 },
        fish: 0, legendaryFish: 0, fishSpecies: {}, herbs: {}, seedGold: 0,
        gardenPlots: input.gardenPlots, trips: [], sale: null, offerings: { souls: 0, divinity: 0 }, calmed: {}
    };
    let { gold } = input;
    const wallet = { souls: input.souls, divinity: input.divinity };
    const herbStock = { ...input.herbSpecies };
    let herbsAvail = input.resources?.herbs ?? 0;
    let fishAvail = input.resources?.fish ?? 0;
    const sedativePotion = POTIONS.find(p => p.id === 'pot_sedative');
    const sedativeHerbsCost = sedativePotion?.cost.find(c => c.type === 'herbs')?.amount ?? 8;
    const sedativeFishCost = sedativePotion?.cost.find(c => c.type === 'fish')?.amount ?? 2;

    const target = EXPEDITIONS.find(e => e.id === input.offices.settings.expeditionId);
    const away = input.activeExpeditions.find(e => e.id === target?.id);
    let tripEnd = away ? (away.startTime || 0) + away.duration * 1000 : start;
    const travelers = input.heroes.map(h => (away?.heroIds.includes(h.id) ? { ...h, assignment: 'none' as const } : h));
    const team = pickExpeditionTeam(travelers);

    let boosts: Record<OfficeId, OfficeBoost> | null = null;
    let guardianId: string | null = null;

    for (let elapsed = 0; elapsed < seconds; elapsed += STEP_SECONDS) {
        const step = Math.min(STEP_SECONDS, seconds - elapsed);
        const time = start + (elapsed + step) * 1000;
        const workers = {} as Record<OfficeId, Hero | null>;
        for (const id of OFFICE_IDS) {
            const res = refreshPost(posts[id], staff);
            posts[id] = res.post;
            workers[id] = res.worker;
        }
        const guardian = workers.pantheon;
        if (!boosts || (guardian?.id ?? null) !== guardianId) {
            guardianId = guardian?.id ?? null;
            boosts = getOfficeBoosts({ ...input, guardian });
        }

        // Forja
        const forgeRate = getOresPerMinute(workers.forge, input.offices.settings.forgeOre, Boolean(input.passiveForge));
        if (forgeRate > 0) {
            const ore = input.offices.settings.forgeOre;
            const oreTotal = posts.forge.progress + (forgeRate * boosts.forge.mult * step) / 60;
            const mined = Math.floor(oreTotal);
            posts.forge = { ...posts.forge, progress: oreTotal - mined, produced: posts.forge.produced + mined };
            if (mined > 0) out.oresMined[ore] += mined;
        }

        // Pesca
        const fishTotal = posts.fishing.progress + (getFishPerMinute(workers.fishing, input.passiveFishing) * boosts.fishing.mult * step) / 60;
        const caught = Math.floor(fishTotal);
        posts.fishing = { ...posts.fishing, progress: fishTotal - caught, produced: posts.fishing.produced + caught };
        out.fish += caught;
        fishAvail += caught;
        for (let i = 0; i < caught; i++) {
            const species = rollFishSpecies(random);
            if (species) out.fishSpecies[species] = (out.fishSpecies[species] || 0) + 1;
            if (workers.fishing && isIdealFor(workers.fishing.class, 'fishing') && random() < LEGENDARY_FISH_CHANCE) out.legendaryFish++;
        }

        // Alquimia (offline apenas sedativos estocáveis)
        if (workers.alchemy && input.offices.settings.alchemyPotionId === 'pot_sedative') {
            const progress = Math.min(1, posts.alchemy.progress + (getPotionsPerMinute(workers.alchemy) * boosts.alchemy.mult * step) / 60);
            if (progress >= 1 && herbsAvail >= sedativeHerbsCost && fishAvail >= sedativeFishCost) {
                herbsAvail -= sedativeHerbsCost;
                fishAvail -= sedativeFishCost;
                out.alchemySpent.herbs += sedativeHerbsCost;
                out.alchemySpent.fish += sedativeFishCost;
                out.sedativesBrewed++;
                posts.alchemy = { ...posts.alchemy, progress: 0, produced: posts.alchemy.produced + 1 };
            } else {
                posts.alchemy = { ...posts.alchemy, progress };
            }
        }

        // Jardim: sem jardineiro, os canteiros crescem pelo relógio ao voltar
        if (workers.garden) {
            let plots = tickGarden(
                boostGrowth(out.gardenPlots, step, getGardenBonus(workers.garden, Boolean(input.passiveGarden)) * boosts.garden.mult), time, input.gardenSpeedMult
            );
            for (let action = 0; action < step; action++) {
                const res = tendGarden(plots, herbStock, gold);
                if (res.plots === plots) break;
                plots = res.plots.map((p, i) => (p.seed && !plots[i].seed ? { ...p, plantedAt: time } : p));
                gold -= res.goldSpent;
                out.seedGold += res.goldSpent;
                if (res.herbId) {
                    herbStock[res.herbId] = (herbStock[res.herbId] || 0) + res.herbs;
                    out.herbs[res.herbId] = (out.herbs[res.herbId] || 0) + res.herbs;
                    herbsAvail += res.herbs;
                    posts.garden = { ...posts.garden, produced: posts.garden.produced + res.herbs };
                }
            }
            out.gardenPlots = plots;
        }

        // Expedições
        if (workers.expeditions && target && team.length > 0 && time >= tripEnd) {
            const mastered = Math.floor(target.duration * (1 - getBoostedTravelBonus(workers.expeditions, boosts.expeditions.mult)));
            const duration = Math.max(10, Math.floor(mastered * (1 - input.petTripReduction)));
            out.trips.push({ ...target, heroIds: team, duration, startTime: time });
            posts.expeditions = { ...posts.expeditions, produced: posts.expeditions.produced + 1 };
            tripEnd = time + duration * 1000;
        }

        // Mercado: o humor muda de hora em hora
        const newHour = Math.floor((elapsed + step) / HOUR) > Math.floor(elapsed / HOUR);
        if (newHour && workers.market && !out.sale) {
            const copper = Math.max(0, Math.floor(input.ores.copper - ORE_RESERVE));
            const iron = Math.max(0, Math.floor(input.ores.iron - ORE_RESERVE));
            const trend = generateRandomTrend().type;
            if (copper + iron > 0 && isSellersMarket(trend)) {
                out.sale = {
                    copper, iron, trend,
                    bonus: 1 + getSellBonus(workers.market) * boosts.market.mult,
                    withPriest: Boolean(workers.altar && patronDeity)
                };
            }
        }

        // Altar
        if (workers.altar && patronDeity) {
            const progress = Math.min(1, posts.altar.progress + (getOfferingsPerMinute(workers.altar) * boosts.altar.mult * step) / 60);
            const offering = progress >= 1 ? pickOffering(input.offices.settings.offerings, wallet) : null;
            if (offering) {
                wallet[offering] -= OFFERING_COST[offering];
                out.offerings[offering]++;
            }
            posts.altar = { ...posts.altar, progress: offering ? 0 : progress, produced: posts.altar.produced + (offering ? 1 : 0) };
        }

        // Santuário: as maldições marcadas saem assim que o jogo volta
        const patient = workers.sanctuary ? pickPatient(patients) : null;
        if (patient) {
            const total = posts.sanctuary.progress + (getCalmPerMinute(workers.sanctuary) * boosts.sanctuary.mult * step) / 60;
            const calmed = Math.min(patient.insanity, Math.floor(total));
            patient.insanity -= calmed;
            if (calmed > 0) out.calmed[patient.id] = (out.calmed[patient.id] || 0) + calmed;
            posts.sanctuary = { ...posts.sanctuary, progress: total % 1, produced: posts.sanctuary.produced + calmed };
        }

        const working = new Set(OFFICE_IDS.map(id => workers[id]?.id));
        staff.forEach(h => {
            const delta = working.has(h.id) ? FATIGUE_PER_SECOND : -REST_PER_SECOND;
            h.fatigue = Math.max(0, Math.min(100, (h.fatigue || 0) + delta * step));
        });
    }

    staff.forEach(h => { out.fatigue[h.id] = h.fatigue || 0; });
    out.offices = { ...input.offices, ...posts };
    return out;
};

const HERB_NAMES = new Map(Object.keys(SEEDS).map(s => {
    const herb = SEED_HERBS[s as keyof typeof SEED_HERBS];
    return [herb.id, herb.name] as const;
}));

const n = (v: number) => Math.floor(v).toLocaleString('pt-BR');

/** Linhas do resumo de volta; vazio quando nenhum ofício rendeu. */
export const describeOfflineOffices = (res: OfflineResult, saleGold: number, now: number): string[] => {
    const lines: string[] = [];
    const ores = [
        res.oresMined.copper > 0 && `+${n(res.oresMined.copper)} cobre`,
        res.oresMined.iron > 0 && `+${n(res.oresMined.iron)} ferro`,
        res.oresMined.mithril > 0 && `+${n(res.oresMined.mithril)} mithril`
    ].filter(Boolean);
    if (ores.length > 0) lines.push(`Forja: ${ores.join(', ')}.`);
    if (res.fish > 0) lines.push(`Pesca: +${n(res.fish)} peixes${res.legendaryFish > 0 ? `, ${n(res.legendaryFish)} lendário(s)` : ''}.`);
    if (res.sedativesBrewed > 0) lines.push(`Alquimia: +${n(res.sedativesBrewed)} sedativo(s) alquímico(s).`);
    const herbs = Object.entries(res.herbs);
    if (herbs.length > 0) {
        lines.push(`Jardim: ${herbs.map(([id, amount]) => `+${n(amount)} ${HERB_NAMES.get(id) ?? id}`).join(', ')} (${n(res.seedGold)} de Ouro em sementes).`);
    }
    const done = res.trips.filter(t => (t.startTime || 0) + t.duration * 1000 <= now).length;
    if (done > 0) lines.push(`Expedições: ${n(done)} de volta com as recompensas.`);
    if (saleGold > 0) lines.push(`Mercado: +${n(saleGold)} de Ouro em minérios.`);
    const { souls, divinity } = res.offerings;
    if (souls + divinity > 0) {
        const spent = [
            souls > 0 && `${n(souls * OFFERING_COST.souls)} Almas`, divinity > 0 && `${n(divinity * OFFERING_COST.divinity)} de Divindade`
        ].filter(Boolean).join(' e ');
        lines.push(`Altar: ${n(souls + divinity)} oferendas (${spent}).`);
    }
    const calmed = Object.values(res.calmed).reduce((a, b) => a + b, 0);
    if (calmed > 0) lines.push(`Santuário: -${n(calmed)} de insanidade.`);
    return lines;
};
