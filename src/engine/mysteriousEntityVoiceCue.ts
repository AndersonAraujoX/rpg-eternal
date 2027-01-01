import type {
    MysteriousEntityContext,
    MysteriousEntityStageId,
} from './mysteriousEntity';
import { pickMysteriousEntityVoiceClip } from '../data/mysteriousEntityVoiceClips';
import type { AudioElementLike, AudioFactory, PlayCueOptions } from './ariaVoiceCue';

const DEFAULT_CUE_VOLUME = 0.65;

const defaultAudioFactory: AudioFactory = (src: string): AudioElementLike => {
    if (typeof Audio === 'undefined') {
        throw new Error('HTMLAudioElement is not available in this environment.');
    }
    return new Audio(src) as unknown as AudioElementLike;
};

export class MysteriousEntityVoiceCuePlayer {
    private readonly audioFactory: AudioFactory;
    private readonly baseUrl?: string;
    private currentAudio: AudioElementLike | null = null;
    private playing = false;
    private onSpeakingChange?: (speaking: boolean) => void;

    constructor(
        audioFactory: AudioFactory = defaultAudioFactory,
        baseUrl?: string,
        onSpeakingChange?: (speaking: boolean) => void
    ) {
        this.audioFactory = audioFactory;
        this.baseUrl = baseUrl;
        this.onSpeakingChange = onSpeakingChange;
    }

    setOnSpeakingChange(callback?: (speaking: boolean) => void): void {
        this.onSpeakingChange = callback;
    }

    playCue(
        stageId?: MysteriousEntityStageId,
        context: MysteriousEntityContext = 'ascension',
        options?: PlayCueOptions
    ): boolean {
        this.stop();

        const rawVolume = options?.volume ?? DEFAULT_CUE_VOLUME;
        const volume = Number.isFinite(rawVolume)
            ? Math.max(0, Math.min(1, rawVolume))
            : DEFAULT_CUE_VOLUME;
        const src = pickMysteriousEntityVoiceClip(stageId, context, this.baseUrl);

        let audio: AudioElementLike;
        try {
            audio = this.audioFactory(src);
            audio.src = src;
            audio.volume = volume;
            audio.currentTime = 0;
        } catch {
            this.resetState();
            return false;
        }

        this.currentAudio = audio;
        this.setPlaying(true);

        audio.onended = () => {
            if (this.currentAudio === audio) {
                this.resetState();
            }
        };
        audio.onerror = () => {
            if (this.currentAudio === audio) {
                this.resetState();
            }
        };

        try {
            const res = audio.play();
            if (res && typeof (res as Promise<void>).catch === 'function') {
                void (res as Promise<void>).catch(() => {
                    if (this.currentAudio === audio) {
                        this.resetState();
                    }
                });
            }
            return true;
        } catch {
            this.resetState();
            return false;
        }
    }

    stop(): void {
        const audio = this.currentAudio;
        this.resetState();
        if (audio) {
            try {
                audio.onended = null;
                audio.onerror = null;
                audio.pause();
                audio.currentTime = 0;
            } catch {
                // Ignore pause errors on detached audio elements
            }
        }
    }

    isPlaying(): boolean {
        return this.playing;
    }

    private setPlaying(next: boolean): void {
        if (this.playing === next) return;
        this.playing = next;
        this.onSpeakingChange?.(next);
    }

    private resetState(): void {
        this.currentAudio = null;
        this.setPlaying(false);
    }
}

export const createMysteriousEntityVoiceCuePlayer = (
    audioFactory?: AudioFactory,
    baseUrl?: string,
    onSpeakingChange?: (speaking: boolean) => void
): MysteriousEntityVoiceCuePlayer =>
    new MysteriousEntityVoiceCuePlayer(audioFactory, baseUrl, onSpeakingChange);
