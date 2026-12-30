import React from 'react';
import { MARKET_CATALOG } from '../engine/market';
import { CURSE_NAMES, OFFERING_COST, PURCHASE_SHARE, PURIFY_COST, type ForgeOreType, type OfferingType } from '../engine/offices';
import { EXPEDITIONS, POTIONS } from '../engine/types';
import type { Offices } from '../hooks/useOffices';

const FORGE_ORE_OPTIONS: { id: ForgeOreType; label: string }[] = [
    { id: 'copper', label: 'Cobre (4/min base)' },
    { id: 'iron', label: 'Ferro (2/min base)' },
    { id: 'mithril', label: 'Mithril (0,5/min base)' }
];

/** Minério que o ferreiro minera continuamente */
export const ForgeOreSelect: React.FC<{ offices: Offices }> = ({ offices }) => (
    <label className="mt-3 flex items-center gap-2 text-[11px] text-stone-300">
        Minério alvo
        <select
            value={offices.state.settings.forgeOre}
            onChange={e => offices.updateSettings({ forgeOre: e.target.value as ForgeOreType })}
            className="flex-1 min-w-0 bg-stone-900 border border-stone-700 rounded px-1.5 py-1 text-stone-200"
        >
            {FORGE_ORE_OPTIONS.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
    </label>
);

/** Poção que o alquimista prepara automaticamente */
export const AlchemyPotionSelect: React.FC<{ offices: Offices }> = ({ offices }) => (
    <label className="mt-3 flex items-center gap-2 text-[11px] text-stone-300">
        Poção alvo
        <select
            value={offices.state.settings.alchemyPotionId}
            onChange={e => offices.updateSettings({ alchemyPotionId: e.target.value })}
            className="flex-1 min-w-0 bg-stone-900 border border-stone-700 rounded px-1.5 py-1 text-stone-200"
        >
            {POTIONS.map(p => <option key={p.id} value={p.id}>{p.emoji} {p.name}</option>)}
        </select>
    </label>
);

/** Qual expedição o Mestre repete */
export const ExpeditionTargetSelect: React.FC<{ offices: Offices }> = ({ offices }) => (
    <label className="mt-3 flex items-center gap-2 text-[11px] text-stone-300">
        Expedição a repetir
        <select
            value={offices.state.settings.expeditionId}
            onChange={e => offices.updateSettings({ expeditionId: e.target.value })}
            className="flex-1 min-w-0 bg-stone-900 border border-stone-700 rounded px-1.5 py-1 text-stone-200"
        >
            {EXPEDITIONS.map(e => <option key={e.id} value={e.id}>{e.name} ({Math.round(e.duration / 60)} min)</option>)}
        </select>
    </label>
);

/** O que o mercador pode comprar sozinho */
export const MerchantWishlist: React.FC<{ offices: Offices }> = ({ offices }) => {
    const { wishlist } = offices.state.settings;
    const toggle = (id: string) => offices.updateSettings({
        wishlist: wishlist.includes(id) ? wishlist.filter(w => w !== id) : [...wishlist, id]
    });

    return (
        <fieldset className="mt-3 text-[11px] text-stone-300">
            <legend className="mb-1.5">Comprar quando custar até {PURCHASE_SHARE * 100}% do que você tem:</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                {MARKET_CATALOG.map(item => (
                    <label key={item.id} className="flex items-center gap-1.5 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={wishlist.includes(item.id)}
                            onChange={() => toggle(item.id)}
                            className="accent-amber-600"
                        />
                        <span aria-hidden>{item.emoji}</span> {item.name}
                    </label>
                ))}
            </div>
        </fieldset>
    );
};

const OFFERING_LABELS: Record<OfferingType, string> = { souls: 'Almas', divinity: 'Divindade' };

/** O que o sacerdote oferece e quanto deixa guardado */
export const OfferingLimits: React.FC<{ offices: Offices }> = ({ offices }) => {
    const { offerings } = offices.state.settings;
    const change = (type: OfferingType, changes: Partial<{ enabled: boolean; reserve: number }>) =>
        offices.updateSettings({ offerings: { ...offerings, [type]: { ...offerings[type], ...changes } } });

    return (
        <fieldset className="mt-3 text-[11px] text-stone-300">
            <legend className="mb-1.5">Oferecer, sem mexer na reserva:</legend>
            <div className="flex flex-wrap gap-x-6 gap-y-1.5">
                {(Object.keys(OFFERING_COST) as OfferingType[]).map(type => (
                    <div key={type} className="flex items-center gap-2">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={offerings[type].enabled}
                                onChange={() => change(type, { enabled: !offerings[type].enabled })}
                                className="accent-amber-600"
                            />
                            {OFFERING_COST[type].toLocaleString('pt-BR')} {OFFERING_LABELS[type]}
                        </label>
                        <label className="flex items-center gap-1.5">
                            guardar
                            <input
                                type="number"
                                min={0}
                                value={offerings[type].reserve}
                                onChange={e => change(type, { reserve: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
                                aria-label={`Reserva de ${OFFERING_LABELS[type]}`}
                                className="w-24 bg-stone-900 border border-stone-700 rounded px-1.5 py-1 text-stone-200 tabular-nums"
                            />
                        </label>
                    </div>
                ))}
            </div>
        </fieldset>
    );
};

const CURSE_EFFECTS: Record<string, string> = {
    blood: 'dano dobrado, perde HP',
    evil: 'mais itens, 30% de lendário',
    abyss: 'não morre, preso ao combate'
};

/** Maldições que o purificador pode remover sozinho */
export const CurseChoices: React.FC<{ offices: Offices }> = ({ offices }) => {
    const { cureCurses } = offices.state.settings;
    const toggle = (id: string) => offices.updateSettings({
        cureCurses: cureCurses.includes(id) ? cureCurses.filter(c => c !== id) : [...cureCurses, id]
    });

    return (
        <fieldset className="mt-3 text-[11px] text-stone-300">
            <legend className="mb-1.5">Remover por {PURIFY_COST.toLocaleString('pt-BR')} de Ouro cada:</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                {Object.entries(CURSE_NAMES).map(([id, name]) => (
                    <label key={id} className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" checked={cureCurses.includes(id)} onChange={() => toggle(id)} className="accent-amber-600" />
                        {name} <span className="text-stone-400">({CURSE_EFFECTS[id]})</span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
};
