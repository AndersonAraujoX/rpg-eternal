import React from 'react';
import { AlertTriangle, Briefcase, Lock, X } from 'lucide-react';
import { OFFICES, OFFICE_IDS, type OfficeId } from '../../engine/offices';
import type { LayerAutomationConfig, LayerAutomationToggleKey } from '../../engine/layerAutomation';
import type { Hero } from '../../engine/types';
import type { Offices } from '../../hooks/useOffices';
import { OfficePostPanel } from '../OfficePostPanel';
import { AlchemyPotionSelect, CurseChoices, ExpeditionTargetSelect, ForgeOreSelect, MerchantWishlist, OfferingLimits } from '../OfficeSettings';

interface OfficesModalProps {
    isOpen: boolean;
    onClose: () => void;
    offices: Offices;
    heroes: Hero[];
    /** Motivo do bloqueio de cada posto; ausente quando está liberado */
    locks: Partial<Record<OfficeId, string>>;
    /** Abre a tela da mecânica */
    onOpen: (office: OfficeId) => void;
    automation: LayerAutomationConfig;
    onToggleAutomation: (key: LayerAutomationToggleKey) => void;
}

const SETTINGS: Partial<Record<OfficeId, React.FC<{ offices: Offices }>>> = {
    forge: ForgeOreSelect,
    alchemy: AlchemyPotionSelect,
    expeditions: ExpeditionTargetSelect,
    market: MerchantWishlist,
    altar: OfferingLimits,
    sanctuary: CurseChoices
};

const AUTOMATIONS: { key: LayerAutomationToggleKey; label: string }[] = [
    { key: 'autoGarden', label: 'Colher e replantar sem jardineiro' },
    { key: 'autoCook', label: 'Renovar pratos da Taverna' },
    { key: 'autoSellSurplus', label: 'Vender minérios no Boom sem mercador' }
];

/** Todos os ofícios numa tela só: quem trabalha, o que rende e o que está parado. */
export const OfficesModal: React.FC<OfficesModalProps> = ({
    isOpen, onClose, offices, heroes, locks, onOpen, automation, onToggleAutomation
}) => {
    if (!isOpen) return null;

    // Posto com gente continua à mostra mesmo bloqueado, para dar para tirar o herói
    const isLocked = (id: OfficeId) => Boolean(locks[id]) && !offices.state[id].slots.some(Boolean);
    const open = OFFICE_IDS.filter(id => !isLocked(id));
    const locked = OFFICE_IDS.filter(isLocked);
    const working = open.filter(id => offices.views[id].worker);
    const blocked = open.filter(id => offices.views[id].warning && offices.state[id].slots.some(Boolean));

    return (
        <div data-place="town" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div role="dialog" aria-label="Ofícios da Vila" className="bg-stone-900 border border-stone-700 rounded max-w-5xl w-full max-h-[90vh] flex flex-col">
                <header className="flex items-start justify-between gap-3 p-4 border-b border-stone-700">
                    <div>
                        <h2 className="text-xl font-bold text-stone-100 flex items-center gap-2"><Briefcase size={16} aria-hidden /> Ofícios da Vila</h2>
                        <p className="text-xs text-stone-400 mt-1 tabular-nums">
                            {working.length} de {open.length} postos trabalhando. Eles continuam rendendo com o jogo fechado.
                        </p>
                    </div>
                    <button onClick={onClose} aria-label="Fechar" className="p-1 text-stone-400 hover:text-stone-100"><X size={16} aria-hidden /></button>
                </header>

                <div className="p-4 overflow-y-auto">
                    {blocked.length > 0 && (
                        <div role="status" className="mb-4 flex items-center gap-2 text-xs text-yellow-400">
                            <AlertTriangle size={14} className="flex-shrink-0" aria-hidden />
                            Precisa de atenção: {blocked.map(id => OFFICES[id].title).join(', ')}.
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start [&>section]:mb-0">
                        {open.map(id => {
                            const Settings = SETTINGS[id];
                            return (
                                <OfficePostPanel key={id} office={id} offices={offices} heroes={heroes} onOpen={() => onOpen(id)}>
                                    {Settings && <Settings offices={offices} />}
                                </OfficePostPanel>
                            );
                        })}
                    </div>

                    {locked.length > 0 && (
                        <ul className="mt-4 space-y-1.5 text-xs text-stone-400">
                            {locked.map(id => (
                                <li key={id} className="flex items-center gap-2">
                                    <Lock size={14} className="flex-shrink-0" aria-hidden />
                                    <span><span className="text-stone-300">{OFFICES[id].title}:</span> {locks[id]}</span>
                                </li>
                            ))}
                        </ul>
                    )}

                    <fieldset className="mt-4 pt-4 border-t border-stone-700 text-xs text-stone-300">
                        <legend className="sr-only">Automação sem herói</legend>
                        <h3 className="font-bold text-stone-100 mb-2">Automação sem herói</h3>
                        <div className="flex flex-wrap gap-x-6 gap-y-2">
                            {AUTOMATIONS.map(({ key, label }) => (
                                <label key={key} className="flex items-center gap-1.5 cursor-pointer">
                                    <input type="checkbox" checked={automation[key]} onChange={() => onToggleAutomation(key)} className="accent-amber-600" />
                                    {label}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                </div>
            </div>
        </div>
    );
};
