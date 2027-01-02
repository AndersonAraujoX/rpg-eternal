import { elementLabel } from '../utils/labels';
import React from 'react';
import { Sword, Flame, Droplets, Leaf, Snowflake } from 'lucide-react';
import type { Boss, Artifact, CombatEvent } from '../engine/types';
import type { Synergy } from '../engine/synergies';
import { SynergyTracker } from './SynergyTracker';
import { ArsenalHud, type ArsenalHudProps } from './ArsenalHud';
import { BossFightHud, CombatControls } from './BossFightHud';
import type { BossFightControls } from '../hooks/useBossFight';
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
    ultimateCharge: number;
    actions: any;
    artifacts: Artifact[];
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
    /** Duelo com o Chefe: relógio, Carapaça, postura e Ultimate */
    combat?: Pick<BossFightControls, 'view' | 'tactics' | 'setStance' | 'setAutoUltimate' | 'releaseUltimate'>;
    /** Informe Tático (Protocolos) aberto por quem está fora; ausente = a própria arena controla */
    synergyTrackerOpen?: boolean;
    onSynergyTrackerChange?: (open: boolean) => void;
    /** Linhas do Arsenal que a fábrica leva à luta */
    arsenal?: ArsenalHudProps;
}

const getElementIcon = (el: string) => {
    if (el === 'fire') return <Flame size={12} className="text-red-400" />;
    if (el === 'water') return <Droplets size={12} className="text-sky-400" />;
    if (el === 'nature') return <Leaf size={12} className="text-emerald-400" />;
    return null;
};

interface Particle {
    id: string;
    text: string;
    x: number;
    y: number;
    color: string;
    age: number;
}

export const BattleArea: React.FC<BattleAreaProps> = ({ boss, ultimateCharge, artifacts, actions, partyDps = 0, partyPower = 0, combatEvents = [], suggestions = [], synergies = [], globalSynergies = [], availableProtocols, protocolSlotLimit, protocolEffects, isProtocolSwapLocked = false, onToggleProtocol, tower, voidActive = false, combat, arsenal, synergyTrackerOpen, onSynergyTrackerChange }) => {
    const fight = combat?.view ?? null;
    const hpPercent = Math.max(0, Math.min(100, (boss.stats.hp / boss.stats.maxHp) * 100));
    const [particles, setParticles] = React.useState<Particle[]>([]);
    const [localTrackerOpen, setLocalTrackerOpen] = React.useState(false);
    const showSynergyTracker = synergyTrackerOpen ?? localTrackerOpen;
    const setShowSynergyTracker = onSynergyTrackerChange ?? setLocalTrackerOpen;
    const [shake, setShake] = React.useState(false);
    const [flash, setFlash] = React.useState(false);
    const [victory, setVictory] = React.useState(false);
    const lastEventId = React.useRef<string | null>(null);
    const lastHp = React.useRef(boss.stats.hp);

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
        voidActive,
    });

    const getBackgroundClass = () => {
        if (voidActive) return 'bg-void';
        if (isTower) return 'bg-tower';
        if (boss.level > 300) return 'bg-space';
        if (boss.level > 100) return 'bg-cave';
        return 'bg-forest';
    };

    return (
        <div
            className={`flex-1 min-h-fit relative flex flex-col justify-between items-center gap-1 p-2 overflow-hidden ${getBackgroundClass()} ${victory ? 'victory-glow' : ''}`}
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
                    {fight?.milestone
                        ? <span className="text-amber-300 font-semibold">Chefe de marco</span>
                        : <span className="text-stone-500 hidden sm:inline">({modeInfo.roleSummary})</span>}
                </div>
                
                <div className="flex items-center gap-2">
                    <div 
                        className={`text-6xl md:text-7xl transition-transform cursor-pointer active:scale-90 select-none ${boss.isDead ? 'scale-0' : ''} ${isTower ? 'sepia-[0.5] brightness-125' : ''} ${voidActive ? 'scale-125' : ''}`}
                        onClick={() => actions.manualAttack && actions.manualAttack()}
                    >
                        {boss.emoji}
                    </div>
                    <div className="text-white opacity-50" title={`Elemento: ${elementLabel(boss.element)}`}>{getElementIcon(boss.element)}</div>
                    
                    {/* Status Icons */}
                    <div className="flex gap-1">
                        {combatEvents?.some(e => e.type === 'reaction' && e.id.startsWith('burn-') && (Date.now() - parseInt(e.id.split('-')[1] || '0')) < 3000) && (
                            <span title="Queimando"><Flame size={16} className="text-orange-500" /></span>
                        )}
                        {combatEvents?.some(e => e.type === 'status' && e.id.startsWith('freeze-') && (Date.now() - parseInt(e.id.split('-')[1] || '0')) < 3000) && (
                            <span title="Congelado"><Snowflake size={16} className="text-sky-400" /></span>
                        )}
                    </div>
                </div>

                {/* Boss Health Bar */}
                <div className={`w-64 h-4 bg-stone-950 border mt-1 relative rounded overflow-hidden ${fight?.shellLeft ? 'border-sky-400' : fight?.vulnerableLeft ? 'border-amber-400' : 'border-stone-700'}`}>
                    {/* Rastro: em crítico, reação ou Ultimate, a vida perdida fica clara por um instante */}
                    <div
                        data-testid="hp-trail"
                        className={`absolute inset-y-0 left-0 bg-amber-200 ${fight?.heavyHit ? 'transition-[width] duration-500 delay-300 ease-out motion-reduce:transition-none' : ''}`}
                        style={{ width: `${hpPercent}%` }}
                    />
                    <div className={`absolute inset-y-0 left-0 ${fight?.shellLeft ? 'bg-slate-600' : 'bg-red-700'} ${fight?.heavyHit ? '' : 'transition-[width] duration-300'}`} style={{ width: `${hpPercent}%` }} />
                    <div className="absolute inset-0 flex items-center justify-center text-[11px] leading-none font-semibold text-stone-100 z-10 tabular-nums">{formatBossHp(boss.stats.hp)}/{formatBossHp(boss.stats.maxHp)}</div>
                </div>

                {combat && (
                    <BossFightHud
                        view={fight}
                        element={boss.element}
                        ultimateCharge={ultimateCharge}
                    />
                )}

                {arsenal && <ArsenalHud {...arsenal} />}
            </div>

            {/* 2. Party DPS Meter & Tactical Info Footer */}
            <div className="w-full flex flex-wrap justify-between items-end gap-1 z-10">
                <div className="bg-stone-950 border border-stone-700 px-2 py-1 rounded text-xs tabular-nums text-stone-100">
                    DPS: {formatNumber(partyDps || 0)} | PODER: {formatNumber(partyPower || 0)}
                </div>

                {combat && (
                    <div className="order-first basis-full md:order-none md:basis-auto">
                        <CombatControls
                            shellUp={(fight?.shellLeft ?? 0) > 0}
                            tactics={combat.tactics}
                            ultimateCharge={ultimateCharge}
                            onStance={combat.setStance}
                            onAutoUltimate={combat.setAutoUltimate}
                            onUltimate={combat.releaseUltimate}
                        />
                    </div>
                )}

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
