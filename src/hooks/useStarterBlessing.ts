import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LogEntry } from '../engine/types';
import {
    canChooseStarterBlessing, chooseStarterBlessing, sanitizeStarterBlessing, type StarterBlessingId
} from '../engine/starterBlessing';

/** Guarda a Bênção Inicial da run. O ref serve ao loop de combate e trava o clique duplo no mesmo quadro. */
export function useStarterBlessing(towerFloor: number, addLog: (message: string, type?: LogEntry['type']) => void) {
    const [id, setId] = useState<StarterBlessingId | null>(null);
    const idRef = useRef(id);
    const floorRef = useRef(towerFloor);
    useEffect(() => { floorRef.current = towerFloor; }, [towerFloor]);

    const assign = useCallback((next: StarterBlessingId | null) => {
        idRef.current = next;
        setId(next);
    }, []);

    const choose = useCallback((requested: StarterBlessingId) => {
        const blessing = chooseStarterBlessing(idRef.current, requested, floorRef.current);
        if (!blessing) return;
        assign(blessing.id);
        addLog(`Bênção escolhida: ${blessing.name}. ${blessing.effectText} até o próximo Renascer.`, 'achievement');
    }, [assign, addLog]);

    const hydrate = useCallback((saved: unknown) => assign(sanitizeStarterBlessing(saved)), [assign]);
    const reset = useCallback(() => assign(null), [assign]);

    const isOffered = canChooseStarterBlessing(id, towerFloor);
    return useMemo(() => ({ id, idRef, isOffered, choose, hydrate, reset }), [id, isOffered, choose, hydrate, reset]);
}
