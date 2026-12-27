import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { AriaPortrait } from '../../components/common/AriaPortrait';

describe('AriaPortrait component (AAA)', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('deve renderizar retrato ocioso sem equalizador retrô', () => {
        // Arrange & Act
        render(<AriaPortrait emotion="neutral" isSpeaking={false} alt="Aria" />);

        // Assert
        const portrait = screen.getByTestId('aria-portrait');
        expect(portrait.getAttribute('data-speaking')).toBe('false');
        expect(portrait.getAttribute('data-emotion')).toBe('neutral');
        expect(portrait.getAttribute('data-mouth')).toBe('closed');
        expect(screen.queryByTestId('aria-retro-eq')).toBeNull();
        expect(screen.getByAltText('Aria')).toBeTruthy();
    });

    it('deve exibir boca aberta e equalizador retrô quando isSpeaking=true e mouthOpen=true', () => {
        // Arrange & Act
        render(
            <AriaPortrait
                emotion="happy"
                isSpeaking={true}
                mouthOpen={true}
                size="xl"
                shape="frame"
                alt="Aria Falando"
            />
        );

        // Assert
        const portrait = screen.getByTestId('aria-portrait');
        expect(portrait.getAttribute('data-speaking')).toBe('true');
        expect(portrait.getAttribute('data-emotion')).toBe('happy');
        expect(portrait.getAttribute('data-mouth')).toBe('open');
        expect(screen.getByTestId('aria-retro-eq')).toBeTruthy();
    });

    it('deve alternar a boca automaticamente via timer quando isSpeaking=true e mouthOpen é omitido', () => {
        // Arrange
        render(<AriaPortrait isSpeaking={true} alt="Aria Auto" />);
        const portrait = screen.getByTestId('aria-portrait');
        expect(portrait.getAttribute('data-mouth')).toBe('closed');

        // Act
        act(() => {
            vi.advanceTimersByTime(140);
        });

        // Assert
        expect(portrait.getAttribute('data-mouth')).toBe('open');

        // Act
        act(() => {
            vi.advanceTimersByTime(140);
        });

        // Assert
        expect(portrait.getAttribute('data-mouth')).toBe('closed');
    });

    it('deve ocultar equalizador quando showAudioBars=false', () => {
        // Arrange & Act
        render(<AriaPortrait isSpeaking={true} showAudioBars={false} />);

        // Assert
        expect(screen.queryByTestId('aria-retro-eq')).toBeNull();
    });

    it('deve exibir fallbackAvatar quando ocorrer erro ao carregar a imagem', () => {
        // Arrange
        render(<AriaPortrait alt="Aria Falha" fallbackAvatar="A*" />);
        const img = screen.getByAltText('Aria Falha');

        // Act
        fireEvent.error(img);

        // Assert
        expect(screen.getByText('A*')).toBeTruthy();
    });
});
