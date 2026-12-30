import ariaEraRuinsImg from '../assets/npc/aria_era_ruins.webp';
import ariaEraRuinsTalkOpenImg from '../assets/npc/aria_era_ruins_talk_open.webp';
import ariaEraRuinsHappyImg from '../assets/npc/aria_era_ruins_happy.webp';
import ariaEraRuinsSeriousImg from '../assets/npc/aria_era_ruins_serious.webp';
import ariaGuideImg from '../assets/npc/aria_guide.webp';
import ariaEraLiminalImg from '../assets/npc/aria_era_liminal.webp';
import ariaEraLiminalTalkOpenImg from '../assets/npc/aria_era_liminal_talk_open.webp';
import ariaEraLiminalHappyImg from '../assets/npc/aria_era_liminal_happy.webp';
import ariaEraLiminalSurprisedImg from '../assets/npc/aria_era_liminal_surprised.webp';
import ariaEraCosmicImg from '../assets/npc/aria_era_cosmic.webp';
import ariaEraCosmicTalkOpenImg from '../assets/npc/aria_era_cosmic_talk_open.webp';
import ariaEraCosmicHappyImg from '../assets/npc/aria_era_cosmic_happy.webp';
import ariaEraCosmicSurprisedImg from '../assets/npc/aria_era_cosmic_surprised.webp';
import {
    ARIA_PORTRAITS,
    type AriaEmotion,
    type AriaPortraitPair,
} from './ariaPortraits';
import { STORY_CHAPTERS, type StoryAct } from './storyTutorial';

export type AriaEraId = 'ruins' | 'guild' | 'liminal' | 'cosmic';

export interface AriaEraTheme {
    id: AriaEraId;
    act: StoryAct;
    eraBadge: string;
    roleTitle: string;
    portrait: string;
    portraits: Record<AriaEmotion, AriaPortraitPair>;
    containerClass: string;
    headerClass: string;
    dialogueBoxClass: string;
    accentButtonClass: string;
    badgeClass: string;
    portraitBorderClass: string;
    isMonoHeader: boolean;
}

const VALID_ERAS = new Set<AriaEraId>(['ruins', 'guild', 'liminal', 'cosmic']);
const VALID_EMOTIONS = new Set<AriaEmotion>(['neutral', 'happy', 'serious', 'surprised']);

export const ARIA_ERAS: Record<AriaEraId, AriaEraTheme> = {
    ruins: {
        id: 'ruins',
        act: 1,
        eraBadge: 'Era I · Sobrevivente das Cinzas',
        roleTitle: 'Sobrevivente & Guia Improvisada',
        portrait: ariaEraRuinsImg,
        portraits: {
            neutral: { closed: ariaEraRuinsImg, open: ariaEraRuinsTalkOpenImg },
            happy: { closed: ariaEraRuinsHappyImg, open: ariaEraRuinsTalkOpenImg },
            serious: { closed: ariaEraRuinsSeriousImg, open: ariaEraRuinsTalkOpenImg },
            // Fallback until image quota resets for aria_era_ruins_surprised.png
            surprised: { closed: ariaEraRuinsTalkOpenImg, open: ariaEraRuinsTalkOpenImg },
        },
        containerClass: 'bg-stone-950 border-stone-600 text-stone-200',
        headerClass: 'bg-stone-900 border-stone-700',
        dialogueBoxClass: 'bg-stone-900 border-stone-700 text-stone-200',
        accentButtonClass: 'bg-amber-700 hover:bg-amber-600 text-stone-950 border-amber-700',
        badgeClass: 'bg-stone-900 text-amber-300 border-stone-600',
        portraitBorderClass: 'border-stone-500 ring-1 ring-stone-800',
        isMonoHeader: false,
    },
    guild: {
        id: 'guild',
        act: 2,
        eraBadge: 'Era II · Guia da Vila',
        roleTitle: 'Guia do Reino & Instrutora',
        portrait: ariaGuideImg,
        portraits: ARIA_PORTRAITS,
        containerClass: 'bg-stone-900 border-amber-600 text-stone-100',
        headerClass: 'bg-stone-950 border-amber-700',
        dialogueBoxClass: 'bg-stone-950 border-stone-700 text-stone-100',
        accentButtonClass: 'bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500',
        badgeClass: 'bg-stone-950 text-amber-400 border-amber-700',
        portraitBorderClass: 'border-amber-500 ring-1 ring-amber-900',
        isMonoHeader: false,
    },
    liminal: {
        id: 'liminal',
        act: 3,
        eraBadge: 'Era III · Operadora M.E.G.',
        roleTitle: 'Operadora de Campo M.E.G.',
        portrait: ariaEraLiminalImg,
        portraits: {
            neutral: { closed: ariaEraLiminalImg, open: ariaEraLiminalTalkOpenImg },
            happy: { closed: ariaEraLiminalHappyImg, open: ariaEraLiminalTalkOpenImg },
            // Fallback until image quota resets for aria_era_liminal_serious.png
            serious: { closed: ariaEraLiminalImg, open: ariaEraLiminalTalkOpenImg },
            surprised: { closed: ariaEraLiminalSurprisedImg, open: ariaEraLiminalTalkOpenImg },
        },
        containerClass: 'bg-zinc-950 border-emerald-700 text-zinc-100',
        headerClass: 'bg-zinc-900 border-emerald-800',
        dialogueBoxClass: 'bg-zinc-900 border-emerald-800 text-zinc-100 font-mono',
        accentButtonClass: 'bg-emerald-600 hover:bg-emerald-500 text-zinc-950 border-emerald-500',
        badgeClass: 'bg-zinc-900 text-emerald-400 border-emerald-700 font-mono',
        portraitBorderClass: 'border-emerald-500 ring-1 ring-emerald-900',
        isMonoHeader: true,
    },
    cosmic: {
        id: 'cosmic',
        act: 4,
        eraBadge: 'Era IV · Comandante Estelar',
        roleTitle: 'Comandante Imperial & Estelar',
        portrait: ariaEraCosmicImg,
        portraits: {
            neutral: { closed: ariaEraCosmicImg, open: ariaEraCosmicTalkOpenImg },
            happy: { closed: ariaEraCosmicHappyImg, open: ariaEraCosmicTalkOpenImg },
            // Fallback until image quota resets for aria_era_cosmic_serious.png
            serious: { closed: ariaEraCosmicImg, open: ariaEraCosmicTalkOpenImg },
            surprised: { closed: ariaEraCosmicSurprisedImg, open: ariaEraCosmicTalkOpenImg },
        },
        containerClass: 'bg-slate-950 border-sky-600 text-slate-100',
        headerClass: 'bg-slate-900 border-sky-700',
        dialogueBoxClass: 'bg-slate-900 border-sky-800 text-slate-100',
        accentButtonClass: 'bg-sky-500 hover:bg-sky-400 text-slate-950 border-sky-400',
        badgeClass: 'bg-slate-900 text-sky-300 border-sky-700',
        portraitBorderClass: 'border-sky-400 ring-1 ring-sky-900',
        isMonoHeader: false,
    },
};

