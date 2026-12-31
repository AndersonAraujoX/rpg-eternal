import { MACHINES, RECIPES } from './industry';
import { getRecipeLockText, type RecipeAccess } from './industryDiagnosis';
import { getMachineLock } from './industryMachines';

export type OrderClient = 'town' | 'guild' | 'meg';
export const ORDER_CLIENTS: readonly OrderClient[] = ['town', 'guild', 'meg'];

export interface OrderReward {
    gold?: number;
    guildXp?: number;
    scrap?: number;
    almondWater?: number;
    anomalyParts?: number;
}

export interface IndustryOrder {
    client: OrderClient;
    itemId: string;
    amount: number;
    reward: OrderReward;
}

/** Guardado por cliente. `itemId` prende o pedido atual, para ele não mudar no meio da produção. */
export interface OrderProgress {
    done: number;
    skips: number;
    itemId?: string;
}
export type OrdersState = Partial<Record<OrderClient, OrderProgress>>;

const POOLS: Record<OrderClient, readonly string[]> = {
    town: [
        'stone', 'copper_ingot', 'iron_ingot', 'iron_gear', 'transport_belt', 'steel_plate', 'basic_circuit',
        'dense_concrete', 'hydroponic_irrigation', 'plastic_bar', 'engine_unit', 'battery'
    ],
    guild: [
        'coal', 'iron_gear', 'steel_plate', 'overcharged_ammo', 'adrenaline_shot', 'science_gray',
        'reinforced_alloy', 'siege_catapult', 'Field_Shield_Generators'
    ],
    meg: [
        'iron_ore', 'copper_wire', 'basic_circuit', 'science_red', 'science_green', 'magnetic_coil',
        'Mapping_Drones', 'anomalous_microchip', 'advanced_circuit', 'science_blue', 'processing_unit'
    ]
};
/** Só entram os itens mais trabalhosos que a fábrica já sabe fazer */
const CHOICES = 5;

const FIRST_ORDER_EFFORT = 600;
const EFFORT_GROWTH = 0.25;
const MAX_GROWTH_ORDERS = 40;

const GOLD_PER_EFFORT = 10;
const GUILD_XP_PER_EFFORT = 0.5;
const SCRAP_PER_EFFORT = 1 / 40;

const recipeOf = (itemId: string) => RECIPES.find(r => r.outputs[itemId]);

const effortCache = new Map<string, number>();
/** Segundos de uma máquina básica para fazer uma unidade, somando toda a cadeia. */
export function getItemEffort(itemId: string): number {
    const cached = effortCache.get(itemId);
    if (cached !== undefined) return cached;
    const recipe = recipeOf(itemId);
    if (!recipe) return 1;
    const inputs = Object.entries(recipe.inputs).reduce((sum, [id, amount]) => sum + amount * getItemEffort(id), 0);
    const effort = (recipe.time + inputs) / recipe.outputs[itemId];
    effortCache.set(itemId, effort);
    return effort;
}

/** Receita, máquina e toda a cadeia de insumos liberadas. */
export function canProduce(itemId: string, access: RecipeAccess): boolean {
    const recipe = recipeOf(itemId);
    return recipe !== undefined
        && getRecipeLockText(recipe.id, access) === null
        && MACHINES.some(m => m.type === recipe.machineType && !getMachineLock(m.id, access.megTechs))
        && Object.keys(recipe.inputs).every(id => canProduce(id, access));
}

export const getOrderChoices = (client: OrderClient, access: RecipeAccess): string[] =>
    POOLS[client].filter(id => canProduce(id, access))
        .sort((a, b) => getItemEffort(a) - getItemEffort(b))
        .slice(-CHOICES);

function getReward(client: OrderClient, effort: number, done: number): OrderReward {
    if (client === 'town') return { gold: Math.round(effort * GOLD_PER_EFFORT) };
    if (client === 'guild') return { guildXp: Math.round(effort * GUILD_XP_PER_EFFORT) };
    return {
        scrap: Math.max(1, Math.round(effort * SCRAP_PER_EFFORT)),
        almondWater: 1,
        // Uma peça anômala a cada três entregas
        ...((done + 1) % 3 === 0 ? { anomalyParts: 1 } : {})
    };
}

/** Pedido atual do cliente; `null` se a fábrica ainda não faz nada do que ele quer. */
export function getOrder(client: OrderClient, orders: OrdersState | undefined, access: RecipeAccess): IndustryOrder | null {
    const { done = 0, skips = 0, itemId: pinned } = orders?.[client] ?? {};
    const choices = getOrderChoices(client, access);
    const itemId = pinned && POOLS[client].includes(pinned) ? pinned : choices[(done + skips) % choices.length];
    if (!itemId) return null;
    const target = FIRST_ORDER_EFFORT * (1 + EFFORT_GROWTH * Math.min(done, MAX_GROWTH_ORDERS));
    const amount = Math.max(1, Math.round(target / getItemEffort(itemId)));
    return { client, itemId, amount, reward: getReward(client, amount * getItemEffort(itemId), done) };
}

/** Passa ao próximo pedido, por entrega ou troca, sem repetir o item quando há outro. */
export function advanceOrder(
    client: OrderClient, orders: OrdersState | undefined, access: RecipeAccess, delivered: boolean
): OrdersState {
    const before = orders?.[client] ?? { done: 0, skips: 0 };
    const current = getOrder(client, orders, access)?.itemId;
    const choices = getOrderChoices(client, access);
    return {
        ...orders,
        [client]: {
            done: before.done + (delivered ? 1 : 0),
            skips: before.skips + (delivered ? 0 : 1),
            itemId: choices[(choices.indexOf(current ?? '') + 1) % choices.length] ?? current
        }
    };
}

export function sanitizeOrders(saved: unknown): OrdersState {
    if (!saved || typeof saved !== 'object') return {};
    const count = (value: unknown) => (typeof value === 'number' && value > 0 && Number.isFinite(value) ? Math.floor(value) : 0);
    return Object.fromEntries(ORDER_CLIENTS.flatMap(client => {
        const entry = (saved as Record<string, unknown>)[client] as Partial<OrderProgress> | null | undefined;
        if (!entry || typeof entry !== 'object') return [];
        const itemId = typeof entry.itemId === 'string' && POOLS[client].includes(entry.itemId) ? entry.itemId : undefined;
        return [[client, { done: count(entry.done), skips: count(entry.skips), ...(itemId ? { itemId } : {}) }]];
    }));
}
