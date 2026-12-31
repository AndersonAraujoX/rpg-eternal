import React, { useEffect, useRef, useState } from 'react';
import { Compass, ArrowRight, FastForward } from 'lucide-react';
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
    echoes: '120,165 240,80 280,155 120,185',
    lantern: '180,166 420,48 460,192 180,188',
    silhouette: '212,166 460,34 500,206 212,188',
    reveal: '212,164 495,18 545,218 212,190',
    recruit: '212,162 535,10 575,224 212,192',
};

const BEAM_OPACITY: Record<LaplaceDiscoveryPhase, number> = {
    echoes: 0.04,
    lantern: 0.24,
    silhouette: 0.28,
    reveal: 0.34,
    recruit: 0.38,
};

const PARTY_TRANSLATE_X: Record<LaplaceDiscoveryPhase, number> = {
    echoes: -80,
    lantern: 18,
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

    const showParty = beat.phase !== 'echoes';
    const isPartyWalking = beat.phase === 'lantern' || beat.phase === 'silhouette';
    const showPortrait = beat.phase === 'silhouette' || beat.phase === 'reveal' || beat.phase === 'recruit';
    const isRevealed = beat.phase === 'reveal' || beat.phase === 'recruit';
    const showEquations = beat.phase !== 'echoes';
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
                @keyframes laplaceLanternFlicker {
                    0%, 100% { opacity: 0.92; transform: rotate(-1.8deg); }
                    50% { opacity: 1; transform: rotate(2deg); }
                }
                @keyframes laplaceDustDrift {
                    0%, 100% { transform: translate(0px, 0px); opacity: 0.25; }
                    50% { transform: translate(6px, -5px); opacity: 0.7; }
                }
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
                .laplace-walk-1 { animation: laplaceScoutWalk 0.55s ease-in-out infinite; }
                .laplace-walk-2 { animation: laplaceScoutWalk 0.55s ease-in-out 0.18s infinite; }
                .laplace-walk-3 { animation: laplaceScoutWalk 0.55s ease-in-out 0.34s infinite; }
                .laplace-beam-sweep { transform-origin: 185px 170px; animation: laplaceLanternFlicker 2.4s ease-in-out infinite; }
                .laplace-dust { animation: laplaceDustDrift 3.2s ease-in-out infinite; }
                .laplace-compass-needle { transform-origin: center; animation: laplaceCompassTremble 1.6s ease-in-out infinite; }
                .laplace-echo-ring { transform-origin: center; animation: laplaceEchoRing 2.1s ease-out infinite; }
            `}</style>

            <div className="w-full max-w-2xl bg-stone-900 border-2 border-stone-700 rounded overflow-hidden flex flex-col">
                {/* Cabeçalho */}
                <div className="px-4 py-2.5 bg-stone-950 border-b border-stone-700 flex items-center justify-between text-xs">
                    <span className="font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
                        <Compass size={13} aria-hidden />
                        Ecos nas Galerias · Andar 20 do Limiar
                    </span>
                    <span className="text-stone-400 font-mono">
                        {beatIndex + 1} / {LAPLACE_DISCOVERY_BEATS.length}
                    </span>
                </div>

                {/* Palco SVG da Galeria de Pedra + Equipe com Lampião + Recorte RGBA de Laplace */}
                <div className="relative h-64 bg-stone-950 overflow-hidden border-b border-stone-700">
                    <svg
                        viewBox="0 0 640 240"
                        className="absolute inset-0 w-full h-full"
                        preserveAspectRatio="xMidYMid slice"
                        aria-hidden="true"
                    >
                        {/* Fundo da galeria de pedra */}
                        <rect x="0" y="0" width="640" height="240" fill="#1c1917" />
                        {/* Paredes laterais de pedra em perspectiva */}
                        <polygon points="0,0 240,42 240,186 0,240" fill="#292524" stroke="#44403c" strokeWidth="1" />
                        <polygon points="640,0 470,42 470,186 640,240" fill="#292524" stroke="#44403c" strokeWidth="1" />
                        {/* Teto abobadado e piso de pedra */}
                        <polygon points="0,0 640,0 470,42 240,42" fill="#0c0a09" stroke="#292524" strokeWidth="1" />
                        <polygon points="0,240 640,240 470,186 240,186" fill="#171412" stroke="#292524" strokeWidth="1" />
                        {/* Arcos de pedra da galeria */}
                        <path d="M120,210 L120,58 Q320,8 520,58 L520,210" fill="none" stroke="#44403c" strokeWidth="3" opacity="0.55" />
                        <path d="M210,192 L210,72 Q355,34 490,72 L490,192" fill="none" stroke="#44403c" strokeWidth="2" opacity="0.45" />

                        {/* Porta de madeira/ferro entreaberta ao fundo */}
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
                                <text x="24" y="92">Σ(x) = Δt</text>
                                <text x="38" y="118">Andar XX</text>
                                <text x="22" y="146">N ↑ · 12 passos</text>
                                <text x="518" y="96">∂ψ/∂t</text>
                                <text x="506" y="122">XX → XXIII</text>
                                <text x="520" y="148">Arco VII</text>
                            </g>
                        )}

                        {/* Clarão do lampião a óleo partindo da equipe */}
                        <polygon
                            points={BEAM_POLYGON[beat.phase]}
                            fill="#fbbf24"
                            opacity={BEAM_OPACITY[beat.phase]}
                            className={`transition-all duration-700 ${beat.phase === 'lantern' ? 'laplace-beam-sweep' : ''}`}
                        />

                        {/* Poeira suspensa iluminada pelo lampião */}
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

                        {/* Equipe de Exploradores (Era do Vapor) avançando no primeiro plano */}
                        <g
                            data-testid="laplace-party-scouts"
                            style={{
                                transform: `translateX(${PARTY_TRANSLATE_X[beat.phase]}px)`,
                                opacity: showParty ? 1 : 0,
                                transition: 'transform 700ms ease-out, opacity 500ms ease-out',
                            }}
                        >
                            {/* Explorador 3 (retaguarda — maquinista/herbalista) */}
                            <g className={isPartyWalking ? 'laplace-walk-3' : ''}>
                                <ellipse cx="44" cy="222" rx="18" ry="5" fill="#000" opacity="0.55" />
                                <path d="M32,162 L56,162 L62,218 L26,218 Z" fill="#1c1917" stroke="#57534e" strokeWidth="1" />
                                <circle cx="44" cy="148" r="11" fill="#1c1917" stroke="#57534e" strokeWidth="1" />
                                <line x1="25" y1="142" x2="29" y2="218" stroke="#78716c" strokeWidth="2.5" />
                                <circle cx="25" cy="139" r="3" fill="#d6d3d1" opacity="0.7" />
                            </g>

                            {/* Explorador 2 (meio — vigia com escudo) */}
                            <g className={isPartyWalking ? 'laplace-walk-2' : ''}>
                                <ellipse cx="92" cy="224" rx="20" ry="5" fill="#000" opacity="0.6" />
                                <path d="M77,156 L107,156 L112,220 L72,220 Z" fill="#1c1917" stroke="#78716c" strokeWidth="1.2" />
                                <circle cx="92" cy="140" r="12" fill="#1c1917" stroke="#78716c" strokeWidth="1.2" />
                                <rect x="103" y="162" width="10" height="32" rx="3" fill="#292524" stroke="#a8a29e" strokeWidth="1" />
                            </g>

                            {/* Explorador 1 (guia de mina erguendo lampião a óleo) */}
                            <g className={isPartyWalking ? 'laplace-walk-1' : ''}>
                                <ellipse cx="142" cy="226" rx="22" ry="6" fill="#000" opacity="0.65" />
                                <path d="M126,150 L158,150 L164,222 L120,222 Z" fill="#0c0a09" stroke="#a8a29e" strokeWidth="1.3" />
                                <circle cx="142" cy="133" r="13" fill="#0c0a09" stroke="#a8a29e" strokeWidth="1.3" />
                                {/* Braço erguido segurando alça do lampião a óleo */}
                                <line x1="154" y1="162" x2="176" y2="156" stroke="#a8a29e" strokeWidth="3.5" strokeLinecap="round" />
                                <path d="M174,156 Q179,149 184,156" fill="none" stroke="#d6d3d1" strokeWidth="1.5" />
                                <rect x="174" y="156" width="10" height="14" rx="2" fill="#44403c" stroke="#d6d3d1" strokeWidth="1" />
                                <ellipse cx="179" cy="163" rx="3" ry="4.5" fill="#fbbf24" />
                                <ellipse cx="179" cy="164" rx="1.5" ry="2.5" fill="#fef3c7" />
                            </g>
                        </g>
                    </svg>

                    {/* Bússola tremendo + anéis de eco na fase inicial (Era do Vapor, sem rádio) */}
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
                            <span className="text-[10px] font-mono tracking-widest text-amber-400 uppercase">
                                ECOS NOS ARCOS · BÚSSOLA INSTÁVEL...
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
