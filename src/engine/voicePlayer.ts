export interface SynthAudioParam {
    setValueAtTime: (value: number, startTime: number) => void;
    linearRampToValueAtTime: (value: number, endTime: number) => void;
    exponentialRampToValueAtTime: (value: number, endTime: number) => void;
}

export interface SynthOscillator {
    type: OscillatorType;
    frequency: SynthAudioParam;
    connect: (destination: unknown) => void;
    start: (when?: number) => void;
    stop: (when?: number) => void;
}

export interface SynthGain {
    gain: SynthAudioParam;
    connect: (destination: unknown) => void;
}

export interface SynthFilter {
    type: BiquadFilterType;
    frequency: SynthAudioParam;
    connect: (destination: unknown) => void;
}

export interface SynthAudioContext {
    currentTime: number;
    state: AudioContextState;
    destination: unknown;
    resume: () => Promise<void> | void;
    createOscillator: () => SynthOscillator;
    createGain: () => SynthGain;
    createBiquadFilter: () => SynthFilter;
}

export type AudioContextFactory = () => SynthAudioContext;

export interface VoiceCallbacks {
    onChar?: (visibleText: string, index: number) => void;
    onEnd?: () => void;
    onError?: (err: unknown) => void;
}

const ELF_PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0];
const BASE_CHAR_DELAY_MS = 28;
const COMMA_PAUSE_MS = 130;
const SENTENCE_PAUSE_MS = 210;
const FILTER_CUTOFF_HZ = 1800;
const PEAK_GAIN = 0.07;

const defaultAudioContextFactory: AudioContextFactory = (): SynthAudioContext => {
    const AudioCtx =
        typeof window !== 'undefined'
            ? window.AudioContext ||
              (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
            : undefined;
    if (!AudioCtx) {
        throw new Error('Web Audio API is not supported in this environment.');
    }
    return new AudioCtx() as unknown as SynthAudioContext;
};

const isSpeakableChar = (char: string): boolean => /[\p{L}\p{N}]/u.test(char);

const getCharDelayMs = (char: string): number => {
    if (char === '.' || char === '!' || char === '?') return SENTENCE_PAUSE_MS;
    if (char === ',' || char === ':' || char === ';') return COMMA_PAUSE_MS;
    return BASE_CHAR_DELAY_MS;
};

export class VoicePlayer {
    private readonly contextFactory: AudioContextFactory;
    private ctx: SynthAudioContext | null = null;
    private timerId: ReturnType<typeof setTimeout> | null = null;
    private currentText: string | null = null;
    private playing = false;
    private speakableCount = 0;

    constructor(contextFactory: AudioContextFactory = defaultAudioContextFactory) {
        this.contextFactory = contextFactory;
    }

    play(text: string, callbacks?: VoiceCallbacks): boolean {
        if (!text || !text.trim()) {
            return false;
        }

        this.stop();

        let ctx: SynthAudioContext;
        try {
            if (!this.ctx) {
                this.ctx = this.contextFactory();
            }
            ctx = this.ctx;
            if (ctx.state === 'suspended') {
                void Promise.resolve(ctx.resume()).catch(() => undefined);
            }
        } catch (err) {
            this.resetState();
            callbacks?.onError?.(err);
            return false;
        }

        this.currentText = text;
        this.playing = true;
        this.speakableCount = 0;

        let index = 0;
        const step = () => {
            if (!this.playing || this.currentText !== text) {
                return;
            }

            index += 1;
            const char = text[index - 1];
            if (isSpeakableChar(char)) {
                this.speakableCount += 1;
                if (this.speakableCount % 2 === 1) {
                    this.playElfBlip(ctx, char);
                }
            }

            callbacks?.onChar?.(text.slice(0, index), index);

            if (index >= text.length) {
                this.resetState();
                callbacks?.onEnd?.();
                return;
            }

            this.timerId = setTimeout(step, getCharDelayMs(char));
        };

        this.timerId = setTimeout(step, 0);
        return true;
    }

    stop(): void {
        if (this.timerId !== null) {
            clearTimeout(this.timerId);
            this.timerId = null;
        }
        this.resetState();
    }

    isPlaying(): boolean {
        return this.playing;
    }

    getCurrentText(): string | null {
        return this.currentText;
    }

    private playElfBlip(ctx: SynthAudioContext, char: string): void {
        try {
            const now = ctx.currentTime;
            const code = char.charCodeAt(0);
            const baseFreq = ELF_PENTATONIC_HZ[code % ELF_PENTATONIC_HZ.length];
            const freq = baseFreq * (0.97 + (code % 7) * 0.01);

            const osc = ctx.createOscillator();
            const filter = ctx.createBiquadFilter();
            const gain = ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.04, now + 0.055);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(FILTER_CUTOFF_HZ, now);

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(PEAK_GAIN, now + 0.008);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.063);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + 0.065);
        } catch {
            // Safe guard if a browser rejects an individual oscillator node
        }
    }

    private resetState(): void {
        this.timerId = null;
        this.currentText = null;
        this.playing = false;
        this.speakableCount = 0;
    }
}

export const RetroVoicePlayer = VoicePlayer;
export const createVoicePlayer = (contextFactory?: AudioContextFactory): VoicePlayer =>
    new VoicePlayer(contextFactory);
