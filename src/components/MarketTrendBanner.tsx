import type { MarketTrend, MarketTrendType } from '../engine/types';

const TREND_TEXT: Record<MarketTrendType, { label: string; effect: string; style: string }> = {
    neutral: { label: 'Mercado Estável', effect: 'Preços normais.', style: 'bg-stone-800 text-stone-300' },
    bull: { label: 'Mercado em Alta', effect: 'Ações acima do valor base.', style: 'bg-stone-900 text-emerald-400' },
    bear: { label: 'Mercado em Baixa', effect: 'Ações abaixo do valor base.', style: 'bg-stone-900 text-stone-200' },
    volatile: { label: 'Mercado Volátil', effect: 'Ações oscilam com força.', style: 'bg-stone-900 text-yellow-400' },
    crash: { label: 'Crash', effect: 'Prédios da Vila 40% mais baratos e ações em liquidação. Hora de construir e investir.', style: 'bg-red-950 text-red-400' },
    boom: { label: 'Boom Econômico', effect: 'Minérios e excedentes vendem pelo dobro. Hora de vender.', style: 'bg-stone-900 text-emerald-400' },
    monopoly: { label: 'Monopólio Industrial', effect: 'Minérios brutos valem 50% a mais.', style: 'bg-stone-900 text-stone-200' }
};

export function MarketTrendBanner({ trend }: { trend: MarketTrend }) {
    const { label, effect, style } = TREND_TEXT[trend.type];
    return (
        <div role="status" className={`px-4 py-2 text-xs ${style}`}>
            <span className="font-bold">{label}</span> — {effect}
        </div>
    );
}
