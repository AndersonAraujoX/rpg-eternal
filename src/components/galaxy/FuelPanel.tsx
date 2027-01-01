import React from 'react';
import { Fuel, Rocket } from 'lucide-react';
import type { Spaceship } from '../../engine/types';
import { FUEL_REGEN, FUEL_REGEN_SECONDS, ROCKET_REWARDS, getJumpFuelCost, getRocketFleetMult } from '../../engine/rocketRewards';

interface FuelPanelProps {
    spaceship: Spaceship;
    hasWarp: boolean;
    rocketsLaunched: number;
    onOpenIndustry?: () => void;
}

/** Quanto há no tanque, quanto cada coisa gasta e de onde vem mais. */
export const FuelPanel: React.FC<FuelPanelProps> = ({ spaceship, hasWarp, rocketsLaunched, onOpenIndustry }) => {
    const jump = getJumpFuelCost(hasWarp);
    const fleetBonus = Math.round((getRocketFleetMult(rocketsLaunched) - 1) * 100);
    return (
        <section data-testid="fuel-panel" className="bg-stone-950 border border-stone-700 rounded p-4 space-y-3 text-xs text-stone-300 tabular-nums">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-sm font-bold text-stone-100 flex items-center gap-2"><Fuel size={16} aria-hidden /> Combustível</h4>
                <span><b className="text-stone-100">{spaceship.fuel}/{spaceship.maxFuel}</b> · recupera {FUEL_REGEN} a cada {FUEL_REGEN_SECONDS} s</span>
            </div>
            <div className="w-full bg-stone-700 rounded h-2">
                <div className="bg-sky-500 h-2 rounded" style={{ width: `${Math.min(100, (spaceship.fuel / Math.max(1, spaceship.maxFuel)) * 100)}%` }} />
            </div>
            <p>
                Cada salto de conquista gasta <b className="text-stone-100">{jump}</b>
                {hasWarp ? ', com a Dobra Espacial' : ''}: o tanque atual dá para {Math.floor(spaceship.fuel / jump)} saltos. As missões da Frota usam o mesmo tanque.
            </p>
            <div className="border-t border-stone-700 pt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-start gap-2 flex-1 min-w-[16rem]">
                    <Rocket size={16} className="text-amber-400 shrink-0" aria-hidden />
                    <span>
                        <b className="text-amber-400">Cada foguete lançado na Indústria enche o tanque e soma +{ROCKET_REWARDS.fuelCapacity} à capacidade, para sempre.</b>{' '}
                        {rocketsLaunched > 0
                            ? `Lançados: ${rocketsLaunched}. A Frota está ${fleetBonus}% mais rápida e traz ${fleetBonus}% mais minério.`
                            : 'Também deixa a Frota mais rápida e com mais minério. Nenhum lançado ainda.'}
                    </span>
                </p>
                {onOpenIndustry && (
                    <button onClick={onOpenIndustry} className="px-3 py-1.5 rounded border border-stone-600 bg-stone-800 hover:bg-stone-700 text-stone-100 font-bold">
                        Abrir Indústria
                    </button>
                )}
            </div>
        </section>
    );
};
