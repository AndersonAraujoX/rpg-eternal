import { rarityLabel, statLabel } from '../../utils/labels';
import { VOID_STABILIZER_COST } from '../../engine/factoryBonuses';
import React, { useState } from 'react';
import { X, Activity } from 'lucide-react';
import type { Item } from '../../engine/types';
import { formatNumber } from '../../utils';

interface VoidInfusionModalProps {
    isOpen: boolean;
    onClose: () => void;
    items: Item[];
    voidMatter: number;
    actions: {
        infuseItemWithVoid: (itemId: string, useInjector?: boolean) => void;
    };
    industryInventory?: Record<string, number>;
    embedded?: boolean;
}

const RARITY_COLORS: Record<string, string> = {
    legendary: 'text-orange-400 border-orange-900/50 bg-orange-950/10',
    epic: 'text-purple-400 border-purple-900/50 bg-purple-950/10',
    rare: 'text-blue-400 border-blue-900/50 bg-blue-950/10',
    common: 'text-stone-400 border-stone-800/80 bg-stone-900/10',
};

const VOID_AFFIXES_INFO = [
    { name: 'Toque Abissal', effect: '10% de chance de executar chefes abaixo de 20% de HP' },
    { name: 'Dreno de Vácuo', effect: '+2.5% Roubo de Vida global por item infundido' },
    { name: 'Entropia', effect: '+20% de Dano global, mas consome 1% de HP por tick' },
    { name: 'Dobra Espacial', effect: '+12% de chance de Esquiva por item infundido' },
    { name: 'Pacto Sombrio', effect: '+35% Dano Crítico global, mas reduz Defesa em -12%' }
];

