import React, { useState, useEffect } from 'react';
import { Shield, Sword, Zap, Heart, TrendingUp, Gem, Clock } from 'lucide-react';
import type { RiftState, RiftBlessing, Stats } from '../../engine/types';
import { generateBlessings } from '../../engine/rifts';
import { soundManager } from '../../engine/sound';
import type { MoralOption } from '../../engine/abyssalExpedition';
import {
    ABYSSAL_MAX_DEPTH, ABYSSAL_SCRAP_COST, ABYSSAL_WIPE_FATIGUE, ABYSSAL_WIPE_INSANITY, EXPEDITION_DAILY_LIMIT,
    MENTAL_DAMAGE_MULT, getAbyssalForecast, getRemainingEntries, type ExpeditionModes
} from '../../hooks/useExpeditionModes';

interface RiftModalProps {
    isOpen: boolean;
    onClose: () => void;
    riftState: RiftState | null;
    startRift: () => void;
    selectBlessing: (blessing: RiftBlessing) => void;
    exitRift: (success: boolean) => void;
    gameStats: any;
    /** Habilita a aba "Expedição Abissal" */
    expeditionModes?: ExpeditionModes;
}

const MENTAL_LABELS = {
    focused: { label: '🧠 Focado', color: 'text-green-300' },
    paranoid: { label: '👁️ Paranoico', color: 'text-yellow-300' },
    hysterical: { label: '😱 Histérico', color: 'text-red-400' }
} as const;

const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

const describeMoralOption = (o: MoralOption): string => [
    o.sanityImpact !== 0 && `Sanidade ${signed(o.sanityImpact)}`,
    o.hpImpact !== 0 && `Vida ${signed(o.hpImpact)}`,
    `Sucata +${o.scrapsReward}`,
    `Moral ${signed(o.moralShift)}`
].filter(Boolean).join(' · ');

const Meter: React.FC<{ label: string; value: number; max: number; color: string }> = ({ label, value, max, color }) => (
    <div>
        <div className="flex justify-between text-[11px] text-slate-400"><span>{label}</span><span>{Math.ceil(value)}/{max}</span></div>
        <div className="h-1.5 bg-slate-700 rounded overflow-hidden">
            <div className={`h-full ${color}`} style={{ width: `${(value / max) * 100}%` }} />
        </div>
    </div>
);

