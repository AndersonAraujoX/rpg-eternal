import React, { useEffect, useRef, useState } from 'react';
import { Radio, ArrowRight, FastForward } from 'lucide-react';
import { getLaplaceDiscoveryCutout } from '../../data/laplacePortraits';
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
    static: '120,165 240,80 280,155 120,185',
    flashlight: '165,162 415,48 455,190 165,182',
    silhouette: '198,162 455,34 495,205 198,182',
    reveal: '198,160 490,18 540,218 198,184',
    recruit: '198,158 530,10 570,224 198,186',
};

const BEAM_OPACITY: Record<LaplaceDiscoveryPhase, number> = {
    static: 0.04,
    flashlight: 0.24,
    silhouette: 0.28,
    reveal: 0.34,
    recruit: 0.38,
};

const PARTY_TRANSLATE_X: Record<LaplaceDiscoveryPhase, number> = {
    static: -80,
    flashlight: 18,
    silhouette: 52,
    reveal: 56,
    recruit: 62,
};

const DUST_MOTES = [
    { cx: 260, cy: 112, r: 1.6, delay: '0s' },
    { cx: 318, cy: 96, r: 1.2, delay: '0.6s' },
    { cx: 355, cy: 138, r: 1.8, delay: '1.1s' },
    { cx: 405, cy: 108, r: 1.4, delay: '0.3s' },
    { cx: 448, cy: 146, r: 1.5, delay: '0.9s' },
];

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

    const showParty = beat.phase !== 'static';
    const isPartyWalking = beat.phase === 'flashlight' || beat.phase === 'silhouette';
    const showPortrait = beat.phase === 'silhouette' || beat.phase === 'reveal' || beat.phase === 'recruit';
    const isRevealed = beat.phase === 'reveal' || beat.phase === 'recruit';
    const showEquations = beat.phase !== 'static';
    const portraitSrc = getLaplaceDiscoveryCutout(beat.mood);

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
                @keyframes laplaceScoutWalk {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-4px); }
                }
                @keyframes laplaceBeamSweep {
                    0%, 100% { transform: rotate(-2.5deg); }
                    50% { transform: rotate(2.5deg); }
                }
                @keyframes laplaceDustDrift {
                    0%, 100% { transform: translate(0px, 0px); opacity: 0.25; }
                    50% { transform: translate(6px, -5px); opacity: 0.7; }
                }
                @keyframes laplaceRadioBar {
                    0%, 100% { transform: scaleY(0.35); }
                    50% { transform: scaleY(1); }
                }
                .laplace-walk-1 { animation: laplaceScoutWalk 0.55s ease-in-out infinite; }
                .laplace-walk-2 { animation: laplaceScoutWalk 0.55s ease-in-out 0.18s infinite; }
                .laplace-walk-3 { animation: laplaceScoutWalk 0.55s ease-in-out 0.34s infinite; }
                .laplace-beam-sweep { transform-origin: 185px 170px; animation: laplaceBeamSweep 2.6s ease-in-out infinite; }
                .laplace-dust { animation: laplaceDustDrift 3.2s ease-in-out infinite; }
                .laplace-radio-bar { transform-origin: bottom; animation: laplaceRadioBar 0.7s ease-in-out infinite; }
            `}</style>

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

                {/* Palco SVG do Corredor Liminar + Equipe do Jogador + Recorte RGBA de Laplace */}
                <div className="relative h-64 bg-stone-950 overflow-hidden border-b border-stone-700">
                    <svg
                        viewBox="0 0 640 240"
                        className="absolute inset-0 w-full h-full"
                        preserveAspectRatio="xMidYMid slice"
                        aria-hidden="true"
                    >
                        {/* Fundo do corredor */}
                        <rect x="0" y="0" width="640" height="240" fill="#1c1917" />
                        {/* Paredes laterais em perspectiva */}
                        <polygon points="0,0 240,42 240,186 0,240" fill="#292524" stroke="#44403c" strokeWidth="1" />
                        <polygon points="640,0 470,42 470,186 640,240" fill="#292524" stroke="#44403c" strokeWidth="1" />
                        {/* Teto e piso */}
                        <polygon points="0,0 640,0 470,42 240,42" fill="#0c0a09" stroke="#292524" strokeWidth="1" />
                        <polygon points="0,240 640,240 470,186 240,186" fill="#171412" stroke="#292524" strokeWidth="1" />
                        {/* Lâmpadas fluorescentes do Limiar no teto */}
                        <rect x="295" y="10" width="50" height="4" fill="#d6d3d1" opacity={beat.phase === 'static' ? 0.15 : 0.35} />
                        <rect x="315" y="26" width="34" height="3" fill="#d6d3d1" opacity={beat.phase === 'static' ? 0.1 : 0.25} />

                        {/* Porta entreaberta ao fundo (lado direito do centro) */}
                        <rect x="348" y="70" width="96" height="116" fill="#0c0a09" stroke="#57534e" strokeWidth="1.5" />
                        <rect
                            x="352"
                            y="74"
                            width={isRevealed ? 22 : 42}
                            height="108"
                            fill="#292524"
                            stroke="#44403c"
                            strokeWidth="1"
                            className="transition-all duration-700"
                        />

                        {/* Equações de giz nas paredes */}
                        {showEquations && (
                            <g fill="#e7e5e4" fontSize="11" fontFamily="monospace" opacity={isRevealed ? 0.5 : 0.28}>
                                <text x="26" y="92">Σ(x) = Δt</text>
                                <text x="42" y="118">f(20) → 0</text>
                                <text x="24" y="146">λ ≈ 404.7</text>
                                <text x="518" y="96">∂ψ/∂t</text>
                                <text x="506" y="122">20º → 23º</text>
                                <text x="520" y="148">M.E.G. #01</text>
                            </g>
                        )}

                        {/* Feixe da lanterna partindo da equipe */}
                        <polygon
                            points={BEAM_POLYGON[beat.phase]}
                            fill="#fbbf24"
                            opacity={BEAM_OPACITY[beat.phase]}
                            className={`transition-all duration-700 ${beat.phase === 'flashlight' ? 'laplace-beam-sweep' : ''}`}
                        />

                        {/* Poeira suspensa iluminada pelo feixe */}
                        {showParty && DUST_MOTES.map((m, idx) => (
                            <circle
                                key={idx}
                                cx={m.cx}
                                cy={m.cy}
                                r={m.r}
                                fill="#fde68a"
                                className="laplace-dust"
                                style={{ animationDelay: m.delay }}
                            />
                        ))}

                        {/* Sombra de contato de Laplace no piso */}
                        {showPortrait && (
                            <ellipse
                                cx="430"
                                cy="214"
                                rx={isRevealed ? 62 : 46}
                                ry="10"
                                fill="#000000"
                                opacity={isRevealed ? 0.65 : 0.45}
                                className="transition-all duration-700"
                            />
                        )}

                        {/* Equipe de Exploradores do Jogador avançando no primeiro plano */}
                        <g
                            data-testid="laplace-party-scouts"
                            style={{
                                transform: `translateX(${PARTY_TRANSLATE_X[beat.phase]}px)`,
                                opacity: showParty ? 1 : 0,
                                transition: 'transform 700ms ease-out, opacity 500ms ease-out',
                            }}
                        >
                            {/* Explorador 3 (retaguarda — mago/suporte) */}
                            <g className={isPartyWalking ? 'laplace-walk-3' : ''}>
                                <ellipse cx="44" cy="222" rx="18" ry="5" fill="#000" opacity="0.55" />
                                <path d="M32,162 L56,162 L62,218 L26,218 Z" fill="#1c1917" stroke="#57534e" strokeWidth="1" />
                                <circle cx="44" cy="148" r="11" fill="#1c1917" stroke="#57534e" strokeWidth="1" />
                                <line x1="25" y1="142" x2="29" y2="218" stroke="#78716c" strokeWidth="2.5" />
                                <circle cx="25" cy="139" r="3" fill="#38bdf8" opacity="0.85" />
                            </g>

                            {/* Explorador 2 (meio — guerreiro com escudo) */}
                            <g className={isPartyWalking ? 'laplace-walk-2' : ''}>
                                <ellipse cx="92" cy="224" rx="20" ry="5" fill="#000" opacity="0.6" />
                                <path d="M77,156 L107,156 L112,220 L72,220 Z" fill="#1c1917" stroke="#78716c" strokeWidth="1.2" />
                                <circle cx="92" cy="140" r="12" fill="#1c1917" stroke="#78716c" strokeWidth="1.2" />
                                <rect x="103" y="162" width="10" height="32" rx="3" fill="#292524" stroke="#a8a29e" strokeWidth="1" />
                            </g>

                            {/* Explorador 1 (líder com lanterna erguida) */}
                            <g className={isPartyWalking ? 'laplace-walk-1' : ''}>
                                <ellipse cx="142" cy="226" rx="22" ry="6" fill="#000" opacity="0.65" />
                                <path d="M126,150 L158,150 L164,222 L120,222 Z" fill="#0c0a09" stroke="#a8a29e" strokeWidth="1.3" />
                                <circle cx="142" cy="133" r="13" fill="#0c0a09" stroke="#a8a29e" strokeWidth="1.3" />
                                {/* Braço estendido segurando a lanterna */}
                                <line x1="154" y1="164" x2="176" y2="160" stroke="#a8a29e" strokeWidth="3.5" strokeLinecap="round" />
                                <rect x="174" y="155" width="11" height="8" rx="1.5" fill="#44403c" stroke="#d6d3d1" strokeWidth="1" />
                                <circle cx="186" cy="159" r="4" fill="#fbbf24" />
                            </g>
                        </g>
                    </svg>

                    {/* Estática + ondas de rádio na fase inicial */}
                    {beat.phase === 'static' && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none">
                            <div className="flex items-end gap-1 h-10 px-4 py-2 bg-stone-950/90 border border-stone-700 rounded">
                                {[0.4, 0.9, 0.6, 1, 0.5, 0.85, 0.35, 0.75, 0.5].map((h, i) => (
                                    <span
                                        key={i}
                                        className="w-1.5 bg-amber-500 rounded-sm laplace-radio-bar"
                                        style={{ height: `${Math.round(h * 26)}px`, animationDelay: `${i * 0.08}s` }}
                                    />
                                ))}
                            </div>
                            <span className="text-[10px] font-mono tracking-widest text-amber-400 uppercase">
                                SINAL 404.7 MHz · LOCALIZANDO ORIGEM...
                            </span>
                        </div>
                    )}

                    {/* Recorte RGBA sem fundo de Laplace emergindo do corredor */}
                    <div className="absolute inset-0 flex items-end justify-end pr-8 sm:pr-14 pointer-events-none">
                        {showPortrait && (
                            <img
                                src={portraitSrc}
                                alt="Laplace no corredor do Limiar"
                                data-testid="laplace-cutscene-portrait"
                                className={`h-56 w-auto object-contain transition-all duration-700 select-none ${
                                    isRevealed
                                        ? 'brightness-100 opacity-100 translate-y-0 scale-100'
                                        : 'brightness-0 opacity-65 translate-y-2 scale-90'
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
