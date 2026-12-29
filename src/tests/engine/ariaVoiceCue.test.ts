import { describe, it, expect, vi } from 'vitest';
import {
    AriaVoiceCuePlayer,
    type AudioElementLike
} from '../../engine/ariaVoiceCue';

const createMockAudio = (playImpl?: () => Promise<void> | void) => {
    const audio: AudioElementLike = {
        src: '',
        volume: 1,
        currentTime: 0,
        play: vi.fn(playImpl ?? (() => Promise.resolve())),
        pause: vi.fn(),
        onended: null,
        onerror: null
    };
    return audio;
};

describe('AriaVoiceCuePlayer (AAA)', () => {
    it('deve tocar o clipe correto com volume configurado e alternar variações', () => {
        // Arrange
        const created: AudioElementLike[] = [];
        const player = new AriaVoiceCuePlayer((src) => {
            const a = createMockAudio();
            a.src = src;
            created.push(a);
            return a;
        }, '/');

        // Act
        const first = player.playCue('happy', { volume: 0.4 });
        const second = player.playCue('happy', { volume: 0.4 });

        // Assert
        expect(first).toBe(true);
        expect(second).toBe(true);
        expect(created).toHaveLength(2);
        expect(created[0].src).toContain('happy_1.mp3');
        expect(created[1].src).toContain('happy_2.mp3');
        expect(created[0].pause).toHaveBeenCalledTimes(1);
        expect(created[1].volume).toBe(0.4);
        expect(player.isPlaying()).toBe(true);

        // Act: finaliza
        created[1].onended?.();
        expect(player.isPlaying()).toBe(false);
    });

    it('deve parar e limpar estado ao chamar stop()', () => {
        // Arrange
        const audio = createMockAudio();
        const player = new AriaVoiceCuePlayer(() => audio, '/');
        player.playCue('serious');

        // Act
        player.stop();

        // Assert
        expect(audio.pause).toHaveBeenCalledTimes(1);
        expect(audio.currentTime).toBe(0);
        expect(player.isPlaying()).toBe(false);
    });

    it('deve lidar sem lançar erro quando autoplay for rejeitado ou factory falhar', async () => {
        // Arrange
        const rejectedAudio = createMockAudio(() => Promise.reject(new Error('Autoplay blocked')));
        const rejectedPlayer = new AriaVoiceCuePlayer(() => rejectedAudio, '/');
        const failingPlayer = new AriaVoiceCuePlayer(() => {
            throw new Error('Audio unavailable');
        }, '/');

        // Act
        const startedRejected = rejectedPlayer.playCue('neutral');
        await Promise.resolve();
        await Promise.resolve();
        const startedFailed = failingPlayer.playCue('neutral');

        // Assert
        expect(startedRejected).toBe(true);
        expect(rejectedPlayer.isPlaying()).toBe(false);
        expect(startedFailed).toBe(false);
        expect(failingPlayer.isPlaying()).toBe(false);
    });
});
