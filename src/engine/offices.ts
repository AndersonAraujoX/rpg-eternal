import { PRESTIGE_CLASSES } from './classes';
import { SEED_HERBS, harvestPlot, plantSeed } from './garden';
import { MARKET_CATALOG, getCatalogId } from './market';
import { EXPEDITIONS, POTIONS, SEEDS, type GardenPlot, type Hero, type MarketItem, type MarketTrendType, type Pet, type Potion, type Resources, type SeedType } from './types';

/**
 * Ofícios da Vila: um herói num posto sai do combate e faz aquela mecânica rodar sozinha.
 */
export type OfficeId = 'forge' | 'fishing' | 'alchemy' | 'garden' | 'expeditions' | 'market' | 'altar' | 'sanctuary' | 'pantheon';

export type ForgeOreType = 'copper' | 'iron' | 'mithril';

export const FORGE_ORES_PER_MINUTE: Record<ForgeOreType, number> = {
    copper: 4,
    iron: 2,
    mithril: 0.5
};

/** Taxa passiva básica da Forja quando a Era Industrial aposenta o microgerenciamento da Vila. */
export const ERA_FORGE_ORES_PER_MINUTE: Record<ForgeOreType, number> = {
    copper: 2,
    iron: 1,
    mithril: 0.25
};

/** Bônus passivo do Jardim quando a Era Industrial aposenta o microgerenciamento da Vila. */
export const ERA_GARDEN_SPEED_BONUS = 0.25;

export const POTIONS_PER_MINUTE = 0.25;

export interface OfficeDefinition {
    id: OfficeId;
    title: string;
    /** Classes que rendem o dobro; as evoluções delas também contam */
    idealClasses: string[];
    idealLabel: string;
    description: string;
    producedLabel: (total: string) => string;
}

export const OFFICES: Record<OfficeId, OfficeDefinition> = {
    forge: {
        id: 'forge',
        title: 'Ferreiro da Forja',
        idealClasses: ['Blacksmith', 'Miner'],
        idealLabel: 'Ferreiro ou Minerador',
        description: 'Minera cobre, ferro ou mithril continuamente na Mina Profunda.',
        producedLabel: n => `Já minerou ${n} minérios.`
    },
    fishing: {
        id: 'fishing',
        title: 'Pescador da Doca',
        idealClasses: ['Fisherman', 'Pirate', 'Viking'],
        idealLabel: 'Pescador, Pirata ou Viking',
        description: 'Pesca sozinho e guarda as espécies para a cozinha da Taverna.',
        producedLabel: n => `Já pescou ${n} peixes.`
    },
    alchemy: {
        id: 'alchemy',
        title: 'Alquimista',
        idealClasses: ['Alchemist', 'Sage'],
        idealLabel: 'Alquimista ou Sábio',
        description: 'Prepara a poção escolhida e renova elixires ativos quando acabam.',
        producedLabel: n => `Poções preparadas: ${n}.`
    },
    garden: {
        id: 'garden',
        title: 'Jardineiro',
        idealClasses: ['Druid', 'Alchemist'],
        idealLabel: 'Druida ou Alquimista',
        description: 'Colhe, replanta a erva que está em falta e acelera o crescimento.',
        producedLabel: n => `Já colheu ${n} ervas.`
    },
    expeditions: {
        id: 'expeditions',
        title: 'Mestre de Expedições',
        idealClasses: ['Ranger', 'Dragoon'],
        idealLabel: 'Patrulheiro ou Dragoon',
        description: 'Reenvia até 3 heróis livres, começando pelos de menor nível, e encurta a viagem.',
        producedLabel: n => `Expedições enviadas: ${n}.`
    },
    market: {
        id: 'market',
        title: 'Mercador',
        idealClasses: ['Rogue', 'Bard'],
        idealLabel: 'Ladino ou Bardo',
        description: 'Vende minérios na alta do mercado, por mais ouro, e compra os itens da sua lista.',
        producedLabel: n => `Já vendeu ${n} de Ouro.`
    },
    altar: {
        id: 'altar',
        title: 'Sacerdote do Altar',
        idealClasses: ['Paladin', 'Templar'],
        idealLabel: 'Paladino ou Templário',
        description: 'Faz oferendas ao seu deus sem passar da reserva que você definir.',
        producedLabel: n => `Oferendas feitas: ${n}.`
    },
    sanctuary: {
        id: 'sanctuary',
        title: 'Purificador',
        idealClasses: ['Healer', 'Monk'],
        idealLabel: 'Curandeiro ou Monge',
        description: 'Acalma a insanidade dos heróis e remove as maldições que você marcar.',
        producedLabel: n => `Insanidade e maldições removidas: ${n}.`
    },
    pantheon: {
        id: 'pantheon',
        title: 'Guardião do Panteão',
        idealClasses: ['Sage', 'Mage'],
        idealLabel: 'Sábio ou Mago',
        description: 'Aumenta o rendimento de todos os outros ofícios.',
        producedLabel: () => ''
    }
};

