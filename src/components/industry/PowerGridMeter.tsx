import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { formatAirSpeed, getAirBand } from '../../engine/pollution';

interface PowerGridMeterProps {
    generated: number;
    consumed: number;
    /** 0 a 1 */
    efficiency: number;
    smog: number;
}

/** A escala vai além de 100% para mostrar o tamanho da sobrecarga */
const SCALE_MAX = 150;
const TICKS = [25, 50, 75, 125];

const formatMw = (value: number): string => Math.round(value).toLocaleString('pt-BR');

/** Carga da rede numa barra só. Os avisos aparecem apenas quando algo atrasa a fábrica. */
export const PowerGridMeter: React.FC<PowerGridMeterProps> = ({ generated, consumed, efficiency, smog }) => {
    const load = generated > 0 ? (consumed / generated) * 100 : consumed > 0 ? SCALE_MAX : 0;
    const overloaded = efficiency < 1;
    const band = getAirBand(smog);
    const fill = overloaded ? 'bg-red-600' : load > 85 ? 'bg-amber-500' : 'bg-emerald-600';
    const loadText = generated > 0 ? `${Math.round(load)}% da rede` : consumed > 0 ? 'Sem geração' : 'Rede desligada';

    return (
        <div data-testid="power-grid" className="w-full text-xs tabular-nums">
            <div className="flex items-baseline justify-between gap-3">
                <span className="text-stone-400">Rede elétrica <span className="font-bold text-stone-100">{formatMw(consumed)} / {formatMw(generated)} MW</span></span>
                <span className={`font-bold ${overloaded ? 'text-red-400' : 'text-stone-200'}`}>{loadText}</span>
            </div>
            <div
                role="meter" aria-label="Carga da rede elétrica" aria-valuemin={0} aria-valuemax={SCALE_MAX}
                aria-valuenow={Math.round(Math.min(SCALE_MAX, load))} aria-valuetext={loadText}
                className="relative mt-1 h-3 rounded border border-stone-700 bg-stone-950 overflow-hidden"
            >
                <div data-testid="power-grid-fill" className={`h-full ${fill}`} style={{ width: `${(Math.min(SCALE_MAX, load) / SCALE_MAX) * 100}%` }} />
                {TICKS.map(tick => <span key={tick} className="absolute top-0 h-1 w-px bg-stone-500" style={{ left: `${(tick / SCALE_MAX) * 100}%` }} aria-hidden />)}
                <span className="absolute inset-y-0 w-0.5 bg-stone-100" style={{ left: `${(100 / SCALE_MAX) * 100}%` }} aria-hidden />
            </div>
            <div className="relative h-3.5 text-[10px] text-stone-400" aria-hidden>
                <span className="absolute left-0">0%</span>
                <span className="absolute -translate-x-1/2" style={{ left: `${(100 / SCALE_MAX) * 100}%` }}>100%</span>
            </div>
            {(overloaded || band.speed < 1) && (
                <div data-testid="grid-alert" role="status" className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 rounded border border-stone-700 bg-stone-950 px-2 py-1">
                    <AlertTriangle size={12} className="text-amber-500" aria-hidden />
                    {overloaded && <span className="font-bold text-red-400">Falta energia: máquinas a {Math.floor(efficiency * 100)}%</span>}
                    {band.speed < 1 && <span className={`font-bold ${band.textClass}`}>{band.label}: {formatAirSpeed(band.speed)}</span>}
                </div>
            )}
        </div>
    );
};
