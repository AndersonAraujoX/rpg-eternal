import { rarityLabel } from '../../utils/labels';
import { UiIcon } from '../common/UiIcon';
import { CARD_FUSION_COST } from '../../engine/factoryBonuses';
import React, { useState, useEffect } from 'react';
import { Zap, TrendingUp, Gem, Clock, X, Layers } from 'lucide-react';
import type { MonsterCard, RiftState, RiftBlessing, RiftEventOption } from '../../engine/types';
import { generateBlessings, getCardDeckRiftSummary, getRiftEventForFloor } from '../../engine/rifts';
import type { PlanetaryExpedition } from '../../engine/roguelike';
import { formatBridgePercent, type CollectionBridgeBonuses } from '../../engine/collectionBridges';
import { getRiftFoe } from '../../engine/riftRun';
import { formatNumber } from '../../utils';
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
    /** Efeitos e sinergia de cartas absorvidos do antigo CardBattleModal */
    cards?: MonsterCard[];
    industryInventory?: Record<string, number>;
    mechanizedCardsFused?: boolean;
    fuseMechanizedCards?: () => void;
    collectionBonus?: Partial<CollectionBridgeBonuses>;
    /** Resolve dilemas migrados do antigo RoguelikeModal a cada 3 andares */
    resolveRiftEvent?: (option: RiftEventOption) => void;
    /** Contexto opcional quando aberto via expedição planetária da Galáxia */
    planetaryExpedition?: PlanetaryExpedition | null;
    riftFragments?: number;
}

const MENTAL_LABELS = {
    focused: { label: 'Focado', color: 'text-emerald-400' },
    paranoid: { label: 'Paranoico', color: 'text-yellow-400' },
    hysterical: { label: 'Histérico', color: 'text-red-400' }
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
        <div className="flex justify-between text-[11px] text-stone-400"><span>{label}</span><span>{Math.ceil(value)}/{max}</span></div>
        <div className="h-1.5 bg-stone-700 rounded overflow-hidden">
            <div className={`h-full ${color}`} style={{ width: `${(value / max) * 100}%` }} />
        </div>
    </div>
);

