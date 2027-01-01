import { UiIcon } from '../common/UiIcon';
import React, { useState, useEffect, useRef } from 'react';
import { Square, Volume2 } from 'lucide-react';
import type { Building, Hero } from '../../engine/types';
import type { FusionLoops } from '../../hooks/useFusionLoops';
import { INITIAL_BUILDINGS } from '../../data/buildings';
import { DOCTRINES, REBIRTH_KEPT_BUILDINGS, RESET_RULES, type DoctrineId, type PortalKind } from '../../data/prestige.constants';
import { getAscensionMilestoneBonuses, getNextAscensionMilestone } from '../../engine/ascensionMilestones';
import { createRebirthVoiceCuePlayer, type RebirthVoiceCuePlayer } from '../../engine/rebirthVoiceCue';

interface PortalResetModalProps {
    isOpen: boolean;
    /** Define o checklist e o que pode ser protegido */
    kind?: PortalKind;
    title?: string;
    message?: string;
    warning?: string;
    soulsGained?: number;
    currentSouls?: number;
    voidAscensions?: number;
    extraBuildingSlots?: number;
    rewardText?: string;
    onConfirm: (preservedBuildingIds?: string[], preservedHeroId?: string, doctrineId?: DoctrineId) => void;
    onCancel: () => void;
    hasRealityAnchor?: boolean;
    hasPortalStabilizer?: boolean;
    buildings?: Building[];
    heroes?: Hero[];
    /** Presente só na Ascensão, que exige escolher uma Doutrina */
    fusionLoops?: FusionLoops;
    /** Renderiza o conteúdo embutido dentro do EternityHubModal */
    embedded?: boolean;
    isSoundOn?: boolean;
    voicePlayer?: Pick<RebirthVoiceCuePlayer, 'playCue' | 'stop' | 'setOnSpeakingChange'>;
}

