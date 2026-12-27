export const COLLECTION_BRIDGE_CAPS = {
    bestiaryDamage: 0.5,
    cardHp: 0.6,
    cardLoot: 0.4,
    museumGold: 0.75,
    museumXp: 0.6,
} as const;

export const COLLECTION_BRIDGE_WEIGHTS = {
    bestiaryPerDiscovered: 0.01,
    bestiaryKillsLogFactor: 0.05,
    cardHpPerUnique: 0.015,
    cardHpCopiesLogFactor: 0.04,
    cardLootPerUnique: 0.01,
    cardLootCopiesLogFactor: 0.03,
    museumGoldPerItem: 0.01,
    museumGoldItemSoftCap: 20,
    museumGoldItemLogFactor: 0.05,
    museumGoldPerRelic: 0.03,
    museumGoldRelicSoftCap: 10,
    museumGoldRelicLogFactor: 0.06,
    museumXpPerItem: 0.008,
    museumXpItemSoftCap: 20,
    museumXpItemLogFactor: 0.04,
    museumXpPerRelic: 0.025,
    museumXpRelicSoftCap: 10,
    museumXpRelicLogFactor: 0.05,
} as const;

export interface CollectionCardLike {
    count?: number | null;
}

export interface CollectionBridgeInput {
    monsterKills?: Record<string, number> | null;
    cards?: ReadonlyArray<CollectionCardLike | null | undefined> | null;
    museumItems?: number | ReadonlyArray<unknown> | null;
    relicsCount?: number | null;
}

export interface CollectionBridgeSummary {
    discoveredMonsters: number;
    totalKills: number;
    uniqueCards: number;
    totalCardCopies: number;
    museumItemsCount: number;
    relicsCount: number;
}

export interface CollectionBridgeBonuses {
    bestiaryDamageBonus: number;
    cardHpBonus: number;
    cardLootBonus: number;
    museumGoldBonus: number;
    museumXpBonus: number;
    summary: CollectionBridgeSummary;
}

function sanitizeNonNegative(value: unknown): number {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
        return 0;
    }
    return value;
}

function clampBonus(value: number, cap: number): number {
    if (!Number.isFinite(value) || value <= 0) {
        return 0;
    }
    return Math.min(cap, Number(value.toFixed(6)));
}

function softCappedContribution(
    count: number,
    linearRate: number,
    softCapThreshold: number,
    logFactor: number,
): number {
    const safeCount = sanitizeNonNegative(count);
    const linearPart = Math.min(safeCount, softCapThreshold) * linearRate;
    const overflow = Math.max(0, safeCount - softCapThreshold);
    const logPart = overflow > 0 ? Math.log10(1 + overflow) * logFactor : 0;
    return linearPart + logPart;
}

export function calculateBestiaryBridge(
    monsterKills?: Record<string, number> | null,
): { bestiaryDamageBonus: number; discoveredMonsters: number; totalKills: number } {
    if (!monsterKills || typeof monsterKills !== 'object') {
        return { bestiaryDamageBonus: 0, discoveredMonsters: 0, totalKills: 0 };
    }

    let discoveredMonsters = 0;
    let totalKills = 0;

    for (const rawKills of Object.values(monsterKills)) {
        const kills = sanitizeNonNegative(rawKills);
        if (kills > 0) {
            discoveredMonsters += 1;
            totalKills += kills;
        }
    }

    if (totalKills === 0) {
        return { bestiaryDamageBonus: 0, discoveredMonsters: 0, totalKills: 0 };
    }

    const rawBonus =
        discoveredMonsters * COLLECTION_BRIDGE_WEIGHTS.bestiaryPerDiscovered +
        Math.log10(1 + totalKills) * COLLECTION_BRIDGE_WEIGHTS.bestiaryKillsLogFactor;

    return {
        bestiaryDamageBonus: clampBonus(rawBonus, COLLECTION_BRIDGE_CAPS.bestiaryDamage),
        discoveredMonsters,
        totalKills,
    };
}

