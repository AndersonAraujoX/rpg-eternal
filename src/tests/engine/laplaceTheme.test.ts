import { describe, it, expect } from 'vitest';
import {
    LAPLACE_THEMES,
    LAPLACE_THEME_IDS,
    getLaplaceTheme,
    resolveLaplaceThemeIdForFloor,
    type LaplaceThemeId,
    type LaplaceThemeSelection,
} from '../../engine/laplaceTheme';
import {
    LAPLACE_THEME_MOOD_PORTRAITS,
    LAPLACE_THEME_PORTRAITS,
    getLaplacePortrait,
    getLaplaceThemePortrait,
    resolveLaplaceDisplayPortrait,
} from '../../data/laplacePortraits';

const BANNED_PATTERNS = [
    'bg-gradient',
    'backdrop-blur',
    'animate-pulse',
    'animate-bounce',
    'animate-ping',
    'rounded-2xl',
    'bg-clip-text',
];

describe('laplaceTheme (AAA)', () => {
    it('defines all 9 themes with complete tokens and zero banned AI-slop classes', () => {
        // Arrange
        const expectedIds = [
            'steampunk',
            'dieselpunk',
            'retro_future',
            'modern',
            'cyberpunk',
            'medieval',
            'solarpunk',
            'nasapunk',
            'cosmopunk',
        ];

        // Act & Assert
        expect(LAPLACE_THEME_IDS).toEqual(expectedIds);
        for (const id of LAPLACE_THEME_IDS) {
            const theme = LAPLACE_THEMES[id];
            expect(theme).toBeDefined();
            expect(theme.id).toBe(id);
            expect(theme.label.length).toBeGreaterThan(0);
            expect(theme.eraBadge.length).toBeGreaterThan(0);

            const allClasses = [
                theme.panelClass,
                theme.insetClass,
                theme.portraitFrameClass,
                theme.accentTextClass,
                theme.badgeClass,
                theme.primaryButtonClass,
                theme.secondaryButtonClass,
                theme.cardClass,
                theme.cardSelectedClass,
                theme.dividerClass,
            ].join(' ');

            expect(allClasses.length).toBeGreaterThan(0);
            for (const banned of BANNED_PATTERNS) {
                expect(allClasses).not.toContain(banned);
            }
        }
    });

    it('maps every Limiar era floor range to the matching automatic theme', () => {
        // Arrange
        const cases: Array<[number, string]> = [
            [5, 'medieval'],
            [20, 'steampunk'],
            [35, 'dieselpunk'],
            [50, 'retro_future'],
            [65, 'modern'],
            [80, 'cyberpunk'],
            [95, 'cosmopunk'],
        ];

        // Act & Assert
        for (const [floor, expected] of cases) {
            expect(resolveLaplaceThemeIdForFloor(floor)).toBe(expected);
            expect(getLaplaceTheme('auto', floor).id).toBe(expected);
        }
    });

    it('respects explicit theme overrides including complementary themes', () => {
        // Arrange & Act
        const solar = getLaplaceTheme('solarpunk', 20);
        const nasa = getLaplaceTheme('nasapunk', 20);
        const cyber = getLaplaceTheme('cyberpunk', 20);

        // Assert
        expect(solar.id).toBe('solarpunk');
        expect(nasa.id).toBe('nasapunk');
        expect(cyber.id).toBe('cyberpunk');
    });

    it('falls back safely for invalid floors or invalid theme selections', () => {
        // Arrange & Act
        const nanFloor = resolveLaplaceThemeIdForFloor(Number.NaN);
        const negativeFloor = resolveLaplaceThemeIdForFloor(-10);
        const undefinedSelection = getLaplaceTheme(undefined, 35);
        const invalidSelection = getLaplaceTheme('invalid_theme' as LaplaceThemeSelection, 50);

        // Assert
        expect(nanFloor).toBe('steampunk');
        expect(negativeFloor).toBe('steampunk');
        expect(undefinedSelection.id).toBe('dieselpunk');
        expect(invalidSelection.id).toBe('retro_future');
    });

    it('provides 9 distinct non-empty portrait assets and falls back safely to steampunk', () => {
        // Arrange
        const assets = LAPLACE_THEME_IDS.map((id) => LAPLACE_THEME_PORTRAITS[id]);

        // Act
        const uniqueAssets = new Set(assets);
        const fallback = getLaplaceThemePortrait('nonexistent' as LaplaceThemeId);

        // Assert
        expect(assets.every((src) => typeof src === 'string' && src.length > 0)).toBe(true);
        expect(uniqueAssets.size).toBe(LAPLACE_THEME_IDS.length);
        expect(fallback).toBe(LAPLACE_THEME_PORTRAITS.steampunk);
    });

    it('resolves canonical survivor/director portraits in auto steampunk and era portraits otherwise', () => {
        // Arrange & Act
        const autoSteamSurvivor = resolveLaplaceDisplayPortrait({
            stage: 'survivor',
            mood: 'neutral',
            themeSelection: 'auto',
            activeThemeId: 'steampunk',
        });
        const autoSteamDirector = resolveLaplaceDisplayPortrait({
            stage: 'director',
            mood: 'neutral',
            themeSelection: 'auto',
            activeThemeId: 'steampunk',
        });
        const autoDiesel = resolveLaplaceDisplayPortrait({
            stage: 'director',
            mood: 'happy',
            themeSelection: 'auto',
            activeThemeId: 'dieselpunk',
        });
        const manualSteam = resolveLaplaceDisplayPortrait({
            stage: 'survivor',
            mood: 'neutral',
            themeSelection: 'steampunk',
            activeThemeId: 'steampunk',
        });

        // Assert
        expect(autoSteamSurvivor).toBe(getLaplacePortrait('survivor', 'neutral'));
        expect(autoSteamDirector).toBe(getLaplacePortrait('director', 'neutral'));
        expect(autoDiesel).toBe(LAPLACE_THEME_MOOD_PORTRAITS.dieselpunk.happy);
        expect(manualSteam).toBe(LAPLACE_THEME_PORTRAITS.steampunk);
    });

    it('covers all 9 themes x 4 moods with 27 distinct neutral/happy/serious assets and safe fallbacks', () => {
        // Arrange
        const moods = ['neutral', 'happy', 'serious', 'surprised'] as const;
        const completedAssets: string[] = [];

        // Act & Assert
        for (const themeId of LAPLACE_THEME_IDS) {
            for (const mood of moods) {
                const src = LAPLACE_THEME_MOOD_PORTRAITS[themeId][mood];
                expect(typeof src).toBe('string');
                expect(src.length).toBeGreaterThan(0);
            }
            const neutral = getLaplaceThemePortrait(themeId, 'neutral');
            const happy = getLaplaceThemePortrait(themeId, 'happy');
            const serious = getLaplaceThemePortrait(themeId, 'serious');
            expect(happy).not.toBe(neutral);
            expect(serious).not.toBe(neutral);
            expect(serious).not.toBe(happy);
            completedAssets.push(neutral, happy, serious);
        }
        expect(new Set(completedAssets).size).toBe(27);
        expect(getLaplaceThemePortrait('cyberpunk', 'invalid' as any)).toBe(
            LAPLACE_THEME_PORTRAITS.cyberpunk
        );
        expect(getLaplaceThemePortrait('invalid' as LaplaceThemeId, 'happy')).toBe(
            LAPLACE_THEME_MOOD_PORTRAITS.steampunk.happy
        );
    });
});
