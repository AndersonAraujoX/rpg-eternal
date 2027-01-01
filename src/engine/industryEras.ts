import type { MachineNode } from './industry';

/**
 * As eras da Indústria. Cada passagem tem duas metades com papéis separados:
 * a M.E.G. descobre a planta da era (`blueprintTechId`) e a fábrica entrega a cota que a constrói.
 * As entregas são aceitas antes de a planta chegar, então as duas metades andam ao mesmo tempo.
 */
export type IndustryEra = 0 | 1 | 2 | 3 | 4;

export interface EraProject {
    /** A era que este projeto constrói */
    era: IndustryEra;
    name: string;
    /** Com artigo, para frases: "Era do Vapor" */
    title: string;
    blueprintTechId: string;
    quota: Readonly<Record<string, number>>;
    /** Ciência que a era passa a produzir */
    scienceId: string;
    unlocks: readonly string[];
}

export const STEAM_SCIENCE = 'science_red';
export const LIMINAL_SCIENCE = 'science_blue';
export const NUCLEAR_SCIENCE = 'science_yellow';
export const COSMIC_SCIENCE = 'science_white';

export const BASE_ERA_NAME = 'Base';
export const LAST_ERA: IndustryEra = 4;

export const ERA_PROJECTS: readonly EraProject[] = [
    {
        era: 1, name: 'Vapor', title: 'Era do Vapor', blueprintTechId: 'steam_engine', scienceId: STEAM_SCIENCE,
        quota: { iron_ingot: 200, iron_gear: 100 },
        unlocks: ['Aço', 'Munição Sobrecarregada', 'Ciência de Vapor', 'Purificador de Ar']
    },
    {
        era: 2, name: 'Supercondutores', title: 'Era dos Supercondutores', blueprintTechId: 'superconductors_liminal', scienceId: LIMINAL_SCIENCE,
        quota: { steel_plate: 300, basic_circuit: 150, [STEAM_SCIENCE]: 100 },
        unlocks: ['Petróleo', 'Plástico', 'Painel Solar', 'Drones', 'Adrenalina', 'Ciência Liminal']
    },
    {
        era: 3, name: 'Nuclear', title: 'Era Nuclear', blueprintTechId: 'fission_nuclear', scienceId: NUCLEAR_SCIENCE,
        quota: { advanced_circuit: 250, battery: 120, [LIMINAL_SCIENCE]: 100 },
        unlocks: ['Urânio', 'Reator Nuclear', 'Escudo de Campo', 'Célula Nuclear', 'Ciência Nuclear']
    },
    {
        era: 4, name: 'Foguete', title: 'Era do Foguete', blueprintTechId: 'hyperdense_alloy_hull', scienceId: COSMIC_SCIENCE,
        quota: { processing_unit: 200, uranium_fuel_cell: 50, [NUCLEAR_SCIENCE]: 100 },
        unlocks: ['Silo de Foguete', 'Satélite', 'Ciência Cósmica']
    }
];

export const getEraName = (era: IndustryEra): string => ERA_PROJECTS.find(p => p.era === era)?.name ?? BASE_ERA_NAME;

export const getEraTitle = (era: IndustryEra): string => ERA_PROJECTS.find(p => p.era === era)?.title ?? 'Base da fábrica';

// ── O que cada era abre ─────────────────────────────────────────────────────

/** As máquinas que não estão aqui já vêm prontas. O Motor a Vapor é uma delas: sem energia não há engrenagens. */
export const MACHINE_ERAS: Readonly<Record<string, IndustryEra>> = {
    air_purifier: 1,
    solar_panel: 2,
    oil_refinery: 2,
    chemical_plant: 2,
    centrifuge: 3,
    nuclear_reactor: 3,
    research_lab: 4,
    rocket_silo: 4
};

/** A era de cada melhoria de nível: a do Mk2 e a do Mk3. */
export const TIER_ERAS: Readonly<Record<string, readonly IndustryEra[]>> = {
    burner_miner: [2, 3],
    stone_furnace: [1, 3],
    assembler_1: [2, 3]
};

const RECIPES_BY_ERA: Record<1 | 2 | 3 | 4, readonly string[]> = {
    1: ['clean_air', 'smelt_steel', 'craft_engine', 'craft_overcharged_ammo', 'craft_science_red'],
    2: [
        'gen_solar', 'pump_oil', 'refine_basic_oil', 'craft_plastic', 'craft_sulfur', 'craft_sulfuric_acid', 'craft_battery',
        'craft_advanced_circuit', 'craft_processing_unit', 'craft_electric_engine', 'craft_science_blue',
        'craft_speed_mod', 'craft_prod_mod', 'craft_adrenaline_shot'
    ],
    3: [
        'mine_uranium', 'process_uranium', 'craft_fuel_cell', 'gen_nuclear', 'craft_low_density', 'craft_science_yellow',
        'craft_field_shield_generators'
    ],
    4: ['craft_rocket_fuel', 'craft_rocket_control', 'craft_satellite']
};

