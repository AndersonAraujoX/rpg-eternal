import type { PortalKind } from './prestige.constants';
import { resolveAssetUrl } from './ariaVoiceClips';

export const REBIRTH_VOICE_CLIPS: readonly string[] = [
    'assets/audio/rebirth/rebirth_1.mp3',
    'assets/audio/rebirth/rebirth_2.mp3',
];

export const ASCENSION_VOICE_CLIPS: readonly string[] = [
    'assets/audio/mysterious_entity/first_seal.mp3',
    'assets/audio/mysterious_entity/eternal_sentinel.mp3',
];

export const pickRebirthVoiceClip = (
    kind?: PortalKind,
    seed = 0,
    baseUrl?: string
): string => {
    const clips = kind === 'ascension' ? ASCENSION_VOICE_CLIPS : REBIRTH_VOICE_CLIPS;
    const safeSeed = Number.isFinite(seed) ? Math.abs(Math.floor(seed)) : 0;
    const chosen = clips[safeSeed % clips.length];
    return resolveAssetUrl(chosen, baseUrl);
};