export const VoidInfusionModal: React.FC<VoidInfusionModalProps> = ({
    isOpen,
    onClose,
    items = [],
    voidMatter,
    actions,
    industryInventory,
    embedded = false
}) => {
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const [useInjector, setUseInjector] = useState<boolean>(false);

    if (!isOpen) return null;

    const selectedItem = items.find(i => i.id === selectedItemId);
    const stabilizerStock = Math.floor(industryInventory?.[VOID_STABILIZER_COST.itemId] || 0);
    const hasEnoughVoidMatter = voidMatter >= 50;

    const handleInfuse = () => {
        if (selectedItemId) {
            actions.infuseItemWithVoid(selectedItemId, useInjector);
            if (useInjector && stabilizerStock < 2 * VOID_STABILIZER_COST.amount) {
                setUseInjector(false);
            }
        }
    };

    const content = (
        <div className={embedded ? "relative tabular-nums" : "bg-stone-900 border-2 border-stone-700 rounded p-6 max-w-3xl w-full relative"}>
            {!embedded && (
                <button aria-label="Fechar"
                    onClick={onClose}
                    className="absolute top-4 right-4 text-stone-400 hover:text-stone-100 transition-colors"
                >
                    <X size={20} />
                </button>
            )}

                <div className="flex items-center gap-3 mb-6 border-b border-stone-700 pb-4">
                    <div className="p-3 bg-stone-900 rounded border border-stone-700">
                        <Activity className="w-6 h-6 text-stone-200" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-stone-100">
                            Forja do Vazio
                        </h2>
                        <p className="text-stone-400 text-sm">Infundir equipamentos com Matéria do Vazio para despertar afixos corrompidos de extremo poder.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left: Inventory Items list */}
                    <div className="flex flex-col">
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-xs font-bold text-stone-400">Selecione um Equipamento</span>
                            <span className="text-xs text-stone-200 font-bold bg-stone-900 border border-stone-700 px-2 py-0.5 rounded">
                                {formatNumber(voidMatter)} Matéria
                            </span>
                        </div>

                        <div className="bg-stone-950 rounded border border-stone-700 p-2 overflow-y-auto max-h-[45vh] space-y-2">
                            {items.length > 0 ? (
                                items.map(item => {
                                    const rarityColor = RARITY_COLORS[item.rarity] || RARITY_COLORS.common;
                                    const isSelected = selectedItemId === item.id;

                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() => setSelectedItemId(item.id)}
                                            className={`w-full text-left p-3 rounded border flex justify-between items-center transition-colors ${
                                                isSelected 
                                                    ? 'border-stone-700 bg-stone-900' 
                                                    : 'border-stone-700 bg-stone-900 hover:border-stone-700'
                                            }`}
                                        >
                                            <div>
                                                <h4 className={`font-bold text-sm ${isSelected ? 'text-stone-200' : 'text-stone-300'}`}>
                                                    {item.name}
                                                </h4>
                                                <div className="flex gap-2 items-center mt-1">
                                                    <span className={`text-[10px] px-1.5 py-0.2 rounded border font-bold ${rarityColor}`}>
                                                        {rarityLabel(item.rarity)}
                                                    </span>
                                                    {item.voidAffix && (
                                                        <span className="text-[10px] bg-stone-900 border border-stone-700 text-stone-200 px-1.5 py-0.2 rounded font-bold">
                                                            Infundido
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-emerald-400 tabular-nums text-xs font-bold">
                                                    +{formatNumber(item.value)} {statLabel(item.stat)}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })
                            ) : (
                                <div className="text-center text-stone-400 py-10 text-xs">
                                    Nenhum item disponível no inventário.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: Infusion Detail / Action Panel */}
                    <div className="bg-stone-950 p-4 rounded border border-stone-700 flex flex-col justify-between">
                        {selectedItem ? (
                            <div className="space-y-4">
                                <div className="border-b border-stone-700 pb-3">
                                    <span className="text-[10px] text-stone-200 font-bold block">Item Selecionado</span>
                                    <h3 className="font-bold text-stone-200 text-base">{selectedItem.name}</h3>
                                    <p className="text-xs text-stone-400 mt-1">
                                        Atributo Base: <span className="text-emerald-400 font-bold">+{selectedItem.value} {statLabel(selectedItem.stat)}</span>
                                    </p>
                                    {selectedItem.voidAffix && (
                                        <div className="mt-2.5 p-2 bg-stone-900 border border-stone-700 rounded text-xs text-stone-200">
                                            Afixo Atual: <span className="font-bold text-stone-200">{selectedItem.voidAffix.name}</span>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <h4 className="text-xs font-bold text-stone-400 mb-2.5">Afixos do Vazio Possíveis:</h4>
                                    <div className="space-y-2 bg-stone-950 p-3 rounded border border-stone-700 text-[10px]">
                                        {VOID_AFFIXES_INFO.map((aff, i) => (
                                            <div key={i} className="flex flex-col border-b border-stone-700 pb-1.5 last:border-b-0 last:pb-0">
                                                <span className="text-stone-200 font-bold">{aff.name}</span>
                                                <span className="text-stone-400 mt-0.5">{aff.effect}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-2 border-t border-stone-700">
                                    <div className="flex justify-between items-center text-xs mb-3">
                                        <span className="text-stone-400">Custo da Infusão:</span>
                                        <span className={`font-bold ${hasEnoughVoidMatter ? 'text-stone-200' : 'text-red-400'}`}>
                                            50 Matéria (Você tem {voidMatter})
                                        </span>
                                    </div>

                                    {/* L6-4: Estabilizador de Matéria */}
                                    <div className="flex items-center justify-between p-2.5 bg-stone-900 border border-stone-700 rounded mb-3">
                                        <div className="flex flex-col text-left">
                                            <span className="text-[11px] font-bold text-stone-200">Estabilizador de Matéria</span>
                                            <span className="text-[10px] text-stone-400">Garante afixos 100% positivos. (Circuitos Avançados: {stabilizerStock}/{VOID_STABILIZER_COST.amount})</span>
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={useInjector}
                                            disabled={stabilizerStock < VOID_STABILIZER_COST.amount}
                                            onChange={(e) => setUseInjector(e.target.checked)}
                                            className="w-4 h-4 rounded text-stone-300 bg-stone-900 border-stone-700 focus:ring-stone-700 cursor-pointer disabled:cursor-not-allowed"
                                        />
                                    </div>

                                    <button
                                        onClick={handleInfuse}
                                        disabled={!hasEnoughVoidMatter}
                                        className={`w-full py-2.5 rounded text-sm font-bold border transition-colors ${
                                            hasEnoughVoidMatter 
                                                ? 'bg-amber-600 hover:bg-amber-500 border-stone-700 text-stone-950' 
                                                : 'bg-stone-800 border-stone-700 text-stone-400 cursor-not-allowed'
                                        }`}
                                    >
                                        Infundir com Vazio
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col justify-center items-center text-center p-6">
                                <h4 className="font-bold text-stone-300">Escolha um item para Infundir</h4>
                                <p className="text-xs text-stone-400 px-4 mt-2 leading-relaxed">
                                    Selecione qualquer item do seu inventário no painel esquerdo para visualizar os afixos disponíveis e realizar a infusão.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="eternity" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 tabular-nums">
            {content}
        </div>
    );
};