const AbyssalPanel: React.FC<{ modes: ExpeditionModes }> = ({ modes }) => {
    const { abyssal: run, lastReport } = modes.state;

    if (!run) {
        const remaining = getRemainingEntries(modes.state);
        return (
            <div className="text-center space-y-4 max-w-xl">
                <h3 className="text-2xl font-semibold text-stone-100">Expedição Abissal</h3>
                <p className="text-stone-400">
                    Até quatro heróis em combate descem por {ABYSSAL_MAX_DEPTH} andares de dilemas e anomalias.
                    Sanidade baixa aumenta o dano sofrido, e o saque só é pago na saída.
                </p>
                <ul className="text-sm text-stone-400 text-left list-disc pl-5">
                    <li>Evacuar após o guardião: 100% do saque.</li>
                    <li>Recuar no meio do andar: metade do saque.</li>
                    <li>Equipe derrotada: 30% da sucata, +{ABYSSAL_WIPE_FATIGUE} de fadiga e +{ABYSSAL_WIPE_INSANITY} de insanidade.</li>
                </ul>
                {lastReport && (
                    <div className="bg-stone-800 border border-stone-700 rounded p-3 text-sm text-stone-200">
                        {lastReport.message} Sucata +{lastReport.scraps} · Fragmentos de Fenda +{lastReport.riftFragments}
                    </div>
                )}
                <button
                    onClick={modes.startAbyssal}
                    disabled={remaining <= 0}
                    className="px-6 py-3 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-stone-950 rounded font-bold"
                >
                    Descer ao Abismo ({ABYSSAL_SCRAP_COST} Sucata)
                </button>
                <p className="text-xs text-stone-400">Entradas hoje: {remaining}/{EXPEDITION_DAILY_LIMIT}</p>
            </div>
        );
    }

    const node = run.nodes.find(n => n.id === run.currentNodeId);
    const forecast = node && getAbyssalForecast(node, run.currentDepth, run.moralCompass);
    const moral = node?.moralChoice;

    return (
        <div className="w-full space-y-4">
            <div className="flex flex-wrap justify-between gap-2 bg-stone-800 p-3 rounded border border-stone-700 text-sm text-stone-300">
                <span className="font-bold text-stone-200">Andar {run.currentDepth}/{ABYSSAL_MAX_DEPTH}</span>
                <span>Sucata reunida: {run.collectedScraps}</span>
                <span>Moral: {signed(run.moralCompass)}</span>
                {run.moralCompass >= 50 && <span className="text-emerald-400">Luz Benevolente: +20% de cura no descanso</span>}
                {run.moralCompass <= -50 && <span className="text-red-400">Sombra Pragmática: -15% de dano do guardião</span>}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {run.party.map(m => (
                    <div key={m.id} className={`bg-stone-800 border border-stone-700 rounded p-3 space-y-1 ${m.hp <= 0 ? 'opacity-40' : ''}`}>
                        <div className="text-sm font-bold text-stone-100 truncate">{m.name}</div>
                        <div className={`text-xs ${MENTAL_LABELS[m.mentalState].color}`}>
                            {m.hp <= 0 ? 'Caído' : MENTAL_LABELS[m.mentalState].label}
                            {m.hp > 0 && m.mentalState !== 'focused' && ` (dano x${MENTAL_DAMAGE_MULT[m.mentalState]})`}
                        </div>
                        <Meter label="Vida" value={m.hp} max={m.maxHp} color="bg-red-500" />
                        <Meter label="Sanidade" value={m.sanity} max={m.maxSanity} color="bg-amber-600" />
                    </div>
                ))}
            </div>

            {node && forecast ? (
                <div className="bg-stone-800 border border-stone-700 rounded p-4 space-y-3">
                    <h3 className="text-lg font-bold text-stone-200">{node.title}</h3>
                    <p className="text-sm text-stone-400">{moral ? moral.scenario : node.description}</p>
                    {moral ? (
                        <div className="grid md:grid-cols-2 gap-3">
                            {(['optionA', 'optionB'] as const).map(key => (
                                <button
                                    key={key}
                                    onClick={() => modes.chooseMoral(node.id, key)}
                                    className="text-left p-3 rounded border border-stone-700 bg-stone-800 hover:bg-stone-700 space-y-1"
                                >
                                    <div className="font-bold text-stone-100">{moral[key].label}</div>
                                    <div className="text-xs text-stone-400">{moral[key].description}</div>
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
                            <button onClick={() => modes.advanceAbyssal(node.id)} className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded font-bold">
                                {node.type === 'liminal_boss' ? 'Enfrentar Guardião' : node.type === 'rest_haven' ? 'Descansar' : 'Avançar'}
                            </button>
                        </>
                    )}
                    <button onClick={modes.retreatAbyssal} className="block px-3 py-1 bg-red-950 hover:bg-red-950 text-red-200 rounded text-sm border border-red-800">
                        Recuar (perde metade do saque)
                    </button>
                </div>
            ) : (
                <div className="bg-stone-800 border border-stone-700 rounded p-4 space-y-3 text-center">
                    <h3 className="text-lg font-bold text-emerald-200">Guardião vencido! O andar está livre.</h3>
                    <div className="flex justify-center gap-3">
                        {run.currentDepth < ABYSSAL_MAX_DEPTH && (
                            <button onClick={() => modes.descendAbyssal(run.currentDepth)} className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded font-bold">
                                Descer ao Andar {run.currentDepth + 1}
                            </button>
                        )}
                        <button onClick={modes.concludeAbyssal} className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded font-bold">
                            Concluir e Evacuar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export const RiftModal: React.FC<RiftModalProps> = ({
    isOpen, onClose, riftState, startRift, selectBlessing, exitRift, gameStats, expeditionModes,
    cards, industryInventory, mechanizedCardsFused = false, fuseMechanizedCards, collectionBonus,
    resolveRiftEvent, planetaryExpedition, riftFragments,
}) => {
    const [blessingOptions, setBlessingOptions] = useState<RiftBlessing[]>([]);
    const [tab, setTab] = useState<'rift' | 'abyssal'>('rift');
    const [resolvedEventFloor, setResolvedEventFloor] = useState<number | null>(null);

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


    useEffect(() => {
        if (!riftState?.active) {
            setResolvedEventFloor(null);
        }
    }, [riftState?.active]);

    if (!isOpen) return null;

    const handleStart = () => {
        soundManager.playLevelUp(); // Start sound
        setResolvedEventFloor(null);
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

    const foe = getRiftFoe(riftState?.floor ?? 1);
    const party = riftState?.tempHeroes ?? [];
    const record = Math.max(gameStats?.highestRiftFloor || 0, 0);
    const lastRunWiped = !riftState?.active && party.length > 0 && party.every(h => h.isDead);
    const deckSummary = getCardDeckRiftSummary(cards, mechanizedCardsFused);
    const fusionStock = Math.floor(industryInventory?.[CARD_FUSION_COST.itemId] || 0);
    const canFuseCards = fusionStock >= CARD_FUSION_COST.amount;
    const showDeckPanel = Boolean(cards || collectionBonus || fuseMechanizedCards || mechanizedCardsFused);
    const floorEvent = riftState?.active ? getRiftEventForFloor(riftState.floor) : null;
    const showEvent = Boolean(floorEvent && resolveRiftEvent && resolvedEventFloor !== riftState?.floor);

    const handleEventChoice = (option: RiftEventOption) => {
        if (!resolveRiftEvent || !riftState) return;
        soundManager.playLevelUp();
        resolveRiftEvent(option);
        setResolvedEventFloor(riftState.floor);
    };

    const content = (
        <div className="bg-stone-900 border border-stone-700 rounded p-4 sm:p-8 max-w-4xl w-full mx-4 relative min-h-[600px] max-h-[95vh] overflow-y-auto flex flex-col">
            <button
                onClick={onClose}
                className="absolute top-4 right-4 text-stone-400 hover:text-stone-100" aria-label="Fechar"><X size={16} aria-hidden /></button>

                <div className="flex items-center gap-3 mb-2">
                    <Clock className="w-8 h-8 text-stone-200" />
                    <h2 className="text-3xl font-bold text-stone-100">
                        Fendas Temporais
                    </h2>
                </div>
                <p className="text-stone-400 mb-4 border-b border-stone-700 pb-4">
                    O tempo é fino aqui. Entre na Fenda e traga poder de outras linhas do tempo.
                </p>

                {planetaryExpedition && (
                    <div
                        data-testid="rift-planetary-banner"
                        className="mb-4 p-3 bg-stone-800 border border-amber-600/50 rounded flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                        <span className="font-bold text-amber-400">
                            Expedição Planetária: {planetaryExpedition.sectorName}
                        </span>
                        <span className="text-stone-300 tabular-nums">
                            Bioma: {planetaryExpedition.biome} · Nível {planetaryExpedition.sectorLevel}
                        </span>
                    </div>
                )}

                {expeditionModes && (
                    <div role="tablist" className="flex gap-2 mb-4">
                        {([['rift', 'Fenda Temporal'], ['abyssal', 'Expedição Abissal']] as const).map(([id, label]) => (
                            <button
                                key={id}
                                role="tab"
                                aria-selected={tab === id}
                                onClick={() => setTab(id)}
                                className={`px-4 py-2 rounded text-sm font-bold ${tab === id ? 'bg-amber-600 text-stone-950' : 'bg-stone-800 text-stone-400 hover:bg-stone-700'}`}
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
                        <div className="text-center space-y-8 duration-300">
                            <div className="p-6 flex justify-center bg-stone-900 rounded border-2 border-dashed border-stone-700">
                                <Gem className="w-24 h-24 text-stone-200" />
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-2xl font-semibold text-stone-100">Entrar na Fenda</h3>
                                <p className="text-stone-400 max-w-md mx-auto">
                                    Escolha uma bênção e lute um andar por vez. Os inimigos ficam mais fortes a cada andar.
                                    Quem cai não volta até o fim da corrida; se todos caírem, a Fenda se fecha.
                                </p>
                                <div className="flex justify-center gap-8 text-sm text-stone-400">
                                    <div className="flex items-center gap-2">
                                        <TrendingUp className="w-4 h-4" />
                                        <span>Maior andar: <span className="text-stone-100">{record}</span></span>
                                    </div>
                                    {riftFragments !== undefined && (
                                        <div className="flex items-center gap-2">
                                            <Gem className="w-4 h-4" />
                                            <span>Fragmentos de Fenda: <span className="text-stone-100">{formatNumber(riftFragments)}</span></span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {lastRunWiped && (
                                <p className="text-sm text-red-400" data-testid="rift-wiped">
                                    A equipe inteira caiu no andar {riftState?.floor}. Os heróis se recuperam fora da Fenda.
                                </p>
                            )}

                            <button
                                onClick={handleStart}
                                className="px-8 py-4 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded font-bold text-lg transition-colors flex items-center gap-3 mx-auto"
                            >
                                <Zap className="w-5 h-5 fill-current" />
                                Iniciar descida
                            </button>

                            {showDeckPanel && (
                                <div
                                    data-testid="rift-deck-resonance"
                                    className="max-w-xl mx-auto text-left bg-stone-950 border border-stone-700 rounded p-4 space-y-3"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 text-sm font-bold text-stone-100">
                                            <Layers size={16} className="text-amber-400" aria-hidden />
                                            <span>Ressonância do Baralho</span>
                                        </div>
                                        <span className="text-xs text-stone-400 tabular-nums">
                                            {deckSummary.deckResonanceLabel}
                                        </span>
                                    </div>

                                    {collectionBonus && (
                                        <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
                                            <span className="text-emerald-400 font-bold">
                                                HP do Deck: {formatBridgePercent(collectionBonus.cardHpBonus)}
                                            </span>
                                            <span className="text-amber-400 font-bold">
                                                Loot do Deck: {formatBridgePercent(collectionBonus.cardLootBonus)}
                                            </span>
                                        </div>
                                    )}

                                    {(fuseMechanizedCards || mechanizedCardsFused) && (
                                        <div className="pt-2 border-t border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                            <div>
                                                <div className="text-xs font-bold text-stone-200">Fusão de Cartas Mecanizadas</div>
                                                <div className="text-[11px] text-stone-400">
                                                    Funda cartas mecanizadas para +10% de HP permanente na equipe.
                                                </div>
                                            </div>
                                            {mechanizedCardsFused ? (
                                                <span
                                                    data-testid="rift-holo-active"
                                                    className="text-xs px-2.5 py-1 bg-stone-900 border border-stone-700 text-emerald-400 rounded font-bold shrink-0"
                                                >
                                                    HP +10% Ativo
                                                </span>
                                            ) : (
                                                <button
                                                    onClick={fuseMechanizedCards}
                                                    disabled={!canFuseCards}
                                                    className={`px-3 py-1.5 rounded font-bold text-xs transition-colors border shrink-0 ${
                                                        canFuseCards
                                                            ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500'
                                                            : 'bg-stone-800 text-stone-500 border-stone-700 cursor-not-allowed'
                                                    }`}
                                                >
                                                    Fundir Cartas (Unidades de Processamento: {fusionStock}/{CARD_FUSION_COST.amount})
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        // IN RIFT
                        <div className="w-full h-full flex flex-col">
                            {/* STATUS BAR */}
                            <div className="flex justify-between items-center bg-stone-800 p-4 rounded mb-4 border border-stone-700">
                                <div className="flex items-center gap-6">
                                    <div className="text-2xl font-bold text-stone-200">
                                        Andar {riftState.floor}
                                    </div>
                                    <div className="text-sm text-stone-400">
                                        Inimigo: <span className="text-stone-100">{formatNumber(foe.hp)}</span> de vida, <span className="text-stone-100">{formatNumber(foe.attack)}</span> de ataque
                                    </div>
                                    <div className="text-xs text-stone-400 tabular-nums">
                                        Relíquias &amp; Bênçãos: <span className="text-amber-400 font-bold">{riftState.blessings.length}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={handleExit}
                                    className="px-3 py-1 bg-red-950 hover:bg-red-950 text-red-200 rounded text-sm border border-red-800"
                                >
                                    Recuar
                                </button>
                            </div>

                            <ul className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-6" aria-label="Equipe na Fenda">
                                {party.map(h => (
                                    <li key={h.id} className={`flex items-center gap-2 p-2 rounded border text-xs ${h.isDead ? 'border-red-800 text-red-400' : 'border-stone-700 text-stone-200'}`}>
                                        <span className={`text-xl ${h.isDead ? 'grayscale opacity-50' : ''}`} aria-hidden><UiIcon glyph={h.emoji} size={20} /></span>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between gap-2">
                                                <span className="font-bold truncate">{h.name}</span>
                                                <span>{h.isDead ? 'Caído' : `${formatNumber(Math.ceil(h.stats.hp))}/${formatNumber(h.stats.maxHp)}`}</span>
                                            </div>
                                            <div className="h-1.5 mt-1 bg-stone-950 rounded overflow-hidden">
                                                <div className="h-full bg-red-600" style={{ width: `${h.isDead ? 0 : Math.max(0, Math.min(100, (h.stats.hp / h.stats.maxHp) * 100))}%` }} />
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            {/* EVENT DILEMMA OR BLESSING SELECTION */}
                            {showEvent && floorEvent ? (
                                <div
                                    data-testid="rift-event-panel"
                                    className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full"
                                >
                                    <div className="bg-stone-800 border border-amber-600/60 rounded p-6 space-y-4">
                                        <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                                            Dilema da Fenda · Andar {riftState.floor}
                                        </div>
                                        <h3 className="text-2xl font-bold text-stone-100">{floorEvent.title}</h3>
                                        <p className="text-sm text-stone-300">{floorEvent.description}</p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                                            {floorEvent.options.map((opt) => (
                                                <button
                                                    key={opt.text}
                                                    onClick={() => handleEventChoice(opt)}
                                                    className="p-4 text-left bg-stone-900 hover:bg-stone-700 border border-stone-700 hover:border-amber-500 rounded text-sm font-bold text-stone-100 transition-colors"
                                                >
                                                    {opt.text}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                            <div className="flex-1 flex flex-col justify-center">
                                <h3 className="text-xl text-center text-stone-200 mb-4">
                                    Escolha uma bênção para lutar o andar {riftState.floor}
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {blessingOptions.map((blessing) => (
                                        <button
                                            key={blessing.id}
                                            onClick={() => handleSelect(blessing)}
                                            className={`
                                                group relative p-6 rounded border transition-colors duration-300 text-left flex flex-col gap-4
                                                ${blessing.rarity === 'legendary' ? 'bg-orange-900/20 border-orange-500/50 hover:bg-orange-900/30' :
                                                    blessing.rarity === 'rare' ? 'bg-blue-900/20 border-blue-500/50 hover:bg-blue-900/30' :
                                                        'bg-stone-800 border-stone-700 hover:bg-stone-700'}
                                            `}
                                        >
                                            <div className="flex justify-between items-start">
                                                <span className="text-3xl">{blessing.icon}</span>
                                                <div className="flex items-center gap-1.5">
                                                    {blessing.source === 'relic' && (
                                                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-600/20 text-amber-300 border border-amber-600/40">
                                                            Relíquia
                                                        </span>
                                                    )}
                                                    <span className={`
                                                        text-xs font-bold px-2 py-1 rounded
                                                        ${blessing.rarity === 'legendary' ? 'bg-orange-500/20 text-orange-300' :
                                                            blessing.rarity === 'rare' ? 'bg-blue-500/20 text-blue-300' :
                                                                'bg-stone-700 text-stone-400'}
                                                    `}>
                                                        {rarityLabel(blessing.rarity)}
                                                    </span>
                                                </div>
                                            </div>

                                            <div>
                                                <h4 className={`text-lg font-bold mb-1 ${blessing.rarity === 'legendary' ? 'text-orange-200' :
                                                    blessing.rarity === 'rare' ? 'text-blue-200' :
                                                        'text-stone-200'
                                                    }`}>
                                                    {blessing.name}
                                                </h4>
                                                <p className="text-sm text-stone-400 group-hover:text-stone-300">
                                                    {blessing.description}
                                                </p>
                                            </div>

                                        </button>
                                    ))}
                                </div>
                            </div>
                            )}

                        </div>
                    )}
                </div>
            </div>
    );

    return (
        <div data-place="wilds" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 tabular-nums">
            {content}
        </div>
    );
};
