import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Compass, MessageSquare, Volume2 } from 'lucide-react';
import { resolveLaplaceDisplayPortrait } from '../../data/laplacePortraits';
import {
    getLaplaceIndustryAdvice,
    type LaplaceIndustryActionTarget,
    type LaplaceIndustrySnapshot,
} from '../../engine/laplaceIndustryAdvisor';
import {
    LAPLACE_THEMES,
    LAPLACE_THEME_CHANGE_EVENT,
    LAPLACE_THEME_IDS,
    getLaplaceTheme,
    isValidLaplaceThemeSelection,
    loadLaplaceThemeSelection,
    resolveLaplaceThemeIdForFloor,
    saveLaplaceThemeSelection,
    type LaplaceThemeSelection,
} from '../../engine/laplaceTheme';
import { createLaplaceVoiceCuePlayer, type LaplaceVoiceCuePlayer } from '../../engine/laplaceVoiceCue';
import { getLaplaceLeadershipBonuses } from '../../engine/megLaplace';

export interface LaplaceIndustryAdvisorProps {
    snapshot: LaplaceIndustrySnapshot;
    onNavigate?: (target: LaplaceIndustryActionTarget) => void;
    isSoundOn?: boolean;
    voicePlayer?: Pick<LaplaceVoiceCuePlayer, 'playCue' | 'stop'>;
    theme?: LaplaceThemeSelection;
}

export const LaplaceIndustryAdvisor: React.FC<LaplaceIndustryAdvisorProps> = ({
    snapshot,
    onNavigate,
    isSoundOn = true,
    voicePlayer,
    theme,
}) => {
    const [lineIndex, setLineIndex] = useState(0);
    const [collapsed, setCollapsed] = useState(false);
    const [themeSelection, setThemeSelection] = useState<LaplaceThemeSelection>(() =>
        theme ?? loadLaplaceThemeSelection()
    );

    const playerRef = useRef<Pick<LaplaceVoiceCuePlayer, 'playCue' | 'stop'> | null>(voicePlayer ?? null);
    if (!playerRef.current) {
        playerRef.current = createLaplaceVoiceCuePlayer();
    }

    useEffect(() => {
        if (theme !== undefined) {
            setThemeSelection(theme);
        }
    }, [theme]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const onThemeChange = (event: Event) => {
            const detail = (event as CustomEvent<unknown>).detail;
            if (isValidLaplaceThemeSelection(detail)) {
                setThemeSelection(detail);
            }
        };
        window.addEventListener(LAPLACE_THEME_CHANGE_EVENT, onThemeChange);
        return () => window.removeEventListener(LAPLACE_THEME_CHANGE_EVENT, onThemeChange);
    }, []);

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
    const autoThemeId = resolveLaplaceThemeIdForFloor(snapshot.backroomsFloor);
    const activeTheme = getLaplaceTheme(themeSelection, snapshot.backroomsFloor);
    const portraitSrc = resolveLaplaceDisplayPortrait({
        stage: advice.stage,
        mood: advice.mood,
        themeSelection,
        activeThemeId: activeTheme.id,
    });

    const severityBorderOverride =
        advice.severity === 'critical'
            ? 'border-red-700'
            : advice.severity === 'warning'
                ? 'border-amber-600'
                : '';

    const headlineClass =
        advice.severity === 'critical'
            ? 'text-red-400'
            : advice.severity === 'warning'
                ? 'text-amber-400'
                : advice.severity === 'positive'
                    ? 'text-emerald-400'
                    : activeTheme.accentTextClass;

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
            data-laplace-theme={activeTheme.id}
            className={`mb-3 ${activeTheme.panelClass} ${severityBorderOverride} px-3 py-2.5 tabular-nums`}
        >
            <div className="flex items-start gap-3">
                <div className={`w-11 h-11 overflow-hidden shrink-0 ${activeTheme.portraitFrameClass}`}>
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
                                    className={activeTheme.accentTextClass}
                                    aria-hidden
                                />
                                {bonuses.title}
                            </span>
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 ${activeTheme.badgeClass}`}>
                                {activeTheme.eraBadge}
                            </span>
                            <span
                                data-testid="laplace-industry-headline"
                                className={`text-xs font-bold ${headlineClass}`}
                            >
                                {advice.headline}
                            </span>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                            <select
                                data-testid="laplace-industry-theme-select"
                                aria-label="Estilo visual de Laplace na Indústria"
                                value={themeSelection}
                                onChange={(e) => {
                                    const next = e.target.value as LaplaceThemeSelection;
                                    setThemeSelection(next);
                                    saveLaplaceThemeSelection(next);
                                }}
                                className={`px-1.5 py-1 text-[11px] font-bold text-stone-200 ${activeTheme.insetClass} focus:outline-none`}
                            >
                                <option value="auto">Auto ({LAPLACE_THEMES[autoThemeId].label})</option>
                                {LAPLACE_THEME_IDS.map((id) => (
                                    <option key={id} value={id}>
                                        {LAPLACE_THEMES[id].label}
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                data-testid="laplace-industry-voice"
                                onClick={speak}
                                disabled={!isSoundOn}
                                title={isSoundOn ? 'Ouvir Laplace' : 'Som desligado'}
                                className={`px-2 py-1 text-[11px] font-bold disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors ${activeTheme.secondaryButtonClass}`}
                            >
                                <Volume2 size={12} aria-hidden />
                                <span>Voz</span>
                            </button>
                            <button
                                type="button"
                                data-testid="laplace-industry-next-tip"
                                onClick={handleNextLine}
                                title="Alternar comentário de Laplace"
                                className={`px-2 py-1 text-[11px] font-bold flex items-center gap-1 transition-colors ${activeTheme.secondaryButtonClass}`}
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
                                className={`p-1 transition-colors ${activeTheme.secondaryButtonClass}`}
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
                                    className={`px-2.5 py-1 font-bold text-[11px] flex items-center gap-1 transition-colors shrink-0 ${activeTheme.primaryButtonClass}`}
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
