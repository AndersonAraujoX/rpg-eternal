import React from 'react';
import { Scroll, Trophy, Check, X, Coins, Sparkles, AlertCircle } from 'lucide-react';
import type { Quest } from '../../engine/types';

interface QuestModalProps {
    quests: Quest[];
    onClose: () => void;
    onClaim: (questId: string) => void;
    embedded?: boolean;
}

export const QuestModal: React.FC<QuestModalProps> = ({ quests, onClose, onClaim, embedded = false }) => {

    // Sort: Claimable first, then In Progress, then Completed
    const sortedQuests = [...quests].sort((a, b) => {
        if (a.isCompleted && !a.isClaimed) return -1;
        if (b.isCompleted && !b.isClaimed) return 1;
        if (a.isClaimed && !b.isClaimed) return 1;
        if (!a.isClaimed && b.isClaimed) return -1;
        return 0;
    });

    const content = (
        <div className={embedded ? 'w-full relative' : 'bg-stone-900 border-2 border-stone-700 rounded p-6 max-w-2xl w-full relative'}>
                {/* Header */}
                <div className="flex justify-between items-center mb-6 border-b border-stone-700 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-stone-900 p-2 rounded border border-yellow-600">
                            <Scroll className="text-yellow-400" size={28} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-stone-100">Missões do Dia</h2>
                            <p className="text-stone-400 text-sm">Valem pelas próximas 24 horas</p>
                        </div>
                    </div>
                    <button aria-label="Fechar"
                        onClick={onClose}
                        className="text-stone-400 hover:text-stone-100 transition-colors p-2 hover:bg-stone-800 rounded"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Quest List */}
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                    {sortedQuests.length === 0 ? (
                        <div className="text-center py-10 text-stone-400 bg-stone-800 rounded border border-stone-700 border-dashed">
                            <AlertCircle className="mx-auto mb-2 opacity-50" size={32} />
                            Nenhuma missão ativa. Volte amanhã!
                        </div>
                    ) : (
                        sortedQuests.map((quest) => (
                            <div
                                key={quest.id}
                                className={`
                                    relative p-4 rounded flex items-center justify-between border transition-colors duration-200
                                    ${quest.isClaimed
                                        ? 'bg-stone-800 border-stone-700 opacity-60'
                                        : quest.isCompleted
                                            ? 'bg-stone-900 border-yellow-500'
                                            : 'bg-stone-800 border-stone-700'
                                    }
                                `}
                            >
                                {/* Quest Info */}
                                <div className="flex-1">
                                    <h4 className={`text-lg font-bold mb-1 flex items-center gap-2 ${quest.isClaimed ? 'text-stone-400' : 'text-stone-100'}`}>
                                        {quest.description}
                                        {quest.isCompleted && !quest.isClaimed && (
                                            <span className="text-xs bg-stone-900 text-emerald-400 px-2 py-0.5 rounded border border-stone-700 tabular-nums">CONCLUÍDA</span>
                                        )}
                                        {quest.isClaimed && (
                                            <span className="text-xs bg-stone-700 text-stone-400 px-2 py-0.5 rounded tabular-nums">RESGATADA</span>
                                        )}
                                    </h4>

                                    {/* Progress Bar */}
                                    <div className="flex items-center gap-3">
                                        <div className="flex-1 h-3 bg-stone-900 rounded overflow-hidden border border-stone-700 relative">
                                            <div
                                                className={`h-full transition-all duration-500 ${quest.isCompleted ? 'bg-emerald-500' : 'bg-amber-600'}`}
                                                style={{ width: `${Math.min(100, (quest.progress / quest.target) * 100)}%` }}
                                            />
                                            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-stone-100">
                                                {Math.floor(quest.progress)} / {quest.target}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-2 flex items-center gap-4 text-xs">
                                        <div className="flex items-center gap-1 text-yellow-400 bg-stone-900 px-2 py-0.5 rounded border border-stone-700">
                                            <Trophy size={12} />
                                            Recompensa:
                                        </div>
                                        <div className="text-stone-300">
                                            {quest.reward.type === 'gold' && <span className="text-yellow-400 font-bold flex items-center gap-1"><Coins size={10} /> {quest.reward.amount} Ouro</span>}
                                            {quest.reward.type === 'souls' && <span className="text-stone-200 font-bold flex items-center gap-1"><Sparkles size={10} /> {quest.reward.amount} Almas</span>}
                                            {quest.reward.type === 'voidMatter' && <span className="text-stone-200 font-bold flex items-center gap-1">{quest.reward.amount} Matéria do Vazio</span>}
                                        </div>
                                    </div>
                                </div>

                                {/* Action Button */}
                                <div className="ml-4">
                                    {quest.isClaimed ? (
                                        <div className="bg-stone-800 p-2 rounded border border-stone-700">
                                            <Check className="text-emerald-400" size={24} />
                                        </div>
                                    ) : quest.isCompleted ? (
                                        <button
                                            onClick={() => onClaim(quest.id)}
                                            className="bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold py-2 px-6 rounded transition-transform flex items-center gap-2"
                                        >
                                            <Trophy size={18} />
                                            Resgatar
                                        </button>
                                    ) : (
                                        <div className="text-stone-400 tabular-nums text-xs text-center w-24">
                                            Em andamento...
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="mt-6 text-center text-xs text-stone-400 tabular-nums border-t border-stone-700 pt-4">
                    Novas missões chegam todo dia à 00:00 UTC
                </div>
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="book" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 tabular-nums">
            {content}
        </div>
    );
};
