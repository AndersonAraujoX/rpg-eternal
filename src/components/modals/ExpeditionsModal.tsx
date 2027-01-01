import { resourceLabel } from '../../utils/labels';
import React from 'react';
import { Share2, Clock, Trophy, Map, X, Shield, Lock, AlertCircle } from 'lucide-react';
import type { Expedition, Hero } from '../../engine/types';
import {
    getAvailableExpeditionHeroes,
    getEffectiveExpeditionDuration,
    getUnifiedExpeditionCatalog
} from '../../engine/expeditions';

export interface ExpeditionsAssignedPet {
    name: string;
    emoji?: string;
    rarity?: string;
    chimera?: boolean;
}

export interface ExpeditionsPanelProps {
    activeExpeditions: Expedition[];
    heroes: Hero[];
    startExpedition: (exp: Expedition, heroIds: string[]) => void;
    startGuildExpedition?: (exp: Expedition) => void;
    hasGuild?: boolean;
    onGoToGuildOverview?: () => void;
    assignedPet?: ExpeditionsAssignedPet;
    globalModifiers?: { layer6?: { expeditionTimeReduction?: number } };
    /** Speed reduction from M.E.G. tech (e.g. 0.20 at Floor 72+). */
    guildExpeditionSpeedup?: number;
    /** Posto de trabalho das Expedições */
    children?: React.ReactNode;
}

const formatDurationLabel = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hours > 0) {
        return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
    }
    return secs > 0 ? `${minutes}m ${secs}s` : `${minutes}m`;
};

