import React from 'react';
import { Scale, Shield, ShieldOff, Swords, Timer, TriangleAlert, Zap, type LucideIcon } from 'lucide-react';
import { ELEMENT_LABELS, formatFightTime, getWeakness, type BossFightView } from '../engine/bossFight';
import { COMBAT_STANCES, type CombatStanceId, type CombatTactics } from '../engine/combatStance';
import { formatNumber } from '../utils';

const STANCE_ICONS: Record<CombatStanceId, LucideIcon> = { aggressive: Swords, balanced: Scale, tactical: Shield };
/** Até aqui a falta de DPS se resolve com postura ou Carapaça: âmbar em vez de vermelho */
const CLOSE_DEFICIT_PCT = 25;
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300';

export interface BossFightHudProps {
    view: BossFightView | null;
    element: string;
    ultimateCharge: number;
}

export interface CombatControlsProps {
    shellUp: boolean;
    tactics: CombatTactics;
    ultimateCharge: number;
    onStance: (id: CombatStanceId) => void;
    onAutoUltimate: (auto: boolean) => void;
    onUltimate: () => void;
}

/** Relógio, previsão de vitória, fraqueza e carga do Ultimate, logo abaixo da vida do Chefe. */
export const BossFightHud: React.FC<BossFightHudProps> = ({ view, element, ultimateCharge }) => {
    const weakness = getWeakness(element);
    const inTime = !view?.hasClock || view.willWin;
    const penaltyPercent = view ? Math.round((1 - view.teamMult) * 100) : 0;

    return (
        <div className="w-64 px-1 pb-1 rounded-b bg-stone-950/85 text-[11px] tabular-nums" data-testid="boss-fight-hud">
            {view?.hasClock && (
                <div className="w-full h-1.5 mt-1 rounded overflow-hidden bg-stone-800">
                    <div
                        className={`h-full transition-[width] duration-1000 ease-linear motion-reduce:transition-none ${view.clockSeconds <= 10 ? 'bg-red-500' : view.clockSeconds <= 20 ? 'bg-yellow-400' : 'bg-stone-400'}`}
                        style={{ width: `${view.clockPercent}%` }}
                    />
                </div>
            )}
            {view && (
                <div className="flex justify-between items-center mt-0.5">
                    <span data-testid="kill-forecast" data-in-time={inTime} className={`font-semibold ${!view.hasClock ? 'text-stone-200' : inTime ? 'text-emerald-400' : view.deficitPct <= CLOSE_DEFICIT_PCT ? 'text-amber-400' : 'text-red-400'}`}>
                        {!Number.isFinite(view.killSeconds) ? 'Sem dano'
                            : inTime ? `Mata em ${formatFightTime(view.killSeconds)}`
                                : `Falta +${formatNumber(view.deficitPct)}% DPS`}
                    </span>
                    {view.hasClock && (
                        <span className="flex items-center gap-1 text-stone-300"><Timer size={12} aria-hidden /> Relógio: {Math.ceil(view.clockSeconds)}s</span>
                    )}
                </div>
            )}

            {/* Altura fixa: Carapaça e reações aparecem e somem sem empurrar a tela */}
            <div className="flex justify-between items-center h-5 text-stone-300">
                {view && view.shellLeft > 0 ? (
                    <b data-testid="shell-status" className="shrink-0 mr-1 whitespace-nowrap text-sky-300">CARAPAÇA {Math.ceil(view.shellLeft)}s: metade do dano</b>
                ) : view && view.vulnerableLeft > 0 ? (
                    <b data-testid="shell-status" className="shrink-0 mr-1 whitespace-nowrap text-amber-300">VULNERÁVEL {Math.ceil(view.vulnerableLeft)}s: dano em dobro</b>
                ) : (
                    <span data-testid="boss-weakness">
                        {weakness
                            ? <>Fraco contra: <b className="text-stone-100">{ELEMENT_LABELS[weakness.element]} +{weakness.bonusPercent}%</b></>
                            : 'Sem fraqueza elemental'}
                    </span>
                )}
                {view?.reaction && (
                    <span key={view.reaction.id} data-testid="reaction-callout" className="reaction-callout font-bold text-orange-400 truncate">
                        {view.reaction.text}{view.reaction.value > 0 && ` ${formatNumber(view.reaction.value)}`}
                    </span>
                )}
            </div>

            {penaltyPercent > 0 && (
                <div data-testid="element-penalty" className="flex items-center gap-1 mb-1 font-semibold text-red-400">
                    <TriangleAlert size={12} aria-hidden /> Seu time está em desvantagem: -{penaltyPercent}% de dano
                </div>
            )}

            <div className="h-1.5 bg-stone-800 rounded overflow-hidden" role="progressbar" aria-label="Carga do Ultimate" aria-valuenow={Math.floor(ultimateCharge)} aria-valuemin={0} aria-valuemax={100}>
                <div className={`h-full transition-[width] duration-100 ${ultimateCharge >= 100 ? 'bg-sky-400' : 'bg-sky-700'}`} style={{ width: `${ultimateCharge}%` }} />
            </div>
        </div>
    );
};

