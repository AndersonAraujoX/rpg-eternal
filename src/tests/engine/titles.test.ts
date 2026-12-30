import { describe, it, expect } from 'vitest';
import {
    TITLES_CATALOG,
    TITLE_RANKS,
    calculateTitlePowerSummary,
    getAchievementStatValue,
    getTitleRank,
    mergeSavedAchievements
} from '../../engine/titles';
import { INITIAL_GAME_STATS } from '../../engine/initialData';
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

    it('deve conter exatamente 150 títulos únicos cobrindo todas as mecânicas do jogo', () => {
        // Arrange
        const ids = TITLES_CATALOG.map(t => t.id);
        const categories = new Set(TITLES_CATALOG.map(t => t.category));

        // Act & Assert
        expect(TITLES_CATALOG.length).toBe(150);
        expect(new Set(ids).size).toBe(150);
        for (const cat of ['combat', 'boss', 'wealth', 'craft', 'ascension', 'tower', 'meg', 'industry', 'galaxy', 'guild', 'tavern']) {
            expect(categories.has(cat as NonNullable<Achievement['category']>), cat).toBe(true);
        }
        for (const title of TITLES_CATALOG) {
            expect(title.condition.value, title.id).toBeGreaterThan(0);
            expect(title.rewardValue, title.id).toBeGreaterThan(0);
        }
    });

    it('deve resolver corretamente todas as métricas de getAchievementStatValue com fallback seguro', () => {
        // Arrange
        const stats = {
            ...INITIAL_GAME_STATS,
            highestTowerFloor: 42,
            megFloor: 23,
            megEntities: 3,
            megTechs: 7,
            laplaceHelps: 5,
            industryMachines: 8,
            industryItems: 350,
            galaxySectors: 4,
            starlightTotal: 90,
            guildTerritories: 6,
            tavernPurchases: 12,
            playTime: 3600,
        };
        const makeAch = (type: Achievement['condition']['type']): Achievement => ({
            ...TITLES_CATALOG[0],
            condition: { type, value: 1 },
        });

        // Act & Assert
        expect(getAchievementStatValue(makeAch('towerFloor'), stats)).toBe(42);
        expect(getAchievementStatValue(makeAch('megFloor'), stats)).toBe(23);
        expect(getAchievementStatValue(makeAch('megEntities'), stats)).toBe(3);
        expect(getAchievementStatValue(makeAch('megTechs'), stats)).toBe(7);
        expect(getAchievementStatValue(makeAch('laplaceHelps'), stats)).toBe(5);
        expect(getAchievementStatValue(makeAch('industryMachines'), stats)).toBe(8);
        expect(getAchievementStatValue(makeAch('industryItems'), stats)).toBe(350);
        expect(getAchievementStatValue(makeAch('galaxySectors'), stats)).toBe(4);
        expect(getAchievementStatValue(makeAch('starlight'), stats)).toBe(90);
        expect(getAchievementStatValue(makeAch('guildTerritories'), stats)).toBe(6);
        expect(getAchievementStatValue(makeAch('tavernPurchases'), stats)).toBe(12);
        expect(getAchievementStatValue(makeAch('playTimeMinutes'), stats)).toBe(60);
        expect(getAchievementStatValue(makeAch('megFloor'), INITIAL_GAME_STATS)).toBe(0);
    });

    it('deve mesclar save antigo de 20 títulos mantendo desbloqueados e incluindo todos os 150 títulos', () => {
        // Arrange
        const oldSave = [
            { id: 'k1', isUnlocked: true },
            { id: 'a1', isUnlocked: true },
            { id: 'k2', isUnlocked: false },
            null,
            { bad: true },
        ];

        // Act
        const merged = mergeSavedAchievements(oldSave);
        const fromNull = mergeSavedAchievements(null);

        // Assert
        expect(merged.length).toBe(150);
        expect(merged.find(t => t.id === 'k1')?.isUnlocked).toBe(true);
        expect(merged.find(t => t.id === 'a1')?.isUnlocked).toBe(true);
        expect(merged.find(t => t.id === 'k2')?.isUnlocked).toBe(false);
        expect(merged.find(t => t.id === 'meg4')?.isUnlocked).toBe(false);
        expect(merged.find(t => t.id === 'ind1')?.isUnlocked).toBe(false);
        expect(fromNull.length).toBe(150);
        expect(fromNull.every(t => !t.isUnlocked)).toBe(true);
    });
});
