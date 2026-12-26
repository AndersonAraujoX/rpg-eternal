import React, { useState } from 'react';
import { Shield, Sparkles, X } from 'lucide-react';
import { CHAMBER_RELICS } from '../../engine/relics';
import type { ChamberRelic } from '../../engine/types';
import type { FusionLoops } from '../../hooks/useFusionLoops';
import {
    CURSED_RELICS_CATALOG,
    CURSED_RELIC_PURIFY_VOID_MATTER,
    CURSED_RELIC_UNLOCK_SOULS
} from '../../engine/cursedRelics';
import type { CurseBuildReport } from '../../engine/synergies';
import { getDoctrineEffects } from '../../data/prestige.constants';
import { formatNumber } from '../../utils';

interface RelicChamberModalProps {
    isOpen: boolean;
    onClose: () => void;
    ownedRelics: string[];
    equippedRelics: string[];
    gold: number;
    souls: number;
    voidMatter: number;
    actions: {
        buyRelic: (relicId: string) => void;
        equipRelic: (relicId: string, slotIndex: number) => void;
        unequipRelic: (slotIndex: number) => void;
    };
    unpurifiedRelics?: number;
    unlockedRiftPerks?: string[];
    purifyRelic?: () => void;
    fusionLoops?: FusionLoops;
    /** Fontes de cura da formação atual sob a maldição */
    curseBuild?: CurseBuildReport;
}

