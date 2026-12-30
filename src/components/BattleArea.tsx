import React from 'react';
import { Sword, Flame, Droplets, Leaf, Snowflake, Timer } from 'lucide-react';
import type { Boss, Pet, Artifact, Hero, CombatEvent } from '../engine/types';
import type { Synergy } from '../engine/synergies';
import { SynergyTracker } from './SynergyTracker';
import { formatNumber } from '../utils';
import { resolveCombatModePresentation } from '../engine/combatModeLabels';

/** Valores longos da Torre não cabem na barra; abaixo de 1 milhão mostra o número inteiro */
const formatBossHp = (hp: number): string => (hp >= 1_000_000 ? formatNumber(hp) : hp.toLocaleString());

import type {
    AggregatedProtocolEffects,
    GlobalSynergy,
    GlobalSynergyId,
    ToggleProtocolResult,
} from '../engine/globalSynergies';

interface BattleAreaProps {
    boss: Boss;
    dungeonActive: boolean;
    dungeonTimer: number;
    ultimateCharge: number;
    pets: Pet[];
    actions: any;
    artifacts: Artifact[];
    heroes: Hero[];
    synergies?: Synergy[];
    globalSynergies?: GlobalSynergy[];
    availableProtocols?: GlobalSynergy[];
    protocolSlotLimit?: number;
    protocolEffects?: AggregatedProtocolEffects;
    isProtocolSwapLocked?: boolean;
    onToggleProtocol?: (id: GlobalSynergyId) => ToggleProtocolResult | void;
    partyDps?: number;
    partyPower?: number;
    combatEvents?: CombatEvent[];
    suggestions?: string[];
    tower?: { active: boolean; floor: number; maxFloor: number };
    voidActive?: boolean;
    bossTimer?: number; // Countdown timer (seconds) to kill the boss
}

const getElementIcon = (el: string) => {
    if (el === 'fire') return <Flame size={12} className="text-red-400" />;
    if (el === 'water') return <Droplets size={12} className="text-sky-400" />;
    if (el === 'nature') return <Leaf size={12} className="text-emerald-400" />;
    return null;
};

interface StripUnit {
    id: string;
    name: string;
    emoji: string;
    level: number;
    xp?: number;
    maxXp?: number;
}

const CombatStrip: React.FC<{ label: string; units: StripUnit[]; hiddenCount?: number }> = ({ label, units, hiddenCount = 0 }) => (
    <section className="px-3 py-1.5 flex flex-col items-center gap-1 min-w-0">
        <span className="text-[10px] text-stone-400 whitespace-nowrap tabular-nums">{label}</span>
        <div className="flex flex-wrap justify-center gap-3">
            {units.map(u => (
                <div key={u.id} className="flex flex-col items-center w-8 select-none" title={`${u.name} Nível ${u.level} · ${u.xp || 0}/${u.maxXp || 100} XP`}>
                    <div className="text-xl leading-none">{u.emoji}</div>
                    <span className="text-[10px] leading-tight text-stone-300 tabular-nums">Nv.{u.level}</span>
                    <div className="w-full h-0.5 bg-stone-800">
                        <div className="bg-emerald-500 h-full" style={{ width: `${Math.min(100, Math.floor(((u.xp || 0) / (u.maxXp || 100)) * 100))}%` }} />
                    </div>
                </div>
            ))}
            {hiddenCount > 0 && <span className="text-[10px] text-stone-400 tabular-nums self-center">+{hiddenCount}</span>}
        </div>
    </section>
);

interface Particle {
    id: string;
    text: string;
    x: number;
    y: number;
    color: string;
    age: number;
}

