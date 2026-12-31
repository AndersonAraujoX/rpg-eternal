import React from 'react';
import { INDUSTRY_ITEMS } from '../../engine/industry';
import type { RecipeAccess } from '../../engine/industryDiagnosis';
import {
    ORDER_CLIENTS, getOrder, getOrderChoices,
    type IndustryOrder, type OrderClient, type OrderReward, type OrdersState
} from '../../engine/industryOrders';

const CLIENTS: Record<OrderClient, { name: string; closed: string }> = {
    town: { name: 'Vila', closed: '' },
    guild: { name: 'Guilda', closed: 'Funde uma guilda para receber pedidos dela.' },
    meg: { name: 'M.E.G.', closed: 'Explore o Limiar para receber pedidos da M.E.G.' }
};

const REWARD_LABELS: Array<[keyof OrderReward, string]> = [
    ['gold', 'de ouro'], ['guildXp', 'XP da guilda'], ['scrap', 'sucatas'], ['almondWater', 'água de amêndoas'], ['anomalyParts', 'peça anômala']
];
const describeReward = (reward: OrderReward): string => REWARD_LABELS
    .filter(([key]) => reward[key])
    .map(([key, label]) => `${reward[key]!.toLocaleString('pt-BR')} ${label}`)
    .join(', ');

interface OrdersPanelProps {
    orders?: OrdersState;
    access: RecipeAccess;
    inventory: Record<string, number>;
    flowPerSecond: Record<string, number>;
    openClients: Record<OrderClient, boolean>;
    onDeliver: (order: IndustryOrder) => void;
    onSkip: (client: OrderClient) => void;
}

export const OrdersPanel: React.FC<OrdersPanelProps> = ({ orders, access, inventory, flowPerSecond, openClients, onDeliver, onSkip }) => (
    <div className="space-y-3 tabular-nums">
        <p className="text-xs text-stone-400">Os pedidos não têm prazo. A cada entrega, o próximo fica maior e paga mais.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {ORDER_CLIENTS.map(client => {
                const { name, closed } = CLIENTS[client];
                const order = openClients[client] ? getOrder(client, orders, access) : null;
                const done = orders?.[client]?.done ?? 0;
                if (!order) {
                    return (
                        <section key={client} className="bg-stone-950 border border-stone-700 rounded p-3.5">
                            <h3 className="font-bold text-sm text-stone-200">{name}</h3>
                            <p className="mt-1 text-xs text-stone-400">{openClients[client] ? 'A fábrica ainda não faz nada que ela precise.' : closed}</p>
                        </section>
                    );
                }
                const stock = Math.floor(inventory[order.itemId] || 0);
                const ready = stock >= order.amount;
                const flow = flowPerSecond[order.itemId] || 0;
                const item = INDUSTRY_ITEMS.find(i => i.id === order.itemId)?.name ?? order.itemId;
                return (
                    <section key={client} data-testid={`order-${client}`} className={`bg-stone-950 border rounded p-3.5 flex flex-col gap-3 ${ready ? 'border-amber-600' : 'border-stone-700'}`}>
                        <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-bold text-sm text-stone-200">{name}</h3>
                            <span className="text-[11px] text-stone-400">{done === 1 ? '1 entrega' : `${done} entregas`}</span>
                        </div>
                        <div>
                            <div className="text-sm text-stone-100">{order.amount.toLocaleString('pt-BR')} {item}</div>
                            <div className="mt-1.5 h-1 bg-stone-800 rounded overflow-hidden" aria-hidden>
                                <div className="h-full bg-amber-600" style={{ width: `${Math.min(100, (stock / order.amount) * 100)}%` }} />
                            </div>
                            <div className="mt-1 text-[11px] text-stone-400">
                                {stock.toLocaleString('pt-BR')} no estoque{!ready && flow <= 0 && '. Nenhuma linha está aumentando esse estoque.'}
                            </div>
                        </div>
                        <div className="text-xs text-stone-300">Paga {describeReward(order.reward)}</div>
                        <div className="mt-auto flex gap-2">
                            <button
                                onClick={() => onDeliver(order)}
                                disabled={!ready}
                                className="flex-1 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs py-2 rounded transition-colors disabled:bg-stone-800 disabled:text-stone-500 disabled:cursor-not-allowed"
                            >
                                Entregar
                            </button>
                            <button
                                onClick={() => onSkip(client)}
                                disabled={getOrderChoices(client, access).length < 2}
                                className="px-3 bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 text-xs py-2 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Pedir outro
                            </button>
                        </div>
                    </section>
                );
            })}
        </div>
    </div>
);