export const OFFICE_IDS = Object.keys(OFFICES) as OfficeId[];

/** Vaga 0 é o titular; vaga 1 é o reserva, que assume quando o titular cansa. */
export const OFFICE_SLOTS = 2;

export const FATIGUE_REST_AT = 90;
export const FATIGUE_BACK_AT = 20;

const FISH_PER_MINUTE = 1;
/** Pesca Passiva da Era Industrial, sem herói no posto */
export const ERA_FISH_PER_MINUTE = 0.2;
const GARDEN_SPEED_BONUS = 0.25;
const IDEAL_MULT = 2;
/** O jardineiro nunca gasta mais que esta fração do ouro em uma semente */
export const SEED_GOLD_SHARE = 0.2;
export const LEGENDARY_FISH_CHANCE = 0.005;
const TRAVEL_BONUS = 0.05;
const MAX_TRAVEL_BONUS = 0.3;
const SELL_BONUS = 0.1;
const MAX_SELL_BONUS = 0.6;
/** Minério que o mercador nunca vende */
export const ORE_RESERVE = 100;
/** O mercador nunca gasta mais que esta fração da moeda em um item */
export const PURCHASE_SHARE = 0.2;
export const EXPEDITION_TEAM_SIZE = 3;
/** Com prato da Taverna ativo, toda expedição parte alimentada */
export const FED_TRAVEL_BONUS = 0.15;
const OFFERINGS_PER_MINUTE = 0.2;
export const OFFERING_COST = { souls: 5000, divinity: 100 };
export type OfferingType = keyof typeof OFFERING_COST;
export const OFFERING_FAVOR = 500;

/** Soma favor e sobe quantos níveis ele pagar. */
export const applyFavor = (level: number, favor: number, gain: number): { level: number; favor: number } => {
    let nextLevel = Math.max(1, level);
    let nextFavor = favor + gain;
    while (nextFavor >= nextLevel * 1000) {
        nextFavor -= nextLevel * 1000;
        nextLevel++;
    }
    return { level: nextLevel, favor: nextFavor };
};
/** Com sacerdote no Altar, cada tantos minérios vendidos pelo mercador viram 1 de favor */
export const ORES_PER_FAVOR = 10;
const INSANITY_PER_MINUTE = 3;
export const PURIFY_COST = 50000;
/** O purificador nunca gasta mais que esta fração do ouro em uma maldição */
export const PURIFY_GOLD_SHARE = 0.2;
export const CURSE_NAMES: Record<string, string> = { blood: 'Sangue', evil: 'Mal', abyss: 'Abismo' };
const GUARDIAN_BONUS = 0.1;
const MAX_GUARDIAN_BONUS = 0.5;
const STATUE_BONUS = 0.25;
const MAX_DEITY_BONUS = 0.5;
const MAX_TOTAL_TRAVEL_BONUS = 0.5;

export interface OfficePost {
    slots: (string | null)[];
    /** Heróis descansando até a fadiga baixar */
    resting: string[];
    /** Fração do próximo peixe */
    progress: number;
    produced: number;
}

export interface OfficeSettings {
    /** Minério que o ferreiro minera na Mina Profunda */
    forgeOre: ForgeOreType;
    /** Poção que o alquimista prepara automaticamente */
    alchemyPotionId: string;
    /** Expedição que o Mestre repete */
    expeditionId: string;
    /** Itens que o mercador compra, por id do catálogo */
    wishlist: string[];
    /** O que o sacerdote oferece e quanto deixa guardado */
    offerings: Record<OfferingType, { enabled: boolean; reserve: number }>;
    /** Maldições que o purificador remove; todas têm um lado bom, então nenhuma vem marcada */
    cureCurses: string[];
}

