import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Header, resolveHeaderBadge, getHeaderKeysBadge } from '../../components/Header';
import type { Building } from '../../engine/types';

function makeBuilding(id: string, level: number): Building {
    return {
        id,
        name: id,
        description: '',
        level,
        cost: 0,
        effect: { type: 'gold', value: 0 },
    } as Building;
}

describe('Header Hub (AAA Pattern)', () => {
    const createBaseProps = (overrides: Record<string, any> = {}) => ({
        gold: 1000,
        souls: 50,
        divinity: 5,
        boss: { level: 20 } as any,
        tower: { floor: 25, maxFloor: 50, active: false } as any,
        keys: 0,
        voidMatter: 0,
        dungeonActive: false,
        voidActive: false,
        voidTimer: 0,
        isSoundOn: true,
        gameSpeed: 1,
        actions: {
            enterDungeon: vi.fn(),
            toggleSound: vi.fn(),
            setGameSpeed: vi.fn(),
            unlockOuterSpace: vi.fn(),
            triggerRebirth: vi.fn(),
        },
        resources: {} as any,
        guild: null,
        setShowJourney: vi.fn(),
        setShowStars: vi.fn(),
        setShowBestiary: vi.fn(),
        setShowHelp: vi.fn(),
        setShowLeaderboard: vi.fn(),
        setShowShop: vi.fn(),
        setShowTavern: vi.fn(),
        setShowInventory: vi.fn(),
        setShowStats: vi.fn(),
        setShowSettings: vi.fn(),
        setShowForge: vi.fn(),
        setShowTower: vi.fn(),
        setShowGuild: vi.fn(),
        setShowVoid: vi.fn(),
        setShowArena: vi.fn(),
        setShowQuests: vi.fn(),
        setShowRunes: vi.fn(),
        setShowAchievements: vi.fn(),
        setShowStarlight: vi.fn(),
        setShowGalaxy: vi.fn(),
        setShowBackrooms: vi.fn(),
        setShowTown: vi.fn(),
        setShowFishing: vi.fn(),
        setShowAlchemy: vi.fn(),
        setShowGarden: vi.fn(),
        setShowRiftModal: vi.fn(),
        setShowPetSpace: vi.fn(),
        setShowGuildWar: vi.fn(),
        setShowBossRush: vi.fn(),
        setShowWorldBoss: vi.fn(),
        setShowElementalResonance: vi.fn(),
        setShowVoidInfusion: vi.fn(),
        setShowRelicChamber: vi.fn(),
        setShowStarForge: vi.fn(),
        setShowPrestigeTree: vi.fn(),
        setShowDailyRewards: vi.fn(),
        setShowMuseum: vi.fn(),
        setShowCampfire: vi.fn(),
        setShowMarket: vi.fn(),
        setShowIndustry: vi.fn(),
        setShowOffices: vi.fn(),
        ...overrides,
    });

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should not contain the Roguelike button or stale dock hints in the header', () => {
        // Arrange
        const props = createBaseProps();

        // Act
        render(<Header {...props} />);

        // Assert
        expect(screen.queryByText(/roguelike/i)).toBeNull();
        expect(screen.queryByText(/dock/i)).toBeNull();
    });

    it('should render all 4 continuous tabs and navigate between them cleanly', () => {
        // Arrange
        const unlockedProps = createBaseProps({
            boss: { level: 160 } as any,
            tower: { floor: 225, maxFloor: 225, active: false } as any,
            voidAscensions: 3,
            outerSpaceUnlocked: true,
            riftsUnlocked: true,
            industryUnlocked: true,
            buildings: [
                makeBuilding('guild_hall', 1),
                makeBuilding('backrooms_manager', 1),
                makeBuilding('breeding_center', 1),
                makeBuilding('rune_sanctuary', 1),
                makeBuilding('industry', 1),
                makeBuilding('market_hall', 1),
            ],
        });

        // Act
        render(<Header {...unlockedProps} />);

        // Assert - Tab 1: Combate (default)
        expect(screen.getByTestId('header-tab-combat')).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByTestId('header-btn-tower')).toHaveTextContent('Torre 225');
        expect(screen.getByTestId('header-btn-dungeon')).toBeEnabled();
        expect(screen.getByTestId('header-btn-arena')).toBeEnabled();
        expect(screen.getByTestId('header-btn-boss_rush')).toBeEnabled();
        expect(screen.getByTestId('header-btn-world_boss')).toBeEnabled();
        expect(screen.getByTestId('header-btn-guild_war')).toBeEnabled();

        // Act - Tab 2: Build & Equipe
        fireEvent.click(screen.getByTestId('header-tab-build'));

        // Assert - Tab 2: Build & Equipe (Hubs principais)
        expect(screen.getByTestId('header-tab-build')).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByTestId('header-btn-inventory')).toBeEnabled();
        expect(screen.getByTestId('header-btn-tavern')).toHaveTextContent('Provisões');
        expect(screen.getByTestId('header-btn-forge')).toHaveTextContent('Poder');
        expect(screen.getByTestId('header-btn-pet_space')).toHaveTextContent('Pets');
        expect(screen.queryByTestId('header-btn-runes')).toBeNull();
        expect(screen.queryByTestId('header-btn-alchemy')).toBeNull();
        expect(screen.queryByTestId('header-btn-elemental_resonance')).toBeNull();
        expect(screen.queryByTestId('header-btn-relic_chamber')).toBeNull();
        expect(screen.queryByTestId('header-btn-class_mastery')).toBeNull();

        // Act - Tab 3: Império & Economia
        fireEvent.click(screen.getByTestId('header-tab-empire'));

        // Assert
        expect(screen.getByTestId('header-tab-empire')).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByTestId('header-btn-town')).toBeEnabled();
        expect(screen.getByTestId('header-btn-offices')).toBeEnabled();
        expect(screen.getByTestId('header-btn-guild')).toBeEnabled();
        expect(screen.getByTestId('header-btn-market')).toBeEnabled();
        expect(screen.getByTestId('header-btn-industry')).toBeEnabled();
        expect(screen.getByTestId('header-btn-journal')).toBeEnabled();
        expect(screen.getByTestId('header-btn-codex')).toBeEnabled();
        expect(screen.queryByTestId('header-btn-fishing')).toBeNull();
        expect(screen.queryByTestId('header-btn-garden')).toBeNull();
        expect(screen.queryByTestId('header-btn-museum')).toBeNull();
        expect(screen.queryByTestId('header-btn-bestiary')).toBeNull();

        fireEvent.click(screen.getByTestId('header-btn-market'));
        expect(unlockedProps.setShowMarket).toHaveBeenCalledWith(true);
        fireEvent.click(screen.getByTestId('header-btn-industry'));
        expect(unlockedProps.setShowIndustry).toHaveBeenCalledWith(true);

        // Act - Tab 4: Anômalo & Cósmico
        fireEvent.click(screen.getByTestId('header-tab-cosmic'));

        // Assert
        expect(screen.getByTestId('header-tab-cosmic')).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByTestId('header-btn-backrooms')).toBeEnabled();
        expect(screen.getByTestId('header-btn-rifts')).toBeEnabled();
        expect(screen.getByTestId('header-btn-galaxy')).toBeEnabled();
        expect(screen.getByTestId('header-btn-star_forge')).toBeEnabled();
        expect(screen.queryByTestId('header-btn-starlight')).toBeNull();
        expect(screen.queryByTestId('header-btn-void_infusion')).toBeNull();
        expect(screen.getByTestId('header-btn-prestige')).toHaveTextContent('Eternidade');
    });

    it('should display pendingBadges on both the tab and the matching action button', () => {
        // Arrange
        const props = createBaseProps({
            boss: { level: 30 } as any,
            tower: { floor: 70, maxFloor: 70, active: false } as any,
            outerSpaceUnlocked: true,
            buildings: [makeBuilding('backrooms_manager', 1)],
            pendingBadges: {
                garden: 3,
                galaxy: 150,
                scp: true,
                arena: 1,
            },
        });

        // Act
        render(<Header {...props} />);

        // Assert - Tab badges visible across tabs immediately
        expect(screen.getByTestId('header-tab-badge-combat')).toHaveTextContent('1');
        expect(screen.getByTestId('header-tab-badge-empire')).toHaveTextContent('3');
        expect(screen.getByTestId('header-tab-badge-cosmic')).toHaveTextContent('99+');
        expect(screen.getByTestId('header-badge-arena')).toHaveTextContent('1');

        // Act - Switch to Empire and verify garden badge bubbles into offices button
        fireEvent.click(screen.getByTestId('header-tab-empire'));
        // Assert
        expect(screen.getByTestId('header-badge-offices')).toHaveTextContent('3');

        // Act - Switch to Cosmic and verify capped numeric badge on galaxy
        fireEvent.click(screen.getByTestId('header-tab-cosmic'));
        // Assert
        expect(screen.getByTestId('header-badge-galaxy')).toHaveTextContent('99+');
    });

    it('should hide locked buttons by default when showLockedSystems is false', () => {
        // Arrange
        const props = createBaseProps({
            boss: { level: 1 } as any,
            tower: { floor: 1, maxFloor: 1, active: false } as any,
            voidAscensions: 0,
            outerSpaceUnlocked: false,
            buildings: [],
        });

        // Act
        render(<Header {...props} />);

        // Assert - Combate locked buttons are hidden
        expect(screen.getByTestId('header-btn-tower')).toBeEnabled();
        expect(screen.queryByTestId('header-btn-arena')).toBeNull();
        expect(screen.queryByTestId('header-btn-world_boss')).toBeNull();

        // Assert - Build locked buttons are hidden
        fireEvent.click(screen.getByTestId('header-tab-build'));
        expect(screen.getByTestId('header-btn-tavern')).toBeEnabled();
        expect(screen.queryByTestId('header-btn-runes')).toBeNull();
        expect(screen.queryByTestId('header-btn-alchemy')).toBeNull();

        // Assert - Cosmic locked buttons are hidden
        fireEvent.click(screen.getByTestId('header-tab-cosmic'));
        expect(screen.queryByTestId('header-btn-backrooms')).toBeNull();
        expect(screen.queryByTestId('header-btn-galaxy')).toBeNull();
    });

    it('should show clear locked tooltip and block clicks via shortcutGuard when showLockedSystems is true', () => {
        // Arrange
        const props = createBaseProps({
            boss: { level: 1 } as any,
            tower: { floor: 1, maxFloor: 1, active: false } as any,
            voidAscensions: 0,
            outerSpaceUnlocked: false,
            showLockedSystems: true,
            buildings: [],
            pendingBadges: {
                world_boss: 2,
            },
        });

        // Act
        render(<Header {...props} />);

        // Assert - Combate locked destinations
        const worldBossBtn = screen.getByTestId('header-btn-world_boss');
        expect(worldBossBtn).toBeDisabled();
        expect(worldBossBtn).toHaveAttribute('aria-disabled', 'true');
        expect(worldBossBtn).toHaveAttribute('data-locked', 'true');
        expect(worldBossBtn).toHaveAttribute('title', 'Bloqueado: Requer Chefe Nível 150.');
        expect(screen.queryByTestId('header-badge-world_boss')).toBeNull();

        fireEvent.click(worldBossBtn);
        expect(props.setShowWorldBoss).not.toHaveBeenCalled();

        // Act - Build locked destinations (tab itself is navigable at level 1)
        fireEvent.click(screen.getByTestId('header-tab-build'));
        const petsBtn = screen.getByTestId('header-btn-pet_space');
        expect(petsBtn).toBeDisabled();
        expect(petsBtn).toHaveAttribute('title', 'Bloqueado: Requer Centro de Criação na Vila.');
    });

    it('should remain backward compatible when pendingBadges and optional setters are omitted', () => {
        // Arrange
        const minimalProps = createBaseProps({
            pendingBadges: undefined,
            setShowMarket: undefined,
            setShowIndustry: undefined,
        });

        // Act
        render(<Header {...minimalProps} />);
        fireEvent.click(screen.getByTestId('header-tab-empire'));

        // Assert
        expect(screen.queryByTestId('header-tab-badge-combat')).toBeNull();
        expect(screen.queryByTestId('header-tab-badge-empire')).toBeNull();
        expect(screen.queryByTestId('header-btn-market')).toBeNull();
        expect(screen.queryByTestId('header-btn-industry')).toBeNull();
        expect(screen.getByTestId('header-btn-journal')).toBeEnabled();
        expect(screen.getByTestId('header-btn-codex')).toBeEnabled();
    });

    it('should ignore non-positive, false, and NaN badge values cleanly', () => {
        // Arrange & Act & Assert
        expect(resolveHeaderBadge(undefined)).toEqual({ active: false, count: null });
        expect(resolveHeaderBadge(false)).toEqual({ active: false, count: null });
        expect(resolveHeaderBadge(0)).toEqual({ active: false, count: null });
        expect(resolveHeaderBadge(-5)).toEqual({ active: false, count: null });
        expect(resolveHeaderBadge(Number.NaN)).toEqual({ active: false, count: null });
        expect(resolveHeaderBadge(true)).toEqual({ active: true, count: null });
        expect(resolveHeaderBadge(4.9)).toEqual({ active: true, count: 4 });
        expect(getHeaderKeysBadge(['a', 'b'], { a: 0, b: Number.NaN })).toEqual({ active: false, count: null });
        expect(getHeaderKeysBadge(['a', 'b'], { a: true, b: 2 })).toEqual({ active: true, count: 2 });
    });
});
