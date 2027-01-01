import React from 'react';
import { ArrowUp, Lock } from 'lucide-react';
import { MACHINES, getMachineAtTier, getNodeMachine, getUpgradeParts, hasParts, type MachineNode } from '../../engine/industry';
import { PriceTag } from './PriceTag';

interface TierUpgradeProps {
    node: MachineNode;
    /** `null` no nível máximo ou em máquina sem níveis */
    price: number | null;
    lock: string | null;
    gold: number;
    inventory: Record<string, number>;
    onUpgrade: (price: number) => void;
}

const formatSpeed = (value = 1): string => `${value.toLocaleString('pt-BR')}×`;

/** Sobe a linha inteira para o próximo nível (Mk1 → Mk2 → Mk3). */
export const TierUpgrade: React.FC<TierUpgradeProps> = ({ node, price, lock, gold, inventory, onUpgrade }) => {
    const base = MACHINES.find(m => m.id === node.machineId);
    const current = getNodeMachine(node);
    if (!base || !current || price === null) return null;

    const parts = getUpgradeParts(node);
    const tier = (node.tier ?? 1) + 1;
    const next = getMachineAtTier(base, tier);
    const newSlots = (next.moduleSlots ?? 0) - (current.moduleSlots ?? 0);
    const gains = [
        `velocidade ${formatSpeed(current.speedMultiplier)} → ${formatSpeed(next.speedMultiplier)}`,
        newSlots > 0 && `+${newSlots} encaixes por máquina`,
        current.burner && !next.burner && 'passa a usar energia'
    ].filter(Boolean).join(', ');

    return (
        <div className="text-[11px] tabular-nums">
            <button
                data-testid={`upgrade-${node.id}`}
                onClick={() => onUpgrade(price)}
                disabled={lock !== null || gold < price || !hasParts(parts, inventory)}
                className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs py-1.5 px-2 rounded flex items-center justify-center gap-1 font-bold transition-colors disabled:bg-stone-800 disabled:text-stone-400 disabled:cursor-not-allowed"
            >
                {lock ? <Lock size={12} className="shrink-0" aria-hidden /> : <ArrowUp size={13} className="shrink-0" aria-hidden />}
                {lock ? `Mk${tier}: ${lock}` : `Melhorar para Mk${tier}`}
            </button>
            {!lock && <div className="mt-1"><PriceTag price={price} parts={parts} gold={gold} inventory={inventory} /></div>}
            <p className="mt-1 text-stone-400">Mk{tier}: {gains}</p>
        </div>
    );
};
