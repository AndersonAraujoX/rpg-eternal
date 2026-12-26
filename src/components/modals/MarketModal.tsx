import React, { useState } from 'react';
import { X, ShoppingBag, Clock, AlertTriangle, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { MarketItem, MarketTrend, Resources } from '../../engine/types';
import type { GlobalModifiers } from '../../engine/modifiersManager';
import type { FusionLoops } from '../../hooks/useFusionLoops';
import { getTrendEconomyEffects } from '../../engine/marketDynamics';
import { SPACE_ORES } from '../../engine/spaceFleet';
import { INDUSTRY_ITEMS, getSurplusPrice } from '../../engine/industry';
import { MarketTrendBanner } from '../MarketTrendBanner';
import { formatNumber } from '../../utils';

interface MarketModalProps {
    isOpen: boolean;
    onClose: () => void;
    stock: MarketItem[];
    buyItem: (item: MarketItem) => void;
    gold: number;
    divinity: number;
    voidMatter: number;
    timer: number;
    resources: Resources;
    sellOre: (oreType: 'copper' | 'iron', amount: number) => void;
    globalModifiers?: GlobalModifiers;
    fusionLoops?: FusionLoops;
    marketTrend?: MarketTrend;
    industryInventory?: Record<string, number>;
}

export const MarketModal: React.FC<MarketModalProps> = ({
    isOpen, onClose, stock, buyItem, gold, divinity, voidMatter, timer, resources, sellOre, globalModifiers,
    fusionLoops, marketTrend, industryInventory
}) => {
    const [activeTab, setActiveTab] = useState<'market' | 'exchange'>('market');

    if (!isOpen) return null;

    // ── Cálculos de preço de minério ──────────────────────────────────────────
    const oreBonus = globalModifiers?.market?.metalOrePriceBonus || 1.0;
    // L5-4: Economia de Guerra — preços de minérios triplicam com o World Boss vivo
    const warBonus = globalModifiers?.market?.warEconomyPriceMultiplier || 1.0;
    const isWarEconomyActive = warBonus > 1.0;
    const totalOreMultiplier = oreBonus * warBonus * (globalModifiers?.market?.surplusSellMultiplier || 1.0);

    // ── Bolsa & Excedentes (Ciclo 4) ──────────────────────────────────────────
    const { surplusSellMult } = getTrendEconomyEffects(marketTrend?.type);
    const isBoomMarket = surplusSellMult > 1;
    const companies = fusionLoops?.state.companies ?? [];
    const holdings = fusionLoops?.state.portfolio.holdings ?? {};
    const spaceOres = fusionLoops?.state.spaceOres ?? {};
    const safeIndustryInv = industryInventory ?? {};

    const sellableSurplusItems = INDUSTRY_ITEMS
        .map(item => ({
            item,
            qty: Math.floor(safeIndustryInv[item.id] || 0),
            basePrice: getSurplusPrice(item.id)
        }))
        .filter(entry => entry.qty > 0 && entry.basePrice > 0);

    const spaceOreEntries = Object.entries(SPACE_ORES).map(([oreId, meta]) => ({
        oreId,
        meta,
        qty: Math.floor(spaceOres[oreId] || 0)
    }));
    const hasAnySpaceOre = spaceOreEntries.some(e => e.qty > 0);

    const currentTab = fusionLoops ? activeTab : 'market';

    const formatTime = (ms: number) => {
        if (!ms || isNaN(ms)) return "0:00";
        const s = Math.floor(ms / 1000);
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec.toString().padStart(2, '0')}`;
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-gray-900 border-2 border-purple-900 rounded-xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl relative">

                {/* Header */}
                <div className="p-4 border-b border-purple-800 flex justify-between items-center bg-gradient-to-r from-gray-900 to-purple-950">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-900/30 rounded-lg">
                            <ShoppingBag className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-purple-100">Black Market</h2>
                            <div className="flex items-center gap-1 text-xs text-purple-300">
                                <Clock className="w-3 h-3" />
                                <span>Closing in: {formatTime(timer)}</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
                        <X className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                {/* War Economy Banner — L5-4 */}
                {isWarEconomyActive && (
                    <div className="px-4 py-2 bg-red-950/60 border-b border-red-800/50 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                        <p className="text-xs text-red-300 font-semibold">
                            ⚔️ Economia de Guerra Ativa — World Boss presente! Preços de minérios +{Math.round((warBonus - 1) * 100)}% por escassez.
                        </p>
                    </div>
                )}

                {marketTrend && <MarketTrendBanner trend={marketTrend} />}

                {/* Internal Tabs (only when fusionLoops is provided) */}
                {fusionLoops && (
                    <div className="px-4 py-2 bg-gray-950/70 border-b border-purple-900/50 flex gap-2">
                        <button
                            onClick={() => setActiveTab('market')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${currentTab === 'market'
                                ? 'bg-purple-700 text-white'
                                : 'bg-gray-800 text-gray-400 hover:text-white'
                                }`}
                        >
                            🛒 Mercado Negro
                        </button>
                        <button
                            onClick={() => setActiveTab('exchange')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${currentTab === 'exchange'
                                ? 'bg-emerald-700 text-white'
                                : 'bg-gray-800 text-gray-400 hover:text-white'
                                }`}
                        >
                            📈 Bolsa & Excedentes
                        </button>
                    </div>
                )}

                {currentTab === 'market' ? (
                <>
                {/* Stock Grid */}
                <div className="p-4 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                    {stock.length === 0 ? (
                        <div className="col-span-2 text-center py-10 text-gray-500">
                            Sold Out
                        </div>
                    ) : (
                        stock.map((item) => {
                            const canAfford =
                                item.currency === 'gold' ? gold >= item.cost :
                                    item.currency === 'divinity' ? divinity >= item.cost :
                                        item.currency === 'voidMatter' ? voidMatter >= item.cost : false;

                            return (
                                <div key={item.id} className="bg-gray-800/50 border border-purple-900/30 p-4 rounded-lg flex items-center justify-between group hover:border-purple-500/50 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="text-3xl filter grayscale group-hover:grayscale-0 transition-all">{item.emoji}</div>
                                        <div>
                                            <h3 className="font-bold text-gray-200">{item.name}</h3>
                                            <p className="text-xs text-gray-400">{item.description}</p>
                                            <p className={`text-sm font-mono mt-1 ${canAfford ? 'text-green-400' : 'text-red-400'}`}>
                                                {formatNumber(item.cost)} {item.currency === 'voidMatter' ? 'Void' : item.currency.charAt(0).toUpperCase() + item.currency.slice(1)}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => buyItem(item)}
                                        disabled={!canAfford}
                                        className={`px-3 py-1.5 rounded text-sm font-bold transition-all ${canAfford
                                            ? 'bg-purple-700 hover:bg-purple-600 text-white shadow-lg shadow-purple-900/20'
                                            : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                            }`}
                                    >
                                        Buy
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Sell Raw Ores Section */}
                <div className="p-4 border-t border-purple-900 bg-gray-950/40">
                    <h3 className="text-sm font-bold text-purple-300 mb-3 flex items-center gap-2">
                        <span>💰</span> Vender Minérios Brutos
                        {isWarEconomyActive && (
                            <span className="ml-auto flex items-center gap-1 bg-red-950/70 border border-red-700/50 text-red-300 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                                <AlertTriangle className="w-3 h-3" />
                                +{Math.round((warBonus - 1) * 100)}% Escassez
                            </span>
                        )}
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        {/* Copper Ore */}
                        <div className={`bg-gray-800/40 border p-3 rounded-lg flex items-center justify-between ${isWarEconomyActive ? 'border-red-900/60' : 'border-purple-950/60'}`}>
                            <div>
                                <div className="font-bold text-gray-300 text-xs flex items-center gap-1">
                                    <span>🪨</span> Minério de Cobre
                                </div>
                                <div className="text-xs text-gray-500 font-mono mt-0.5">
                                    Estoque: {resources.copper || 0}
                                </div>
                                <div className={`text-xs font-mono mt-1 ${isWarEconomyActive ? 'text-red-400' : 'text-yellow-500'}`}>
                                    Preço: {Math.floor(10 * totalOreMultiplier)} Gold
                                    {isWarEconomyActive && <span className="ml-1">🔥</span>}
                                </div>
                            </div>
                            <div className="flex flex-col gap-1">
                                <button
                                    onClick={() => sellOre('copper', 100)}
                                    disabled={(resources.copper || 0) < 100}
                                    className="px-2 py-1 bg-purple-900/40 hover:bg-purple-800/60 disabled:opacity-50 text-[10px] text-purple-300 font-bold rounded transition-colors"
                                >
                                    Vender 100
                                </button>
                                <button
                                    onClick={() => sellOre('copper', resources.copper || 0)}
                                    disabled={!(resources.copper && resources.copper > 0)}
                                    className="px-2 py-1 bg-purple-900/40 hover:bg-purple-800/60 disabled:opacity-50 text-[10px] text-purple-300 font-bold rounded transition-colors"
                                >
                                    Tudo
                                </button>
                            </div>
                        </div>

                        {/* Iron Ore */}
                        <div className={`bg-gray-800/40 border p-3 rounded-lg flex items-center justify-between ${isWarEconomyActive ? 'border-red-900/60' : 'border-purple-950/60'}`}>
                            <div>
                                <div className="font-bold text-gray-300 text-xs flex items-center gap-1">
                                    <span>🪨</span> Minério de Ferro
                                </div>
                                <div className="text-xs text-gray-500 font-mono mt-0.5">
                                    Estoque: {resources.iron || 0}
                                </div>
                                <div className={`text-xs font-mono mt-1 ${isWarEconomyActive ? 'text-red-400' : 'text-yellow-500'}`}>
                                    Preço: {Math.floor(20 * totalOreMultiplier)} Gold
                                    {isWarEconomyActive && <span className="ml-1">🔥</span>}
                                </div>
                            </div>
                            <div className="flex flex-col gap-1">
                                <button
                                    onClick={() => sellOre('iron', 100)}
                                    disabled={(resources.iron || 0) < 100}
                                    className="px-2 py-1 bg-purple-900/40 hover:bg-purple-800/60 disabled:opacity-50 text-[10px] text-purple-300 font-bold rounded transition-colors"
                                >
                                    Vender 100
                                </button>
                                <button
                                    onClick={() => sellOre('iron', resources.iron || 0)}
                                    disabled={!(resources.iron && resources.iron > 0)}
                                    className="px-2 py-1 bg-purple-900/40 hover:bg-purple-800/60 disabled:opacity-50 text-[10px] text-purple-300 font-bold rounded transition-colors"
                                >
                                    Tudo
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                </>
                ) : (
                    <div className="p-4 overflow-y-auto flex-1 space-y-5">
                        {/* Market Trend / Surplus Multiplier Highlight */}
                        <div className={`p-3 rounded-lg border flex items-center justify-between ${isBoomMarket
                            ? 'bg-emerald-950/50 border-emerald-600/60'
                            : 'bg-gray-800/50 border-purple-900/40'
                            }`}>
                            <div>
                                <div className="text-xs font-bold text-gray-200">
                                    Tendência Atual: {marketTrend?.name || 'Mercado Estável'}
                                </div>
                                <div className="text-[11px] text-gray-400">
                                    {isBoomMarket
                                        ? 'Alta demanda! Excedentes e minérios espaciais estão valorizados.'
                                        : 'Venda de minérios espaciais e excedentes industriais pelo valor base.'}
                                </div>
                            </div>
                            <div className={`px-3 py-1 rounded-full font-mono text-xs font-bold border ${isBoomMarket
                                ? 'bg-emerald-900/60 border-emerald-400 text-emerald-300'
                                : 'bg-gray-900 border-gray-700 text-gray-300'
                                }`}>
                                Multiplicador de Venda: {surplusSellMult}x
                            </div>
                        </div>

                        {/* Stock Exchange Section */}
                        <section>
                            <h3 className="text-sm font-bold text-emerald-300 mb-2 flex items-center gap-2">
                                <span>📊</span> Bolsa de Valores
                                <span className="ml-auto text-xs font-mono text-yellow-400">
                                    Ouro: {formatNumber(gold)}
                                </span>
                            </h3>
                            {companies.length === 0 ? (
                                <div className="text-center py-4 text-xs text-gray-500 bg-gray-800/30 rounded-lg border border-gray-800">
                                    Nenhuma empresa listada no momento.
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {companies.map(company => {
                                        const diff = company.currentPrice - company.previousPrice;
                                        const diffPct = company.previousPrice > 0
                                            ? (diff / company.previousPrice) * 100
                                            : 0;
                                        const owned = holdings[company.id]?.shares || 0;
                                        const canBuy1 = gold >= company.currentPrice;
                                        const canBuy10 = gold >= company.currentPrice * 10;

                                        return (
                                            <div
                                                key={company.id}
                                                className="bg-gray-800/50 border border-gray-700/70 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                            >
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="px-1.5 py-0.5 rounded bg-purple-900/50 border border-purple-700/50 text-[10px] font-mono font-bold text-purple-200">
                                                            {company.symbol}
                                                        </span>
                                                        <span className="font-bold text-sm text-gray-100 truncate">
                                                            {company.name}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-3 mt-1 text-xs font-mono flex-wrap">
                                                        <span className="text-yellow-300">
                                                            {formatNumber(company.currentPrice)} Ouro
                                                        </span>
                                                        <span className={`inline-flex items-center gap-0.5 ${diff > 0 ? 'text-emerald-400' : diff < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                                                            {diff > 0 ? <TrendingUp className="w-3 h-3" /> : diff < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                                                            {diff > 0 ? '+' : ''}{diff} ({diff > 0 ? '+' : ''}{diffPct.toFixed(1)}%)
                                                        </span>
                                                        <span className="text-cyan-300">
                                                            Ações: {owned}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                                                    <button
                                                        onClick={() => fusionLoops?.tradeShares(company.id, 1)}
                                                        disabled={!canBuy1}
                                                        className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 disabled:bg-gray-700 disabled:text-gray-500 text-white text-[11px] font-bold transition-colors"
                                                    >
                                                        Comprar 1
                                                    </button>
                                                    <button
                                                        onClick={() => fusionLoops?.tradeShares(company.id, 10)}
                                                        disabled={!canBuy10}
                                                        className="px-2.5 py-1 rounded bg-emerald-800 hover:bg-emerald-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-[11px] font-bold transition-colors"
                                                    >
                                                        Comprar 10
                                                    </button>
                                                    <button
                                                        onClick={() => fusionLoops?.tradeShares(company.id, -1)}
                                                        disabled={owned < 1}
                                                        className="px-2.5 py-1 rounded bg-rose-700 hover:bg-rose-600 disabled:bg-gray-700 disabled:text-gray-500 text-white text-[11px] font-bold transition-colors"
                                                    >
                                                        Vender 1
                                                    </button>
                                                    <button
                                                        onClick={() => fusionLoops?.tradeShares(company.id, -owned)}
                                                        disabled={owned <= 0}
                                                        className="px-2.5 py-1 rounded bg-rose-900 hover:bg-rose-800 disabled:bg-gray-700 disabled:text-gray-500 text-white text-[11px] font-bold transition-colors"
                                                    >
                                                        Vender Tudo
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        {/* Space Ores Section */}
                        <section>
                            <h3 className="text-sm font-bold text-cyan-300 mb-2 flex items-center gap-2">
                                <span>🛸</span> Minérios Espaciais
                            </h3>
                            {!hasAnySpaceOre ? (
                                <div className="text-center py-3 text-xs text-gray-500 bg-gray-800/30 rounded-lg border border-gray-800">
                                    Nenhum minério espacial em estoque. Despache sua frota na Galáxia!
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    {spaceOreEntries.map(({ oreId, meta, qty }) => {
                                        const unitPrice = Math.floor(meta.price * surplusSellMult);
                                        return (
                                            <div key={oreId} className="bg-gray-800/50 border border-cyan-900/40 rounded-lg p-3 flex flex-col justify-between gap-2">
                                                <div>
                                                    <div className="text-xs font-bold text-gray-200 flex items-center gap-1">
                                                        <span>{meta.emoji}</span>
                                                        <span>{meta.name}</span>
                                                    </div>
                                                    <div className="text-[11px] font-mono text-gray-400 mt-1">
                                                        Estoque: {qty}
                                                    </div>
                                                    <div className="text-[11px] font-mono text-yellow-400">
                                                        {unitPrice} Ouro/un
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => fusionLoops?.sellSpaceOre(oreId)}
                                                    disabled={qty <= 0}
                                                    className="w-full py-1 rounded bg-cyan-700 hover:bg-cyan-600 disabled:bg-gray-700 disabled:text-gray-500 text-white text-[11px] font-bold transition-colors"
                                                >
                                                    Vender Minério
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        {/* Industry Surplus Section */}
                        <section>
                            <h3 className="text-sm font-bold text-amber-300 mb-2 flex items-center gap-2">
                                <span>🏭</span> Excedentes da Indústria
                            </h3>
                            {sellableSurplusItems.length === 0 ? (
                                <div className="text-center py-3 text-xs text-gray-500 bg-gray-800/30 rounded-lg border border-gray-800">
                                    Nenhum excedente industrial disponível para venda.
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {sellableSurplusItems.map(({ item, qty, basePrice }) => {
                                        const unitPrice = Math.floor(basePrice * surplusSellMult);
                                        return (
                                            <div key={item.id} className="bg-gray-800/50 border border-amber-900/40 rounded-lg p-3 flex items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <div className="text-xs font-bold text-gray-200 flex items-center gap-1 truncate">
                                                        <span>{item.emoji}</span>
                                                        <span className="truncate">{item.name}</span>
                                                    </div>
                                                    <div className="text-[11px] font-mono text-gray-400 mt-0.5">
                                                        Estoque: {qty} • {unitPrice} Ouro/un
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-1 shrink-0">
                                                    <button
                                                        onClick={() => fusionLoops?.sellSurplus(item.id, 10)}
                                                        disabled={qty < 10}
                                                        className="px-2 py-1 rounded bg-amber-700 hover:bg-amber-600 disabled:bg-gray-700 disabled:text-gray-500 text-white text-[10px] font-bold transition-colors"
                                                    >
                                                        Vender 10
                                                    </button>
                                                    <button
                                                        onClick={() => fusionLoops?.sellSurplus(item.id, qty)}
                                                        disabled={qty <= 0}
                                                        className="px-2 py-1 rounded bg-amber-800 hover:bg-amber-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-[10px] font-bold transition-colors"
                                                    >
                                                        Vender Tudo
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>
                    </div>
                )}

                {/* Footer */}
                <div className="p-3 bg-gray-950 border-t border-purple-900/50 text-center text-xs text-gray-500 font-mono">
                    "No refunds. No questions."
                </div>

            </div>
        </div>
    );
};
