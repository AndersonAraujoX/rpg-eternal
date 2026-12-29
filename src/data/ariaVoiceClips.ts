import type { AriaEmotion } from './ariaPortraits';

export const ARIA_VOICE_CLIPS: Record<AriaEmotion, readonly string[]> = {
    neutral: [
        'assets/audio/aria/neutral_1.mp3',
        'assets/audio/aria/neutral_2.mp3'
    ],
    happy: [
        'assets/audio/aria/happy_1.mp3',
        'assets/audio/aria/happy_2.mp3'
    ],
    serious: [
        'assets/audio/aria/serious_1.mp3',
        'assets/audio/aria/serious_2.mp3'
    ],
    surprised: [
        'assets/audio/aria/surprised_1.mp3',
        'assets/audio/aria/surprised_2.mp3'
    ]
};

const VALID_EMOTIONS = new Set<AriaEmotion>(['neutral', 'happy', 'serious', 'surprised']);

const resolveEmotion = (emotion?: AriaEmotion): AriaEmotion =>
    emotion && VALID_EMOTIONS.has(emotion) ? emotion : 'neutral';

const getDefaultBaseUrl = (): string => {
    try {
        return typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
            ? import.meta.env.BASE_URL
            : '/';
    } catch {
        return '/';
    }
};

export const resolveAssetUrl = (relativePath: string, baseUrl?: string): string => {
    const cleanRel = (relativePath ?? '').replace(/^\/+/, '');
    const rawBase = (baseUrl ?? getDefaultBaseUrl()).trim();
    if (!rawBase || rawBase === '/') {
        return `/${cleanRel}`;
    }
    const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
    return `${normalizedBase}${cleanRel}`;
};

export const pickAriaVoiceClip = (
    emotion?: AriaEmotion,
    seed = 0,
    baseUrl?: string
): string => {
    const clips = ARIA_VOICE_CLIPS[resolveEmotion(emotion)];
    const safeSeed = Number.isFinite(seed) ? Math.abs(Math.floor(seed)) : 0;
    const chosen = clips[safeSeed % clips.length];
    return resolveAssetUrl(chosen, baseUrl);
};
