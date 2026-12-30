import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { NpcGuideTab } from '../../components/NpcGuideTab';
import { TUTORIAL_NPC, TUTORIAL_STEPS } from '../../data/npcTutorial';
import type { VoiceCallbacks, VoicePlayer } from '../../engine/voicePlayer';

describe('NpcGuideTab Component (AAA Pattern)', () => {
    describe('Árvore de Conquista dos Modos (Novo Fluxo da Ella)', () => {
        it('deve renderizar a Árvore de Conquista por padrão com as 3 ramificações (Caminho Feliz)', () => {
            // Arrange
            const currentTutorialIndex = 0;
            const gameState = {
                highestFloor: 15,
                bossLevel: 10,
                buildings: []
            };

            // Act
            render(
                <NpcGuideTab
                    currentTutorialIndex={currentTutorialIndex}
                    gameState={gameState}
                />
            );

            // Assert
            expect(screen.getByTestId('npc-guide-tab')).toBeInTheDocument();
            expect(screen.getByText(TUTORIAL_NPC.fullName)).toBeInTheDocument();
            expect(screen.getByTestId('aria-conquest-tree-section')).toBeInTheDocument();

            // Linha Superior
            expect(screen.getByText('Linha Superior (Fluxo Principal)')).toBeInTheDocument();
            expect(screen.getAllByText('Torre Infinita').length).toBeGreaterThanOrEqual(1);
            expect(screen.getAllByText('Vila').length).toBeGreaterThanOrEqual(1);
            expect(screen.getAllByText('Boss Mundial').length).toBeGreaterThanOrEqual(1);

            // Ramificação Esquerda
            expect(screen.getByText(/Ramificação Esquerda/i)).toBeInTheDocument();
            expect(screen.getAllByText('Guildas').length).toBeGreaterThanOrEqual(1);
            expect(screen.getAllByText('GVG').length).toBeGreaterThanOrEqual(1);

            // Ramificação Direita
            expect(screen.getByText(/Ramificação Direita/i)).toBeInTheDocument();
            expect(screen.getAllByText('Backroom').length).toBeGreaterThanOrEqual(1);
            expect(screen.getAllByText('Tecnologia').length).toBeGreaterThanOrEqual(1);
            expect(screen.getAllByText('Indústria').length).toBeGreaterThanOrEqual(1);
            expect(screen.getAllByText('Galáxia').length).toBeGreaterThanOrEqual(1);
        });

        it('deve exibir o painel de conselho detalhado da Ella ao selecionar um modo', () => {
            // Arrange
            render(<NpcGuideTab currentTutorialIndex={0} gameState={{ highestFloor: 20 }} />);

            // Act - O nó inicial padrão é a Torre Infinita
            expect(screen.getByTestId('aria-focused-mode-inspector')).toBeInTheDocument();
            expect(screen.getByText(/Como Conquistar este Modo \(Dica da Ella\):/i)).toBeInTheDocument();

            // Clica no card da Vila
            fireEvent.click(screen.getByTestId('aria-node-town'));

            // Assert
            expect(screen.getByText(/A Vila é o ponto de conexão de todo o reino!/i)).toBeInTheDocument();
        });

        it('deve invocar onOpenModal com o destino correto ao clicar em entrar/abrir um modo', () => {
            // Arrange
            const onOpenModalMock = vi.fn();
            render(
                <NpcGuideTab
                    currentTutorialIndex={0}
                    gameState={{ highestFloor: 5 }}
                    onOpenModal={onOpenModalMock}
                />
            );

            // Act - A Torre Infinita está desbloqueada
            const enterModeBtn = screen.getByRole('button', { name: /entrar no modo/i });
            fireEvent.click(enterModeBtn);

            // Assert
            expect(onOpenModalMock).toHaveBeenCalledWith('tower');
        });

        it('deve permitir abrir a Jornada Completa em tela cheia', () => {
            // Arrange
            const onOpenModalMock = vi.fn();
            render(
                <NpcGuideTab
                    currentTutorialIndex={0}
                    onOpenModal={onOpenModalMock}
                />
            );

            // Act
            const journeyBtn = screen.getByRole('button', { name: /ver jornada completa/i });
            fireEvent.click(journeyBtn);

            // Assert
            expect(onOpenModalMock).toHaveBeenCalledWith('journey');
        });
    });

    describe('Seção de Diretrizes do Tutorial e Comportamento Interativo', () => {
        it('deve alternar para a aba de Diretrizes e exibir o passo ativo', () => {
            // Arrange
            render(<NpcGuideTab currentTutorialIndex={0} gameState={{ gold: 20000 }} />);

            // Act - Clica na aba de Diretrizes
            const directivesTabBtn = screen.getByTestId('aria-tab-directives-btn');
            fireEvent.click(directivesTabBtn);

            // Assert
            expect(screen.getByTestId('aria-directives-section')).toBeInTheDocument();
            expect(screen.getByTestId('guide-tab-active-step')).toBeInTheDocument();
            expect(screen.getAllByText(TUTORIAL_STEPS[0].objectiveDescription).length).toBeGreaterThanOrEqual(1);
        });

        it('deve alternar a exibição da dica de Ella dentro da aba de Diretrizes', () => {
            // Arrange
            render(
                <NpcGuideTab
                    currentTutorialIndex={0}
                    gameState={{ gold: 1000 }}
                    initialSection="directives"
                />
            );

            // Act 1: Dica visível inicialmente
            expect(screen.getByTestId('guide-tab-hint-content')).toBeInTheDocument();

            // Act 2: Clica para ocultar dica
            const hintToggle = screen.getByTestId('guide-tab-hint-toggle');
            fireEvent.click(hintToggle);

            // Assert 2: Dica ocultada
            expect(screen.queryByTestId('guide-tab-hint-content')).toBeNull();

            // Act 3: Clica para reexibir
            fireEvent.click(hintToggle);

            // Assert 3: Dica reexibida
            expect(screen.getByTestId('guide-tab-hint-content')).toBeInTheDocument();
        });

        it('deve acionar o atalho onOpenModal na diretriz ativa', () => {
            // Arrange
            const onOpenModalMock = vi.fn();
            render(
                <NpcGuideTab
                    currentTutorialIndex={0}
                    gameState={{ gold: 1000 }}
                    onOpenModal={onOpenModalMock}
                    initialSection="directives"
                />
            );

            // Act
            const actionBtn = screen.getByTestId('guide-tab-action-button');
            fireEvent.click(actionBtn);

            // Assert
            expect(onOpenModalMock).toHaveBeenCalledWith('town');
        });
    });

    describe('Seção de Compêndio de Conhecimento', () => {
        it('deve alternar para o Compêndio e trocar de artigo ao clicar nas abas', () => {
            // Arrange
            render(<NpcGuideTab currentTutorialIndex={0} initialSection="compendium" />);

            // Assert - Artigo inicial (Combate)
            expect(screen.getByText(/Seus heróis atacam continuamente de forma automática/i)).toBeInTheDocument();

            // Act - Clica no artigo da Taverna
            const tavernBtn = screen.getByRole('button', { name: /Taverna e Recrutamento/i });
            fireEvent.click(tavernBtn);

            // Assert - Artigo da Taverna exibido
            expect(screen.getByText(/Visite a Taverna para recrutar novos aventureiros com ouro/i)).toBeInTheDocument();
        });
    });

    describe('Casos de Borda e Estados de Conclusão', () => {
        it('deve renderizar card de conclusão nas Diretrizes quando índice ultrapassar o total', () => {
            // Arrange
            const completedIndex = TUTORIAL_STEPS.length;

            // Act
            render(
                <NpcGuideTab
                    currentTutorialIndex={completedIndex}
                    initialSection="directives"
                />
            );

            // Assert
            expect(screen.getByTestId('guide-tab-completed')).toBeInTheDocument();
            expect(screen.getByText(/Todas as Diretrizes Iniciais Concluídas!/i)).toBeInTheDocument();
            expect(screen.queryByTestId('guide-tab-active-step')).toBeNull();
        });

        it('deve lidar graciosamente com gameState nulo ou vazio sem lançar exceções', () => {
            // Arrange & Act
            const { container } = render(
                <NpcGuideTab
                    currentTutorialIndex={0}
                    gameState={null}
                />
            );

            // Assert
            expect(container).toBeDefined();
            expect(screen.getByTestId('npc-guide-tab')).toBeInTheDocument();
            expect(screen.getByTestId('aria-conquest-tree-section')).toBeInTheDocument();
        });
    });

    describe('Continuidade de Voz da Ella (VoicePlayer - AAA)', () => {
        const createMockVoicePlayer = (playImpl?: VoicePlayer['play']) => {
            const play = vi.fn(playImpl ?? (() => true));
            const stop = vi.fn();
            const player = {
                play,
                stop,
                isPlaying: vi.fn().mockReturnValue(false),
                getCurrentText: vi.fn().mockReturnValue(null)
            } as unknown as VoicePlayer;
            return { player, play, stop };
        };

        it('deve reproduzir e parar a fala do passo atual e atualizar texto em Diretrizes', () => {
            // Arrange
            let capturedCallbacks: VoiceCallbacks = {};
            const { player, play, stop } = createMockVoicePlayer((_text, callbacks) => {
                capturedCallbacks = callbacks ?? {};
                return true;
            });

            render(
                <NpcGuideTab
                    currentTutorialIndex={0}
                    gameState={{ gold: 1000 }}
                    initialSection="directives"
                    voicePlayer={player}
                    isSoundOn={true}
                />
            );

            // Act 1: Play
            const toggleBtn = screen.getByTestId('aria-guide-voice-toggle');
            fireEvent.click(toggleBtn);

            // Assert 1
            expect(play).toHaveBeenCalledTimes(1);
            expect(play).toHaveBeenCalledWith(
                TUTORIAL_STEPS[0].dialogue,
                expect.objectContaining({
                    onChar: expect.any(Function),
                    onEnd: expect.any(Function),
                    onError: expect.any(Function)
                })
            );
            expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

            // Act 2: Typewriter callback
            act(() => {
                capturedCallbacks.onChar?.('Saudações', 9);
            });
            expect(screen.getByText(/"Saudações"/)).toBeInTheDocument();

            // Act 3: Stop
            stop.mockClear();
            fireEvent.click(toggleBtn);

            // Assert 3
            expect(stop).toHaveBeenCalledTimes(1);
            expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
        });

        it('deve reproduzir o texto de conclusão quando o tutorial estiver concluído', () => {
            // Arrange
            const { player, play } = createMockVoicePlayer();

            render(
                <NpcGuideTab
                    currentTutorialIndex={TUTORIAL_STEPS.length}
                    initialSection="directives"
                    voicePlayer={player}
                    isSoundOn={true}
                />
            );

            // Act
            fireEvent.click(screen.getByTestId('aria-guide-voice-toggle'));

            // Assert
            expect(play).toHaveBeenCalledWith(
                TUTORIAL_NPC.completedBanner,
                expect.any(Object)
            );
        });

        it('deve parar a voz automaticamente ao trocar de aba ou desmontar', () => {
            // Arrange
            const { player, stop } = createMockVoicePlayer();
            const { unmount } = render(
                <NpcGuideTab
                    currentTutorialIndex={0}
                    gameState={{ gold: 1000 }}
                    initialSection="tree"
                    voicePlayer={player}
                    isSoundOn={true}
                />
            );
            fireEvent.click(screen.getByTestId('aria-guide-voice-toggle'));
            stop.mockClear();

            // Act 1: Switch tab to compendium
            fireEvent.click(screen.getByTestId('aria-tab-compendium-btn'));

            // Assert 1
            expect(stop).toHaveBeenCalledTimes(1);

            // Act 2: Unmount
            stop.mockClear();
            unmount();

            // Assert 2
            expect(stop).toHaveBeenCalledTimes(1);
        });

        it('deve silenciar botão, impedir play e parar áudio ativo quando isSoundOn for false', () => {
            // Arrange
            const { player, play, stop } = createMockVoicePlayer();
            const { rerender } = render(
                <NpcGuideTab
                    currentTutorialIndex={0}
                    gameState={{ gold: 1000 }}
                    voicePlayer={player}
                    isSoundOn={true}
                />
            );
            const toggleBtn = screen.getByTestId('aria-guide-voice-toggle');
            fireEvent.click(toggleBtn);
            play.mockClear();
            stop.mockClear();

            // Act: Turn sound off
            rerender(
                <NpcGuideTab
                    currentTutorialIndex={0}
                    gameState={{ gold: 1000 }}
                    voicePlayer={player}
                    isSoundOn={false}
                />
            );

            // Assert
            expect(stop).toHaveBeenCalled();
            expect(toggleBtn).toBeDisabled();
            expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');

            // Act: Click while disabled/muted
            fireEvent.click(toggleBtn);

            // Assert
            expect(play).not.toHaveBeenCalled();
        });

        it('deve tratar erro de áudio (onError e retorno false) resetando estado para parado', () => {
            // Arrange 1: onError
            let capturedCallbacks: VoiceCallbacks = {};
            const errMock = createMockVoicePlayer((_text, callbacks) => {
                capturedCallbacks = callbacks ?? {};
                return true;
            });

            const { rerender } = render(
                <NpcGuideTab
                    currentTutorialIndex={0}
                    gameState={{ gold: 1000 }}
                    voicePlayer={errMock.player}
                    isSoundOn={true}
                />
            );

            const toggleBtn = screen.getByTestId('aria-guide-voice-toggle');
            fireEvent.click(toggleBtn);
            expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

            // Act 1
            act(() => {
                capturedCallbacks.onError?.(new Error('Synth unavailable'));
            });

            // Assert 1
            expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');

            // Arrange 2: play returns false
            const failMock = createMockVoicePlayer(() => false);
            rerender(
                <NpcGuideTab
                    currentTutorialIndex={0}
                    gameState={{ gold: 1000 }}
                    voicePlayer={failMock.player}
                    isSoundOn={true}
                />
            );

            // Act 2
            fireEvent.click(toggleBtn);

            // Assert 2
            expect(failMock.play).toHaveBeenCalledTimes(1);
            expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
        });
    });
});
