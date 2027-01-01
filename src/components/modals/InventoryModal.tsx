import { rarityLabel, statLabel } from '../../utils/labels';
import React from 'react';
import { Briefcase, Shield, Sword, Zap, Heart } from 'lucide-react';
import type { Item } from '../../engine/types';
import { formatNumber } from '../../utils';

interface InventoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    items: Item[];
}

const RARITY_COLORS: Record<string, string> = {
    legendary: 'bg-orange-700 text-stone-100',
    epic: 'bg-purple-700 text-stone-100',
    rare: 'bg-blue-700 text-stone-100',
    common: 'bg-stone-600 text-stone-100',
};

const RARITY_ORDER = ['legendary', 'epic', 'rare', 'common'];

export const InventoryModal: React.FC<InventoryModalProps> = ({ isOpen, onClose, items }) => {
    if (!isOpen) return null;

    // --- Aggregate all item stats ---
    const totals: Record<string, number> = {};
    items.forEach(item => {
        if (item.stat && item.value) {
            totals[item.stat] = (totals[item.stat] || 0) + item.value;
        }
        // Count rune bonuses
        item.runes?.forEach(r => {
            if (r.type && r.value) {
                totals[r.type] = (totals[r.type] || 0) + r.value;
            }
        });
    });

    // Rarity counts
    const rarityCounts = RARITY_ORDER.reduce((acc, r) => {
        acc[r] = items.filter(i => i.rarity === r).length;
        return acc;
    }, {} as Record<string, number>);

    // Stat display config
    const STAT_DISPLAY = [
        { key: 'attack', label: 'Ataque Total', icon: <Sword className="w-4 h-4 text-red-400" />, color: 'text-red-400' },
        { key: 'maxHp', label: 'Vida Total', icon: <Heart className="w-4 h-4 text-stone-200" />, color: 'text-stone-200' },
        { key: 'defense', label: 'Defesa Total', icon: <Shield className="w-4 h-4 text-stone-200" />, color: 'text-stone-200' },
        { key: 'magic', label: 'Magia Total', icon: <Zap className="w-4 h-4 text-stone-200" />, color: 'text-stone-200' },
        { key: 'speed', label: 'Velocidade', icon: <Zap className="w-4 h-4 text-yellow-400" />, color: 'text-yellow-400' },
    ];

    // Top legendaries for quick view
    const topLegendaries = items.filter(i => i.rarity === 'legendary').slice(0, 5);

    return (
        <div data-place="armory" className="absolute inset-0 z-40 flex items-center justify-center bg-stone-950">
            <div className="bg-stone-900 border-2 border-stone-500 w-full max-w-lg p-6 rounded relative">
                <button aria-label="Fechar" onClick={onClose} className="absolute top-3 right-3 text-stone-400 hover:text-stone-100 font-bold text-lg">×</button>

                <h2 className="text-stone-300 text-xl font-bold mb-5 flex items-center gap-2">
                    <Briefcase className="w-5 h-5" />
                    Inventário
                    <span className="text-sm font-normal text-stone-400 ml-2">({items.length} itens)</span>
                </h2>

                {/* Rarity badges */}
                <div className="flex gap-2 flex-wrap mb-5">
                    {RARITY_ORDER.map(r => rarityCounts[r] > 0 && (
                        <span key={r} className={`px-2 py-0.5 rounded text-xs font-bold ${RARITY_COLORS[r]}`}>
                            {rarityCounts[r]} {rarityLabel(r)}
                        </span>
                    ))}
                    {items.length === 0 && <span className="text-stone-400 text-sm">Sem itens</span>}
                </div>

                {/* Aggregate stats panel */}
                <div className="bg-stone-800 rounded p-4 mb-4">
                    <div className="text-xs text-stone-400 font-bold mb-3">Bônus Total de Todos os Itens</div>
                    <div className="space-y-2">
                        {STAT_DISPLAY.map(({ key, label, icon, color }) => {
                            const val = totals[key] || 0;
                            return (
                                <div key={key} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-sm text-stone-300">
                                        {icon} {label}
                                    </div>
                                    <span className={`font-bold text-sm ${color}`}>
                                        {val > 0 ? `+${formatNumber(val)}` : '—'}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Top legendaries section */}
                {topLegendaries.length > 0 && (
                    <div className="bg-stone-900 border border-stone-700 rounded p-3 mb-4">
                        <div className="text-xs text-stone-200 font-bold mb-2">Top Lendários</div>
                        <div className="space-y-1">
                            {topLegendaries.map(item => (
                                <div key={item.id} className="flex items-center justify-between text-sm">
                                    <span className="text-stone-200 truncate max-w-[200px]">{item.name}</span>
                                    <span className="text-stone-200 tabular-nums text-xs">+{item.value} {statLabel(item.stat)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Full Item List */}
                <div className="bg-stone-800 rounded border border-stone-700 overflow-hidden flex flex-col max-h-60">
                    <div className="bg-stone-800 p-2 text-xs font-bold text-stone-400 border-b border-stone-700">
                        Todos os Itens
                    </div>
                    <div className="overflow-y-auto p-2 space-y-2 no-scrollbar">
                        {items.length > 0 ? (
                            items.slice().sort((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || b.value - a.value).map((item, index) => (
                                <div key={item.id || index} className={`flex items-center justify-between p-2 rounded text-sm ${item.rarity === 'legendary' ? 'bg-orange-900/30 border border-orange-800/50' :
                                    item.rarity === 'epic' ? 'bg-purple-900/30 border border-purple-800/50' :
                                        item.rarity === 'rare' ? 'bg-blue-900/30 border border-blue-800/50' :
                                            'bg-stone-800 border border-stone-700'
                                    }`}>
                                    <div className="flex flex-col">
                                        <span className={`font-bold ${item.rarity === 'legendary' ? 'text-orange-400' :
                                            item.rarity === 'epic' ? 'text-purple-400' :
                                                item.rarity === 'rare' ? 'text-blue-400' :
                                                    'text-stone-300'
                                            }`}>{item.name}</span>
                                        <span className="text-[10px] text-stone-400">{rarityLabel(item.rarity)}</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-emerald-400 tabular-nums text-xs">+{item.value} {statLabel(item.stat)}</span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center text-stone-400 py-4">
                                <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-30" />
                                <p className="text-xs">Inventário vazio</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
