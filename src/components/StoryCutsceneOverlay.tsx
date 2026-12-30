import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, FastForward, Square, Volume2, X, ArrowRight } from 'lucide-react';
import type { StoryChapter, StoryTargetModal } from '../data/storyTutorial';
import { inferAriaEmotion } from '../data/ariaPortraits';
import { resolveAriaEra } from '../data/ariaEras';
import { VoicePlayer } from '../engine/voicePlayer';
import { AriaPortrait } from './common/AriaPortrait';

export interface StoryCutsceneOverlayProps {
    chapter: StoryChapter | null;
    totalChapters?: number;
    onClose: () => void;
    onAction?: (targetModal: StoryTargetModal) => void;
    voicePlayer?: VoicePlayer;
    isSoundOn?: boolean;
}

export const StoryCutsceneOverlay: React.FC<StoryCutsceneOverlayProps> = ({
    chapter,
    totalChapters = 8,
    onClose,
    onAction,
    voicePlayer: injectedVoicePlayer,
    isSoundOn = true
}) => {
    const [lineIndex, setLineIndex] = useState(0);
    const [visibleText, setVisibleText] = useState('');
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [mouthOpen, setMouthOpen] = useState(false);

    const player = useMemo(
        () => injectedVoicePlayer ?? new VoicePlayer(),
        [injectedVoicePlayer]
    );

    const lines = chapter?.dialogueLines?.length
        ? chapter.dialogueLines
        : chapter?.dialogue
            ? [chapter.dialogue]
            : [];
    const currentLine = lines[lineIndex] ?? '';
    const isLastLine = lineIndex >= lines.length - 1;
    const activeEmotion = inferAriaEmotion(currentLine, chapter?.emotion);

    const stopVoice = useCallback(() => {
        player.stop();
        setIsSpeaking(false);
        setMouthOpen(false);
    }, [player]);

    useEffect(() => {
        setLineIndex(0);
        stopVoice();
    }, [chapter?.id, stopVoice]);

    useEffect(() => {
        setVisibleText(currentLine);
        stopVoice();
        return () => {
            player.stop();
        };
    }, [currentLine, player, stopVoice]);

    useEffect(() => {
        if (!isSoundOn) stopVoice();
    }, [isSoundOn, stopVoice]);

    if (!chapter) return null;

    const handleToggleVoice = async () => {
        if (!currentLine || !isSoundOn) return;
        if (isSpeaking) {
            stopVoice();
            setVisibleText(currentLine);
            return;
        }
        setIsSpeaking(true);
        setMouthOpen(false);
        setVisibleText('');
        const started = await player.play(currentLine, {
            emotion: activeEmotion,
            retroChip: true,
            onChar: (visible) => setVisibleText(visible),
            onBlip: ({ mouthOpen: open }) => setMouthOpen(open),
            onEnd: () => {
                setIsSpeaking(false);
                setMouthOpen(false);
                setVisibleText(currentLine);
            },
            onError: () => {
                setIsSpeaking(false);
                setMouthOpen(false);
                setVisibleText(currentLine);
            }
        });
        if (!started) {
            setIsSpeaking(false);
            setMouthOpen(false);
            setVisibleText(currentLine);
        }
    };

    const handlePrev = () => {
        if (lineIndex > 0) setLineIndex(i => i - 1);
    };

    const handleNextOrFinish = () => {
        if (!isLastLine) {
            setLineIndex(i => i + 1);
            return;
        }
        stopVoice();
        onClose();
        if (onAction) onAction(chapter.targetModal);
    };

    const handleSkip = () => {
        stopVoice();
        onClose();
    };

    const eraTheme = resolveAriaEra({ act: chapter.act });

    return (
        <div
            data-testid="story-cutscene-overlay"
            data-aria-era={eraTheme.id}
            role="dialog"
            aria-modal="true"
            aria-label={`Cena: ${chapter.title}`}
            className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/75 p-3 sm:p-6"
        >
            <div className={`w-full max-w-2xl border-2 rounded-lg overflow-hidden ${eraTheme.containerClass}`}>
                {/* Header */}
                <div className={`px-4 py-2.5 border-b flex items-center justify-between gap-2 ${eraTheme.headerClass}`}>
                    <div className="flex items-center gap-2 min-w-0">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border whitespace-nowrap ${eraTheme.badgeClass}`}>
                            {chapter.actTitle}
                        </span>
                        <span className="text-[10px] font-mono text-stone-400 whitespace-nowrap">
                            Cap. {chapter.chapterNumber}/{totalChapters}
                        </span>
                        <span className="hidden sm:inline text-[10px] text-stone-400 whitespace-nowrap">
                            · {eraTheme.eraBadge}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                            type="button"
                            onClick={handleToggleVoice}
                            disabled={!isSoundOn}
                            data-testid="cutscene-voice-toggle"
                            aria-label={isSpeaking ? 'Parar fala da Ella' : 'Ouvir fala da Ella'}
                            className={`px-2 py-1 rounded text-[10px] font-bold border flex items-center gap-1 transition-colors ${
                                !isSoundOn
                                    ? 'bg-stone-800 text-stone-500 border-stone-700 cursor-not-allowed'
                                    : isSpeaking
                                        ? 'bg-amber-600 text-stone-950 border-amber-400'
                                        : 'bg-stone-800 text-amber-300 border-amber-600/50 hover:bg-stone-700'
                            }`}
                        >
                            {isSpeaking ? <Square size={11} /> : <Volume2 size={11} />}
                            <span>{isSpeaking ? 'Parar' : 'Ouvir'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleSkip}
                            data-testid="cutscene-skip-btn"
                            className="px-2 py-1 rounded text-[10px] font-bold text-stone-300 bg-stone-800 border border-stone-700 hover:bg-stone-700 flex items-center gap-1"
                        >
                            <FastForward size={11} />
                            <span>Pular</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleSkip}
                            aria-label="Fechar cena"
                            className="p-1 rounded text-stone-400 hover:text-stone-200 hover:bg-stone-800"
                        >
                            <X size={15} />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="p-4 flex flex-col sm:flex-row gap-4 items-start">
                    <AriaPortrait
                        size="xl"
                        shape="frame"
                        era={eraTheme.id}
                        emotion={activeEmotion}
                        isSpeaking={isSpeaking}
                        mouthOpen={mouthOpen}
                        customImage={chapter.npcImage}
                        alt={chapter.npcName}
                        fallbackAvatar={chapter.npcAvatar}
                    />

                    <div className="flex-1 min-w-0 space-y-2">
                        <div>
                            <h3 className={`text-sm font-bold ${eraTheme.isMonoHeader ? 'font-mono text-emerald-300' : 'text-amber-300'}`}>{chapter.title}</h3>
                            <p className="text-[11px] text-stone-400">{chapter.npcName} · {eraTheme.roleTitle}</p>
                        </div>

                        <p
                            data-testid="cutscene-dialogue-text"
                            className={`text-xs sm:text-sm leading-relaxed border rounded p-3 min-h-[72px] ${eraTheme.dialogueBoxClass}`}
                        >
                            "{visibleText}"
                            <span
                                aria-hidden="true"
                                className="aria-retro-cursor inline-block ml-1.5 text-amber-400 font-mono"
                            >
                                {isSpeaking ? '▌' : '▼'}
                            </span>
                        </p>

                        {isLastLine && (
                            <div className="bg-amber-950/30 border border-amber-600/40 rounded px-3 py-2 text-[11px] text-amber-200">
                                <span className="font-bold uppercase tracking-wider text-amber-400 mr-1.5">Objetivo:</span>
                                {chapter.objectiveDescription}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Controls */}
                <div className="px-4 py-2.5 bg-stone-950 border-t border-stone-700 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-stone-400" data-testid="cutscene-line-counter">
                        Fala {lineIndex + 1} / {Math.max(1, lines.length)}
                    </span>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handlePrev}
                            disabled={lineIndex === 0}
                            data-testid="cutscene-prev-btn"
                            className="px-2.5 py-1.5 rounded text-[11px] font-bold bg-stone-800 text-stone-200 border border-stone-700 hover:bg-stone-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                        >
                            <ChevronLeft size={13} />
                            <span>Anterior</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleNextOrFinish}
                            data-testid="cutscene-next-btn"
                            className="px-3 py-1.5 rounded text-[11px] font-bold bg-amber-600 hover:bg-amber-500 text-stone-950 flex items-center gap-1.5"
                        >
                            <span>{isLastLine ? chapter.actionLabel : 'Próximo'}</span>
                            {isLastLine ? <ArrowRight size={13} /> : <ChevronRight size={13} />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
