import { getMegEra, type MegEraId } from './megEras';

export type LaplaceThemeId =
    | 'steampunk'
    | 'dieselpunk'
    | 'retro_future'
    | 'modern'
    | 'cyberpunk'
    | 'medieval'
    | 'solarpunk'
    | 'nasapunk'
    | 'cosmopunk';

export type LaplaceThemeSelection = 'auto' | LaplaceThemeId;

export interface LaplaceThemeTokens {
    id: LaplaceThemeId;
    label: string;
    eraBadge: string;
    panelClass: string;
    insetClass: string;
    portraitFrameClass: string;
    accentTextClass: string;
    badgeClass: string;
    primaryButtonClass: string;
    secondaryButtonClass: string;
    cardClass: string;
    cardSelectedClass: string;
    dividerClass: string;
}

export const LAPLACE_THEME_IDS: readonly LaplaceThemeId[] = [
    'steampunk',
    'dieselpunk',
    'retro_future',
    'modern',
    'cyberpunk',
    'medieval',
    'solarpunk',
    'nasapunk',
    'cosmopunk',
];

export const LAPLACE_THEMES: Record<LaplaceThemeId, LaplaceThemeTokens> = {
    steampunk: {
        id: 'steampunk',
        label: 'Steampunk',
        eraBadge: 'Era do Vapor',
        panelClass: 'bg-stone-900 border border-amber-900/70 rounded-sm',
        insetClass: 'bg-stone-950 border border-stone-700 rounded-sm',
        portraitFrameClass: 'border-2 border-amber-600 rounded-sm bg-stone-950',
        accentTextClass: 'text-amber-400',
        badgeClass: 'bg-stone-950 border border-amber-700 text-amber-400 rounded-sm',
        primaryButtonClass: 'bg-amber-600 hover:bg-amber-500 text-stone-950 border border-amber-500 rounded-sm',
        secondaryButtonClass: 'bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-sm',
        cardClass: 'bg-stone-900 border border-stone-700 rounded-sm',
        cardSelectedClass: 'bg-stone-800 border border-amber-500 text-stone-100 rounded-sm',
        dividerClass: 'border-stone-700',
    },
    dieselpunk: {
        id: 'dieselpunk',
        label: 'Dieselpunk',
        eraBadge: 'Era Elétrica',
        panelClass: 'bg-zinc-900 border-2 border-zinc-700 rounded-none',
        insetClass: 'bg-zinc-950 border border-zinc-700 rounded-none',
        portraitFrameClass: 'border-2 border-orange-600 rounded-none bg-zinc-950',
        accentTextClass: 'text-orange-400',
        badgeClass: 'bg-zinc-950 border border-orange-700 text-orange-400 rounded-none',
        primaryButtonClass: 'bg-orange-600 hover:bg-orange-500 text-zinc-950 border border-orange-500 rounded-none',
        secondaryButtonClass: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded-none',
        cardClass: 'bg-zinc-900 border-2 border-zinc-700 rounded-none',
        cardSelectedClass: 'bg-zinc-800 border-2 border-orange-500 text-zinc-100 rounded-none',
        dividerClass: 'border-zinc-700',
    },
    retro_future: {
        id: 'retro_future',
        label: 'Retro-Futurismo',
        eraBadge: 'Era Digital',
        panelClass: 'bg-neutral-900 border border-neutral-700 rounded-sm font-mono',
        insetClass: 'bg-[#111612] border border-emerald-900/70 rounded-sm font-mono',
        portraitFrameClass: 'border-2 border-emerald-500 rounded-sm bg-[#111612]',
        accentTextClass: 'text-emerald-400',
        badgeClass: 'bg-[#111612] border border-emerald-700 text-emerald-400 rounded-sm',
        primaryButtonClass: 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 border border-emerald-600 border-b-2 border-b-emerald-700 rounded-sm',
        secondaryButtonClass: 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 border-b-2 border-b-neutral-600 rounded-sm',
        cardClass: 'bg-neutral-900 border border-neutral-700 rounded-sm font-mono',
        cardSelectedClass: 'bg-[#111612] border border-emerald-500 text-emerald-100 rounded-sm font-mono',
        dividerClass: 'border-neutral-700',
    },
    modern: {
        id: 'modern',
        label: 'Moderno Tático',
        eraBadge: 'Era do Laboratório',
        panelClass: 'bg-zinc-900 border border-zinc-800 rounded',
        insetClass: 'bg-zinc-950 border border-zinc-800 rounded',
        portraitFrameClass: 'border-2 border-sky-500 rounded bg-zinc-950',
        accentTextClass: 'text-sky-400',
        badgeClass: 'bg-zinc-950 border border-sky-700 text-sky-400 rounded',
        primaryButtonClass: 'bg-sky-500 hover:bg-sky-400 text-zinc-950 border border-sky-400 rounded',
        secondaryButtonClass: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded',
        cardClass: 'bg-zinc-900 border border-zinc-800 rounded',
        cardSelectedClass: 'bg-zinc-800 border border-sky-500 text-zinc-100 rounded',
        dividerClass: 'border-zinc-800',
    },
    cyberpunk: {
        id: 'cyberpunk',
        label: 'Cyberpunk Tático',
        eraBadge: 'Era Espacial',
        panelClass: 'bg-neutral-900 border border-zinc-700 border-l-2 border-l-yellow-400 rounded-none font-mono',
        insetClass: 'bg-zinc-950 border border-zinc-700 rounded-none font-mono',
        portraitFrameClass: 'border-2 border-yellow-400 rounded-none bg-zinc-950',
        accentTextClass: 'text-yellow-400',
        badgeClass: 'bg-zinc-950 border border-yellow-500 text-yellow-400 rounded-none',
        primaryButtonClass: 'bg-yellow-400 hover:bg-yellow-300 text-zinc-950 border border-yellow-300 rounded-none',
        secondaryButtonClass: 'bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 rounded-none',
        cardClass: 'bg-neutral-900 border border-zinc-700 border-l-2 border-l-zinc-600 rounded-none font-mono',
        cardSelectedClass: 'bg-zinc-900 border border-yellow-400 border-l-2 border-l-yellow-400 text-yellow-100 rounded-none font-mono',
        dividerClass: 'border-zinc-700',
    },
    medieval: {
        id: 'medieval',
        label: 'Medieval',
        eraBadge: 'Era Medieval',
        panelClass: 'bg-stone-900 border border-stone-700 rounded-sm',
        insetClass: 'bg-stone-950 border border-stone-800 rounded-sm',
        portraitFrameClass: 'border-2 border-amber-700 rounded-sm bg-stone-950',
        accentTextClass: 'text-amber-500',
        badgeClass: 'bg-stone-950 border border-amber-800 text-amber-500 rounded-sm',
        primaryButtonClass: 'bg-amber-700 hover:bg-amber-600 text-stone-100 border border-amber-600 rounded-sm',
        secondaryButtonClass: 'bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-sm',
        cardClass: 'bg-stone-900 border border-stone-700 rounded-sm',
        cardSelectedClass: 'bg-stone-800 border border-amber-600 text-stone-100 rounded-sm',
        dividerClass: 'border-stone-800',
    },
    solarpunk: {
        id: 'solarpunk',
        label: 'Solarpunk',
        eraBadge: 'Bio-Artesanal',
        panelClass: 'bg-stone-900 border border-emerald-900/70 rounded',
        insetClass: 'bg-stone-950 border border-emerald-950 rounded',
        portraitFrameClass: 'border-2 border-emerald-600 rounded bg-stone-950',
        accentTextClass: 'text-emerald-400',
        badgeClass: 'bg-stone-950 border border-emerald-700 text-emerald-400 rounded',
        primaryButtonClass: 'bg-emerald-600 hover:bg-emerald-500 text-stone-950 border border-emerald-500 rounded',
        secondaryButtonClass: 'bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded',
        cardClass: 'bg-stone-900 border border-emerald-900/70 rounded',
        cardSelectedClass: 'bg-stone-800 border border-emerald-500 text-stone-100 rounded',
        dividerClass: 'border-emerald-950',
    },
    nasapunk: {
        id: 'nasapunk',
        label: 'NASA-punk',
        eraBadge: 'Orbital',
        panelClass: 'bg-zinc-900 border border-zinc-600 rounded-none',
        insetClass: 'bg-zinc-950 border border-zinc-700 rounded-none',
        portraitFrameClass: 'border-2 border-amber-500 rounded-none bg-zinc-950',
        accentTextClass: 'text-amber-400',
        badgeClass: 'bg-zinc-950 border border-amber-600 text-amber-400 rounded-none',
        primaryButtonClass: 'bg-amber-500 hover:bg-amber-400 text-zinc-950 border border-amber-400 rounded-none',
        secondaryButtonClass: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-600 rounded-none',
        cardClass: 'bg-zinc-900 border border-zinc-600 rounded-none',
        cardSelectedClass: 'bg-zinc-800 border border-amber-500 text-zinc-100 rounded-none',
        dividerClass: 'border-zinc-700',
    },
    cosmopunk: {
        id: 'cosmopunk',
        label: 'Cosmopunk',
        eraBadge: 'Era Liminar',
        panelClass: 'bg-neutral-950 border border-stone-700 rounded-sm',
        insetClass: 'bg-neutral-900 border border-stone-700 rounded-sm',
        portraitFrameClass: 'border-2 border-indigo-400 rounded-sm bg-neutral-900',
        accentTextClass: 'text-indigo-400',
        badgeClass: 'bg-neutral-900 border border-indigo-600 text-indigo-300 rounded-sm',
        primaryButtonClass: 'bg-indigo-500 hover:bg-indigo-400 text-neutral-950 border border-indigo-400 rounded-sm',
        secondaryButtonClass: 'bg-neutral-900 hover:bg-neutral-800 text-stone-200 border border-stone-700 rounded-sm',
        cardClass: 'bg-neutral-950 border border-stone-700 rounded-sm',
        cardSelectedClass: 'bg-neutral-900 border border-indigo-400 text-stone-100 rounded-sm',
        dividerClass: 'border-stone-700',
    },
};

