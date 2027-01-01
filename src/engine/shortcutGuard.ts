import type { Building } from './types';
import { getUnlocksState } from './features';
import { hasBuilding as stateHasBuilding, isBackroomsOpen, isGalaxyOpen, isGuildOpen, isIndustryOpen, isMarketOpen } from './accessRules';

export interface ModalAccessState {
    bossLevel: number;
    highestFloor: number;
    voidAscensions: number;
    buildings?: Building[];
    outerSpaceUnlocked: boolean;
    riftsUnlocked?: boolean;
    industryUnlocked?: boolean;
    backroomsUnlockedTechs?: string[];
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

export type HubId =
    | 'provisions'
    | 'power'
    | 'economy'
    | 'pets'
    | 'eternity'
    | 'journal'
    | 'codex';

export interface HubRedirectTarget {
    hub: HubId;
    tab: string;
    destination: string;
}

export interface ResolvedHubShortcut {
    unlocked: boolean;
    target?: HubRedirectTarget;
    reason?: string;
}

export const LEGACY_DESTINATION_TO_HUB: Readonly<Record<string, HubRedirectTarget>> = {
    tavern: { hub: 'provisions', tab: 'tavern', destination: 'tavern' },
    fishing: { hub: 'provisions', tab: 'fishing', destination: 'fishing' },
    garden: { hub: 'provisions', tab: 'garden', destination: 'garden' },
    alchemy: { hub: 'provisions', tab: 'alchemy', destination: 'alchemy' },
    forge: { hub: 'power', tab: 'forge', destination: 'forge' },
    runes: { hub: 'power', tab: 'runes', destination: 'runes' },
    elemental_resonance: { hub: 'power', tab: 'elemental_resonance', destination: 'elemental_resonance' },
    void_infusion: { hub: 'power', tab: 'void_infusion', destination: 'void_infusion' },
    relic_chamber: { hub: 'power', tab: 'relic_chamber', destination: 'relic_chamber' },
    class_mastery: { hub: 'power', tab: 'class_mastery', destination: 'class_mastery' },
    shop: { hub: 'economy', tab: 'shop', destination: 'shop' },
    market: { hub: 'economy', tab: 'market', destination: 'market' },
    pet_space: { hub: 'pets', tab: 'care', destination: 'pet_space' },
    breeding: { hub: 'pets', tab: 'breeding', destination: 'pet_space' },
    prestige: { hub: 'eternity', tab: 'prestige', destination: 'prestige' },
    starlight: { hub: 'eternity', tab: 'starlight', destination: 'starlight' },
    quests: { hub: 'journal', tab: 'quests', destination: 'quests' },
    daily_rewards: { hub: 'journal', tab: 'daily', destination: 'daily_rewards' },
    achievements: { hub: 'journal', tab: 'achievements', destination: 'achievements' },
    journey: { hub: 'journal', tab: 'journey', destination: 'journey' },
    leaderboard: { hub: 'codex', tab: 'leaderboard', destination: 'leaderboard' },
    stats: { hub: 'codex', tab: 'stats', destination: 'stats' },
    bestiary: { hub: 'codex', tab: 'bestiary', destination: 'bestiary' },
    museum: { hub: 'codex', tab: 'museum', destination: 'museum' },
};

export const ARENA_UNLOCK_LEVEL = 15;

const ALWAYS_UNLOCKED = new Set<string>([
    'tower',
    'tavern',
    'inventory',
    'shop',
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
    'class_mastery',
    'dev_tools',
]);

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
        case 'arena':
            return (state.highestFloor ?? 1) >= ARENA_UNLOCK_LEVEL || (state.bossLevel ?? 0) >= ARENA_UNLOCK_LEVEL
                ? { unlocked: true }
                : { unlocked: false, reason: `Requer Andar ${ARENA_UNLOCK_LEVEL} na Torre ou Chefe Nível ${ARENA_UNLOCK_LEVEL}.` };
        case 'town':
            return unlocks.town
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Andar 10 na Torre ou Chefe Nível 10.' };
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
        case 'market':
            return isMarketOpen(state)
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Mercado Central na Vila.' };
        case 'guild':
        case 'guild_war':
            return isGuildOpen(state)
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Sede da Guilda na Vila.' };
        case 'backrooms':
            return isBackroomsOpen(state)
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Posto Avançado M.E.G. na Vila.' };
        case 'pet_space':
        case 'breeding':
            return stateHasBuilding(state, 'breeding_center')
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Centro de Criação na Vila.' };
        case 'runes':
            return stateHasBuilding(state, 'rune_sanctuary')
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Santuário de Runas na Vila.' };
        case 'industry':
        case 'industry_scp':
            return isIndustryOpen(state)
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Indústria na Vila.' };
        case 'galaxy':
        case 'star_forge':
            return isGalaxyOpen(state)
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer a Dobra Espacial (M.E.G.), ou Indústria ativa + Chefe Nv. 100.' };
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
                : { unlocked: false, reason: 'Requer 1 Ascensão ou Andar 120 na Torre.' };
        case 'starlight':
            return unlocks.starlight
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Andar 180 na Torre.' };
        case 'relic_chamber':
            return unlocks.relic_chamber
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Andar 50 na Torre.' };
        case 'prestige':
            // Mesma porta do Renascer: as Almas precisam ter onde ser gastas antes da 1ª Ascensão
            return (state.voidAscensions ?? 0) > 0 || (state.bossLevel ?? 0) >= 10
                ? { unlocked: true }
                : { unlocked: false, reason: 'Requer Chefe Nível 10.' };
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

/**
 * Redireciona um destino/atalho antigo para o Hub e aba correspondentes,
 * sempre validando as travas de desbloqueio antes de permitir o redirecionamento.
 */
export const resolveDestinationToHub = (
    destination: string,
    state: ModalAccessState
): ResolvedHubShortcut => {
    const key = (destination ?? '').trim();
    if (!key) {
        return { unlocked: false, reason: 'Destino desconhecido.' };
    }

    const access = isDestinationUnlocked(key, state);
    if (!access.unlocked) {
        return { unlocked: false, reason: access.reason };
    }

    const target = LEGACY_DESTINATION_TO_HUB[key];
    return target ? { unlocked: true, target } : { unlocked: true };
};
