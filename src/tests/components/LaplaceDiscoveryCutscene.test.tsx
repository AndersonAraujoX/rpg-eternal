import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LaplaceDiscoveryCutscene } from '../../components/backrooms/LaplaceDiscoveryCutscene';
import { getLaplaceDiscoveryCutout } from '../../data/laplacePortraits';

describe('LaplaceDiscoveryCutscene (AAA)', () => {
    it('returns null when closed', () => {
        // Arrange & Act
        const { container } = render(
            <LaplaceDiscoveryCutscene isOpen={false} onComplete={vi.fn()} />
        );

        // Assert
        expect(container.firstChild).toBeNull();
    });

    it('mounts the 3D stage, progresses through all 5 phases, triggers voiced cues, and calls onComplete', () => {
        // Arrange
        const onComplete = vi.fn();
        const voicePlayer = {
            playCue: vi.fn(() => true),
            stop: vi.fn(),
        };

        // Act
        render(
            <LaplaceDiscoveryCutscene
                isOpen
                instantText
                isSoundOn={true}
                voicePlayer={voicePlayer}
                onComplete={onComplete}
            />
        );

        const dialog = screen.getByTestId('laplace-discovery-cutscene');
        const nextBtn = screen.getByTestId('laplace-cutscene-next');

        // Assert 3D stage mounted + phase 1 -> echoes (no portrait, no voice)
        expect(screen.getByTestId('laplace-three-stage')).toBeInTheDocument();
        expect(dialog).toHaveAttribute('data-phase', 'echoes');
        expect(screen.queryByTestId('laplace-cutscene-portrait')).toBeNull();

        // Phase 2 -> lantern (scouts enter corridor)
        fireEvent.click(nextBtn);
        expect(dialog).toHaveAttribute('data-phase', 'lantern');
        expect(screen.getByTestId('laplace-party-scouts')).toHaveStyle({ opacity: '1' });
        expect(screen.queryByTestId('laplace-cutscene-portrait')).toBeNull();

        // Phase 3 -> silhouette (portrait dark silhouette + surprised voice)
        fireEvent.click(nextBtn);
        expect(dialog).toHaveAttribute('data-phase', 'silhouette');
        expect(screen.getByTestId('laplace-cutscene-portrait')).toBeInTheDocument();
        expect(voicePlayer.playCue).toHaveBeenCalledWith('surprised');

        // Phase 4 -> reveal (neutral voice)
        fireEvent.click(nextBtn);
        expect(dialog).toHaveAttribute('data-phase', 'reveal');
        expect(voicePlayer.playCue).toHaveBeenCalledWith('neutral');

        // Phase 5 -> recruit (happy voice + finish button)
        fireEvent.click(nextBtn);
        expect(dialog).toHaveAttribute('data-phase', 'recruit');
        expect(nextBtn).toHaveTextContent('Concluir');
        expect(voicePlayer.playCue).toHaveBeenCalledWith('happy');

        // Finish
        fireEvent.click(nextBtn);
        expect(onComplete).toHaveBeenCalledTimes(1);
        expect(voicePlayer.stop).toHaveBeenCalled();
    });

    it('skips cleanly and respects isSoundOn={false} as well as the in-modal sound toggle', () => {
        // Arrange
        const onComplete = vi.fn();
        const voicePlayer = {
            playCue: vi.fn(() => true),
            stop: vi.fn(),
        };

        // Act
        render(
            <LaplaceDiscoveryCutscene
                isOpen
                instantText
                isSoundOn={false}
                voicePlayer={voicePlayer}
                onComplete={onComplete}
            />
        );

        const soundBtn = screen.getByTestId('laplace-cutscene-sound-toggle');
        expect(soundBtn).toHaveAttribute('aria-pressed', 'false');

        // Advance to silhouette while muted -> should not play voice
        fireEvent.click(screen.getByTestId('laplace-cutscene-next'));
        fireEvent.click(screen.getByTestId('laplace-cutscene-next'));
        expect(voicePlayer.playCue).not.toHaveBeenCalled();

        // Toggle sound on -> should trigger voice for current voiced phase
        fireEvent.click(soundBtn);
        expect(soundBtn).toHaveAttribute('aria-pressed', 'true');
        expect(voicePlayer.playCue).toHaveBeenCalledWith('surprised');

        // Skip finishes and stops voice
        fireEvent.click(screen.getByTestId('laplace-cutscene-skip'));
        expect(voicePlayer.stop).toHaveBeenCalled();
        expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('completes typewriter text immediately on click when instantText is false', () => {
        // Arrange & Act
        render(
            <LaplaceDiscoveryCutscene
                isOpen
                instantText={false}
                isSoundOn={false}
                onComplete={vi.fn()}
            />
        );

        const nextBtn = screen.getByTestId('laplace-cutscene-next');
        expect(nextBtn).toHaveTextContent('Completar');

        // First click completes text instead of advancing phase
        fireEvent.click(nextBtn);
        expect(screen.getByTestId('laplace-discovery-cutscene')).toHaveAttribute('data-phase', 'echoes');
        expect(nextBtn).toHaveTextContent('Avançar');
    });

    it('resolves transparent cutout assets for all moods with safe fallback', () => {
        // Arrange & Act
        const neutral = getLaplaceDiscoveryCutout('neutral');
        const happy = getLaplaceDiscoveryCutout('happy');
        const surprised = getLaplaceDiscoveryCutout('surprised');
        const fallback = getLaplaceDiscoveryCutout('invalid' as any);

        // Assert
        expect(neutral).toBeTruthy();
        expect(happy).toBeTruthy();
        expect(surprised).toBeTruthy();
        expect(fallback).toBe(neutral);
    });
});
