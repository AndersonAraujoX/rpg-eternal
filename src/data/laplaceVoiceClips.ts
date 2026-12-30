import type { LaplaceMood } from '../engine/megLaplace';
import { resolveAssetUrl } from './ariaVoiceClips';

export const LAPLACE_VOICE_CLIPS: Record<LaplaceMood, readonly string[]> = {
    neutral: [
        'assets/audio/laplace/neutral_1.mp3',
        'assets/audio/laplace/neutral_2.mp3',
    ],
    happy: [
        'assets/audio/laplace/happy_1.mp3',
        'assets/audio/laplace/happy_2.mp3',
    ],
    serious: [
        'assets/audio/laplace/serious_1.mp3',
        'assets/audio/laplace/serious_2.mp3',
    ],
    surprised: [
        'assets/audio/laplace/surprised_1.mp3',
        'assets/audio/laplace/surprised_2.mp3',
    ],
};

const VALID_MOODS = new Set<LaplaceMood>(['neutral', 'happy', 'serious', 'surprised']);

const resolveMood = (mood?: LaplaceMood): LaplaceMood =>
    mood && VALID_MOODS.has(mood) ? mood : 'neutral';

export const pickLaplaceVoiceClip = (
    mood?: LaplaceMood,
    seed = 0,
    baseUrl?: string
): string => {
    const clips = LAPLACE_VOICE_CLIPS[resolveMood(mood)];
    const safeSeed = Number.isFinite(seed) ? Math.abs(Math.floor(seed)) : 0;
    const chosen = clips[safeSeed % clips.length];
    return resolveAssetUrl(chosen, baseUrl);
};
