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

    it('progresses through all 5 phases, triggers voiced cues, and calls onComplete', () => {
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

        // Assert phase 1 -> static (no portrait, no voice)
        expect(dialog).toHaveAttribute('data-phase', 'static');
        expect(screen.queryByTestId('laplace-cutscene-portrait')).toBeNull();

        // Phase 2 -> flashlight (scouts enter corridor)
        fireEvent.click(nextBtn);
        expect(dialog).toHaveAttribute('data-phase', 'flashlight');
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

    it('skips cleanly and respects isSoundOn={false}', () => {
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
        // Advance to silhouette (which would normally speak)
        fireEvent.click(screen.getByTestId('laplace-cutscene-next'));
        fireEvent.click(screen.getByTestId('laplace-cutscene-next'));
        fireEvent.click(screen.getByTestId('laplace-cutscene-skip'));

        // Assert
        expect(voicePlayer.playCue).not.toHaveBeenCalled();
        expect(voicePlayer.stop).toHaveBeenCalled();
        expect(onComplete).toHaveBeenCalledTimes(1);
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
