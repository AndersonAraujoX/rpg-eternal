import React, { useEffect, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import mysteriousEntityImg from '../assets/npc/mysterious_entity.webp';
import mysteriousEntitySpeakingImg from '../assets/npc/mysterious_entity_speaking.webp';
import { getNextAscensionMilestone } from '../engine/ascensionMilestones';
import {
    MYSTERIOUS_ENTITY_NAME,
    MYSTERIOUS_ENTITY_ROLE,
    getMysteriousEntityDialogue,
    getMysteriousEntityStage,
    type MysteriousEntityContext,
} from '../engine/mysteriousEntity';
import {
    createMysteriousEntityVoiceCuePlayer,
    type MysteriousEntityVoiceCuePlayer,
} from '../engine/mysteriousEntityVoiceCue';

export interface MysteriousEntityPanelProps {
    ascensions: number;
    context?: MysteriousEntityContext;
    isSoundOn?: boolean;
    voicePlayer?: Pick<MysteriousEntityVoiceCuePlayer, 'playCue' | 'stop' | 'setOnSpeakingChange'>;
}

const normalizeAsc = (value: number): number =>
    typeof value === 'number' && Number.isFinite(value) && value > 0
        ? Math.floor(value)
        : 0;

const TALK_FRAME_INTERVAL_MS = 180;

export const MysteriousEntityPanel: React.FC<MysteriousEntityPanelProps> = ({
    ascensions,
    context = 'ascension',
    isSoundOn = true,
    voicePlayer,
}) => {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [talkFrame, setTalkFrame] = useState(false);

    const playerRef = useRef<Pick<
        MysteriousEntityVoiceCuePlayer,
        'playCue' | 'stop' | 'setOnSpeakingChange'
    > | null>(voicePlayer ?? null);
    if (!playerRef.current) {
        playerRef.current = createMysteriousEntityVoiceCuePlayer(undefined, undefined, setIsSpeaking);
    }

    useEffect(() => {
        if (voicePlayer) {
            playerRef.current = voicePlayer;
        }
        playerRef.current?.setOnSpeakingChange(setIsSpeaking);
        return () => {
            playerRef.current?.setOnSpeakingChange(undefined);
        };
    }, [voicePlayer]);

    useEffect(() => {
        if (!isSoundOn) {
            playerRef.current?.stop();
        }
    }, [isSoundOn]);

    useEffect(() => {
        if (!isSpeaking) {
            setTalkFrame(false);
            return;
        }
        setTalkFrame(true);
        const id = setInterval(() => {
            setTalkFrame((prev) => !prev);
        }, TALK_FRAME_INTERVAL_MS);
        return () => clearInterval(id);
    }, [isSpeaking]);

    useEffect(() => {
        return () => {
            playerRef.current?.stop();
        };
    }, []);

    const safeAsc = normalizeAsc(ascensions);
    const stage = getMysteriousEntityStage(safeAsc);
    const dialogue = getMysteriousEntityDialogue(safeAsc, context);
    const nextMilestone = getNextAscensionMilestone(safeAsc);

    const handleVoiceToggle = () => {
        if (!isSoundOn) return;
        if (isSpeaking) {
            playerRef.current?.stop();
            return;
        }
        playerRef.current?.playCue(stage.id, context);
    };

    const portraitSrc = isSpeaking && talkFrame ? mysteriousEntitySpeakingImg : mysteriousEntityImg;

    return (
        <div
            data-testid="mysterious-entity-panel"
            data-speaking={isSpeaking ? 'true' : 'false'}
            className={`bg-stone-950 border ${isSpeaking ? 'border-amber-600' : 'border-stone-700'} rounded p-3.5 flex flex-col sm:flex-row gap-3.5 items-center sm:items-start tabular-nums transition-colors`}
        >
            <img
                src={portraitSrc}
                alt={MYSTERIOUS_ENTITY_NAME}
                data-testid="mysterious-entity-portrait"
                className={`w-20 h-20 rounded border ${isSpeaking ? 'border-amber-500' : 'border-amber-700/70'} object-cover object-top shrink-0 bg-stone-900 transition-colors select-none`}
            />
            <div className="flex-1 min-w-0 space-y-1.5 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h4 className="text-sm font-bold text-stone-100">{MYSTERIOUS_ENTITY_NAME}</h4>
                    <span
                        data-testid="mysterious-entity-stage"
                        className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-amber-400"
                    >
                        {stage.title}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-stone-300">
                        Asc. {safeAsc}
                    </span>
                    {isSpeaking && (
                        <span
                            data-testid="mysterious-entity-speaking-badge"
                            className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-900 border border-amber-600 text-amber-300"
                        >
                            Falando
                        </span>
                    )}
                    <button
                        type="button"
                        data-testid="mysterious-entity-voice-btn"
                        onClick={handleVoiceToggle}
                        disabled={!isSoundOn}
                        title={isSoundOn ? (isSpeaking ? 'Silenciar voz' : 'Ouvir voz da Entidade') : 'Som desligado'}
                        className="ml-auto px-2 py-0.5 rounded text-[11px] font-bold bg-stone-900 hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed text-stone-200 border border-stone-700 flex items-center gap-1 transition-colors"
                    >
                        {isSpeaking ? <Square size={11} aria-hidden /> : <Volume2 size={12} aria-hidden />}
                        <span>{isSpeaking ? 'Parar' : 'Ouvir'}</span>
                    </button>
                </div>
                <p className="text-[11px] text-stone-400">{MYSTERIOUS_ENTITY_ROLE}</p>
                <p
                    data-testid="mysterious-entity-dialogue"
                    className="text-xs text-stone-200 leading-relaxed italic border-l-2 border-amber-700/60 pl-2.5 text-left"
                >
                    “{dialogue}”
                </p>
                <div
                    data-testid="mysterious-entity-next-seal"
                    className="text-[11px] text-stone-400 pt-0.5"
                >
                    {nextMilestone ? (
                        <>
                            Próximo marco: <strong className="text-amber-400">Asc. {nextMilestone.ascension} — {nextMilestone.title}</strong>
                        </>
                    ) : (
                        <strong className="text-emerald-400">Todos os selos de Ascensão foram despertados.</strong>
                    )}
                </div>
            </div>
        </div>
    );
};
