import React from 'react';
import { Trophy, X, Crown, Medal } from 'lucide-react';
import type { LeaderboardEntry } from '../../engine/types';

interface LeaderboardModalProps {
    isOpen: boolean;
    onClose: () => void;
    entries: LeaderboardEntry[];
    currentPower: number;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ isOpen, onClose, entries, currentPower }) => {
    if (!isOpen) return null;

    // Criar entrada do jogador
    const playerEntry: LeaderboardEntry = {
        id: 'player',
        name: 'Você',
        power: currentPower,
        avatar: '🧙‍♂️',
        isPlayer: true
    };

    // Mesclar e ordenar
    const allEntries = [...entries, playerEntry].sort((a, b) => b.power - a.power);

    // Encontrar rank do jogador
    const playerRank = allEntries.findIndex(e => e.isPlayer) + 1;

    const getRankIcon = (rank: number) => {
        if (rank === 1) return <Crown className="text-yellow-400" size={20} />;
        if (rank === 2) return <Medal className="text-stone-300" size={20} />;
        if (rank === 3) return <Medal className="text-stone-300" size={20} />;
        return <span className="text-stone-400 tabular-nums w-5 text-center">{rank}</span>;
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 rounded w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden">
                {/* Cabeçalho */}
                <div className="p-4 bg-stone-900 border-b border-stone-700 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-stone-100 flex items-center gap-2">
                        <Trophy className="text-yellow-400" /> Classificação Global
                    </h2>
                    <button aria-label="Fechar" onClick={onClose} className="text-stone-400 hover:text-stone-100">
                        <X size={24} />
                    </button>
                </div>

                {/* Lista */}
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {allEntries.map((entry, index) => {
                        const rank = index + 1;
                        const isMe = entry.isPlayer;
                        return (
                            <div
                                key={entry.id}
                                className={`flex items-center gap-4 p-3 rounded border ${isMe
                                    ? 'bg-stone-900 border-yellow-500'
                                    : 'bg-stone-800 border-stone-700'
                                    }`}
                            >
                                <div className="flex items-center justify-center w-8 font-bold text-xl">
                                    {getRankIcon(rank)}
                                </div>
                                <div className="text-2xl">{entry.avatar}</div>
                                <div className="flex-1">
                                    <div className={`font-bold ${isMe ? 'text-yellow-400' : 'text-stone-200'}`}>
                                        {entry.name} {isMe && '(Você)'}
                                    </div>
                                    <div className="text-xs text-stone-400">
                                        Rank {rank}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-stone-200 tabular-nums font-bold">
                                        {entry.power.toLocaleString()} POD
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Rodapé / Resumo do Meu Rank */}
                <div className="p-4 bg-stone-800 border-t border-stone-700 flex justify-between items-center text-sm">
                    <span className="text-stone-400">Seu Rank:</span>
                    <span className={`font-bold text-xl ${playerRank <= 10 ? 'text-yellow-400' : 'text-stone-100'}`}>
                        #{playerRank}
                    </span>
                </div>
            </div>
        </div>
    );
};
