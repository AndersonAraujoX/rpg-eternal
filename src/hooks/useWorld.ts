import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import type { Tower, Hero, RiftState, LogEntry, RiftBlessing, RiftEventOption, Formation, Boss } from '../engine/types';
import { advanceRift, applyRiftEventChoice, createRiftParty } from '../engine/riftRun';
import type { WeatherType } from '../engine/weather';
import { INITIAL_BOSS } from '../engine/initialData';


const RIFT_DURATION_SECONDS = 1800;

export const useWorld = (
    initialTower: Tower,
    initialRiftState: RiftState,
    addLog: (message: string, type?: LogEntry['type']) => void
) => {
    const [tower, setTower] = useState<Tower>(initialTower);
    const [towerBoss, setTowerBoss] = useState<Boss>(INITIAL_BOSS);
    const [activeRift, setActiveRift] = useState<any>(null);
    const [riftState, setRiftState] = useState<RiftState>(initialRiftState);
    const [riftTimer, setRiftTimer] = useState(0);
    // Cliques seguidos no mesmo render não resolvem o mesmo andar duas vezes
    const riftStateRef = useRef(riftState);
    useEffect(() => { riftStateRef.current = riftState; }, [riftState]);

    const enterRift = useCallback((rift: any) => {
        setActiveRift(rift);
        setRiftTimer(1800);
        addLog(`Entered Challenge Rift: ${rift.name}`, 'info');
    }, [addLog]);

    const exitRift = useCallback((success: boolean) => {
        if (success) addLog('Rift Completed!', 'achievement');
        else addLog('Rift Failed...', 'error');
        setActiveRift(null);
        setRiftTimer(0);
        setRiftState(prev => ({ ...prev, active: false }));
    }, [addLog]);

    const startRift = useCallback((heroes: Hero[]) => {
        const party = createRiftParty(heroes);
        if (party.length === 0) {
            addLog('Nenhum herói em combate para entrar na Fenda.', 'error');
            return;
        }
        const next: RiftState = { ...riftStateRef.current, active: true, floor: 1, blessings: [], tempHeroes: party };
        riftStateRef.current = next;
        setRiftState(next);
        setRiftTimer(RIFT_DURATION_SECONDS);
        addLog('Fenda estabilizada. A equipe começou a descida.', 'info');
    }, [addLog]);

    /** Aplica a bênção, luta o andar e devolve o andar alcançado (0 se não houve luta). */
    const selectBlessing = useCallback((blessing: RiftBlessing): number => {
        const current = riftStateRef.current;
        if (!current.active) return 0;
        // Corrida salva antes de a Fenda ter combate: não há equipe para lutar
        if (!current.tempHeroes?.length) {
            exitRift(false);
            return 0;
        }
        const { state, result } = advanceRift(current, blessing);
        riftStateRef.current = state;
        setRiftState(state);
        result.fallen.forEach(id => {
            const hero = state.tempHeroes.find(h => h.id === id);
            addLog(`💀 ${hero?.name ?? 'Um herói'} caiu no andar ${current.floor} da Fenda.`, 'danger');
        });
        if (result.wiped) {
            setRiftTimer(0);
            addLog(`A equipe inteira caiu no andar ${current.floor}. A Fenda se fechou.`, 'danger');
        } else {
            addLog(`Andar ${current.floor} da Fenda vencido com ${blessing.name}.`, 'achievement');
        }
        return state.floor;
    }, [addLog, exitRift]);

    /** Resolve um evento/dilema entre andares da Fenda sobre a equipe temporária. */
    const resolveRiftEvent = useCallback((option: RiftEventOption) => {
        const current = riftStateRef.current;
        if (!current.active || !current.tempHeroes?.length) return;
        const resolution = applyRiftEventChoice(current.tempHeroes, option);
        const next: RiftState = {
            ...current,
            tempHeroes: resolution.party,
            blessings: resolution.grantedRelic ? [...current.blessings, resolution.grantedRelic] : current.blessings,
        };
        riftStateRef.current = next;
        setRiftState(next);
        addLog(resolution.summary, resolution.grantedRelic ? 'achievement' : 'info');
    }, [addLog]);

    const [weather, setWeather] = useState<WeatherType>('Clear');
    const [weatherTimer, setWeatherTimer] = useState(300);
    const [formations, setFormations] = useState<Formation[]>([]);

    const saveFormation = useCallback((name: string, heroIds: string[]) => {
        const formation: Formation = { id: Date.now().toString(), name, heroIds };
        setFormations(prev => [...prev, formation]);
        addLog(`Saved Formation: ${name}`, 'info');
    }, [addLog]);

    const loadFormation = useCallback((id: string) => {
        return formations.find(f => f.id === id);
    }, [formations]);

    const deleteFormation = useCallback((id: string) => {
        setFormations(prev => prev.filter(f => f.id !== id));
    }, []);

    const result = useMemo(() => ({
        tower, setTower,
        towerBoss, setTowerBoss,
        activeRift, setActiveRift,
        riftState, setRiftState,
        riftTimer, setRiftTimer,
        weather, setWeather,
        weatherTimer, setWeatherTimer,
        formations, setFormations,
        enterRift, exitRift, startRift, selectBlessing, resolveRiftEvent,
        saveFormation, loadFormation, deleteFormation
    }), [
        tower, towerBoss, activeRift, riftState, riftTimer,
        weather, weatherTimer, formations,
        enterRift, exitRift, startRift, selectBlessing, resolveRiftEvent,
        saveFormation, loadFormation, deleteFormation
    ]);

    return result;
};
