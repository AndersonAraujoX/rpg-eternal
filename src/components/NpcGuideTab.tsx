import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { UiIcon } from './common/UiIcon';
import { TUTORIAL_STEPS, TUTORIAL_NPC, type TutorialProgressInfo } from '../data/npcTutorial';
import type { StoryTutorialHook } from '../hooks/useStoryTutorial';
import { inferAriaEmotion } from '../data/ariaPortraits';
import { resolveAriaEra } from '../data/ariaEras';
import { VoicePlayer } from '../engine/voicePlayer';
import { AriaPortrait } from './common/AriaPortrait';
import { CheckCircle2, Circle, Lock, Lightbulb, ArrowRight, Sparkles, BookOpen, Compass, Coins, Ghost, Wrench, Milk, Dna, HelpCircle, Layers, ExternalLink, Shield, Swords, ChevronRight, Volume2, Square } from 'lucide-react';
import {
    PROGRESSION_NODES,
    evaluateProgressionTree,
    getBranchNodes,
    type EvaluatedProgressionNode,
    type ProgressionGameState
} from '../engine/progressionTree';

export interface NpcGuideTabProps {
    currentTutorialIndex: number;
    gameState?: any;
    onOpenModal?: (modal: string) => void;
    className?: string;
    initialSection?: 'tree' | 'directives' | 'compendium';
    /** Player de voz injetável para testes ou reuso de instância */
    voicePlayer?: VoicePlayer;
    /** Toggle global de som do jogo (padrão: true) */
    isSoundOn?: boolean;
    /** Campanha narrativa de reconstrução da Ella (opcional) */
    storyTutorial?: StoryTutorialHook;
}

interface GuideArticle {
    id: string;
    icon: string;
    title: string;
    content: string;
}

const GUIDE_ARTICLES: GuideArticle[] = [
    {
        id: 'combat',
        icon: '⚔️',
        title: 'Combate e Chefes',
        content: 'Seus heróis atacam continuamente de forma automática. Ao derrotar lacaios, você ganha Ouro e Almas. A cada certo número de abates, um Chefe colossal surge. Se o tempo do chefe expirar, a equipe recua para treinar contra lacaios.'
    },
    {
        id: 'tavern',
        icon: '👥',
        title: 'Taverna e Recrutamento',
        content: 'Visite a Taverna para recrutar novos aventureiros com ouro. Combinar heróis do mesmo elemento ou classes complementares ativa Sinergias poderosas que aumentam o dano da equipe.'
    },
    {
        id: 'forge',
        icon: '⚒️',
        title: 'Forja e Mineração',
        content: 'Atribua heróis à Mineração para acumular minérios brutos. Utilize esses minérios na Forja para aprimorar os slots de armas e armaduras de toda a guilda de forma permanente.'
    },
    {
        id: 'backrooms',
        icon: '🏢',
        title: 'Posto M.E.G. & Backrooms',
        content: 'Ao construir o Posto Avançado na Vila, você desbloqueia as Backrooms. Contrate exploradores, abasteça-os com Água de Amêndoa para manter sua sanidade e explore andares desconhecidos para obter sucatas e tecnologias.'
    }
];

