import React from 'react';
import { BarChart2, Clock, Swords, Skull, Coins, MousePointer, X } from 'lucide-react';
import type { GameStats } from '../../engine/types';
import { formatNumber } from '../../utils';

interface StatisticsModalProps {
    isOpen: boolean;
    onClose: () => void;
    stats: GameStats;
}

export const StatisticsModal: React.FC<StatisticsModalProps> = ({ isOpen, onClose, stats }) => {
    if (!isOpen) return null;

    const formatTime = (seconds: number) => {
        if (!seconds || isNaN(seconds)) return "0h 0m 0s";
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = Math.floor(seconds % 60);
        return `${h}h ${m}m ${s}s`;
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 w-full max-w-lg p-6 rounded relative">
                <button aria-label="Fechar" onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-stone-100">
                    <X size={24} />
                </button>

                <h2 className="text-3xl font-bold text-stone-200 mb-6 flex items-center gap-3">
                    <BarChart2 size={32} /> Estatísticas da Vida
                </h2>

                <div className="grid grid-cols-1 gap-4">
                    <StatRow icon={<Coins size={20} className="text-yellow-400" />} label="Ouro Total Ganho" value={formatNumber(stats.totalGoldEarned)} />
                    <StatRow icon={<Skull size={20} className="text-red-400" />} label="Mortes Totais" value={formatNumber(stats.totalKills)} />
                    <StatRow icon={<Skull size={20} className="text-stone-200" />} label="Chefes Derrotados" value={formatNumber(stats.bossKills)} />
                    <StatRow icon={<MousePointer size={20} className="text-stone-200" />} label="Cliques Totais" value={formatNumber(stats.clicks)} />
                    <StatRow icon={<Swords size={20} className="text-stone-200" />} label="Dano Total Causado" value={formatNumber(stats.totalDamageDealt)} />
                    <StatRow icon={<Clock size={20} className="text-emerald-400" />} label="Tempo de Jogo" value={formatTime(stats.playTime)} />
                </div>
            </div>
        </div>
    );
};

const StatRow: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
    <div className="flex items-center justify-between bg-stone-800 p-4 rounded border border-stone-700 hover:border-stone-500 transition-colors">
        <div className="flex items-center gap-3 text-stone-300">
            {icon}
            <span className="font-medium">{label}</span>
        </div>
        <div className="text-xl font-bold text-stone-100 tabular-nums">{value}</div>
    </div>
);
