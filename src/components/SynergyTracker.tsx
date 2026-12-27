import React from 'react';
import { Shield, Zap, Flame, Droplets, Leaf, Sword, Cpu } from 'lucide-react';
import type { Synergy } from '../engine/synergies';

interface SynergyTrackerProps {
    activeSynergies: Synergy[];
    globalSynergies?: any[];
    suggestions?: string[];
    className?: string;
    onClose: () => void;
}

export const SynergyTracker: React.FC<SynergyTrackerProps> = ({ activeSynergies, globalSynergies = [], suggestions = [], className, onClose }) => {

    // Group synergies by type for better display
    const reactions = activeSynergies.filter(s => ['burn', 'freeze', 'steam', 'overload'].includes(s.type));
    const classBonuses = activeSynergies.filter(s => !['burn', 'freeze', 'steam', 'overload'].includes(s.type));

    const getIcon = (type: string) => {
        switch (type) {
            case 'burn': return <Flame className="text-stone-300" size={16} />;
            case 'freeze': return <Droplets className="text-stone-200" size={16} />;
            case 'steam': return <Zap className="text-stone-300" size={16} />;
            case 'damage_mitigation': return <Shield className="text-yellow-400" size={16} />;
            case 'cd_reduction': return <Zap className="text-stone-200" size={16} />;
            case 'crit_dmg': return <Sword className="text-red-400" size={16} />;
            default: return <Leaf className="text-emerald-400" size={16} />;
        }
    };

    return (
        <div className={`absolute top-16 right-4 w-72 bg-stone-900 border border-stone-700 rounded p-4 z-50 ${className}`}>
            <div className="flex justify-between items-center mb-4 border-b border-stone-700 pb-2">
                <h3 className="text-stone-200 font-bold text-xs flex items-center gap-1"><Cpu size={12} /> TACTICAL INTEL</h3>
                <button onClick={onClose} className="text-stone-400 hover:text-stone-300 text-xs tabular-nums">[CLOSE]</button>
            </div>

            {activeSynergies.length === 0 && globalSynergies.length === 0 && suggestions.length === 0 && (
                <div className="text-stone-400 text-xs text-center py-4">No active synergies detected.</div>
            )}

            {reactions.length > 0 && (
                <div className="mb-4">
                    <h4 className="text-stone-400 text-xs font-bold mb-2">Elemental Reactions</h4>
                    <div className="space-y-2">
                        {reactions.map(s => (
                            <div key={s.id} className="bg-stone-950 p-2 rounded flex items-center gap-2 border-l-2 border-amber-600">
                                {getIcon(s.type)}
                                <div>
                                    <div className="text-xs font-bold text-stone-100">{s.name}</div>
                                    <div className="text-[10px] text-stone-400">{s.description}</div>
                                </div>
                              </div>
                        ))}
                    </div>
                </div>
            )}

            {globalSynergies.length > 0 && (
                <div className="mb-4">
                    <h4 className="text-stone-200 text-xs font-bold mb-2 flex items-center gap-1">Sinergias Globais</h4>
                    <div className="space-y-2">
                        {globalSynergies.map(s => (
                            <div key={s.id} className="bg-stone-900 border border-stone-700 p-2 rounded flex items-start gap-2 border-l-2 border-amber-600">
                                <span className="text-sm mt-0.5">{s.icon}</span>
                                <div>
                                    <div className="text-xs font-bold text-stone-200">{s.name}</div>
                                    <div className="text-[10px] text-stone-400 mb-0.5">{s.description}</div>
                                    <div className="text-[10px] text-stone-300 leading-tight">{s.effectText}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {classBonuses.length > 0 && (
                <div className="mb-4">
                    <h4 className="text-stone-400 text-xs font-bold mb-2">Formation Bonuses</h4>
                    <div className="space-y-2">
                        {classBonuses.map(s => (
                            <div key={s.id} className="bg-stone-950 p-2 rounded flex items-center gap-2 border-l-2 border-stone-700">
                                {getIcon(s.type)}
                                <div>
                                    <div className="text-xs font-bold text-stone-100">{s.name}</div>
                                    <div className="text-[10px] text-stone-400">{s.description}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {suggestions.length > 0 && (
                <div>
                    <h4 className="text-emerald-400 text-xs font-bold mb-2 flex items-center gap-1">
                        <Zap size={12} /> Opportunities
                    </h4>
                    <div className="space-y-2">
                        {suggestions.map((s, idx) => (
                            <div key={idx} className="bg-stone-900 border border-stone-700 p-2 rounded text-xs text-emerald-200">
                                {s}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {(activeSynergies.length > 0 || globalSynergies.length > 0) && suggestions.length === 0 && (
                <div className="mt-4 text-[10px] text-center text-stone-400 tabular-nums">
                    Max synergy efficiency reached?
                </div>
            )}
        </div>
    );
};
