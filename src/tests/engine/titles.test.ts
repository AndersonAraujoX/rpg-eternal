import { describe, it, expect } from 'vitest';
import {
    TITLES_CATALOG,
    TITLE_RANKS,
    calculateTitlePowerSummary,
    getTitleRank
} from '../../engine/titles';
import type { Achievement } from '../../engine/types';

const makeTitlesWithUnlocked = (count: number): Achievement[] =>
    TITLES_CATALOG.map((t, idx) => ({ ...t, isUnlocked: idx < count }));

describe('titles engine (AAA)', () => {
    it('deve preservar todos os 7 IDs legados no catálogo de títulos', () => {
        // Arrange
        const legacyIds = ['k1', 'g1', 'c1', 'b1', 'm1', 'f1', 'fi1'];
        const catalogIds = new Set(TITLES_CATALOG.map(t => t.id));

        // Act & Assert
        expect(TITLES_CATALOG.length).toBeGreaterThanOrEqual(20);
        for (const id of legacyIds) {
            expect(catalogIds.has(id)).toBe(true);
        }
    });

    it('deve escalar patentes e multiplicadores de poder conforme mais títulos são conquistados', () => {
        // Arrange & Act
        const s0 = calculateTitlePowerSummary(makeTitlesWithUnlocked(0));
        const s3 = calculateTitlePowerSummary(makeTitlesWithUnlocked(3));
        const s6 = calculateTitlePowerSummary(makeTitlesWithUnlocked(6));
        const s10 = calculateTitlePowerSummary(makeTitlesWithUnlocked(10));
        const s15 = calculateTitlePowerSummary(makeTitlesWithUnlocked(15));
        const s20 = calculateTitlePowerSummary(makeTitlesWithUnlocked(20));

        // Assert patentes
        expect(s0.rank.id).toBe('nameless');
        expect(s3.rank.id).toBe('recognized');
        expect(s6.rank.id).toBe('champion');
        expect(s10.rank.id).toBe('legend');
        expect(s15.rank.id).toBe('sovereign');
        expect(s20.rank.id).toBe('deity');
        expect(s20.rank.nextRank).toBeNull();
        expect(s20.rank.titlesToNextRank).toBe(0);

        // Assert progressão estritamente crescente de poder
        expect(s0.totalAttackMult).toBe(1);
        expect(s3.totalAttackMult).toBeGreaterThan(s0.totalAttackMult);
        expect(s6.totalAttackMult).toBeGreaterThan(s3.totalAttackMult);
        expect(s10.totalAttackMult).toBeGreaterThan(s6.totalAttackMult);
        expect(s15.totalAttackMult).toBeGreaterThan(s10.totalAttackMult);
        expect(s20.totalAttackMult).toBeGreaterThan(s15.totalAttackMult);
        expect(s20.titlePowerRating).toBeGreaterThan(s10.titlePowerRating);
        expect(s10.totalSpeedBonus).toBeGreaterThan(0);
        expect(s6.totalCritChanceBonus).toBeGreaterThan(0);
    });

    it('deve lidar com edge cases: lista vazia, null, undefined, itens nulos e IDs duplicados', () => {
        // Arrange
        const duplicated: Array<Achievement | null | undefined> = [
            { ...TITLES_CATALOG[0], isUnlocked: true },
            { ...TITLES_CATALOG[0], isUnlocked: true },
            null,
            undefined
        ];

        // Act
        const empty = calculateTitlePowerSummary([]);
        const nullRes = calculateTitlePowerSummary(null);
        const undefRes = calculateTitlePowerSummary(undefined);
        const dupRes = calculateTitlePowerSummary(duplicated);

        // Assert
        expect(empty.totalAttackMult).toBe(1);
        expect(empty.totalGoldMult).toBe(1);
        expect(empty.totalHpMult).toBe(1);
        expect(empty.titlePowerRating).toBe(0);
        expect(nullRes.unlockedCount).toBe(0);
        expect(undefRes.unlockedCount).toBe(0);
        expect(dupRes.unlockedCount).toBe(1);
        expect(dupRes.totalCount).toBe(1);
    });

    it('deve calcular corretamente getTitleRank para valores negativos e NaN', () => {
        // Arrange & Act
        const neg = getTitleRank(-5);
        const nan = getTitleRank(Number.NaN);

        // Assert
        expect(neg.id).toBe(TITLE_RANKS[0].id);
        expect(nan.id).toBe(TITLE_RANKS[0].id);
        expect(neg.titlesToNextRank).toBe(TITLE_RANKS[1].minTitles);
    });
});
