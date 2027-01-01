import React from 'react';
import { Wind } from 'lucide-react';
import { AIR_BANDS, NATURE_CLEANING, formatAirSpeed, getAirBand, getSmogTarget } from '../../engine/pollution';
import { hasParts, type MachineParts } from '../../engine/industry';
import { PriceTag } from './PriceTag';

interface AirQualityPanelProps {
    smog?: number;
    emission: number;
    cleaning: number;
    purifiers: number;
    price: number;
    parts?: MachineParts;
    gold: number;
    inventory: Record<string, number>;
    /** O que falta para construir o Purificador */
    lockText: string | null;
    onBuyPurifier: () => void;
}

const amount = (value: number): string => value.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

/** Fumaça no ar, para onde ela vai e o que fazer a respeito. */
export const AirQualityPanel: React.FC<AirQualityPanelProps> = ({ smog = 0, emission, cleaning, purifiers, price, parts, gold, inventory, lockText, onBuyPurifier }) => {
    const band = getAirBand(smog);
    const target = getSmogTarget(emission, cleaning);
    const next = getAirBand(target);
    const trend = Math.abs(target - smog) < 1 ? 'Estável'
        : `${target > smog ? 'Subindo' : 'Caindo'} para ${Math.round(target)}%${next !== band ? `: ${next.label.toLowerCase()}` : ''}`;

    return (
        <section data-testid="air-quality" className="bg-stone-900 border border-stone-700 rounded p-4 text-xs tabular-nums">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="flex items-center gap-2 font-bold text-stone-200"><Wind size={15} aria-hidden /> Ar da fábrica</h3>
                <span className={`font-bold ${band.textClass}`}>{band.label}: {formatAirSpeed(band.speed)}</span>
            </div>
            <div className="relative mt-3 h-2.5 bg-stone-950 border border-stone-700 rounded overflow-hidden" role="meter" aria-label="Fumaça no ar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(smog)}>
                <div className={`h-full ${band.barClass}`} style={{ width: `${smog}%` }} />
                {AIR_BANDS.slice(1).map(b => <span key={b.min} className="absolute inset-y-0 w-px bg-stone-500" style={{ left: `${b.min}%` }} aria-hidden />)}
            </div>
            <div className="mt-1.5 flex flex-wrap justify-between gap-x-4 gap-y-1 text-[11px] text-stone-400">
                <span>Fumaça: {Math.round(smog)}%. {trend}</span>
                <span>Emite {amount(emission)}/s. Absorve {amount(NATURE_CLEANING + cleaning)}/s ({purifiers === 1 ? '1 purificador' : `${purifiers} purificadores`})</span>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-stone-400 max-w-xl">
                    Vapor é barato e suja muito. O Painel Solar não emite nada, e o módulo de Velocidade aumenta a fumaça da linha.
                </p>
                <button
                    type="button"
                    data-testid="buy-machine-air_purifier"
                    onClick={onBuyPurifier}
                    disabled={lockText !== null || gold < price || !hasParts(parts, inventory)}
                    className="bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 text-[11px] font-bold px-3 py-1.5 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                    {lockText ?? <>Construir Purificador <PriceTag price={price} parts={parts} gold={gold} inventory={inventory} /></>}
                </button>
            </div>
        </section>
    );
};