/** Postura e Ultimate, no rodapé do combate. */
export const CombatControls: React.FC<CombatControlsProps> = ({ shellUp, tactics, ultimateCharge, onStance, onAutoUltimate, onUltimate }) => {
    const canRelease = ultimateCharge >= 100 && !tactics.autoUltimate;

    return (
        <div className="flex flex-wrap justify-center gap-1 text-[11px] tabular-nums" data-testid="combat-controls">
            <div className="flex gap-1">
                <button
                    type="button"
                    data-testid="release-ultimate"
                    disabled={!canRelease}
                    onClick={onUltimate}
                    className={`w-36 flex items-center justify-center gap-1 h-8 rounded border font-semibold ${FOCUS} ${canRelease
                        ? shellUp ? 'bg-amber-500 border-amber-300 text-stone-950' : 'bg-sky-700 border-sky-500 text-white hover:bg-sky-600'
                        : 'bg-stone-900 border-stone-700 text-stone-400'}`}
                >
                    {shellUp ? <ShieldOff size={13} aria-hidden /> : <Zap size={13} aria-hidden />}
                    {canRelease ? (shellUp ? 'Quebrar Carapaça' : 'Soltar Ultimate') : `Ultimate ${Math.floor(ultimateCharge)}%`}
                </button>
                <button
                    type="button"
                    role="switch"
                    aria-checked={tactics.autoUltimate}
                    aria-label="Ultimate automático"
                    onClick={() => onAutoUltimate(!tactics.autoUltimate)}
                    title={tactics.autoUltimate ? 'Solta assim que carrega' : 'Espera o seu clique'}
                    className={`w-20 h-8 rounded border bg-stone-900 border-stone-600 text-stone-200 hover:bg-stone-800 ${FOCUS}`}
                >
                    {tactics.autoUltimate ? 'Auto-Ult' : 'Ult Manual'}
                </button>
            </div>

            <div role="radiogroup" aria-label="Postura de combate" className="grid grid-cols-3 w-64 rounded border border-stone-600 overflow-hidden">
                {COMBAT_STANCES.map(stance => {
                    const Icon = STANCE_ICONS[stance.id];
                    const active = stance.id === tactics.stance;
                    return (
                        <button
                            key={stance.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => onStance(stance.id)}
                            title={stance.effectText}
                            className={`flex items-center justify-center gap-1 h-8 focus-visible:-outline-offset-2 ${FOCUS} ${active ? 'bg-amber-600 text-stone-950 font-bold' : 'bg-stone-900 text-stone-300 hover:bg-stone-800'}`}
                        >
                            <Icon size={12} aria-hidden /> {stance.name}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
