import React, { useEffect, useRef, useState } from 'react';
import { Compass, ArrowRight, FastForward, Volume2, VolumeX } from 'lucide-react';
import { LAPLACE_DISCOVERY_BEATS } from '../../engine/laplaceDiscovery';
import {
    createLaplaceVoiceCuePlayer,
    type LaplaceVoiceCuePlayer,
} from '../../engine/laplaceVoiceCue';
import { LaplaceThreeStage } from './LaplaceThreeStage';

export interface LaplaceDiscoveryCutsceneProps {
    isOpen: boolean;
    onComplete: () => void;
    isSoundOn?: boolean;
    voicePlayer?: Pick<LaplaceVoiceCuePlayer, 'playCue' | 'stop'>;
    instantText?: boolean;
}

const TYPEWRITER_INTERVAL_MS = 20;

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
    const [soundEnabled, setSoundEnabled] = useState(isSoundOn);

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
        setSoundEnabled(isSoundOn);
    }, [isSoundOn]);

    useEffect(() => {
        if (!isOpen) {
            setBeatIndex(0);
            playerRef.current?.stop();
        }
    }, [isOpen]);

    useEffect(() => {
        if (!soundEnabled) {
            playerRef.current?.stop();
        }
    }, [soundEnabled]);

    useEffect(() => {
        return () => {
            playerRef.current?.stop();
        };
    }, []);

    const beat = LAPLACE_DISCOVERY_BEATS[beatIndex] ?? LAPLACE_DISCOVERY_BEATS[0];
    const isLastBeat = beatIndex >= LAPLACE_DISCOVERY_BEATS.length - 1;

    useEffect(() => {
        if (!isOpen) return;

        if (beat.playVoice && soundEnabled) {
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
    }, [isOpen, beat, soundEnabled, instantText]);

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

    const handleToggleSound = () => {
        setSoundEnabled((prev) => !prev);
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Encontro com Laplace no Limiar"
            data-testid="laplace-discovery-cutscene"
            data-phase={beat.phase}
            className="fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4 tabular-nums"
        >
            <style>{`
                @keyframes laplaceCompassTremble {
                    0%, 100% { transform: rotate(-18deg); }
                    25% { transform: rotate(22deg); }
                    50% { transform: rotate(-8deg); }
                    75% { transform: rotate(14deg); }
                }
                @keyframes laplaceEchoRing {
                    0% { transform: scale(0.6); opacity: 0.65; }
                    100% { transform: scale(1.75); opacity: 0; }
                }
                .laplace-compass-needle { transform-origin: center; animation: laplaceCompassTremble 1.6s ease-in-out infinite; }
                .laplace-echo-ring { transform-origin: center; animation: laplaceEchoRing 2.1s ease-out infinite; }
            `}</style>

            <div className="w-full max-w-2xl bg-stone-900 border-2 border-stone-700 rounded overflow-hidden flex flex-col">
                {/* Cabeçalho */}
                <div className="px-4 py-2.5 bg-stone-950 border-b border-stone-700 flex items-center justify-between text-xs gap-2">
                    <span className="font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
                        <Compass size={13} aria-hidden />
                        Ecos nas Galerias · Andar 20 do Limiar
                    </span>
                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            data-testid="laplace-cutscene-sound-toggle"
                            onClick={handleToggleSound}
                            aria-label={soundEnabled ? 'Silenciar voz de Laplace' : 'Ativar voz de Laplace'}
                            aria-pressed={soundEnabled}
                            className="px-2 py-1 rounded bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 flex items-center gap-1 transition-colors"
                        >
                            {soundEnabled ? <Volume2 size={12} aria-hidden /> : <VolumeX size={12} aria-hidden />}
                            <span>{soundEnabled ? 'Som' : 'Mudo'}</span>
                        </button>
                        <span className="text-stone-400 font-mono">
                            {beatIndex + 1}/{LAPLACE_DISCOVERY_BEATS.length}
                        </span>
                    </div>
                </div>

                {/* Palco 3D Three.js (Scene Graph da Galeria Era do Vapor + Recortes RGBA de Laplace) */}
                <div className="relative h-64 sm:h-72 bg-stone-950 overflow-hidden border-b border-stone-700">
                    <LaplaceThreeStage phase={beat.phase} mood={beat.mood} />

                    {/* Bússola de latão tremendo + anéis de eco na fase inicial (Era do Vapor, sem rádio) */}
                    {beat.phase === 'echoes' && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none">
                            <div className="relative flex items-center justify-center w-20 h-20">
                                <span className="absolute inset-0 rounded-full border border-amber-500/60 laplace-echo-ring" />
                                <span className="absolute inset-0 rounded-full border border-amber-400/50 laplace-echo-ring" style={{ animationDelay: '0.9s' }} />
                                <div className="w-12 h-12 rounded-full bg-stone-950 border-2 border-amber-600/80 flex items-center justify-center">
                                    <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
                                        <circle cx="16" cy="16" r="13" fill="none" stroke="#57534e" strokeWidth="1.5" />
                                        <g className="laplace-compass-needle">
                                            <polygon points="16,4 19,16 13,16" fill="#f59e0b" />
                                            <polygon points="16,28 19,16 13,16" fill="#78716c" />
                                        </g>
                                        <circle cx="16" cy="16" r="2" fill="#e7e5e4" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-[10px] font-mono tracking-widest text-amber-400 uppercase bg-stone-950/90 border border-stone-700 px-2 py-0.5 rounded">
                                ECOS NOS ARCOS · BÚSSOLA INSTÁVEL...
                            </span>
                        </div>
                    )}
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
