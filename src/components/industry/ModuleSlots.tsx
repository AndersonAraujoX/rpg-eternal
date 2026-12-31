import React from 'react';
import { Minus, Plus } from 'lucide-react';
import {
    INDUSTRY_ITEMS, INDUSTRY_MODULES, getModuleCapacity,
    type LineEffects, type MachineNode, type ModuleEffect
} from '../../engine/industry';

const percent = (value: number): string => `${value > 0 ? '+' : ''}${Math.round(value * 100)}%`;

const describeEffects = ({ speed = 0, power = 0, productivity = 0 }: ModuleEffect): string => [
    speed && `${percent(speed)} velocidade`,
    productivity && `${percent(productivity)} produtos`,
    power && `${percent(power)} energia`
].filter(Boolean).join(', ');

const STEP_BUTTON = 'w-7 h-7 flex items-center justify-center rounded border border-stone-600 bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed';

interface ModuleSlotsProps {
    node: MachineNode;
    effects: LineEffects;
    inventory: Record<string, number>;
    /** Positivo encaixa peças do estoque; negativo devolve ao estoque */
    onChange: (moduleId: string, delta: number) => void;
}

export const ModuleSlots: React.FC<ModuleSlotsProps> = ({ node, effects, inventory, onChange }) => {
    const capacity = getModuleCapacity(node);
    if (capacity === 0) return null;

    const installed = node.modules ?? [];
    const free = Math.max(0, capacity - installed.length);
    const rows = Object.keys(INDUSTRY_MODULES).map(id => ({
        id,
        name: INDUSTRY_ITEMS.find(i => i.id === id)?.name ?? id,
        used: installed.filter(m => m === id).length,
        stock: Math.floor(inventory[id] || 0)
    })).filter(row => row.used > 0 || row.stock > 0);
    const summary = describeEffects({ speed: effects.speed - 1, power: effects.power - 1, productivity: effects.productivity });

    return (
        <div data-testid="module-slots" className="mt-2 pt-2 border-t border-stone-800 text-[11px] tabular-nums">
            <div className="flex items-baseline justify-between gap-2">
                <span className="text-stone-400">Módulos</span>
                <span className="text-stone-300">{installed.length} de {capacity} encaixes</span>
            </div>
            {summary && <p className="mt-0.5 text-stone-100 font-bold">Efeito na linha: {summary}</p>}
            {rows.length === 0 && <p className="mt-0.5 text-stone-400">Sem módulos no estoque. Eles são feitos nas Máquinas de Montagem.</p>}
            {rows.map(row => (
                <div key={row.id} className="mt-1.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                        <div className="text-stone-200 leading-tight">{row.name}</div>
                        <div className="text-stone-400 leading-tight">{describeEffects(INDUSTRY_MODULES[row.id])} · {row.stock} no estoque</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                        <button className={STEP_BUTTON} aria-label={`Retirar ${row.name}`} disabled={row.used === 0} onClick={() => onChange(row.id, -1)}>
                            <Minus size={12} aria-hidden />
                        </button>
                        <span className="w-6 text-center text-stone-100 font-bold">{row.used}</span>
                        <button className={STEP_BUTTON} aria-label={`Encaixar ${row.name}`} disabled={free === 0 || row.stock === 0} onClick={() => onChange(row.id, 1)}>
                            <Plus size={12} aria-hidden />
                        </button>
                        {capacity > 4 && (
                            <button
                                className={`${STEP_BUTTON} w-auto px-1.5`}
                                aria-label={`Encher com ${row.name}`}
                                disabled={free === 0 || row.stock === 0}
                                onClick={() => onChange(row.id, Math.min(free, row.stock))}
                            >
                                Máx
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};
