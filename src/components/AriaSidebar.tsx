import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { UiIcon } from './common/UiIcon';
import { X, Target, Lightbulb, ArrowRight, Compass, ChevronRight, ExternalLink, Layers, AlertTriangle, BookOpen, Castle, Home, DoorOpen, Users, Hammer, Volume2, Square } from 'lucide-react';
import ariaGuideImg from '../assets/npc/aria_guide.webp';
import { inferAriaEmotion } from '../data/ariaPortraits';
import { resolveAriaEra } from '../data/ariaEras';
import { generateAriaAdvice, type NextStepSummary, type TacticalAction } from '../engine/ariaAdvisor';
import { evaluateJourneyProgress, detectActiveBottlenecks, ARIA_CONTRACTS_TARGET } from '../engine/smartTutorial';
import { TUTORIAL_NPC, TUTORIAL_STEPS } from '../data/npcTutorial';
import { VoicePlayer } from '../engine/voicePlayer';
import { AriaPortrait } from './common/AriaPortrait';
import type { AriaMissions } from '../hooks/useAriaMissions';

export interface AriaSidebarProps {
    currentTutorialIndex: number;
    gameState?: any;
    onOpenModal?: (modal: string) => void;
    /** Cada novo valor leva a barra à aba Contratos */
    contractsRequest?: number;
    isOpen?: boolean;
    onToggle?: (open: boolean) => void;
    className?: string;
    hideTrigger?: boolean;
    /** Contratos da Ella; sem esta prop a aba "Contratos" não aparece */
    ariaMissions?: AriaMissions;
    /** Player de voz injetável para testes ou reuso de instância */
    voicePlayer?: VoicePlayer;
    /** Toggle global de som do jogo (padrão: true) */
    isSoundOn?: boolean;
}

const formatDuration = (seconds: number): string => {
    const safe = Math.max(0, Math.floor(seconds));
    return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
};

