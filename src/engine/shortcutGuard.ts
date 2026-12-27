import type { Building } from './types';
import { getUnlocksState } from './features';

export interface ModalAccessState {
    bossLevel: number;
    highestFloor: number;
    voidAscensions: number;
    buildings?: Building[];
    outerSpaceUnlocked: boolean;
    riftsUnlocked?: boolean;
    industryUnlocked?: boolean;
}

export interface AccessCheckResult {
    unlocked: boolean;
    reason?: string;
}

export interface ShortcutModifiers {
    ctrlKey?: boolean;
    metaKey?: boolean;
    altKey?: boolean;
}

export type ResolvedKeyboardShortcut =
    | { action: 'escape' | 'aria' }
    | { action: 'toggle'; destination: string };

const ALWAYS_UNLOCKED = new Set<string>([
    'tower',
    'tavern',
    'inventory',
    'shop',
    'market',
    'arena',
    'journey',
    'bestiary',
    'help',
    'achievements',
    'aria',
    'quests',
    'daily_rewards',
    'leaderboard',
    'museum',
    'stats',
    'settings',
    'campfire',
    'dev_tools',
]);

const hasBuilding = (buildings: Building[] | undefined, id: string): boolean => {
    if (!Array.isArray(buildings)) return false;
    return buildings.some(b => b && b.id === id && (b.level ?? 0) > 0);
};

export const isDestinationUnlocked = (
    destination: string,
    state: ModalAccessState
): AccessCheckResult => {
    const key = (destination ?? '').trim();
    if (!key) {
        return { unlocked: false, reason: 'Destino desconhecido.' };
    }

    if (ALWAYS_UNLOCKED.has(key)) {
        return { unlocked: true };
    }

    const buildings = Array.isArray(state.buildings) ? state.buildings : [];
    const unlocks = getUnlocksState({
        bossLevel: state.bossLevel ?? 0,
        highestFloor: state.highestFloor ?? 1,
        voidAscensions: state.voidAscensions ?? 0,
        buildings,
        outerSpaceUnlocked: Boolean(state.outerSpaceUnlocked),
        riftsUnlocked: Boolean(state.riftsUnlocked),
        industryUnlocked: Boolean(state.industryUnlocked),
    });

    switch (key) {
        case 'town':
            return unlocks.town
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Chefe Nível 10.' };
        case 'dungeon':
            return unlocks.dungeon
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Andar 10 na Torre.' };
        case 'forge':
            return unlocks.forge_workshop
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Andar 20 na Torre.' };
        case 'fishing':
            return unlocks.fishing_dock
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Andar 35 na Torre.' };
        case 'alchemy':
            return unlocks.alchemy_lab
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Andar 50 na Torre.' };
        case 'garden':
            return unlocks.mystic_garden
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Andar 65 na Torre.' };
        case 'guild':
        case 'guild_war':
            return hasBuilding(buildings, 'guild_hall')
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Sede da Guilda na Vila.' };
        case 'backrooms':
            return hasBuilding(buildings, 'backrooms_manager')
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Posto Avançado M.E.G. na Vila.' };
        case 'pet_space':
            return hasBuilding(buildings, 'breeding_center')
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Centro de Criação na Vila.' };
        case 'runes':
            return hasBuilding(buildings, 'rune_sanctuary')
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Santuário de Runas na Vila.' };
        case 'industry':
        case 'industry_scp':
            return hasBuilding(buildings, 'industry') || Boolean(state.industryUnlocked)
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Indústria na Vila.' };
        case 'galaxy':
        case 'star_forge':
            return state.outerSpaceUnlocked
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Espaço Externo.' };
        case 'rifts':
            return unlocks.rifts
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Andar 120 na Torre ou Pesquisa M.E.G.' };
        case 'world_boss':
            return unlocks.world_boss
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Chefe Nível 150.' };
        case 'boss_rush':
            return unlocks.boss_rush
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Chefe Nível 80.' };
        case 'elemental_resonance':
            return unlocks.elemental_resonance
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Andar 150 na Torre.' };
        case 'void_infusion':
            return unlocks.void_infusion
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer 3 Ascensões do Vazio.' };
        case 'starlight':
            return unlocks.starlight
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Andar 180 na Torre.' };
        case 'relic_chamber':
            return unlocks.relic_chamber
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Andar 220 na Torre.' };
        case 'prestige':
            return (state.voidAscensions ?? 0) > 0
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer 1 Ascensão Divina.' };
        default:
            return { unlocked: false, reason: 'Destino desconhecido.' };
    }
};

export const getLockedDestinationsMap = (
    destinations: string[],
    state: ModalAccessState
): Record<string, string> => {
    const locked: Record<string, string> = {};
    for (const dest of destinations) {
        const result = isDestinationUnlocked(dest, state);
        if (!result.unlocked && result.reason) {
            locked[dest] = result.reason;
        }
    }
    return locked;
};

const KEYBOARD_TOGGLE_MAP: Record<string, string> = {
    s: 'shop',
    i: 'inventory',
    t: 'tavern',
    c: 'bestiary',
    h: 'help',
    g: 'guild',
    r: 'runes',
    a: 'achievements',
    b: 'backrooms',
    m: 'market',
    w: 'guild_war',
};

export const resolveKeyboardShortcut = (
    key: string,
    modifiers?: ShortcutModifiers
): ResolvedKeyboardShortcut | null => {
    if (!key) return null;
    if (modifiers?.ctrlKey || modifiers?.metaKey || modifiers?.altKey) {
        return null;
    }

    if (key === 'Escape' || key === 'Esc') {
        return { action: 'escape' };
    }

    const lower = key.toLowerCase();
    if (lower === 'j') {
        return { action: 'aria' };
    }

    const destination = KEYBOARD_TOGGLE_MAP[lower];
    if (destination) {
        return { action: 'toggle', destination };
    }

    return null;
};
