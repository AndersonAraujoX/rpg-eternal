import { useState } from 'react';
import type { GalaxySector, Territory, Spaceship, LogEntry } from '../engine/types';
import { FUEL_REGEN, WARP_TECH_ID, getJumpFuelCost } from '../engine/rocketRewards';
import { soundManager } from '../engine/sound';
import { INITIAL_GALAXY, calculateGalaxyBuffs, calculateGalaxyIncome, isSectorVisible } from '../engine/galaxy';
import { getSectorRequirements } from '../engine/sectorRequirements';

export const useGalaxy = (
    initialGalaxy: GalaxySector[],
    initialTerritories: Territory[],
    initialSpaceship: Spaceship,
    gold: number,
    setGold: React.Dispatch<React.SetStateAction<number>>,
    addLog: (message: string, type?: LogEntry['type']) => void
) => {
    const [galaxy, setGalaxy] = useState<GalaxySector[]>(initialGalaxy || INITIAL_GALAXY);
    const [territories, setTerritories] = useState<Territory[]>(initialTerritories);
    const [spaceship, setSpaceship] = useState<Spaceship>(initialSpaceship);


    /** Conquista o setor na hora se tudo o que o mapa pede estiver atendido. Devolve o setor só quando ele é tomado. */
    const attackSector = (
        sectorId: string, { partyPower, starlightScanner = 0, megTechs = [] }: { partyPower: number; starlightScanner?: number; megTechs?: readonly string[] }
    ): GalaxySector | null => {
        const sector = galaxy.find(s => s.id === sectorId);
        if (!sector || sector.isOwned || !isSectorVisible(sector, megTechs)) return null;

        const fuelCost = getJumpFuelCost(megTechs.includes(WARP_TECH_ID));
        const missing = getSectorRequirements(sector, spaceship, partyPower, starlightScanner, fuelCost).find(r => !r.met);
        if (missing) {
            addLog(`${sector.name}: falta ${missing.label}. ${missing.hint}`, 'error');
            return null;
        }

        const upgradesEngine = sector.type === 'star' && sector.level >= 100;
        setSpaceship(prev => ({
            ...prev,
            fuel: Math.max(0, prev.fuel - fuelCost),
            ...(upgradesEngine ? { parts: { ...prev.parts, engine: prev.parts.engine + 1 }, level: prev.level + 1 } : {})
        }));
        setGalaxy(prev => prev.map(s => s.id === sectorId ? { ...s, isOwned: true } : s));
        if (upgradesEngine) addLog('O Motor da nave subiu um nível pela conquista de uma Estrela!', 'achievement');
        soundManager.playLevelUp();
        return sector;
    };

    const upgradeSpaceship = (part: keyof Spaceship['parts']) => {
        const cost = (spaceship.parts[part] + 1) * 5000;
        if (gold >= cost) {
            setGold(g => g - cost);
            setSpaceship(prev => ({
                ...prev,
                parts: {
                    ...prev.parts,
                    [part]: prev.parts[part] + 1
                },
                level: prev.level + 1
            }));
            addLog(`Nave melhorada: ${part} para Nível ${spaceship.parts[part] + 1}!`, 'achievement');
            soundManager.playLevelUp();
        } else {
            addLog(`Ouro insuficiente! Precisa de ${cost}`, 'error');
        }
    };

    // Fuel & hull passive regeneration
    const refuelShip = () => {
        setSpaceship(prev => ({
            ...prev,
            fuel: Math.min(prev.maxFuel, prev.fuel + FUEL_REGEN),
            hull: Math.min(prev.maxHull, prev.hull + 2)
        }));
    };

    const galaxyRewards = calculateGalaxyIncome(galaxy);
    const galaxyBuffs = calculateGalaxyBuffs(galaxy);

    // Reward from planetary expedition completion
    const rewardPlanetaryRun = (fuelReward: number, hullRepair: number, shipUpgrade: boolean) => {
        setSpaceship(prev => ({
            ...prev,
            fuel: Math.min(prev.maxFuel, prev.fuel + fuelReward),
            hull: Math.min(prev.maxHull, prev.hull + hullRepair),
            ...(shipUpgrade ? {
                parts: {
                    ...prev.parts,
                    engine: prev.parts.engine + 1
                },
                level: prev.level + 1
            } : {})
        }));
        if (shipUpgrade) {
            addLog('🚀 Motor da nave melhorado automaticamente por conquistar uma Estrela!', 'achievement');
        }
    };

    return {
        galaxy, setGalaxy,
        territories, setTerritories,
        spaceship, setSpaceship,
        attackSector,
        upgradeSpaceship,
        refuelShip,
        rewardPlanetaryRun,
        galaxyRewards,
        galaxyBuffs
    };
};
