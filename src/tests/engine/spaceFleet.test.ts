import { describe, it, expect } from 'vitest';
import {
    assembleShip,
    dispatchFleetMission,
    simulateFleetMissionTick,
    claimMissionCargo,
    SECTORS,
    type SpaceMiningShip,
    type MiningMission
} from '../../engine/spaceFleet';

describe('Modular Space Fleet Engine (Space Asteroid Mining)', () => {
    describe('assembleShip', () => {
        it('should assemble a ship with computed stats according to chosen modules (Happy Path)', () => {
            // Arrange & Act
            const ship = assembleShip(
                'ship_vanguard',
                'NSS Vanguard',
                'corvette_chassis',
                'ion_engine',
                'subatomic_drill'
            );

            // Assert
            expect(ship.id).toBe('ship_vanguard');
            expect(ship.name).toBe('NSS Vanguard');
            expect(ship.cargoCapacity).toBe(300);
            expect(ship.speedMultiplier).toBe(1.8);
            expect(ship.miningRatePerSecond).toBe(5.0);
            expect(ship.fuelCostPerMission).toBe(30); // 25 * 1.2 = 30
            expect(ship.isBusy).toBe(false);
        });

        it('should throw an error if id or name is invalid (Exception Handling)', () => {
            // Arrange, Act & Assert
            expect(() => assembleShip('', 'Ship', 'scout_chassis', 'chemical_thruster', 'plasma_cutter')).toThrow(
                'Valid id and name'
            );
        });
    });

    describe('dispatchFleetMission', () => {
        it('should create an active mission, mark ship as busy, and consume fuel (Happy Path)', () => {
            // Arrange
            const ship = assembleShip('s1', 'Explorer', 'scout_chassis', 'chemical_thruster', 'plasma_cutter');
            const sector = SECTORS[0]; // distance 50, speed 1.0 -> duration 50s, fuel cost 10

            // Act
            const { mission, updatedShip, fuelConsumed } = dispatchFleetMission(ship, sector, 1000, 50);

            // Assert
            expect(mission.shipId).toBe('s1');
            expect(mission.durationSeconds).toBe(50);
            expect(updatedShip.isBusy).toBe(true);
            expect(fuelConsumed).toBe(10);
            expect(mission.completed).toBe(false);
        });

        it('should throw an error if fuel is insufficient (Exception Handling)', () => {
            // Arrange
            const ship = assembleShip('s1', 'Explorer', 'dreadnought_chassis', 'tachyon_warp_drive', 'tachyon_harvester');
            const sector = SECTORS[0];

            // Act & Assert (Dreadnought requires ~90 fuel, player has only 20)
            expect(() => dispatchFleetMission(ship, sector, 1000, 20)).toThrow('Insufficient fuel');
        });

        it('should throw an error if ship is already on a mission (Exception Handling)', () => {
            // Arrange
            const busyShip: SpaceMiningShip = {
                ...assembleShip('s1', 'Explorer', 'scout_chassis', 'chemical_thruster', 'plasma_cutter'),
                isBusy: true
            };

            // Act & Assert
            expect(() => dispatchFleetMission(busyShip, SECTORS[0], 1000, 100)).toThrow('already on an active mission');
        });
    });

    describe('simulateFleetMissionTick & claimMissionCargo', () => {
        it('should advance elapsed seconds, gather ores, and complete when duration is reached (Happy Path)', () => {
            // Arrange
            const ship = assembleShip('s1', 'Miner', 'corvette_chassis', 'ion_engine', 'subatomic_drill');
            const sector = SECTORS[0]; // richness 1.0
            let mission: MiningMission = {
                id: 'm1',
                shipId: 's1',
                sectorId: sector.id,
                oreType: sector.oreType,
                durationSeconds: 20,
                startedAt: 0,
                elapsedSeconds: 0,
                completed: false,
                collectedOre: 0,
                hazardsAvoided: 0,
                claimed: false
            };

            // Act: Progress 20 seconds (complete)
            mission = simulateFleetMissionTick(mission, ship, sector, 20);

            // Assert
            expect(mission.elapsedSeconds).toBe(20);
            expect(mission.completed).toBe(true);
            // 20s * 5 ore/s * 1.0 = 100 ore
            expect(mission.collectedOre).toBe(100);

            // Act 2: Claim cargo
            const { updatedMission, freedShip, oreGained } = claimMissionCargo(mission, { ...ship, isBusy: true });

            // Assert 2
            expect(updatedMission.claimed).toBe(true);
            expect(freedShip.isBusy).toBe(false);
            expect(oreGained.amount).toBe(100);
            expect(oreGained.oreType).toBe('starlight_ore');
        });

        it('should throw an error when attempting to claim cargo from an incomplete mission (Exception Handling)', () => {
            // Arrange
            const incompleteMission: MiningMission = {
                id: 'm_incomplete',
                shipId: 's1',
                sectorId: 'sec',
                oreType: 'starlight_ore',
                durationSeconds: 50,
                startedAt: 0,
                elapsedSeconds: 10,
                completed: false,
                collectedOre: 50,
                hazardsAvoided: 0,
                claimed: false
            };
            const ship = assembleShip('s1', 'Miner', 'scout_chassis', 'chemical_thruster', 'plasma_cutter');

            // Act & Assert
            expect(() => claimMissionCargo(incompleteMission, ship)).toThrow('Cannot claim loot from an incomplete mission');
        });
    });
});
