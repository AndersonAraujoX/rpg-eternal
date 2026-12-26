import type { MarketTrend, MarketTrendType } from '../engine/types';

const TREND_TEXT: Record<MarketTrendType, { label: string; effect: string; style: string }> = {
    neutral: { label: '⚖️ Mercado Estável', effect: 'Preços normais.', style: 'bg-gray-800 text-gray-300' },
    bull: { label: '📈 Mercado em Alta', effect: 'Ações acima do valor base.', style: 'bg-green-950 text-green-300' },
    bear: { label: '📉 Mercado em Baixa', effect: 'Ações abaixo do valor base.', style: 'bg-orange-950 text-orange-300' },
    volatile: { label: '🎢 Mercado Volátil', effect: 'Ações oscilam com força.', style: 'bg-yellow-950 text-yellow-300' },
    crash: { label: '💥 Crash', effect: 'Prédios da Vila 40% mais baratos e ações em liquidação. Hora de construir e investir.', style: 'bg-red-950 text-red-300' },
    boom: { label: '🚀 Boom Econômico', effect: 'Minérios e excedentes vendem pelo dobro. Hora de vender.', style: 'bg-emerald-950 text-emerald-300' },
    monopoly: { label: '🧲 Monopólio Industrial', effect: 'Minérios brutos valem 50% a mais.', style: 'bg-indigo-950 text-indigo-300' }
};

export function MarketTrendBanner({ trend }: { trend: MarketTrend }) {
    const { label, effect, style } = TREND_TEXT[trend.type];
    return (
        <div role="status" className={`px-4 py-2 text-xs ${style}`}>
            <span className="font-bold">{label}</span> — {effect}
        </div>
    );
}
