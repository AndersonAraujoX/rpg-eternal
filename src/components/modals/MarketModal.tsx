import React, { useState } from 'react';
import { ItemBadge } from '../industry/ItemBadge';
import { X, ShoppingBag, Clock, AlertTriangle, TrendingUp, TrendingDown, Minus, Lock } from 'lucide-react';
import type { MarketItem, MarketTrend, Resources } from '../../engine/types';
import type { GlobalModifiers } from '../../engine/modifiersManager';
import type { FusionLoops } from '../../hooks/useFusionLoops';
import { getTrendEconomyEffects } from '../../engine/marketDynamics';
import { SPACE_ORES } from '../../engine/spaceFleet';
import { INDUSTRY_ITEMS, getSurplusPrice } from '../../engine/industry';
import { getLockedMarketCatalog } from '../../engine/market';
import {
    ARBITRAGE_CONTRACTS, ARBITRAGE_CURRENCY_LABELS,
    calculateMaxAffordableShares, getArbitrageOffer,
    getDiscountedMarketCost, getMarketBuildingBonuses
} from '../../engine/marketLateGame';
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
    marketHallLevel?: number;
    unlockedMegTechs?: string[];
    embedded?: boolean;
    /** Posto de trabalho do Mercado */
    children?: React.ReactNode;
}

const CURRENCY_LABELS: Record<MarketItem['currency'], string> = {
    gold: 'Ouro', divinity: 'Divindade', voidMatter: 'Matéria do Vazio'
};

