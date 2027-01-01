import React, { useEffect, useState } from 'react';
import { Building, Coins, ArrowUp, Lock, Users, Sword, X, Map } from 'lucide-react';
import { GuildNameForm } from './GuildNameForm';
import { GuildChampions } from './GuildChampions';
import { GuildWeeklyGoal } from './GuildWeeklyGoal';
import { GuildTechniques } from './GuildTechniques';
import { ExpeditionsPanel, type ExpeditionsAssignedPet } from './ExpeditionsModal';
import type { Expedition, Guild, GameActions, Hero } from '../../engine/types';
import { ARMY_BONUS_CAP, MONUMENT_DEFINITIONS, getArmyBonus, getMonumentCost, getMonumentValue, isGuildLeader } from '../../engine/guild';
import { formatNumber } from '../../utils';

interface GuildQueueEntry { name: string; emoji: string; power: number; }

export type GuildModalTab = 'overview' | 'expeditions';

interface GuildModalProps {
    isOpen: boolean;
    onClose: () => void;
    guild: Guild | null;
    gold: number;
    actions: GameActions;
    guildQueue?: GuildQueueEntry[];
    initialTab?: GuildModalTab;
    activeExpeditions?: Expedition[];
    heroes?: Hero[];
    assignedPet?: ExpeditionsAssignedPet;
    globalModifiers?: { layer6?: { expeditionTimeReduction?: number } };
    guildExpeditionSpeedup?: number;
    expeditionsOfficePanel?: React.ReactNode;
}

