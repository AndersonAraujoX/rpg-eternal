import React from 'react';
import {
    INDUSTRY_MODULES, getModuleCapacity,
    type LineEffects, type MachineNode, type ModuleEffect
} from '../../engine/industry';

const percent = (value: number): string => `${value > 0 ? '+' : ''}${Math.round(value * 100)}%`;

const describeEffects = ({ speed = 0, power = 0, productivity = 0 }: ModuleEffect): string => [
    speed && `${percent(speed)} velocidade`,
    productivity && `${percent(productivity)} produtos`,
    power && `${percent(power)} energia`
].filter(Boolean).join(', ');

const CHOICES: Array<{ id: string; label: string }> = [
    { id: 'speed_module_1', label: 'Velocidade' },
    { id: 'productivity_module_1', label: 'Produtividade' }
];

interface ModuleSlotsProps {
    node: MachineNode;
    effects: LineEffects;
    inventory: Record<string, number>;
    /** Enche os encaixes com o módulo; `null` devolve tudo ao estoque */
    onChange: (moduleId: string | null) => void;
}

/** Uma escolha por linha: Velocidade ou Produtividade. */
export const ModuleSlots: React.FC<ModuleSlotsProps> = ({ node, effects, inventory, onChange }) => {
    const capacity = getModuleCapacity(node);
    if (capacity === 0) return null;

    const installed = node.modules ?? [];
    const summary = describeEffects({ speed: effects.speed - 1, power: effects.power - 1, productivity: effects.productivity });

    return (
        <div data-testid="module-slots" className="mt-2 pt-2 border-t border-stone-800 text-[11px] tabular-nums">
            <div className="flex items-baseline justify-between gap-2">
                <span className="text-stone-400">Módulos</span>
                <span className="text-stone-300">{installed.length} de {capacity} encaixes</span>
            </div>
            {summary && <p className="mt-0.5 text-stone-100 font-bold">Efeito na linha: {summary}</p>}
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {CHOICES.map(({ id, label }) => {
                    const used = installed.filter(m => m === id).length;
                    const stock = Math.floor(inventory[id] || 0);
                    const full = used === capacity;
                    return (
                        <button
                            key={id}
                            aria-label={`Módulos de ${label}`}
                            aria-pressed={used > 0}
                            disabled={full || stock === 0}
                            onClick={() => onChange(id)}
                            className={`min-w-0 rounded border px-2 py-1.5 text-left transition-colors disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300 ${
                                used > 0 ? 'border-amber-600 bg-stone-800' : 'border-stone-700 bg-stone-900 hover:bg-stone-800 disabled:opacity-60'
                            }`}
                        >
                            <span className="block font-bold text-stone-100">{label}{used > 0 && ` (${used})`}</span>
                            <span className="block text-stone-400 leading-tight">{describeEffects(INDUSTRY_MODULES[id])}</span>
                            <span className="block text-stone-300 leading-tight">
                                {used > 0 && !full && stock > 0 ? `Completar: ${stock} no estoque` : `${stock} no estoque`}
                            </span>
                        </button>
                    );
                })}
            </div>
            {installed.length > 0 && (
                <button onClick={() => onChange(null)} className="mt-1.5 text-stone-300 underline underline-offset-2 hover:text-stone-100">
                    Retirar módulos
                </button>
            )}
        </div>
    );
};