export type OfficesState = Record<OfficeId, OfficePost> & { settings: OfficeSettings };

const emptyPost = (): OfficePost => ({ slots: Array(OFFICE_SLOTS).fill(null), resting: [], progress: 0, produced: 0 });

export const createOfficesState = (): OfficesState => ({
    forge: emptyPost(), fishing: emptyPost(), alchemy: emptyPost(), garden: emptyPost(), expeditions: emptyPost(), market: emptyPost(),
    altar: emptyPost(), sanctuary: emptyPost(), pantheon: emptyPost(),
    settings: {
        forgeOre: 'copper', alchemyPotionId: 'pot_str',
        expeditionId: EXPEDITIONS[0].id, wishlist: [], cureCurses: [],
        offerings: { souls: { enabled: false, reserve: OFFERING_COST.souls }, divinity: { enabled: false, reserve: OFFERING_COST.divinity } }
    }
});

const safeNumber = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : 0);

export const hydrateOffices = (saved: unknown): OfficesState => {
    const state = createOfficesState();
    if (!saved || typeof saved !== 'object') return state;
    const used = new Set<string>();
    for (const id of OFFICE_IDS) {
        const raw = (saved as Record<string, Partial<OfficePost> | undefined>)[id];
        if (!raw || typeof raw !== 'object') continue;
        const slots = Array.isArray(raw.slots) ? raw.slots : [];
        state[id] = {
            slots: state[id].slots.map((_, i) => {
                const heroId = slots[i];
                if (typeof heroId !== 'string' || used.has(heroId)) return null;
                used.add(heroId);
                return heroId;
            }),
            resting: Array.isArray(raw.resting) ? raw.resting.filter(r => typeof r === 'string') : [],
            progress: safeNumber(raw.progress) % 1,
            produced: Math.floor(safeNumber(raw.produced))
        };
    }
    const settings = (saved as { settings?: Partial<OfficeSettings> }).settings;
    if (settings && typeof settings === 'object') {
        if (settings.forgeOre === 'copper' || settings.forgeOre === 'iron' || settings.forgeOre === 'mithril') {
            state.settings.forgeOre = settings.forgeOre;
        }
        if (typeof settings.alchemyPotionId === 'string' && POTIONS.some(p => p.id === settings.alchemyPotionId)) {
            state.settings.alchemyPotionId = settings.alchemyPotionId;
        }
        if (EXPEDITIONS.some(e => e.id === settings.expeditionId)) state.settings.expeditionId = settings.expeditionId!;
        if (Array.isArray(settings.wishlist)) {
            state.settings.wishlist = MARKET_CATALOG.map(i => i.id).filter(id => settings.wishlist!.includes(id));
        }
        if (Array.isArray(settings.cureCurses)) {
            state.settings.cureCurses = Object.keys(CURSE_NAMES).filter(c => settings.cureCurses!.includes(c));
        }
        for (const type of Object.keys(OFFERING_COST) as OfferingType[]) {
            const saved = settings.offerings?.[type];
            if (saved && typeof saved === 'object') {
                state.settings.offerings[type] = { enabled: saved.enabled === true, reserve: safeNumber(saved.reserve) };
            }
        }
    }
    return state;
};

/** Classe de origem e quantas vezes o herói já evoluiu a partir de uma das classes ideais. */
const getIdealTier = (heroClass: string, office: OfficeId): number => {
    for (const base of OFFICES[office].idealClasses) {
        let current: string | undefined = base;
        for (let tier = 0; current; tier++) {
            if (current === heroClass) return tier;
            current = PRESTIGE_CLASSES[current];
        }
    }
    return -1;
};

export const isIdealFor = (heroClass: string, office: OfficeId): boolean => getIdealTier(heroClass, office) >= 0;

/** Evoluir zera o nível, então cada evolução vale os 50 níveis que custou. */
export const getOfficeEfficiency = (hero: Pick<Hero, 'class' | 'level'>, office: OfficeId): number => {
    const tier = getIdealTier(hero.class, office);
    const mastery = Math.min(200, Math.max(0, (hero.level || 1) - 1) + Math.max(0, tier) * 50);
    return (tier >= 0 ? IDEAL_MULT : 1) * (1 + mastery * 0.01);
};