export const getAriaEraPortraitFrame = (
    era?: AriaEraId,
    emotion?: AriaEmotion,
    mouthOpen = false
): string => {
    const safeEra: AriaEraId = era && VALID_ERAS.has(era) ? era : 'guild';
    const safeEmotion: AriaEmotion = emotion && VALID_EMOTIONS.has(emotion) ? emotion : 'neutral';
    const pair = ARIA_ERAS[safeEra].portraits[safeEmotion];
    return mouthOpen ? pair.open : pair.closed;
};

export interface AriaEraResolveInput {
    act?: StoryAct;
    chapterIndex?: number;
    progressionStage?: 'early' | 'mid' | 'advanced' | 'endgame';
    outerSpaceUnlocked?: boolean;
    hasMeg?: boolean;
    hasTown?: boolean;
}

const actToEra = (act: StoryAct): AriaEraTheme => {
    if (act === 1) return ARIA_ERAS.ruins;
    if (act === 2) return ARIA_ERAS.guild;
    if (act === 3 || act === 4 || act === 5) return ARIA_ERAS.liminal;
    return ARIA_ERAS.cosmic;
};

export const resolveAriaEra = (input?: AriaEraResolveInput): AriaEraTheme => {
    if (!input) {
        return ARIA_ERAS.ruins;
    }

    if (typeof input.act === 'number' && input.act >= 1 && input.act <= 7) {
        return actToEra(input.act);
    }

    if (typeof input.chapterIndex === 'number' && Number.isFinite(input.chapterIndex)) {
        const idx = Math.floor(input.chapterIndex);
        if (idx < 0) return ARIA_ERAS.ruins;
        if (idx >= STORY_CHAPTERS.length) return ARIA_ERAS.cosmic;
        const chapter = STORY_CHAPTERS[idx];
        if (chapter) return actToEra(chapter.act);
    }

    if (input.outerSpaceUnlocked) return ARIA_ERAS.cosmic;
    if (input.hasMeg) return ARIA_ERAS.liminal;
    if (input.hasTown) return ARIA_ERAS.guild;

    if (input.progressionStage === 'endgame') return ARIA_ERAS.cosmic;
    if (input.progressionStage === 'advanced') return ARIA_ERAS.liminal;
    if (input.progressionStage === 'mid') return ARIA_ERAS.guild;

    return ARIA_ERAS.ruins;
};