const ERA_TO_THEME: Record<MegEraId, LaplaceThemeId> = {
    medieval: 'medieval',
    steam: 'steampunk',
    electric: 'dieselpunk',
    digital: 'retro_future',
    laboratory: 'modern',
    space: 'cyberpunk',
    liminal: 'cosmopunk',
};

export const resolveLaplaceThemeIdForFloor = (floor: number): LaplaceThemeId => {
    if (!Number.isFinite(floor) || floor < 1) {
        return 'steampunk';
    }
    const eraId = getMegEra(floor).id;
    return ERA_TO_THEME[eraId] ?? 'steampunk';
};

export const getLaplaceTheme = (
    selection: LaplaceThemeSelection | undefined,
    floor: number
): LaplaceThemeTokens => {
    if (selection && selection !== 'auto' && selection in LAPLACE_THEMES) {
        return LAPLACE_THEMES[selection];
    }
    return LAPLACE_THEMES[resolveLaplaceThemeIdForFloor(floor)];
};

export const LAPLACE_THEME_STORAGE_KEY = 'eternal_rpg_laplace_theme';
export const LAPLACE_THEME_CHANGE_EVENT = 'laplace-theme-change';

export const isValidLaplaceThemeSelection = (
    value: unknown
): value is LaplaceThemeSelection =>
    value === 'auto' || (typeof value === 'string' && value in LAPLACE_THEMES);