export const MarketModal: React.FC<MarketModalProps> = ({
    isOpen, onClose, stock, buyItem, gold, divinity, voidMatter, timer, resources, sellOre, globalModifiers,
    fusionLoops, marketTrend, industryInventory, marketHallLevel = 0, unlockedMegTechs = [], embedded = false, children
}) => {
    const [activeTab, setActiveTab] = useState<'market' | 'exchange' | 'contracts'>('market');

    if (!isOpen) return null;

    const lockedCatalogItems = getLockedMarketCatalog(unlockedMegTechs);

    const marketBonuses = getMarketBuildingBonuses(marketHallLevel);
    const discountPct = Math.round(marketBonuses.purchaseDiscount * 100);
    const bonusPct = Math.round((marketBonuses.sellPriceMultiplier - 1) * 100);

    // ── Cálculos de preço de minério ──────────────────────────────────────────
    const oreBonus = globalModifiers?.market?.metalOrePriceBonus || 1.0;
    // L5-4: Economia de Guerra — preços de minérios triplicam com o World Boss vivo
    const warBonus = globalModifiers?.market?.warEconomyPriceMultiplier || 1.0;
    const isWarEconomyActive = warBonus > 1.0;
    const totalOreMultiplier = oreBonus * warBonus * (globalModifiers?.market?.surplusSellMultiplier || 1.0);

    // ── Bolsa & Excedentes (Ciclo 4) ──────────────────────────────────────────
    const { surplusSellMult } = getTrendEconomyEffects(marketTrend?.type);
    const effectiveSurplusSellMult = Number((surplusSellMult * marketBonuses.sellPriceMultiplier).toFixed(2));
    const isBoomMarket = surplusSellMult > 1;
    const companies = fusionLoops?.state.companies ?? [];
    const holdings = fusionLoops?.state.portfolio.holdings ?? {};
    const totalDividendsEarned = fusionLoops?.state.portfolio.totalDividendsEarned ?? 0;
    const contractPurchases = fusionLoops?.state.contractPurchases ?? {};
    const contractResetSeconds = fusionLoops?.contractResetSecondsLeft ?? 600;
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

    const formatTime = (seconds: number) => {
        if (!seconds || isNaN(seconds)) return "0:00";
        const s = Math.floor(seconds);
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec.toString().padStart(2, '0')}`;
    };

    const content = (
        <div className={embedded ? "bg-stone-900 border border-stone-700 rounded w-full overflow-hidden flex flex-col relative tabular-nums" : "bg-stone-900 border-2 border-stone-700 rounded w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col relative"}>

                {/* Header */}
                <div className="p-4 border-b border-stone-700 flex justify-between items-center bg-stone-900">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-stone-900 rounded">
                            <ShoppingBag className="w-6 h-6 text-stone-200" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h2 className="text-xl font-bold text-stone-100">Mercado Negro</h2>
                                {marketBonuses.level > 0 && (
                                    <span
                                        data-testid="market-hall-badge"
                                        className="px-2 py-0.5 rounded bg-stone-800 border border-stone-600 text-[10px] font-bold text-amber-400 tabular-nums"
                                    >
                                        Mercado Central Nv. {marketBonuses.level} · -{discountPct}% Compra · +{bonusPct}% Venda/Div.
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-stone-200">
                                <Clock className="w-3 h-3" />
                                <span>Fecha em: {formatTime(timer)}</span>
                            </div>
                        </div>
                    </div>
                    {!embedded && (
                        <button aria-label="Fechar" onClick={onClose} className="p-1 hover:bg-stone-800 rounded transition-colors">
                            <X className="w-6 h-6 text-stone-400" />
                        </button>
                    )}
                </div>

                {/* War Economy Banner — L5-4 */}
                {isWarEconomyActive && (
                    <div className="px-4 py-2 bg-red-950 border-b border-red-800 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                        <p className="text-xs text-red-400 font-semibold">
                            Economia de Guerra Ativa — World Boss presente! Preços de minérios +{Math.round((warBonus - 1) * 100)}% por escassez.
                        </p>
                    </div>
                )}

                {marketTrend && <MarketTrendBanner trend={marketTrend} />}

                {/* Internal Tabs (only when fusionLoops is provided) */}
                {fusionLoops && (
                    <div className="px-4 py-2 bg-stone-950 border-b border-stone-700 flex gap-2">
                        <button
                            onClick={() => setActiveTab('market')}
                            className={`px-3 py-1.5 rounded text-xs font-bold transition-colors ${currentTab === 'market'
                                ? 'bg-amber-600 text-stone-950'
                                : 'bg-stone-800 text-stone-400 hover:text-stone-100'
                                }`}
                        >
                            Mercado Negro
                        </button>
                        <button
                            onClick={() => setActiveTab('exchange')}
                            className={`px-3 py-1.5 rounded text-xs font-bold transition-colors ${currentTab === 'exchange'
                                ? 'bg-amber-600 text-stone-950'
                                : 'bg-stone-800 text-stone-400 hover:text-stone-100'
                                }`}
                        >
                            Bolsa & Excedentes
                        </button>
                        <button
                            onClick={() => setActiveTab('contracts')}
                            className={`px-3 py-1.5 rounded text-xs font-bold transition-colors ${currentTab === 'contracts'
                                ? 'bg-amber-600 text-stone-950'
                                : 'bg-stone-800 text-stone-400 hover:text-stone-100'
                                }`}
                        >
                            Contratos
                        </button>
                    </div>
                )}

                {currentTab === 'market' ? (
                <>
                <div className="overflow-y-auto flex-1 min-h-0">
                {children && <div className="px-4 pt-4 [&>section]:mb-0">{children}</div>}
                {/* Stock Grid */}
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {stock.length === 0 ? (
                        <div className="col-span-2 text-center py-10 text-stone-400">
                            Esgotado
                        </div>
                    ) : (
                        stock.map((item) => {
                            const effectiveCost = getDiscountedMarketCost(item.cost, marketBonuses.level);
                            const canAfford =
                                item.currency === 'gold' ? gold >= effectiveCost :
                                    item.currency === 'divinity' ? divinity >= effectiveCost :
                                        item.currency === 'voidMatter' ? voidMatter >= effectiveCost : false;

                            return (
                                <div key={item.id} className="bg-stone-800 border border-stone-700 p-4 rounded flex items-center justify-between group hover:border-stone-500 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="text-3xl grayscale group-hover:grayscale-0 transition-colors">{item.emoji}</div>
                                        <div>
                                            <h3 className="font-bold text-stone-200">{item.name}</h3>
                                            <p className="text-xs text-stone-400">{item.description}</p>
                                            <p className={`text-sm tabular-nums mt-1 ${canAfford ? 'text-emerald-400' : 'text-red-400'}`}>
                                                {formatNumber(effectiveCost)} {CURRENCY_LABELS[item.currency]}
                                                {effectiveCost < item.cost && (
                                                    <span className="ml-1.5 text-[11px] text-stone-500 line-through">
                                                        {formatNumber(item.cost)}
                                                    </span>
                                                )}
                                                {item.stock > 1 ? `, restam ${item.stock}` : ''}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => buyItem(item)}
                                        disabled={!canAfford}
                                        className={`px-3 py-1.5 rounded text-sm font-bold transition-colors ${canAfford
                                            ? 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                            }`}
                                    >
                                        Comprar
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Locked M.E.G. Goods Preview */}
                {lockedCatalogItems.length > 0 && (
                    <div className="px-4 pb-4" data-testid="market-meg-locked-section">
                        <div className="border border-stone-800 bg-stone-950 rounded p-3">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-stone-300 mb-2">
                                <Lock className="w-3.5 h-3.5 text-stone-400" />
                                <span>Mercadorias Bloqueadas (Tecnologias M.E.G.)</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {lockedCatalogItems.map(entry => (
                                    <div
                                        key={entry.id}
                                        data-testid={`market-locked-${entry.id}`}
                                        className="p-2 rounded border border-stone-800 bg-stone-900 flex items-center gap-2.5"
                                    >
                                        <span className="text-lg opacity-50">{entry.emoji}</span>
                                        <div className="min-w-0">
                                            <div className="text-xs font-semibold text-stone-300 truncate">{entry.name}</div>
                                            <div className="text-[10px] text-stone-500 truncate">{entry.description}</div>
                                            <div className="text-[10px] text-amber-400 font-semibold mt-0.5 truncate">
                                                M.E.G.: {entry.requiredMegTechName}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Sell Raw Ores Section */}
                <div className="p-4 border-t border-stone-700 bg-stone-950">
                    <h3 className="text-sm font-bold text-stone-200 mb-3 flex items-center gap-2">
                        Vender Minérios Brutos
                        {isWarEconomyActive && (
                            <span className="ml-auto flex items-center gap-1 bg-red-950 border border-red-800 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded">
                                <AlertTriangle className="w-3 h-3" />
                                +{Math.round((warBonus - 1) * 100)}% Escassez
                            </span>
                        )}
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        {/* Copper Ore */}
                        <div className={`bg-stone-800 border p-3 rounded flex items-center justify-between ${isWarEconomyActive ? 'border-red-800' : 'border-stone-700'}`}>
                            <div>
                                <div className="font-bold text-stone-300 text-xs flex items-center gap-1">
                                    Minério de Cobre
                                </div>
                                <div className="text-xs text-stone-400 tabular-nums mt-0.5">
                                    Estoque: {resources.copper || 0}
                                </div>
                                <div className={`text-xs tabular-nums mt-1 ${isWarEconomyActive ? 'text-red-400' : 'text-yellow-400'}`}>
                                    Preço: {Math.floor(10 * totalOreMultiplier)} Ouro
                                    
                                </div>
                            </div>
                            <div className="flex flex-col gap-1">
                                <button
                                    onClick={() => sellOre('copper', 100)}
                                    disabled={(resources.copper || 0) < 100}
                                    className="px-2 py-1 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-[10px] text-stone-200 font-bold rounded transition-colors"
                                >
                                    Vender 100
                                </button>
                                <button
                                    onClick={() => sellOre('copper', resources.copper || 0)}
                                    disabled={!(resources.copper && resources.copper > 0)}
                                    className="px-2 py-1 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-[10px] text-stone-200 font-bold rounded transition-colors"
                                >
                                    Tudo
                                </button>
                            </div>
                        </div>

                        {/* Iron Ore */}
                        <div className={`bg-stone-800 border p-3 rounded flex items-center justify-between ${isWarEconomyActive ? 'border-red-800' : 'border-stone-700'}`}>
                            <div>
                                <div className="font-bold text-stone-300 text-xs flex items-center gap-1">
                                    Minério de Ferro
                                </div>
                                <div className="text-xs text-stone-400 tabular-nums mt-0.5">
                                    Estoque: {resources.iron || 0}
                                </div>
                                <div className={`text-xs tabular-nums mt-1 ${isWarEconomyActive ? 'text-red-400' : 'text-yellow-400'}`}>
                                    Preço: {Math.floor(20 * totalOreMultiplier)} Ouro
                                    
                                </div>
                            </div>
                            <div className="flex flex-col gap-1">
                                <button
                                    onClick={() => sellOre('iron', 100)}
                                    disabled={(resources.iron || 0) < 100}
                                    className="px-2 py-1 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-[10px] text-stone-200 font-bold rounded transition-colors"
                                >
                                    Vender 100
                                </button>
                                <button
                                    onClick={() => sellOre('iron', resources.iron || 0)}
                                    disabled={!(resources.iron && resources.iron > 0)}
                                    className="px-2 py-1 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-[10px] text-stone-200 font-bold rounded transition-colors"
                                >
                                    Tudo
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                </div>
                </>
                ) : currentTab === 'exchange' ? (
                    <div className="p-4 overflow-y-auto flex-1 space-y-5">
                        {/* Market Trend / Surplus Multiplier Highlight */}
                        <div className={`p-3 rounded border flex items-center justify-between gap-3 ${isBoomMarket
                            ? 'bg-stone-900 border-stone-700'
                            : 'bg-stone-800 border-stone-700'
                            }`}>
                            <div>
                                <div className="text-xs font-bold text-stone-200">
                                    Tendência Atual: {marketTrend?.name || 'Mercado Estável'}
                                </div>
                                <div className="text-[11px] text-stone-400">
                                    {isBoomMarket
                                        ? 'Alta demanda! Excedentes e minérios espaciais estão valorizados.'
                                        : 'Venda de minérios espaciais e excedentes industriais com bônus do Mercado Central.'}
                                </div>
                                {totalDividendsEarned > 0 && (
                                    <div className="text-[11px] text-emerald-400 tabular-nums mt-1">
                                        Dividendos recebidos: {formatNumber(totalDividendsEarned)} Ouro
                                    </div>
                                )}
                            </div>
                            <div className={`px-3 py-1 rounded tabular-nums text-xs font-bold border shrink-0 ${isBoomMarket
                                ? 'bg-stone-900 border-emerald-400 text-emerald-400'
                                : 'bg-stone-900 border-stone-700 text-stone-300'
                                }`}>
                                Multiplicador de Venda: {effectiveSurplusSellMult}x
                            </div>
                        </div>

                        {/* Stock Exchange Section */}
                        <section>
                            <h3 className="text-sm font-bold text-emerald-400 mb-2 flex items-center gap-2">
                                Bolsa de Valores
                                <span className="ml-auto text-xs tabular-nums text-yellow-400">
                                    Ouro: {formatNumber(gold)}
                                </span>
                            </h3>
                            {companies.length === 0 ? (
                                <div className="text-center py-4 text-xs text-stone-400 bg-stone-800 rounded border border-stone-700">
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
                                        const maxAffordable = calculateMaxAffordableShares(gold, company.currentPrice);

                                        return (
                                            <div
                                                key={company.id}
                                                className="bg-stone-800 border border-stone-700 rounded p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                            >
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-[10px] tabular-nums font-bold text-stone-200">
                                                            {company.symbol}
                                                        </span>
                                                        <span className="font-bold text-sm text-stone-100 truncate">
                                                            {company.name}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-3 mt-1 text-xs tabular-nums flex-wrap">
                                                        <span className="text-yellow-400">
                                                            {formatNumber(company.currentPrice)} Ouro
                                                        </span>
                                                        <span className={`inline-flex items-center gap-0.5 ${diff > 0 ? 'text-emerald-400' : diff < 0 ? 'text-red-400' : 'text-stone-400'}`}>
                                                            {diff > 0 ? <TrendingUp className="w-3 h-3" /> : diff < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                                                            {diff > 0 ? '+' : ''}{diff} ({diff > 0 ? '+' : ''}{diffPct.toFixed(1)}%)
                                                        </span>
                                                        <span className="text-stone-200">
                                                            Ações: {owned}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                                                    <button
                                                        onClick={() => fusionLoops?.tradeShares(company.id, 1)}
                                                        disabled={!canBuy1}
                                                        className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 disabled:bg-stone-700 disabled:text-stone-950 text-stone-950 text-[11px] font-bold transition-colors"
                                                    >
                                                        Comprar 1
                                                    </button>
                                                    <button
                                                        onClick={() => fusionLoops?.tradeShares(company.id, 10)}
                                                        disabled={!canBuy10}
                                                        className="px-2.5 py-1 rounded bg-stone-900 hover:bg-stone-700 disabled:bg-stone-700 disabled:text-stone-500 text-stone-100 text-[11px] font-bold transition-colors"
                                                    >
                                                        Comprar 10
                                                    </button>
                                                    <button
                                                        onClick={() => fusionLoops?.tradeShares(company.id, maxAffordable)}
                                                        disabled={maxAffordable < 1}
                                                        className="px-2.5 py-1 rounded bg-stone-900 border border-amber-600/60 hover:bg-stone-700 disabled:border-stone-700 disabled:bg-stone-800 disabled:text-stone-500 text-amber-400 text-[11px] font-bold tabular-nums transition-colors"
                                                    >
                                                        MÁX ({maxAffordable})
                                                    </button>
                                                    <button
                                                        onClick={() => fusionLoops?.tradeShares(company.id, -1)}
                                                        disabled={owned < 1}
                                                        className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 disabled:bg-stone-700 disabled:text-stone-950 text-stone-950 text-[11px] font-bold transition-colors"
                                                    >
                                                        Vender 1
                                                    </button>
                                                    <button
                                                        onClick={() => fusionLoops?.tradeShares(company.id, -owned)}
                                                        disabled={owned <= 0}
                                                        className="px-2.5 py-1 rounded bg-stone-900 hover:bg-stone-800 disabled:bg-stone-700 disabled:text-stone-500 text-stone-100 text-[11px] font-bold transition-colors"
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
                            <h3 className="text-sm font-bold text-stone-200 mb-2 flex items-center gap-2">
                                Minérios Espaciais
                            </h3>
                            {!hasAnySpaceOre ? (
                                <div className="text-center py-3 text-xs text-stone-400 bg-stone-800 rounded border border-stone-700">
                                    Nenhum minério espacial em estoque. Despache sua frota na Galáxia!
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    {spaceOreEntries.map(({ oreId, meta, qty }) => {
                                        const unitPrice = Math.floor(meta.price * effectiveSurplusSellMult);
                                        return (
                                            <div key={oreId} className="bg-stone-800 border border-stone-700 rounded p-3 flex flex-col justify-between gap-2">
                                                <div>
                                                    <div className="text-xs font-bold text-stone-200 flex items-center gap-1">
                                                        <span>{meta.emoji}</span>
                                                        <span>{meta.name}</span>
                                                    </div>
                                                    <div className="text-[11px] tabular-nums text-stone-400 mt-1">
                                                        Estoque: {qty}
                                                    </div>
                                                    <div className="text-[11px] tabular-nums text-yellow-400">
                                                        {unitPrice} Ouro/un
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => fusionLoops?.sellSpaceOre(oreId)}
                                                    disabled={qty <= 0}
                                                    className="w-full py-1 rounded bg-amber-600 hover:bg-amber-500 disabled:bg-stone-700 disabled:text-stone-950 text-stone-950 text-[11px] font-bold transition-colors"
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
                            <h3 className="text-sm font-bold text-stone-200 mb-2 flex items-center gap-2">
                                Excedentes da Indústria
                            </h3>
                            {sellableSurplusItems.length === 0 ? (
                                <div className="text-center py-3 text-xs text-stone-400 bg-stone-800 rounded border border-stone-700">
                                    Nenhum excedente industrial disponível para venda.
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {sellableSurplusItems.map(({ item, qty, basePrice }) => {
                                        const unitPrice = Math.floor(basePrice * effectiveSurplusSellMult);
                                        return (
                                            <div key={item.id} className="bg-stone-800 border border-stone-700 rounded p-3 flex items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <div className="text-xs font-bold text-stone-200 flex items-center gap-1 truncate">
                                                        <ItemBadge itemId={item.id} />
                                                        <span className="truncate" aria-hidden>{item.name}</span>
                                                    </div>
                                                    <div className="text-[11px] tabular-nums text-stone-400 mt-0.5">
                                                        Estoque: {qty} • {unitPrice} Ouro/un
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-1 shrink-0">
                                                    <button
                                                        onClick={() => fusionLoops?.sellSurplus(item.id, 10)}
                                                        disabled={qty < 10}
                                                        className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-500 disabled:bg-stone-700 disabled:text-stone-950 text-stone-950 text-[10px] font-bold transition-colors"
                                                    >
                                                        Vender 10
                                                    </button>
                                                    <button
                                                        onClick={() => fusionLoops?.sellSurplus(item.id, qty)}
                                                        disabled={qty <= 0}
                                                        className="px-2 py-1 rounded bg-stone-800 hover:bg-stone-700 disabled:bg-stone-700 disabled:text-stone-500 text-stone-100 text-[10px] font-bold transition-colors"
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
                ) : (
                    <div className="p-4 overflow-y-auto flex-1 space-y-4">
                        <div className="p-3 rounded border border-stone-700 bg-stone-800 flex items-center justify-between gap-3">
                            <div>
                                <div className="text-xs font-bold text-stone-100">
                                    Contratos de Arbitragem Late-Game
                                </div>
                                <div className="text-[11px] text-stone-400">
                                    Converta excesso de ouro em moedas cósmicas. Em <span className="text-stone-200 font-semibold">Crash/Baixa</span> os lotes ficam mais baratos; em <span className="text-stone-200 font-semibold">Boom/Alta</span> rendem mais.
                                </div>
                            </div>
                            <div className="px-2.5 py-1 rounded bg-stone-900 border border-stone-700 text-[11px] text-stone-300 tabular-nums shrink-0 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-amber-400" />
                                <span>Lotes: {formatTime(contractResetSeconds)}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {ARBITRAGE_CONTRACTS.map(contract => {
                                const offer = getArbitrageOffer(
                                    contract,
                                    marketBonuses.level,
                                    marketTrend?.type,
                                    contractPurchases[contract.id] || 0,
                                    unlockedMegTechs
                                );
                                const canAfford = offer.unlocked && gold >= offer.goldCost;

                                return (
                                    <div
                                        key={contract.id}
                                        data-testid={`arbitrage-${contract.id}`}
                                        className={`p-4 rounded border flex flex-col justify-between gap-3 ${offer.unlocked
                                            ? 'bg-stone-800 border-stone-700'
                                            : 'bg-stone-950 border-stone-800'
                                            }`}
                                    >
                                        <div>
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl">{contract.emoji}</span>
                                                    <h3 className="text-sm font-bold text-stone-100">{contract.name}</h3>
                                                </div>
                                                {!offer.unlocked && (
                                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-[10px] font-bold text-stone-400 shrink-0">
                                                        <Lock className="w-3 h-3" />
                                                        {marketBonuses.level < offer.requiredLevel ? `Nv. ${offer.requiredLevel}` : 'M.E.G.'}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-stone-400 mt-1">{contract.description}</p>
                                            <div className="mt-3 space-y-1 text-xs tabular-nums">
                                                <div className="flex justify-between">
                                                    <span className="text-stone-400">Custo atual</span>
                                                    <span className={canAfford ? 'text-yellow-400 font-bold' : 'text-red-400 font-bold'}>
                                                        {formatNumber(offer.goldCost)} Ouro
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-stone-400">Recebe</span>
                                                    <span className="text-emerald-400 font-bold">
                                                        +{formatNumber(offer.rewardAmount)} {ARBITRAGE_CURRENCY_LABELS[contract.rewardCurrency]}
                                                    </span>
                                                </div>
                                                {offer.purchasesCount > 0 && (
                                                    <div className="text-[10px] text-stone-500">
                                                        Lotes comprados neste ciclo: {offer.purchasesCount}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => fusionLoops?.executeContract(contract.id)}
                                            disabled={!canAfford}
                                            className={`w-full py-2 rounded text-xs font-bold transition-colors ${canAfford
                                                ? 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                                                : 'bg-stone-900 border border-stone-800 text-stone-500 cursor-not-allowed'
                                                }`}
                                        >
                                            {!offer.unlocked
                                                ? marketBonuses.level < offer.requiredLevel
                                                    ? `Requer Mercado Central Nv. ${offer.requiredLevel}`
                                                    : `Requer M.E.G.: ${offer.missingMegTechName}`
                                                : canAfford
                                                    ? 'Executar Contrato'
                                                    : 'Ouro Insuficiente'}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="p-3 bg-stone-950 border-t border-stone-700 text-center text-xs text-stone-400 tabular-nums">
                    "Sem reembolso. Sem perguntas."
                </div>

        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="town" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 tabular-nums">
            {content}
        </div>
    );
};