export const getOresPerMinute = (worker: Hero | null, ore: ForgeOreType, eraUnlocked = false): number =>
    worker ? FORGE_ORES_PER_MINUTE[ore] * getOfficeEfficiency(worker, 'forge') : eraUnlocked ? ERA_FORGE_ORES_PER_MINUTE[ore] : 0;

export const getPotionsPerMinute = (worker: Hero | null): number =>
    worker ? POTIONS_PER_MINUTE * getOfficeEfficiency(worker, 'alchemy') : 0;

export const canAffordPotion = (potion: Potion, resources: Partial<Resources>): boolean =>
    potion.cost.every(c => (resources[c.type] || 0) >= c.amount);

export const shouldBrewOfficePotion = (
    potion: Potion,
    resources: Partial<Resources>,
    activePotions: { id: string; endTime: number }[],
    heroes: Pick<Hero, 'unlocked' | 'assignment' | 'isDead' | 'stats'>[],
    now: number
): boolean => {
    if (!canAffordPotion(potion, resources)) return false;
    if (potion.duration > 0) return !activePotions.some(p => p.id === potion.id && p.endTime > now);
    if (potion.effect === 'heal') {
        return heroes.some(h => h.unlocked && !h.isDead && h.assignment === 'combat' && h.stats.hp < h.stats.maxHp);
    }
    return true;
};

export const getFishPerMinute = (worker: Hero | null, eraUnlocked: boolean): number =>
    worker ? FISH_PER_MINUTE * getOfficeEfficiency(worker, 'fishing') : eraUnlocked ? ERA_FISH_PER_MINUTE : 0;

/** Quanto o jardineiro acelera o crescimento: 0,25 = +25%. */
export const getGardenBonus = (worker: Hero | null, eraUnlocked = false): number =>
    worker ? GARDEN_SPEED_BONUS * getOfficeEfficiency(worker, 'garden') : eraUnlocked ? ERA_GARDEN_SPEED_BONUS : 0;

export const isOnDuty = (hero: Hero | undefined): hero is Hero =>
    Boolean(hero && hero.unlocked && !hero.isDead && hero.assignment === 'office');

/** Motivo para recusar o herói no posto, ou `null` se ele pode assumir. */
export const getAssignBlock = (hero: Hero | undefined, heroes: Hero[]): string | null => {
    if (!hero || !hero.unlocked || hero.isDead) return 'Herói indisponível.';
    if (hero.assignment === 'expedition') return `${hero.name} está em expedição.`;
    if (hero.assignment === 'office') return `${hero.name} já tem um ofício.`;
    if (hero.assignment === 'combat') {
        if (hero.curses?.includes('abyss')) return `${hero.name} está preso ao combate pela maldição do Abismo.`;
        if (heroes.filter(h => h.unlocked && h.assignment === 'combat').length <= 1) {
            return 'É o último herói em combate. Coloque outro na luta antes.';
        }
    }
    return null;
};

/** Atualiza vagas e descanso; devolve o herói que trabalha agora. */
export const refreshPost = (post: OfficePost, heroes: Hero[]): { post: OfficePost; worker: Hero | null } => {
    const byId = new Map(heroes.map(h => [h.id, h]));
    const slots = post.slots.map(id => (id && isOnDuty(byId.get(id)) ? id : null));
    const staff = slots.filter((id): id is string => id !== null).map(id => byId.get(id)!);
    const resting = staff
        .filter(h => (h.fatigue || 0) >= FATIGUE_REST_AT || (post.resting.includes(h.id) && (h.fatigue || 0) > FATIGUE_BACK_AT))
        .map(h => h.id);
    const same = slots.every((id, i) => id === post.slots[i])
        && resting.length === post.resting.length && resting.every(id => post.resting.includes(id));
    return {
        post: same ? post : { ...post, slots, resting },
        worker: staff.find(h => !resting.includes(h.id)) ?? null
    };
};

/** Semente cuja erva está mais em falta, contando o que já cresce nos canteiros e o ouro disponível. */
export const pickNeededSeed = (
    herbSpecies: Record<string, number>, plots: GardenPlot[], gold: number
): SeedType | null => {
    const affordable = (Object.keys(SEEDS) as SeedType[]).filter(s => SEEDS[s].cost <= gold * SEED_GOLD_SHARE);
    const expected = (s: SeedType) => (herbSpecies[SEED_HERBS[s].id] || 0)
        + plots.filter(p => p.seed === s).length * (SEEDS[s].harvestYield.min + SEEDS[s].harvestYield.max) / 2;
    return affordable.sort((a, b) => expected(a) - expected(b))[0] ?? null;
};

