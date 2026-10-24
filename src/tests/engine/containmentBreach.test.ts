import { describe, it, expect } from 'vitest';
import {
    checkBreachTrigger,
    createBreachEvent,
    resolveCombatNeutralization,
    resolveAlchemyNeutralization,
    applyBreachPenalty,
    type ContainmentBreachEvent
} from '../../engine/containmentBreach';

describe('Containment Breach Engine (SCP Site-19 Code Red)', () => {
    describe('checkBreachTrigger', () => {
        it('should trigger breach when stability is low and roll passes (Happy Path)', () => {
            // Arrange (Low stability < 25 has 65% base chance; roll 0.10 <= 0.65 -> true)
            const mockRng = () => 0.10;

            // Act
            const triggered = checkBreachTrigger(20, 'sunny', mockRng);

            // Assert
            expect(triggered).toBe(true);
        });

        it('should elevate trigger chance during an eclipse or storm (Edge Case)', () => {
            // Arrange (Stability 80% has 5% base + 20% weather bonus = 25%; roll 0.20 <= 0.25 -> true)
            const mockRng = () => 0.20;

            // Act
            const triggeredStorm = checkBreachTrigger(80, 'storm', mockRng);
            const triggeredNormal = checkBreachTrigger(80, 'sunny', mockRng);

            // Assert
            expect(triggeredStorm).toBe(true);
            expect(triggeredNormal).toBe(false);
        });
    });

    describe('createBreachEvent', () => {
        it('should initialize a valid Code Red breach event with scaled parameters (Happy Path)', () => {
            // Arrange & Act
            const event = createBreachEvent('scp_682', 'O Réptil Indestrutível', 'code_red', 'industry');

            // Assert
            expect(event.id).toBeDefined();
            expect(event.anomalyId).toBe('scp_682');
            expect(event.severity).toBe('code_red');
            expect(event.targetSector).toBe('industry');
            expect(event.threatPower).toBe(3000);
            expect(event.timeRemainingSeconds).toBe(60);
            expect(event.neutralized).toBe(false);
            expect(event.penalty.goldStolenPct).toBe(0.20);
        });

        it('should throw an error if anomalyId or anomalyName is empty (Exception Handling)', () => {
            // Arrange, Act & Assert
            expect(() => createBreachEvent('', 'Anomaly')).toThrow('Valid anomalyId and anomalyName');
            expect(() => createBreachEvent('scp_1', '')).toThrow('Valid anomalyId and anomalyName');
        });
    });

    describe('resolveCombatNeutralization & resolveAlchemyNeutralization', () => {
        it('should neutralize anomaly if party power meets threat power (Happy Path)', () => {
            // Arrange
            const event = createBreachEvent('scp_096', 'O Homem Tímido', 'code_yellow', 'village'); // 1000 power

            // Act
            const result = resolveCombatNeutralization(event, 1500);

            // Assert
            expect(result.success).toBe(true);
            expect(result.updatedEvent.neutralized).toBe(true);
            expect(result.message).toContain('suprimiu e re-conteve');
        });

        it('should reject combat neutralization if party power is insufficient (Edge Case)', () => {
            // Arrange
            const event = createBreachEvent('scp_096', 'O Homem Tímido', 'code_yellow', 'village'); // 1000 power

            // Act
            const result = resolveCombatNeutralization(event, 800);

            // Assert
            expect(result.success).toBe(false);
            expect(result.updatedEvent.neutralized).toBe(false);
            expect(result.message).toContain('Poder de combate insuficiente');
        });

        it('should neutralize anomaly using alchemical sedatives and deduct inventory (Happy Path)', () => {
            // Arrange
            const event = createBreachEvent('scp_939', 'Predadores da Voz', 'code_yellow', 'fishing_dock');
            const inventory = { alchemy_sedative: 5, health_potion: 10 };

            // Act
            const result = resolveAlchemyNeutralization(event, inventory, 'alchemy_sedative', 2);

            // Assert
            expect(result.success).toBe(true);
            expect(result.newInventory.alchemy_sedative).toBe(3); // 5 - 2
            expect(result.updatedEvent.neutralized).toBe(true);
        });

        it('should fail alchemy neutralization if sedative inventory is insufficient (Edge Case)', () => {
            // Arrange
            const event = createBreachEvent('scp_939', 'Predadores da Voz', 'code_yellow', 'fishing_dock');
            const inventory = { alchemy_sedative: 1 };

            // Act
            const result = resolveAlchemyNeutralization(event, inventory, 'alchemy_sedative', 2);

            // Assert
            expect(result.success).toBe(false);
            expect(result.newInventory.alchemy_sedative).toBe(1);
            expect(result.message).toContain('Sedativos insuficientes');
        });
    });

    describe('applyBreachPenalty', () => {
        it('should calculate gold loss based on severity penalty percentage (Happy Path)', () => {
            // Arrange
            const event = createBreachEvent('scp_106', 'O Velho', 'code_red', 'village'); // 20% penalty

            // Act
            const { remainingGold, goldLost } = applyBreachPenalty(event, 10000);

            // Assert
            expect(goldLost).toBe(2000);
            expect(remainingGold).toBe(8000);
        });

        it('should handle negative or zero gold gracefully without negative balance (Edge Case)', () => {
            // Arrange
            const event = createBreachEvent('scp_106', 'O Velho', 'code_yellow', 'village');

            // Act
            const { remainingGold, goldLost } = applyBreachPenalty(event, -500);

            // Assert
            expect(goldLost).toBe(0);
            expect(remainingGold).toBe(0);
        });
    });
});
