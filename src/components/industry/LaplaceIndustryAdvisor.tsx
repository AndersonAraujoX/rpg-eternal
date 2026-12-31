import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Compass, MessageSquare, Volume2 } from 'lucide-react';
import { getLaplacePortrait } from '../../data/laplacePortraits';
import {
    getLaplaceIndustryAdvice,
    type LaplaceIndustryActionTarget,
    type LaplaceIndustrySnapshot,
} from '../../engine/laplaceIndustryAdvisor';
import { createLaplaceVoiceCuePlayer, type LaplaceVoiceCuePlayer } from '../../engine/laplaceVoiceCue';
import { getLaplaceLeadershipBonuses } from '../../engine/megLaplace';

export interface LaplaceIndustryAdvisorProps {
    snapshot: LaplaceIndustrySnapshot;
    onNavigate?: (target: LaplaceIndustryActionTarget) => void;
    isSoundOn?: boolean;
    voicePlayer?: Pick<LaplaceVoiceCuePlayer, 'playCue' | 'stop'>;
}

export const LaplaceIndustryAdvisor: React.FC<LaplaceIndustryAdvisorProps> = ({
    snapshot,
    onNavigate,
    isSoundOn = true,
    voicePlayer,
}) => {
    const [lineIndex, setLineIndex] = useState(0);
    const [collapsed, setCollapsed] = useState(false);

    const playerRef = useRef<Pick<LaplaceVoiceCuePlayer, 'playCue' | 'stop'> | null>(voicePlayer ?? null);
    if (!playerRef.current) {
        playerRef.current = createLaplaceVoiceCuePlayer();
    }

    useEffect(() => {
        if (voicePlayer) {
            playerRef.current = voicePlayer;
        }
    }, [voicePlayer]);

    useEffect(() => {
        if (!isSoundOn) {
            playerRef.current?.stop();
        }
    }, [isSoundOn]);

    useEffect(() => {
        return () => {
            playerRef.current?.stop();
        };
    }, []);

    const advice = getLaplaceIndustryAdvice({ ...snapshot, lineIndex });
    if (!advice) return null;

    const bonuses = getLaplaceLeadershipBonuses(snapshot.backroomsFloor);
    const portraitSrc = getLaplacePortrait(advice.stage, advice.mood);
    const isDirector = advice.stage === 'director';

    const borderClass =
        advice.severity === 'critical'
            ? 'border-red-700'
            : advice.severity === 'warning'
                ? 'border-amber-600'
                : isDirector
                    ? 'border-purple-600/80'
                    : 'border-stone-700';

    const headlineClass =
        advice.severity === 'critical'
            ? 'text-red-400'
            : advice.severity === 'warning'
                ? 'text-amber-400'
                : advice.severity === 'positive'
                    ? 'text-emerald-400'
                    : 'text-sky-400';

    const speak = () => {
        if (!isSoundOn) return;
        playerRef.current?.playCue(advice.mood);
    };

    const handleNextLine = () => {
        setLineIndex((i) => i + 1);
        speak();
    };

    return (
        <div
            data-testid="laplace-industry-advisor"
            data-laplace-stage={advice.stage}
            data-laplace-mood={advice.mood}
            className={`mb-3 bg-stone-900 border ${borderClass} rounded px-3 py-2.5 tabular-nums`}
        >
            <div className="flex items-start gap-3">
                <div
                    className={`w-11 h-11 rounded border overflow-hidden bg-stone-950 shrink-0 ${
                        isDirector ? 'border-purple-500' : 'border-amber-600'
                    }`}
                >
                    <img
                        src={portraitSrc}
                        alt={`${bonuses.title} no Complexo Industrial`}
                        className="w-full h-full object-cover object-top select-none"
                    />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span className="text-xs font-bold text-stone-100 flex items-center gap-1">
                                <Compass
                                    size={13}
                                    className={isDirector ? 'text-purple-400' : 'text-amber-400'}
                                    aria-hidden
                                />
                                {bonuses.title}
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-stone-950 border border-stone-700 text-stone-300">
                                Consultoria Industrial
                            </span>
                            <span
                                data-testid="laplace-industry-headline"
                                className={`text-xs font-bold ${headlineClass}`}
                            >
                                {advice.headline}
                            </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                data-testid="laplace-industry-voice"
                                onClick={speak}
                                disabled={!isSoundOn}
                                title={isSoundOn ? 'Ouvir Laplace' : 'Som desligado'}
                                className="px-2 py-1 rounded text-[11px] font-bold bg-stone-800 hover:bg-stone-700 disabled:opacity-40 disabled:cursor-not-allowed text-stone-200 border border-stone-700 flex items-center gap-1 transition-colors"
                            >
                                <Volume2 size={12} aria-hidden />
                                <span>Voz</span>
                            </button>
                            <button
                                type="button"
                                data-testid="laplace-industry-next-tip"
                                onClick={handleNextLine}
                                title="Alternar comentário de Laplace"
                                className="px-2 py-1 rounded text-[11px] font-bold bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 flex items-center gap-1 transition-colors"
                            >
                                <MessageSquare size={12} aria-hidden />
                                <span>Dica</span>
                            </button>
                            <button
                                type="button"
                                data-testid="laplace-industry-toggle"
                                onClick={() => setCollapsed((c) => !c)}
                                aria-expanded={!collapsed}
                                aria-label={collapsed ? 'Expandir consultoria de Laplace' : 'Recolher consultoria de Laplace'}
                                className="p-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 transition-colors"
                            >
                                {collapsed ? <ChevronDown size={13} aria-hidden /> : <ChevronUp size={13} aria-hidden />}
                            </button>
                        </div>
                    </div>

                    {!collapsed && (
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <p
                                data-testid="laplace-industry-message"
                                className="text-xs text-stone-200 leading-relaxed flex-1 min-w-[200px]"
                            >
                                "{advice.message}"
                            </p>
                            {advice.actionLabel && advice.actionTarget && onNavigate && (
                                <button
                                    type="button"
                                    data-testid="laplace-industry-action"
                                    onClick={() => onNavigate(advice.actionTarget!)}
                                    className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[11px] flex items-center gap-1 transition-colors shrink-0"
                                >
                                    <span>{advice.actionLabel}</span>
                                    <ArrowRight size={12} aria-hidden />
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