/** Adianta o plantio pelo tempo trabalhado: a conta de crescimento continua a mesma em todo o jogo. */
export const boostGrowth = (plots: GardenPlot[], seconds: number, bonus: number): GardenPlot[] =>
    bonus <= 0 || seconds <= 0 || !plots.some(p => p.seed && p.growth < 100)
        ? plots
        : plots.map(p => (p.seed && p.growth < 100 ? { ...p, plantedAt: p.plantedAt - seconds * 1000 * bonus } : p));

export interface GardenerResult {
    plots: GardenPlot[];
    goldSpent: number;
    herbs: number;
    herbId: string | null;
}

/** O jardineiro cuida de um canteiro por vez: colhe um maduro ou planta um vazio. */
export const tendGarden = (plots: GardenPlot[], herbSpecies: Record<string, number>, gold: number): GardenerResult => {
    const idle: GardenerResult = { plots, goldSpent: 0, herbs: 0, herbId: null };

    const ripe = plots.findIndex(p => p.unlocked && p.seed && p.growth >= 100);
    if (ripe >= 0) {
        const herbId = SEED_HERBS[plots[ripe].seed!].id;
        const res = harvestPlot(plots, ripe);
        return res.success ? { plots: res.newPlots, goldSpent: 0, herbs: res.yieldAmount, herbId } : idle;
    }

    const empty = plots.findIndex(p => p.unlocked && !p.seed);
    const seed = empty >= 0 ? pickNeededSeed(herbSpecies, plots, gold) : null;
    if (!seed) return idle;
    const res = plantSeed(plots, empty, seed, gold);
    return res.success ? { ...idle, plots: res.newPlots, goldSpent: res.cost } : idle;
};

/** Mascote na expedição: Quimera economiza 30% do tempo, lendário 15%. */
export const getPetTripReduction = (pets: Pick<Pet, 'assignment' | 'rarity' | 'chimera'>[]): number => {
    const pet = pets.find(p => p.assignment === 'expedition');
    if (!pet) return 0;
    return pet.rarity === 'chimera' || pet.chimera ? 0.3 : pet.rarity === 'legendary' ? 0.15 : 0;
};

/** Fração do tempo de viagem que o Mestre economiza. */
export const getTravelBonus = (worker: Hero | null): number =>
    worker ? Math.min(MAX_TRAVEL_BONUS, TRAVEL_BONUS * getOfficeEfficiency(worker, 'expeditions')) : 0;

/** Quanto o mercador vende mais caro: 0,2 = +20%. */
export const getSellBonus = (worker: Hero | null): number =>
    worker ? Math.min(MAX_SELL_BONUS, SELL_BONUS * getOfficeEfficiency(worker, 'market')) : 0;

/** Só vai quem está livre: ninguém sai do combate, da mina, da fogueira ou de outro posto. */
export const pickExpeditionTeam = (heroes: Hero[]): string[] => heroes
    .filter(h => h.unlocked && !h.isDead && h.assignment === 'none')
    .sort((a, b) => a.level - b.level)
    .slice(0, EXPEDITION_TEAM_SIZE)
    .map(h => h.id);

export const isSellersMarket = (trend: MarketTrendType | null | undefined): boolean =>
    trend === 'boom' || trend === 'bull' || trend === 'monopoly';

/** Próximo item do estoque que está na lista e cabe no orçamento. */
export const pickPurchase = (
    stock: MarketItem[], wishlist: string[], wallet: Record<MarketItem['currency'], number>
): MarketItem | null => stock.find(i =>
    i.stock > 0 && wishlist.includes(getCatalogId(i.id)) && i.cost <= (wallet[i.currency] || 0) * PURCHASE_SHARE
) ?? null;

/** Deus que abençoa cada ofício. */
const DEITY_OFFICES: Record<string, { name: string; offices: OfficeId[] }> = {
    gaya: { name: 'Gaya', offices: ['fishing', 'garden', 'alchemy'] },
    aurelius: { name: 'Aurelius', offices: ['market', 'forge'] },
    tenebris: { name: 'Tenebris', offices: ['expeditions'] }
};

