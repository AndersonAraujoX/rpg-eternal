import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    ArrowRight,
    Bell,
    BellOff,
    FastForward,
    MessageSquare,
    Square,
    Volume2,
    X
} from 'lucide-react';
import type { AriaDialogueScene } from '../data/ariaSystemDialogues';
import { inferAriaEmotion, type AriaEmotion } from '../data/ariaPortraits';
import { ARIA_ERAS, type AriaEraId } from '../data/ariaEras';
import { VoicePlayer } from '../engine/voicePlayer';
import { AriaVoiceCuePlayer } from '../engine/ariaVoiceCue';
import { AriaPortrait } from './common/AriaPortrait';

export interface AriaDialogueStageProps {
    scene: AriaDialogueScene | null;
    era?: AriaEraId;
    onClose: () => void;
    onAction?: (targetModal: string) => void;
    voicePlayer?: VoicePlayer;
    voiceCuePlayer?: AriaVoiceCuePlayer;
    isSoundOn?: boolean;
    muteSystemTips?: boolean;
    onToggleMuteSystemTips?: () => void;
    autoPlay?: boolean;
}

const getEmotionReactionClass = (emotion: AriaEmotion): string => {
    if (emotion === 'happy') return 'aria-react-happy';
    if (emotion === 'serious') return 'aria-react-serious';
    if (emotion === 'surprised') return 'aria-react-surprised';
    return '';
};

const TYPEWRITER_FALLBACK_MS = 24;