export const NpcGuideTab: React.FC<NpcGuideTabProps> = ({
    currentTutorialIndex,
    gameState = {},
    onOpenModal,
    className = '',
    initialSection = 'tree',
    voicePlayer: injectedVoicePlayer,
    isSoundOn = true,
    storyTutorial
}) => {
    const [activeSection, setActiveSection] = useState<'tree' | 'directives' | 'compendium'>(initialSection);
    const [showHint, setShowHint] = useState<boolean>(true);
    const [selectedTopic, setSelectedTopic] = useState<string>('combat');
    const [selectedNodeId, setSelectedNodeId] = useState<string>('tower');
    const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
    const [mouthOpen, setMouthOpen] = useState<boolean>(false);
    const [typedText, setTypedText] = useState<string | null>(null);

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

    const safeGameState: ProgressionGameState = {
        highestFloor: gameState?.highestFloor ?? gameState?.tower?.maxFloor ?? 1,
        bossLevel: gameState?.bossLevel ?? gameState?.boss?.level ?? 0,
        buildings: gameState?.buildings ?? [],
        outerSpaceUnlocked: gameState?.outerSpaceUnlocked ?? false,
        backroomsFloor: gameState?.backroomsFloor ?? 1,
        backroomsUnlockedTechs: gameState?.backroomsUnlockedTechs ?? [],
        hasGuild: gameState?.hasGuild ?? false,
        playerTerritoriesCount: gameState?.playerTerritoriesCount ?? 0,
        industryUnlocked: gameState?.industryUnlocked ?? false
    };

    // Árvore de progressão avaliada
    const evaluatedTree = evaluateProgressionTree(safeGameState);
    const mainNodes = getBranchNodes('main').map(n => evaluatedTree[n.id]);
    const leftNodes = getBranchNodes('left').map(n => evaluatedTree[n.id]);
    const rightNodes = getBranchNodes('right').map(n => evaluatedTree[n.id]);

    const totalNodes = PROGRESSION_NODES.length;
    const unlockedNodesCount = Object.values(evaluatedTree).filter(n => n.isUnlocked).length;

    const isCompleted = currentTutorialIndex >= TUTORIAL_STEPS.length;
    const currentStep = !isCompleted ? TUTORIAL_STEPS[currentTutorialIndex] : null;
    const activeVoiceText = isCompleted
        ? TUTORIAL_NPC.completedBanner
        : (currentStep?.dialogue ?? TUTORIAL_NPC.greeting);
    const activeEmotion = isCompleted
        ? 'happy'
        : inferAriaEmotion(activeVoiceText);
    const eraTheme = resolveAriaEra({
        act: storyTutorial?.currentChapter?.act,
        chapterIndex: storyTutorial?.isStoryComplete ? Number.POSITIVE_INFINITY : storyTutorial?.state?.currentChapterIndex,
        outerSpaceUnlocked: Boolean(gameState?.outerSpaceUnlocked),
        hasMeg: Boolean(gameState?.buildings?.some((b: any) => b?.id === 'backrooms_manager' && (b?.level ?? 0) > 0)),
        hasTown: Boolean((gameState?.boss?.level ?? gameState?.bossLevel ?? 1) >= 10),
    });

    useEffect(() => {
        if (!isSoundOn) {
            stopVoice();
        }
    }, [isSoundOn, stopVoice]);

    useEffect(() => {
        stopVoice();
    }, [activeSection, currentTutorialIndex, stopVoice]);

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

    const progress: TutorialProgressInfo | null = currentStep && currentStep.calculateProgress
        ? currentStep.calculateProgress(gameState)
        : null;

    const focusedNode: EvaluatedProgressionNode = evaluatedTree[selectedNodeId] || evaluatedTree['tower'];

    const handleNodeAction = (node: EvaluatedProgressionNode) => {
        if (node.isUnlocked && node.navigationTarget && onOpenModal) {
            onOpenModal(node.navigationTarget);
        } else if (!node.isUnlocked && node.parentId) {
            const parent = evaluatedTree[node.parentId];
            if (parent && parent.navigationTarget && onOpenModal) {
                onOpenModal(parent.navigationTarget);
            }
        }
    };

    return (
        <div 
            data-testid="npc-guide-tab"
            data-aria-era={eraTheme.id}
            className={`flex flex-col gap-4 p-4 text-stone-200 font-sans min-h-full ${className}`}
        >
            {/* Header Hero Section: Ella Profile */}
            <div className={`border rounded p-4 relative overflow-hidden ${eraTheme.containerClass}`}>
                <div className="flex flex-col sm:flex-row items-center gap-4 relative z-10">
                    {/* Portrait Frame */}
                    <div className="relative flex-shrink-0">
                        <AriaPortrait
                            size="lg"
                            shape="circle"
                            era={eraTheme.id}
                            emotion={activeEmotion}
                            isSpeaking={isPlayingAudio}
                            mouthOpen={mouthOpen}
                            customImage={TUTORIAL_NPC.image}
                            alt={TUTORIAL_NPC.name}
                            fallbackAvatar={TUTORIAL_NPC.avatar}
                        />
                        <span className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 border-2 border-stone-700 rounded-full" title="Online no Acampamento" />
                    </div>

                    {/* NPC Details & Greeting */}
                    <div className="flex-1 text-center sm:text-left">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                            <h2 className={`text-lg font-bold text-stone-200 ${eraTheme.isMonoHeader ? 'font-mono' : ''}`}>
                                {TUTORIAL_NPC.fullName}
                            </h2>
                            <span className="text-[10px] font-bold bg-stone-900 text-stone-200 border border-stone-700 px-2 py-0.5 rounded">
                                {TUTORIAL_NPC.title}
                            </span>
                            <span className={`text-[10px] font-bold border px-2 py-0.5 rounded ${eraTheme.badgeClass}`}>
                                {eraTheme.eraBadge}
                            </span>
                        </div>
                        <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                            "{TUTORIAL_NPC.greeting}"
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center justify-center sm:justify-start gap-3 text-[11px] text-stone-400">
                            <span className="flex items-center gap-1 text-emerald-400 font-medium">
                                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Guia Oficial do Aventureiro
                            </span>
                            <span className="text-stone-400">•</span>
                            <span className="text-stone-200 tabular-nums font-bold">
                                Modos Liberados: {unlockedNodesCount} / {totalNodes}
                            </span>
                            {activeVoiceText && (
                                <button
                                    type="button"
                                    data-testid="aria-guide-voice-toggle"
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
                    </div>
                </div>
            </div>

            {/* Navigation Tabs Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-700 pb-2">
                <div className="flex bg-stone-900 p-1 rounded border border-stone-700 gap-1 overflow-x-auto w-full sm:w-auto">
                    <button
                        data-testid="aria-tab-tree-btn"
                        onClick={() => setActiveSection('tree')}
                        className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                            activeSection === 'tree'
                                ? 'bg-amber-600 text-stone-950'
                                : 'text-stone-400 hover:text-stone-100'
                        }`}
                    >
                        <Layers size={14} />
                        <span>Árvore de Conquista (Liberar Modos)</span>
                    </button>
                    <button
                        data-testid="aria-tab-directives-btn"
                        onClick={() => setActiveSection('directives')}
                        className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                            activeSection === 'directives'
                                ? 'bg-amber-600 text-stone-950'
                                : 'text-stone-400 hover:text-stone-100'
                        }`}
                    >
                        <Compass size={14} />
                        <span>Diretrizes ({currentTutorialIndex}/{TUTORIAL_STEPS.length})</span>
                    </button>
                    <button
                        data-testid="aria-tab-compendium-btn"
                        onClick={() => setActiveSection('compendium')}
                        className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                            activeSection === 'compendium'
                                ? 'bg-amber-600 text-stone-950'
                                : 'text-stone-400 hover:text-stone-100'
                        }`}
                    >
                        <BookOpen size={14} />
                        <span>Compêndio</span>
                    </button>
                </div>

                {onOpenModal && (
                    <button
                        onClick={() => onOpenModal('journey')}
                        className="text-[11px] font-bold text-stone-200 hover:text-stone-200 flex items-center gap-1 px-3 py-1.5 rounded bg-stone-900 border border-stone-700 hover:bg-stone-800 transition-colors ml-auto"
                    >
                        <span>Ver Jornada Completa</span>
                        <ExternalLink size={12} />
                    </button>
                )}
            </div>

            {/* SECTION 1: ÁRVORE DE CONQUISTA DOS MODOS */}
            {activeSection === 'tree' && (
                <div className="space-y-6" data-testid="aria-conquest-tree-section">
                    {/* Ella's Conquest Speech Bubble */}
                    <div className="bg-stone-900 border border-stone-700 rounded p-3.5 flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full bg-stone-900 border border-amber-600 flex items-center justify-center text-lg flex-shrink-0">
                            <BookOpen size={16} aria-hidden />
                        </div>
                        <div className="text-xs leading-relaxed text-stone-100">
                            <strong className="text-stone-200 font-bold block mb-0.5">Orientações de Desbloqueio da Ella:</strong>
                            Para liberar cada modo de jogo, siga a sequência do nosso mapa! A <strong className="text-stone-100">Torre Infinita</strong> abre a <strong className="text-stone-100">Vila</strong>. Da Vila, você se divide em dois grandes caminhos: a glória das <strong className="text-stone-100">Guildas & Guerras</strong> à esquerda, e a fronteira das <strong className="text-stone-100">Backrooms, Indústria e Galáxia</strong> à direita!
                        </div>
                    </div>

                    {/* 1. LINHA SUPERIOR (FLUXO PRINCIPAL) */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between border-b border-stone-700 pb-1.5">
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-amber-500" />
                                <h3 className="text-xs font-bold text-stone-200">
                                    Linha Superior (Fluxo Principal)
                                </h3>
                            </div>
                            <span className="text-[10px] text-stone-400">Torre infinita Vila Boss mundial</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {mainNodes.map(node => (
                                <AriaNodeBadge
                                    key={node.id}
                                    node={node}
                                    isSelected={selectedNodeId === node.id}
                                    onSelect={() => setSelectedNodeId(node.id)}
                                    onAction={() => handleNodeAction(node)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* 2. RAMIFICAÇÕES LATERAIS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Ramificação Esquerda */}
                        <div className="bg-stone-900 border border-stone-700 rounded p-3.5 space-y-3">
                            <div className="flex items-center justify-between border-b border-stone-700 pb-1.5">
                                <div className="flex items-center gap-2 text-stone-200">
                                    <Shield size={14} />
                                    <h4 className="text-xs font-bold">Ramificação Esquerda (Vila Guildas)</h4>
                                </div>
                                <span className="text-[10px] text-stone-200 tabular-nums">Modo Social & MOBA</span>
                            </div>
                            <div className="space-y-2">
                                {leftNodes.map(node => (
                                    <AriaNodeBadge
                                        key={node.id}
                                        node={node}
                                        isSelected={selectedNodeId === node.id}
                                        onSelect={() => setSelectedNodeId(node.id)}
                                        onAction={() => handleNodeAction(node)}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Ramificação Direita */}
                        <div className="bg-stone-900 border border-stone-700 rounded p-3.5 space-y-3">
                            <div className="flex items-center justify-between border-b border-stone-700 pb-1.5">
                                <div className="flex items-center gap-2 text-stone-200">
                                    <Swords size={14} />
                                    <h4 className="text-xs font-bold">Ramificação Direita (Vila Backroom Galáxia)</h4>
                                </div>
                                <span className="text-[10px] text-stone-200 tabular-nums">Ciência & Espaço</span>
                            </div>
                            <div className="space-y-2">
                                {rightNodes.map(node => (
                                    <AriaNodeBadge
                                        key={node.id}
                                        node={node}
                                        isSelected={selectedNodeId === node.id}
                                        onSelect={() => setSelectedNodeId(node.id)}
                                        onAction={() => handleNodeAction(node)}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* FOCUS INSPECTOR: CONSELHO DETALHADO DA ARIA PARA O MODO SELECIONADO */}
                    {focusedNode && (
                        <div 
                            data-testid="aria-focused-mode-inspector"
                            className="bg-stone-900 border-2 border-stone-700 rounded p-4 space-y-3"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-700 pb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded bg-stone-800 flex items-center justify-center text-2xl border border-stone-700">
                                        <UiIcon glyph={focusedNode.icon} size={20} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h4 className="text-base font-bold text-stone-100">{focusedNode.name}</h4>
                                            {focusedNode.isUnlocked ? (
                                                <span className="text-[10px] bg-stone-900 text-emerald-400 px-2 py-0.5 rounded font-bold border border-stone-700 flex items-center gap-1">
                                                    <CheckCircle2 size={10} /> Liberado
                                                </span>
                                            ) : (
                                                <span className="text-[10px] bg-stone-800 text-stone-400 px-2 py-0.5 rounded font-bold border border-stone-700 flex items-center gap-1">
                                                    <Lock size={10} /> Bloqueado
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-stone-400">{focusedNode.description}</p>
                                    </div>
                                </div>

                                {focusedNode.navigationTarget && onOpenModal && (
                                    <button
                                        onClick={() => handleNodeAction(focusedNode)}
                                        className={`px-4 py-2 rounded text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                                            focusedNode.isUnlocked
                                                ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold'
                                                : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700'
                                        }`}
                                    >
                                        <span>{focusedNode.isUnlocked ? 'Entrar no Modo' : 'Ir para Origem'}</span>
                                        <ArrowRight size={13} />
                                    </button>
                                )}
                            </div>

                            {/* Conselho da Ella */}
                            <div className="bg-stone-900 border border-stone-700 rounded p-3 text-xs leading-relaxed text-stone-200 flex items-start gap-2.5">
                                <Lightbulb size={16} className="text-stone-200 flex-shrink-0 mt-0.5" />
                                <div>
                                    <strong className="block text-[11px] font-bold text-stone-200 mb-0.5">
                                        Como Conquistar este Modo (Dica da Ella):
                                    </strong>
                                    <span>{focusedNode.ariaAdvice || focusedNode.unlockRequirementText}</span>
                                    <div className="mt-1.5 text-[11px] text-stone-400 tabular-nums">
                                        <strong>Requisito Oficial:</strong> {focusedNode.unlockRequirementText}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* SECTION 2: DIRETRIZES & TUTORIAIS */}
            {activeSection === 'directives' && (
                <div className="space-y-4" data-testid="aria-directives-section">
                    {/* Active Directive / Objective Card */}
                    {isCompleted ? (
                        <div 
                            data-testid="guide-tab-completed"
                            className="bg-stone-900 border-2 border-stone-700 rounded p-4 text-center relative overflow-hidden"
                        >
                            <div className="w-12 h-12 rounded-full bg-stone-900 border-2 border-emerald-400 flex items-center justify-center mx-auto text-2xl text-emerald-400 mb-2">
                                <CheckCircle2 size={28} />
                            </div>
                            <h3 className="text-sm font-bold text-emerald-400">
                                Todas as Diretrizes Iniciais Concluídas!
                            </h3>
                            <p className="text-xs text-emerald-200 mt-1 max-w-lg mx-auto">
                                {typedText ?? TUTORIAL_NPC.completedBanner}
                            </p>
                        </div>
                    ) : currentStep ? (
                        <div 
                            data-testid="guide-tab-active-step"
                            className="bg-stone-900 border-2 border-stone-700 rounded p-4 flex flex-col gap-3"
                        >
                            <div className="flex items-center justify-between border-b border-stone-700 pb-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm tabular-nums font-bold bg-stone-900 text-stone-200 px-2 py-0.5 rounded border border-stone-700">
                                        Passo {currentTutorialIndex + 1} de {TUTORIAL_STEPS.length}
                                    </span>
                                    <span className="text-xs font-bold text-stone-200">
                                        {currentStep.npcName}
                                    </span>
                                </div>
                                {currentStep.hint && (
                                    <button
                                        data-testid="guide-tab-hint-toggle"
                                        onClick={() => setShowHint(!showHint)}
                                        className={`text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1 transition-colors border ${showHint ? 'bg-amber-600 text-stone-950 border-amber-600' : 'bg-stone-800 text-stone-200 border-stone-700 hover:bg-stone-700'}`}
                                    >
                                        <Lightbulb size={12} />
                                        <span>{showHint ? 'Ocultar Dica' : 'Ver Dica'}</span>
                                    </button>
                                )}
                            </div>

                            {/* Dialogue Box */}
                            <div className="bg-stone-950 border border-stone-700 rounded p-3 text-xs leading-relaxed text-stone-100">
                                "{typedText ?? currentStep.dialogue}"
                            </div>

                            {/* Hint */}
                            {showHint && currentStep.hint && (
                                <div 
                                    data-testid="guide-tab-hint-content"
                                    className="bg-stone-900 border border-stone-700 rounded p-2.5 text-xs text-stone-200 flex items-start gap-2"
                                >
                                    <Lightbulb size={16} className="text-stone-200 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <strong className="block text-[10px] font-bold text-stone-200 mb-0.5">Dica da Ella:</strong>
                                        <span>{currentStep.hint}</span>
                                    </div>
                                </div>
                            )}

                            {/* Objective Box & Action Shortcut */}
                            <div className="bg-stone-950 border border-stone-700 rounded p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                <div className="flex-1">
                                    <span className="text-[10px] font-bold text-stone-200 block mb-1">
                                        Objetivo da Diretriz:
                                    </span>
                                    <p className="text-xs font-bold text-stone-100 leading-snug">
                                        {currentStep.objectiveDescription}
                                    </p>
                                </div>

                                {currentStep.targetModal && onOpenModal && (
                                    <button
                                        data-testid="guide-tab-action-button"
                                        onClick={() => onOpenModal(currentStep.targetModal!)}
                                        className="w-full sm:w-auto flex-shrink-0 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs px-4 py-2 rounded transition-colors flex items-center justify-center gap-1.5"
                                    >
                                        <span>{currentStep.actionLabel || 'Ir até lá'}</span>
                                        <ArrowRight size={14} />
                                    </button>
                                )}
                            </div>

                            {/* Progress Bar */}
                            {progress && (
                                <div className="flex flex-col gap-1.5 pt-1">
                                    <div className="flex justify-between text-xs tabular-nums">
                                        <span className="text-stone-300">{progress.label}</span>
                                        <span className="text-stone-200 font-bold">{progress.percentage}%</span>
                                    </div>
                                    <div className="w-full bg-stone-800 rounded h-2.5 overflow-hidden border border-stone-700">
                                        <div 
                                            className="bg-amber-600 h-full rounded transition-all duration-500"
                                            style={{ width: `${progress.percentage}%` }}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Rewards Strip */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-700">
                                <div className="flex items-center gap-1 text-[10px] font-bold text-stone-400">
                                    <Sparkles size={12} className="text-stone-200" />
                                    <span>Recompensas desta diretriz:</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {currentStep.reward.gold && (
                                        <span className="bg-stone-900 text-stone-200 border border-stone-700 text-xs tabular-nums font-bold px-2.5 py-1 rounded flex items-center gap-1.5">
                                            <Coins size={12} className="text-yellow-400" />
                                            {currentStep.reward.gold.toLocaleString()} Ouro
                                        </span>
                                    )}
                                    {currentStep.reward.souls && (
                                        <span className="bg-stone-900 text-stone-200 border border-stone-700 text-xs tabular-nums font-bold px-2.5 py-1 rounded flex items-center gap-1.5">
                                            <Ghost size={12} className="text-stone-200" />
                                            {currentStep.reward.souls.toLocaleString()} Almas
                                        </span>
                                    )}
                                    {currentStep.reward.backroomsScrap && (
                                        <span className="bg-stone-800 text-stone-200 border border-stone-600 text-xs tabular-nums font-bold px-2.5 py-1 rounded flex items-center gap-1.5">
                                            <Wrench size={12} className="text-stone-300" />
                                            {currentStep.reward.backroomsScrap} Sucata
                                        </span>
                                    )}
                                    {currentStep.reward.almondWater && (
                                        <span className="bg-stone-900 text-stone-200 border border-stone-700 text-xs tabular-nums font-bold px-2.5 py-1 rounded flex items-center gap-1.5">
                                            <Milk size={12} className="text-stone-200" />
                                            {currentStep.reward.almondWater} Água
                                        </span>
                                    )}
                                    {currentStep.reward.anomalyParts && (
                                        <span className="bg-stone-900 text-stone-200 border border-stone-700 text-xs tabular-nums font-bold px-2.5 py-1 rounded flex items-center gap-1.5">
                                            <Dna size={12} className="text-stone-200" />
                                            {currentStep.reward.anomalyParts} Peças
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {/* Crônicas da Reconstrução (campanha narrativa de 3 Atos) */}
                    {storyTutorial && (
                        <div
                            data-testid="story-chronicles-panel"
                            className="bg-stone-900 border border-amber-600/50 rounded p-3.5 flex flex-col gap-2.5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <h3 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                    <BookOpen size={14} className="text-amber-400" /> Crônicas da Reconstrução
                                </h3>
                                <span className="text-[10px] font-mono text-stone-400">
                                    {Math.min(storyTutorial.state.currentChapterIndex, storyTutorial.chapters.length)}/{storyTutorial.chapters.length}
                                </span>
                            </div>
                            <div className="flex flex-col gap-1.5">
                                {storyTutorial.chapters.map((chapter, idx) => {
                                    const isDone = storyTutorial.state.completedChapterIds.includes(chapter.id) || idx < storyTutorial.state.currentChapterIndex;
                                    const isCurrent = idx === storyTutorial.state.currentChapterIndex && !storyTutorial.isStoryComplete;
                                    const canReplay = isDone || isCurrent;
                                    return (
                                        <div
                                            key={chapter.id}
                                            className={`flex items-center justify-between gap-2 p-2 rounded border text-xs ${
                                                isDone
                                                    ? 'bg-stone-950 border-stone-700 text-emerald-200'
                                                    : isCurrent
                                                        ? 'bg-amber-950/20 border-amber-600 text-stone-100 font-bold'
                                                        : 'bg-stone-950/60 border-stone-800 text-stone-500'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2 min-w-0">
                                                {isDone ? (
                                                    <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                                                ) : isCurrent ? (
                                                    <Circle size={14} className="text-amber-400 flex-shrink-0" />
                                                ) : (
                                                    <Lock size={14} className="text-stone-600 flex-shrink-0" />
                                                )}
                                                <div className="min-w-0">
                                                    <div className="text-[10px] text-stone-400">
                                                        Ato {chapter.act} · Cap. {chapter.chapterNumber}
                                                    </div>
                                                    <div className="truncate">{chapter.title}</div>
                                                </div>
                                            </div>
                                            {canReplay && (
                                                <button
                                                    type="button"
                                                    onClick={() => storyTutorial.replayChapter(chapter.id)}
                                                    className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-800 text-amber-300 border border-stone-700 hover:bg-stone-700 flex-shrink-0"
                                                >
                                                    Rever
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Directive Checklist Timeline */}
                    <div className="bg-stone-900 border border-stone-700 rounded p-3.5 flex flex-col gap-2.5">
                        <h3 className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                            <Compass size={14} className="text-stone-200" /> Linha do Tempo das Diretrizes
                        </h3>
                        <div className="flex flex-col gap-2">
                            {TUTORIAL_STEPS.map((step, idx) => {
                                const isDone = idx < currentTutorialIndex;
                                const isCurrent = idx === currentTutorialIndex;
                                return (
                                    <div 
                                        key={step.id}
                                        className={`flex items-center justify-between p-2 rounded border text-xs transition-colors ${
                                            isDone 
                                                ? 'bg-stone-900 border-stone-700 text-emerald-200' 
                                                : isCurrent 
                                                    ? 'bg-stone-900 border-amber-600 text-stone-200 font-bold' 
                                                    : 'bg-stone-950 border-stone-700 text-stone-400'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            {isDone ? (
                                                <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0" />
                                            ) : isCurrent ? (
                                                <Circle size={16} className="text-stone-200 flex-shrink-0" />
                                            ) : (
                                                <Lock size={16} className="text-stone-400 flex-shrink-0" />
                                            )}
                                            <span className="truncate max-w-[280px] sm:max-w-md">
                                                {step.objectiveDescription}
                                            </span>
                                        </div>
                                        <span className="text-[10px] tabular-nums font-bold">
                                            {isDone ? 'Concluído' : isCurrent ? 'Em Curso' : 'Bloqueado'}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* SECTION 3: COMPÊNDIO DE CONHECIMENTO */}
            {activeSection === 'compendium' && (
                <div className="bg-stone-900 border border-stone-700 rounded p-3.5 flex flex-col gap-3">
                    <div className="flex items-center justify-between border-b border-stone-700 pb-2">
                        <h3 className="text-xs font-bold text-stone-200 flex items-center gap-1.5">
                            <BookOpen size={14} className="text-stone-200" /> Compêndio de Aconselhamento da Ella
                        </h3>
                        <span className="text-[10px] text-stone-400">Dicas Rápidas</span>
                    </div>

                    {/* Topic Selector Tabs */}
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                        {GUIDE_ARTICLES.map((article) => (
                            <button
                                key={article.id}
                                onClick={() => setSelectedTopic(article.id)}
                                className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                                    selectedTopic === article.id 
                                        ? 'bg-amber-600 text-stone-950' 
                                        : 'bg-stone-800 text-stone-400 hover:text-stone-200'
                                }`}
                            >
                                <UiIcon glyph={article.icon} size={14} />
                                <span>{article.title}</span>
                            </button>
                        ))}
                    </div>

                    {/* Selected Article Content */}
                    {(() => {
                        const active = GUIDE_ARTICLES.find(a => a.id === selectedTopic);
                        if (!active) return null;
                        return (
                            <div className="bg-stone-950 border border-stone-700 p-3 rounded text-xs leading-relaxed text-stone-300">
                                <strong className="text-stone-200 block mb-1 flex items-center gap-1.5">
                                    <HelpCircle size={14} /> {active.title}
                                </strong>
                                <p>{active.content}</p>
                            </div>
                        );
                    })()}
                </div>
            )}
        </div>
    );
};

// =========================================================================
// SUB-COMPONENTE: BADGE / CARD DO NÓ NA ABA DA ARIA
// =========================================================================
interface AriaNodeBadgeProps {
    node: EvaluatedProgressionNode;
    isSelected: boolean;
    onSelect: () => void;
    onAction: () => void;
}

const AriaNodeBadge: React.FC<AriaNodeBadgeProps> = ({
    node,
    isSelected,
    onSelect,
    onAction
}) => {
    return (
        <div
            data-testid={`aria-node-${node.id}`}
            onClick={onSelect}
            className={`p-3 rounded border transition-colors cursor-pointer flex items-center justify-between gap-2.5 ${
                isSelected
                    ? 'border-amber-600 bg-stone-900'
                    : node.isUnlocked
                        ? 'border-stone-700 bg-stone-900 hover:border-stone-500'
                        : 'border-stone-700 bg-stone-950 opacity-60 hover:opacity-80'
            }`}
        >
            <div className="flex items-center gap-2.5 min-w-0">
                <UiIcon glyph={node.icon} size={20} className="text-stone-400" />
                <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-bold truncate ${node.isUnlocked ? 'text-stone-100' : 'text-stone-400'}`}>
                            {node.shortName}
                        </span>
                        {node.isUnlocked && (
                            <CheckCircle2 size={12} className="text-emerald-400 flex-shrink-0" />
                        )}
                    </div>
                    <span className="text-[10px] text-stone-400 truncate block">
                        {node.isUnlocked ? 'Liberado' : `${node.unlockRequirementText}`}
                    </span>
                </div>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
                {node.isUnlocked && node.navigationTarget ? (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onAction();
                        }}
                        className="px-2 py-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-stone-950 text-[10px] font-bold transition-colors flex items-center gap-0.5 border border-stone-700"
                        title="Ir para este modo"
                    >
                        <span>Abrir</span>
                        <ChevronRight size={10} />
                    </button>
                ) : (
                    <span className="text-[10px] text-stone-400 tabular-nums px-1">
                        {node.status === 'in_progress' ? `${node.progress.percentage}%` : 'Bloq.'}
                    </span>
                )}
            </div>
        </div>
    );
};
