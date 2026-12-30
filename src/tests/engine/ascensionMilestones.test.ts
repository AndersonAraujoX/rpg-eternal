import { describe, expect, it } from 'vitest';
import {
    ASCENSION_MILESTONES,
    getAscensionMilestoneBonuses,
    getNextAscensionMilestone,
} from '../../engine/ascensionMilestones';

describe('ascensionMilestones (AAA)', () => {
    it('deve retornar bônus neutros para 0, negativos ou NaN', () => {
        // Arrange & Act & Assert
        for (const asc of [0, -2, Number.NaN]) {
            const b = getAscensionMilestoneBonuses(asc);
            expect(b.dualPreservation).toBe(false);
            expect(b.goldMult).toBe(1);
            expect(b.officeYieldMult).toBe(1);
            expect(b.laplaceCooldownMult).toBe(1);
            expect(b.soulsMult).toBe(1);
            expect(b.keepTownHall).toBe(false);
            expect(b.doctrineDrawbackReduction).toBe(0);
            expect(b.globalPowerMult).toBe(1);
        }
    });

    it('deve desbloquear cumulativamente os marcos nas ascensões 1, 2, 3 e 5', () => {
        // Arrange & Act
        const a1 = getAscensionMilestoneBonuses(1);
        const a2 = getAscensionMilestoneBonuses(2);
        const a3 = getAscensionMilestoneBonuses(3);
        const a5 = getAscensionMilestoneBonuses(5);

        // Assert
        expect(a1.dualPreservation).toBe(true);
        expect(a1.goldMult).toBe(1.15);
        expect(a1.officeYieldMult).toBe(1);

        expect(a2.officeYieldMult).toBe(1.15);
        expect(a2.laplaceCooldownMult).toBe(0.85);
        expect(a2.keepTownHall).toBe(false);

        expect(a3.soulsMult).toBe(1.15);
        expect(a3.keepTownHall).toBe(true);
        expect(a3.doctrineDrawbackReduction).toBe(0);

        expect(a5.doctrineDrawbackReduction).toBe(0.25);
        expect(a5.globalPowerMult).toBe(1.20);
    });

    it('deve informar corretamente o próximo marco até concluir todos', () => {
        // Arrange & Act & Assert
        expect(getNextAscensionMilestone(0)?.ascension).toBe(ASCENSION_MILESTONES[0].ascension);
        expect(getNextAscensionMilestone(1)?.ascension).toBe(2);
        expect(getNextAscensionMilestone(3)?.ascension).toBe(5);
        expect(getNextAscensionMilestone(5)).toBeNull();
        expect(getNextAscensionMilestone(12)).toBeNull();
    });
});
