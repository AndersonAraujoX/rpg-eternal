import React from 'react';
import { FACTORIO_TECHS, INDUSTRY_ITEMS } from '../../engine/industry';
import { getItemEffort } from '../../engine/industryOrders';
import type { IndustryOfflineReport } from '../../engine/industryProgress';

const SHOWN_ITEMS = 6;

/** O que a fábrica fez enquanto o jogo estava fechado, do item mais trabalhoso ao mais simples. */
export const FactoryReport: React.FC<{ report: IndustryOfflineReport }> = ({ report }) => {
    const items = Object.entries(report.gained).sort(([a], [b]) => getItemEffort(b) - getItemEffort(a));
    const hidden = items.length - SHOWN_ITEMS;
    return (
        <section data-testid="factory-offline" className="mb-6 text-left text-sm tabular-nums border-t border-stone-600 pt-3">
            <h3 className="font-bold text-stone-100">Fábrica, a meio ritmo</h3>
            <ul className="mt-1 text-stone-300">
                {items.slice(0, SHOWN_ITEMS).map(([id, amount]) => (
                    <li key={id} className="flex justify-between gap-3">
                        <span>{INDUSTRY_ITEMS.find(i => i.id === id)?.name ?? id}</span>
                        <span className="text-stone-100">+{amount.toLocaleString('pt-BR')}</span>
                    </li>
                ))}
                {hidden > 0 && <li className="text-stone-400">e mais {hidden} {hidden === 1 ? 'item' : 'itens'}</li>}
            </ul>
            {report.techs.map(id => (
                <p key={id} className="mt-1 text-stone-100">Pesquisa concluída: {FACTORIO_TECHS.find(t => t.id === id)?.name ?? id}</p>
            ))}
        </section>
    );
};
