import React, { useEffect, useRef, useState } from 'react';
import { Radio, ArrowRight, FastForward } from 'lucide-react';
import { getLaplacePortrait } from '../../data/laplacePortraits';
import {
    LAPLACE_DISCOVERY_BEATS,
    type LaplaceDiscoveryPhase,
} from '../../engine/laplaceDiscovery';
import {
    createLaplaceVoiceCuePlayer,
    type LaplaceVoiceCuePlayer,
} from '../../engine/laplaceVoiceCue';

export interface LaplaceDiscoveryCutsceneProps {
    isOpen: boolean;
    onComplete: () => void;
    isSoundOn?: boolean;
    voicePlayer?: Pick<LaplaceVoiceCuePlayer, 'playCue' | 'stop'>;
    instantText?: boolean;
}

const TYPEWRITER_INTERVAL_MS = 20;

const BEAM_POLYGON: Record<LaplaceDiscoveryPhase, string> = {
    static: '0,220 120,0 240,0 160,220',
    flashlight: '100,220 260,0 440,0 560,220',
    silhouette: '150,220 240,0 410,0 490,220',
    reveal: '110,220 200,0 450,0 530,220',
    recruit: '80,220 170,0 470,0 560,220',
};

const BEAM_OPACITY: Record<LaplaceDiscoveryPhase, number> = {
    static: 0.05,
    flashlight: 0.22,
    silhouette: 0.28,
    reveal: 0.34,
    recruit: 0.38,
};