export const GuildModal: React.FC<GuildModalProps> = ({
    isOpen,
    onClose,
    guild,
    gold,
    actions,
    guildQueue = [],
    initialTab = 'overview',
    activeExpeditions = [],
    heroes = [],
    assignedPet,
    globalModifiers,
    guildExpeditionSpeedup = 0,
    expeditionsOfficePanel
}) => {
    const [renaming, setRenaming] = useState(false);
    const [activeTab, setActiveTab] = useState<GuildModalTab>(initialTab);

    useEffect(() => {
        if (isOpen) {
            setActiveTab(initialTab);
        }
    }, [isOpen, initialTab]);

    if (!isOpen) return null;
    const isLeader = isGuildLeader(guild);

    return (
        <div data-place="war" className="absolute inset-0 z-40 flex items-center justify-center bg-stone-950">
            <div className="bg-stone-900 border-2 border-emerald-600 w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 rounded relative">
                <button aria-label="Fechar" onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-stone-100"><X size={16} aria-hidden /></button>
                <h2 className="text-stone-100 text-3xl font-bold mb-4 flex items-center justify-center gap-2 border-b border-stone-700 pb-2">
                    <Building size={32} /> GUILDA
                    {guildQueue.length > 0 && (
                        <span className="ml-2 bg-amber-600 text-stone-950 text-sm px-2 py-0.5 rounded font-bold tabular-nums">
                            {guildQueue.length} recrutas esperando
                        </span>
                    )}
                </h2>

                <div role="tablist" aria-label="Seções da Guilda" className="flex gap-2 mb-6 border-b border-stone-800 pb-3">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'overview'}
                        onClick={() => setActiveTab('overview')}
                        className={`px-4 py-2 rounded text-sm font-bold flex items-center gap-2 border transition-colors ${
                            activeTab === 'overview'
                                ? 'bg-stone-800 border-emerald-500 text-stone-100'
                                : 'bg-stone-950 border-stone-700 text-stone-400 hover:text-stone-200'
                        }`}
                    >
                        <Building size={15} aria-hidden />
                        Sede da Guilda
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'expeditions'}
                        onClick={() => setActiveTab('expeditions')}
                        className={`px-4 py-2 rounded text-sm font-bold flex items-center gap-2 border transition-colors tabular-nums ${
                            activeTab === 'expeditions'
                                ? 'bg-stone-800 border-amber-500 text-stone-100'
                                : 'bg-stone-950 border-stone-700 text-stone-400 hover:text-stone-200'
                        }`}
                    >
                        <Map size={15} aria-hidden />
                        Expedições
                        {activeExpeditions.length > 0 && (
                            <span className="bg-amber-600 text-stone-950 text-[11px] font-bold px-1.5 py-0.5 rounded">
                                {activeExpeditions.length}
                            </span>
                        )}
                    </button>
                </div>

                {activeTab === 'expeditions' ? (
                    <ExpeditionsPanel
                        activeExpeditions={activeExpeditions}
                        heroes={heroes}
                        startExpedition={actions.startExpedition}
                        startGuildExpedition={actions.startGuildExpedition}
                        hasGuild={Boolean(guild)}
                        onGoToGuildOverview={() => setActiveTab('overview')}
                        assignedPet={assignedPet}
                        globalModifiers={globalModifiers}
                        guildExpeditionSpeedup={guildExpeditionSpeedup}
                    >
                        {expeditionsOfficePanel}
                    </ExpeditionsPanel>
                ) : (
                <>
                {!guild ? (
                    <div className="max-w-sm mx-auto space-y-4">
                        <p className="text-stone-300 text-sm">
                            Funde a sua própria guilda. Você poderá aprender as técnicas de todos os clãs e começa com 2 pontos para gastar.
                        </p>
                        <GuildNameForm submitLabel="Fundar guilda" onSubmit={actions.foundGuild} />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Sidebar: Guild Stats & Contribution */}
                        <div className="col-span-1 space-y-4">
                            <div className="bg-stone-900 border border-stone-700 p-4 rounded text-center">
                                {renaming ? (
                                    <div className="mb-4">
                                        <GuildNameForm
                                            initialName={guild.name}
                                            submitLabel="Salvar"
                                            onSubmit={name => { actions.renameGuild(name); setRenaming(false); }}
                                            onCancel={() => setRenaming(false)}
                                        />
                                    </div>
                                ) : (
                                    <div className="mb-4">
                                        <h3 className="text-2xl font-bold text-stone-100 break-words">{guild.name}</h3>
                                        <button type="button" onClick={() => setRenaming(true)} className="text-xs text-stone-400 underline hover:text-stone-100">Mudar nome</button>
                                    </div>
                                )}

                                <div className="flex justify-between text-xs text-stone-400 mb-1">
                                    <span>Nível {guild.level}</span>
                                    <span>{formatNumber(guild.members)} {guild.members === 1 ? 'membro' : 'membros'}</span>
                                </div>
                                <div className="w-full h-3 bg-stone-950 rounded overflow-hidden mb-1 relative border border-stone-700">
                                    <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${(guild.xp / guild.maxXp) * 100}%` }}></div>
                                </div>
                                <div className="text-right text-[10px] text-stone-400">{formatNumber(guild.xp)} / {formatNumber(guild.maxXp)} XP</div>
                                <p data-testid="guild-army-bonus" className="mt-3 pt-3 border-t border-stone-700 text-xs text-stone-300 tabular-nums">
                                    {isLeader
                                        ? `Exército formado: +${Math.round(getArmyBonus(guild) * 100)}% de ataque pelos membros (máximo ${ARMY_BONUS_CAP * 100}%).`
                                        : 'Doe 10.000 de ouro no total para formar o exército: libera a conquista de territórios, e cada membro dá +1% de ataque.'}
                                </p>
                            </div>

                            <div className="bg-stone-900 border border-stone-700 p-4 rounded">
                                <h4 className="text-yellow-400 font-bold mb-3 flex items-center justify-center gap-2"><Coins size={16} /> Tesouro</h4>
                                <p className="text-center text-xs text-stone-400 mb-3">Doe ouro para subir o nível da guilda: ganha pontos de técnica e aumenta o limite dos monumentos.</p>
                                <div className="grid grid-cols-2 gap-2">
                                    <button onClick={() => actions.contributeGuild(100)} disabled={gold < 100} className="bg-stone-800 hover:bg-stone-800 border border-stone-700 text-stone-100 p-2 rounded flex flex-col items-center disabled:opacity-50 transition-colors">
                                        <span className="text-xs font-bold">100 de ouro</span>
                                        <span className="text-[10px] text-stone-200 opacity-75">+10 XP</span>
                                    </button>
                                    <button onClick={() => actions.contributeGuild(1000)} disabled={gold < 1000} className="bg-stone-900 hover:bg-stone-800 border border-amber-600 text-stone-100 p-2 rounded flex flex-col items-center disabled:opacity-50 transition-colors">
                                        <span className="text-xs font-bold">1.000 de ouro</span>
                                        <span className="text-[10px] text-stone-200 opacity-75">+100 XP</span>
                                    </button>
                                    <button onClick={() => actions.contributeGuild(10000)} disabled={gold < 10000} className="bg-stone-900 hover:bg-stone-800 border border-amber-600 text-stone-100 p-2 rounded flex flex-col items-center disabled:opacity-50 col-span-2 transition-colors">
                                        <span className="text-xs font-bold">10.000 de ouro</span>
                                        <span className="text-[10px] text-stone-200 opacity-75">+1.000 XP</span>
                                    </button>
                                </div>
                                <div className="mt-2 text-center text-[10px] text-stone-400">
                                    Total doado: {formatNumber(guild.totalContribution || 0)} de ouro
                                </div>
                            </div>
                            <GuildWeeklyGoal guild={guild} />
                        </div>

                        {/* Técnicas e monumentos */}
                        <div className="col-span-1 md:col-span-2 space-y-6">
                            <GuildTechniques guild={guild} onLearn={actions.learnTechnique} />
                            <GuildChampions guild={guild} onSetRole={actions.setChampionRole} />
                            <div>
                            <h3 className="text-xl font-bold text-stone-100 mb-4 flex items-center gap-2">
                                <Building className="text-emerald-400" /> Monumentos
                                <span className="text-xs font-normal text-stone-400 ml-auto bg-stone-800 px-2 py-1 rounded">Nível máximo: {guild.level}</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {MONUMENT_DEFINITIONS.map(monument => {
                                    const level = guild.monuments?.[monument.id] || 0;
                                    const cost = getMonumentCost(monument.baseCost, level, monument.costScaling);
                                    const value = getMonumentValue(monument.valuePerLevel, level);
                                    const nextValue = getMonumentValue(monument.valuePerLevel, level + 1);
                                    const isMaxed = level >= monument.maxLevel;
                                    const isCap = level >= guild.level;
                                    const canAfford = gold >= cost;

                                    return (
                                        <div key={monument.id} className={`p-4 rounded border relative transition-colors ${level > 0 ? 'bg-stone-800 border-stone-600' : 'bg-stone-900 border-stone-700 opacity-90'}`}>
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-2xl">{monument.icon}</span>
                                                    <div>
                                                        <h4 className="font-bold text-stone-200">{monument.name}</h4>
                                                        <div className="text-xs text-emerald-400 tabular-nums">Nível {level}</div>
                                                    </div>
                                                </div>
                                                {level > 0 && (
                                                    <div className="bg-stone-900 text-emerald-400 text-xs px-2 py-1 rounded border border-stone-700">
                                                        Ativo
                                                    </div>
                                                )}
                                            </div>

                                            <p className="text-sm text-stone-400 mb-3 h-10 overflow-hidden text-ellipsis">{monument.description}</p>

                                            <div className="bg-stone-950 p-2 rounded mb-3 flex justify-between items-center">
                                                <span className="text-xs text-stone-400">Bônus atual:</span>
                                                <span className="text-sm font-bold text-stone-100">
                                                    {monument.effectType.includes('mult') ? `+${Math.round(value * 100)}%` : `+${formatNumber(value)}`}
                                                </span>
                                            </div>

                                            {!isMaxed ? (
                                                <div className="mt-auto">
                                                    <button
                                                        onClick={() => actions.upgradeMonument(monument.id)}
                                                        disabled={!canAfford || isCap}
                                                        className={`w-full py-2 px-3 rounded text-sm font-bold flex items-center justify-between transition-colors
                                                            ${isCap
                                                                ? 'bg-stone-800 text-stone-500 cursor-not-allowed border border-stone-600'
                                                                : canAfford
                                                                    ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 border border-amber-500'
                                                                    : 'bg-red-950 text-red-400 border border-red-800 cursor-not-allowed'
                                                            }`}
                                                    >
                                                        {isCap ? (
                                                            <>
                                                                <span className="flex items-center gap-1"><Lock size={12} /> Exige guilda</span>
                                                                <span>nível {guild.level + 1}</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <span className="flex items-center gap-1"><ArrowUp size={12} /> Melhorar</span>
                                                                <span className="text-xs">{formatNumber(cost)} de ouro</span>
                                                            </>
                                                        )}
                                                    </button>
                                                    {!isCap && (
                                                        <div className="text-[10px] text-center mt-1 text-stone-400">
                                                            Próximo: {monument.effectType.includes('mult') ? `+${Math.round(nextValue * 100)}%` : `+${formatNumber(nextValue)}`}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="text-center text-yellow-400 font-bold text-sm py-2 border border-stone-700 bg-stone-900 rounded">
                                                    NÍVEL MÁXIMO
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                            </div>
                        </div>
                    </div>
                )}
                {/* Guild Queue (Arena Fighters) */}
                {guildQueue.length > 0 && (
                    <div className="mt-6 bg-stone-900 border border-stone-700 p-4 rounded">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
                            <h4 className="text-stone-200 font-bold flex items-center gap-2">
                                <Users size={16} /> Fila de Recrutas da Arena ({guildQueue.length})
                            </h4>
                            {guild && (
                                <button
                                    onClick={() => actions.claimGuildRecruits && actions.claimGuildRecruits()}
                                    className="bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold px-3 py-1.5 rounded flex items-center gap-1.5 transition-colors"
                                >
                                    <Users size={14} /> Aceitar Todos (+{guildQueue.length * 500} XP da Guilda)
                                </button>
                            )}
                        </div>
                        {!guild ? (
                            <p className="text-xs text-stone-400 mb-3">
                                Funde sua guilda acima para aceitar os lutadores recrutados na Arena!
                            </p>
                        ) : (
                            <p className="text-xs text-emerald-400 mb-3">
                                Lutadores derrotados na Arena prontos para fortalecer os quadros da sua guilda.
                            </p>
                        )}
                        <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                            {guildQueue.map((r, i) => (
                                <div key={i} className="flex items-center justify-between bg-stone-800 border border-stone-700 p-2 rounded text-sm">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl">{r.emoji}</span>
                                        <span className="text-stone-100 font-medium">{r.name}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-stone-400 text-xs tabular-nums">
                                        <Sword size={11} className="text-red-400" />
                                        {formatNumber(r.power)} Poder
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                </>
                )}
            </div>
        </div>
    );
};
