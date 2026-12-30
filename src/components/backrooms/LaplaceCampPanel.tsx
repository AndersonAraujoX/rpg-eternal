import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Compass, Film, Lock, MessageSquare, Package, Radio, ShieldCheck, MapPin, Volume2 } from 'lucide-react';
import { getLaplacePortrait } from '../../data/laplacePortraits';
import { createLaplaceVoiceCuePlayer, type LaplaceVoiceCuePlayer } from '../../engine/laplaceVoiceCue';
import { LaplaceDiscoveryCutscene } from './LaplaceDiscoveryCutscene';
import type { BackroomsExplorer } from '../../engine/backrooms';
import {
    LAPLACE_AIDS,
    LAPLACE_AID_IDS,
    LAPLACE_LEADER_FLOOR,
    LAPLACE_MOOD_LABELS,
    LAPLACE_SCIENCE_FLOOR,
    LAPLACE_TECH_STORY,
    LAPLACE_UNLOCK_FLOOR,
    formatLaplaceCooldown,
    getLaplaceAidRemainingMs,
    getLaplaceDialogue,
    getLaplaceLeadershipBonuses,
    getLaplaceStage,
    getLaplaceStoryProgress,
    isLaplaceStoryEntryUnlocked,
    isLaplaceUnlocked,
    resolveLaplaceMood,
    type LaplaceAidId,
    type LaplaceState,
} from '../../engine/megLaplace';

export interface LaplaceCampPanelProps {
    floor: number;
    dimensionalInstability: number;
    explorers: BackroomsExplorer[];
    unlockedTechs?: ReadonlyArray<string>;
    laplaceState: LaplaceState;
    onRequestAid: (aidId: LaplaceAidId) => boolean | void;
    now?: number;
    isSoundOn?: boolean;
    voicePlayer?: Pick<LaplaceVoiceCuePlayer, 'playCue' | 'stop'>;
    onReplayDiscovery?: () => void;
}

const AID_ICONS: Record<LaplaceAidId, React.ReactNode> = {
    rations: <Package size={15} className="text-emerald-400" aria-hidden />,
    stabilize: <ShieldCheck size={15} className="text-amber-400" aria-hidden />,
    chart_route: <MapPin size={15} className="text-sky-400" aria-hidden />,
};

