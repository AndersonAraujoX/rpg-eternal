import React from 'react';
import { X, Zap, DollarSign, Ghost, Star, UserPlus, TrendingUp, Trash2, ShieldAlert } from 'lucide-react';
import type { Hero, Item, Achievement, Building } from '../../engine/types';

interface DevToolsModalProps {
    isOpen: boolean;
    onClose: () => void;
    setGold: React.Dispatch<React.SetStateAction<number>>;
    setSouls: React.Dispatch<React.SetStateAction<number>>;
    setDivinity: React.Dispatch<React.SetStateAction<number>>;
    setStarlight: React.Dispatch<React.SetStateAction<number>>;
    setHeroes: React.Dispatch<React.SetStateAction<Hero[]>>;
    setItems: React.Dispatch<React.SetStateAction<Item[]>>;
    setAchievements: React.Dispatch<React.SetStateAction<Achievement[]>>;
    setBuildings: React.Dispatch<React.SetStateAction<Building[]>>;
    setGameSpeed: (speed: number) => void;
    gameSpeed: number;
    setOuterSpaceUnlocked: React.Dispatch<React.SetStateAction<boolean>>;
    showLockedSystems?: boolean;
    onToggleShowLockedSystems?: () => void;
}

export const DevToolsModal: React.FC<DevToolsModalProps> = ({
    isOpen,
    onClose,
    setGold,
    setSouls,
    setDivinity,
    setStarlight,
    setHeroes,
    setItems,
    setAchievements,
    setBuildings,
    setGameSpeed,
    gameSpeed,
    setOuterSpaceUnlocked,
    showLockedSystems = false,
    onToggleShowLockedSystems
}) => {
    if (!isOpen) return null;

    const addResource = (type: 'gold' | 'souls' | 'divinity' | 'starlight', amount: number) => {
        if (type === 'gold') setGold(prev => prev + amount);
        if (type === 'souls') setSouls(prev => prev + amount);
        if (type === 'divinity') setDivinity(prev => prev + amount);
        if (type === 'starlight') setStarlight(prev => prev + amount);
    };

    const unlockAllHeroes = () => {
        setHeroes(prev => prev.map(h => ({ ...h, unlocked: true })));
    };

    const maxLevelHeroes = () => {
        setHeroes(prev => prev.map(h => ({
            ...h,
            level: 100,
            xp: 0,
            maxXp: 1000000,
            stats: {
                ...h.stats,
                hp: h.stats.maxHp,
                attack: h.stats.attack + 500,
                magic: h.stats.magic + 500,
                defense: h.stats.defense + 200,
            }
        })));
    };

    const resetFatigue = () => {
        setHeroes(prev => prev.map(h => ({ ...h, fatigue: 0 })));
    };

    const unlockAchievements = () => {
        setAchievements(prev => prev.map(a => ({ ...a, isUnlocked: true })));
    };

    const maxBuildings = () => {
        setBuildings(prev => prev.map(b => ({ ...b, level: b.maxLevel })));
    };

    const addLoot = () => {
        // We don't have direct access to generateLoot here without importing it
        // Since this is dev tools, we can just add some dummy powerful items or call an action if available
        const items: Item[] = Array.from({ length: 3 }).map((_, i) => ({
            id: `dev-${Date.now()}-${i}`,
            name: `Dev Sword +${i}`,
            type: 'weapon',
            rarity: 'legendary',
            value: 1000,
            stat: 'attack',
            emoji: '⚔️',
            unlocked: true,
            sockets: 0,
            runes: []
        }));
        setItems(prev => [...prev, ...items]);
    };

    const hardReset = () => {
        if (confirm("Apagar TUDO? O seu save será perdido!")) {
            localStorage.clear();
            window.location.reload();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 tabular-nums">
            <div className="bg-stone-900 border-2 border-red-800 rounded w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="bg-red-950 p-4 border-b border-red-800 flex justify-between items-center">
                    <div className="flex items-center gap-2 text-red-400">
                        <ShieldAlert size={20} />
                        <h2 className="text-xl font-bold">FERRAMENTAS DE DESENVOLVEDOR</h2>
                    </div>
                    <button aria-label="Fechar" onClick={onClose} className="text-red-400 hover:text-stone-100 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto space-y-8">
                    {/* Resources Section */}
                    <section>
                        <h3 className="text-sm font-semibold text-stone-400 mb-4 flex items-center gap-2">
                            <Zap size={14} /> Recursos
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <button onClick={() => addResource('gold', 1000000)} className="bg-stone-800 hover:bg-stone-700 p-3 rounded border border-stone-700 flex flex-col items-center gap-2 transition-colors">
                                <DollarSign size={20} className="text-yellow-400" />
                                <span className="text-xs">+1M Ouro</span>
                            </button>
                            <button onClick={() => addResource('souls', 10000)} className="bg-stone-800 hover:bg-stone-700 p-3 rounded border border-stone-700 flex flex-col items-center gap-2 transition-colors">
                                <Ghost size={20} className="text-stone-200" />
                                <span className="text-xs">+10k Almas</span>
                            </button>
                            <button onClick={() => addResource('divinity', 1000)} className="bg-stone-800 hover:bg-stone-700 p-3 rounded border border-stone-700 flex flex-col items-center gap-2 transition-colors">
                                <Star size={20} className="text-stone-200" />
                                <span className="text-xs">+1k Divindade</span>
                            </button>
                            <button onClick={() => addResource('starlight', 500)} className="bg-stone-800 hover:bg-stone-700 p-3 rounded border border-stone-700 flex flex-col items-center gap-2 transition-colors">
                                <Star size={20} className="text-stone-200" />
                                <span className="text-xs">+500 Luz Estelar</span>
                            </button>
                        </div>
                    </section>

                    {/* Heroes Section */}
                    <section>
                        <h3 className="text-sm font-semibold text-stone-400 mb-4 flex items-center gap-2">
                            <UserPlus size={14} /> Heróis & Poder
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            <button onClick={unlockAllHeroes} className="bg-stone-800 hover:bg-stone-700 p-3 rounded border border-stone-700 text-xs transition-colors">
                                Liberar Todos os Heróis
                            </button>
                            <button onClick={maxLevelHeroes} className="bg-stone-800 hover:bg-stone-700 p-3 rounded border border-stone-700 text-xs transition-colors">
                                Todos no Nível 100
                            </button>
                            <button onClick={resetFatigue} className="bg-stone-800 hover:bg-stone-700 p-3 rounded border border-stone-700 text-xs transition-colors">
                                Zerar Fadiga
                            </button>
                            <button onClick={unlockAchievements} className="bg-stone-800 hover:bg-stone-700 p-3 rounded border border-stone-700 text-xs transition-colors">
                                Liberar Títulos
                            </button>
                            <button onClick={maxBuildings} className="bg-stone-800 hover:bg-stone-700 p-3 rounded border border-stone-700 text-xs transition-colors">
                                Prédios no Máximo
                            </button>
                            <button onClick={addLoot} className="bg-stone-800 hover:bg-stone-700 p-3 rounded border border-stone-700 text-xs transition-colors">
                                +3 Itens de Teste
                            </button>
                        </div>
                    </section>

                    {/* Game State Section */}
                    <section>
                        <h3 className="text-sm font-semibold text-stone-400 mb-4 flex items-center gap-2">
                            <TrendingUp size={14} /> Velocidade do Jogo ({gameSpeed}x)
                        </h3>
                        <div className="flex gap-2">
                            {[1, 2, 5, 10, 20].map(speed => (
                                <button
                                    key={speed}
                                    onClick={() => setGameSpeed(speed)}
                                    className={`flex-1 p-2 rounded border text-xs transition-colors ${gameSpeed === speed ? 'bg-red-950 border-red-500 text-stone-100' : 'bg-stone-800 border-stone-700 text-stone-400 hover:bg-stone-700'}`}
                                >
                                    {speed}x
                                </button>
                            ))}
                        </div>
                    </section>
                    <section>
                        <h3 className="text-sm font-semibold text-stone-400 mb-4 flex items-center gap-2">
                            <Star size={14} /> Sistemas
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            <button onClick={() => setOuterSpaceUnlocked(true)} className="bg-stone-800 hover:bg-stone-700 p-3 rounded border border-stone-700 text-xs transition-colors">
                                Liberar Galáxia e Fendas
                            </button>
                            {onToggleShowLockedSystems && (
                                <button
                                    type="button"
                                    data-testid="dev-toggle-show-locked"
                                    aria-pressed={showLockedSystems}
                                    onClick={onToggleShowLockedSystems}
                                    className={`p-3 rounded border text-xs font-bold transition-colors ${
                                        showLockedSystems
                                            ? 'bg-amber-600 text-stone-950 border-amber-500'
                                            : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700'
                                    }`}
                                >
                                    Sistemas Bloqueados: {showLockedSystems ? 'ON' : 'OFF'}
                                </button>
                            )}
                        </div>
                    </section>

                    {/* Danger Zone Section */}
                    <section className="pt-4 border-t border-red-800">
                        <div className="bg-red-950 border border-red-800 rounded p-4 flex justify-between items-center">
                            <div>
                                <h4 className="text-red-400 font-bold text-sm">ZONA DE PERIGO</h4>
                                <p className="text-stone-400 text-xs">Estas ações não podem ser desfeitas.</p>
                            </div>
                            <button onClick={hardReset} className="bg-red-950 hover:bg-red-800 text-stone-100 px-4 py-2 rounded flex items-center gap-2 text-sm transition-colors">
                                <Trash2 size={16} /> APAGAR SAVE
                            </button>
                        </div>
                    </section>
                </div>

                {/* Footer */}
                <div className="p-4 bg-stone-950 text-stone-400 text-[10px] text-center">
                    Painel de testes • Use com cuidado
                </div>
            </div>
        </div>
    );
};