export const RelicChamberModal: React.FC<RelicChamberModalProps> = ({
    isOpen,
    onClose,
    ownedRelics = [],
    equippedRelics = [],
    gold,
    souls,
    voidMatter,
    actions,
    unpurifiedRelics = 0,
    unlockedRiftPerks = [],
    purifyRelic,
    fusionLoops,
    curseBuild
}) => {
    const [activeTab, setActiveTab] = useState<'classic' | 'cursed'>('classic');
    if (!isOpen) return null;

    const isOwned = (relicId: string) => ownedRelics.includes(relicId);
    
    const getEquippedSlot = (relicId: string) => {
        const idx = equippedRelics.indexOf(relicId);
        return idx !== -1 ? idx : null;
    };

    const getCurrencyColor = (currency: ChamberRelic['currency']) => {
        if (currency === 'gold') return 'text-yellow-400';
        if (currency === 'souls') return 'text-purple-400';
        return 'text-indigo-400';
    };

    const getCurrencyLabel = (currency: ChamberRelic['currency']) => {
        if (currency === 'gold') return 'Ouro';
        if (currency === 'souls') return 'Almas';
        return 'Matéria do Vazio';
    };

    const hasEnoughCurrency = (relic: ChamberRelic) => {
        if (relic.currency === 'gold') return gold >= relic.cost;
        if (relic.currency === 'souls') return souls >= relic.cost;
        if (relic.currency === 'voidMatter') return voidMatter >= relic.cost;
        return false;
    };

    // 2 Slots fixed
    const slot1 = equippedRelics[0] ? CHAMBER_RELICS.find(r => r.id === equippedRelics[0]) : null;
    const slot2 = equippedRelics[1] ? CHAMBER_RELICS.find(r => r.id === equippedRelics[1]) : null;

    const cursedCatalog = Object.values(CURSED_RELICS_CATALOG);
    const ownedCursed = fusionLoops?.state.ownedCursedRelics ?? [];
    const equippedCursedIds = fusionLoops?.state.equippedCursedRelicIds ?? [];
    const maxCursedSlots = getDoctrineEffects(fusionLoops?.state.doctrine || null).cursedRelicSlots;

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-gray-900 border-2 border-amber-900/50 rounded-xl p-6 max-w-3xl w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>

                <div className="flex items-center gap-3 mb-4 border-b border-gray-800 pb-4">
                    <div className="p-3 bg-amber-950/40 rounded-lg border border-amber-900/30">
                        <Shield className="w-6 h-6 text-amber-400" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-500">
                            Câmara de Relíquias
                        </h2>
                        <p className="text-gray-400 text-sm">Equipe relíquias antigas que alteram permanentemente as mecânicas fundamentais do jogo.</p>
                    </div>
                </div>

                {/* Internal Tabs */}
                <div className="flex gap-2 mb-5">
                    <button
                        type="button"
                        onClick={() => setActiveTab('classic')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                            activeTab === 'classic'
                                ? 'bg-amber-700 border-amber-500 text-white'
                                : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
                        }`}
                    >
                        🛡️ Relíquias
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('cursed')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 ${
                            activeTab === 'cursed'
                                ? 'bg-red-800 border-red-500 text-white'
                                : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
                        }`}
                    >
                        🩸 Amaldiçoadas
                        {equippedCursedIds.length > 0 && (
                            <span className="bg-red-500/25 text-red-200 text-[10px] px-1.5 rounded-full">
                                {equippedCursedIds.length}/{maxCursedSlots}
                            </span>
                        )}
                    </button>
                </div>

                {activeTab === 'cursed' ? (
                    <div className="space-y-4">
                        {!fusionLoops ? (
                            <div className="bg-gray-950/60 border border-gray-800 rounded-xl p-6 text-center text-xs text-gray-400">
                                Sistema de Relíquias Amaldiçoadas indisponível.
                            </div>
                        ) : (
                            <>
                                <div className="flex flex-wrap items-center justify-between gap-2 bg-red-950/20 border border-red-900/40 rounded-xl p-3 text-xs">
                                    <div className="text-red-200 font-bold">
                                        Slots da Doutrina: <span className="font-mono text-white">{equippedCursedIds.length} / {maxCursedSlots}</span>
                                    </div>
                                    <div className="flex items-center gap-3 font-mono">
                                        <span className="text-purple-300">👻 Almas: {formatNumber(souls)}</span>
                                        <span className="text-indigo-300">🌌 Void Matter: {formatNumber(voidMatter)}</span>
                                    </div>
                                </div>

                                <p className="text-xs text-gray-400">
                                    Com um pacto ativo, a regeneração natural para e as bênçãos enfraquecem junto com o HP do herói.
                                    Sustente o grupo com vampirismo, pets ou culinária.
                                </p>
                                {curseBuild && equippedCursedIds.length > 0 && (
                                    <div className="text-xs space-y-1 bg-gray-950/60 border border-gray-800 rounded-xl p-3">
                                        <div className="font-bold text-gray-300">Sustento da formação atual</div>
                                        {curseBuild.sources.map(s => <div key={s} className="text-green-300">{s}</div>)}
                                        {curseBuild.warnings.map(w => <div key={w} className="text-red-400">⚠️ {w}</div>)}
                                    </div>
                                )}

                                <div className="space-y-3">
                                    {cursedCatalog.map(baseRelic => {
                                        const ownedInstance = ownedCursed.find(r => r.id === baseRelic.id);
                                        const relic = ownedInstance ?? baseRelic;
                                        const isCursedOwned = Boolean(ownedInstance);
                                        const isCursedEquipped = equippedCursedIds.includes(baseRelic.id);
                                        const canUnlock = !isCursedOwned && souls >= CURSED_RELIC_UNLOCK_SOULS;
                                        const slotsFull = equippedCursedIds.length >= maxCursedSlots;
                                        const canEquip = isCursedOwned && (isCursedEquipped || !slotsFull);
                                        const canPurify = isCursedOwned && !relic.purified && voidMatter >= CURSED_RELIC_PURIFY_VOID_MATTER;

                                        return (
                                            <div
                                                key={baseRelic.id}
                                                className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                                                    isCursedEquipped
                                                        ? 'bg-red-950/20 border-red-500/60'
                                                        : 'bg-gray-950/40 border-gray-800'
                                                }`}
                                            >
                                                <div className="flex gap-3 flex-1 min-w-0">
                                                    <div className="w-12 h-12 rounded-lg bg-gray-900 border border-gray-800 flex items-center justify-center text-2xl shrink-0">
                                                        {relic.icon}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <h4 className="font-bold text-gray-100 text-sm">{relic.name}</h4>
                                                            {relic.purified && (
                                                                <span className="text-[10px] bg-indigo-900/50 border border-indigo-500/50 text-indigo-200 px-1.5 py-0.5 rounded font-bold uppercase">
                                                                    Purificada
                                                                </span>
                                                            )}
                                                            {isCursedEquipped && (
                                                                <span className="text-[10px] bg-red-900/50 border border-red-500/50 text-red-200 px-1.5 py-0.5 rounded font-bold uppercase">
                                                                    Equipada
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-xs text-gray-300 mt-1">{relic.description}</p>
                                                        <p className="text-[11px] text-red-400 mt-1">Maldição: {relic.curse.description}</p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col gap-1.5 min-w-[155px] shrink-0">
                                                    {!isCursedOwned ? (
                                                        <button
                                                            type="button"
                                                            disabled={!canUnlock}
                                                            onClick={() => fusionLoops.unlockCursedRelic(baseRelic.id)}
                                                            className={`py-1.5 px-3 rounded text-xs font-bold border transition-all ${
                                                                canUnlock
                                                                    ? 'bg-purple-700 hover:bg-purple-600 border-purple-500 text-white cursor-pointer'
                                                                    : 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed'
                                                            }`}
                                                        >
                                                            Desbloquear ({formatNumber(CURSED_RELIC_UNLOCK_SOULS)} Almas)
                                                        </button>
                                                    ) : (
                                                        <>
                                                            <button
                                                                type="button"
                                                                disabled={!canEquip}
                                                                onClick={() => fusionLoops.toggleCursedRelic(baseRelic.id)}
                                                                className={`py-1.5 px-3 rounded text-xs font-bold border transition-all ${
                                                                    isCursedEquipped
                                                                        ? 'bg-red-800 hover:bg-red-700 border-red-500 text-white cursor-pointer'
                                                                        : canEquip
                                                                            ? 'bg-amber-700 hover:bg-amber-600 border-amber-500 text-white cursor-pointer'
                                                                            : 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed'
                                                                }`}
                                                            >
                                                                {isCursedEquipped ? 'Desequipar' : slotsFull ? 'Slots Cheios' : 'Equipar'}
                                                            </button>
                                                            {!relic.purified && (
                                                                <button
                                                                    type="button"
                                                                    disabled={!canPurify}
                                                                    onClick={() => fusionLoops.purifyCursed(baseRelic.id)}
                                                                    className={`py-1.5 px-3 rounded text-[11px] font-bold border transition-all ${
                                                                        canPurify
                                                                            ? 'bg-indigo-700 hover:bg-indigo-600 border-indigo-500 text-white cursor-pointer'
                                                                            : 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed'
                                                                    }`}
                                                                >
                                                                    Purificar ({CURSED_RELIC_PURIFY_VOID_MATTER} Void Matter)
                                                                </button>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>
                ) : (
                <>
                {/* Equipped Slots Showcase */}
                <div className="grid grid-cols-2 gap-4 mb-6 bg-gray-950/40 p-4 rounded-xl border border-gray-800/80">
                    {/* Slot 1 */}
                    <div className="flex items-center gap-3 bg-gray-900/60 p-3 rounded-lg border border-gray-800 relative group">
                        <div className="w-12 h-12 rounded-lg bg-gray-950 border border-gray-850 flex items-center justify-center text-2xl shadow-inner">
                            {slot1 ? slot1.emoji : '🔒'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <span className="text-[10px] text-gray-500 font-semibold block">SLOT DE RELÍQUIA 1</span>
                            <span className="text-sm font-bold text-gray-250 truncate block">
                                {slot1 ? slot1.name : 'Nenhuma Relíquia'}
                            </span>
                            {slot1 && (
                                <button
                                    onClick={() => actions.unequipRelic(0)}
                                    className="text-[10px] text-red-400 hover:text-red-300 font-bold underline cursor-pointer mt-0.5"
                                >
                                    Remover
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Slot 2 */}
                    <div className="flex items-center gap-3 bg-gray-900/60 p-3 rounded-lg border border-gray-800 relative group">
                        <div className="w-12 h-12 rounded-lg bg-gray-950 border border-gray-850 flex items-center justify-center text-2xl shadow-inner">
                            {slot2 ? slot2.emoji : '🔒'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <span className="text-[10px] text-gray-500 font-semibold block">SLOT DE RELÍQUIA 2</span>
                            <span className="text-sm font-bold text-gray-250 truncate block">
                                {slot2 ? slot2.name : 'Nenhuma Relíquia'}
                            </span>
                            {slot2 && (
                                <button
                                    onClick={() => actions.unequipRelic(1)}
                                    className="text-[10px] text-red-400 hover:text-red-300 font-bold underline cursor-pointer mt-0.5"
                                >
                                    Remover
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Purificação de Relíquias Cósmicas */}
                <div className="mb-6 bg-slate-950/60 p-4 rounded-xl border border-indigo-900/40">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
                        <div>
                            <h3 className="text-sm font-black text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                                <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" /> Purificação de Relíquias Cósmicas
                            </h3>
                            <p className="text-[11px] text-gray-400 mt-1 max-w-md">
                                Relíquias brutas obtidas em expedições planetárias podem ser purificadas para conceder bônus de início de corrida no Modo Rifts (Fendas).
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <span className="text-[10px] text-gray-500 block uppercase font-bold">Não Purificadas</span>
                                <span className="text-base font-black text-indigo-300 font-mono">{unpurifiedRelics}</span>
                            </div>
                            <button
                                onClick={purifyRelic}
                                disabled={unpurifiedRelics < 1}
                                className={`px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wide border transition-all duration-300 ${
                                    unpurifiedRelics >= 1
                                        ? 'bg-indigo-600 hover:bg-indigo-500 border-indigo-500 text-white shadow-md shadow-indigo-950/40 active:scale-95 hover:scale-[1.03]'
                                        : 'bg-gray-850 border-gray-800 text-gray-550 cursor-not-allowed'
                                }`}
                            >
                                Purificar
                            </button>
                        </div>
                    </div>

                    {/* Perks Status */}
                    <div className="mt-4 pt-3 border-t border-gray-850/60 grid grid-cols-3 gap-3">
                        {/* Perk 1: Gold */}
                        <div className={`p-2 rounded-lg border text-center transition-all ${
                            unlockedRiftPerks.includes('rift_perk_gold')
                                ? 'bg-indigo-950/20 border-indigo-650/40 text-indigo-200 font-bold'
                                : 'bg-gray-950/40 border-gray-850 text-gray-500'
                        }`}>
                            <div className="text-[10px] font-bold uppercase truncate">Provisão Cósmica</div>
                            <div className="text-[9px] mt-0.5 font-semibold text-gray-400">+20 Ouro Inicial</div>
                            <div className="text-[9px] mt-1 font-mono uppercase font-black">
                                {unlockedRiftPerks.includes('rift_perk_gold') ? '✓ Desbloqueado' : '❌ Bloqueado'}
                            </div>
                        </div>

                        {/* Perk 2: Speed */}
                        <div className={`p-2 rounded-lg border text-center transition-all ${
                            unlockedRiftPerks.includes('rift_perk_speed')
                                ? 'bg-indigo-950/20 border-indigo-650/40 text-indigo-200 font-bold'
                                : 'bg-gray-950/40 border-gray-850 text-gray-500'
                        }`}>
                            <div className="text-[10px] font-bold uppercase truncate">Propulsor Célere</div>
                            <div className="text-[9px] mt-0.5 font-semibold text-gray-400">+3 Vel. Inicial</div>
                            <div className="text-[9px] mt-1 font-mono uppercase font-black">
                                {unlockedRiftPerks.includes('rift_perk_speed') ? '✓ Desbloqueado' : '❌ Bloqueado'}
                            </div>
                        </div>

                        {/* Perk 3: Shield (HP) */}
                        <div className={`p-2 rounded-lg border text-center transition-all ${
                            unlockedRiftPerks.includes('rift_perk_shield')
                                ? 'bg-indigo-950/20 border-indigo-650/40 text-indigo-200 font-bold'
                                : 'bg-gray-950/40 border-gray-850 text-gray-500'
                        }`}>
                            <div className="text-[10px] font-bold uppercase truncate">Escudo Estelar</div>
                            <div className="text-[9px] mt-0.5 font-semibold text-gray-400">+15 HP Máximo</div>
                            <div className="text-[9px] mt-1 font-mono uppercase font-black">
                                {unlockedRiftPerks.includes('rift_perk_shield') ? '✓ Desbloqueado' : '❌ Bloqueado'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Available Relics List */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[32vh] overflow-y-auto pr-1">
                    {CHAMBER_RELICS.map(relic => {
                        const owned = isOwned(relic.id);
                        const equippedSlot = getEquippedSlot(relic.id);
                        const isEquipped = equippedSlot !== null;
                        const affordable = hasEnoughCurrency(relic);

                        return (
                            <div
                                key={relic.id}
                                className={`flex justify-between bg-gray-950/20 p-4 rounded-xl border transition-all duration-300 ${
                                    isEquipped 
                                        ? 'border-amber-600/50 bg-amber-950/5' 
                                        : owned 
                                            ? 'border-gray-800/80 hover:border-gray-650' 
                                            : 'border-gray-850 opacity-90'
                                }`}
                            >
                                <div className="flex gap-3 flex-1">
                                    <div className="w-12 h-12 rounded-lg bg-gray-900/80 border border-gray-800/50 flex items-center justify-center text-2xl">
                                        {relic.emoji}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-gray-200 text-sm flex items-center gap-1.5">
                                            {relic.name}
                                            {isEquipped && (
                                                <span className="bg-amber-900/40 border border-amber-800 text-amber-300 text-[8px] px-1 py-0.2 rounded font-bold uppercase">
                                                    Slot {equippedSlot + 1}
                                                </span>
                                            )}
                                        </h4>
                                        <p className="text-xs text-gray-400 leading-snug mt-1">{relic.description}</p>
                                    </div>
                                </div>

                                <div className="flex flex-col justify-center items-end ml-4 border-l border-gray-850 pl-4 min-w-[110px]">
                                    {owned ? (
                                        <div className="flex flex-col gap-1.5 w-full">
                                            <button
                                                onClick={() => actions.equipRelic(relic.id, 0)}
                                                className={`w-full py-1 rounded text-[10px] font-bold border transition-all ${
                                                    equippedSlot === 0
                                                        ? 'bg-amber-700/20 border-amber-600 text-amber-300 cursor-default'
                                                        : 'bg-gray-850 border-gray-800 text-gray-300 hover:bg-gray-800'
                                                }`}
                                            >
                                                {equippedSlot === 0 ? 'No Slot 1' : 'Equipar Slot 1'}
                                            </button>
                                            <button
                                                onClick={() => actions.equipRelic(relic.id, 1)}
                                                className={`w-full py-1 rounded text-[10px] font-bold border transition-all ${
                                                    equippedSlot === 1
                                                        ? 'bg-amber-700/20 border-amber-600 text-amber-300 cursor-default'
                                                        : 'bg-gray-850 border-gray-800 text-gray-300 hover:bg-gray-800'
                                                }`}
                                            >
                                                {equippedSlot === 1 ? 'No Slot 2' : 'Equipar Slot 2'}
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="text-center w-full">
                                            <div className="text-[10px] text-gray-500">Custo de Desbloqueio</div>
                                            <div className={`text-xs font-bold ${getCurrencyColor(relic.currency)} mt-0.5`}>
                                                {formatNumber(relic.cost)} {getCurrencyLabel(relic.currency)}
                                            </div>
                                            <button
                                                onClick={() => actions.buyRelic(relic.id)}
                                                disabled={!affordable}
                                                className={`mt-2 w-full py-1 px-2 rounded text-[10px] font-bold border transition-all ${
                                                    affordable
                                                        ? 'bg-amber-650 hover:bg-amber-550 border-amber-500 text-white hover:scale-[1.03]'
                                                        : 'bg-gray-850 border-gray-800 text-gray-550 cursor-not-allowed'
                                                }`}
                                            >
                                                Desbloquear
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
                </>
                )}
            </div>
        </div>
    );
};
