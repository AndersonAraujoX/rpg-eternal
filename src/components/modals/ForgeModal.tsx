
import React from 'react';
import { Hammer, X } from "lucide-react";
import type { Resources } from "../../engine/types";
import { getForgeCost } from "../../engine/permanentBonuses";
import { MiningClicker } from "../minigames/MiningClicker";

interface ForgeModalProps {
    resources: Resources;
    forgeUpgrade: (material: 'copper' | 'iron' | 'mithril') => void;
    onClose: () => void;
    starlightUpgrades?: Record<string, number>;
    onOreMined?: (amount: number) => void;
    setResources: React.Dispatch<React.SetStateAction<Resources>>;
    backroomsFloor?: number;
    isBackroomsUnlocked?: boolean;
    isMiningFrenzy?: boolean;
    setIsMiningFrenzy?: (active: boolean) => void;
    embedded?: boolean;
    children?: React.ReactNode;
}

export function ForgeModal({
    resources,
    forgeUpgrade,
    onClose,
    starlightUpgrades,
    onOreMined,
    setResources,
    backroomsFloor = 1,
    isBackroomsUnlocked = false,
    isMiningFrenzy = false,
    setIsMiningFrenzy,
    embedded = false,
    children
}: ForgeModalProps) {

    const handleMine = (type: 'copper' | 'iron' | 'mithril', amount: number) => {
        setResources((prev) => ({ ...prev, [type]: prev[type] + amount }));
        onOreMined?.(amount);
    };

    const content = (
        <div className={embedded ? "flex flex-col gap-4 tabular-nums" : "bg-stone-900 p-6 rounded max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-stone-700 relative flex flex-col gap-4"}>
            {!embedded && (
                <button aria-label="Fechar" onClick={onClose} className="absolute top-2 right-2 text-stone-400 hover:text-stone-100"><X size={20} /></button>
            )}
            <h2 className="text-2xl font-bold text-stone-300 flex items-center gap-2"><Hammer /> A Forja</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Seção de Melhorias */}
                    <div className="flex flex-col gap-3">
                        <h3 className="font-bold text-stone-300 border-b border-stone-700 pb-1">Forjar Equipamento</h3>
                        <p className="text-xs text-stone-400">Peças vão para a Mochila e fortalecem toda a equipe. Se a forja falhar, metade do minério se perde.</p>

                        <div className="flex justify-between items-center bg-stone-800 p-3 rounded border border-stone-700">
                            <span className="text-stone-200 text-sm">Peça de Cobre (+10)</span>
                            <button onClick={() => forgeUpgrade('copper')} className="btn-retro bg-amber-600 hover:bg-amber-500 text-stone-950 px-3 py-1 rounded text-xs">
                                Forjar ({getForgeCost('copper', starlightUpgrades)} Cu)
                            </button>
                        </div>

                        <div className="flex justify-between items-center bg-stone-800 p-3 rounded border border-stone-700">
                            <span className="text-stone-300 text-sm">Peça de Ferro (+25)</span>
                            <button onClick={() => forgeUpgrade('iron')} className="btn-retro bg-stone-600 hover:bg-stone-500 text-stone-100 px-3 py-1 rounded text-xs">
                                Forjar ({getForgeCost('iron', starlightUpgrades)} Fe)
                            </button>
                        </div>

                        <div className="flex justify-between items-center bg-stone-800 p-3 rounded border border-stone-700">
                            <span className="text-stone-200 text-sm">Peça de Mithril (+50)</span>
                            <button onClick={() => forgeUpgrade('mithril')} className="btn-retro bg-amber-600 hover:bg-amber-500 text-stone-950 px-3 py-1 rounded text-xs">
                                Forjar ({getForgeCost('mithril', starlightUpgrades)} Mi)
                            </button>
                        </div>
                    </div>

                    {/* Seção de Mineração */}
                    <div className="flex flex-col gap-3">
                        <h3 className="font-bold text-stone-300 border-b border-stone-700 pb-1">Mina Profunda</h3>
                        <MiningClicker
                            resources={resources}
                            onMine={handleMine}
                            backroomsFloor={backroomsFloor}
                            isBackroomsUnlocked={isBackroomsUnlocked}
                            isMiningFrenzy={isMiningFrenzy}
                            setIsMiningFrenzy={setIsMiningFrenzy}
                        />
                    </div>
                </div>
                {children}
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="town" className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 tabular-nums">
            {content}
        </div>
    );
}
