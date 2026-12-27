import React from 'react';
import { X, Shield, Heart, Zap, Coins, Trophy, Flame, Sparkles, Play, Orbit, Tent, Crown, Skull } from 'lucide-react';
import type { 
    RoguelikeClass, RoguelikeRunState, RoguelikeUpgrade 
} from '../../engine/roguelike';
import { ROGUELIKE_UPGRADES, RELICS_POOL, getPlanetaryRunRewards } from '../../engine/roguelike';

interface RoguelikeModalProps {
    isOpen: boolean;
    onClose: () => void;
    run: RoguelikeRunState;
    emberFragments: number;
    upgrades: Record<string, number>;
    actions: {
        startRoguelikeRun: (classType: RoguelikeClass) => void;
        selectRoguelikeNode: (index: number) => void;
        performRoguelikeCombatAction: (action: 'attack' | 'skill' | 'defend' | 'flee') => void;
        resolveRoguelikeRest: (action: 'heal' | 'sharpen' | 'meditate') => void;
        resolveRoguelikeEventOption: (optionIndex: number) => void;
        buyRoguelikeUpgrade: (id: string) => void;
        abandonRoguelikeRun: () => void;
    };
}

export const RoguelikeModal: React.FC<RoguelikeModalProps> = ({
    isOpen, onClose, run, emberFragments, upgrades, actions
}) => {
    if (!isOpen) return null;

    const renderUpgradeShop = () => {
        return (
            <div className="bg-stone-800 border border-stone-700 rounded p-4 flex flex-col gap-3">
                <h3 className="text-sm font-bold text-stone-200 flex items-center gap-2">
                    <Trophy size={16} /> Aprimoramentos de Brasa (Permanentes)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {ROGUELIKE_UPGRADES.map(upg => {
                        const level = upgrades[upg.id] || 0;
                        const isMax = level >= upg.maxLevel;
                        const cost = Math.floor(upg.baseCost * Math.pow(upg.costScaling, level));
                        const canBuy = emberFragments >= cost && !isMax;

                        return (
                            <div key={upg.id} className="bg-stone-900 border border-stone-700 rounded p-3 flex justify-between items-center hover:border-stone-600 transition-colors">
                                <div className="flex flex-col gap-1 pr-2">
                                    <div className="text-xs font-bold text-stone-100 flex items-center gap-2">
                                        {upg.name} <span className="text-[10px] bg-stone-800 text-stone-200 px-1 rounded">Nvl {level}/{upg.maxLevel}</span>
                                    </div>
                                    <p className="text-[10px] text-stone-400">{upg.description}</p>
                                </div>
                                <button 
                                    onClick={() => actions.buyRoguelikeUpgrade(upg.id)}
                                    disabled={!canBuy}
                                    className={`px-3 py-1.5 rounded text-xs font-bold transition-colors whitespace-nowrap ${
                                        isMax ? 'bg-stone-800 text-stone-500 cursor-not-allowed' :
                                        canBuy ? 'bg-amber-600 hover:bg-amber-500 text-stone-950' :
                                        'bg-stone-800 text-stone-500 cursor-not-allowed border border-stone-700'
                                    }`}
                                >
                                    {isMax ? 'MÁXIMO' : `${cost} fragmentos`}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 md:p-4 overflow-auto tabular-nums">
            <div className="bg-stone-900 border-2 border-stone-700 rounded w-full max-w-3xl relative text-stone-100 flex flex-col font-sans overflow-hidden">
                {/* Header */}
                <div className="bg-stone-900 px-4 py-3 border-b-4 border-stone-700 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Orbit size={16} aria-hidden />
                        <h2 className="text-lg font-bold text-stone-200">Masmorra de Brasa</h2>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="bg-stone-800 px-3 py-1 rounded border border-stone-700 text-xs font-bold text-stone-200 flex items-center gap-1.5">
                            <Flame size={14} /> {emberFragments} Fragmentos
                        </div>
                        <button aria-label="Fechar" onClick={onClose} className="text-stone-400 hover:text-stone-100 transition-colors bg-stone-950 p-1 rounded border border-stone-700"><X size={16} /></button>
                    </div>
                </div>

                {/* Body Content */}
                <div className="p-4 flex flex-col gap-4 overflow-y-auto max-h-[80vh]">
                    {run.planetaryExpedition && (
                        <div className="bg-stone-900 border border-stone-700 rounded p-3 flex justify-between items-center">
                            <div className="flex items-center gap-2.5">
                                <Orbit size={16} aria-hidden />
                                <div>
                                    <div className="text-xs font-bold text-stone-200">
                                        {run.status === 'none' ? 'Incursão Planetária Pendente' : 'Expedição Planetária Ativa'}
                                    </div>
                                    <div className="text-[11px] text-stone-200 font-bold">
                                        {run.planetaryExpedition.sectorName} (Nível {run.planetaryExpedition.sectorLevel})
                                    </div>
                                </div>
                            </div>
                            <div className="text-[10px] bg-stone-950 border border-stone-700 rounded px-2 py-1 tabular-nums text-stone-200 flex flex-col gap-0.5">
                                <div>Bioma: {run.planetaryExpedition.biome.toUpperCase()}</div>
                                <div>{run.status === 'none' ? 'Escolha sua classe para iniciar!' : 'Bônus de Setores Aplicados!'}</div>
                            </div>
                        </div>
                    )}
                    
                    {/* STATUS: NONE (Setup Run) */}
                    {run.status === 'none' && (
                        <div className="flex flex-col gap-5 py-2">
                            <div className="text-center flex flex-col gap-2">
                                <h3 className="text-base font-bold text-stone-200">
                                    {run.planetaryExpedition 
                                        ? `Prepare sua Incursão Planetária: ${run.planetaryExpedition.sectorName}` 
                                        : 'Prepare sua Incursão Roguelike'}
                                </h3>
                                <p className="text-xs text-stone-400 max-w-lg mx-auto">
                                    {run.planetaryExpedition 
                                        ? `Escolha a classe do herói inicial para liderar a conquista deste planeta. O sucesso da incursão determinará se o setor será anexado ao império!`
                                        : 'Escolha um herói inicial para adentrar na masmorra de 10 andares. Toda a progressão dentro da masmorra é temporária, mas os fragmentos de brasa coletados são permanentes!'}
                                </p>
                            </div>

                            {/* Class Selection */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {/* Warrior */}
                                <div className="bg-stone-800 border-2 border-stone-700 rounded p-4 flex flex-col items-center text-center gap-3 hover:border-stone-500 transition-colors group">
                                    <span className="text-4xl transition-transform">⚔️</span>
                                    <div className="flex flex-col gap-0.5">
                                        <h4 className="text-sm font-bold text-stone-200">Guerreiro</h4>
                                        <p className="text-[10px] text-stone-400">Atributos equilibrados & alta armadura</p>
                                    </div>
                                    <div className="text-[10px] text-stone-300 w-full bg-stone-900 rounded py-2 px-1 flex flex-col gap-1 tabular-nums">
                                        <div>HP: 80 | SP: 8</div>
                                        <div>ATK: 12 | DEF: 6</div>
                                    </div>
                                    <button 
                                        onClick={() => actions.startRoguelikeRun('warrior')}
                                        className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs py-1.5 rounded flex items-center justify-center gap-1 transition-colors"
                                    >
                                        <Play size={12} /> Escolher
                                    </button>
                                </div>

                                {/* Mage */}
                                <div className="bg-stone-800 border-2 border-stone-700 rounded p-4 flex flex-col items-center text-center gap-3 hover:border-stone-500 transition-colors group">
                                    <span className="text-4xl transition-transform">🪄</span>
                                    <div className="flex flex-col gap-0.5">
                                        <h4 className="text-sm font-bold text-stone-200">Mago</h4>
                                        <p className="text-[10px] text-stone-400">Poder destrutivo & alta mana</p>
                                    </div>
                                    <div className="text-[10px] text-stone-300 w-full bg-stone-900 rounded py-2 px-1 flex flex-col gap-1 tabular-nums">
                                        <div>HP: 50 | SP: 10</div>
                                        <div>MP: 50 | MAG: 15</div>
                                    </div>
                                    <button 
                                        onClick={() => actions.startRoguelikeRun('mage')}
                                        className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs py-1.5 rounded flex items-center justify-center gap-1 transition-colors"
                                    >
                                        <Play size={12} /> Escolher
                                    </button>
                                </div>

                                {/* Ranger */}
                                <div className="bg-stone-800 border-2 border-stone-700 rounded p-4 flex flex-col items-center text-center gap-3 hover:border-stone-500 transition-colors group">
                                    <span className="text-4xl transition-transform">🏹</span>
                                    <div className="flex flex-col gap-0.5">
                                        <h4 className="text-sm font-bold text-emerald-400">Arqueiro</h4>
                                        <p className="text-[10px] text-stone-400">Veloz & defende atacando</p>
                                    </div>
                                    <div className="text-[10px] text-stone-300 w-full bg-stone-900 rounded py-2 px-1 flex flex-col gap-1 tabular-nums">
                                        <div>HP: 65 | SP: 14</div>
                                        <div>ATK: 9 | DEF: 4</div>
                                    </div>
                                    <button 
                                        onClick={() => actions.startRoguelikeRun('ranger')}
                                        className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs py-1.5 rounded flex items-center justify-center gap-1 transition-colors"
                                    >
                                        <Play size={12} /> Escolher
                                    </button>
                                </div>

                                {/* Rogue */}
                                <div className="bg-stone-800 border-2 border-stone-700 rounded p-4 flex flex-col items-center text-center gap-3 hover:border-stone-500 transition-colors group">
                                    <span className="text-4xl transition-transform">🥷</span>
                                    <div className="flex flex-col gap-0.5">
                                        <h4 className="text-sm font-bold text-yellow-400">Ladino</h4>
                                        <p className="text-[10px] text-stone-400">Veloz, evasivo & crítico fatal</p>
                                    </div>
                                    <div className="text-[10px] text-stone-300 w-full bg-stone-900 rounded py-2 px-1 flex flex-col gap-1 tabular-nums">
                                        <div>HP: 55 | SP: 16</div>
                                        <div>ATK: 10 | DEF: 3</div>
                                    </div>
                                    <button 
                                        onClick={() => actions.startRoguelikeRun('rogue')}
                                        className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs py-1.5 rounded flex items-center justify-center gap-1 transition-colors"
                                    >
                                        <Play size={12} /> Escolher
                                    </button>
                                </div>
                            </div>

                            {/* Upgrades */}
                            {renderUpgradeShop()}
                        </div>
                    )}

                    {/* STATUS: EXPLORING (Map View) */}
                    {run.status === 'exploring' && run.hero && (
                        <div className="flex flex-col gap-4">
                            {/* Run Hero Stats Header */}
                            <div className="bg-stone-800 border border-stone-700 rounded p-3 flex flex-wrap justify-between items-center gap-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-2xl">{run.hero.classType === 'warrior' ? '⚔️' : run.hero.classType === 'mage' ? '🪄' : run.hero.classType === 'ranger' ? '🏹' : '🥷'}</span>
                                    <div>
                                        <div className="text-xs font-bold text-stone-300">{run.hero.classType}</div>
                                        <div className="flex items-center gap-3 text-[11px] text-stone-400 tabular-nums mt-0.5">
                                            <span className="text-red-400 flex items-center gap-0.5"><Heart size={10} /> {run.hero.hp}/{run.hero.maxHp}</span>
                                            <span className="text-sky-400 flex items-center gap-0.5"><Zap size={10} /> {run.hero.mp}/{run.hero.maxMp}</span>
                                            <span className="text-yellow-400 flex items-center gap-0.5"><Coins size={10} /> {run.gold} Ouro</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Relics List */}
                                <div className="flex flex-wrap gap-1.5 items-center">
                                    <span className="text-[10px] text-stone-400 font-bold mr-1">Relíquias:</span>
                                    {run.relics.length === 0 ? (
                                        <span className="text-[10px] text-stone-400">Nenhuma</span>
                                    ) : (
                                        run.relics.map((relic, idx) => (
                                            <div 
                                                key={`${relic.id}-${idx}`} 
                                                className="bg-stone-900 border border-stone-700 px-2 py-0.5 rounded text-[10px] flex items-center gap-1 group relative cursor-help"
                                            >
                                                <span>{relic.emoji}</span>
                                                <span className="text-stone-300">{relic.name}</span>
                                                <div className="hidden group-hover:block absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-stone-950 border border-stone-700 text-[10px] rounded p-2 text-stone-200 z-50 w-44 text-center">
                                                    <div className="font-bold text-stone-200 mb-0.5">{relic.name}</div>
                                                    <div>{relic.description}</div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* Node Path Map */}
                            <div className="bg-stone-900 border-2 border-stone-700 rounded p-5 flex flex-col gap-4">
                                <h3 className="text-xs font-bold text-stone-200 text-center">Progresso da Incursão</h3>
                                
                                <div className="flex items-center justify-between gap-1 overflow-x-auto py-4 px-2 bg-stone-950 rounded border border-stone-700">
                                    {run.nodes.map((node, idx) => {
                                        const isPast = idx < run.currentNodeIndex;
                                        const isActive = idx === run.currentNodeIndex;
                                        const isNext = idx === run.currentNodeIndex + 1;
                                        const isLocked = idx > run.currentNodeIndex + 1;

                                        let stateClass = 'bg-stone-800 border-stone-700 text-stone-500 opacity-60';
                                        let lineClass = 'bg-stone-800';
                                        
                                        if (isPast) {
                                            stateClass = 'bg-stone-900 border-emerald-500 text-emerald-400';
                                            lineClass = 'bg-emerald-700';
                                        } else if (isActive) {
                                            stateClass = 'bg-stone-700 border-stone-700 text-stone-100 scale-115 ring-2 ring-stone-700';
                                        } else if (isNext) {
                                            stateClass = 'bg-stone-900 hover:bg-stone-800 border-amber-600 text-stone-200 cursor-pointer ring-2 ring-stone-700';
                                        }

                                        return (
                                            <React.Fragment key={idx}>
                                                {idx > 0 && <div className={`h-1 flex-1 min-w-[12px] max-w-[40px] rounded ${lineClass}`} />}
                                                <button
                                                    disabled={!isNext}
                                                    onClick={() => actions.selectRoguelikeNode(idx)}
                                                    className={`w-10 h-10 rounded-full border-2 flex flex-col items-center justify-center font-bold text-xs transition-colors relative ${stateClass}`}
                                                    title={node.name}
                                                >
                                                    <span className="text-sm">{node.icon}</span>
                                                    <span className="absolute top-full mt-1 text-[10px] text-stone-400 tabular-nums whitespace-nowrap">{idx + 1}F</span>
                                                </button>
                                            </React.Fragment>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Footer control */}
                            <div className="flex justify-end mt-2">
                                <button 
                                    onClick={actions.abandonRoguelikeRun}
                                    className="bg-red-950 border border-red-800 hover:bg-red-950 text-red-400 font-bold text-[10px] px-3 py-1.5 rounded transition-colors"
                                >
                                    Abandonar Incursão
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STATUS: COMBAT */}
                    {run.status === 'combat' && run.combatState && run.hero && (
                        <div className="flex flex-col gap-4">
                            {/* Grid Arena */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Player */}
                                <div className="bg-stone-800 border border-stone-700 rounded p-4 flex flex-col gap-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-3xl">{run.hero.classType === 'warrior' ? '⚔️' : run.hero.classType === 'mage' ? '🪄' : run.hero.classType === 'ranger' ? '🏹' : '🥷'}</span>
                                            <div>
                                                <div className="text-xs font-bold text-stone-200">Você ({run.hero.classType})</div>
                                                <div className="text-[10px] text-stone-400">Velocidade: {run.hero.speed}</div>
                                            </div>
                                        </div>
                                        {run.combatState.shield > 0 && (
                                            <div className="bg-stone-900 border border-stone-700 text-stone-200 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                                                <Shield size={10} /> +{run.combatState.shield} Escudo
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* HP Bar */}
                                    <div className="flex flex-col gap-1">
                                        <div className="flex justify-between text-[10px] tabular-nums">
                                            <span>HP: {run.hero.hp}/{run.hero.maxHp}</span>
                                        </div>
                                        <div className="w-full bg-stone-950 h-2.5 rounded overflow-hidden border border-stone-700">
                                            <div className="bg-red-600 h-full rounded transition-all duration-300" style={{ width: `${Math.max(0, (run.hero.hp / run.hero.maxHp) * 100)}%` }} />
                                        </div>
                                    </div>

                                    {/* MP Bar */}
                                    <div className="flex flex-col gap-1">
                                        <div className="flex justify-between text-[10px] tabular-nums text-stone-200">
                                            <span>MP: {run.hero.mp}/{run.hero.maxMp}</span>
                                        </div>
                                        <div className="w-full bg-stone-950 h-2 rounded overflow-hidden border border-stone-700">
                                            <div className="bg-sky-500 h-full rounded transition-all duration-350" style={{ width: `${(run.hero.mp / run.hero.maxMp) * 100}%` }} />
                                        </div>
                                    </div>

                                    {/* Stats grid */}
                                    <div className="grid grid-cols-5 gap-1 text-[10px] text-stone-300 bg-stone-900 p-2 rounded border border-stone-700 tabular-nums mt-1">
                                        <div>ATK: {run.hero.attack}</div>
                                        <div>DEF: {run.hero.defense}</div>
                                        <div>MAG: {run.hero.magic}</div>
                                        <div>CRT: {Math.floor((0.10 + ((upgrades['crit_strike'] || 0) * 0.05) + (run.relics.some(r => r.id === 'clover') ? 0.15 : 0) + (run.hero.classType === 'rogue' ? 0.15 : 0)) * 100)}%</div>
                                        <div>EVD: {Math.floor((Math.min(0.40, (run.hero.speed / 100)) + (run.relics.some(r => r.id === 'ninja_hood') ? 0.10 : 0)) * 100)}%</div>
                                    </div>
                                </div>

                                {/* Enemy */}
                                <div className="bg-stone-800 border border-stone-700 rounded p-4 flex flex-col gap-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-3xl">{run.combatState.enemy.emoji}</span>
                                            <div>
                                                <div className="text-xs font-bold text-red-400">{run.combatState.enemy.name}</div>
                                                <div className="text-[10px] text-stone-400">Inimigo do Passo {run.currentNodeIndex + 1}</div>
                                            </div>
                                        </div>
                                        {run.combatState.enemyShield > 0 && (
                                            <div className="bg-stone-900 border border-stone-700 text-stone-200 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                                                <Shield size={10} /> +{run.combatState.enemyShield} Escudo
                                            </div>
                                        )}
                                    </div>

                                    {/* HP Bar */}
                                    <div className="flex flex-col gap-1 mt-1">
                                        <div className="flex justify-between text-[10px] tabular-nums">
                                            <span>HP: {run.combatState.enemy.hp}/{run.combatState.enemy.maxHp}</span>
                                        </div>
                                        <div className="w-full bg-stone-950 h-2.5 rounded overflow-hidden border border-stone-700">
                                            <div className="bg-red-600 h-full rounded transition-all duration-300" style={{ width: `${(run.combatState.enemy.hp / run.combatState.enemy.maxHp) * 100}%` }} />
                                        </div>
                                    </div>

                                    {/* Stats grid */}
                                    <div className="grid grid-cols-2 gap-2 text-[10px] text-stone-300 bg-stone-900 p-2 rounded border border-stone-700 tabular-nums mt-6">
                                        <div>ATK: {run.combatState.enemy.attack}</div>
                                        <div>DEF: {run.combatState.enemy.defense}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Combat Log */}
                            <div className="bg-stone-950 border border-stone-700 rounded p-3 h-28 overflow-y-auto flex flex-col gap-1 tabular-nums text-[10px] text-stone-400">
                                {run.combatState.log.map((logLine, idx) => (
                                    <div key={idx} className={logLine.startsWith('Você') || logLine.startsWith('💥') || logLine.startsWith('💨') ? 'text-stone-200' : logLine.startsWith('O') ? 'text-red-400' : 'text-stone-400'}>
                                        {logLine}
                                    </div>
                                ))}
                            </div>

                            {/* Combat Actions */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                <button 
                                    onClick={() => actions.performRoguelikeCombatAction('attack')}
                                    className="bg-amber-600 hover:bg-amber-500 border border-amber-500 font-bold text-xs py-2 rounded text-stone-950 transition-colors"
                                >
                                    Atacar
                                </button>
                                <button 
                                    onClick={() => actions.performRoguelikeCombatAction('skill')}
                                    className="bg-amber-600 hover:bg-amber-500 border border-amber-500 font-bold text-xs py-2 rounded text-stone-950 transition-colors"
                                >
                                    Habilidade ({run.hero.classType === 'mage' ? 'Bola Fogo' : run.hero.classType === 'warrior' ? 'Golpe Trespassante' : run.hero.classType === 'ranger' ? 'Disparo Rápido' : 'Apunhalada Costas'})
                                </button>
                                <button 
                                    onClick={() => actions.performRoguelikeCombatAction('defend')}
                                    className="bg-stone-700 hover:bg-stone-600 border border-stone-500 font-bold text-xs py-2 rounded text-stone-100 transition-colors"
                                >
                                    Defender
                                </button>
                                <button 
                                    onClick={() => actions.performRoguelikeCombatAction('flee')}
                                    className="bg-red-950 hover:bg-red-950 border border-red-800 font-bold text-xs py-2 rounded text-red-400 transition-colors"
                                >
                                    Fugir
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STATUS: EVENT */}
                    {run.status === 'event' && run.eventState && (
                        <div className="bg-stone-800 border border-stone-700 rounded p-5 flex flex-col gap-4">
                            <h3 className="text-sm font-bold text-stone-300 flex items-center gap-1.5">
                                <Sparkles size={16} /> {run.eventState.title}
                            </h3>
                            <p className="text-xs text-stone-300 leading-relaxed font-sans">{run.eventState.description}</p>
                            
                            <div className="flex flex-col gap-2 mt-2">
                                {run.eventState.options.map((opt, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => actions.resolveRoguelikeEventOption(idx)}
                                        className="bg-stone-800 hover:bg-stone-800 border border-stone-700 text-left px-4 py-2.5 rounded text-xs text-stone-200 transition-colors flex justify-between items-center group"
                                    >
                                        <span>{opt.text}</span>
                                        <span className="text-[10px] text-stone-400 group-hover:text-stone-300 tabular-nums">
                                            {opt.effect === 'heal' && '+20 HP'}
                                            {opt.effect === 'gain_relic' && '+1 Relíquia'}
                                            {opt.effect === 'lose_hp_gain_relic' && '-15 HP | +1 Relíquia'}
                                            {opt.effect === 'gain_gold' && '+15 Ouro'}
                                            {opt.effect === 'lose_gold_gain_relic' && '-15 Ouro | +1 Relíquia'}
                                            {opt.effect === 'nothing' && 'Sem efeito'}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* STATUS: REST */}
                    {run.status === 'rest' && run.hero && (
                        <div className="bg-stone-800 border border-stone-700 rounded p-5 flex flex-col items-center gap-5 text-center">
                            <Tent size={32} aria-hidden />
                            <div className="flex flex-col gap-1">
                                <h3 className="text-base font-bold text-stone-300">Fogueira de Descanso</h3>
                                <p className="text-xs text-stone-400">Você encontrou um local seguro nas ruínas para montar acampamento. Escolha como quer passar seu tempo.</p>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full mt-2">
                                <button
                                    onClick={() => actions.resolveRoguelikeRest('heal')}
                                    className="bg-stone-900 border border-stone-700 hover:border-stone-500 p-4 rounded flex flex-col items-center gap-2 transition-colors"
                                >
                                    <Heart className="text-emerald-400" size={24} />
                                    <span className="text-xs font-bold text-stone-200">Descansar</span>
                                    <span className="text-[10px] text-stone-400">Recupera 40% HP</span>
                                </button>
                                <button
                                    onClick={() => actions.resolveRoguelikeRest('sharpen')}
                                    className="bg-stone-900 border border-stone-700 hover:border-stone-500 p-4 rounded flex flex-col items-center gap-2 transition-colors"
                                >
                                    <Flame className="text-stone-300" size={24} />
                                    <span className="text-xs font-bold text-stone-200">Afiar Armas</span>
                                    <span className="text-[10px] text-stone-400">+2 Ataque permanente na corrida</span>
                                </button>
                                <button
                                    onClick={() => actions.resolveRoguelikeRest('meditate')}
                                    className="bg-stone-900 border border-stone-700 hover:border-stone-500 p-4 rounded flex flex-col items-center gap-2 transition-colors"
                                >
                                    <Sparkles className="text-stone-300" size={24} />
                                    <span className="text-xs font-bold text-stone-200">Meditar</span>
                                    <span className="text-[10px] text-stone-400">Recupera toda Mana & +2 Magia</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STATUS: VICTORY */}
                    {run.status === 'victory' && (
                        <div className="bg-stone-900 border-2 border-emerald-500 rounded p-6 flex flex-col items-center text-center gap-4">
                            <Crown size={32} aria-hidden />
                            <div className="flex flex-col gap-1">
                                <h3 className="text-lg font-bold text-emerald-400">Masmorra Concluída!</h3>
                                <p className="text-xs text-stone-300">Seu herói superou todas as intempéries e derrotou o Chefe do 10º Andar!</p>
                            </div>
                            
                            {run.planetaryExpedition ? (() => {
                                const rewards = getPlanetaryRunRewards(
                                    run.planetaryExpedition.sectorLevel,
                                    run.planetaryExpedition.biome,
                                    true
                                );
                                return (
                                    <div className="bg-stone-900 border border-stone-700 p-4 rounded text-xs text-stone-300 flex flex-col gap-2 min-w-[260px] tabular-nums mt-2">
                                        <div className="text-stone-200 font-bold border-b border-stone-700 pb-1 flex justify-between">
                                            <span>Recompensas da Expedição:</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Combustível Recuperado:</span>
                                            <span className="text-stone-200 font-bold">+{rewards.fuelReward}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Reparo do Casco:</span>
                                            <span className="text-emerald-400 font-bold">+{rewards.hullRepair}</span>
                                        </div>
                                        {rewards.emberBonus > 0 && (
                                            <div className="flex justify-between">
                                                <span>Bônus de Frags:</span>
                                                <span className="text-stone-200 font-bold">+{rewards.emberBonus}</span>
                                            </div>
                                        )}
                                        {rewards.shipUpgrade && (
                                            <div className="text-center text-[10px] text-yellow-400 font-bold mt-1">
                                                Melhoria de Motor Adquirida!
                                            </div>
                                        )}
                                    </div>
                                );
                            })() : (
                                <div className="bg-stone-900 border border-stone-700 p-4 rounded text-xs text-stone-300 flex flex-col gap-2 min-w-[240px] tabular-nums mt-2">
                                    <div className="text-stone-200 font-bold border-b border-stone-700 pb-1 flex justify-between">
                                        <span>Recompensa Coletada:</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Fragmentos de Brasa:</span>
                                        <span className="text-stone-200 font-bold">+10 (+Incursão)</span>
                                    </div>
                                    <div className="flex justify-between text-stone-400 text-[10px]">
                                        <span>Ouro coletado na run:</span>
                                        <span>{run.gold} Ouro (descartado)</span>
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={actions.abandonRoguelikeRun}
                                className="bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs px-6 py-2 rounded mt-3 transition-colors"
                            >
                                Reivindicar & Retornar
                            </button>
                        </div>
                    )}

                    {/* STATUS: DEFEAT */}
                    {run.status === 'defeat' && (
                        <div className="bg-red-950 border-2 border-red-500 rounded p-6 flex flex-col items-center text-center gap-4">
                            <Skull size={32} aria-hidden />
                            <div className="flex flex-col gap-1">
                                <h3 className="text-lg font-bold text-red-400">O Herói Tombou!</h3>
                                <p className="text-xs text-stone-400">Você perdeu todas as vidas nas profundezas da Masmorra de Brasa.</p>
                            </div>

                            {run.planetaryExpedition && (() => {
                                const rewards = getPlanetaryRunRewards(
                                    run.planetaryExpedition.sectorLevel,
                                    run.planetaryExpedition.biome,
                                    false
                                );
                                return (
                                    <div className="bg-stone-900 border border-red-800 p-4 rounded text-xs text-stone-400 flex flex-col gap-1 min-w-[240px] tabular-nums mt-1">
                                        <div className="text-red-400 font-bold border-b border-stone-700 pb-1">
                                            Resgate da Nave Realizado:
                                        </div>
                                        <div className="flex justify-between text-[10px]">
                                            <span>Combustível Recuperado:</span>
                                            <span>+{rewards.fuelReward}</span>
                                        </div>
                                    </div>
                                );
                            })()}

                            <button
                                onClick={actions.abandonRoguelikeRun}
                                className="bg-red-800 hover:bg-red-700 text-stone-100 font-bold text-xs px-6 py-2 rounded mt-3 transition-colors"
                            >
                                Retornar ao Acampamento
                            </button>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};