const AriaContractsPanel: React.FC<{
    missions: AriaMissions;
    onNavigate: (targetModal?: string) => void;
}> = ({ missions, onNavigate }) => {
    const { state, nextSystem, isStalled } = missions;

    return (
        <div
            role="tabpanel"
            id="aria-panel-contracts"
            aria-labelledby="aria-tab-contracts"
            data-testid="aria-contracts-panel"
            className="flex-1 overflow-y-auto p-4 space-y-4 text-xs"
        >
            <div className="bg-stone-900 border border-stone-700 rounded p-3.5">
                <div className="text-[10px] font-bold text-stone-200 mb-1">Próximo sistema</div>
                {nextSystem ? (
                    <p className="text-[11px] text-stone-200">
                        <span className="font-bold">{nextSystem.name}</span>
                        {' · '}
                        {nextSystem.step === 'build' ? 'Pronto para construir na Vila' : nextSystem.requirement}
                    </p>
                ) : (
                    <p className="text-[11px] text-stone-200">Nenhum sistema ao alcance dos contratos no momento.</p>
                )}
            </div>

            {state.contracts.length === 0 && (
                <p data-testid="aria-contracts-empty" className="text-[11px] text-stone-400 leading-relaxed">
                    {!nextSystem
                        ? 'Não há contratos a oferecer.'
                        : isStalled
                            ? 'A Ella está preparando um novo contrato para você.'
                            : 'Seu avanço está firme. Se você ficar alguns minutos sem vencer chefes ou andares, a Ella oferece um contrato.'}
                </p>
            )}

            {state.contracts.map(contract => {
                const { current, required, targetDescription } = contract.objective;
                const percentage = Math.min(100, Math.floor((current / required) * 100));
                return (
                    <div
                        key={contract.id}
                        data-testid="aria-contract-card"
                        className="bg-stone-950 border-2 border-stone-700 rounded p-3.5 space-y-2.5"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <h3 className="text-xs font-bold text-stone-100">{contract.title}</h3>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-900 text-stone-200 border border-stone-700 whitespace-nowrap">
                                {contract.completed ? 'Concluído' : `${formatDuration(contract.expiresAtClock - state.clock)}`}
                            </span>
                        </div>
                        <p className="text-[11px] text-stone-400 leading-snug">{contract.narrativeBriefing}</p>
                        <p className="text-[11px] text-stone-200 font-semibold">{targetDescription}</p>

                        <div className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                                <span className="text-stone-400">Progresso</span>
                                <span className="text-stone-200 font-bold">{Math.floor(current)} / {required}</span>
                            </div>
                            <div
                                role="progressbar"
                                aria-label={`Progresso: ${contract.title}`}
                                aria-valuenow={percentage}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                className="w-full bg-stone-800 h-2 rounded overflow-hidden"
                            >
                                <div
                                    className="h-full bg-amber-600 transition-all duration-500 rounded"
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 text-[10px] text-stone-300">
                            <span className="px-2 py-0.5 rounded bg-stone-800 border border-stone-600">+{contract.rewards.gold.toLocaleString('pt-BR')} Ouro</span>
                            <span className="px-2 py-0.5 rounded bg-stone-800 border border-stone-600">+{contract.rewards.starlight} Luz Estelar</span>
                            {(contract.rewards.souls ?? 0) > 0 && (
                                <span className="px-2 py-0.5 rounded bg-stone-800 border border-stone-600">+{contract.rewards.souls} Almas</span>
                            )}
                        </div>

                        {contract.completed ? (
                            <button
                                type="button"
                                onClick={() => missions.claim(contract.id)}
                                className="w-full py-2 px-3 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs transition-colors"
                            >
                                Resgatar recompensa
                            </button>
                        ) : (
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => onNavigate(contract.targetModal || undefined)}
                                    className="flex-1 py-2 px-3 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                                >
                                    <span>{contract.actionLabel}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => missions.abandon(contract.id)}
                                    className="py-2 px-3 rounded bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 text-xs font-bold transition-colors"
                                >
                                    Desistir
                                </button>
                            </div>
                        )}
                    </div>
                );
            })}

            <p className="text-[10px] text-stone-400">Contratos cumpridos: {state.completedCount}</p>
        </div>
    );
};

