import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { AriaDialogueStage, AriaObjectivePill } from '../../components/AriaDialogueStage';
import type { AriaDialogueScene } from '../../data/ariaSystemDialogues';
import type { VoicePlayer } from '../../engine/voicePlayer';
import type { AriaVoiceCuePlayer } from '../../engine/ariaVoiceCue';

const createMockVoicePlayer = () => {
    let lastCb: any = null;
    const play = vi.fn().mockImplementation((text: string, cb?: any) => {
        lastCb = cb;
        cb?.onChar?.(text.slice(0, 4), 4);
        cb?.onBlip?.({ char: text[0] || '', freq: 523, mouthOpen: true });
        return true;
    });
    const stop = vi.fn();
    return {
        player: { play, stop, isPlaying: vi.fn().mockReturnValue(false) } as unknown as VoicePlayer,
        play,
        stop,
        finish: () => lastCb?.onEnd?.()
    };
};

const STORY_SCENE: AriaDialogueScene = {
    id: 'cap_test',
    mode: 'story',
    title: 'Capítulo Teste',
    badge: 'Ato I · Cap. 1/8',
    emotion: 'surprised',
    lines: ['Primeira fala longa!', 'Segunda fala final.'],
    objectiveDescription: 'Erga a Prefeitura.',
    actionLabel: 'Ir para a Vila',
    targetModal: 'town'
};

const SYSTEM_SCENE: AriaDialogueScene = {
    id: 'intro_forge',
    mode: 'system',
    title: 'Forja do Reino',
    badge: 'Novo Sistema',
    emotion: 'happy',
    lines: ['Bem-vindo à Forja!']
};

