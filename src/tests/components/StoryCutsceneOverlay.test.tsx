import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { StoryCutsceneOverlay } from '../../components/StoryCutsceneOverlay';
import { STORY_CHAPTERS } from '../../data/storyTutorial';
import type { VoicePlayer } from '../../engine/voicePlayer';

const createMockVoicePlayer = () => {
    const play = vi.fn().mockImplementation((text: string, cb?: any) => {
        cb?.onChar?.(text.slice(0, 5), 5);
        return true;
    });
    const stop = vi.fn();
    return {
        player: { play, stop, isPlaying: vi.fn().mockReturnValue(false) } as unknown as VoicePlayer,
        play,
        stop
    };
};

describe('StoryCutsceneOverlay component (AAA)', () => {
    it('não deve renderizar nada quando chapter é null', () => {
        // Arrange & Act
        const { container } = render(
            <StoryCutsceneOverlay chapter={null} onClose={vi.fn()} />
        );

        // Assert
        expect(container.firstChild).toBeNull();
    });

    it('deve navegar entre falas e chamar onAction + onClose ao concluir a última fala', () => {
        // Arrange
        const chapter = STORY_CHAPTERS[0]; // 3 falas
        const onClose = vi.fn();
        const onAction = vi.fn();
        const { player, stop } = createMockVoicePlayer();

        render(
            <StoryCutsceneOverlay
                chapter={chapter}
                onClose={onClose}
                onAction={onAction}
                voicePlayer={player}
            />
        );

        // Assert fala inicial
        expect(screen.getByTestId('cutscene-line-counter').textContent).toBe('Fala 1 / 3');
        expect((screen.getByTestId('cutscene-prev-btn') as HTMLButtonElement).disabled).toBe(true);

        // Act: avança até a última fala e volta uma
        fireEvent.click(screen.getByTestId('cutscene-next-btn'));
        expect(screen.getByTestId('cutscene-line-counter').textContent).toBe('Fala 2 / 3');
        fireEvent.click(screen.getByTestId('cutscene-prev-btn'));
        expect(screen.getByTestId('cutscene-line-counter').textContent).toBe('Fala 1 / 3');

        // Act: avança até o fim e conclui
        fireEvent.click(screen.getByTestId('cutscene-next-btn'));
        fireEvent.click(screen.getByTestId('cutscene-next-btn'));
        expect(screen.getByTestId('cutscene-line-counter').textContent).toBe('Fala 3 / 3');
        fireEvent.click(screen.getByTestId('cutscene-next-btn'));

        // Assert
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(onAction).toHaveBeenCalledWith(chapter.targetModal);
        expect(stop).toHaveBeenCalled();
    });

    it('deve tocar/parar voz via VoicePlayer e desabilitar botão quando isSoundOn=false', () => {
        // Arrange
        const chapter = STORY_CHAPTERS[0];
        const { player, play, stop } = createMockVoicePlayer();

        const { rerender } = render(
            <StoryCutsceneOverlay
                chapter={chapter}
                onClose={vi.fn()}
                voicePlayer={player}
                isSoundOn={true}
            />
        );

        // Act: ouvir
        fireEvent.click(screen.getByTestId('cutscene-voice-toggle'));

        // Assert: iniciou síntese
        expect(play).toHaveBeenCalledTimes(1);
        expect(screen.getByTestId('cutscene-voice-toggle').textContent).toContain('Parar');

        // Act: silenciar som global
        rerender(
            <StoryCutsceneOverlay
                chapter={chapter}
                onClose={vi.fn()}
                voicePlayer={player}
                isSoundOn={false}
            />
        );

        // Assert: parou e desabilitou botão
        expect(stop).toHaveBeenCalled();
        expect((screen.getByTestId('cutscene-voice-toggle') as HTMLButtonElement).disabled).toBe(true);
    });

    it('deve fechar imediatamente ao clicar em Pular', () => {
        // Arrange
        const onClose = vi.fn();
        const { player } = createMockVoicePlayer();

        render(
            <StoryCutsceneOverlay
                chapter={STORY_CHAPTERS[2]}
                onClose={onClose}
                voicePlayer={player}
            />
        );

        // Act
        fireEvent.click(screen.getByTestId('cutscene-skip-btn'));

        // Assert
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('deve renderizar aria-portrait com a emoção do capítulo e ativar estado de fala ao ouvir', () => {
        // Arrange
        const chapter = STORY_CHAPTERS[0]; // emotion: 'serious'
        const { player } = createMockVoicePlayer();

        render(
            <StoryCutsceneOverlay
                chapter={chapter}
                onClose={vi.fn()}
                voicePlayer={player}
                isSoundOn={true}
            />
        );

        // Assert inicial
        const portrait = screen.getByTestId('aria-portrait');
        expect(portrait.getAttribute('data-emotion')).toBe(chapter.emotion ?? 'serious');
        expect(portrait.getAttribute('data-speaking')).toBe('false');

        // Act: ativa voz
        fireEvent.click(screen.getByTestId('cutscene-voice-toggle'));

        // Assert falando
        expect(portrait.getAttribute('data-speaking')).toBe('true');
        expect(screen.getByTestId('aria-retro-eq')).toBeTruthy();
    });

    it('deve alternar a emoção dinamicamente por fala e usar chapter.emotion como fallback', () => {
        // Arrange
        const chapter = {
            ...STORY_CHAPTERS[0],
            emotion: 'neutral' as const,
            dialogueLines: [
                'Alerta! Uma brecha se abriu!',
                'Seguimos adiante com calma.',
                'Parabéns, conseguimos concluir!'
            ]
        };
        const { player } = createMockVoicePlayer();

        render(
            <StoryCutsceneOverlay
                chapter={chapter}
                onClose={vi.fn()}
                voicePlayer={player}
            />
        );

        // Assert fala 1 -> serious
        expect(screen.getByTestId('aria-portrait').getAttribute('data-emotion')).toBe('serious');

        // Act fala 2 -> fallback para chapter.emotion ('neutral')
        fireEvent.click(screen.getByTestId('cutscene-next-btn'));
        expect(screen.getByTestId('aria-portrait').getAttribute('data-emotion')).toBe('neutral');

        // Act fala 3 -> happy
        fireEvent.click(screen.getByTestId('cutscene-next-btn'));
        expect(screen.getByTestId('aria-portrait').getAttribute('data-emotion')).toBe('happy');
    });
});
