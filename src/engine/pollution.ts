/**
 * Poluição da fábrica: máquinas em funcionamento emitem fumaça, a natureza e os Purificadores a
 * absorvem. Conta a proporção que sobra no ar, então fábrica grande e limpa continua limpa.
 */
export interface AirBand {
    min: number;
    label: string;
    /** Multiplica o ritmo da fábrica inteira */
    speed: number;
    textClass: string;
    barClass: string;
}

export const AIR_BANDS: readonly AirBand[] = [
    { min: 0, label: 'Ar limpo', speed: 1.05, textClass: 'text-emerald-400', barClass: 'bg-emerald-600' },
    { min: 30, label: 'Ar aceitável', speed: 1, textClass: 'text-stone-200', barClass: 'bg-stone-400' },
    { min: 60, label: 'Ar pesado', speed: 0.9, textClass: 'text-yellow-400', barClass: 'bg-yellow-500' },
    { min: 85, label: 'Ar tóxico', speed: 0.8, textClass: 'text-red-400', barClass: 'bg-red-600' }
];

/** Fumaça por segundo que a natureza absorve sem ajuda */
export const NATURE_CLEANING = 20;
/** Abaixo desta emissão a fábrica é pequena demais para pesar o ar */
const SMALL_FACTORY_EMISSION = 40;
/** Segundos para o ar percorrer cerca de dois terços do caminho até o novo nível */
const AIR_INERTIA_SECONDS = 240;

const clampSmog = (value: number): number => Math.min(100, Math.max(0, value));

export const getAirBand = (smog: number): AirBand => [...AIR_BANDS].reverse().find(b => smog >= b.min) ?? AIR_BANDS[0];

/** Sem medição ainda (fábrica nova ou save antigo), o ar não muda nada. */
export const getAirSpeed = (smog?: number): number => smog === undefined ? 1 : getAirBand(smog).speed;

/** Nível (0 a 100) para onde o ar caminha se nada mudar na fábrica. */
export const getSmogTarget = (emission: number, cleaning: number): number =>
    clampSmog(100 * (emission - cleaning - NATURE_CLEANING) / Math.max(emission, SMALL_FACTORY_EMISSION));

export const advanceSmog = (smog: number, target: number, seconds: number): number =>
    clampSmog(target + (smog - target) * Math.exp(-Math.max(0, seconds) / AIR_INERTIA_SECONDS));

export const sanitizeSmog = (raw: unknown): number | undefined =>
    typeof raw === 'number' && Number.isFinite(raw) ? clampSmog(raw) : undefined;

export const formatAirSpeed = (speed: number): string => {
    const percent = Math.round((speed - 1) * 100);
    return percent === 0 ? 'ritmo normal' : `${percent > 0 ? '+' : ''}${percent}% de ritmo`;
};