export const AriaSidebar: React.FC<AriaSidebarProps> = ({
    currentTutorialIndex,
    gameState = {},
    onOpenModal,
    contractsRequest = 0,
    isOpen: controlledIsOpen,
    onToggle,
    className = '',
    hideTrigger = false,
    ariaMissions,
    voicePlayer: injectedVoicePlayer,
    isSoundOn = true
}) => {
    // Permite uso como componente controlado ou não-controlado
    const [internalOpen, setInternalOpen] = useState(false);
    const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalOpen;

    const [imgError, setImgError] = useState(false);
    const [activeTab, setActiveTab] = useState<'guide' | 'contracts'>('guide');
    const [isPlayingAudio, setIsPlayingAudio] = useState(false);
    const [mouthOpen, setMouthOpen] = useState(false);
    const [typedText, setTypedText] = useState<string | null>(null);
    const showContracts = Boolean(ariaMissions) && activeTab === 'contracts';
    const claimableContracts = ariaMissions?.state.contracts.filter(c => c.completed).length ?? 0;
    const drawerRef = useRef<HTMLDivElement>(null);

    const player = useMemo(
        () => injectedVoicePlayer ?? new VoicePlayer(),
        [injectedVoicePlayer]
    );

    const stopVoice = useCallback(() => {
        player.stop();
        setIsPlayingAudio(false);
        setMouthOpen(false);
        setTypedText(null);
    }, [player]);

    const setOpenState = (open: boolean) => {
        if (!open) {
            stopVoice();
        }
        if (onToggle) {
            onToggle(open);
        } else {
            setInternalOpen(open);
        }
    };

    // Gera os conselhos e próximos passos em tempo real
    const advice: NextStepSummary = generateAriaAdvice(gameState, currentTutorialIndex);
    const journey = evaluateJourneyProgress(gameState);
    const bottlenecks = detectActiveBottlenecks(gameState);

    const isTutorialCompleted = currentTutorialIndex >= TUTORIAL_STEPS.length;
    const activeVoiceText = isTutorialCompleted
        ? TUTORIAL_NPC.completedBanner
        : (advice.ariaSpeech || TUTORIAL_STEPS[currentTutorialIndex]?.dialogue || '');
    const activeEmotion = bottlenecks.length > 0
        ? 'serious'
        : inferAriaEmotion(activeVoiceText);

    useEffect(() => {
        if (contractsRequest > 0) setActiveTab('contracts');
    }, [contractsRequest]);

    // Interrompe áudio ao fechar gaveta, trocar de aba, mudar passo ou silenciar som
    useEffect(() => {
        if (!isOpen || !isSoundOn) {
            stopVoice();
        }
    }, [isOpen, isSoundOn, stopVoice]);

    useEffect(() => {
        stopVoice();
    }, [activeTab, currentTutorialIndex, stopVoice]);

    useEffect(() => {
        return () => {
            player.stop();
        };
    }, [player]);

    const handleToggleAudio = () => {
        if (!isSoundOn || !activeVoiceText) return;
        if (isPlayingAudio) {
            stopVoice();
            return;
        }
        setIsPlayingAudio(true);
        setMouthOpen(false);
        setTypedText('');
        const started = player.play(activeVoiceText, {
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

    // Fechar ao pressionar tecla Escape
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                setOpenState(false);
            }
        };

        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
        }
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    const handleActionClick = (targetModal?: string) => {
        if (targetModal === ARIA_CONTRACTS_TARGET) {
            setActiveTab('contracts');
            return;
        }
        if (targetModal && onOpenModal) {
            onOpenModal(targetModal);
        }
        setOpenState(false);
    };

    // Formatação amigável da fase de progressão
    const stageLabels: Record<string, { label: string; color: string }> = {
        early: { label: 'Início: Subida da Torre', color: 'bg-stone-900 text-stone-200 border-amber-600' },
        mid: { label: 'Vila & Dimensões', color: 'bg-stone-900 text-emerald-200 border-emerald-600' },
        advanced: { label: 'Indústria & Tecnologia', color: 'bg-stone-900 text-stone-200 border-stone-700' },
        endgame: { label: 'Conquista Cósmica', color: 'bg-stone-900 text-stone-200 border-stone-700' }
    };
    const currentStage = stageLabels[advice.progressionStage] || stageLabels.early;
    const eraTheme = resolveAriaEra({
        progressionStage: advice.progressionStage,
        outerSpaceUnlocked: Boolean(gameState?.outerSpaceUnlocked),
        hasMeg: Boolean(gameState?.buildings?.some((b: any) => b?.id === 'backrooms_manager' && (b?.level ?? 0) > 0)),
        hasTown: Boolean((gameState?.boss?.level ?? gameState?.bossLevel ?? 1) >= 10),
    });

    return (
        <aside aria-label="Guia Ella Próximos Passos" className={`aria-sidebar-root ${className}`}>
            {/* GATILHO LATERAL FLUTUANTE (FIXED NA LATERAL DIREITA DA TELA) */}
            {!hideTrigger && (
                <div 
                    className="fixed right-0 top-1/2 -translate-y-1/2 z-40 flex items-center select-none"
                    data-testid="aria-sidebar-trigger-container"
                >
                    <button
                        type="button"
                        onClick={() => setOpenState(true)}
                        data-testid="aria-sidebar-trigger"
                        aria-expanded={isOpen}
                        aria-label="Abrir Próximos Passos com Ella"
                        className="group flex items-center gap-2.5 bg-stone-900 hover:bg-stone-800 text-stone-200 border-2 border-r-0 border-stone-700 hover:border-amber-600 pl-3 pr-2.5 py-2.5 rounded-l transition-all duration-300 transform hover:-translate-x-1"
                    >
                        {/* AVATAR COM ANEL PULSANTE */}
                        <div className="relative w-8 h-8 rounded-full flex-shrink-0 overflow-hidden border-2 border-amber-600">
                            {!imgError ? (
                                <img 
                                    src={ariaGuideImg} 
                                    alt="Ella" 
                                    onError={() => setImgError(true)} 
                                    className="w-full h-full object-cover" 
                                />
                            ) : (
                                <div className="w-full h-full bg-amber-600 flex items-center justify-center text-sm">
                                    <BookOpen size={16} className="text-stone-950" aria-hidden />
                                </div>
                            )}
                            <span className="absolute inset-0 rounded border border-amber-600 opacity-30 pointer-events-none" />
                        </div>

                        {/* TEXTO DO GATILHO */}
                        <div className="flex flex-col text-left">
                            <span className="text-[11px] font-bold text-stone-200 group-hover:text-stone-200 flex items-center gap-1">
                                Ella
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            </span>
                            <span className="text-[10px] text-stone-400 font-semibold whitespace-nowrap">
                                Próximos Passos
                            </span>
                        </div>

                        <ChevronRight className="w-4 h-4 text-stone-200 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                </div>
            )}

            {/* BACKDROP OVERLAY PARA LIGHT DISMISS */}
            {isOpen && (
                <div
                    data-testid="aria-sidebar-backdrop"
                    onClick={() => setOpenState(false)}
                    className="fixed inset-0 bg-black/80 z-50 transition-opacity duration-300 tabular-nums"
                    aria-hidden="true"
                />
            )}

            {/* DRAWER LATERAL RETRÁTIL */}
            <div
                ref={drawerRef}
                data-testid="aria-sidebar-drawer"
                data-aria-era={eraTheme.id}
                role="dialog"
                aria-modal="true"
                aria-label="Próximos Passos com a Ella"
                className={`fixed right-0 top-0 bottom-0 w-full sm:w-[420px] border-l-2 z-50 flex flex-col transition-transform duration-300 ease-out ${eraTheme.containerClass} ${
                    isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
                }`}
            >
                {/* HEADER DA ABA LATERAL */}
                <div className={`p-4 border-b flex items-center justify-between flex-shrink-0 ${eraTheme.headerClass}`}>
                    <div className="flex items-center gap-3">
                        <AriaPortrait
                            size="md"
                            shape="circle"
                            era={eraTheme.id}
                            emotion={activeEmotion}
                            isSpeaking={isPlayingAudio}
                            mouthOpen={mouthOpen}
                            alt="Ella Instrutora"
                        />
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h2 className={`text-sm font-bold ${eraTheme.isMonoHeader ? 'font-mono' : ''}`}>
                                    Ella, a Guia
                                </h2>
                                <span className={`text-[10px] px-2 py-0.5 rounded border font-bold ${eraTheme.badgeClass}`}>
                                    {eraTheme.eraBadge}
                                </span>
                            </div>
                            <p className="text-[11px] text-stone-400">{eraTheme.roleTitle} · {currentStage.label}</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setOpenState(false)}
                        data-testid="aria-sidebar-close"
                        aria-label="Fechar aba lateral"
                        className="p-1.5 rounded text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* ABAS: GUIA / CONTRATOS */}
                {ariaMissions && (
                    <div role="tablist" aria-label="Seções da Ella" className="flex border-b border-stone-700 bg-stone-950 flex-shrink-0">
                        {(['guide', 'contracts'] as const).map(tab => (
                            <button
                                key={tab}
                                type="button"
                                role="tab"
                                id={`aria-tab-${tab}`}
                                aria-controls={`aria-panel-${tab}`}
                                aria-selected={activeTab === tab}
                                onClick={() => setActiveTab(tab)}
                                className={`flex-1 py-2 text-[11px] font-bold border-b-2 transition-colors ${
                                    activeTab === tab
                                        ? 'border-amber-600 text-stone-200'
                                        : 'border-transparent text-stone-400 hover:text-stone-200'
                                }`}
                            >
                                {tab === 'guide' ? 'Guia' : `Contratos${claimableContracts > 0 ? ` (${claimableContracts})` : ''}`}
                            </button>
                        ))}
                    </div>
                )}
                {ariaMissions && showContracts && (
                    <AriaContractsPanel missions={ariaMissions} onNavigate={handleActionClick} />
                )}

                {/* CORPO DO DRAWER (SCROLLABLE) */}
                <div
                    id="aria-panel-guide"
                    {...(ariaMissions ? { role: 'tabpanel', 'aria-labelledby': 'aria-tab-guide' } : {})}
                    className={`flex-1 overflow-y-auto p-4 space-y-4 text-xs ${showContracts ? 'hidden' : ''}`}
                >
                    {/* SEÇÃO 1: FALA E DIÁLOGO DA ARIA */}
                    <div className="relative bg-stone-900 border border-stone-700 rounded p-3.5">
                        <div className="flex items-start gap-2.5">
                            <BookOpen size={16} className="flex-shrink-0 text-stone-400" aria-hidden />
                            <div className="flex-1 min-w-0 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="text-[10px] font-bold text-stone-200 flex items-center gap-1">
                                        Orientação Estratégica da Ella
                                    </div>
                                    {activeVoiceText && (
                                        <button
                                            type="button"
                                            data-testid="aria-sidebar-voice-toggle"
                                            onClick={handleToggleAudio}
                                            disabled={!isSoundOn}
                                            aria-pressed={isPlayingAudio}
                                            aria-label={isPlayingAudio ? 'Parar áudio da Ella' : 'Ouvir fala da Ella'}
                                            title={!isSoundOn ? 'Som desativado' : isPlayingAudio ? 'Parar áudio' : 'Ouvir fala da Ella'}
                                            className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 transition-colors border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                                                !isSoundOn
                                                    ? 'bg-stone-900 text-stone-500 border-stone-800 cursor-not-allowed opacity-60'
                                                    : isPlayingAudio
                                                        ? 'bg-amber-600 text-stone-950 border-amber-600'
                                                        : 'bg-stone-800 text-stone-200 border-stone-700 hover:bg-stone-700'
                                            }`}
                                        >
                                            {isPlayingAudio ? <Square size={10} /> : <Volume2 size={11} />}
                                            <span>{isPlayingAudio ? 'Parar' : 'Ouvir'}</span>
                                        </button>
                                    )}
                                </div>
                                <p className="text-[11px] text-stone-200 leading-relaxed">
                                    "{typedText ?? advice.ariaSpeech}"
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* RADAR TÁTICO DE GARGALOS */}
                    {bottlenecks.length > 0 && (
                        <div data-testid="aria-bottlenecks-container" className="bg-red-950 border-2 border-red-800 rounded p-3 space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5 text-red-400 font-bold text-[10px]">
                                    <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                                    <span>Radar de Gargalos ({bottlenecks.length})</span>
                                </div>
                                <span className="text-[10px] bg-red-950 text-red-200 px-1.5 py-0.5 rounded border border-red-600 font-bold">
                                    Ação Urgente
                                </span>
                            </div>
                            {bottlenecks.map(b => (
                                <div key={b.id} className="bg-stone-950 border border-red-800 rounded p-2 flex items-center justify-between gap-2">
                                    <div className="flex items-start gap-2 min-w-0">
                                        <UiIcon glyph={b.icon} size={16} className="text-red-400" />
                                        <div className="min-w-0">
                                            <h5 className="font-bold text-[11px] text-red-400 truncate">{b.title}</h5>
                                            <p className="text-[10px] text-stone-300 line-clamp-2">{b.message}</p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleActionClick(b.targetModal)}
                                        className="px-2 py-1 rounded bg-red-800 hover:bg-red-700 text-stone-100 font-bold text-[10px] whitespace-nowrap transition-colors"
                                    >
                                        {b.actionLabel}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* A JORNADA DO CONQUISTADOR (BREADCRUMB MILESTONE) */}
                    <div data-testid="aria-journey-card" className="bg-stone-950 border-2 border-stone-700 rounded p-3.5 relative overflow-hidden">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-1.5 text-stone-200 font-bold text-[11px]">
                                <Target className="w-4 h-4 text-stone-200" />
                                <span>Jornada: Passo {journey.currentStep.stepNumber} de 7</span>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-900 text-stone-200 border border-stone-700">
                                {journey.progressPercentage}% Concluído
                            </span>
                        </div>
                        <h3 className="text-xs font-bold text-stone-100 mb-1">
                            {journey.currentStep.title}
                        </h3>
                        <p className="text-[11px] text-stone-300 mb-2 leading-relaxed">
                            {journey.currentStep.description}
                        </p>
                        <div className="bg-stone-900 border border-stone-700 rounded p-2 text-[10px] text-stone-200 mb-3 flex items-start gap-1.5">
                            <Lightbulb className="w-3.5 h-3.5 text-stone-200 flex-shrink-0 mt-0.5" />
                            <span>{journey.currentStep.advice}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => handleActionClick(journey.currentStep.targetModal)}
                            data-testid="aria-journey-action-btn"
                            className="w-full py-2 px-3 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors transform"
                        >
                            <span>{journey.currentStep.actionLabel}</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>

                    {/* SEÇÃO 2: OBJETIVO PRIORITÁRIO (PASSO PRINCIPAL) */}
                    <div className="bg-stone-950 border-2 border-stone-700 rounded p-3.5 relative overflow-hidden">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-1.5 text-stone-200 font-bold text-[11px]">
                                <Target className="w-4 h-4 text-stone-200" />
                                <span>Objetivo Prioritário</span>
                            </div>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-stone-900 text-stone-200 border border-stone-700">
                                {advice.primaryObjective.type === 'tutorial' ? 'Diretriz Ativa' : 'Próximo Marco'}
                            </span>
                        </div>

                        <h3 className="text-xs font-bold text-stone-100 mb-1">
                            {advice.primaryObjective.title}
                        </h3>

                        <p className="text-[11px] text-stone-400 mb-3 leading-snug">
                            {advice.primaryObjective.description}
                        </p>

                        {/* BARRA DE PROGRESSO */}
                        <div className="space-y-1 mb-3 bg-stone-900 p-2.5 rounded border border-stone-700">
                            <div className="flex justify-between text-[10px] font-medium">
                                <span className="text-stone-400">Progresso Atual</span>
                                <span className="text-stone-200 font-bold">
                                    {advice.primaryObjective.progress.label} ({advice.primaryObjective.progress.percentage}%)
                                </span>
                            </div>
                            <div className="w-full bg-stone-800 h-2 rounded overflow-hidden">
                                <div 
                                    className="h-full bg-amber-600 transition-all duration-500 rounded"
                                    style={{ width: `${Math.min(100, Math.max(0, advice.primaryObjective.progress.percentage))}%` }}
                                />
                            </div>
                        </div>

                        {/* DICA DA ARIA */}
                        <div className="bg-stone-900 border border-stone-700 rounded p-2 flex items-start gap-2 mb-3 text-[11px] text-stone-200">
                            <Lightbulb className="w-3.5 h-3.5 text-stone-200 flex-shrink-0 mt-0.5" />
                            <span>{advice.primaryObjective.advice}</span>
                        </div>

                        {/* RECOMPENSAS (SE HOUVER) */}
                        {advice.primaryObjective.rewards && (
                            <div className="flex flex-wrap gap-1.5 mb-3 text-[10px]">
                                {advice.primaryObjective.rewards.gold && (
                                    <span className="px-2 py-0.5 rounded bg-stone-900 border border-stone-700 text-yellow-400">
                                        +{advice.primaryObjective.rewards.gold.toLocaleString()} Ouro
                                    </span>
                                )}
                                {advice.primaryObjective.rewards.backroomsScrap && (
                                    <span className="px-2 py-0.5 rounded bg-stone-800 border border-stone-600 text-stone-300">
                                        +{advice.primaryObjective.rewards.backroomsScrap} Sucata
                                    </span>
                                )}
                                {advice.primaryObjective.rewards.almondWater && (
                                    <span className="px-2 py-0.5 rounded bg-stone-900 border border-stone-700 text-stone-200">
                                        +{advice.primaryObjective.rewards.almondWater} Água Amêndoa
                                    </span>
                                )}
                            </div>
                        )}

                        {/* BOTÃO DE AÇÃO */}
                        <button
                            type="button"
                            onClick={() => handleActionClick(advice.primaryObjective.targetModal)}
                            data-testid="aria-primary-action-button"
                            className="w-full py-2 px-3 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors transform"
                        >
                            <span>{advice.primaryObjective.actionLabel}</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>

                    {/* SEÇÃO 3: PRÓXIMO GRANDE MARCO (ÁRVORE DE CONQUISTA) */}
                    {advice.upcomingMilestone && (
                        <div className="bg-stone-900 border border-stone-700 rounded p-3.5">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-1.5 text-stone-200 font-bold text-[11px]">
                                    <Compass className="w-4 h-4 text-stone-200" />
                                    <span>Próximo Modo a Desbloquear</span>
                                </div>
                                <span className="text-[10px] text-stone-400 tabular-nums">
                                    {advice.upcomingMilestone.shortName}
                                </span>
                            </div>

                            <div className="flex items-start gap-2.5 mb-2">
                                <span className="text-2xl p-1 bg-stone-800 rounded border border-stone-700">
                                    <UiIcon glyph={advice.upcomingMilestone.icon} size={20} />
                                </span>
                                <div>
                                    <h4 className="font-bold text-xs text-stone-100">
                                        {advice.upcomingMilestone.name}
                                    </h4>
                                    <p className="text-[10px] text-stone-400 line-clamp-2">
                                        {advice.upcomingMilestone.description}
                                    </p>
                                </div>
                            </div>

                            {/* DICA DA ARIA PARA O MODO */}
                            {advice.upcomingMilestone.ariaAdvice && (
                                <div className="bg-stone-900 border border-stone-700 rounded p-2 text-[11px] text-stone-200 mb-2">
                                    <span className="font-semibold text-stone-200">Conselho da Ella: </span>
                                    {advice.upcomingMilestone.ariaAdvice}
                                </div>
                            )}

                            <div className="flex justify-between items-center text-[10px] text-stone-400 mt-2 pt-2 border-t border-stone-700">
                                <span>Requisito: {advice.upcomingMilestone.unlockRequirementText}</span>
                                {advice.upcomingMilestone.navigationTarget && (
                                    <button
                                        type="button"
                                        onClick={() => handleActionClick(advice.upcomingMilestone?.navigationTarget)}
                                        className="text-stone-200 hover:text-stone-200 font-bold inline-flex items-center gap-1"
                                    >
                                        <span>Acessar</span>
                                        <ChevronRight className="w-3 h-3" />
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* SEÇÃO 4: CHECKLIST TÁTICO (AÇÕES RECOMENDADAS) */}
                    {advice.tacticalActions.length > 0 && (
                        <div className="bg-stone-900 border border-stone-700 rounded p-3.5">
                            <div className="flex items-center gap-1.5 text-stone-300 font-bold text-[11px] mb-2.5">
                                <Layers className="w-4 h-4 text-stone-200" />
                                <span>Ações Recomendadas Agora ({advice.tacticalActions.length})</span>
                            </div>

                            <div className="space-y-2">
                                {advice.tacticalActions.map((act: TacticalAction) => (
                                    <div 
                                        key={act.id} 
                                        className="bg-stone-950 border border-stone-700 hover:border-stone-700 rounded p-2.5 transition-colors flex items-center justify-between gap-2"
                                    >
                                        <div className="flex items-start gap-2 min-w-0">
                                            <UiIcon glyph={act.icon} size={16} className="text-stone-400" />
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <h5 className="font-bold text-[11px] text-stone-200 truncate">
                                                        {act.title}
                                                    </h5>
                                                    {act.priority === 'high' && (
                                                        <span className="text-[10px] bg-red-950 text-red-400 border border-red-800 px-1 rounded font-bold">
                                                            Alta
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-[10px] text-stone-400 line-clamp-1">
                                                    {act.description}
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => handleActionClick(act.targetModal)}
                                            className="px-2.5 py-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold text-[10px] flex-shrink-0 transition-colors border border-stone-700 hover:border-amber-600 whitespace-nowrap"
                                        >
                                            {act.actionLabel}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* SEÇÃO 5: ATALHOS RÁPIDOS DE COMANDO */}
                    <div className="bg-stone-900 border border-stone-700 rounded p-3">
                        <div className="text-[10px] font-bold text-stone-400 mb-2 flex items-center justify-between">
                            <span>Atalhos Rápidos</span>
                            <span className="text-[10px] text-stone-400">Acesso Direto</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                            <button
                                type="button"
                                onClick={() => handleActionClick('tower')}
                                className="p-2 rounded bg-stone-950 hover:bg-stone-800 border border-stone-700 hover:border-stone-500 text-center transition-colors"
                            >
                                <Castle size={16} className="mx-auto mb-0.5 text-stone-400" aria-hidden />
                                <div className="text-[10px] font-bold text-stone-300">Torre</div>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleActionClick('town')}
                                className="p-2 rounded bg-stone-950 hover:bg-stone-800 border border-stone-700 hover:border-stone-500 text-center transition-colors"
                            >
                                <Home size={16} className="mx-auto mb-0.5 text-stone-400" aria-hidden />
                                <div className="text-[10px] font-bold text-stone-300">Vila</div>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleActionClick('backrooms')}
                                className="p-2 rounded bg-stone-950 hover:bg-stone-800 border border-stone-700 hover:border-stone-500 text-center transition-colors"
                            >
                                <DoorOpen size={16} className="mx-auto mb-0.5 text-stone-400" aria-hidden />
                                <div className="text-[10px] font-bold text-stone-300">Limiar</div>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleActionClick('tavern')}
                                className="p-2 rounded bg-stone-950 hover:bg-stone-800 border border-stone-700 hover:border-stone-500 text-center transition-colors"
                            >
                                <Users size={16} className="mx-auto mb-0.5 text-stone-400" aria-hidden />
                                <div className="text-[10px] font-bold text-stone-300">Taverna</div>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleActionClick('forge')}
                                className="p-2 rounded bg-stone-950 hover:bg-stone-800 border border-stone-700 hover:border-stone-500 text-center transition-colors"
                            >
                                <Hammer size={16} className="mx-auto mb-0.5 text-stone-400" aria-hidden />
                                <div className="text-[10px] font-bold text-stone-300">Forja</div>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleActionClick('guide')}
                                className="p-2 rounded bg-stone-950 hover:bg-stone-800 border border-stone-700 hover:border-stone-500 text-center transition-colors"
                            >
                                <Compass size={16} className="mx-auto mb-0.5 text-stone-400" aria-hidden />
                                <div className="text-[10px] font-bold text-stone-300">Árvore Completa</div>
                            </button>
                        </div>
                    </div>
                </div>

                {/* FOOTER DO DRAWER */}
                <div className="p-3 border-t border-stone-700 bg-stone-950 flex items-center justify-between text-[10px] text-stone-400 flex-shrink-0">
                    <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                        Ella Ativa
                    </span>
                    <button
                        type="button"
                        onClick={() => handleActionClick('guide')}
                        className="text-stone-200 hover:text-stone-200 font-bold flex items-center gap-1 transition-colors"
                    >
                        <span>Abrir Árvore de Modos</span>
                        <ExternalLink className="w-3 h-3" />
                    </button>
                </div>
            </div>
        </aside>
    );
};
