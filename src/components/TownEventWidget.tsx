import { statLabel } from '../utils/labels';
import React from 'react';
import { ShoppingBag, ShieldAlert, PartyPopper, X, Clock } from 'lucide-react';
import type { TownEvent } from '../engine/types';
import { formatNumber } from '../utils';

interface TownEventWidgetProps {
    event: TownEvent;
    actions: any;
    onDismiss: () => void;
}

export const TownEventWidget: React.FC<TownEventWidgetProps> = ({ event, actions, onDismiss }) => {
    const getIcon = () => {
        switch (event.type) {
            case 'merchant': return <ShoppingBag className="text-stone-200" size={16} />;
            case 'circus': return ;
            case 'raid': return <ShieldAlert className="text-red-400" size={16} />;
            case 'festival': return <PartyPopper className="text-stone-200" size={16} />;
            default: return null;
        }
    };

    const getRarityColor = () => {
        if (event.type === 'circus') return 'border-amber-600 bg-stone-900';
        return event.rarity === 'rare' ? 'border-purple-500 bg-stone-900' : 'border-blue-500 bg-stone-900';
    };

    return (
        <div className={`fixed bottom-24 right-4 z-50 w-72 p-3 rounded border-2 transition-colors duration-300 ${getRarityColor()}`}>
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                    {getIcon()}
                    <h3 className="font-bold text-stone-100 text-sm">{event.name}</h3>
                </div>
                <button aria-label="Fechar" onClick={onDismiss} className="text-stone-400 hover:text-stone-100 transition-colors">
                    <X size={16} />
                </button>
            </div>

            <p className="text-[10px] text-stone-300 mb-3 leading-tight">
                "{event.description}"
            </p>

            <div className="space-y-2">
                {(event.type === 'merchant' || event.type === 'circus') && event.items && (
                    <div className="grid grid-cols-1 gap-1">
                        {event.items.map(item => (
                            <button
                                key={item.id}
                                onClick={() => actions.interactWithEvent(event.id, 'buy', { item })}
                                className="flex items-center justify-between bg-stone-800 p-2 rounded border border-stone-600 hover:border-amber-600 transition-colors group"
                            >
                                <div className="flex flex-col items-start">
                                    <span className="text-[10px] font-bold text-stone-200 group-hover:text-stone-200">{item.name}</span>
                                    <span className="text-[10px] text-stone-400">
                                        {item.name.includes('Convite') ? 'Recruta um herói bloqueado' :
                                         item.name.includes('Saco') ? 'Almas, Ouro ou Pet raro!' :
                                         `+${item.value} ${statLabel(item.stat)}`}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1 text-[10px] font-bold text-yellow-400 bg-stone-900 px-1 rounded">
                                    {formatNumber(item.value)} ouro
                                </div>
                            </button>
                        ))}
                    </div>
                )}

                {event.type === 'raid' && (
                    <div className="space-y-2">
                        <div className="h-2 w-full bg-stone-700 rounded overflow-hidden border border-stone-600">
                            <div
                                className="h-full bg-red-600 transition-all duration-500"
                                style={{ width: `${event.defenseProgress || 0}%` }}
                            />
                        </div>
                        <button
                            onClick={() => actions.interactWithEvent(event.id, 'defend')}
                            className="w-full py-2 bg-red-700 hover:bg-red-600 text-stone-100 rounded font-bold text-xs transition-colors flex items-center justify-center gap-2"
                        >
                            <ShieldAlert size={14} /> DEFENDER A VILA!
                        </button>
                    </div>
                )}

                {event.type === 'festival' && (
                    <div className="bg-stone-900 p-2 rounded border border-stone-700 text-center">
                        <span className="text-[10px] font-bold text-stone-200">Ganhando bônus de XP e Ouro!</span>
                    </div>
                )}
            </div>

            <div className="mt-3 flex items-center justify-center gap-1 text-[10px] tabular-nums text-stone-400">
                <Clock size={10} />
                <span>Acaba em {isNaN(event.duration) || !event.duration ? 0 : Math.floor(event.duration)}s</span>
            </div>
        </div>
    );
};