export const PortalResetModal: React.FC<PortalResetModalProps> = ({
    isOpen,
    kind = 'rebirth',
    title = "ASCENDER",
    message = "Um portal para outro plano se abre diante de você.",
    warning,
    soulsGained,
    currentSouls,
    voidAscensions,
    extraBuildingSlots = 0,
    rewardText,
    onConfirm,
    onCancel,
    hasRealityAnchor = false,
    hasPortalStabilizer = false,
    buildings = [],
    heroes = [],
    fusionLoops,
    embedded = false,
    isSoundOn = true,
    voicePlayer
}) => {
    // Prédios que já ficam de pé sozinhos não gastam vaga de preservação
    const choosableBuildings = buildings.filter(b => b.level > 0 && !REBIRTH_KEPT_BUILDINGS.includes(b.id));
    const [phase, setPhase] = useState<'confirm' | 'animating' | 'done'>('confirm');
    const [portalSize, setPortalSize] = useState(0);
    const [isSpeaking, setIsSpeaking] = useState(false);

    const playerRef = useRef<Pick<RebirthVoiceCuePlayer, 'playCue' | 'stop' | 'setOnSpeakingChange'> | null>(voicePlayer ?? null);
    if (!playerRef.current) {
        playerRef.current = createRebirthVoiceCuePlayer(undefined, undefined, setIsSpeaking);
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
        return () => {
            playerRef.current?.stop();
        };
    }, []);

    const [preserveType, setPreserveType] = useState<'none' | 'buildings' | 'hero' | 'both'>('none');
    const [selectedBuildings, setSelectedBuildings] = useState<string[]>([]);
    const [selectedHero, setSelectedHero] = useState<string>('');
    const [chosenDoctrine, setChosenDoctrine] = useState<DoctrineId | null>(null);
    const protectedIds = preserveType === 'buildings' || preserveType === 'both' ? selectedBuildings : [];
    const describe = (list: Building[]) => list.map(b => `${b.name} Nv. ${b.level}`).join(', ');
    const keptBuildings = buildings.filter(b => b.level > 0 && (REBIRTH_KEPT_BUILDINGS.includes(b.id) || protectedIds.includes(b.id)));
    // Quem já está no nível inicial não perde nada
    const startLevel = (id: string) => INITIAL_BUILDINGS.find(b => b.id === id)?.level ?? 0;
    const lostBuildings = choosableBuildings.filter(b => !protectedIds.includes(b.id) && b.level > startLevel(b.id));
    const doctrineId = chosenDoctrine ?? (fusionLoops?.state.doctrine || undefined);

    // Calculate cumulative preservation slots
    const ascBonuses = getAscensionMilestoneBonuses(voidAscensions ?? 0);
    const nextMilestone = getNextAscensionMilestone(voidAscensions ?? 0);
    // A Ascensão reinicia a camada 1 inteira: proteção só vale no Renascer
    const hasAnyPreservation = kind === 'rebirth' && (hasRealityAnchor || hasPortalStabilizer || extraBuildingSlots > 0);
    const allowDualPreservation = ascBonuses.dualPreservation || (hasRealityAnchor && hasPortalStabilizer);
    const maxBuildingSlots = (hasRealityAnchor ? 2 : 0) + (hasPortalStabilizer ? 2 : 0) + Math.max(0, extraBuildingSlots);
    const maxHeroSlots = (hasRealityAnchor ? 1 : 0) + (hasPortalStabilizer ? 1 : 0);

    useEffect(() => {
        if (!isOpen) {
            setPhase('confirm');
            setPortalSize(0);
            setPreserveType('none');
            setSelectedBuildings([]);
            setSelectedHero('');
            setChosenDoctrine(null);
            playerRef.current?.stop();
        }
    }, [isOpen]);

    const handleBuildingToggle = (id: string) => {
        setSelectedBuildings(prev => {
            if (prev.includes(id)) {
                return prev.filter(x => x !== id);
            }
            if (prev.length >= maxBuildingSlots) {
                return [...prev.slice(1), id];
            }
            return [...prev, id];
        });
    };

    const handleVoiceToggle = () => {
        if (!isSoundOn) return;
        if (isSpeaking) {
            playerRef.current?.stop();
            return;
        }
        playerRef.current?.playCue(kind);
    };

    const handleReset = () => {
        if (isSoundOn) {
            playerRef.current?.playCue(kind);
        }
        setPhase('animating');
        setPortalSize(0);
        let size = 0;
        const interval = setInterval(() => {
            size += 4;
            setPortalSize(size);
            if (size >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    setPhase('done');
                    setTimeout(() => {
                        onConfirm(
                            preserveType === 'buildings' || preserveType === 'both' ? selectedBuildings : [],
                            preserveType === 'hero' || preserveType === 'both' ? selectedHero : undefined,
                            fusionLoops ? doctrineId : undefined
                        );
                        setPhase('confirm');
                        setPortalSize(0);
                    }, 600);
                }, 400);
            }
        }, 20);
    };

    if (!isOpen) return null;

    return (
        <div data-place="eternity" className={embedded ? 'w-full flex items-center justify-center tabular-nums' : 'fixed inset-0 z-[100] flex items-center justify-center bg-black/80 tabular-nums'}>
            {phase === 'confirm' && (
                <div className={embedded ? 'bg-stone-900 border border-stone-700 w-full max-w-lg mx-auto p-6 rounded text-center' : 'bg-stone-900 border-2 border-stone-700 w-full max-w-md max-h-[90vh] overflow-y-auto p-8 rounded text-center'}>
                    <h2 className="text-stone-200 text-2xl font-bold mb-2">{title}</h2>
                    <p className="text-stone-300 mb-3">{message}</p>
                    <div className="flex justify-center mb-4">
                        <button
                            type="button"
                            data-testid="portal-voice-btn"
                            onClick={handleVoiceToggle}
                            disabled={!isSoundOn}
                            title={isSoundOn ? (isSpeaking ? 'Parar voz do portal' : 'Ouvir voz do portal') : 'Som desligado'}
                            className="px-2.5 py-1 rounded text-[11px] font-bold bg-stone-800 hover:bg-stone-700 disabled:opacity-40 disabled:cursor-not-allowed text-stone-200 border border-stone-700 flex items-center gap-1.5 transition-colors"
                        >
                            {isSpeaking ? <Square size={11} aria-hidden /> : <Volume2 size={12} aria-hidden />}
                            <span>{isSpeaking ? 'Parar' : 'Ouvir Voz do Portal'}</span>
                        </button>
                    </div>

                    {(soulsGained !== undefined || rewardText) && (
                        <div className="bg-stone-900 border border-stone-700 rounded p-4 mb-4">
                            {soulsGained !== undefined && <div className="text-yellow-400 text-3xl font-bold">+{soulsGained} Almas</div>}
                            {soulsGained !== undefined && soulsGained > 0 && currentSouls !== undefined && currentSouls > 0 && (
                                <div className="text-[11px] text-emerald-400 font-semibold mt-1 tabular-nums">
                                    +{Math.round((soulsGained / currentSouls) * 100)}% sobre suas Almas atuais
                                </div>
                            )}
                            {rewardText && <div className="text-stone-200 text-xl font-bold">{rewardText}</div>}
                        </div>
                    )}

                    {kind !== 'tower' && (
                        <div
                            data-testid="portal-reset-checklist"
                            className="bg-stone-950 border border-stone-700 rounded p-3 mb-4 text-left grid grid-cols-2 gap-2 text-[11px]"
                        >
                            <div>
                                <div className="font-bold text-emerald-400 mb-1">Você mantém</div>
                                <ul className="text-stone-300 space-y-0.5">
                                    {RESET_RULES[kind].keeps.map(item => <li key={item}>• {item}</li>)}
                                </ul>
                            </div>
                            <div>
                                <div className="font-bold text-red-400 mb-1">Reinicia</div>
                                <ul className="text-stone-300 space-y-0.5">
                                    {RESET_RULES[kind].resets.map(item => <li key={item}>• {item}</li>)}
                                </ul>
                            </div>
                        </div>
                    )}

                    {kind !== 'tower' && voidAscensions !== undefined && (
                        <div className="bg-stone-950 border border-stone-700 rounded p-2.5 mb-4 text-left text-[11px]">
                            <div className="flex items-center justify-between text-stone-200 font-bold mb-1">
                                <span>Marcos de Ascensão</span>
                                <span className="font-mono text-amber-400">Ascensão {voidAscensions}</span>
                            </div>
                            {nextMilestone ? (
                                <p className="text-stone-400">
                                    Próximo ({nextMilestone.ascension}): <strong className="text-stone-200">{nextMilestone.title}</strong> — {nextMilestone.description}
                                </p>
                            ) : (
                                <p className="text-emerald-400">Todos os marcos de Ascensão estão ativos.</p>
                            )}
                        </div>
                    )}

                    {hasAnyPreservation && (
                        <div className="bg-stone-800 border border-stone-700 rounded p-4 mb-4 text-left text-sm">
                            <h3 className="text-yellow-400 font-bold mb-2 flex items-center gap-1.5">
                                
                                
                                {hasRealityAnchor && hasPortalStabilizer
                                    ? ' Ancorador + Estabilizador ativos (pesquisas da Indústria)'
                                    : hasRealityAnchor
                                        ? ' Ancorador de Realidade ativo (pesquisa da Indústria)'
                                        : ' Estabilizador de Portal ativo (pesquisa da Indústria)'
                                }
                            </h3>
                            <p className="text-stone-300 text-xs mb-3">
                                Escolha proteger edifícios ou um herói dos efeitos do reset de Rebirth:
                            </p>
                            
                            <div className="flex gap-1.5 mb-3 flex-wrap">
                                <button
                                    onClick={() => { setPreserveType('none'); setSelectedBuildings([]); setSelectedHero(''); }}
                                    className={`flex-1 py-1 px-1.5 rounded font-bold text-[10px] transition-colors ${preserveType === 'none' ? 'bg-amber-600 text-stone-950 border border-amber-500' : 'bg-stone-950 text-stone-400 border border-transparent hover:bg-stone-700'}`}
                                >
                                    Nenhum
                                </button>
                                <button
                                    onClick={() => { setPreserveType('buildings'); setSelectedHero(''); }}
                                    className={`flex-1 py-1 px-1.5 rounded font-bold text-[10px] transition-colors ${preserveType === 'buildings' ? 'bg-amber-600 text-stone-950 border border-amber-500' : 'bg-stone-950 text-stone-400 border border-transparent hover:bg-stone-700'}`}
                                >
                                    Prédios ({maxBuildingSlots})
                                </button>
                                {maxHeroSlots > 0 && (
                                    <button
                                        onClick={() => { setPreserveType('hero'); setSelectedBuildings([]); }}
                                        className={`flex-1 py-1 px-1.5 rounded font-bold text-[10px] transition-colors ${preserveType === 'hero' ? 'bg-amber-600 text-stone-950 border border-amber-500' : 'bg-stone-950 text-stone-400 border border-transparent hover:bg-stone-700'}`}
                                    >
                                        Herói ({maxHeroSlots})
                                    </button>
                                )}
                                {allowDualPreservation && maxHeroSlots > 0 && (
                                    <button
                                        data-testid="portal-preserve-both"
                                        onClick={() => setPreserveType('both')}
                                        className={`flex-1 py-1 px-1.5 rounded font-bold text-[10px] transition-colors ${preserveType === 'both' ? 'bg-amber-600 text-stone-950 border border-amber-500' : 'bg-stone-950 text-stone-400 border border-transparent hover:bg-stone-700'}`}
                                    >
                                        Prédios + Herói
                                    </button>
                                )}
                            </div>

                            {(preserveType === 'buildings' || preserveType === 'both') && (
                                <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto pr-1">
                                    {choosableBuildings.map(b => {
                                        const isSelected = selectedBuildings.includes(b.id);
                                        return (
                                            <button
                                                key={b.id}
                                                onClick={() => handleBuildingToggle(b.id)}
                                                className={`py-1 px-2 rounded text-[11px] text-left transition-colors flex items-center justify-between ${isSelected ? 'bg-stone-900 border border-stone-700 text-stone-100 font-semibold' : 'bg-stone-950 border border-stone-700 text-stone-400 hover:border-stone-600'}`}
                                            >
                                                <span className="truncate">{b.name} (Lv{b.level})</span>
                                                
                                            </button>
                                        );
                                    })}
                                    {choosableBuildings.length === 0 && (
                                        <div className="col-span-2 text-center text-xs text-stone-400 py-2">
                                            Nenhum prédio para proteger.
                                        </div>
                                    )}
                                </div>
                            )}

                            {(preserveType === 'hero' || preserveType === 'both') && (
                                <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto pr-1">
                                    {heroes.filter(h => h.unlocked).map(h => {
                                        const isSelected = selectedHero === h.id;
                                        return (
                                            <button
                                                key={h.id}
                                                onClick={() => setSelectedHero(h.id)}
                                                className={`py-1 px-2 rounded text-[11px] text-left transition-colors flex items-center gap-1.5 justify-between ${isSelected ? 'bg-stone-900 border border-stone-700 text-stone-100 font-semibold' : 'bg-stone-950 border border-stone-700 text-stone-400 hover:border-stone-600'}`}
                                            >
                                                <div className="flex items-center gap-1 min-w-0">
                                                    <UiIcon glyph={h.emoji} size={14} />
                                                    <span className="truncate">{h.name} (Lv{h.level})</span>
                                                </div>
                                                
                                            </button>
                                        );
                                    })}
                                    {heroes.filter(h => h.unlocked).length === 0 && (
                                        <div className="col-span-2 text-center text-xs text-stone-400 py-2">
                                            Nenhum herói recrutado.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {fusionLoops && (
                        <div className="bg-stone-800 border border-stone-700 rounded p-4 mb-4 text-left text-sm">
                            <h3 className="text-stone-200 font-bold mb-2 flex items-center gap-1.5">
                                Doutrina da Ascensão
                            </h3>
                            <p className="text-stone-400 text-xs mb-3">
                                Escolha a doutrina que guiará seu próximo ciclo e vale até a próxima ascensão:
                            </p>
                            <div className="space-y-2">
                                {DOCTRINES.map(doctrine => {
                                    const isSelected = doctrineId === doctrine.id;
                                    return (
                                        <button
                                            key={doctrine.id}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => setChosenDoctrine(doctrine.id)}
                                            className={`w-full text-left p-2.5 rounded border transition-colors ${isSelected
                                                ? 'bg-stone-900 border-amber-600'
                                                : 'bg-stone-950 border-stone-700 hover:border-stone-500'
                                                }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-bold text-stone-100 text-xs flex items-center gap-1.5">
                                                    <span>{doctrine.icon}</span>
                                                    <span>{doctrine.name}</span>
                                                </span>
                                                {isSelected && (
                                                    <span className="px-1.5 py-0.5 rounded bg-amber-600 text-[10px] font-bold text-stone-950">
                                                        {fusionLoops.state.doctrine === doctrine.id ? 'Ativa' : 'Escolhida'}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-[11px] text-emerald-400 mt-1">
                                                + {doctrine.boon}
                                            </div>
                                            <div className="text-[11px] text-stone-200 mt-0.5">
                                                − {doctrine.drawback}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {warning && <p className="text-red-400 text-xs mb-4">{warning}</p>}

                    {/* Os dois ciclos reiniciam a Vila; reiniciar a Torre, não */}
                    {(kind === 'ascension' || (kind === 'rebirth' && soulsGained !== undefined)) && (keptBuildings.length > 0 || lostBuildings.length > 0) && (
                        <div data-testid="portal-town-notice" className="bg-stone-950 border border-amber-600 rounded p-3 mb-4 text-left text-xs space-y-2">
                            <p className="font-bold text-stone-100">{kind === 'ascension' ? 'Ao ascender' : 'Ao renascer'}, sua Vila recomeça</p>
                            {lostBuildings.length > 0 && (
                                <p className="text-stone-300"><span className="font-bold text-red-400">Voltam ao início:</span> {describe(lostBuildings)}.</p>
                            )}
                            {keptBuildings.length > 0 && (
                                <p className="text-stone-300"><span className="font-bold text-emerald-400">Continuam de pé:</span> {describe(keptBuildings)}.</p>
                            )}
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button onClick={onCancel} className="flex-1 py-2.5 bg-stone-800 hover:bg-stone-800 text-stone-100 rounded font-bold text-sm transition-colors border border-stone-700">Cancelar</button>
                        <button onClick={handleReset} disabled={Boolean(fusionLoops) && !doctrineId} className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-stone-950 rounded font-bold text-sm transition-colors border border-amber-500">
                            Atravessar Portal
                        </button>
                    </div>
                </div>
            )}

            {phase === 'animating' && (
                <div className={`flex flex-col items-center justify-center gap-8 ${embedded ? 'py-10' : ''}`}>
                    <div className="relative flex items-center justify-center" style={{ width: 300, height: 300 }}>
                        {[120, 100, 80].map((r, i) => (
                            <div key={i} className="absolute rounded-full border-2 border-stone-600"
                                style={{
                                    width: r * (portalSize / 100) * 2,
                                    height: r * (portalSize / 100) * 2,
                                    opacity: 0.3 - i * 0.08
                                }} />
                        ))}
                        <div className="absolute rounded-full bg-stone-900 border-4 border-amber-600"
                            style={{
                                width: 130 * (portalSize / 100),
                                height: 130 * (portalSize / 100),
                            }} />
                        <div className="text-6xl z-10 transition-colors duration-300"
                            style={{ opacity: portalSize > 50 ? 1 : 0, transform: `scale(${portalSize / 100})` }}>
                            🧙
                        </div>
                    </div>
                    <div className="text-stone-200 text-xl font-bold">Cruzando o Portal...</div>
                </div>
            )}

            {phase === 'done' && (
                <div className={`text-center ${embedded ? 'py-10' : ''}`}>
                    <div className="text-stone-100 text-2xl font-bold">Sucesso!</div>
                </div>
            )}
        </div>
    );
};
