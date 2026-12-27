import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    VoicePlayer,
    type SynthAudioContext,
    type SynthAudioParam,
} from '../../engine/voicePlayer';

function createMockParam(): SynthAudioParam {
    return {
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
    };
}

function createMockAudioContext(state: AudioContextState = 'running') {
    const oscillators: Array<{ start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn>; connect: ReturnType<typeof vi.fn>; type: OscillatorType }> = [];
    const ctx: SynthAudioContext = {
        currentTime: 0,
        state,
        destination: {},
        resume: vi.fn().mockResolvedValue(undefined),
        createOscillator: vi.fn(() => {
            const osc = {
                type: 'sine' as OscillatorType,
                frequency: createMockParam(),
                connect: vi.fn(),
                start: vi.fn(),
                stop: vi.fn(),
            };
            oscillators.push(osc);
            return osc;
        }),
        createGain: vi.fn(() => ({
            gain: createMockParam(),
            connect: vi.fn(),
        })),
        createBiquadFilter: vi.fn(() => ({
            type: 'allpass' as BiquadFilterType,
            frequency: createMockParam(),
            connect: vi.fn(),
        })),
    };
    return { ctx, oscillators };
}

describe('VoicePlayer (Retro RPG Synth - AAA Pattern)', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    describe('Happy Path', () => {
        it('should emit typewriter characters, synthesize triangle blips, and invoke onEnd', () => {
            // Arrange
            const { ctx, oscillators } = createMockAudioContext('suspended');
            const player = new VoicePlayer(() => ctx);
            const onChar = vi.fn();
            const onEnd = vi.fn();

            // Act
            const started = player.play('Olá!', { onChar, onEnd });
            vi.runAllTimers();

            // Assert
            expect(started).toBe(true);
            expect(ctx.resume).toHaveBeenCalledTimes(1);
            expect(onChar).toHaveBeenCalledTimes(4);
            expect(onChar).toHaveBeenLastCalledWith('Olá!', 4);
            expect(oscillators.length).toBeGreaterThanOrEqual(1);
            expect(oscillators[0].type).toBe('triangle');
            expect(oscillators[0].start).toHaveBeenCalledTimes(1);
            expect(oscillators[0].stop).toHaveBeenCalledTimes(1);
            expect(onEnd).toHaveBeenCalledTimes(1);
            expect(player.isPlaying()).toBe(false);
            expect(player.getCurrentText()).toBeNull();
        });

        it('should apply longer pauses after commas and sentence punctuation', () => {
            // Arrange
            const { ctx } = createMockAudioContext();
            const player = new VoicePlayer(() => ctx);
            const seen: string[] = [];

            // Act
            player.play('A, B.', { onChar: (v) => seen.push(v) });
            vi.advanceTimersByTime(0); // 'A'
            vi.advanceTimersByTime(28); // ','
            expect(seen).toEqual(['A', 'A,']);

            vi.advanceTimersByTime(100); // still paused after comma (needs 130ms)
            expect(seen).toEqual(['A', 'A,']);

            vi.advanceTimersByTime(30); // ' '
            expect(seen).toEqual(['A', 'A,', 'A, ']);

            player.stop();
        });

        it('should cancel pending timers and reset state on stop()', () => {
            // Arrange
            const { ctx } = createMockAudioContext();
            const player = new VoicePlayer(() => ctx);
            const onEnd = vi.fn();
            player.play('Texto longo de teste', { onEnd });

            // Act
            player.stop();
            vi.runAllTimers();

            // Assert
            expect(player.isPlaying()).toBe(false);
            expect(player.getCurrentText()).toBeNull();
            expect(onEnd).not.toHaveBeenCalled();
        });
    });

    describe('Edge Cases', () => {
        it('should return false without creating AudioContext when text is empty or whitespace', () => {
            // Arrange
            const factory = vi.fn();
            const player = new VoicePlayer(factory);

            // Act
            const emptyResult = player.play('');
            const spaceResult = player.play('   ');

            // Assert
            expect(emptyResult).toBe(false);
            expect(spaceResult).toBe(false);
            expect(factory).not.toHaveBeenCalled();
            expect(player.isPlaying()).toBe(false);
        });

        it('should not trigger oscillators for spaces or punctuation only', () => {
            // Arrange
            const { ctx, oscillators } = createMockAudioContext();
            const player = new VoicePlayer(() => ctx);

            // Act
            player.play('... ! ? ', {});
            vi.runAllTimers();

            // Assert
            expect(oscillators).toHaveLength(0);
            expect(player.isPlaying()).toBe(false);
        });

        it('should stop previous dialogue when play() is called with new text', () => {
            // Arrange
            const { ctx } = createMockAudioContext();
            const player = new VoicePlayer(() => ctx);
            const firstEnd = vi.fn();
            const secondEnd = vi.fn();

            // Act
            player.play('Primeira fala longa', { onEnd: firstEnd });
            player.play('Oi', { onEnd: secondEnd });
            vi.runAllTimers();

            // Assert
            expect(firstEnd).not.toHaveBeenCalled();
            expect(secondEnd).toHaveBeenCalledTimes(1);
        });

        it('should safely no-op when stop() is called while idle', () => {
            // Arrange
            const player = new VoicePlayer(() => createMockAudioContext().ctx);

            // Act & Assert
            expect(() => player.stop()).not.toThrow();
            expect(player.isPlaying()).toBe(false);
            expect(player.getCurrentText()).toBeNull();
        });
    });

    describe('Error Handling', () => {
        it('should reset state, invoke onError, and return false when AudioContext factory throws', () => {
            // Arrange
            const error = new Error('AudioContext unavailable');
            const player = new VoicePlayer(() => {
                throw error;
            });
            const onError = vi.fn();

            // Act
            const started = player.play('Saudações!', { onError });

            // Assert
            expect(started).toBe(false);
            expect(onError).toHaveBeenCalledWith(error);
            expect(player.isPlaying()).toBe(false);
            expect(player.getCurrentText()).toBeNull();
        });
    });

    describe('Lip-sync, Emotion Pitch & Retro Chiptune', () => {
        it('should emit onBlip toggling mouthOpen and closing on punctuation and end', () => {
            // Arrange
            const { ctx } = createMockAudioContext();
            const player = new VoicePlayer(() => ctx);
            const blips: Array<{ char: string; freq: number; mouthOpen: boolean }> = [];

            // Act
            player.play('Oi,!', { onBlip: (info) => blips.push(info) });
            vi.runAllTimers();

            // Assert
            expect(blips.some(b => b.char === 'O' && b.mouthOpen === true && b.freq > 0)).toBe(true);
            expect(blips.some(b => b.char === 'i' && b.mouthOpen === false)).toBe(true);
            expect(blips.some(b => b.char === ',' && b.mouthOpen === false && b.freq === 0)).toBe(true);
            expect(blips[blips.length - 1].mouthOpen).toBe(false);
        });

        it('should modulate blip frequency based on emotion (happy > neutral > serious)', () => {
            // Arrange
            const captureFirstFreq = (emotion: 'happy' | 'neutral' | 'serious') => {
                const { ctx } = createMockAudioContext();
                const player = new VoicePlayer(() => ctx);
                const blips: Array<{ freq: number }> = [];
                player.play('A', { emotion, onBlip: (info) => { if (info.freq > 0) blips.push(info); } });
                vi.runAllTimers();
                return blips[0].freq;
            };

            // Act
            const happyFreq = captureFirstFreq('happy');
            const neutralFreq = captureFirstFreq('neutral');
            const seriousFreq = captureFirstFreq('serious');

            // Assert
            expect(happyFreq).toBeGreaterThan(neutralFreq);
            expect(neutralFreq).toBeGreaterThan(seriousFreq);
        });

        it('should add a secondary square oscillator when retroChip=true while keeping triangle as primary', () => {
            // Arrange
            const { ctx, oscillators } = createMockAudioContext();
            const player = new VoicePlayer(() => ctx);

            // Act
            player.play('A', { retroChip: true });
            vi.runAllTimers();

            // Assert
            expect(oscillators).toHaveLength(2);
            expect(oscillators[0].type).toBe('triangle');
            expect(oscillators[1].type).toBe('square');
            expect(oscillators[1].start).toHaveBeenCalledTimes(1);
            expect(oscillators[1].stop).toHaveBeenCalledTimes(1);
        });
    });
});
