import { resourceLabel } from '../../utils/labels';
import React, { useState } from 'react';
import { X, Calendar, Check, Gift } from 'lucide-react';
import type { DailyQuest, GameStats } from '../../engine/types';
import { LOGIN_REWARDS } from '../../engine/dailies';
import { formatNumber } from '../../utils';

interface DailyRewardsModalProps {
    onClose: () => void;
    dailyQuests: DailyQuest[];
    gameStats: GameStats;
    claimLoginReward: () => void;
    claimDailyQuest: (id: string) => void;
    dailyLoginClaimed: boolean;
    embedded?: boolean;
}

export const DailyRewardsModal: React.FC<DailyRewardsModalProps> = ({
    onClose,
    dailyQuests,
    gameStats,
    claimLoginReward,
    claimDailyQuest,
    dailyLoginClaimed,
    embedded = false
}) => {
    const [activeTab, setActiveTab] = useState<'login' | 'quests'>('login');
    const streak = gameStats.loginStreak || 1;

    const content = (
        <div className={embedded ? 'w-full flex flex-col' : 'bg-stone-800 border border-stone-600 rounded max-w-2xl w-full flex flex-col max-h-[80vh]'}>
                {/* Cabeçalho */}
                <div className="flex justify-between items-center p-4 border-b border-stone-700 bg-stone-900 rounded-t">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-stone-200">
                        <Calendar className="w-6 h-6" />
                        Recompensas Diárias
                    </h2>
                    <button aria-label="Fechar" onClick={onClose} className="p-1 hover:bg-white rounded transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Abas */}
                <div className="flex border-b border-stone-700">
                    <button
                        onClick={() => setActiveTab('login')}
                        className={`flex-1 p-3 font-medium transition-colors ${activeTab === 'login' ? 'bg-stone-700 text-stone-100' : 'hover:bg-stone-700 text-stone-400'
                            }`}
                    >
                        Bônus de Login
                    </button>
                    <button
                        onClick={() => setActiveTab('quests')}
                        className={`flex-1 p-3 font-medium transition-colors ${activeTab === 'quests' ? 'bg-stone-700 text-stone-100' : 'hover:bg-stone-700 text-stone-400'
                            }`}
                    >
                        Missões Diárias
                    </button>
                </div>

                {/* Conteúdo */}
                <div className="p-6 overflow-y-auto flex-1">
                    {activeTab === 'login' && (
                        <div className="space-y-6">
                            <div className="text-center">
                                <p className="text-stone-400 mb-2">Sequência Atual</p>
                                <div className="text-4xl font-bold text-stone-200">{streak} Dias</div>
                            </div>

                            <div className="grid grid-cols-4 gap-4">
                                {LOGIN_REWARDS.map((reward) => {
                                    const isUnlocked = streak >= reward.day;
                                    const isToday = streak === reward.day;
                                    const isClaimed = reward.day < streak || (isToday && dailyLoginClaimed);

                                    return (
                                        <div
                                            key={reward.day}
                                            onClick={() => {
                                                if (isToday && !dailyLoginClaimed) claimLoginReward();
                                            }}
                                            role={isToday && !dailyLoginClaimed ? 'button' : undefined}
                                            tabIndex={isToday && !dailyLoginClaimed ? 0 : undefined}
                                            onKeyDown={(e) => {
                                                if (isToday && !dailyLoginClaimed && (e.key === 'Enter' || e.key === ' ')) {
                                                    e.preventDefault();
                                                    claimLoginReward();
                                                }
                                            }}
                                            className={`relative p-3 rounded border-2 flex flex-col items-center justify-center gap-2 text-center transition-colors ${isToday
                                                ? `border-amber-600 bg-stone-900 ${!dailyLoginClaimed ? 'cursor-pointer hover:bg-stone-800' : ''}`
                                                : isUnlocked
                                                    ? 'border-stone-700 bg-stone-900 opacity-75'
                                                    : 'border-stone-700 bg-stone-800 opacity-50'
                                                } ${reward.day === 7 ? 'col-span-4 flex-row justify-center gap-6 py-4' : 'aspect-square'}`}
                                        >
                                            <div className="text-xs tabular-nums mb-1 text-stone-400">Dia {reward.day}</div>

                                            {reward.day === 7 ? (
                                                <>
                                                    <Gift className="w-10 h-10 text-amber-500" />
                                                    <div className="text-lg font-bold text-stone-100">{reward.label}</div>
                                                </>
                                            ) : (
                                                <>
                                                    <Gift className={`w-7 h-7 ${isToday ? 'text-amber-500' : isUnlocked ? 'text-emerald-400' : 'text-stone-400'}`} />
                                                    <div className="text-xs font-bold text-stone-100">{reward.label}</div>
                                                </>
                                            )}

                                            {isToday && !dailyLoginClaimed && (
                                                <span className="text-[10px] font-bold bg-amber-600 text-stone-950 px-2 py-0.5 rounded">
                                                    Disponível
                                                </span>
                                            )}
                                            {isClaimed && (
                                                <div className="absolute top-2 right-2 bg-emerald-600 text-stone-950 rounded p-0.5">
                                                    <Check className="w-3 h-3" />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            <button
                                type="button"
                                data-testid="claim-login-reward-btn"
                                onClick={claimLoginReward}
                                disabled={dailyLoginClaimed}
                                className={`w-full py-3 rounded font-bold text-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${dailyLoginClaimed
                                    ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                    : 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                                    }`}
                            >
                                {dailyLoginClaimed ? 'Recompensa Resgatada' : 'Resgatar Recompensa Diária'}
                            </button>
                        </div>
                    )}

                    {activeTab === 'quests' && (
                        <div className="space-y-4">
                            {dailyQuests.length === 0 ? (
                                <div className="text-center text-stone-400 py-10">
                                    <p>Nenhuma missão disponível? Volte amanhã!</p>
                                </div>
                            ) : (
                                dailyQuests.map(quest => (
                                    <div key={quest.id} className="bg-stone-700 border border-stone-600 rounded p-4 flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-bold text-stone-200">{quest.description}</span>
                                                <span className={`text-xs px-2 py-0.5 rounded ${quest.claimed ? 'bg-stone-900 text-emerald-400' : 'bg-stone-900 text-stone-200'
                                                    }`}>
                                                    {quest.claimed ? 'CONCLUÍDA' : 'ATIVA'}
                                                </span>
                                            </div>
                                            <div className="w-full bg-stone-800 h-2 rounded overflow-hidden">
                                                <div
                                                    className="bg-sky-500 h-full transition-all duration-500"
                                                    style={{ width: `${Math.min(100, (quest.current / quest.target) * 100)}%` }}
                                                />
                                            </div>
                                            <div className="flex justify-between text-xs text-stone-400 mt-1">
                                                <span>{formatNumber(quest.current)} / {formatNumber(quest.target)}</span>
                                                <span className="text-stone-200">Recompensa: {formatNumber(quest.reward.amount)} {resourceLabel(quest.reward.type)}</span>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            data-testid={`claim-daily-quest-btn-${quest.id}`}
                                            onClick={() => claimDailyQuest(quest.id)}
                                            disabled={quest.claimed || quest.current < quest.target}
                                            className={`ml-4 px-4 py-2 rounded font-bold transition-colors ${quest.claimed
                                                ? 'bg-transparent text-emerald-400 border border-stone-700 cursor-default'
                                                : quest.current >= quest.target
                                                    ? 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                                                    : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                                }`}
                                        >
                                            {quest.claimed ? <Check className="w-5 h-5" /> : 'Resgatar'}
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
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