export const RECIPE_ERAS: Readonly<Record<string, IndustryEra>> = Object.fromEntries(
    Object.entries(RECIPES_BY_ERA).flatMap(([era, ids]) => ids.map(id => [id, Number(era) as IndustryEra]))
);

/** Avançar de era acelera tudo o que já se fazia antes; no Foguete, a fábrica inteira. */
export const ERA_SPEED_BONUS = 0.20;
export const getEraBoost = (recipeId: string, era: IndustryEra): number =>
    (RECIPE_ERAS[recipeId] ?? 0) < era || era === LAST_ERA ? ERA_SPEED_BONUS : 0;

/** Pesquisas da M.E.G. de saves antigos que já abriam parte de uma era. */
const LEGACY_BLUEPRINTS: Record<string, IndustryEra> = { large_mining: 2, quantum_automation: 3, silicon_network: 3 };

/** A era mais alta cuja planta a M.E.G. já descobriu; ela vale também para as anteriores. */
export const getBlueprintEra = (megTechs: readonly string[]): IndustryEra => megTechs.reduce<IndustryEra>((best, id) => {
    const era = ERA_PROJECTS.find(p => p.blueprintTechId === id)?.era ?? LEGACY_BLUEPRINTS[id] ?? 0;
    return era > best ? era : best;
}, 0);

/** O projeto em andamento; `null` depois do Foguete. */
export const getNextProject = (era: IndustryEra): EraProject | null => ERA_PROJECTS.find(p => p.era === era + 1) ?? null;

// ── Tempo que falta ─────────────────────────────────────────────────────────

export interface QuotaEta {
    status: 'done' | 'stopped' | 'running';
    /** `null` enquanto nada é produzido */
    seconds: number | null;
    text: string;
}

const formatEta = (seconds: number): string => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
};

export function calculateQuotaEta(missingAmount: number, ratePerSecond: number): QuotaEta {
    if (missingAmount <= 0) return { status: 'done', seconds: 0, text: 'Completo' };
    const seconds = Math.ceil(missingAmount / ratePerSecond);
    if (!(ratePerSecond > 0) || !Number.isFinite(seconds)) return { status: 'stopped', seconds: null, text: 'Parado — sem produção' };
    return { status: 'running', seconds, text: `Faltam ${formatEta(seconds)} no ritmo atual` };
}

// ── Entrega ─────────────────────────────────────────────────────────────────

/** Quanto de cada item já foi entregue ao projeto em andamento. */
export type QuotaDelivery = Record<string, number>;

export interface EraState {
    era?: IndustryEra;
    quotaDelivered?: QuotaDelivery;
    inventory: Record<string, number>;
}

export interface QuotaLine {
    itemId: string;
    required: number;
    delivered: number;
    /** Unidades no estoque que já podem ser entregues */
    ready: number;
    eta: QuotaEta;
}

export function getQuotaLines(state: EraState, flowPerSecond: Record<string, number> = {}): QuotaLine[] {
    const project = getNextProject(state.era ?? 0);
    if (!project) return [];
    return Object.entries(project.quota).map(([itemId, required]) => {
        const delivered = Math.min(required, state.quotaDelivered?.[itemId] ?? 0);
        const stock = Math.max(0, Math.floor(state.inventory[itemId] || 0));
        const ready = Math.min(required - delivered, stock);
        return {
            itemId, required, delivered, ready,
            eta: calculateQuotaEta(required - delivered - ready, flowPerSecond[itemId] ?? 0)
        };
    });
}

/** Passa o que há no estoque para o projeto, só até completar a cota. */
export function deliverToQuota<T extends EraState>(state: T): T {
    const ready = getQuotaLines(state).filter(line => line.ready > 0);
    if (ready.length === 0) return state;
    const inventory = { ...state.inventory };
    const quotaDelivered = { ...state.quotaDelivered };
    ready.forEach(({ itemId, delivered, ready: amount }) => {
        inventory[itemId] -= amount;
        quotaDelivered[itemId] = delivered + amount;
    });
    return { ...state, inventory, quotaDelivered };
}

/** Um motivo por vez: primeiro o que depende da fábrica, depois a planta da M.E.G. */
export type AdvanceBlock = 'quota' | 'blueprint' | 'finished' | null;

