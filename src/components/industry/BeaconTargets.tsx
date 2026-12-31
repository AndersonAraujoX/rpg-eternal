import React from 'react';
import {
    BEACON_LINES, BEACON_POWER_MW, BEACON_SPEED_BONUS, INDUSTRY_ITEMS, MACHINES, RECIPES,
    canReceiveBeacon, type MachineNode
} from '../../engine/industry';

const lineLabel = (node: MachineNode): string => {
    const machine = MACHINES.find(m => m.id === node.machineId);
    const product = Object.keys(RECIPES.find(r => r.id === node.recipeId)?.outputs ?? {})[0];
    const productName = INDUSTRY_ITEMS.find(i => i.id === product)?.name;
    return `${productName ? `${productName}, ` : ''}${node.count}× ${machine?.name ?? node.machineId}`;
};

interface BeaconTargetsProps {
    node: MachineNode;
    nodes: readonly MachineNode[];
    onChange: (targets: string[]) => void;
}

/** Escolha das linhas que a Baliza acelera. */
export const BeaconTargets: React.FC<BeaconTargetsProps> = ({ node, nodes, onChange }) => {
    const lines = nodes.filter(canReceiveBeacon);
    const targets = (node.targets ?? []).filter(id => lines.some(l => l.id === id));
    const capacity = node.count * BEACON_LINES;
    const takenByOther = new Set(nodes.filter(n => n.id !== node.id).flatMap(n => n.targets ?? []));

    return (
        <fieldset data-testid="beacon-targets" className="text-[11px] tabular-nums">
            <legend className="text-stone-300">
                Linhas aceleradas em +{BEACON_SPEED_BONUS * 100}%: {targets.length} de {capacity}
            </legend>
            <p className="mt-0.5 text-stone-400">Gasta {BEACON_POWER_MW * node.count} MW enquanto alguma delas trabalha.</p>
            {lines.length === 0 && <p className="mt-1.5 text-stone-400">Compre uma linha de produção para acelerar.</p>}
            <div className="mt-1.5 max-h-40 overflow-y-auto space-y-1">
                {lines.map(line => {
                    const checked = targets.includes(line.id);
                    const taken = !checked && takenByOther.has(line.id);
                    return (
                        <label key={line.id} className={`flex items-start gap-2 ${taken || (!checked && targets.length >= capacity) ? 'text-stone-500' : 'text-stone-200 cursor-pointer'}`}>
                            <input
                                type="checkbox"
                                className="mt-0.5 accent-amber-600"
                                checked={checked}
                                disabled={taken || (!checked && targets.length >= capacity)}
                                onChange={() => onChange(checked ? targets.filter(id => id !== line.id) : [...targets, line.id])}
                            />
                            <span>{lineLabel(line)}{taken && ' (outra Baliza)'}</span>
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
};