export const BattleArea: React.FC<BattleAreaProps> = ({ boss, dungeonActive, dungeonTimer, ultimateCharge, pets, artifacts, actions, heroes = [], partyDps = 0, partyPower = 0, combatEvents = [], suggestions = [], synergies = [], globalSynergies = [], availableProtocols, protocolSlotLimit, protocolEffects, isProtocolSwapLocked = false, onToggleProtocol, tower, voidActive = false, bossTimer = 60 }) => {
    const [particles, setParticles] = React.useState<Particle[]>([]);
    const [showSynergyTracker, setShowSynergyTracker] = React.useState(false);
    const [shake, setShake] = React.useState(false);
    const [flash, setFlash] = React.useState(false);
    const [victory, setVictory] = React.useState(false);
    const lastEventId = React.useRef<string | null>(null);
    const lastHp = React.useRef(boss.stats.hp);

    // Filter active heroes for visualization
    const activeCombatHeroes = React.useMemo(() =>
        (heroes || []).filter(h => h.assignment === 'combat' && h.unlocked),
        [heroes]);

    React.useEffect(() => {
        const last = combatEvents[combatEvents.length - 1];

        // Handle Boss Damage Feedback
        if (boss.stats.hp < lastHp.current) {
            setShake(true);
            setFlash(true);
            setTimeout(() => { setShake(false); setFlash(false); }, 200);
        }

        if (boss.isDead && lastHp.current > 0) {
            setVictory(true);
            setTimeout(() => setVictory(false), 1000);
        }

        lastHp.current = boss.stats.hp;

        if (last && last.id !== lastEventId.current) {
            lastEventId.current = last.id;

            let color = 'text-stone-100 text-lg font-bold drop-shadow-md';
            if (last.type === 'reaction') color = 'text-orange-500 font-bold text-2xl drop-shadow-md';
            else if (last.type === 'status') color = 'text-sky-400 font-bold text-xl drop-shadow-md';
            else if (last.isCrit) color = 'text-yellow-400 font-bold text-2xl drop-shadow-md';
            else if (last.type === 'heal') color = 'text-emerald-400 font-bold text-lg';
            else if (last.id?.startsWith('heroatk')) color = 'text-red-400 font-bold text-lg';
            else if (last.id?.startsWith('bossatk')) color = 'text-red-600 font-medium text-base';

            const newParticle: Particle = {
                id: last.id,
                text: last.text,
                x: last.x || (50 + Math.random() * 10 - 5),
                y: last.y || 40,
                color: color,
                age: 0
            };
            setParticles(prev => [...prev, newParticle]);
        }
    }, [combatEvents]);

    React.useEffect(() => {
        const timer = setInterval(() => {
            setParticles(prev => prev.length ? prev.map(p => ({ ...p, age: p.age + 1, y: p.y - 1 })).filter(p => p.age < 20) : prev);
        }, 50);
        return () => clearInterval(timer);
    }, []);

    const isTower = tower?.active;
    const modeInfo = resolveCombatModePresentation({
        towerActive: tower?.active,
        towerFloor: tower?.floor,
        bossLevel: boss?.level,
        dungeonActive,
        voidActive,
    });

    const getBackgroundClass = () => {
        if (voidActive) return 'bg-void';
        if (isTower) return 'bg-tower';
        if (dungeonActive) return 'bg-dungeon';
        if (boss.level > 300) return 'bg-space';
        if (boss.level > 100) return 'bg-cave';
        return 'bg-forest';
    };

    return (
        <div
            className={`flex-1 relative flex flex-col justify-between items-center gap-1 p-2 overflow-hidden ${getBackgroundClass()} ${victory ? 'victory-glow' : ''}`}
            id="battle-field"
        >
            {/* Absolute background and decoration elements */}
            {isTower && (
                <div className="absolute inset-0 pointer-events-none opacity-20 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]"></div>
            )}
            <div className="absolute inset-0 opacity-10 pointer-events-none flex justify-center items-center"><Sword className="w-64 h-64" /></div>

            {/* Artifacts (absolute top-left) */}
            <div className="absolute top-2 left-2 flex gap-1 z-20 flex-wrap max-w-[200px]">
                {artifacts.map(a => (
                    <div key={a.id} className="w-6 h-6 bg-stone-900 border border-stone-700 rounded flex items-center justify-center text-xs cursor-help" title={a.name}>{a.emoji}</div>
                ))}
            </div>

            {/* Particles (absolute) */}
            {particles.map(p => (
                <div
                    key={p.id}
                    className={`absolute pointer-events-none tabular-nums transition-opacity duration-300 ${p.color}`}
                    style={{ left: `${p.x}%`, top: `${p.y}%`, opacity: 1 - (p.age / 20) }}
                >
                    {p.text}
                </div>
            ))}

            {/* 1. Boss Section */}
            <div className={`w-full flex flex-col items-center relative z-10 ${shake ? 'shake-anim' : ''} ${flash ? 'impact-flash' : ''} ${voidActive ? 'scale-110' : ''}`}>
                <div
                    data-testid="battle-mode-indicator"
                    className="mb-1.5 px-2.5 py-0.5 rounded bg-stone-950/90 border border-stone-700 text-[11px] tabular-nums text-stone-200 flex items-center gap-2 flex-wrap justify-center"
                >
                    <span className="font-bold text-stone-100">{modeInfo.modeName}</span>
                    <span className="text-stone-400">·</span>
                    <span className={isTower ? 'text-amber-400 font-semibold' : 'text-stone-300'}>{modeInfo.progressLabel}</span>
                    <span className="text-stone-500 hidden sm:inline">({modeInfo.roleSummary})</span>
                </div>
                {dungeonActive && <div className="text-yellow-400 font-bold tabular-nums mb-1">Cofre de ouro: {Math.floor(dungeonTimer)}s</div>}
                
                <div className="flex items-center gap-2">
                    <div 
                        className={`text-6xl md:text-7xl transition-transform cursor-pointer active:scale-90 select-none ${boss.isDead ? 'scale-0' : ''} ${isTower ? 'sepia-[0.5] brightness-125' : ''} ${voidActive ? 'scale-125' : ''}`}
                        onClick={() => actions.manualAttack && actions.manualAttack()}
                    >
                        {boss.emoji}
                    </div>
                    <div className="text-white opacity-50" title={`Elemento: ${boss.element}`}>{getElementIcon(boss.element)}</div>
                    
                    {/* Status Icons */}
                    <div className="flex gap-1">
                        {combatEvents?.some(e => e.type === 'reaction' && e.text.includes('BURN') && (Date.now() - parseInt(e.id.split('-')[1] || '0')) < 3000) && (
                            <span title="Queimando"><Flame size={16} className="text-orange-500" /></span>
                        )}
                        {combatEvents?.some(e => e.type === 'status' && e.text.includes('FROZEN') && (Date.now() - parseInt(e.id.split('-')[1] || '0')) < 3000) && (
                            <span title="Congelado"><Snowflake size={16} className="text-sky-400" /></span>
                        )}
                    </div>
                </div>

                {/* Boss Health Bar */}
                <div className="w-64 h-4 bg-stone-950 border border-stone-700 mt-1 relative rounded overflow-hidden">
                    <div className="h-full bg-red-700 transition-all duration-300" style={{ width: `${(boss.stats.hp / boss.stats.maxHp) * 100}%` }} />
                    <div className="absolute inset-0 flex items-center justify-center text-[11px] leading-none font-semibold text-stone-100 z-10 tabular-nums">{formatBossHp(boss.stats.hp)}/{formatBossHp(boss.stats.maxHp)}</div>
                </div>

                {/* Boss Timer */}
                {!tower?.active && (
                    <div className="w-64 mt-1">
                        <div
                            className={`w-full h-1.5 rounded overflow-hidden ${
                                bossTimer <= 10 ? 'bg-red-950'
                                : bossTimer <= 20 ? 'bg-yellow-950'
                                : 'bg-stone-800'
                            }`}
                        >
                            <div
                                className={`h-full transition-all duration-1000 ease-linear ${
                                    bossTimer <= 10 ? 'bg-red-500 animate-pulse'
                                    : bossTimer <= 20 ? 'bg-yellow-400'
                                    : 'bg-stone-400'
                                }`}
                                style={{ width: `${(bossTimer / 60) * 100}%` }}
                            />
                        </div>
                        <div className={`flex justify-between items-center mt-0.5 tabular-nums ${
                            bossTimer <= 10 ? 'text-red-400 font-bold' :
                            bossTimer <= 20 ? 'text-yellow-400' :
                            'text-stone-300'
                        } text-[10px]`}>
                            <span className="flex items-center gap-1"><Timer size={12} aria-hidden /> {bossTimer}s</span>
                            <span className="text-stone-400">matar em 60s</span>
                        </div>
                    </div>
                )}

                {/* Ultimate Charge Bar */}
                <div className="w-64 h-1.5 bg-stone-800 mt-1 relative rounded overflow-hidden" title={`Ultimate: ${Math.floor(ultimateCharge)}%`}>
                    <div className={`h-full transition-all duration-100 ${ultimateCharge >= 100 ? 'bg-sky-400' : 'bg-sky-700'}`} style={{ width: `${ultimateCharge}%` }}></div>
                </div>
            </div>

            {/* 2. Heróis e mascotes em combate: uma faixa dividida, sem cartões */}
            <div className="max-w-full bg-stone-950 border border-stone-700 rounded flex divide-x divide-stone-700 z-10">
                <CombatStrip label={`Heróis em Combate (${activeCombatHeroes.length})`} units={activeCombatHeroes} />
                {pets && pets.length > 0 && (
                    <CombatStrip
                        label={`Mascotes Ativos (${pets.length})`}
                        units={[...pets].sort((a, b) => b.level - a.level).slice(0, 5)}
                        hiddenCount={Math.max(0, pets.length - 5)}
                    />
                )}
            </div>

            {/* 3. Party DPS Meter & Tactical Info Footer */}
            <div className="w-full flex justify-between items-end z-10">
                <div className="bg-stone-950 border border-stone-700 px-2 py-1 rounded text-xs tabular-nums text-stone-100">
                    DPS: {formatNumber(partyDps || 0)} | PODER: {formatNumber(partyPower || 0)}
                </div>

                <div className="flex gap-1 items-end">
                    <button
                        onClick={() => setShowSynergyTracker(!showSynergyTracker)}
                        className={`px-2 py-1 rounded text-xs border ${showSynergyTracker ? 'bg-amber-600 border-amber-500 text-stone-950 font-semibold' : 'bg-stone-800 border-stone-600 text-stone-100 hover:bg-stone-700'}`}
                        title="Alternar Informações Táticas"
                    >
                        Info
                    </button>
                    {protocolEffects && protocolEffects.summaryBadges.length > 0 && (
                        <button
                            type="button"
                            data-testid="hud-protocol-impact"
                            onClick={() => setShowSynergyTracker(!showSynergyTracker)}
                            className="text-[11px] font-semibold text-emerald-400 bg-stone-950 border border-stone-700 hover:border-amber-600 px-2 py-1 rounded tabular-nums transition-colors"
                            title="Abrir Protocolos de Sinergia"
                        >
                            {protocolEffects.summaryBadges.slice(0, 2).join(' • ')}
                        </button>
                    )}
                    {synergies?.some(s => ['burn', 'freeze', 'steam', 'overload'].includes(s.type)) && (
                        <div className="text-xs font-semibold text-orange-400 bg-stone-950 border border-stone-700 px-2 py-1 rounded">
                            Reação ativa
                        </div>
                    )}
                </div>

                {showSynergyTracker && (
                    <SynergyTracker
                        activeSynergies={synergies || []}
                        globalSynergies={globalSynergies || []}
                        availableProtocols={availableProtocols}
                        protocolSlotLimit={protocolSlotLimit}
                        protocolEffects={protocolEffects}
                        isProtocolSwapLocked={isProtocolSwapLocked}
                        onToggleProtocol={onToggleProtocol}
                        suggestions={suggestions || []}
                        onClose={() => setShowSynergyTracker(false)}
                        className="bottom-12 right-0"
                    />
                )}
            </div>
        </div>
    );
};
