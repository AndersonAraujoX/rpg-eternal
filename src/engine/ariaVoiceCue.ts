import type { AriaEmotion } from '../data/ariaPortraits';
import { pickAriaVoiceClip } from '../data/ariaVoiceClips';

export interface AudioElementLike {
    src: string;
    volume: number;
    currentTime: number;
    play: () => Promise<void> | void;
    pause: () => void;
    onended: (() => void) | null;
    onerror: ((err?: unknown) => void) | null;
}

export type AudioFactory = (src: string) => AudioElementLike;

export interface PlayCueOptions {
    volume?: number;
    seed?: number;
}

const DEFAULT_CUE_VOLUME = 0.55;

const defaultAudioFactory: AudioFactory = (src: string): AudioElementLike => {
    if (typeof Audio === 'undefined') {
        throw new Error('HTMLAudioElement is not available in this environment.');
    }
    return new Audio(src) as unknown as AudioElementLike;
};

export class AriaVoiceCuePlayer {
    private readonly audioFactory: AudioFactory;
    private readonly baseUrl?: string;
    private currentAudio: AudioElementLike | null = null;
    private playing = false;
    private counter = 0;

    constructor(audioFactory: AudioFactory = defaultAudioFactory, baseUrl?: string) {
        this.audioFactory = audioFactory;
        this.baseUrl = baseUrl;
    }

    playCue(emotion?: AriaEmotion, options?: PlayCueOptions): boolean {
        this.stop();

        const seed = options?.seed !== undefined ? options.seed : this.counter++;
        const rawVolume = options?.volume ?? DEFAULT_CUE_VOLUME;
        const volume = Number.isFinite(rawVolume) ? Math.max(0, Math.min(1, rawVolume)) : DEFAULT_CUE_VOLUME;
        const src = pickAriaVoiceClip(emotion, seed, this.baseUrl);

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
        this.playing = true;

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

    private resetState(): void {
        this.currentAudio = null;
        this.playing = false;
    }
}

export const createAriaVoiceCuePlayer = (
    audioFactory?: AudioFactory,
    baseUrl?: string
): AriaVoiceCuePlayer => new AriaVoiceCuePlayer(audioFactory, baseUrl);