export const AriaDialogueStage: React.FC<AriaDialogueStageProps> = ({
    scene,
    era,
    onClose,
    onAction,
    voicePlayer: injectedVoicePlayer,
    voiceCuePlayer: injectedVoiceCuePlayer,
    isSoundOn = true,
    muteSystemTips = false,
    onToggleMuteSystemTips,
    autoPlay = true
}) => {
    const [lineIndex, setLineIndex] = useState(0);
    const [visibleText, setVisibleText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [mouthOpen, setMouthOpen] = useState(false);

    const stageRef = useRef<HTMLDivElement>(null);
    const fallbackTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const player = useMemo(
        () => injectedVoicePlayer ?? new VoicePlayer(),
        [injectedVoicePlayer]
    );
    const cuePlayer = useMemo(
        () => injectedVoiceCuePlayer ?? new AriaVoiceCuePlayer(),
        [injectedVoiceCuePlayer]
    );

    const lines = scene?.lines ?? [];
    const currentLine = lines[lineIndex] ?? '';
    const isLastLine = lineIndex >= lines.length - 1;
    const isStory = scene?.mode === 'story';
    const activeEraId: AriaEraId = scene?.era ?? era ?? 'guild';
    const eraTheme = ARIA_ERAS[activeEraId];
    const activeEmotion: AriaEmotion = scene ? inferAriaEmotion(currentLine, scene.emotion) : 'neutral';

    const clearFallbackTimer = useCallback(() => {
        if (fallbackTimerRef.current !== null) {
            clearInterval(fallbackTimerRef.current);
            fallbackTimerRef.current = null;
        }
    }, []);

    const stopPlayback = useCallback(() => {
        clearFallbackTimer();
        player.stop();
        cuePlayer.stop();
        setIsTyping(false);
        setMouthOpen(false);
    }, [clearFallbackTimer, cuePlayer, player]);

    const startVisualFallback = useCallback((text: string) => {
        clearFallbackTimer();
        if (!text) {
            setVisibleText('');
            setIsTyping(false);
            setMouthOpen(false);
            return;
        }
        let cursor = 0;
        setVisibleText('');
        setIsTyping(true);
        setMouthOpen(true);

        fallbackTimerRef.current = setInterval(() => {
            cursor += 1;
            setVisibleText(text.slice(0, cursor));
            setMouthOpen(cursor % 2 === 1);
            if (cursor >= text.length) {
                clearFallbackTimer();
                setIsTyping(false);
                setMouthOpen(false);
            }
        }, TYPEWRITER_FALLBACK_MS);
    }, [clearFallbackTimer]);

    const startLinePlayback = useCallback((
        text: string,
        emotion: AriaEmotion,
        withAudio: boolean,
        withVoiceCue = false
    ) => {
        stopPlayback();
        if (!text) {
            setVisibleText('');
            return;
        }

        if (withAudio && isSoundOn) {
            if (withVoiceCue) {
                cuePlayer.playCue(emotion);
            }
            setIsTyping(true);
            setMouthOpen(false);
            setVisibleText('');
            const started = player.play(text, {
                emotion,
                retroChip: true,
                onChar: (visible) => setVisibleText(visible),
                onBlip: ({ mouthOpen: open }) => setMouthOpen(open),
                onEnd: () => {
                    setIsTyping(false);
                    setMouthOpen(false);
                    setVisibleText(text);
                },
                onError: () => {
                    startVisualFallback(text);
                }
            });
            if (!started) {
                startVisualFallback(text);
            }
            return;
        }

        startVisualFallback(text);
    }, [cuePlayer, isSoundOn, player, startVisualFallback, stopPlayback]);

    const completeLineImmediately = useCallback(() => {
        stopPlayback();
        setVisibleText(currentLine);
    }, [currentLine, stopPlayback]);

    const handleAdvance = useCallback(() => {
        if (!scene) return;
        if (isTyping) {
            completeLineImmediately();
            return;
        }
        if (!isLastLine) {
            setLineIndex(i => i + 1);
            return;
        }
        stopPlayback();
        onClose();
        if (isStory && scene.targetModal && onAction) {
            onAction(scene.targetModal);
        }
    }, [completeLineImmediately, isLastLine, isStory, isTyping, onAction, onClose, scene, stopPlayback]);

    const handleDismiss = useCallback(() => {
        stopPlayback();
        onClose();
    }, [onClose, stopPlayback]);

    const handleToggleVoice = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        if (!scene || !currentLine || !isSoundOn) return;
        if (isTyping) {
            completeLineImmediately();
            return;
        }
        startLinePlayback(currentLine, activeEmotion, true, true);
    }, [activeEmotion, completeLineImmediately, currentLine, isSoundOn, isTyping, scene, startLinePlayback]);

    // Reset line index when scene changes
    useEffect(() => {
        setLineIndex(0);
    }, [scene?.id]);

    // Auto-play line when scene or lineIndex changes
    useEffect(() => {
        if (!scene || !currentLine) {
            stopPlayback();
            setVisibleText('');
            return;
        }
        if (autoPlay) {
            startLinePlayback(currentLine, activeEmotion, true, lineIndex === 0);
        } else {
            stopPlayback();
            setVisibleText(currentLine);
        }
        return () => {
            clearFallbackTimer();
            player.stop();
            cuePlayer.stop();
        };
    }, [scene?.id, lineIndex, currentLine, activeEmotion, autoPlay, clearFallbackTimer, cuePlayer, player, startLinePlayback, stopPlayback]);

    // Keyboard controls: Space/Enter advance, Escape closes
    useEffect(() => {
        if (!scene) return;
        const onKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
                return;
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                handleDismiss();
            } else if (e.key === ' ' || e.key === 'Enter') {
                // Botões do próprio palco respondem sozinhos; a dica não bloqueia a tela, então o que está em foco no jogo também
                if (target instanceof HTMLElement && target !== document.body && (!isStory || stageRef.current?.contains(target))) return;
                e.preventDefault();
                e.stopPropagation();
                handleAdvance();
            }
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
    }, [handleAdvance, handleDismiss, isStory, scene]);

    if (!scene) return null;

    const reactionClass = getEmotionReactionClass(activeEmotion);

    return (
        <div
            ref={stageRef}
            data-testid="aria-dialogue-stage"
            data-mode={scene.mode}
            data-aria-era={activeEraId}
            role={isStory ? 'dialog' : 'region'}
            aria-modal={isStory ? true : undefined}
            aria-label={`Diálogo com Ella: ${scene.title}`}
            className={`fixed inset-0 z-[80] flex items-end justify-center p-2 sm:p-5 ${
                isStory ? 'bg-black/60 pointer-events-auto' : 'pointer-events-none'
            }`}
        >
            <div className="w-full max-w-3xl pointer-events-auto relative mt-12">
                {/* Big JRPG Bust Popping Out Above the Dialogue Box */}
                <div
                    key={`${scene.id}-${lineIndex}-${activeEmotion}`}
                    className={`absolute left-3 sm:left-5 -top-14 sm:-top-20 z-10 aria-stage-enter ${reactionClass}`}
                >
                    <AriaPortrait
                        size="xl"
                        shape="frame"
                        era={activeEraId}
                        emotion={activeEmotion}
                        isSpeaking={isTyping}
                        mouthOpen={mouthOpen}
                        showAudioBars={true}
                        alt="Ella"
                        className="!w-24 !h-24 sm:!w-32 sm:!h-32 shadow-2xl"
                    />
                </div>

                {/* Retro RPG Dialogue Box */}
                <div className={`aria-box-enter border-2 rounded-md shadow-2xl overflow-hidden ${eraTheme.containerClass}`}>
                    {/* Top Bar (offset to clear portrait) */}
                    <div className={`pl-28 sm:pl-40 pr-3 py-2 border-b flex items-center justify-between gap-2 flex-wrap ${eraTheme.headerClass}`}>
                        <div className="flex items-center gap-2 min-w-0">
                            {scene.badge && (
                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border whitespace-nowrap ${eraTheme.badgeClass}`}>
                                    {scene.badge}
                                </span>
                            )}
                            <span className={`hidden sm:inline text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded border whitespace-nowrap ${eraTheme.badgeClass}`}>
                                {eraTheme.eraBadge}
                            </span>
                            <span className={`text-xs font-bold truncate ${eraTheme.isMonoHeader ? 'font-mono text-emerald-300' : 'text-amber-200'}`}>
                                {scene.title}
                            </span>
                        </div>

                        <div className="flex items-center gap-1.5 flex-shrink-0">
                            <button
                                type="button"
                                data-testid="aria-stage-voice-toggle"
                                onClick={handleToggleVoice}
                                disabled={!isSoundOn}
                                aria-label={isTyping ? 'Parar fala da Ella' : 'Ouvir fala da Ella'}
                                className={`px-2 py-1 rounded text-[10px] font-bold border flex items-center gap-1 transition-colors ${
                                    !isSoundOn
                                        ? 'bg-stone-800 text-stone-500 border-stone-700 cursor-not-allowed'
                                        : isTyping
                                            ? 'bg-amber-600 text-stone-950 border-amber-400'
                                            : 'bg-stone-800 text-amber-300 border-amber-600/50 hover:bg-stone-700'
                                }`}
                            >
                                {isTyping ? <Square size={10} /> : <Volume2 size={11} />}
                                <span>{isTyping ? 'Parar' : 'Ouvir'}</span>
                            </button>

                            {!isStory && onToggleMuteSystemTips && (
                                <button
                                    type="button"
                                    data-testid="aria-stage-mute-tips"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onToggleMuteSystemTips();
                                    }}
                                    title={muteSystemTips ? 'Ativar dicas de sistema' : 'Silenciar dicas de sistema'}
                                    aria-label={muteSystemTips ? 'Ativar dicas de sistema' : 'Silenciar dicas de sistema'}
                                    className="px-2 py-1 rounded text-[10px] font-bold bg-stone-800 text-stone-300 border border-stone-700 hover:bg-stone-700 flex items-center gap-1"
                                >
                                    {muteSystemTips ? <BellOff size={11} /> : <Bell size={11} />}
                                    <span className="hidden sm:inline">{muteSystemTips ? 'Dicas Off' : 'Silenciar Dicas'}</span>
                                </button>
                            )}

                            <button
                                type="button"
                                data-testid="aria-stage-skip-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDismiss();
                                }}
                                aria-label={isStory ? 'Pular cena' : 'Fechar dica'}
                                className="px-2 py-1 rounded text-[10px] font-bold bg-stone-800 text-stone-300 border border-stone-700 hover:bg-stone-700 flex items-center gap-1"
                            >
                                {isStory ? <FastForward size={11} /> : <X size={12} />}
                                <span>{isStory ? 'Pular' : 'Fechar'}</span>
                            </button>
                        </div>
                    </div>

                    {/* Clickable Dialogue Text Area */}
                    <div
                        data-testid="aria-stage-dialogue-box"
                        onClick={handleAdvance}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleAdvance();
                            }
                        }}
                        className="pl-28 sm:pl-40 pr-4 pt-3 pb-3 cursor-pointer select-none min-h-[82px] flex flex-col justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
                    >
                        <p
                            data-testid="aria-stage-dialogue-text"
                            className={`text-xs sm:text-sm leading-relaxed text-stone-100 ${eraTheme.isMonoHeader ? 'font-mono' : ''}`}
                        >
                            {visibleText}
                            <span
                                aria-hidden="true"
                                className="aria-retro-cursor inline-block ml-1.5 text-amber-400 font-mono"
                            >
                                {isTyping ? '▌' : '▼'}
                            </span>
                        </p>

                        {isStory && isLastLine && scene.objectiveDescription && (
                            <div className="bg-amber-950/35 border border-amber-600/50 rounded px-2.5 py-1.5 text-[11px] text-amber-200">
                                <span className="font-bold uppercase tracking-wider text-amber-400 mr-1.5">
                                    Objetivo:
                                </span>
                                {scene.objectiveDescription}
                            </div>
                        )}
                    </div>

                    {/* Footer Strip */}
                    <div className="px-3 py-1.5 bg-stone-950 border-t border-stone-700 flex items-center justify-between gap-2 text-[10px]">
                        <span
                            data-testid="aria-stage-line-counter"
                            className="font-mono text-stone-400 tabular-nums"
                        >
                            Fala {Math.min(lineIndex + 1, Math.max(1, lines.length))} / {Math.max(1, lines.length)}
                            <span className="hidden sm:inline text-stone-500 ml-2">
                                {isTyping ? '· Clique para completar' : isStory ? '· Clique ou Espaço para avançar' : '· Clique para avançar'}
                            </span>
                        </span>

                        <button
                            type="button"
                            data-testid="aria-stage-advance-btn"
                            onClick={handleAdvance}
                            className={`px-3 py-1 rounded font-bold border flex items-center gap-1 transition-colors ${eraTheme.accentButtonClass}`}
                        >
                            <span>
                                {isTyping
                                    ? 'Completar'
                                    : isLastLine
                                        ? (isStory && scene.actionLabel ? scene.actionLabel : 'Fechar')
                                        : 'Próximo'}
                            </span>
                            <ArrowRight size={11} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export interface AriaObjectivePillProps {
    title: string;
    progressLabel?: string;
    percentage?: number;
    emotion?: AriaEmotion;
    era?: AriaEraId;
    actionLabel?: string;
    onSpeak: () => void;
    onAction?: () => void;
    onOpenSidebar?: () => void;
}

export const AriaObjectivePill: React.FC<AriaObjectivePillProps> = ({
    title,
    progressLabel,
    percentage = 0,
    emotion = 'neutral',
    era,
    actionLabel,
    onSpeak,
    onAction,
    onOpenSidebar
}) => {
    const safePct = Math.max(0, Math.min(100, Math.floor(percentage)));
    const activeEraId: AriaEraId = era ?? 'guild';
    const eraTheme = ARIA_ERAS[activeEraId];

    return (
        <div
            data-testid="aria-objective-pill"
            data-aria-era={activeEraId}
            className={`fixed right-3 bottom-3 z-40 w-[260px] sm:w-[300px] border-2 rounded-md shadow-xl p-2.5 flex flex-col gap-2 ${eraTheme.containerClass}`}
        >
            <div className="flex items-center gap-2.5">
                <AriaPortrait
                    size="sm"
                    shape="circle"
                    era={activeEraId}
                    emotion={emotion}
                    isSpeaking={false}
                    alt="Ella"
                />
                <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-bold text-amber-300 truncate">{title}</div>
                    {progressLabel && (
                        <div className="text-[10px] text-stone-300 truncate tabular-nums">{progressLabel}</div>
                    )}
                </div>
                <span className="text-[10px] font-mono font-bold text-stone-200 tabular-nums">
                    {safePct}%
                </span>
            </div>

            <div className="w-full h-1.5 bg-stone-800 rounded overflow-hidden border border-stone-700">
                <div
                    className="h-full bg-amber-500 transition-all duration-300"
                    style={{ width: `${safePct}%` }}
                />
            </div>

            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    data-testid="aria-pill-speak-btn"
                    onClick={onSpeak}
                    className="px-2 py-1 rounded text-[10px] font-bold bg-stone-800 hover:bg-stone-700 text-amber-300 border border-stone-700 flex items-center gap-1"
                >
                    <MessageSquare size={11} />
                    <span>Falar</span>
                </button>
                {actionLabel && onAction && (
                    <button
                        type="button"
                        data-testid="aria-pill-action-btn"
                        onClick={onAction}
                        className={`flex-1 px-2 py-1 rounded text-[10px] font-bold border flex items-center justify-center gap-1 truncate ${eraTheme.accentButtonClass}`}
                    >
                        <span className="truncate">{actionLabel}</span>
                        <ArrowRight size={10} />
                    </button>
                )}
                {onOpenSidebar && (
                    <button
                        type="button"
                        onClick={onOpenSidebar}
                        title="Abrir Guia Completo (J)"
                        className="px-2 py-1 rounded text-[10px] font-bold bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700"
                    >
                        [J]
                    </button>
                )}
            </div>
        </div>
    );
};
