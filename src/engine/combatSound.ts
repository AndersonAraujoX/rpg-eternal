import { soundManager, type SoundManager } from './sound';

export type CombatSound = 'hit' | 'crit' | 'reaction' | 'ultimate' | 'shellRaised' | 'shellBroken' | 'defeated' | 'failed';
/** `key`: só os momentos que pedem atenção, sem os golpes de cada turno */
export type CombatSoundMode = 'all' | 'key' | 'off';

export interface CombatTurnSounds {
    damage: number;
    crit: boolean;
    /** Uma Reação Elemental disparou */
    reaction: boolean;
    ultimate: boolean;
    shellRaised: boolean;
    shellBroken: boolean;
    defeated: boolean;
    failed: boolean;
}

const MODE_KEY = 'eternal_rpg_combat_sound';

export const loadCombatSoundMode = (): CombatSoundMode => {
    try {
        const saved = localStorage.getItem(MODE_KEY);
        return saved === 'key' || saved === 'off' ? saved : 'all';
    } catch {
        return 'all';
    }
};

/**
 * Tempo mínimo entre dois sons iguais (ms). Num save avançado são 10 turnos por segundo,
 * com um Ultimate a cada 2s: sem isso o combate vira uma metralhadora.
 */
const MIN_GAP: Record<CombatSound, number> = {
    hit: 1100, crit: 1100, reaction: 3000, ultimate: 8000, shellRaised: 1500, shellBroken: 1500, defeated: 5000, failed: 1500
};

/** Golpe e crítico dividem o mesmo intervalo */
const gapKey = (sound: CombatSound): CombatSound => (sound === 'crit' ? 'hit' : sound);

/** Sons do turno, do mais importante para o menos. Só um deles toca. */
export const getTurnSounds = (turn: CombatTurnSounds, mode: CombatSoundMode): CombatSound[] => {
    if (mode === 'off') return [];
    const sounds: CombatSound[] = [];
    if (turn.shellBroken) sounds.push('shellBroken');
    if (turn.defeated) sounds.push('defeated');
    if (turn.shellRaised) sounds.push('shellRaised');
    if (turn.failed) sounds.push('failed');
    if (turn.ultimate) sounds.push('ultimate');
    if (mode === 'all' && turn.reaction) sounds.push('reaction');
    if (mode === 'all' && turn.damage > 0) sounds.push(turn.crit ? 'crit' : 'hit');
    return sounds;
};

const PLAY: Record<CombatSound, (s: SoundManager) => void> = {
    hit: s => {
        // Tom levemente diferente a cada golpe, para não soar como metrônomo
        const pitch = 0.88 + Math.random() * 0.24;
        s.playNoise({ duration: 0.07, volume: 0.05, cutoff: 900 * pitch });
        s.playSweep({ from: 140 * pitch, to: 70 * pitch, duration: 0.09, volume: 0.06, type: 'triangle' });
    },
    crit: s => {
        s.playNoise({ duration: 0.1, volume: 0.07, cutoff: 3500 });
        s.playSweep({ from: 320, to: 90, duration: 0.13, volume: 0.04, type: 'square' });
    },
    reaction: s => {
        s.playNoise({ duration: 0.18, volume: 0.06, cutoff: 2600 });
        s.playSweep({ from: 260, to: 780, duration: 0.2, volume: 0.045, type: 'triangle' });
    },
    ultimate: s => {
        s.playSweep({ from: 110, to: 660, duration: 0.32, volume: 0.04, type: 'sawtooth' });
        s.playNoise({ duration: 0.4, volume: 0.09, cutoff: 1800, delay: 0.3 });
        s.playSweep({ from: 95, to: 40, duration: 0.45, volume: 0.14, type: 'sine', delay: 0.3 });
    },
    shellRaised: s => {
        s.playSweep({ from: 220, to: 233, duration: 0.3, volume: 0.035, type: 'square' });
        s.playSweep({ from: 330, to: 350, duration: 0.3, volume: 0.025, type: 'square', delay: 0.08 });
    },
    shellBroken: s => {
        s.playNoise({ duration: 0.3, volume: 0.1, cutoff: 6000 });
        s.playSweep({ from: 1200, to: 400, duration: 0.22, volume: 0.05, type: 'triangle' });
        s.playSweep({ from: 900, to: 300, duration: 0.28, volume: 0.05, type: 'triangle', delay: 0.06 });
    },
    defeated: s => [392, 523, 659].forEach((note, i) =>
        s.playSweep({ from: note, to: note, duration: 0.18, volume: 0.06, type: 'triangle', delay: i * 0.09 })),
    failed: s => [330, 247, 196].forEach((note, i) =>
        s.playSweep({ from: note, to: note, duration: 0.22, volume: 0.06, type: 'triangle', delay: i * 0.13 }))
};

export class CombatSoundPlayer {
    private mode: CombatSoundMode = loadCombatSoundMode();
    private lastPlayed: Partial<Record<CombatSound, number>> = {};
    private readonly sound: SoundManager;
    private readonly now: () => number;

    constructor(sound: SoundManager = soundManager, now: () => number = () => performance.now()) {
        this.sound = sound;
        this.now = now;
    }

    getMode(): CombatSoundMode { return this.mode; }

    setMode(mode: CombatSoundMode) {
        this.mode = mode;
        try {
            localStorage.setItem(MODE_KEY, mode);
        } catch {
            // Navegador sem armazenamento: a escolha vale só para esta visita
        }
    }

    /** Toca no máximo um som por turno. Com a aba escondida o jogo segue rodando em silêncio. */
    playTurn(turn: CombatTurnSounds): CombatSound | null {
        if (document.hidden) return null;
        const now = this.now();
        const sound = getTurnSounds(turn, this.mode).find(s => now - (this.lastPlayed[gapKey(s)] ?? -Infinity) >= MIN_GAP[s]);
        if (!sound) return null;
        this.lastPlayed[gapKey(sound)] = now;
        PLAY[sound](this.sound);
        return sound;
    }
}

export const combatSound = new CombatSoundPlayer();
