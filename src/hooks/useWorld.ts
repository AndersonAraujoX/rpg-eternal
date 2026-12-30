import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import type { Tower, Hero, RiftState, LogEntry, RiftBlessing, RiftEventOption, Formation, Boss } from '../engine/types';
import { advanceRift, applyRiftEventChoice, createRiftParty } from '../engine/riftRun';
import { generateDungeon, type DungeonState } from '../engine/dungeon';
import type { WeatherType } from '../engine/weather';
import { INITIAL_BOSS } from '../engine/initialData';

import { soundManager } from '../engine/sound';

const RIFT_DURATION_SECONDS = 1800;

export const useWorld = (
    initialTower: Tower,
    initialRiftState: RiftState,
    addLog: (message: string, type?: LogEntry['type']) => void,
    dungeonMastery?: import('../engine/types').DungeonMastery
) => {
    const [tower, setTower] = useState<Tower>(initialTower);
    const [towerBoss, setTowerBoss] = useState<Boss>(INITIAL_BOSS);
    const [dungeonActive, setDungeonActive] = useState(false);
    const [dungeonTimer, setDungeonTimer] = useState(0);
    const [activeRift, setActiveRift] = useState<any>(null);
    const [riftState, setRiftState] = useState<RiftState>(initialRiftState);
    const [riftTimer, setRiftTimer] = useState(0);
    // Cliques seguidos no mesmo render não resolvem o mesmo andar duas vezes
    const riftStateRef = useRef(riftState);
    useEffect(() => { riftStateRef.current = riftState; }, [riftState]);

    const [dungeonState, setDungeonState] = useState<DungeonState | null>(null);
    const [maxDungeonDepth, setMaxDungeonDepth] = useState(1);

    const enterDungeon = useCallback((_bossLevel: number) => {
        if (dungeonActive) return;
        const level = 1;
        const newState = generateDungeon(level);
        setDungeonState(newState);
        setDungeonActive(true);
        setDungeonTimer(3600); // 1 hour
        addLog(`Entered Dungeon Level ${level}!`, 'action');
    }, [dungeonActive, addLog]);

    const descendDungeon = useCallback(() => {
        if (!dungeonState) return;
        const nextLevel = dungeonState.level + 1;
        const newState = generateDungeon(nextLevel);
        setDungeonState(newState);
        if (nextLevel > maxDungeonDepth) setMaxDungeonDepth(nextLevel);
        addLog(`Descended to Dungeon Level ${nextLevel}!`, 'action');
        soundManager.playLevelUp();
    }, [dungeonState, maxDungeonDepth, addLog]);

    const exitDungeon = useCallback(() => {
        setDungeonActive(false);
        setDungeonTimer(0);
        setDungeonState(null);
        addLog('Left the dungeon.', 'info');
    }, [addLog]);

    const addDungeonKey = useCallback((element: string) => {
        if (!dungeonState) return;
        setDungeonState(prev => prev ? ({
            ...prev,
            keys: { ...prev.keys, [element]: (prev.keys[element] || 0) + 1 }
        }) : null);
        addLog(`Found a ${element} Key!`, 'loot');
    }, [dungeonState, addLog]);

    const moveDungeon = useCallback((dx: number, dy: number): import('../engine/dungeon').DungeonInteraction | null => {
        if (!dungeonState || !dungeonState.active) return null;

        const { grid, width, height, playerPos, revealed, level } = dungeonState;
        const nx = playerPos.x + dx;
        const ny = playerPos.y + dy;

        if (nx < 0 || nx >= width || ny < 0 || ny >= height) return null;

        const cell = grid[ny][nx];
        if (cell === 'wall') {
            addLog("It's a wall.", 'info');
            return null;
        }

        if (typeof cell === 'string' && cell.startsWith('lock_')) {
            const element = cell.split('_')[1];
            if ((dungeonState.keys[element] || 0) > 0) {
                addLog(`Unlocked ${element} Door!`, 'success');
                const newKeys = { ...dungeonState.keys, [element]: dungeonState.keys[element] - 1 };
                const newGrid = grid.map(row => [...row]);
                newGrid[ny][nx] = 'empty';

                const newPos = { x: nx, y: ny };
                const newRevealed = revealed.map(row => [...row]);
                for (let ry = -1; ry <= 1; ry++) {
                    for (let rx = -1; rx <= 1; rx++) {
                        const rny = ny + ry;
                        const rnx = nx + rx;
                        if (rny >= 0 && rny < height && rnx >= 0 && rnx < width) {
                            newRevealed[rny][rnx] = true;
                        }
                    }
                }
                setDungeonState(prev => prev ? ({ ...prev, grid: newGrid, keys: newKeys, playerPos: newPos, revealed: newRevealed }) : null);
                soundManager.playLevelUp();
                return { type: 'lock', level, subtype: element };
            } else {
                addLog(`The door is locked by ${element} energy. You need a ${element} Key.`, 'danger');
                return { type: 'lock', level, subtype: element };
            }
        }

        if (typeof cell === 'string' && cell.startsWith('hazard_')) {
            const hazardType = cell;
            const element = hazardType.split('_')[1];
            const damage = level * 10;
            addLog(`Ouch! Stepped on ${element} hazard! Took ${damage} damage.`, 'danger');
            soundManager.playHit();
        }

        const newPos = { x: nx, y: ny };
        const newRevealed = revealed.map(row => [...row]);

        const radius = 1 + (dungeonMastery?.explorerLevel || 0);
        for (let ry = -radius; ry <= radius; ry++) {
            for (let rx = -radius; rx <= radius; rx++) {
                const rny = ny + ry;
                const rnx = nx + rx;
                if (rny >= 0 && rny < height && rnx >= 0 && rnx < width) {
                    newRevealed[rny][rnx] = true;
                }
            }
        }

        setDungeonState(prev => prev ? ({ ...prev, playerPos: newPos, revealed: newRevealed }) : null);

        if (cell === 'chest') {
            addLog("Found a Treasure Chest!", 'success');
            const newGrid = grid.map(row => [...row]);
            newGrid[ny][nx] = 'empty';
            setDungeonState(prev => prev ? ({ ...prev, grid: newGrid }) : null);
            soundManager.playLevelUp();
            return { type: 'chest', level };
        } else if (cell === 'enemy') {
            const mobs = ['Goblin', 'Skeleton', 'Orc', 'Slime', 'Bat', 'Spider'];
            const name = mobs[Math.floor(Math.random() * mobs.length)];
            addLog(`Encountered a ${name}!`, 'battle');
            const newGrid = grid.map(row => [...row]);
            newGrid[ny][nx] = 'empty';
            setDungeonState(prev => prev ? ({ ...prev, grid: newGrid }) : null);
            soundManager.playHit();

            const mob: import('../engine/dungeon').DungeonMob = {
                name,
                level,
                hp: level * 20,
                maxHp: level * 20,
                damage: level * 5,
                type: 'mob',
                xp: level * 10
            };
            return { type: 'enemy', level, mob };
        } else if (cell === 'boss') {
            addLog("⚠️ BOSS ENCOUNTER! ⚠️", 'danger');
            const newGrid = grid.map(row => [...row]);
            newGrid[ny][nx] = 'empty';
            setDungeonState(prev => prev ? ({ ...prev, grid: newGrid }) : null);
            soundManager.playHit();

            const bossMob: import('../engine/dungeon').DungeonMob = {
                name: "Dungeon Boss",
                level: level + 2,
                hp: level * 1000,
                maxHp: level * 1000,
                damage: level * 50,
                type: 'boss',
                xp: level * 500
            };

            return { type: 'boss', level, mob: bossMob };
        } else if (cell === 'trap') {
            const avoidChance = (dungeonMastery?.trapSenseLevel || 0) * 0.1;
            if (Math.random() < avoidChance) {
                addLog('Spotted and disarmed a trap!', 'success');
                const newGrid = grid.map(row => [...row]);
                newGrid[ny][nx] = 'empty';
                setDungeonState(prev => prev ? ({ ...prev, grid: newGrid, playerPos: newPos, revealed: newRevealed }) : null);
                soundManager.playHit();
                return null;
            }

            addLog("Stepped on a TRAP!", 'danger');
            const newGrid = grid.map(row => [...row]);
            newGrid[ny][nx] = 'empty';
            setDungeonState(prev => prev ? ({ ...prev, grid: newGrid }) : null);
            soundManager.playHit();
            return { type: 'trap', level };
        } else if (cell === 'exit') {
            addLog("Found the Exit! Dungeon Cleared!", 'achievement');
            setDungeonActive(false);
            setDungeonState(null);
            soundManager.playLevelUp();
            return { type: 'exit', level };
        }
        return null;
    }, [dungeonState, dungeonMastery, addLog]);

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
        dungeonActive, setDungeonActive,
        dungeonTimer, setDungeonTimer,
        activeRift, setActiveRift,
        riftState, setRiftState,
        riftTimer, setRiftTimer,
        dungeonState, setDungeonState,
        maxDungeonDepth, setMaxDungeonDepth,
        weather, setWeather,
        weatherTimer, setWeatherTimer,
        formations, setFormations,
        enterDungeon, exitDungeon, moveDungeon, descendDungeon, addDungeonKey,
        enterRift, exitRift, startRift, selectBlessing, resolveRiftEvent,
        saveFormation, loadFormation, deleteFormation
    }), [
        tower, towerBoss, dungeonActive, dungeonTimer, activeRift, riftState, riftTimer,
        dungeonState, maxDungeonDepth, weather, weatherTimer, formations,
        enterDungeon, exitDungeon, moveDungeon, descendDungeon, addDungeonKey,
        enterRift, exitRift, startRift, selectBlessing, resolveRiftEvent,
        saveFormation, loadFormation, deleteFormation
    ]);

    return result;
};
