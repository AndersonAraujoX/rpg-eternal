import React from 'react';
import { Check, Clock, TriangleAlert } from 'lucide-react';
import { formatRemaining, type OngoingBoard, type OngoingItem, type OngoingTarget } from '../engine/ongoing';

interface OngoingPanelProps {
    board: OngoingBoard;
    width: number;
    onOpen: (target: OngoingTarget) => void;
}

const Row: React.FC<{ item: OngoingItem; onOpen: (target: OngoingTarget) => void }> = ({ item, onOpen }) => (
    <li>
        <button
            type="button"
            onClick={() => onOpen(item.target)}
            className="w-full px-3 py-2 text-left hover:bg-stone-800 transition-colors focus-visible:outline-offset-[-2px]"
        >
            <span className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-stone-100 truncate" title={item.label}>{item.label}</span>
                {item.remainingMs !== undefined && (
                    <span className="text-xs text-stone-300 shrink-0">{formatRemaining(item.remainingMs)}</span>
                )}
            </span>
            {item.detail && (
                <span className={`block text-[11px] leading-snug ${item.blocked ? 'text-amber-400' : 'text-stone-400'}`}>{item.detail}</span>
            )}
            {item.progress !== undefined && (
                <span className="block mt-1 h-1 bg-stone-800" aria-hidden>
                    <span className="block h-full bg-amber-600" style={{ width: `${item.progress}%` }} />
                </span>
            )}
        </button>
    </li>
);

const Section: React.FC<{
    title: string;
    icon: React.ReactNode;
    tone: string;
    items: OngoingItem[];
    onOpen: (target: OngoingTarget) => void;
}> = ({ title, icon, tone, items, onOpen }) => {
    if (items.length === 0) return null;
    return (
        <section aria-label={title}>
            <h3 className={`px-3 py-1.5 bg-stone-950 text-[11px] font-semibold flex items-center gap-1.5 ${tone}`}>
                {icon}
                {title}
                <span className="ml-auto text-stone-400">{items.length}</span>
            </h3>
            <ul className="divide-y divide-stone-800">
                {items.map(item => <Row key={item.id} item={item} onOpen={onOpen} />)}
            </ul>
        </section>
    );
};

/** Usa a sobra à esquerda do jogo para mostrar o que roda sozinho e o que já dá para coletar. */
export const OngoingPanel: React.FC<OngoingPanelProps> = ({ board, width, onOpen }) => {
    if (board.alerts.length + board.ready.length + board.running.length === 0) return null;
    return (
        <aside
            aria-label="Em andamento"
            data-testid="ongoing-panel"
            style={{ width }}
            className="fixed left-3 top-3 z-20 max-h-[calc(100vh-24px)] overflow-y-auto custom-scroll bg-stone-900 border border-stone-700 rounded text-stone-100 tabular-nums divide-y divide-stone-700"
        >
            <h2 className="px-3 py-2 text-xs font-semibold">Em andamento</h2>
            <Section title="Alertas" icon={<TriangleAlert size={14} aria-hidden />} tone="text-red-400" items={board.alerts} onOpen={onOpen} />
            <Section title="Pronto agora" icon={<Check size={14} aria-hidden />} tone="text-emerald-400" items={board.ready} onOpen={onOpen} />
            <Section title="Rodando" icon={<Clock size={14} aria-hidden />} tone="text-stone-300" items={board.running} onOpen={onOpen} />
        </aside>
    );
};