export const LaplaceDiscoveryCutscene: React.FC<LaplaceDiscoveryCutsceneProps> = ({
    isOpen,
    onComplete,
    isSoundOn = true,
    voicePlayer,
    instantText = false,
}) => {
    const [beatIndex, setBeatIndex] = useState(0);
    const [visibleText, setVisibleText] = useState('');
    const [isTyping, setIsTyping] = useState(false);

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
        if (!isOpen) {
            setBeatIndex(0);
            playerRef.current?.stop();
        }
    }, [isOpen]);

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

    const beat = LAPLACE_DISCOVERY_BEATS[beatIndex] ?? LAPLACE_DISCOVERY_BEATS[0];
    const isLastBeat = beatIndex >= LAPLACE_DISCOVERY_BEATS.length - 1;

    useEffect(() => {
        if (!isOpen) return;

        if (beat.playVoice && isSoundOn) {
            playerRef.current?.playCue(beat.mood);
        }

        if (instantText) {
            setVisibleText(beat.text);
            setIsTyping(false);
            return;
        }

        setVisibleText('');
        setIsTyping(true);
        let cursor = 0;
        const timer = setInterval(() => {
            cursor += 1;
            setVisibleText(beat.text.slice(0, cursor));
            if (cursor >= beat.text.length) {
                clearInterval(timer);
                setIsTyping(false);
            }
        }, TYPEWRITER_INTERVAL_MS);

        return () => clearInterval(timer);
    }, [isOpen, beat, isSoundOn, instantText]);

    if (!isOpen) return null;

    const handleNext = () => {
        if (isTyping) {
            setVisibleText(beat.text);
            setIsTyping(false);
            return;
        }
        if (isLastBeat) {
            playerRef.current?.stop();
            onComplete();
            return;
        }
        setBeatIndex((i) => Math.min(LAPLACE_DISCOVERY_BEATS.length - 1, i + 1));
    };

    const handleSkip = () => {
        playerRef.current?.stop();
        onComplete();
    };

    const showPortrait = beat.phase === 'silhouette' || beat.phase === 'reveal' || beat.phase === 'recruit';
    const isRevealed = beat.phase === 'reveal' || beat.phase === 'recruit';
    const showEquations = beat.phase !== 'static';
    const portraitSrc = getLaplacePortrait('survivor', beat.mood);

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Encontro com Laplace no Limiar"
            data-testid="laplace-discovery-cutscene"
            data-phase={beat.phase}
            className="fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4 tabular-nums"
        >
            <div className="w-full max-w-2xl bg-stone-900 border-2 border-stone-700 rounded overflow-hidden flex flex-col">
                {/* Cabeçalho */}
                <div className="px-4 py-2.5 bg-stone-950 border-b border-stone-700 flex items-center justify-between text-xs">
                    <span className="font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
                        <Radio size={13} aria-hidden />
                        Sinal Encontrado · Andar 20 do Limiar
                    </span>
                    <span className="text-stone-400 font-mono">
                        {beatIndex + 1} / {LAPLACE_DISCOVERY_BEATS.length}
                    </span>
                </div>

                {/* Palco SVG do Corredor Liminar + Retrato */}
                <div className="relative h-56 bg-stone-950 overflow-hidden border-b border-stone-700">
                    <svg
                        viewBox="0 0 640 220"
                        className="absolute inset-0 w-full h-full"
                        preserveAspectRatio="xMidYMid slice"
                        aria-hidden="true"
                    >
                        {/* Fundo do corredor */}
                        <rect x="0" y="0" width="640" height="220" fill="#1c1917" />
                        {/* Paredes laterais em perspectiva */}
                        <polygon points="0,0 190,42 190,176 0,220" fill="#292524" stroke="#44403c" strokeWidth="1" />
                        <polygon points="640,0 450,42 450,176 640,220" fill="#292524" stroke="#44403c" strokeWidth="1" />
                        {/* Teto e piso */}
                        <polygon points="0,0 640,0 450,42 190,42" fill="#0c0a09" stroke="#292524" strokeWidth="1" />
                        <polygon points="0,220 640,220 450,176 190,176" fill="#171412" stroke="#292524" strokeWidth="1" />
                        {/* Porta entreaberta ao fundo */}
                        <rect x="275" y="72" width="90" height="104" fill="#0c0a09" stroke="#57534e" strokeWidth="1.5" />
                        <rect x="279" y="76" width="38" height="100" fill="#292524" stroke="#44403c" strokeWidth="1" />

                        {/* Equações de giz nas paredes */}
                        {showEquations && (
                            <g fill="#d6d3d1" fontSize="11" fontFamily="monospace" opacity={isRevealed ? 0.45 : 0.25}>
                                <text x="36" y="88">Σ(x) = Δt</text>
                                <text x="50" y="114">f(20) → 0</text>
                                <text x="32" y="142">λ ≈ 404.7</text>
                                <text x="505" y="92">∂ψ/∂t</text>
                                <text x="498" y="118">20º → 23º</text>
                                <text x="512" y="144">M.E.G. #01</text>
                            </g>
                        )}

                        {/* Feixe da lanterna */}
                        <polygon
                            points={BEAM_POLYGON[beat.phase]}
                            fill="#fbbf24"
                            opacity={BEAM_OPACITY[beat.phase]}
                            className="transition-all duration-700"
                        />
                    </svg>

                    {/* Linhas de estática na fase inicial */}
                    {beat.phase === 'static' && (
                        <div className="absolute inset-0 flex flex-col justify-evenly pointer-events-none opacity-25">
                            <div className="h-0.5 bg-stone-400" />
                            <div className="h-1 bg-stone-500" />
                            <div className="h-0.5 bg-stone-300" />
                            <div className="h-0.5 bg-stone-500" />
                        </div>
                    )}

                    {/* Silhueta / Revelação de Laplace */}
                    <div className="absolute inset-0 flex items-end justify-center pointer-events-none">
                        {showPortrait && (
                            <img
                                src={portraitSrc}
                                alt="Laplace no corredor do Limiar"
                                data-testid="laplace-cutscene-portrait"
                                className={`h-48 w-auto object-contain transition-all duration-700 select-none ${
                                    isRevealed
                                        ? 'brightness-100 opacity-100 scale-100'
                                        : 'brightness-0 opacity-60 scale-95'
                                }`}
                            />
                        )}
                    </div>
                </div>

                {/* Caixa de Diálogo */}
                <div className="p-4 bg-stone-900 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-stone-950 border border-stone-700 text-amber-400">
                            {beat.speaker}
                        </span>
                    </div>

                    <p
                        data-testid="laplace-cutscene-text"
                        className="min-h-[3.5rem] text-sm text-stone-100 bg-stone-950 border border-stone-700 rounded p-3 leading-relaxed"
                    >
                        {visibleText}
                    </p>

                    <div className="flex items-center justify-between gap-2">
                        <button
                            type="button"
                            data-testid="laplace-cutscene-skip"
                            onClick={handleSkip}
                            className="px-3 py-1.5 rounded bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 font-bold text-xs flex items-center gap-1.5 transition-colors"
                        >
                            <FastForward size={13} aria-hidden />
                            <span>Pular</span>
                        </button>

                        <button
                            type="button"
                            data-testid="laplace-cutscene-next"
                            onClick={handleNext}
                            className="px-4 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition-colors"
                        >
                            <span>{isTyping ? 'Completar' : isLastBeat ? 'Concluir' : 'Avançar'}</span>
                            <ArrowRight size={13} aria-hidden />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
