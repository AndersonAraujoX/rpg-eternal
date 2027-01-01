const SOUND_KEY = 'eternal_rpg_sound';

/** O som começa ligado; só fica desligado para quem desligou. */
export const loadSoundPreference = (): boolean => {
    try {
        return localStorage.getItem(SOUND_KEY) !== 'off';
    } catch {
        return true;
    }
};

export const saveSoundPreference = (on: boolean): void => {
    try {
        localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
    } catch {
        // Navegador sem armazenamento: a escolha vale só para esta visita
    }
};

interface ToneOptions {
    /** Segundos */
    duration: number;
    volume: number;
    /** Segundos até começar */
    delay?: number;
}

const GESTURES = ['pointerdown', 'keydown'] as const;

export class SoundManager {
    private ctx: AudioContext | null = null;
    private enabled: boolean = false;
    private waitingGesture: boolean = false;
    private noise: AudioBuffer | null = null;

    toggle(on: boolean) {
        this.enabled = on;
        if (!on) return;
        this.wake();
        // O navegador só libera o áudio depois do primeiro clique, toque ou tecla
        if (this.ctx?.state !== 'running' && !this.waitingGesture) {
            this.waitingGesture = true;
            GESTURES.forEach(g => window.addEventListener(g, this.onGesture));
        }
    }

    private onGesture = () => {
        this.waitingGesture = false;
        GESTURES.forEach(g => window.removeEventListener(g, this.onGesture));
        if (this.enabled) this.wake();
    };

    private wake() {
        try {
            this.ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
            if (this.ctx.state !== 'running') void Promise.resolve(this.ctx.resume()).catch(() => undefined);
        } catch {
            // Navegador sem suporte a áudio: o jogo segue mudo
        }
    }

    /** Com o áudio ainda bloqueado os sons se acumulariam e tocariam todos juntos depois. */
    private canPlay(): boolean {
        return this.enabled && this.ctx?.state === 'running';
    }

    playTone(freq: number, type: 'square' | 'sine' | 'sawtooth', duration: number) {
        if (!this.canPlay() || !this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    /** Nota que desliza de uma frequência a outra */
    playSweep({ from, to, type, duration, volume, delay = 0 }: ToneOptions & { from: number; to: number; type: OscillatorType }) {
        if (!this.canPlay() || !this.ctx) return;
        const start = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(from, start);
        osc.frequency.exponentialRampToValueAtTime(to, start + duration);
        osc.connect(this.fadeOut(start, duration, volume));
        osc.start(start);
        osc.stop(start + duration);
    }

    /** Chiado abafado: dá o corpo de um impacto */
    playNoise({ cutoff, duration, volume, delay = 0 }: ToneOptions & { cutoff: number }) {
        if (!this.canPlay() || !this.ctx) return;
        if (!this.noise) {
            this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate / 2, this.ctx.sampleRate);
            const data = this.noise.getChannelData(0);
            for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        }
        const start = this.ctx.currentTime + delay;
        const source = this.ctx.createBufferSource();
        source.buffer = this.noise;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = cutoff;
        source.connect(filter);
        filter.connect(this.fadeOut(start, duration, volume));
        source.start(start);
        source.stop(start + duration);
    }

    private fadeOut(start: number, duration: number, volume: number): GainNode {
        const gain = this.ctx!.createGain();
        gain.gain.setValueAtTime(volume, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        gain.connect(this.ctx!.destination);
        return gain;
    }

    playAttack() { this.playTone(150, 'square', 0.1); }
    playMagic() { this.playTone(400, 'sine', 0.3); }
    playHeal() { this.playTone(600, 'sine', 0.4); }
    playHit() { this.playTone(100, 'sawtooth', 0.2); }
    playLevelUp() {
        if (!this.canPlay() || !this.ctx) return;
        const now = this.ctx.currentTime;
        [440, 554, 659, 880].forEach((f, i) => {
            const osc = this.ctx!.createOscillator();
            const gain = this.ctx!.createGain();
            osc.type = 'square';
            osc.frequency.value = f;
            gain.gain.value = 0.05;
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.1);
            osc.connect(gain);
            gain.connect(this.ctx!.destination);
            osc.start(now + i * 0.1);
            osc.stop(now + i * 0.1 + 0.1);
        });
    }
}

export const soundManager = new SoundManager();
