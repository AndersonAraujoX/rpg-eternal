import { useState, useEffect } from 'react';
import { Hammer, Zap } from 'lucide-react';
import type { Resources } from '../../engine/types';

interface MiningClickerProps {
    resources: Resources;
    onMine: (resource: 'copper' | 'iron' | 'mithril', amount: number) => void;
    backroomsFloor?: number;
    isBackroomsUnlocked?: boolean;
    isMiningFrenzy?: boolean;
    setIsMiningFrenzy?: (active: boolean) => void;
}

export function MiningClicker({
    onMine,
    backroomsFloor = 1,
    isBackroomsUnlocked = false,
    isMiningFrenzy = false,
    setIsMiningFrenzy
}: MiningClickerProps) {
    const [hp, setHp] = useState(10);
    const [maxHp, setMaxHp] = useState(10);
    const [animating, setAnimating] = useState(false);
    const [combo, setCombo] = useState(0);
    const [frenzyTimeLeft, setFrenzyTimeLeft] = useState(0);

    // Frenzy timer countdown
    useEffect(() => {
        if (frenzyTimeLeft > 0) {
            const timer = setTimeout(() => {
                setFrenzyTimeLeft(prev => {
                    const next = prev - 1;
                    if (next <= 0) {
                        if (setIsMiningFrenzy) setIsMiningFrenzy(false);
                        setCombo(0);
                    }
                    return next;
                });
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [frenzyTimeLeft, setIsMiningFrenzy]);

    // Combo decay when not in frenzy
    useEffect(() => {
        const decayTimer = setInterval(() => {
            if (frenzyTimeLeft === 0) {
                setCombo(prev => Math.max(0, prev - 2));
            }
        }, 1000);
        return () => clearInterval(decayTimer);
    }, [frenzyTimeLeft]);

    const clickRock = () => {
        setAnimating(true);
        setTimeout(() => setAnimating(false), 100);

        // Increment Combo if not already in Frenzy
        if (frenzyTimeLeft === 0) {
            const boostActive = isBackroomsUnlocked && backroomsFloor >= 38;
            const inc = boostActive ? 10 : 5;
            setCombo(prev => {
                const next = Math.min(100, prev + inc);
                if (next >= 100) {
                    setFrenzyTimeLeft(15);
                    if (setIsMiningFrenzy) setIsMiningFrenzy(true);
                    return 100;
                }
                return next;
            });
        }

        setHp(prev => {
            const next = prev - 1;
            if (next <= 0) {
                distributeLoot();
                setMaxHp(10);
                return 10;
            }
            return next;
        });
    };

    const distributeLoot = () => {
        const rand = Math.random();
        let type: 'copper' | 'iron' | 'mithril' = 'copper';
        let amount = 1;

        // If in frenzy mode, give +50% loot rounded up
        const lootMult = frenzyTimeLeft > 0 ? 1.5 : 1.0;

        if (rand > 0.95) { 
            type = 'mithril'; 
            amount = Math.ceil(1 * lootMult); 
        } else if (rand > 0.7) { 
            type = 'iron'; 
            amount = Math.ceil(2 * lootMult); 
        } else { 
            type = 'copper'; 
            amount = Math.ceil(5 * lootMult); 
        }

        onMine(type, amount);
    };

    const isFrenzyActive = frenzyTimeLeft > 0;
    const hasComboBoost = isBackroomsUnlocked && backroomsFloor >= 38;

    return (
        <div className={`p-4 rounded border flex flex-col items-center gap-3 transition-colors duration-350 ${
            isFrenzyActive 
                ? 'bg-stone-900 border-amber-600' 
                : 'bg-stone-950 border-stone-700'
        }`}>
            <h3 className={`font-bold flex items-center gap-2 text-xs ${
                isFrenzyActive ? 'text-stone-200' : 'text-stone-400'
            }`}>
                {isFrenzyActive ? <Zap className="text-stone-200" size={14} /> : <Hammer size={14} />}
                {isFrenzyActive ? 'Modo Frenesi Ativo!' : 'Mineração Ativa'}
            </h3>

            <div className="relative group cursor-pointer my-1" onClick={clickRock}>
                <div className={`text-6xl transition-transform duration-75 select-none ${
                    animating 
                        ? 'scale-90 rotate-2' 
                        : ''
                }`}>
                    🪨
                </div>
            </div>

            {/* Health Bar */}
            <div className="w-full">
                <div className="flex justify-between text-[10px] text-stone-400 mb-1 tabular-nums">
                    <span>Resistência da Rocha</span>
                    <span>{hp} / {maxHp}</span>
                </div>
                <div className="w-full h-1.5 bg-stone-800 rounded overflow-hidden border border-stone-700">
                    <div
                        className={`h-full transition-all duration-75 ${
                            isFrenzyActive ? 'bg-red-600' : 'bg-stone-400'
                        }`}
                        style={{ width: `${(hp / maxHp) * 100}%` }}
                    />
                </div>
            </div>

            {/* Combo Bar */}
            <div className="w-full mt-1 border-t border-stone-700 pt-2">
                <div className="flex justify-between text-[10px] mb-1 tabular-nums">
                    <span className={isFrenzyActive ? 'text-stone-200 font-bold' : 'text-stone-400'}>
                        {isFrenzyActive ? 'Tempo Restante' : 'Combo Multiplicador'}
                    </span>
                    <span className={isFrenzyActive ? 'text-stone-200 font-bold' : 'text-stone-300'}>
                        {isFrenzyActive ? `${frenzyTimeLeft}s` : `${combo}%`}
                    </span>
                </div>
                <div className="w-full h-2 bg-stone-900 rounded overflow-hidden border border-stone-700">
                    <div
                        className={`h-full transition-all duration-300 ${
                            isFrenzyActive ? 'bg-red-600' : 'bg-amber-600'
                        }`}
                        style={{ width: `${isFrenzyActive ? (frenzyTimeLeft / 15) * 100 : combo}%` }}
                    />
                </div>
                {!isFrenzyActive && (
                    <div className="text-[10px] text-stone-400 mt-1 tabular-nums text-center">
                        {hasComboBoost ? 'Pulso Cinético: +10% Combo/click' : 'Clique rápido para carregar Frenesi!'}
                    </div>
                )}
            </div>
        </div>
    );
}
