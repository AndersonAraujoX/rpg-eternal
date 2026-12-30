import { isDestinationUnlocked, type ModalAccessState } from './shortcutGuard';

export type PowerTabId =
    | 'forge'
    | 'runes'
    | 'elemental_resonance'
    | 'void_infusion'
    | 'relic_chamber'
    | 'class_mastery';

export const POWER_TAB_IDS: ReadonlyArray<PowerTabId> = [
    'forge',
    'runes',
    'elemental_resonance',
    'void_infusion',
    'relic_chamber',
    'class_mastery',
];

export interface PowerHubSummary {
    oresCount: number;
    runesCount: number;
    essencesCount: number;
    voidMatter: number;
    equippedRelicsCount: number;
    maxRelicsSlots: number;
}

export interface PowerHubSummaryInput {
    resources?: { copper?: number; iron?: number; mithril?: number } | null;
    runes?: ReadonlyArray<unknown> | null;
    elementalEssences?: Record<string, number> | null;
    voidMatter?: number | null;
    equippedRelics?: ReadonlyArray<string | null | undefined> | null;
    equippedCursedRelicIds?: ReadonlyArray<string | null | undefined> | null;
    maxCursedSlots?: number | null;
}

const toSafeCount = (value: unknown): number => {
    if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
    return Math.max(0, Math.floor(value));
};

/**
 * Computes the cross-system resource summary displayed in the PowerHubModal bar.
 */
export const computePowerHubSummary = (input: PowerHubSummaryInput | null | undefined): PowerHubSummary => {
    if (!input) {
        return {
            oresCount: 0,
            runesCount: 0,
            essencesCount: 0,
            voidMatter: 0,
            equippedRelicsCount: 0,
            maxRelicsSlots: 2,
        };
    }

    const oresCount =
        toSafeCount(input.resources?.copper) +
        toSafeCount(input.resources?.iron) +
        toSafeCount(input.resources?.mithril);

    const runesCount = Array.isArray(input.runes) ? input.runes.length : 0;

    const essencesCount = input.elementalEssences && typeof input.elementalEssences === 'object'
        ? Object.values(input.elementalEssences).reduce((sum, val) => sum + toSafeCount(val), 0)
        : 0;

    const voidMatter = toSafeCount(input.voidMatter);

    const classicEquipped = Array.isArray(input.equippedRelics)
        ? input.equippedRelics.filter(id => Boolean(id)).length
        : 0;
    const cursedEquipped = Array.isArray(input.equippedCursedRelicIds)
        ? input.equippedCursedRelicIds.filter(id => Boolean(id)).length
        : 0;
    const maxCursedSlots = toSafeCount(input.maxCursedSlots);

    return {
        oresCount,
        runesCount,
        essencesCount,
        voidMatter,
        equippedRelicsCount: classicEquipped + cursedEquipped,
        maxRelicsSlots: 2 + maxCursedSlots,
    };
};

/**
 * Returns a map of locked PowerHub tabs to their human-readable unlock requirement.
 */
export const getPowerHubLockedTabs = (
    accessState: ModalAccessState
): Partial<Record<PowerTabId, string>> => {
    const locked: Partial<Record<PowerTabId, string>> = {};
    for (const tabId of POWER_TAB_IDS) {
        const check = isDestinationUnlocked(tabId, accessState);
        if (!check.unlocked) {
            locked[tabId] = check.reason || 'Requisitos não atingidos.';
        }
    }
    return locked;
};