export const loadLaplaceThemeSelection = (
    storage?: Pick<Storage, 'getItem'> | null
): LaplaceThemeSelection => {
    const target =
        storage !== undefined
            ? storage
            : typeof window !== 'undefined'
                ? window.localStorage
                : null;
    if (!target) return 'auto';
    try {
        const raw = target.getItem(LAPLACE_THEME_STORAGE_KEY);
        return isValidLaplaceThemeSelection(raw) ? raw : 'auto';
    } catch {
        return 'auto';
    }
};

export const saveLaplaceThemeSelection = (
    selection: LaplaceThemeSelection,
    storage?: Pick<Storage, 'setItem'> | null
): LaplaceThemeSelection => {
    const safe: LaplaceThemeSelection = isValidLaplaceThemeSelection(selection)
        ? selection
        : 'auto';
    const target =
        storage !== undefined
            ? storage
            : typeof window !== 'undefined'
                ? window.localStorage
                : null;
    if (target) {
        try {
            target.setItem(LAPLACE_THEME_STORAGE_KEY, safe);
        } catch {
            // ignore storage quota/privacy errors
        }
    }
    if (typeof window !== 'undefined') {
        window.dispatchEvent(
            new CustomEvent<LaplaceThemeSelection>(LAPLACE_THEME_CHANGE_EVENT, {
                detail: safe,
            })
        );
    }
    return safe;
};