export const ExpeditionsPanel: React.FC<ExpeditionsPanelProps> = ({
    activeExpeditions,
    heroes,
    startExpedition,
    startGuildExpedition,
    hasGuild = false,
    onGoToGuildOverview,
    assignedPet,
    globalModifiers,
    guildExpeditionSpeedup = 0,
    children
}) => {
    const [now, setNow] = React.useState(() => Date.now());
    const [feedbackMessage, setFeedbackMessage] = React.useState<string | null>(null);

    React.useEffect(() => {
        setNow(Date.now());
        const interval = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(interval);
    }, []);

    const catalog = getUnifiedExpeditionCatalog(hasGuild);
    const idleHeroes = getAvailableExpeditionHeroes(heroes);
    const fieldReduction = globalModifiers?.layer6?.expeditionTimeReduction || 0;
    const guildReduction = Math.min(0.9, Math.max(0, guildExpeditionSpeedup));

    const handleStart = (exp: Expedition, isGuild: boolean) => {
        const available = getAvailableExpeditionHeroes(heroes);
        if (available.length === 0) {
            setFeedbackMessage('Sem heróis disponíveis! Libere heróis de combate, mina ou ofício, ou recrute mais.');
            return;
        }

        setFeedbackMessage(null);
        const teamIds = available.slice(0, 3).map(h => h.id);
        if (isGuild) {
            if (startGuildExpedition) {
                startGuildExpedition({ ...exp, heroIds: teamIds });
            } else {
                startExpedition(exp, teamIds);
            }
            return;
        }
        startExpedition(exp, teamIds);
    };

    const renderExpeditionCard = (exp: Expedition, isGuild: boolean) => {
        const active = activeExpeditions.find(e => e.id === exp.id);
        const reduction = isGuild ? guildReduction : fieldReduction;
        const effectiveDuration = active
            ? getEffectiveExpeditionDuration(active.duration, isGuild ? 0 : fieldReduction)
            : getEffectiveExpeditionDuration(exp.duration, reduction);
        const progress = active
            ? Math.min(100, Math.max(0, ((now - (active.startTime || 0)) / (effectiveDuration * 1000)) * 100))
            : 0;
        const timeLeft = active
            ? Math.max(0, (effectiveDuration * 1000) - (now - (active.startTime || 0)))
            : 0;
        const reductionPct = Math.round(reduction * 100);
        const guildLocked = isGuild && catalog.guildLocked;

        return (
            <div
                key={exp.id}
                className="bg-stone-800 border border-stone-700 rounded p-4 hover:border-stone-500 transition-colors"
            >
                <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                    <div>
                        <h4 className="text-base font-bold text-stone-100 flex items-center gap-2">
                            {exp.name}
                            {reductionPct > 0 && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-emerald-400 font-medium tabular-nums">
                                    -{reductionPct}% {isGuild ? 'M.E.G.' : 'Tempo'}
                                </span>
                            )}
                        </h4>
                        <p className="text-stone-400 text-sm">{exp.description}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs bg-stone-900 px-2 py-1 rounded border border-stone-700 tabular-nums">
                        <Clock className="w-3 h-3 text-stone-300" aria-hidden />
                        <span>{formatDurationLabel(effectiveDuration)}</span>
                        <span className="text-stone-500">|</span>
                        <Share2 className="w-3 h-3 text-red-400" aria-hidden />
                        <span>Dif {exp.difficulty}</span>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                        {exp.rewards.map((r, i) => (
                            <span
                                key={i}
                                className="text-xs px-2 py-1 bg-stone-900 rounded text-stone-300 border border-stone-700 tabular-nums"
                            >
                                {resourceLabel(r.type)}: {r.min}-{r.max}
                            </span>
                        ))}
                    </div>

                    {active ? (
                        <div className="space-y-1.5">
                            <div className="flex justify-between text-xs text-stone-300 tabular-nums">
                                <span>Em Progresso...</span>
                                <span>{Math.ceil(timeLeft / 1000)}s restantes</span>
                            </div>
                            <div className="h-2 bg-stone-900 rounded overflow-hidden border border-stone-700">
                                <div
                                    className="h-full bg-amber-600 transition-all duration-1000"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    ) : guildLocked ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-900 border border-stone-700 rounded px-3 py-2 text-xs text-stone-400">
                            <span className="flex items-center gap-1.5">
                                <Lock className="w-3.5 h-3.5 text-amber-500" aria-hidden />
                                Funde uma guilda para liberar expedições de guilda.
                            </span>
                            {onGoToGuildOverview && (
                                <button
                                    type="button"
                                    onClick={onGoToGuildOverview}
                                    className="text-amber-400 hover:text-amber-300 font-semibold underline"
                                >
                                    Ir para Sede
                                </button>
                            )}
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => handleStart(exp, isGuild)}
                            className="w-full py-2 bg-amber-600 hover:bg-amber-500 rounded text-stone-950 font-semibold transition-colors text-sm flex items-center justify-center gap-2"
                        >
                            {isGuild ? <Shield className="w-4 h-4" aria-hidden /> : <Trophy className="w-4 h-4" aria-hidden />}
                            {isGuild ? 'Enviar Esquadrão da Guilda' : 'Enviar Heróis'}
                        </button>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-5 tabular-nums">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-700 pb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-stone-950 rounded border border-stone-700">
                        <Map className="w-5 h-5 text-amber-400" aria-hidden />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-stone-100">
                            Central de Expedições
                        </h3>
                        <p className="text-stone-400 text-xs">
                            Envie heróis livres em patrulhas de campo ou jornadas da guilda ({idleHeroes.length} disponíveis).
                        </p>
                    </div>
                </div>
                {assignedPet && (
                    <div className="bg-stone-950 px-3 py-1.5 rounded border border-stone-700 flex flex-col items-center min-w-[150px] justify-center">
                        <span className="text-[10px] text-stone-400 font-bold">Pet Assistente</span>
                        <span className="text-xs font-bold text-stone-100 flex items-center gap-1 mt-0.5">
                            {assignedPet.emoji} {assignedPet.name}
                        </span>
                        <span className="text-[10px] text-emerald-400 font-semibold mt-0.5">
                            {assignedPet.rarity === 'chimera' || assignedPet.chimera
                                ? '-30% tempo & +Saques'
                                : assignedPet.rarity === 'legendary'
                                    ? '-15% tempo & +Saques'
                                    : 'Sem bônus (Comum/Raro/Épico)'}
                        </span>
                    </div>
                )}
            </div>

            {feedbackMessage && (
                <div
                    role="alert"
                    className="flex items-center gap-2 bg-red-950 border border-red-800 text-red-200 text-sm px-3 py-2 rounded"
                >
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden />
                    <span>{feedbackMessage}</span>
                </div>
            )}

            {children}

            <section className="space-y-3" aria-labelledby="expeditions-field-heading">
                <h4 id="expeditions-field-heading" className="text-sm font-bold text-stone-200 uppercase tracking-wide flex items-center gap-2">
                    <Map className="w-4 h-4 text-amber-400" aria-hidden />
                    Patrulhas & Campo
                </h4>
                <div className="grid gap-3">
                    {catalog.field.map(exp => renderExpeditionCard(exp, false))}
                </div>
            </section>

            <section className="space-y-3 pt-2 border-t border-stone-800" aria-labelledby="expeditions-guild-heading">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 id="expeditions-guild-heading" className="text-sm font-bold text-stone-200 uppercase tracking-wide flex items-center gap-2">
                        <Shield className="w-4 h-4 text-emerald-400" aria-hidden />
                        Expedições da Guilda
                    </h4>
                    {guildReduction > 0 && (
                        <span className="text-[11px] text-emerald-400 font-semibold tabular-nums">
                            Bônus M.E.G. ativo: -{Math.round(guildReduction * 100)}% duração
                        </span>
                    )}
                </div>
                <div className="grid gap-3">
                    {catalog.guild.map(exp => renderExpeditionCard(exp, true))}
                </div>
            </section>
        </div>
    );
};

interface ExpeditionsModalProps extends ExpeditionsPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export const ExpeditionsModal: React.FC<ExpeditionsModalProps> = ({
    isOpen,
    onClose,
    ...panelProps
}) => {
    if (!isOpen) return null;

    return (
        <div data-place="wilds" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 rounded p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-stone-400 hover:text-stone-100 transition-colors"
                    aria-label="Fechar"
                >
                    <X size={16} aria-hidden />
                </button>
                <ExpeditionsPanel {...panelProps} />
            </div>
        </div>
    );
};