export interface OfficeBoost {
    /** Multiplicador do rendimento do posto */
    mult: number;
    /** De onde vem, ex.: "Gaya +20%" */
    sources: string[];
}

export interface BoostContext {
    heroes: Hero[];
    monuments: (string | null)[];
    patronDeity: string | null;
    deityLevel: number;
    guardian: Hero | null;
}

const percent = (v: number) => `+${Math.round(v * 100)}%`;

/** Quanto o Guardião do Panteão soma nos outros ofícios; a estátua de um Sábio ou Mago o fortalece. */
const getGuardianBonus = (guardian: Hero | null, statueBonus: number): number =>
    guardian ? Math.min(MAX_GUARDIAN_BONUS, GUARDIAN_BONUS * getOfficeEfficiency(guardian, 'pantheon') * (1 + statueBonus)) : 0;

/** Soma, por ofício, os bônus do deus padroeiro, das estátuas e do guardião. */
export const getOfficeBoosts = ({ heroes, monuments, patronDeity, deityLevel, guardian }: BoostContext): Record<OfficeId, OfficeBoost> => {
    const statues = monuments
        .map(id => (id ? heroes.find(h => h.id === id && h.isAwakened) : undefined))
        .filter((h): h is Hero => Boolean(h));
    const statueBonus = (office: OfficeId) => statues.filter(h => isIdealFor(h.class, office)).length * STATUE_BONUS;
    const guardianBonus = getGuardianBonus(guardian, statueBonus('pantheon'));
    const deity = patronDeity ? DEITY_OFFICES[patronDeity] : undefined;
    const deityBonus = Math.min(MAX_DEITY_BONUS, 0.15 + (Math.max(1, deityLevel) - 1) * 0.05);

    return Object.fromEntries(OFFICE_IDS.map(id => {
        const statue = statueBonus(id);
        const sources: string[] = [];
        let mult = 1;
        if (statue > 0) {
            mult += statue;
            sources.push(`Estátua ${percent(statue)}`);
        }
        if (id === 'pantheon') return [id, { mult, sources }];
        // No Jardim, Gaya já acelera os canteiros mesmo sem jardineiro
        if (deity?.offices.includes(id) && id !== 'garden') {
            mult += deityBonus;
            sources.push(`${deity.name} ${percent(deityBonus)}`);
        }
        if (guardianBonus > 0) {
            mult += guardianBonus;
            sources.push(`Guardião ${percent(guardianBonus)}`);
        }
        return [id, { mult, sources }];
    })) as Record<OfficeId, OfficeBoost>;
};

export const getBoostedTravelBonus = (worker: Hero | null, mult: number): number =>
    Math.min(MAX_TOTAL_TRAVEL_BONUS, getTravelBonus(worker) * mult);

export const getOfferingsPerMinute = (worker: Hero | null): number =>
    worker ? OFFERINGS_PER_MINUTE * getOfficeEfficiency(worker, 'altar') : 0;

/** Oferenda que cabe sem mexer na reserva. */
export const pickOffering = (offerings: OfficeSettings['offerings'], wallet: Record<OfferingType, number>): OfferingType | null =>
    (Object.keys(OFFERING_COST) as OfferingType[]).find(type =>
        offerings[type].enabled && (wallet[type] || 0) - OFFERING_COST[type] >= offerings[type].reserve) ?? null;

export const getCalmPerMinute = (worker: Hero | null): number =>
    worker ? INSANITY_PER_MINUTE * getOfficeEfficiency(worker, 'sanctuary') : 0;

/** O herói mais abalado é atendido primeiro. */
export const pickPatient = (heroes: Hero[]): Hero | null => heroes
    .filter(h => h.unlocked && (h.insanity || 0) > 0)
    .sort((a, b) => b.insanity - a.insanity)[0] ?? null;

/** Próxima maldição marcada para remover, se o preço couber no orçamento. */
export const pickCurse = (heroes: Hero[], cureCurses: string[], gold: number): { heroId: string; curse: string } | null => {
    if (PURIFY_COST > gold * PURIFY_GOLD_SHARE) return null;
    for (const h of heroes) {
        const curse = h.unlocked ? h.curses?.find(c => cureCurses.includes(c)) : undefined;
        if (curse) return { heroId: h.id, curse };
    }
    return null;
};
