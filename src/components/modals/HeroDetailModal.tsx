import React from 'react';
import type { Hero, GameActions, Stats, Building } from '../../engine/types';
import { X, Sword, Shield, Zap, Heart, Wind, Flame, Droplets, Leaf } from 'lucide-react';
import { MILESTONES, getClassPriority } from '../../data/skillTreeData';


interface HeroDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    hero: Hero | null;
    actions: GameActions;
    buildings?: Building[];
    heroBonds?: Record<string, { xp: number, level: number, type: 'comrades' | 'rivals' | 'soulmates' }>;
    heroes?: Hero[];
}

export const HeroDetailModal: React.FC<HeroDetailModalProps> = ({ isOpen, onClose, hero, actions, buildings = [], heroBonds = {}, heroes = [] }) => {
    const [isEditingName, setIsEditingName] = React.useState(false);
    const [newName, setNewName] = React.useState('');
    const [treeTab, setTreeTab] = React.useState<'tree' | 'milestones'>('tree');

    const renderPathNodes = (nodes: any[], themeColor: 'red' | 'green' | 'purple') => {
        const colorClasses = {
            red: {
                activeBorder: 'border-red-900/60',
                activeBg: 'bg-red-950/20',
                activeText: 'text-red-400',
                activeGlow: 'shadow-[0_0_8px_rgba(239,68,68,0.15)]'
            },
            green: {
                activeBorder: 'border-emerald-900/60',
                activeBg: 'bg-emerald-950/20',
                activeText: 'text-emerald-400',
                activeGlow: 'shadow-[0_0_8px_rgba(16,185,129,0.15)]'
            },
            purple: {
                activeBorder: 'border-purple-900/60',
                activeBg: 'bg-purple-950/20',
                activeText: 'text-purple-400',
                activeGlow: 'shadow-[0_0_8px_rgba(168,85,247,0.15)]'
            }
        }[themeColor];

        return nodes.map((node, index) => {
            const isLast = index === nodes.length - 1;
            const formattedVal = node.bonusType.endsWith('Mult') 
                ? `+${Math.round(node.effectValue * 100)}%` 
                : `+${Math.round(node.effectValue * 100) / 10}%`;

            return (
                <React.Fragment key={node.id}>
                    <div 
                        className={`w-full p-2 rounded-lg border text-[10px] flex flex-col text-left transition-all relative group/node
                            ${node.unlocked 
                                ? `${colorClasses.activeBorder} ${colorClasses.activeBg} ${colorClasses.activeGlow} opacity-100` 
                                : 'border-gray-800 bg-gray-950/40 opacity-40 select-none'
                            }`}
                        title={`${node.name}: ${node.description}`}
                    >
                        <div className="flex justify-between items-start gap-1 font-bold mb-0.5">
                            <span className={`font-black truncate max-w-[90px] ${node.unlocked ? colorClasses.activeText : 'text-gray-500'}`}>
                                {node.name}
                            </span>
                            {node.unlocked ? (
                                <span className="text-[7px] px-1 bg-black/60 rounded border border-gray-700 font-mono text-gray-400">
                                    T{node.tier}
                                </span>
                            ) : (
                                <span className="text-[6px] text-red-500 font-bold bg-red-950/20 border border-red-900/30 px-1 rounded flex items-center gap-0.5">
                                    Lvl {node.requiredLevel}
                                </span>
                            )}
                        </div>

                        {node.unlocked ? (
                            <>
                                <div className="text-[8px] text-gray-400 leading-tight mb-1 truncate">
                                    {node.description}
                                </div>
                                <div className="flex justify-between items-center mt-0.5">
                                    <span className={`font-mono font-black ${colorClasses.activeText}`}>
                                        {formattedVal}
                                    </span>
                                    <span className="text-[7px] text-gray-500 font-bold font-mono">
                                        Nvl {node.level}/{node.maxLevel}
                                    </span>
                                </div>
                            </>
                        ) : (
                            <div className="text-[8px] text-gray-600 leading-tight italic flex items-center gap-1 py-0.5">
                                🔒 Libera no Lvl {node.requiredLevel}
                            </div>
                        )}
                    </div>
                    {!isLast && (
                        <div className={`w-0.5 h-2.5 ${node.unlocked && nodes[index + 1].unlocked ? 'bg-amber-500/60' : 'bg-gray-800'}`}></div>
                    )}
                </React.Fragment>
            );
        });
    };

    if (!isOpen || !hero) return null;

    const EMOJIS = ['⚔️', '🧙', '🌿', '🛡️', '🏹', '🗡️', '🔥', '❄️', '⚡', '🐉', '🧛', '👹', '🧚'];

    const handleRename = () => {
        if (newName.trim()) {
            actions.renameHero(hero.id, newName.trim());
            setIsEditingName(false);
        }
    };

    const ElementIcon = {
        fire: <Flame size={16} className="text-orange-500" />,
        water: <Droplets size={16} className="text-blue-500" />,
        nature: <Leaf size={16} className="text-green-500" />,
        neutral: <div className="w-4 h-4 bg-gray-500 rounded-full" />,
        light: <div className="w-4 h-4 bg-yellow-100 rounded-full shadow-[0_0_10px_yellow]" />,
        dark: <div className="w-4 h-4 bg-purple-900 rounded-full shadow-[0_0_10px_purple]" />
    }[hero.element || 'neutral'];

    const statsConfig: { key: keyof Stats; label: string; icon: React.ReactNode; color: string }[] = [
        { key: 'maxHp', label: 'Vida Máxima', icon: <Heart size={14} />, color: 'text-green-400' },
        { key: 'maxMp', label: 'Mana Máxima', icon: <Zap size={14} />, color: 'text-blue-400' },
        { key: 'attack', label: 'Ataque', icon: <Sword size={14} />, color: 'text-red-400' },
        { key: 'defense', label: 'Defesa', icon: <Shield size={14} />, color: 'text-yellow-400' },
        { key: 'magic', label: 'Magia', icon: <Zap size={14} />, color: 'text-purple-400' },
        { key: 'speed', label: 'Velocidade', icon: <Wind size={14} />, color: 'text-cyan-400' },
    ];

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 max-w-2xl w-full mx-4 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
                    <X size={24} />
                </button>

                {/* Header */}
                <div className="flex items-center gap-4 mb-6">
                    <div className="group relative">
                        <div className="text-4xl shadow-inner bg-gray-800 rounded-xl p-2 border border-gray-700 cursor-pointer hover:bg-gray-700 transition-colors">
                            {hero.emoji}
                        </div>
                        {/* Emoji Picker Overlay */}
                        <div className="absolute top-full left-0 mt-2 bg-gray-800 border border-gray-700 p-2 rounded-lg grid grid-cols-4 gap-1 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto z-10 transition-opacity shadow-xl">
                            {EMOJIS.map(e => (
                                <button key={e} onClick={() => actions.changeHeroEmoji(hero.id, e)} className="hover:bg-gray-700 p-1 rounded transition-colors">
                                    {e}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex-1">
                        {isEditingName ? (
                            <div className="flex gap-2">
                                <input
                                    autoFocus
                                    className="bg-gray-800 border border-blue-500 text-white px-2 py-1 rounded text-xl font-bold w-full"
                                    value={newName}
                                    onChange={(e) => setNewName(e.target.value)}
                                    maxLength={12}
                                    placeholder={hero.name}
                                    onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                                />
                                <button onClick={handleRename} className="bg-green-600 px-3 rounded text-sm font-bold">OK</button>
                                <button onClick={() => setIsEditingName(false)} className="bg-gray-600 px-3 rounded text-sm">X</button>
                            </div>
                        ) : (
                            <h2
                                className="text-2xl font-bold text-white flex items-center gap-2 cursor-pointer hover:text-blue-400 transition-colors"
                                onClick={() => { setNewName(hero.name); setIsEditingName(true); }}
                            >
                                {hero.name} {ElementIcon}
                            </h2>
                        )}
                        <div className="text-gray-400 text-sm flex items-center gap-2 mt-1">
                            {hero.isAwakened && <span className="text-yellow-400 font-bold px-2 py-0.5 bg-yellow-900/30 rounded border border-yellow-600/50 shadow-[0_0_8px_rgba(255,200,0,0.2)]">{hero.awakeningTitle}</span>}
                            <span>{hero.class} - Nível {hero.level || 1}</span>
                        </div>
                    </div>
                    {hero.level >= 100 && !hero.isAwakened && (
                        <div className="flex items-center ml-2">
                            <button
                                onClick={() => actions.awakenHero(hero.id)}
                                className="bg-gradient-to-r from-amber-700 to-yellow-600 hover:from-amber-600 hover:to-yellow-500 text-amber-100 font-bold px-4 py-2 rounded-lg shadow-[0_0_15px_rgba(255,165,0,0.3)] animate-pulse border border-yellow-400 flex items-center gap-1 text-sm"
                                title="Despertar: Requer 100k Ouro e 50k Almas. Aumenta massivamente os status primários do Herói."
                            >
                                <Zap size={16} className="text-yellow-200" /> DESPERTAR
                            </button>
                        </div>
                    )}
                </div>

                {/* XP Bars */}
                <div className="mb-6 space-y-4">
                    <div>
                        <div className="flex justify-between text-xs text-gray-300 mb-1">
                            <span>XP do Herói</span>
                            <span>{hero.xp || 0} / {hero.maxXp || 100}</span>
                        </div>
                        <div className="w-full h-4 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
                            <div
                                className="h-full bg-gradient-to-r from-blue-600 to-purple-500 transition-all duration-300"
                                style={{ width: `${Math.min(100, ((hero.xp || 0) / (hero.maxXp || 100)) * 100)}%` }}
                            ></div>
                        </div>
                    </div>

                    {/* Insanity Bar */}
                    <div>
                        <div className="flex justify-between text-xs text-gray-300 mb-1">
                            <span className="text-purple-400">Insanidade</span>
                            <span>{hero.insanity || 0} / 100</span>
                        </div>
                        <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
                            <div
                                className="h-full bg-purple-600 transition-all duration-300 relative"
                                style={{ width: `${(hero.insanity || 0)}%` }}
                            ></div>
                        </div>
                        <div className="text-[10px] text-gray-500 mt-1 h-3">
                            {(hero.insanity || 0) >= 75 ? '⚠️ Risco de Loucura' : (hero.insanity || 0) >= 50 ? '⚠️ Risco de Traição' : ''}
                        </div>
                    </div>


                </div>

                {/* Curses Section */}
                {hero.curses && hero.curses.length > 0 && (
                    <div className="mb-6 bg-red-950/20 border border-red-900/30 p-3 rounded-lg relative z-10">
                        <h4 className="text-xs font-bold text-red-400 mb-2 uppercase tracking-wide flex items-center gap-1">💀 Maldições Ativas</h4>
                        <div className="flex flex-col gap-2">
                            {hero.curses.map(curse => {
                                const curseNames: Record<string, string> = {
                                    blood: 'Maldição do Sangue 🩸',
                                    evil: 'Olho Maligno 👁️',
                                    abyss: 'Correntes do Abismo ⛓️'
                                };
                                const curseDescs: Record<string, string> = {
                                    blood: 'Perde 1% HP por segundo, mas tem dano dobrado em combate.',
                                    evil: '+20% chance de drop de itens, com 30% chance de virar Lendário.',
                                    abyss: 'Não pode morrer, mas fica preso em combate para sempre.'
                                };
                                const canRemove = (buildings || []).find(b => b.id === 'curse_sanctuary' && b.level > 0);
                                return (
                                    <div key={curse} className="bg-slate-900 border border-red-900/50 p-2 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-2 w-full text-xs">
                                        <div>
                                            <div className="font-bold text-red-200">{curseNames[curse] || curse}</div>
                                            <div className="text-[10px] text-slate-400">{curseDescs[curse] || ''}</div>
                                        </div>
                                        {canRemove ? (
                                            <button
                                                onClick={() => actions.removeCurse(hero.id, curse)}
                                                className="bg-amber-900/60 hover:bg-amber-800 text-amber-200 px-2 py-1 rounded border border-amber-700 text-[10px] self-start sm:self-auto transition-colors font-bold uppercase"
                                                title="Purificar maldição no Santuário por 50k Ouro"
                                            >
                                                Purificar (50k 💰)
                                            </button>
                                        ) : (
                                            <span className="text-[10px] text-slate-500 italic">Requer Santuário na Vila</span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Stats Section */}
                    <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-white">Atributos</h3>
                            <span className="text-xs text-gray-500 italic">Os status aumentam automaticamente ao subir de nível com base na Classe.</span>
                        </div>

                        <div className="space-y-3">
                            {statsConfig.map(stat => (
                                <div key={stat.key} className="flex items-center justify-between bg-gray-900 p-2 rounded">
                                    <div className={`flex items-center gap-2 ${stat.color} font-medium`}>
                                        {stat.icon} <span>{stat.label}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-white font-mono text-lg">{Math.floor(hero.stats[stat.key])}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Skills Section */}
                    <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 flex flex-col gap-4">
                        <div>
                            <h3 className="text-xl font-bold text-white mb-2">Habilidades Ativas</h3>
                            {hero.skills && hero.skills.filter(s => s.type === 'active').length > 0 ? (
                                <div className="space-y-2">
                                    {hero.skills.filter(s => s.type === 'active').map(skill => (
                                        <div key={skill.id} className="bg-gray-900 p-3 rounded border border-gray-600 flex justify-between items-center">
                                            <div>
                                                <div className="font-bold text-cyan-300">{skill.name}</div>
                                                <div className="text-xs text-gray-400">{skill.description}</div>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-xs text-gray-500 block">CD: {skill.cooldown}s</span>
                                                <span className="text-xs text-blue-400 block">Nvl {skill.unlockLevel}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center text-gray-500 text-sm py-2">Nenhuma habilabilidade ativa desbloqueada.</div>
                            )}
                        </div>

                        <div>
                            <h3 className="text-xl font-bold text-white mb-2">Habilidades Passivas</h3>
                            {hero.skills && hero.skills.filter(s => s.type === 'passive').length > 0 ? (
                                <div className="space-y-2">
                                    {hero.skills.filter(s => s.type === 'passive').map(skill => (
                                        <div key={skill.id} className="bg-gray-900 p-3 rounded border border-gray-600">
                                            <div className="font-bold text-yellow-300">{skill.name}</div>
                                            <div className="text-xs text-gray-400">{skill.description}</div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center text-gray-500 text-sm py-2">Nenhuma habilidade passiva desbloqueada.</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Passive Skill Tree Section */}
                <div className="mt-6 bg-gray-800/40 p-5 rounded-lg border border-gray-700 relative z-10">

                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-4">
                        <h3 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200 flex items-center gap-2 uppercase tracking-wider">
                            🌳 Habilidades Passivas (Auto)
                        </h3>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setTreeTab('tree')}
                                className={`px-2.5 py-1 rounded text-xs font-bold uppercase transition-colors ${treeTab === 'tree' ? 'bg-amber-600 text-stone-950 shadow-md' : 'bg-gray-800 text-gray-450 hover:text-white border border-gray-700'}`}
                            >
                                🕸️ Árvore de Nós
                            </button>
                            <button
                                onClick={() => setTreeTab('milestones')}
                                className={`px-2.5 py-1 rounded text-xs font-bold uppercase transition-colors ${treeTab === 'milestones' ? 'bg-amber-600 text-stone-950 shadow-md' : 'bg-gray-800 text-gray-450 hover:text-white border border-gray-700'}`}
                            >
                                🗺️ Marcos & Stats
                            </button>
                        </div>
                    </div>

                    <p className="text-xs text-gray-400 mb-4 leading-relaxed">
                        Este herói aloca automaticamente habilidades passivas conforme passa de nível (limite no nível 100) seguindo a afinidade de sua classe.
                    </p>

                    {treeTab === 'milestones' ? (
                        <>
                            {/* Progress Bars for Paths */}
                            {hero.passiveSkillTree ? (
                                <div className="space-y-3 mb-6 bg-gray-900/50 p-4 rounded-lg border border-gray-800">
                                    <div>
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-red-400 font-semibold flex items-center gap-1">⚔️ Caminho Ofensivo</span>
                                            <span className="text-gray-400 font-mono">{hero.passiveSkillTree.offensivePoints} pts</span>
                                        </div>
                                        <div className="w-full h-2 bg-gray-950 rounded-full overflow-hidden border border-gray-800">
                                            <div
                                                className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400 transition-all duration-500"
                                                style={{ width: `${Math.min(100, (hero.passiveSkillTree.offensivePoints / 99) * 100)}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-emerald-400 font-semibold flex items-center gap-1">🛡️ Caminho Defensivo</span>
                                            <span className="text-gray-400 font-mono">{hero.passiveSkillTree.defensivePoints} pts</span>
                                        </div>
                                        <div className="w-full h-2 bg-gray-950 rounded-full overflow-hidden border border-gray-800">
                                            <div
                                                className="h-full bg-gradient-to-r from-emerald-600 via-green-500 to-teal-400 transition-all duration-500"
                                                style={{ width: `${Math.min(100, (hero.passiveSkillTree.defensivePoints / 99) * 100)}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-purple-400 font-semibold flex items-center gap-1">🧪 Caminho Utilitário / Anômalo</span>
                                            <span className="text-gray-400 font-mono">{hero.passiveSkillTree.utilityPoints} pts</span>
                                        </div>
                                        <div className="w-full h-2 bg-gray-950 rounded-full overflow-hidden border border-gray-800">
                                            <div
                                                className="h-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 transition-all duration-500"
                                                style={{ width: `${Math.min(100, (hero.passiveSkillTree.utilityPoints / 99) * 100)}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center text-xs text-gray-500 py-3 italic">Inicializando árvore de habilidades...</div>
                            )}

                            {/* Milestone Nodes Web / Timeline */}
                            <div className="mb-6">
                                <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wide mb-4">Marcos de Nível e Sinergia dos Backrooms</h4>
                                <div className="relative flex items-center justify-between px-4 py-2 bg-gray-950 rounded-lg border border-gray-800 overflow-visible">
                                    {/* Horizontal Line behind nodes */}
                                    <div className="absolute left-6 right-6 h-1 bg-gray-800 z-0"></div>
                                    {/* Horizontal Progress Line */}
                                    <div 
                                        className="absolute left-6 h-1 bg-gradient-to-r from-amber-500 to-yellow-300 z-0 transition-all duration-500"
                                        style={{
                                            width: `${Math.min(100, Math.max(0, ((hero.level - 10) / 90) * 100))}%`,
                                            maxWidth: 'calc(100% - 3rem)'
                                        }}
                                    ></div>

                                    {MILESTONES.map((milestone) => {
                                        const isUnlocked = hero.level >= milestone.level;
                                        return (
                                            <div key={milestone.level} className="relative z-10 flex flex-col items-center group">
                                                {/* Node Circle */}
                                                <div
                                                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-[10px] select-none transition-all duration-300 border-2 cursor-help
                                                        ${isUnlocked 
                                                            ? 'bg-yellow-950/80 border-yellow-400 text-yellow-300 shadow-[0_0_15px_rgba(234,179,8,0.6)]' 
                                                            : 'bg-gray-900 border-gray-800 text-gray-500'
                                                        }`}
                                                    title={`${milestone.name} (Lvl ${milestone.level}): ${milestone.description}`}
                                                >
                                                    {milestone.level}
                                                </div>

                                                <span className={`text-[8px] mt-1.5 font-bold truncate max-w-[65px] ${isUnlocked ? 'text-yellow-400' : 'text-gray-500'}`}>
                                                    {milestone.name.split(' ')[0]}
                                                </span>

                                                {/* Hover Tooltip Card */}
                                                <div className="absolute bottom-full mb-3 hidden group-hover:flex flex-col bg-gray-900/95 border border-yellow-500/50 p-3 rounded-lg shadow-2xl w-60 z-30 pointer-events-none text-left backdrop-blur-md">
                                                    <div className="flex justify-between items-center border-b border-gray-700 pb-1 mb-1.5">
                                                        <span className="text-xs font-bold text-yellow-300">{milestone.name}</span>
                                                        <span className={`text-[8px] px-1 rounded font-mono ${isUnlocked ? 'bg-green-950 text-green-300' : 'bg-red-950 text-red-300'}`}>
                                                            {isUnlocked ? 'DESBLOQUEADO' : 'BLOQUEADO'}
                                                        </span>
                                                    </div>
                                                    <div className="text-[10px] text-gray-300 leading-relaxed mb-1 font-bold">
                                                        {milestone.brief}
                                                    </div>
                                                    <div className="text-[9px] text-gray-400 leading-relaxed">
                                                        {milestone.description}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="grid grid-cols-3 gap-3 overflow-x-auto py-2 mb-6 bg-gray-950/50 p-4 rounded-lg border border-gray-800 max-h-[350px] overflow-y-auto custom-scrollbar">
                            {/* Column 1: Attack */}
                            <div className="flex flex-col items-center gap-1 bg-stone-900/40 p-2 rounded-lg border border-red-950/20">
                                <div className="text-center font-bold text-red-400 uppercase tracking-widest text-[9px] mb-2 border-b border-red-500/20 pb-1 w-full font-mono">
                                    ⚔️ Ataque
                                </div>
                                {renderPathNodes((hero.skillTreeNodes || []).filter(n => n.archetype === 'attack').sort((a, b) => a.tier - b.tier), 'red')}
                            </div>
                            {/* Column 2: Defense */}
                            <div className="flex flex-col items-center gap-1 bg-stone-900/40 p-2 rounded-lg border border-emerald-950/20">
                                <div className="text-center font-bold text-emerald-400 uppercase tracking-widest text-[9px] mb-2 border-b border-emerald-500/20 pb-1 w-full font-mono">
                                    🛡️ Defesa
                                </div>
                                {renderPathNodes((hero.skillTreeNodes || []).filter(n => n.archetype === 'defense').sort((a, b) => a.tier - b.tier), 'green')}
                            </div>
                            {/* Column 3: Utility */}
                            <div className="flex flex-col items-center gap-1 bg-stone-900/40 p-2 rounded-lg border border-purple-955/20">
                                <div className="text-center font-bold text-purple-400 uppercase tracking-widest text-[9px] mb-2 border-b border-purple-500/20 pb-1 w-full font-mono">
                                    🧪 Suporte
                                </div>
                                {renderPathNodes((hero.skillTreeNodes || []).filter(n => n.archetype === 'utility').sort((a, b) => a.tier - b.tier), 'purple')}
                            </div>
                        </div>
                    )}

                    {/* Cumulative Modifiers Box */}
                    {hero.passiveSkillTree?.modifiers && (
                        <div className="bg-gray-900/40 p-4 rounded-lg border border-gray-800">
                            <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wide mb-3">Bônus Passivos Cumulativos Ativos</h4>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[11px]">
                                <div className="flex justify-between bg-gray-950/50 p-2 rounded border border-gray-800">
                                    <span className="text-gray-400">Atq. Mult:</span>
                                    <span className="font-mono text-red-400 font-bold">+{Math.round((hero.passiveSkillTree.modifiers.attackMult - 1.0) * 100)}%</span>
                                </div>
                                <div className="flex justify-between bg-gray-950/50 p-2 rounded border border-gray-800">
                                    <span className="text-gray-400">Mag. Mult:</span>
                                    <span className="font-mono text-purple-400 font-bold">+{Math.round((hero.passiveSkillTree.modifiers.magicMult - 1.0) * 100)}%</span>
                                </div>
                                <div className="flex justify-between bg-gray-950/50 p-2 rounded border border-gray-800">
                                    <span className="text-gray-400">Vida Mult:</span>
                                    <span className="font-mono text-green-400 font-bold">+{Math.round((hero.passiveSkillTree.modifiers.hpMult - 1.0) * 100)}%</span>
                                </div>
                                <div className="flex justify-between bg-gray-950/50 p-2 rounded border border-gray-800">
                                    <span className="text-gray-400">Def. Mult:</span>
                                    <span className="font-mono text-yellow-400 font-bold">+{Math.round((hero.passiveSkillTree.modifiers.defenseMult - 1.0) * 100)}%</span>
                                </div>
                                <div className="flex justify-between bg-gray-950/50 p-2 rounded border border-gray-800">
                                    <span className="text-gray-400">Vel. Mult:</span>
                                    <span className="font-mono text-cyan-400 font-bold">+{Math.round((hero.passiveSkillTree.modifiers.speedMult - 1.0) * 100)}%</span>
                                </div>
                                <div className="flex justify-between bg-gray-950/50 p-2 rounded border border-gray-800">
                                    <span className="text-gray-400">Chance Crít:</span>
                                    <span className="font-mono text-orange-400 font-bold">+{Math.round(hero.passiveSkillTree.modifiers.critChanceBonus * 1000) / 10}%</span>
                                </div>
                                <div className="flex justify-between bg-gray-950/50 p-2 rounded border border-gray-800">
                                    <span className="text-gray-400">Dano Crít:</span>
                                    <span className="font-mono text-red-500 font-bold">+{Math.round(hero.passiveSkillTree.modifiers.critDamageBonus * 100)}%</span>
                                </div>
                                <div className="flex justify-between bg-gray-950/50 p-2 rounded border border-gray-800">
                                    <span className="text-gray-400">Mitigação:</span>
                                    <span className="font-mono text-teal-400 font-bold">+{Math.round(hero.passiveSkillTree.modifiers.damageMitigation * 100)}%</span>
                                </div>
                                <div className="flex justify-between bg-gray-950/50 p-2 rounded border border-gray-800">
                                    <span className="text-gray-400">Res. Insan.:</span>
                                    <span className="font-mono text-fuchsia-400 font-bold">+{Math.round(hero.passiveSkillTree.modifiers.insanityResistance * 100)}%</span>
                                </div>
                                <div className="flex justify-between bg-gray-950/50 p-2 rounded border border-gray-800 col-span-2 sm:col-span-1">
                                    <span className="text-gray-400">Expedição:</span>
                                    <span className="font-mono text-amber-400 font-bold">+{Math.round(hero.passiveSkillTree.modifiers.expeditionSpeedBonus * 100)}%</span>
                                </div>

                            </div>
                        </div>
                    )}
                </div>

                {/* Bonds Section */}
                <div className="mt-6 bg-gray-800/30 p-4 rounded-lg border border-gray-700 relative z-10">

                    <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-1 uppercase tracking-wider">💑 Vínculos de Amizade</h3>
                    {(() => {
                        const heroBondsList = Object.entries(heroBonds || {})
                            .filter(([key]) => key.includes(hero.id))
                            .map(([key, bond]) => {
                                const otherId = key.split('-').find(id => id !== hero.id);
                                const otherHero = (heroes || []).find(h => h.id === otherId);
                                return { bond, otherHero };
                            })
                            .filter(b => b.otherHero);

                        if (heroBondsList.length === 0) {
                            return <div className="text-center text-slate-500 text-xs py-2 italic">Este herói ainda não desenvolveu vínculos com outros combatentes. Coloque-os para lutar juntos no combate!</div>;
                        }

                        return (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                {heroBondsList.map(({ bond, otherHero }) => {
                                    if (!otherHero) return null;
                                    const bondNames = {
                                        comrades: 'Camaradas 🤝',
                                        rivals: 'Rivais 💔',
                                        soulmates: 'Almas Gêmeas 💕'
                                    };
                                    const bondDescs = {
                                        comrades: '+15% de dano se ambos estiverem vivos.',
                                        rivals: '+20% de ganho de XP quando lutam juntos.',
                                        soulmates: '+50% de dano se o parceiro cair em combate.'
                                    };
                                    const maxXP = bond.level >= 3 ? 1000 : bond.level === 2 ? 300 : 100;
                                    const xpPercent = Math.min(100, (bond.xp / maxXP) * 100);

                                    return (
                                        <div key={otherHero.id} className="bg-slate-900 border border-gray-700 p-2 rounded flex items-center gap-3 hover:border-pink-500/30 transition-colors">
                                            <div className="text-2xl bg-gray-850 p-1 rounded border border-gray-700 select-none">{otherHero.emoji}</div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between font-bold text-slate-200">
                                                    <span className="truncate">{otherHero.name}</span>
                                                    <span className="text-pink-400 font-bold font-mono">Nvl {bond.level}</span>
                                                </div>
                                                <div className="text-[10px] text-pink-300 font-bold">{bondNames[bond.type] || bond.type}</div>
                                                <div className="text-[9px] text-slate-400 truncate mb-1">{bondDescs[bond.type]}</div>
                                                {bond.level < 3 ? (
                                                    <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden border border-gray-700">
                                                        <div className="bg-pink-500 h-full transition-all duration-300 shadow-[0_0_8px_rgba(236,72,153,0.5)]" style={{ width: `${xpPercent}%` }} />
                                                    </div>
                                                ) : (
                                                    <span className="text-[9px] text-pink-400 font-bold uppercase tracking-widest animate-pulse">✨ VÍNCULO MÁXIMO ✨</span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })()}
                </div>
            </div>
        </div>
    );
};
