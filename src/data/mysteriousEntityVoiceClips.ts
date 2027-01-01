import type {
    MysteriousEntityContext,
    MysteriousEntityStageId,
} from '../engine/mysteriousEntity';
import { resolveAssetUrl } from './ariaVoiceClips';

export const MYSTERIOUS_ENTITY_VOICE_CLIPS: Record<MysteriousEntityStageId, string> = {
    threshold: 'assets/audio/mysterious_entity/threshold.mp3',
    first_seal: 'assets/audio/mysterious_entity/first_seal.mp3',
    eternal_sentinel: 'assets/audio/mysterious_entity/eternal_sentinel.mp3',
    void_herald: 'assets/audio/mysterious_entity/void_herald.mp3',
    core_witness: 'assets/audio/mysterious_entity/core_witness.mp3',
};

export const MYSTERIOUS_ENTITY_VOID_CLIP = 'assets/audio/mysterious_entity/void_echo.mp3';

export const pickMysteriousEntityVoiceClip = (
    stageId?: MysteriousEntityStageId,
    context: MysteriousEntityContext = 'ascension',
    baseUrl?: string
): string => {
    const safeStage: MysteriousEntityStageId =
        stageId && stageId in MYSTERIOUS_ENTITY_VOICE_CLIPS ? stageId : 'threshold';
    const relativePath =
        context === 'void' && safeStage === 'threshold'
            ? MYSTERIOUS_ENTITY_VOID_CLIP
            : MYSTERIOUS_ENTITY_VOICE_CLIPS[safeStage];
    return resolveAssetUrl(relativePath, baseUrl);
};
