import React, { useEffect, useMemo, useState } from 'react';
import { TUTORIAL_STEPS, TUTORIAL_NPC, type TutorialProgressInfo } from '../data/npcTutorial';
import type { StoryTutorialHook } from '../hooks/useStoryTutorial';
import { inferAriaEmotion } from '../data/ariaPortraits';
import { resolveAriaEra } from '../data/ariaEras';
import { VoicePlayer } from '../engine/voicePlayer';
import { AriaPortrait } from './common/AriaPortrait';
import { 
    Sparkles, 
    Lightbulb, 
    ArrowRight, 
    ChevronDown, 
    ChevronUp, 
    CheckCircle2, 
    Compass,
    Coins,
    Ghost,
    Wrench,
    Milk,
    Dna,
    Volume2,
    Square
} from 'lucide-react';

export interface NpcTutorialGuideProps {
    currentTutorialIndex: number;
    gameState?: any;
    onOpenModal?: (modal: string) => void;
    className?: string;
    isCompactDefault?: boolean;
    onOpenAriaSidebar?: () => void;
    voicePlayer?: VoicePlayer;
    storyTutorial?: StoryTutorialHook;
}

export const NpcTutorialGuide: React.FC<NpcTutorialGuideProps> = ({
    currentTutorialIndex,
    gameState = {},
    onOpenModal,
    className = '',
    isCompactDefault = false,
    onOpenAriaSidebar,
    voicePlayer: injectedVoicePlayer,
    storyTutorial
}) => {
    const [isMinimized, setIsMinimized] = useState<boolean>(isCompactDefault);
    const [showHint, setShowHint] = useState<boolean>(false);
    const [imgError, setImgError] = useState<boolean>(false);
    const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
    const [mouthOpen, setMouthOpen] = useState<boolean>(false);
    const [typedText, setTypedText] = useState<string | null>(null);

    const player = useMemo(
        () => injectedVoicePlayer ?? new VoicePlayer(),
        [injectedVoicePlayer]
    );

    const useStory = Boolean(storyTutorial);
    const activeStoryChapter = storyTutorial?.currentChapter ?? null;
    const isCompleted = useStory
        ? Boolean(storyTutorial?.isStoryComplete)
        : currentTutorialIndex >= TUTORIAL_STEPS.length;
    const currentStep = useStory
        ? (activeStoryChapter ? {
            id: activeStoryChapter.id,
            npcName: activeStoryChapter.npcName,
            npcAvatar: activeStoryChapter.npcAvatar,
            npcImage: activeStoryChapter.npcImage,
            npcRole: activeStoryChapter.npcRole,
            dialogue: activeStoryChapter.dialogue,
            hint: activeStoryChapter.hint,
            objectiveDescription: activeStoryChapter.objectiveDescription,
            targetModal: activeStoryChapter.targetModal,
            actionLabel: activeStoryChapter.actionLabel,
            reward: activeStoryChapter.reward,
            calculateProgress: activeStoryChapter.calculateProgress
        } : null)
        : (!isCompleted ? TUTORIAL_STEPS[currentTutorialIndex] : null);
    const activeDialogueText = isCompleted ? TUTORIAL_NPC.completedBanner : (currentStep?.dialogue ?? '');
    const activeEmotion = isCompleted
        ? 'happy'
        : (useStory && activeStoryChapter?.emotion)
            ? activeStoryChapter.emotion
            : inferAriaEmotion(activeDialogueText);
    const stepBadgeLabel = useStory && activeStoryChapter
        ? `Ato ${activeStoryChapter.act} · Cap. ${activeStoryChapter.chapterNumber}/${storyTutorial!.chapters.length}`
        : `Passo ${currentTutorialIndex + 1}/${TUTORIAL_STEPS.length}`;
    const eraTheme = resolveAriaEra({
        act: useStory ? activeStoryChapter?.act : undefined,
        chapterIndex: isCompleted ? Number.POSITIVE_INFINITY : currentTutorialIndex,
        outerSpaceUnlocked: Boolean(gameState?.outerSpaceUnlocked),
        hasMeg: Boolean(gameState?.buildings?.some((b: any) => b?.id === 'backrooms_manager' && (b?.level ?? 0) > 0)),
        hasTown: Boolean((gameState?.boss?.level ?? gameState?.bossLevel ?? 1) >= 10),
    });

    useEffect(() => {
        player.stop();
        setIsPlayingAudio(false);
        setMouthOpen(false);
        setTypedText(null);
        return () => {
            player.stop();
        };
    }, [currentTutorialIndex, isMinimized, player]);

    const handleToggleAudio = () => {
        if (!activeDialogueText) return;
        if (isPlayingAudio) {
            player.stop();
            setIsPlayingAudio(false);
            setMouthOpen(false);
            setTypedText(null);
            return;
        }
        setIsPlayingAudio(true);
        setMouthOpen(false);
        setTypedText('');
        const started = player.play(activeDialogueText, {
            emotion: activeEmotion,
            retroChip: true,
            onChar: (visible) => setTypedText(visible),
            onBlip: ({ mouthOpen: open }) => setMouthOpen(open),
            onEnd: () => {
                setIsPlayingAudio(false);
                setMouthOpen(false);
                setTypedText(null);
            },
            onError: () => {
                setIsPlayingAudio(false);
                setMouthOpen(false);
                setTypedText(null);
            }
        });
        if (!started) {
            setIsPlayingAudio(false);
            setMouthOpen(false);
            setTypedText(null);
        }
    };

    // Progress computation
    const progress: TutorialProgressInfo | null = currentStep && currentStep.calculateProgress
        ? currentStep.calculateProgress(gameState)
        : null;

    if (isCompleted) {
        return (
            <div 
                data-testid="npc-tutorial-completed"
                className={`bg-stone-900 border-2 border-stone-700 rounded p-3 text-stone-100 relative overflow-hidden font-sans ${className}`}
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <AriaPortrait
                            size="md"
                            shape="circle"
                            emotion="happy"
                            isSpeaking={isPlayingAudio}
                            mouthOpen={mouthOpen}
                            customImage={TUTORIAL_NPC.image}
                            alt={TUTORIAL_NPC.name}
                            fallbackAvatar={TUTORIAL_NPC.avatar}
                        />
                        <div>
                            <div className="flex items-center gap-2">
                                <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                                    <CheckCircle2 size={14} className="text-emerald-400" /> Diretrizes Iniciais Concluídas
                                </h4>
                                <span className="text-[10px] bg-stone-900 text-emerald-200 px-1.5 py-0.2 rounded border border-stone-700 font-bold">
                                    {TUTORIAL_NPC.name}
                                </span>
                            </div>
                            <p className="text-[11px] text-emerald-200 mt-0.5">
                                {typedText ?? TUTORIAL_NPC.completedBanner}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                        {activeDialogueText && (
                            <button
                                type="button"
                                data-testid="toggle-audio-button"
                                onClick={handleToggleAudio}
                                aria-label={isPlayingAudio ? 'Parar áudio da Ella' : 'Ouvir fala da Ella'}
                                aria-pressed={isPlayingAudio}
                                className={`px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 transition-colors border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                                    isPlayingAudio
                                        ? 'bg-amber-600 text-stone-950 border-amber-600'
                                        : 'bg-stone-800 text-stone-200 border-stone-700 hover:bg-stone-700'
                                }`}
                                title={isPlayingAudio ? 'Parar áudio' : 'Ouvir fala da Ella'}
                            >
                                {isPlayingAudio ? <Square size={11} /> : <Volume2 size={12} />}
                                <span>{isPlayingAudio ? 'Parar' : 'Ouvir'}</span>
                            </button>
                        )}
                        <button
                            onClick={() => setIsMinimized(!isMinimized)}
                            className="text-emerald-400 hover:text-emerald-200 p-1 transition-colors"
                            title={isMinimized ? 'Expandir' : 'Minimizar'}
                            aria-label="Toggle Minimize"
                        >
                            {isMinimized ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                        </button>
                    </div>
                </div>

                {!isMinimized && (
                    <div className="mt-2.5 pt-2.5 border-t border-stone-700 text-[10px] text-stone-300 flex items-center gap-2">
                        <Sparkles size={12} className="text-emerald-400 flex-shrink-0" />
                        <span>Sua guilda agora domina as ferramentas principais. Continue descendo nas Backrooms e fortalecendo seus heróis!</span>
                    </div>
                )}
            </div>
        );
    }

    if (!currentStep) return null;

    const avatar = currentStep.npcAvatar || TUTORIAL_NPC.avatar;
    const npcImage = currentStep.npcImage || TUTORIAL_NPC.image;
    const npcRole = currentStep.npcRole || TUTORIAL_NPC.title;

    // Compact / Minimized View
    if (isMinimized) {
        return (
            <div 
                data-testid="npc-tutorial-minimized"
                className={`ml-auto flex items-center gap-2.5 bg-stone-900 hover:bg-stone-800 text-stone-200 border-2 border-stone-700 hover:border-amber-600 pl-3 pr-3.5 py-2.5 rounded transition-all cursor-pointer transform hover:-translate-x-1 select-none ${className}`}
                onClick={() => setIsMinimized(false)}
                title="Clique para expandir o Guia da Ella"
            >
                <div className="relative flex-shrink-0">
                    <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-amber-600 bg-stone-900 flex items-center justify-center">
                        {npcImage && !imgError ? (
                            <img 
                                src={npcImage} 
                                alt={TUTORIAL_NPC.name} 
                                className="w-full h-full object-cover object-top" 
                                onError={() => setImgError(true)}
                            />
                        ) : (
                            <span className="text-sm">{avatar}</span>
                        )}
                    </div>
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-500 border border-stone-700" />
                </div>
                <div className="flex flex-col text-left">
                    <span className="text-[11px] font-bold text-stone-200 flex items-center gap-1">
                        Ella
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    </span>
                    <span className="text-[10px] text-stone-400 font-semibold whitespace-nowrap">
                        Próximos Passos
                    </span>
                </div>
                <div className="flex items-center gap-1.5 ml-1 flex-shrink-0">
                    {progress && (
                        <span className="text-[10px] tabular-nums font-bold bg-stone-900 text-stone-200 border border-stone-700 px-1.5 py-0.5 rounded">
                            {progress.percentage}%
                        </span>
                    )}
                    <ChevronDown size={14} className="text-stone-200" />
                </div>
            </div>
        );
    }

    // Full Interactive View
    return (
        <div 
            data-testid="npc-tutorial-guide"
            data-aria-era={eraTheme.id}
            className={`border-2 rounded p-3.5 relative overflow-hidden font-sans transition-colors ${eraTheme.containerClass} ${className}`}
        >
            {/* Top Bar: NPC Header & Controls */}
            <div className="flex items-center justify-between pb-2 border-b border-stone-700">
                <div className="flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                        <AriaPortrait
                            size="md"
                            shape="circle"
                            era={eraTheme.id}
                            emotion={activeEmotion}
                            isSpeaking={isPlayingAudio}
                            mouthOpen={mouthOpen}
                            customImage={npcImage}
                            alt={currentStep.npcName}
                            fallbackAvatar={avatar}
                        />
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-stone-700 rounded-full" title="Online" />
                    </div>
                    <div>
                        <div className="flex items-center flex-wrap gap-1.5">
                            <h4 className={`text-xs font-bold ${eraTheme.isMonoHeader ? 'font-mono' : ''}`}>
                                {currentStep.npcName}
                            </h4>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded tabular-nums font-bold border ${eraTheme.badgeClass}`}>
                                {stepBadgeLabel}
                            </span>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-semibold border ${eraTheme.badgeClass}`}>
                                {eraTheme.eraBadge}
                            </span>
                        </div>
                        <span className="text-[10px] text-stone-400 flex items-center gap-1">
                            <Compass size={10} className="text-stone-300" /> {npcRole}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-1.5">
                    {activeDialogueText && (
                        <button
                            type="button"
                            data-testid="toggle-audio-button"
                            onClick={handleToggleAudio}
                            aria-label={isPlayingAudio ? 'Parar áudio da Ella' : 'Ouvir fala da Ella'}
                            aria-pressed={isPlayingAudio}
                            className={`px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 transition-colors border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                                isPlayingAudio
                                    ? 'bg-amber-600 text-stone-950 border-amber-600'
                                    : 'bg-stone-800 text-stone-200 border-stone-700 hover:bg-stone-700'
                            }`}
                            title={isPlayingAudio ? 'Parar áudio' : 'Ouvir fala da Ella'}
                        >
                            {isPlayingAudio ? <Square size={11} /> : <Volume2 size={12} />}
                            <span>{isPlayingAudio ? 'Parar' : 'Ouvir'}</span>
                        </button>
                    )}
                    {useStory && activeStoryChapter && (
                        <button
                            type="button"
                            data-testid="replay-story-button"
                            onClick={() => storyTutorial!.replayChapter(activeStoryChapter.id)}
                            className="px-2 py-1 rounded text-[10px] font-bold bg-stone-800 text-amber-300 border border-amber-600/50 hover:bg-stone-700"
                            title="Rever cena deste capítulo"
                        >
                            Rever Cena
                        </button>
                    )}
                    {currentStep.hint && (
                        <button
                            data-testid="toggle-hint-button"
                            onClick={() => setShowHint(!showHint)}
                            className={`px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 transition-colors border ${showHint ? 'bg-amber-600 text-stone-950 border-amber-600' : 'bg-stone-800 text-stone-200 border-stone-700 hover:bg-stone-700'}`}
                            title="Ver Dica da Instrutora"
                        >
                            <Lightbulb size={12} />
                            <span>{showHint ? 'Ocultar Dica' : 'Dica da Guia'}</span>
                        </button>
                    )}
                    <button
                        data-testid="toggle-minimize-button"
                        onClick={() => setIsMinimized(true)}
                        className="p-1 rounded text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors"
                        title="Minimizar Guia"
                        aria-label="Minimizar Guia"
                    >
                        <ChevronUp size={16} />
                    </button>
                </div>
            </div>

            {/* Speech Bubble / Dialogue */}
            <div className="mt-2.5 bg-stone-900 border border-stone-700 rounded p-2.5 text-[11px] leading-relaxed text-stone-100 relative">
                <div className="italic">
                    "{typedText ?? currentStep.dialogue}"
                </div>
            </div>

            {/* Expandable Hint Box */}
            {showHint && currentStep.hint && (
                <div 
                    data-testid="npc-hint-box"
                    className="mt-2 bg-stone-900 border border-stone-700 rounded p-2 text-[11px] text-stone-200 flex items-start gap-2"
                >
                    <Lightbulb size={14} className="text-stone-200 flex-shrink-0 mt-0.5" />
                    <div>
                        <strong className="text-stone-200 block text-[10px] font-bold mb-0.5">Dica da Ella:</strong>
                        <span>{currentStep.hint}</span>
                    </div>
                </div>
            )}

            {/* Objective & Progress Section */}
            <div className="mt-2.5 bg-stone-950 border border-stone-700 rounded p-2.5 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                        <span className="text-[10px] font-bold text-stone-200 block mb-0.5">
                            Objetivo Atual:
                        </span>
                        <p className="text-xs font-semibold text-stone-100 leading-tight">
                            {currentStep.objectiveDescription}
                        </p>
                    </div>

                    {/* Action Shortcut Button */}
                    {currentStep.targetModal && onOpenModal && (
                        <button
                            data-testid="action-shortcut-button"
                            onClick={() => onOpenModal(currentStep.targetModal!)}
                            className="flex-shrink-0 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[10px] px-2.5 py-1.5 rounded transition-colors flex items-center gap-1.5"
                        >
                            <span>{currentStep.actionLabel || 'Ir até lá'}</span>
                            <ArrowRight size={12} />
                        </button>
                    )}
                </div>

                {/* Progress Bar */}
                {progress && (
                    <div className="flex flex-col gap-1 mt-0.5">
                        <div className="flex justify-between text-[10px] tabular-nums">
                            <span className="text-stone-400 font-medium">{progress.label}</span>
                            <span className="text-stone-200 font-bold">{progress.percentage}%</span>
                        </div>
                        <div className="w-full bg-stone-800 rounded h-1.5 overflow-hidden border border-stone-700">
                            <div 
                                className="bg-amber-600 h-full rounded transition-all duration-500"
                                style={{ width: `${progress.percentage}%` }}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Rewards Strip */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-700">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-stone-400">
                    <Sparkles size={11} className="text-stone-200" />
                    <span>Recompensas ao concluir:</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {currentStep.reward.gold && (
                        <span className="bg-stone-900 text-stone-200 border border-stone-700 text-[10px] tabular-nums font-bold px-2 py-0.5 rounded flex items-center gap-1">
                            <Coins size={11} className="text-yellow-400" />
                            {currentStep.reward.gold.toLocaleString()} Ouro
                        </span>
                    )}
                    {currentStep.reward.souls && (
                        <span className="bg-stone-900 text-stone-200 border border-stone-700 text-[10px] tabular-nums font-bold px-2 py-0.5 rounded flex items-center gap-1">
                            <Ghost size={11} className="text-stone-200" />
                            {currentStep.reward.souls.toLocaleString()} Almas
                        </span>
                    )}
                    {currentStep.reward.backroomsScrap && (
                        <span className="bg-stone-800 text-stone-200 border border-stone-600 text-[10px] tabular-nums font-bold px-2 py-0.5 rounded flex items-center gap-1">
                            <Wrench size={11} className="text-stone-300" />
                            {currentStep.reward.backroomsScrap} Sucata
                        </span>
                    )}
                    {currentStep.reward.almondWater && (
                        <span className="bg-stone-900 text-stone-200 border border-stone-700 text-[10px] tabular-nums font-bold px-2 py-0.5 rounded flex items-center gap-1">
                            <Milk size={11} className="text-stone-200" />
                            {currentStep.reward.almondWater} Água
                        </span>
                    )}
                    {currentStep.reward.anomalyParts && (
                        <span className="bg-stone-900 text-stone-200 border border-stone-700 text-[10px] tabular-nums font-bold px-2 py-0.5 rounded flex items-center gap-1">
                            <Dna size={11} className="text-stone-200" />
                            {currentStep.reward.anomalyParts} Peças
                        </span>
                    )}
                </div>

                {onOpenAriaSidebar && (
                    <button
                        type="button"
                        onClick={onOpenAriaSidebar}
                        className="text-[10px] text-stone-200 hover:text-stone-200 font-bold underline underline-offset-2 flex items-center gap-1 transition-colors ml-auto"
                        title="Abrir painel completo de Próximos Passos da Ella (J)"
                    >
                        <span>Próximos Passos (J) &rarr;</span>
                    </button>
                )}
            </div>
        </div>
    );
};