describe('AriaDialogueStage & AriaObjectivePill (AAA)', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('não deve renderizar nada quando scene é null', () => {
        // Arrange & Act
        const { container } = render(
            <AriaDialogueStage scene={null} onClose={vi.fn()} />
        );

        // Assert
        expect(container.firstChild).toBeNull();
    });

    it('deve auto-digitar com VoicePlayer, completar ao 1º clique e avançar ao 2º clique', () => {
        // Arrange
        const onClose = vi.fn();
        const onAction = vi.fn();
        const { player, play, stop } = createMockVoicePlayer();

        render(
            <AriaDialogueStage
                scene={STORY_SCENE}
                onClose={onClose}
                onAction={onAction}
                voicePlayer={player}
                isSoundOn={true}
            />
        );

        // Assert: modo story com dialog e digitação iniciada
        const stage = screen.getByTestId('aria-dialogue-stage');
        expect(stage.getAttribute('data-mode')).toBe('story');
        expect(play).toHaveBeenCalledTimes(1);
        expect(screen.getByTestId('aria-stage-dialogue-text').textContent).toContain('Prim');
        expect(screen.getByTestId('aria-portrait').getAttribute('data-speaking')).toBe('true');

        // Act: 1º clique completa a linha imediatamente
        fireEvent.click(screen.getByTestId('aria-stage-dialogue-box'));
        expect(screen.getByTestId('aria-stage-dialogue-text').textContent).toContain('Primeira fala longa!');
        expect(screen.getByTestId('aria-stage-line-counter').textContent).toContain('Fala 1 / 2');

        // Act: 2º clique avança para a fala 2
        fireEvent.click(screen.getByTestId('aria-stage-dialogue-box'));
        expect(screen.getByTestId('aria-stage-line-counter').textContent).toContain('Fala 2 / 2');

        // Act: completa fala 2 e conclui
        fireEvent.click(screen.getByTestId('aria-stage-dialogue-box'));
        fireEvent.click(screen.getByTestId('aria-stage-advance-btn'));

        // Assert: chamou onClose e onAction
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(onAction).toHaveBeenCalledWith('town');
        expect(stop).toHaveBeenCalled();
    });

    it('deve usar modo não-bloqueante para cenas de sistema e permitir silenciar dicas', () => {
        // Arrange
        const onToggleMute = vi.fn();
        const onClose = vi.fn();
        const { player } = createMockVoicePlayer();

        render(
            <AriaDialogueStage
                scene={SYSTEM_SCENE}
                onClose={onClose}
                voicePlayer={player}
                muteSystemTips={false}
                onToggleMuteSystemTips={onToggleMute}
            />
        );

        // Assert: não bloqueia cliques atrás
        const stage = screen.getByTestId('aria-dialogue-stage');
        expect(stage.getAttribute('data-mode')).toBe('system');
        expect(stage.className).toContain('pointer-events-none');

        // Act: silenciar dicas
        fireEvent.click(screen.getByTestId('aria-stage-mute-tips'));
        expect(onToggleMute).toHaveBeenCalledTimes(1);

        // Act: tecla Escape fecha
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('dica de sistema não deve capturar Enter e Espaço de um botão do jogo', () => {
        const onClose = vi.fn();
        const { player } = createMockVoicePlayer();
        render(
            <>
                <button>Doar</button>
                <AriaDialogueStage scene={SYSTEM_SCENE} onClose={onClose} voicePlayer={player} autoPlay={false} />
            </>
        );

        // fireEvent devolve false quando alguém cancela a tecla
        expect(fireEvent.keyDown(screen.getByText('Doar'), { key: 'Enter' })).toBe(true);
        expect(fireEvent.keyDown(screen.getByText('Doar'), { key: ' ' })).toBe(true);
        expect(onClose).not.toHaveBeenCalled();

        // Sem nada em foco, a tecla continua avançando a dica
        fireEvent.keyDown(document.body, { key: 'Enter' });
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('cena da história segura o teclado, mas respeita os próprios botões', () => {
        const { player } = createMockVoicePlayer();
        render(
            <>
                <button>Doar</button>
                <AriaDialogueStage scene={STORY_SCENE} onClose={vi.fn()} voicePlayer={player} autoPlay={false} />
            </>
        );

        expect(fireEvent.keyDown(screen.getByTestId('aria-stage-skip-btn'), { key: 'Enter' })).toBe(true);
        expect(screen.getByTestId('aria-stage-line-counter').textContent).toContain('Fala 1 / 2');

        expect(fireEvent.keyDown(screen.getByText('Doar'), { key: 'Enter' })).toBe(false);
        expect(screen.getByTestId('aria-stage-line-counter').textContent).toContain('Fala 2 / 2');
    });

    it('deve usar fallback visual de typewriter quando isSoundOn=false', () => {
        // Arrange
        const { player, play } = createMockVoicePlayer();

        render(
            <AriaDialogueStage
                scene={SYSTEM_SCENE}
                onClose={vi.fn()}
                voicePlayer={player}
                isSoundOn={false}
            />
        );

        // Assert: não chamou AudioContext/VoicePlayer
        expect(play).not.toHaveBeenCalled();

        // Act: avança timer de typewriter
        act(() => {
            vi.advanceTimersByTime(120);
        });

        // Assert: texto sendo digitado visualmente
        expect(screen.getByTestId('aria-stage-dialogue-text').textContent).toContain('Bem-');
    });

    it('deve tocar voiceCue na 1ª fala quando isSoundOn=true e parar ao fechar', () => {
        // Arrange
        const playCue = vi.fn().mockReturnValue(true);
        const stopCue = vi.fn();
        const mockCuePlayer = { playCue, stop: stopCue, isPlaying: vi.fn().mockReturnValue(false) } as unknown as AriaVoiceCuePlayer;
        const { player } = createMockVoicePlayer();

        render(
            <AriaDialogueStage
                scene={STORY_SCENE}
                onClose={vi.fn()}
                voicePlayer={player}
                voiceCuePlayer={mockCuePlayer}
                isSoundOn={true}
            />
        );

        // Assert: tocou cue da emoção do capítulo
        expect(playCue).toHaveBeenCalledTimes(1);
        expect(playCue).toHaveBeenCalledWith('surprised');

        // Act: fecha cena
        fireEvent.click(screen.getByTestId('aria-stage-skip-btn'));

        // Assert
        expect(stopCue).toHaveBeenCalled();
    });

    it('não deve tocar voiceCue quando isSoundOn=false', () => {
        // Arrange
        const playCue = vi.fn().mockReturnValue(true);
        const mockCuePlayer = { playCue, stop: vi.fn(), isPlaying: vi.fn().mockReturnValue(false) } as unknown as AriaVoiceCuePlayer;
        const { player } = createMockVoicePlayer();

        render(
            <AriaDialogueStage
                scene={SYSTEM_SCENE}
                onClose={vi.fn()}
                voicePlayer={player}
                voiceCuePlayer={mockCuePlayer}
                isSoundOn={false}
            />
        );

        // Assert
        expect(playCue).not.toHaveBeenCalled();
    });

    it('deve renderizar AriaObjectivePill e disparar callbacks de Falar e Ação', () => {
        // Arrange
        const onSpeak = vi.fn();
        const onAction = vi.fn();

        render(
            <AriaObjectivePill
                title="A Pedra Fundamental"
                progressLabel="Prefeitura pendente"
                percentage={50}
                emotion="neutral"
                actionLabel="Ir para a Vila"
                onSpeak={onSpeak}
                onAction={onAction}
            />
        );

        // Act
        fireEvent.click(screen.getByTestId('aria-pill-speak-btn'));
        fireEvent.click(screen.getByTestId('aria-pill-action-btn'));

        // Assert
        expect(screen.getByTestId('aria-objective-pill').textContent).toContain('50%');
        expect(onSpeak).toHaveBeenCalledTimes(1);
        expect(onAction).toHaveBeenCalledTimes(1);
    });

    it('deve aplicar era da cena (ou prop era como fallback) e atualizar emoção por fala', () => {
        // Arrange
        const eraScene: AriaDialogueScene = {
            id: 'cap_era_test',
            mode: 'story',
            title: 'Teste de Era',
            badge: 'Ato I',
            era: 'ruins',
            emotion: 'neutral',
            lines: [
                'Alerta de perigo nas ruínas!',
                'Parabéns, conseguimos vencer!'
            ]
        };
        const { player } = createMockVoicePlayer();

        const { rerender } = render(
            <AriaDialogueStage
                scene={eraScene}
                onClose={vi.fn()}
                voicePlayer={player}
                autoPlay={false}
            />
        );

        // Assert fala 1: era ruins + emoção serious inferida
        expect(screen.getByTestId('aria-dialogue-stage').getAttribute('data-aria-era')).toBe('ruins');
        expect(screen.getByTestId('aria-portrait').getAttribute('data-era')).toBe('ruins');
        expect(screen.getByTestId('aria-portrait').getAttribute('data-emotion')).toBe('serious');

        // Act: avança para fala 2 (happy inferida)
        fireEvent.click(screen.getByTestId('aria-stage-advance-btn'));

        // Assert fala 2
        expect(screen.getByTestId('aria-portrait').getAttribute('data-emotion')).toBe('happy');

        // Act: cena sem era usa prop era='cosmic' como fallback
        const noEraScene: AriaDialogueScene = { ...eraScene, era: undefined };
        rerender(
            <AriaDialogueStage
                scene={noEraScene}
                era="cosmic"
                onClose={vi.fn()}
                voicePlayer={player}
                autoPlay={false}
            />
        );

        // Assert fallback
        expect(screen.getByTestId('aria-dialogue-stage').getAttribute('data-aria-era')).toBe('cosmic');
        expect(screen.getByTestId('aria-portrait').getAttribute('data-era')).toBe('cosmic');
    });

    it('deve trocar a imagem do retrato da era ao falar (mouthOpen=true)', () => {
        // Arrange
        const ruinsScene: AriaDialogueScene = {
            id: 'cap_mouth_test',
            mode: 'story',
            title: 'Fala Ruins',
            era: 'ruins',
            emotion: 'neutral',
            lines: ['Seguimos em frente com calma.']
        };
        const { player } = createMockVoicePlayer();

        const { rerender } = render(
            <AriaDialogueStage
                scene={ruinsScene}
                onClose={vi.fn()}
                voicePlayer={player}
                autoPlay={false}
            />
        );
        const closedSrc = (screen.getByAltText('Ella') as HTMLImageElement).getAttribute('src');

        // Act: inicia reprodução com onBlip({ mouthOpen: true })
        rerender(
            <AriaDialogueStage
                scene={ruinsScene}
                onClose={vi.fn()}
                voicePlayer={player}
                autoPlay={true}
                isSoundOn={true}
            />
        );
        const openSrc = (screen.getByAltText('Ella') as HTMLImageElement).getAttribute('src');

        // Assert
        expect(screen.getByTestId('aria-portrait').getAttribute('data-mouth')).toBe('open');
        expect(openSrc).toBeTruthy();
        expect(openSrc).not.toBe(closedSrc);
    });

    it('deve propagar data-aria-era no AriaObjectivePill para o retrato', () => {
        // Arrange & Act
        render(
            <AriaObjectivePill
                title="Operação M.E.G."
                era="liminal"
                emotion="serious"
                percentage={40}
                onSpeak={vi.fn()}
            />
        );

        // Assert
        expect(screen.getByTestId('aria-objective-pill').getAttribute('data-aria-era')).toBe('liminal');
        expect(screen.getByTestId('aria-portrait').getAttribute('data-era')).toBe('liminal');
    });
});