const AbyssalPanel: React.FC<{ modes: ExpeditionModes }> = ({ modes }) => {
    const { abyssal: run, lastReport } = modes.state;

    if (!run) {
        const remaining = getRemainingEntries(modes.state, 'abyssal');
        return (
            <div className="text-center space-y-4 max-w-xl">
                <h3 className="text-2xl font-semibold text-white">Expedição Abissal</h3>
                <p className="text-slate-400">
                    Até quatro heróis em combate descem por {ABYSSAL_MAX_DEPTH} andares de dilemas e anomalias.
                    Sanidade baixa aumenta o dano sofrido, e o saque só é pago na saída.
                </p>
                <ul className="text-sm text-slate-400 text-left list-disc pl-5">
                    <li>Evacuar após o guardião: 100% do saque.</li>
                    <li>Recuar no meio do andar: metade do saque.</li>
                    <li>Equipe derrotada: 30% da sucata, +{ABYSSAL_WIPE_FATIGUE} de fadiga e +{ABYSSAL_WIPE_INSANITY} de insanidade.</li>
                </ul>
                {lastReport?.mode === 'abyssal' && (
                    <div className="bg-slate-800/60 border border-white/10 rounded p-3 text-sm text-slate-200">
                        {lastReport.message} Sucata +{lastReport.scraps} · Fragmentos de Fenda +{lastReport.riftFragments}
                    </div>
                )}
                <button
                    onClick={modes.startAbyssal}
                    disabled={remaining <= 0}
                    className="px-6 py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg font-bold"
                >
                    Descer ao Abismo ({ABYSSAL_SCRAP_COST} Sucata)
                </button>
                <p className="text-xs text-slate-500">Entradas hoje: {remaining}/{EXPEDITION_DAILY_LIMIT}</p>
            </div>
        );
    }

    const node = run.nodes.find(n => n.id === run.currentNodeId);
    const forecast = node && getAbyssalForecast(node, run.currentDepth, run.moralCompass);
    const moral = node?.moralChoice;

    return (
        <div className="w-full space-y-4">
            <div className="flex flex-wrap justify-between gap-2 bg-slate-800/50 p-3 rounded-lg border border-white/5 text-sm text-slate-300">
                <span className="font-bold text-purple-300">Andar {run.currentDepth}/{ABYSSAL_MAX_DEPTH}</span>
                <span>🔩 Sucata reunida: {run.collectedScraps}</span>
                <span>⚖️ Moral: {signed(run.moralCompass)}</span>
                {run.moralCompass >= 50 && <span className="text-green-300">Luz Benevolente: +20% de cura no descanso</span>}
                {run.moralCompass <= -50 && <span className="text-red-300">Sombra Pragmática: -15% de dano do guardião</span>}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {run.party.map(m => (
                    <div key={m.id} className={`bg-slate-800/60 border border-white/10 rounded p-3 space-y-1 ${m.hp <= 0 ? 'opacity-40' : ''}`}>
                        <div className="text-sm font-bold text-white truncate">{m.name}</div>
                        <div className={`text-xs ${MENTAL_LABELS[m.mentalState].color}`}>
                            {m.hp <= 0 ? '💀 Caído' : MENTAL_LABELS[m.mentalState].label}
                            {m.hp > 0 && m.mentalState !== 'focused' && ` (dano x${MENTAL_DAMAGE_MULT[m.mentalState]})`}
                        </div>
                        <Meter label="Vida" value={m.hp} max={m.maxHp} color="bg-red-500" />
                        <Meter label="Sanidade" value={m.sanity} max={m.maxSanity} color="bg-cyan-500" />
                    </div>
                ))}
            </div>

            {node && forecast ? (
                <div className="bg-slate-800/40 border border-purple-500/30 rounded-lg p-4 space-y-3">
                    <h3 className="text-lg font-bold text-purple-200">{node.title}</h3>
                    <p className="text-sm text-slate-400">{moral ? moral.scenario : node.description}</p>
                    {moral ? (
                        <div className="grid md:grid-cols-2 gap-3">
                            {(['optionA', 'optionB'] as const).map(key => (
                                <button
                                    key={key}
                                    onClick={() => modes.chooseMoral(node.id, key)}
                                    className="text-left p-3 rounded border border-white/10 bg-slate-800 hover:bg-slate-700 space-y-1"
                                >
                                    <div className="font-bold text-white">{moral[key].label}</div>
                                    <div className="text-xs text-slate-400">{moral[key].description}</div>
                                    <div className="text-xs text-yellow-200">{describeMoralOption(moral[key])}</div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <>
                            <p className="text-xs text-yellow-200">
                                {[
                                    forecast.damage > 0 && `Dano por herói ~${forecast.damage}`,
                                    forecast.heal > 0 && `Vida +${forecast.heal}`,
                                    `Sanidade ${signed(forecast.sanity)}`,
                                    forecast.scraps > 0 && `Sucata +${forecast.scraps}`
                                ].filter(Boolean).join(' · ')}
                            </p>
                            <button onClick={() => modes.advanceAbyssal(node.id)} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded font-bold">
                                {node.type === 'liminal_boss' ? 'Enfrentar Guardião' : node.type === 'rest_haven' ? 'Descansar' : 'Avançar'}
                            </button>
                        </>
                    )}
                    <button onClick={modes.retreatAbyssal} className="block px-3 py-1 bg-red-900/30 hover:bg-red-900/50 text-red-200 rounded text-sm border border-red-500/30">
                        Recuar (perde metade do saque)
                    </button>
                </div>
            ) : (
                <div className="bg-slate-800/40 border border-green-500/30 rounded-lg p-4 space-y-3 text-center">
                    <h3 className="text-lg font-bold text-green-200">Guardião vencido! O andar está livre.</h3>
                    <div className="flex justify-center gap-3">
                        {run.currentDepth < ABYSSAL_MAX_DEPTH && (
                            <button onClick={() => modes.descendAbyssal(run.currentDepth)} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded font-bold">
                                Descer ao Andar {run.currentDepth + 1}
                            </button>
                        )}
                        <button onClick={modes.concludeAbyssal} className="px-4 py-2 bg-green-700 hover:bg-green-600 text-white rounded font-bold">
                            Concluir e Evacuar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export const RiftModal: React.FC<RiftModalProps> = ({
    isOpen, onClose, riftState, startRift, selectBlessing, exitRift, gameStats, expeditionModes
}) => {
    const [blessingOptions, setBlessingOptions] = useState<RiftBlessing[]>([]);
    const [tab, setTab] = useState<'rift' | 'abyssal'>('rift');

    // Generate blessings when entering a new floor (if active and options empty)
    useEffect(() => {
        if (isOpen && riftState?.active && blessingOptions.length === 0) {
            setBlessingOptions(generateBlessings(riftState.floor));
        }
    }, [isOpen, riftState, blessingOptions.length]);

    // Clear options when floor changes
    useEffect(() => {
        if (riftState?.floor) {
            // If we just selected one, options should be cleared to regenerate for NEXT floor? 
            // Actually, `selectBlessing` increments floor. 
            // So if floor changes, we should clear current options to trigger regeneration.
            setBlessingOptions([]);
        }
    }, [riftState?.floor]);


    if (!isOpen) return null;

    const handleStart = () => {
        soundManager.playLevelUp(); // Start sound
        startRift();
    };

    const handleSelect = (b: RiftBlessing) => {
        soundManager.playLevelUp(); // Divine sound
        selectBlessing(b);
    };

    const handleExit = () => {
        soundManager.playAttack(); // Click sound substitution
        exitRift(false); // Retreat
        onClose();
    };

    // calculate total gathered stats from blessings for display
    const aggregatedStats: Partial<Stats> = {
        attack: 0, defense: 0, hp: 0, magic: 0, speed: 0
    };

    // This is just a visual estimation, applying effects to a dummy object
    if (riftState) {
        let dummyStats: any = { attack: 0, defense: 0, hp: 0, magic: 0, speed: 0 };
        riftState.blessings.forEach(b => {
            dummyStats = b.effect(dummyStats);
        });
        aggregatedStats.attack = dummyStats.attack;
        aggregatedStats.defense = dummyStats.defense;
        aggregatedStats.hp = dummyStats.hp;
        aggregatedStats.magic = dummyStats.magic;
        aggregatedStats.speed = dummyStats.speed;
    }

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-slate-900 border border-purple-500/30 rounded-xl p-8 max-w-4xl w-full mx-4 shadow-[0_0_50px_rgba(168,85,247,0.2)] relative min-h-[600px] max-h-[95vh] overflow-y-auto flex flex-col">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white"
                >
                    ✕
                </button>

                <div className="flex items-center gap-3 mb-2">
                    <Clock className="w-8 h-8 text-purple-400" />
                    <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-300">
                        Temporal Anomalies
                    </h2>
                </div>
                <p className="text-slate-400 mb-6 italic border-b border-white/10 pb-4">
                    The fabric of time is weak here. Step into the rift to claim power from other timelines.
                </p>

                {expeditionModes && (
                    <div role="tablist" className="flex gap-2 mb-4">
                        {([['rift', '⏳ Fenda Temporal'], ['abyssal', '🌀 Expedição Abissal']] as const).map(([id, label]) => (
                            <button
                                key={id}
                                role="tab"
                                aria-selected={tab === id}
                                onClick={() => setTab(id)}
                                className={`px-4 py-2 rounded text-sm font-bold ${tab === id ? 'bg-purple-700 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                )}

                {/* MAIN CONTENT */}
                <div className="flex-1 flex flex-col items-center justify-center">

                    {expeditionModes && tab === 'abyssal' ? (
                        <AbyssalPanel modes={expeditionModes} />
                    ) : !riftState?.active ? (
                        // LOBBY
                        <div className="text-center space-y-8 animate-in fade-in zoom-in duration-300">
                            <div className="p-6 bg-purple-500/10 rounded-full border-2 border-dashed border-purple-500/30 animate-spin-slow">
                                <Gem className="w-24 h-24 text-purple-400" />
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-2xl font-semibold text-white">Enter the Rift</h3>
                                <p className="text-slate-400 max-w-md mx-auto">
                                    Enemies scale indefinitely. Choose blessings after every floor.
                                    How deep can you go?
                                </p>
                                <div className="flex justify-center gap-8 text-sm text-slate-500">
                                    <div className="flex items-center gap-2">
                                        <TrendingUp className="w-4 h-4" />
                                        <span>Highest Floor: <span className="text-white">{gameStats?.highestRiftFloor || 0}</span></span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleStart}
                                className="px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold text-lg shadow-lg shadow-purple-900/50 hover:scale-105 transition-all flex items-center gap-3 mx-auto"
                            >
                                <Zap className="w-5 h-5 fill-current" />
                                Stabilize Rift (Start Run)
                            </button>
                        </div>
                    ) : (
                        // IN RIFT
                        <div className="w-full h-full flex flex-col">
                            {/* STATUS BAR */}
                            <div className="flex justify-between items-center bg-slate-800/50 p-4 rounded-lg mb-8 border border-white/5">
                                <div className="flex items-center gap-6">
                                    <div className="text-2xl font-bold text-purple-300">
                                        Floor {riftState.floor}
                                    </div>
                                    <div className="flex gap-4 text-sm text-slate-300">
                                        <span className="flex items-center gap-1"><Sword size={14} className="text-red-400" /> +{Math.round(aggregatedStats.attack || 0)}</span>
                                        <span className="flex items-center gap-1"><Heart size={14} className="text-green-400" /> +{Math.round(aggregatedStats.hp || 0)}</span>
                                        <span className="flex items-center gap-1"><Shield size={14} className="text-blue-400" /> +{Math.round(aggregatedStats.defense || 0)}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={handleExit}
                                    className="px-3 py-1 bg-red-900/30 hover:bg-red-900/50 text-red-200 rounded text-sm border border-red-500/30"
                                >
                                    Retreat
                                </button>
                            </div>

                            {/* BLESSING SELECTION */}
                            <div className="flex-1 flex flex-col justify-center">
                                <h3 className="text-xl text-center text-purple-200 mb-8 font-serif">
                                    Choose a Timeline Blessing
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {blessingOptions.map((blessing) => (
                                        <button
                                            key={blessing.id}
                                            onClick={() => handleSelect(blessing)}
                                            className={`
                                                group relative p-6 rounded-xl border transition-all duration-300 text-left
                                                hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(168,85,247,0.15)]
                                                flex flex-col gap-4
                                                ${blessing.rarity === 'legendary' ? 'bg-orange-900/20 border-orange-500/50 hover:bg-orange-900/30' :
                                                    blessing.rarity === 'rare' ? 'bg-blue-900/20 border-blue-500/50 hover:bg-blue-900/30' :
                                                        'bg-slate-800/50 border-white/10 hover:bg-slate-800'}
                                            `}
                                        >
                                            <div className="flex justify-between items-start">
                                                <span className="text-3xl">{blessing.icon}</span>
                                                <span className={`
                                                    text-xs uppercase tracking-wider font-bold px-2 py-1 rounded
                                                    ${blessing.rarity === 'legendary' ? 'bg-orange-500/20 text-orange-300' :
                                                        blessing.rarity === 'rare' ? 'bg-blue-500/20 text-blue-300' :
                                                            'bg-slate-700 text-slate-400'}
                                                `}>
                                                    {blessing.rarity}
                                                </span>
                                            </div>

                                            <div>
                                                <h4 className={`text-lg font-bold mb-1 ${blessing.rarity === 'legendary' ? 'text-orange-200' :
                                                    blessing.rarity === 'rare' ? 'text-blue-200' :
                                                        'text-slate-200'
                                                    }`}>
                                                    {blessing.name}
                                                </h4>
                                                <p className="text-sm text-slate-400 group-hover:text-slate-300">
                                                    {blessing.description}
                                                </p>
                                            </div>

                                            {/* Glow effect on hover */}
                                            <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                        </button>
                                    ))}
                                </div>
                            </div>

                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