export function calculateCardBridge(
    cards?: ReadonlyArray<CollectionCardLike | null | undefined> | null,
): { cardHpBonus: number; cardLootBonus: number; uniqueCards: number; totalCardCopies: number } {
    if (!Array.isArray(cards) || cards.length === 0) {
        return { cardHpBonus: 0, cardLootBonus: 0, uniqueCards: 0, totalCardCopies: 0 };
    }

    let uniqueCards = 0;
    let totalCardCopies = 0;

    for (const card of cards) {
        if (!card || typeof card !== 'object') {
            continue;
        }
        const count = sanitizeNonNegative(card.count);
        if (count > 0) {
            uniqueCards += 1;
            totalCardCopies += count;
        }
    }

    if (uniqueCards === 0) {
        return { cardHpBonus: 0, cardLootBonus: 0, uniqueCards: 0, totalCardCopies: 0 };
    }

    const rawHpBonus =
        uniqueCards * COLLECTION_BRIDGE_WEIGHTS.cardHpPerUnique +
        Math.log10(1 + totalCardCopies) * COLLECTION_BRIDGE_WEIGHTS.cardHpCopiesLogFactor;
    const rawLootBonus =
        uniqueCards * COLLECTION_BRIDGE_WEIGHTS.cardLootPerUnique +
        Math.log10(1 + totalCardCopies) * COLLECTION_BRIDGE_WEIGHTS.cardLootCopiesLogFactor;

    return {
        cardHpBonus: clampBonus(rawHpBonus, COLLECTION_BRIDGE_CAPS.cardHp),
        cardLootBonus: clampBonus(rawLootBonus, COLLECTION_BRIDGE_CAPS.cardLoot),
        uniqueCards,
        totalCardCopies,
    };
}

function resolveMuseumItemsCount(museumItems?: number | ReadonlyArray<unknown> | null): number {
    if (Array.isArray(museumItems)) {
        return museumItems.length;
    }
    return sanitizeNonNegative(museumItems);
}

export function calculateMuseumBridge(
    museumItems?: number | ReadonlyArray<unknown> | null,
    relicsCount?: number | null,
): { museumGoldBonus: number; museumXpBonus: number; museumItemsCount: number; relicsCount: number } {
    const safeItems = resolveMuseumItemsCount(museumItems);
    const safeRelics = sanitizeNonNegative(relicsCount);

    if (safeItems === 0 && safeRelics === 0) {
        return { museumGoldBonus: 0, museumXpBonus: 0, museumItemsCount: 0, relicsCount: 0 };
    }

    const rawGoldBonus =
        softCappedContribution(
            safeItems,
            COLLECTION_BRIDGE_WEIGHTS.museumGoldPerItem,
            COLLECTION_BRIDGE_WEIGHTS.museumGoldItemSoftCap,
            COLLECTION_BRIDGE_WEIGHTS.museumGoldItemLogFactor,
        ) +
        softCappedContribution(
            safeRelics,
            COLLECTION_BRIDGE_WEIGHTS.museumGoldPerRelic,
            COLLECTION_BRIDGE_WEIGHTS.museumGoldRelicSoftCap,
            COLLECTION_BRIDGE_WEIGHTS.museumGoldRelicLogFactor,
        );

    const rawXpBonus =
        softCappedContribution(
            safeItems,
            COLLECTION_BRIDGE_WEIGHTS.museumXpPerItem,
            COLLECTION_BRIDGE_WEIGHTS.museumXpItemSoftCap,
            COLLECTION_BRIDGE_WEIGHTS.museumXpItemLogFactor,
        ) +
        softCappedContribution(
            safeRelics,
            COLLECTION_BRIDGE_WEIGHTS.museumXpPerRelic,
            COLLECTION_BRIDGE_WEIGHTS.museumXpRelicSoftCap,
            COLLECTION_BRIDGE_WEIGHTS.museumXpRelicLogFactor,
        );

    return {
        museumGoldBonus: clampBonus(rawGoldBonus, COLLECTION_BRIDGE_CAPS.museumGold),
        museumXpBonus: clampBonus(rawXpBonus, COLLECTION_BRIDGE_CAPS.museumXp),
        museumItemsCount: safeItems,
        relicsCount: safeRelics,
    };
}

export function calculateCollectionBridges(input?: CollectionBridgeInput | null): CollectionBridgeBonuses {
    const safeInput = input ?? {};
    const bestiary = calculateBestiaryBridge(safeInput.monsterKills);
    const cards = calculateCardBridge(safeInput.cards);
    const museum = calculateMuseumBridge(safeInput.museumItems, safeInput.relicsCount);

    return {
        bestiaryDamageBonus: bestiary.bestiaryDamageBonus,
        cardHpBonus: cards.cardHpBonus,
        cardLootBonus: cards.cardLootBonus,
        museumGoldBonus: museum.museumGoldBonus,
        museumXpBonus: museum.museumXpBonus,
        summary: {
            discoveredMonsters: bestiary.discoveredMonsters,
            totalKills: bestiary.totalKills,
            uniqueCards: cards.uniqueCards,
            totalCardCopies: cards.totalCardCopies,
            museumItemsCount: museum.museumItemsCount,
            relicsCount: museum.relicsCount,
        },
    };
}

export function formatBridgePercent(bonus?: number | null): string {
    const percent = sanitizeNonNegative(bonus) * 100;
    return `+${Number(percent.toFixed(1))}%`;
}