export const LaplaceCampPanel: React.FC<LaplaceCampPanelProps> = ({
    floor,
    dimensionalInstability,
    explorers,
    unlockedTechs = [],
    laplaceState,
    onRequestAid,
    now,
    isSoundOn = true,
    voicePlayer,
    onReplayDiscovery,
}) => {
    const [lineIndex, setLineIndex] = useState(0);
    const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
    const [recentAidId, setRecentAidId] = useState<LaplaceAidId | null>(null);
    const [showLocalDiscovery, setShowLocalDiscovery] = useState(false);
    const voicePlayerRef = useRef<Pick<LaplaceVoiceCuePlayer, 'playCue' | 'stop'> | null>(voicePlayer ?? null);
    if (!voicePlayerRef.current) {
        voicePlayerRef.current = createLaplaceVoiceCuePlayer();
    }
    const currentTime = now ?? Date.now();

    useEffect(() => {
        if (voicePlayer) {
            voicePlayerRef.current = voicePlayer;
        }
    }, [voicePlayer]);

    useEffect(() => {
        if (!isSoundOn) {
            voicePlayerRef.current?.stop();
        }
    }, [isSoundOn]);

    useEffect(() => {
        return () => {
            voicePlayerRef.current?.stop();
        };
    }, []);

    const speak = (targetMood: Parameters<LaplaceVoiceCuePlayer['playCue']>[0]) => {
        if (!isSoundOn) return;
        voicePlayerRef.current?.playCue(targetMood);
    };

    if (!isLaplaceUnlocked(floor)) {
        return (
            <div
                data-testid="laplace-locked"
                className="bg-stone-900 border border-stone-700 rounded p-6 flex flex-col items-center text-center gap-3"
            >
                <div className="w-12 h-12 rounded-full bg-stone-950 border border-stone-700 flex items-center justify-center text-stone-400">
                    <Lock size={20} aria-hidden />
                </div>
                <div className="space-y-1 max-w-md">
                    <h3 className="text-sm font-bold text-stone-200 flex items-center justify-center gap-1.5">
                        <Radio size={14} className="text-amber-400" aria-hidden /> Transmissão Perdida · {LAPLACE_UNLOCK_FLOOR}º Andar
                    </h3>
                    <p className="text-xs text-stone-400 leading-relaxed">
                        Nossos sensores captaram um sinal antigo vindo do <strong className="text-stone-200">Andar {LAPLACE_UNLOCK_FLOOR}</strong>.
                        Parece ser um sobrevivente veterano preso nas galerias há muito tempo. Alcance o 20º andar para encontrá-lo.
                    </p>
                </div>
                <span className="text-[11px] font-mono tabular-nums px-2.5 py-1 rounded bg-stone-950 border border-stone-700 text-stone-300">
                    Progresso: Andar {Math.max(1, Math.floor(floor))} / {LAPLACE_UNLOCK_FLOOR}
                </span>
            </div>
        );
    }

    const stage = getLaplaceStage(floor);
    const bonuses = getLaplaceLeadershipBonuses(floor);
    const storyProgress = getLaplaceStoryProgress(floor, unlockedTechs);
    const activeEntry = selectedStoryId
        ? storyProgress.unlocked.find(e => e.id === selectedStoryId) ?? null
        : null;
    const mood = resolveLaplaceMood({
        floor,
        dimensionalInstability,
        explorers,
        activeEntry,
        recentAidId,
    });
    const portraitSrc = getLaplacePortrait(stage, mood);
    const isDirector = stage === 'director';
    const dialogue = activeEntry
        ? activeEntry.lines[Math.abs(lineIndex) % activeEntry.lines.length]
        : getLaplaceDialogue({
            floor,
            dimensionalInstability,
            explorers,
            lineIndex,
        });

    const handleRequestAid = (aidId: LaplaceAidId) => {
        setSelectedStoryId(null);
        setRecentAidId(aidId);
        speak(aidId === 'chart_route' ? 'surprised' : 'happy');
        onRequestAid(aidId);
    };

    const moodBadgeClass = mood === 'serious'
        ? 'text-red-300 border-red-700'
        : mood === 'happy'
            ? 'text-emerald-300 border-emerald-700'
            : mood === 'surprised'
                ? 'text-sky-300 border-sky-700'
                : 'text-stone-300 border-stone-700';

    return (
        <div
            data-testid="laplace-panel"
            data-laplace-stage={stage}
            data-laplace-mood={mood}
            className="space-y-4"
        >
            {/* Header & Portrait */}
            <div className={`bg-stone-900 border rounded p-4 flex flex-col sm:flex-row gap-4 items-start ${isDirector ? 'border-purple-500' : 'border-amber-600/80'}`}>
                <div className={`w-24 h-24 sm:w-28 sm:h-28 rounded border-2 overflow-hidden bg-stone-950 flex-shrink-0 ${isDirector ? 'border-purple-400' : 'border-amber-500'}`}>
                    <img
                        src={portraitSrc}
                        alt={bonuses.title}
                        className="w-full h-full object-cover object-top select-none"
                    />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-stone-100 flex items-center gap-1.5">
                            <Compass size={15} className={isDirector ? 'text-purple-400' : 'text-amber-400'} aria-hidden /> {bonuses.title}
                        </h3>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-stone-950 border ${isDirector ? 'text-purple-300 border-purple-700' : 'text-amber-400 border-amber-700'}`}>
                            {bonuses.badge}
                        </span>
                        <span
                            data-testid="laplace-mood-badge"
                            className={`text-[10px] font-bold px-2 py-0.5 rounded bg-stone-950 border ${moodBadgeClass}`}
                        >
                            Humor: {LAPLACE_MOOD_LABELS[mood]}
                        </span>
                        <span className="text-[10px] font-mono tabular-nums px-2 py-0.5 rounded bg-stone-950 text-stone-300 border border-stone-700">
                            Ajudas prestadas: {laplaceState.helpCount}
                        </span>
                    </div>

                    {activeEntry && (
                        <div className="flex items-center justify-between gap-2 text-[11px] text-amber-300 font-semibold">
                            <span>Cap. {activeEntry.chapterNumber}: {activeEntry.title}</span>
                            <button
                                type="button"
                                onClick={() => { setSelectedStoryId(null); setLineIndex(0); }}
                                className="text-[10px] text-stone-400 hover:text-stone-200 underline"
                            >
                                Voltar ao diálogo livre
                            </button>
                        </div>
                    )}

                    <p
                        data-testid="laplace-dialogue-text"
                        className="text-xs sm:text-sm text-stone-200 bg-stone-950 border border-stone-700 rounded p-3 leading-relaxed italic"
                    >
                        "{dialogue}"
                    </p>

                    <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[11px] text-stone-400">
                            {bonuses.subtitle}
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                            <button
                                type="button"
                                data-testid="laplace-replay-discovery"
                                onClick={() => {
                                    if (onReplayDiscovery) onReplayDiscovery();
                                    else setShowLocalDiscovery(true);
                                }}
                                title="Rever cena de encontro com Laplace"
                                className="px-2 py-1 rounded text-[11px] font-bold bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 flex items-center gap-1 transition-colors"
                            >
                                <Film size={12} aria-hidden />
                                <span>Rever encontro</span>
                            </button>
                            <button
                                type="button"
                                data-testid="laplace-play-voice"
                                onClick={() => speak(mood)}
                                disabled={!isSoundOn}
                                title={isSoundOn ? 'Ouvir voz de Laplace' : 'Som desligado'}
                                className="px-2 py-1 rounded text-[11px] font-bold bg-stone-800 hover:bg-stone-700 disabled:opacity-40 disabled:cursor-not-allowed text-stone-200 border border-stone-700 flex items-center gap-1 transition-colors"
                            >
                                <Volume2 size={12} aria-hidden />
                                <span>Voz</span>
                            </button>
                            <button
                                type="button"
                                data-testid="laplace-next-line"
                                onClick={() => {
                                    setLineIndex(i => i + 1);
                                    speak(mood);
                                }}
                                className="px-2.5 py-1 rounded text-[11px] font-bold bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 flex items-center gap-1.5 transition-colors"
                            >
                                <MessageSquare size={12} aria-hidden />
                                <span>{activeEntry ? 'Próxima fala' : 'Ouvir relato'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {bonuses.passiveSummary.length > 0 && (
                <div
                    data-testid="laplace-leadership-bonuses"
                    className={`bg-stone-900 border rounded px-3 py-2.5 flex flex-wrap items-center gap-2 text-[11px] ${isDirector ? 'border-purple-700' : 'border-amber-700/70'}`}
                >
                    <span className="font-bold text-stone-200 uppercase tracking-wider text-[10px]">
                        Bônus de Liderança &amp; Ciência:
                    </span>
                    {bonuses.passiveSummary.map(item => (
                        <span
                            key={item}
                            className="px-2 py-0.5 rounded bg-stone-950 border border-stone-700 text-emerald-300 font-semibold tabular-nums"
                        >
                            {item}
                        </span>
                    ))}
                </div>
            )}

            {stage !== 'director' && (
                <div className="bg-stone-950 border border-stone-700 rounded px-3 py-2 text-[11px] text-stone-400">
                    {stage === 'survivor'
                        ? `Próximo marco: no ${LAPLACE_SCIENCE_FLOOR}º andar, Laplace começa a aplicar sua ciência e liderança na M.E.G.`
                        : `Próximo marco: no ${LAPLACE_LEADER_FLOOR}º andar, Laplace assume oficialmente a liderança da M.E.G.`}
                </div>
            )}

            {/* Aid Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {LAPLACE_AID_IDS.map(aidId => {
                    const aid = LAPLACE_AIDS[aidId];
                    const remainingMs = getLaplaceAidRemainingMs(laplaceState, aidId, currentTime);
                    const onCooldown = remainingMs > 0;

                    return (
                        <div
                            key={aidId}
                            data-testid={`laplace-aid-${aidId}`}
                            className="bg-stone-900 border border-stone-700 rounded p-3 flex flex-col justify-between gap-3"
                        >
                            <div className="space-y-1.5">
                                <div className="flex items-center gap-2">
                                    {AID_ICONS[aidId]}
                                    <h4 className="text-xs font-bold text-stone-100">{aid.title}</h4>
                                </div>
                                <p className="text-[11px] font-bold text-amber-400 tabular-nums">
                                    {aid.effectLabel}
                                </p>
                                <p className="text-[11px] text-stone-400 leading-snug">
                                    {aid.description}
                                </p>
                            </div>

                            <button
                                type="button"
                                data-testid={`laplace-aid-btn-${aidId}`}
                                disabled={onCooldown}
                                onClick={() => handleRequestAid(aidId)}
                                className={`w-full py-2 px-3 rounded text-xs font-bold border transition-colors tabular-nums ${
                                    onCooldown
                                        ? 'bg-stone-950 text-stone-500 border-stone-800 cursor-not-allowed'
                                        : 'bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500'
                                }`}
                            >
                                {onCooldown
                                    ? `Aguardando (${formatLaplaceCooldown(remainingMs)})`
                                    : 'Pedir Ajuda'}
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* Diário Científico baseado na Árvore de Tecnologia da M.E.G. */}
            <div
                data-testid="laplace-tech-story"
                className="bg-stone-900 border border-stone-700 rounded p-3.5 space-y-3"
            >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-700 pb-2">
                    <h4 className="text-xs font-bold text-stone-100 flex items-center gap-1.5">
                        <BookOpen size={14} className="text-amber-400" aria-hidden />
                        Diário Científico de Laplace (Árvore de Tecnologia M.E.G.)
                    </h4>
                    <span className="text-[11px] font-mono tabular-nums text-stone-300">
                        {storyProgress.unlocked.length} / {storyProgress.total} capítulos
                    </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {LAPLACE_TECH_STORY.map(entry => {
                        const unlocked = isLaplaceStoryEntryUnlocked(entry, floor, unlockedTechs);
                        const isSelected = activeEntry?.id === entry.id;
                        return (
                            <button
                                key={entry.id}
                                type="button"
                                data-testid={`laplace-story-${entry.id}`}
                                disabled={!unlocked}
                                onClick={() => {
                                    setSelectedStoryId(entry.id);
                                    setLineIndex(0);
                                    speak(entry.mood);
                                }}
                                className={`text-left p-2.5 rounded border transition-colors flex flex-col gap-1 ${
                                    isSelected
                                        ? 'bg-stone-800 border-amber-500 text-stone-100'
                                        : unlocked
                                            ? 'bg-stone-950 border-stone-600 text-stone-200 hover:border-amber-600'
                                            : 'bg-stone-950/60 border-stone-800 text-stone-500 cursor-not-allowed'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                                    <span>Cap. {entry.chapterNumber}</span>
                                    {unlocked ? (
                                        <span className="text-amber-400">{LAPLACE_MOOD_LABELS[entry.mood]}</span>
                                    ) : (
                                        <Lock size={11} aria-hidden />
                                    )}
                                </div>
                                <div className="text-[11px] font-semibold leading-tight">
                                    {entry.title}
                                </div>
                                {!unlocked && (
                                    <div className="text-[10px] text-stone-500 leading-tight">
                                        Req.: {entry.requiredTechLabel}
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {!onReplayDiscovery && showLocalDiscovery && (
                <LaplaceDiscoveryCutscene
                    isOpen={showLocalDiscovery}
                    isSoundOn={isSoundOn}
                    voicePlayer={voicePlayer}
                    onComplete={() => setShowLocalDiscovery(false)}
                />
            )}
        </div>
    );
};
