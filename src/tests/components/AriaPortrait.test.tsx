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
        render(<AriaPortrait emotion="neutral" isSpeaking={false} alt="Ella" />);

        // Assert
        const portrait = screen.getByTestId('aria-portrait');
        expect(portrait.getAttribute('data-speaking')).toBe('false');
        expect(portrait.getAttribute('data-emotion')).toBe('neutral');
        expect(portrait.getAttribute('data-mouth')).toBe('closed');
        expect(screen.queryByTestId('aria-retro-eq')).toBeNull();
        expect(screen.getByAltText('Ella')).toBeTruthy();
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
                alt="Ella Falando"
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
        render(<AriaPortrait isSpeaking={true} alt="Ella Auto" />);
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
        render(<AriaPortrait alt="Ella Falha" fallbackAvatar="A*" />);
        const img = screen.getByAltText('Ella Falha');

        // Act
        fireEvent.error(img);

        // Assert
        expect(screen.getByText('A*')).toBeTruthy();
    });

    it('deve aplicar data-era e retrato específico quando era é fornecida', () => {
        // Arrange & Act
        render(<AriaPortrait era="ruins" alt="Ella Ruínas" />);

        // Assert
        const portrait = screen.getByTestId('aria-portrait');
        expect(portrait.getAttribute('data-era')).toBe('ruins');
        expect(screen.getByAltText('Ella Ruínas')).toBeTruthy();
    });

    it('deve usar guild como era padrão quando era é omitida', () => {
        // Arrange & Act
        render(<AriaPortrait alt="Ella Padrão" />);

        // Assert
        const portrait = screen.getByTestId('aria-portrait');
        expect(portrait.getAttribute('data-era')).toBe('guild');
    });

    it('deve alternar a imagem da boca na era ruins quando isSpeaking e mouthOpen mudam', () => {
        // Arrange
        const { rerender } = render(
            <AriaPortrait era="ruins" emotion="neutral" isSpeaking={true} mouthOpen={false} alt="Ella Ruínas" />
        );
        const closedSrc = (screen.getByAltText('Ella Ruínas') as HTMLImageElement).getAttribute('src');

        // Act
        rerender(
            <AriaPortrait era="ruins" emotion="neutral" isSpeaking={true} mouthOpen={true} alt="Ella Ruínas" />
        );
        const openSrc = (screen.getByAltText('Ella Ruínas') as HTMLImageElement).getAttribute('src');

        // Assert
        expect(openSrc).toBeTruthy();
        expect(openSrc).not.toBe(closedSrc);
    });

    it('deve trocar a expressão na era ruins entre happy e serious', () => {
        // Arrange
        const { rerender } = render(
            <AriaPortrait era="ruins" emotion="happy" isSpeaking={false} alt="Ella Ruínas" />
        );
        const happySrc = (screen.getByAltText('Ella Ruínas') as HTMLImageElement).getAttribute('src');

        // Act
        rerender(
            <AriaPortrait era="ruins" emotion="serious" isSpeaking={false} alt="Ella Ruínas" />
        );
        const seriousSrc = (screen.getByAltText('Ella Ruínas') as HTMLImageElement).getAttribute('src');

        // Assert
        expect(happySrc).toBeTruthy();
        expect(seriousSrc).toBeTruthy();
        expect(seriousSrc).not.toBe(happySrc);
    });
});
