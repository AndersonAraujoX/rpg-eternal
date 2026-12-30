import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LaplaceCampPanel } from '../../components/backrooms/LaplaceCampPanel';
import { createInitialLaplaceState } from '../../engine/megLaplace';

describe('LaplaceCampPanel voice playback (AAA)', () => {
    const baseProps = () => ({
        floor: 23,
        dimensionalInstability: 10,
        explorers: [
            {
                id: 'e1',
                name: 'Agente',
                hp: 100,
                maxHp: 100,
                sanity: 100,
                maxSanity: 100,
                benched: false,
            } as any,
        ],
        unlockedTechs: [],
        laplaceState: createInitialLaplaceState(),
        onRequestAid: vi.fn(),
        now: 10_000,
    });

    it('plays voice cue on Voz button, next line, and aid request, and stops on unmount', () => {
        // Arrange
        const voicePlayer = {
            playCue: vi.fn(() => true),
            stop: vi.fn(),
        };

        // Act
        const { unmount } = render(
            <LaplaceCampPanel {...baseProps()} isSoundOn={true} voicePlayer={voicePlayer} />
        );
        fireEvent.click(screen.getByTestId('laplace-play-voice'));
        fireEvent.click(screen.getByTestId('laplace-next-line'));
        fireEvent.click(screen.getByTestId('laplace-aid-btn-rations'));
        unmount();

        // Assert
        expect(voicePlayer.playCue).toHaveBeenCalledTimes(3);
        expect(voicePlayer.playCue).toHaveBeenNthCalledWith(1, 'neutral');
        expect(voicePlayer.playCue).toHaveBeenNthCalledWith(2, 'neutral');
        expect(voicePlayer.playCue).toHaveBeenNthCalledWith(3, 'happy');
        expect(voicePlayer.stop).toHaveBeenCalled();
    });

    it('does not play voice cue when isSoundOn is false and disables Voz button', () => {
        // Arrange
        const voicePlayer = {
            playCue: vi.fn(() => true),
            stop: vi.fn(),
        };

        // Act
        render(<LaplaceCampPanel {...baseProps()} isSoundOn={false} voicePlayer={voicePlayer} />);
        const voiceBtn = screen.getByTestId('laplace-play-voice');
        fireEvent.click(voiceBtn);
        fireEvent.click(screen.getByTestId('laplace-next-line'));

        // Assert
        expect(voiceBtn).toBeDisabled();
        expect(voicePlayer.playCue).not.toHaveBeenCalled();
        expect(voicePlayer.stop).toHaveBeenCalled();
    });
});