export function getAdvanceBlock(state: EraState, blueprintEra: IndustryEra): AdvanceBlock {
    const project = getNextProject(state.era ?? 0);
    if (!project) return 'finished';
    if (getQuotaLines(state).some(line => line.delivered < line.required)) return 'quota';
    return blueprintEra >= project.era ? null : 'blueprint';
}

export function advanceEra<T extends EraState>(state: T, blueprintEra: IndustryEra): T {
    if (getAdvanceBlock(state, blueprintEra) !== null) return state;
    return { ...state, era: ((state.era ?? 0) + 1) as IndustryEra, quotaDelivered: {} };
}

// ── Saves antigos ───────────────────────────────────────────────────────────

/** A era de cada pesquisa antiga. As que não estão aqui já cabiam na base. */
const LEGACY_TECH_ERAS: Record<string, IndustryEra> = {
    tech_steel_processing: 1,
    tech_automation_2: 1,
    tech_military_science: 1,
    tech_oil_processing: 2,
    tech_advanced_electronics: 2,
    tech_chemical_science: 2,
    tech_solar_energy: 2,
    tech_modules: 2,
    tech_processing_units: 2,
    tech_production_science: 2,
    tech_nuclear_power: 3,
    tech_utility_science: 3,
    tech_rocket_silo: 4,
    tech_space_productivity: 4
};

export interface LegacyFactory {
    unlockedTechs?: readonly string[];
    nodes?: readonly Pick<MachineNode, 'machineId' | 'recipeId' | 'tier'>[];
    /** Antes a planta da M.E.G. bastava para abrir a era */
    megTechs?: readonly string[];
    rocketsLaunched?: number;
    rocketPartsBuilt?: number;
}

const isEra = (value: unknown): value is IndustryEra => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= LAST_ERA;

/** Já vinham prontas antes das eras: usá-las não prova que a fábrica avançou. */
const FORMERLY_FREE_RECIPES = ['craft_overcharged_ammo', 'craft_science_red', 'craft_adrenaline_shot', 'craft_field_shield_generators'];

const getOperatedEra = ({ machineId, recipeId, tier = 1 }: Pick<MachineNode, 'machineId' | 'recipeId' | 'tier'>): number => Math.max(
    // O Laboratório vinha com o Vapor
    machineId === 'research_lab' ? 1 : MACHINE_ERAS[machineId] ?? 0,
    TIER_ERAS[machineId]?.[tier - 2] ?? 0,
    FORMERLY_FREE_RECIPES.includes(recipeId) ? 0 : RECIPE_ERAS[recipeId] ?? 0
);

/**
 * A era de um save. Um save novo já traz a sua; no antigo vale a mais alta entre as pesquisas,
 * as plantas da M.E.G., os foguetes e o que a fábrica já opera, para ninguém perder o que tinha.
 */
export function resolveSavedEra(savedEra: unknown, legacy: LegacyFactory): IndustryEra {
    if (isEra(savedEra)) return savedEra;
    const hasRocket = (legacy.rocketsLaunched ?? 0) > 0 || (legacy.rocketPartsBuilt ?? 0) > 0;
    return Math.max(
        hasRocket ? LAST_ERA : 0,
        getBlueprintEra(legacy.megTechs ?? []),
        ...(legacy.unlockedTechs ?? []).map(id => LEGACY_TECH_ERAS[id] ?? 0),
        ...(legacy.nodes ?? []).map(getOperatedEra)
    ) as IndustryEra;
}

export function sanitizeQuotaDelivery(value: unknown, era: IndustryEra): QuotaDelivery {
    const project = getNextProject(era);
    if (!project || !value || typeof value !== 'object') return {};
    const saved = value as Record<string, unknown>;
    return Object.fromEntries(Object.entries(project.quota)
        .map(([id, required]): [string, number] => [id, Math.min(required, Math.floor(Number(saved[id])))])
        .filter(([, amount]) => amount > 0));
}

/** Ciências que saíram do jogo e a que ficou no lugar de cada uma, uma por uma. */
const LEGACY_SCIENCES: Record<string, string> = {
    science_green: STEAM_SCIENCE,
    science_gray: STEAM_SCIENCE,
    science_purple: LIMINAL_SCIENCE
};

/** Pode rodar em todo carregamento: a ciência antiga some ao ser convertida. */
export function convertLegacyScience(saved: Record<string, number>): Record<string, number> {
    const inventory = { ...saved };
    Object.entries(LEGACY_SCIENCES).forEach(([oldId, newId]) => {
        if (inventory[oldId] > 0) inventory[newId] = (inventory[newId] || 0) + inventory[oldId];
        delete inventory[oldId];
    });
    return inventory;
}
