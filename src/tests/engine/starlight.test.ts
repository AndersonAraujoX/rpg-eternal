import { describe, expect, it } from 'vitest';
import {
    STARLIGHT_UPGRADES,
    getStarlightSynergyBonuses,
    getStarlightUpgradeCost,
} from '../../engine/starlight';
import { getDoctrineEffects } from '../../data/prestige.constants';

describe('starlight upgrades & doctrine harmony (AAA)', () => {
    it('deve calcular custo linear para upgrades comuns e exponencial para Convergência Estelar', () => {
        // Arrange
        const linear = STARLIGHT_UPGRADES.find(u => u.id === 'galaxy_scanner')!;
        const infinite = STARLIGHT_UPGRADES.find(u => u.id === 'stellar_convergence')!;

        // Act & Assert
        expect(getStarlightUpgradeCost(linear, 0)).toBe(10);
        expect(getStarlightUpgradeCost(linear, 2)).toBe(20);
        expect(getStarlightUpgradeCost(infinite, 0)).toBe(40);
        expect(getStarlightUpgradeCost(infinite, 1)).toBe(Math.floor(40 * 1.35));
        expect(getStarlightUpgradeCost(infinite, 3)).toBeGreaterThan(getStarlightUpgradeCost(infinite, 2));
        expect(getStarlightUpgradeCost(infinite, -5)).toBe(40);
    });

    it('deve retornar bônus de sinergia seguros com entrada vazia ou com níveis máximos', () => {
        // Arrange & Act
        const empty = getStarlightSynergyBonuses(undefined);
        const maxed = getStarlightSynergyBonuses({
            stellar_preservation: 99,
            doctrine_harmony: 10,
            office_rhythm: 10,
            stellar_convergence: 4,
        });

        // Assert
        expect(empty.extraPreservationSlots).toBe(0);
        expect(empty.doctrineDrawbackReduction).toBe(0);
        expect(empty.officeYieldMult).toBe(1);
        expect(empty.laplaceCooldownMult).toBe(1);
        expect(empty.convergenceSoulsMult).toBe(1);
        expect(empty.convergencePowerMult).toBe(1);

        expect(maxed.extraPreservationSlots).toBe(2);
        expect(maxed.doctrineDrawbackReduction).toBeCloseTo(0.45);
        expect(maxed.officeYieldMult).toBeCloseTo(1.45);
        expect(maxed.laplaceCooldownMult).toBeCloseTo(0.7);
        expect(maxed.convergenceSoulsMult).toBeCloseTo(1.4);
        expect(maxed.convergencePowerMult).toBeCloseTo(1.2);
    });

    it('deve atenuar penalidades da Doutrina quando drawbackReduction > 0', () => {
        // Arrange & Act
        const rawIndustrial = getDoctrineEffects('industrial', 0);
        const reducedIndustrial = getDoctrineEffects('industrial', 0.5);
        const rawAnomalous = getDoctrineEffects('anomalous', 0);
        const reducedAnomalous = getDoctrineEffects('anomalous', 0.5);

        // Assert
        expect(rawIndustrial.heroBaseMult).toBe(0.6);
        expect(reducedIndustrial.heroBaseMult).toBeCloseTo(0.8);
        expect(rawAnomalous.breachFrequency).toBe(2);
        expect(reducedAnomalous.breachFrequency).toBeCloseTo(1.5);
        expect(getDoctrineEffects(null, 0.5).heroBaseMult).toBe(1);
    });
});
