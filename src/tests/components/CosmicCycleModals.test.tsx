import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { GalaxyModal } from '../../components/modals/GalaxyModal';
import { StarForgeModal } from '../../components/modals/StarForgeModal';
import { computeCosmicCycleSummary } from '../../engine/cosmicCycle';
import { INITIAL_GALAXY } from '../../engine/galaxy';
import { INITIAL_SPACESHIP } from '../../engine/initialData';

describe('Cosmic Cycle Modals (Galaxy + StarForge)', () => {
    it('GalaxyModal exibe barra de buffs globais e abre a Forja Estelar', () => {
        // Arrange
        const ownedGalaxy = INITIAL_GALAXY.map((s, idx) => idx === 0 ? { ...s, isOwned: true } : s);
        const onOpenStarForge = vi.fn();
        const cosmicCycle = computeCosmicCycleSummary({ galaxy: ownedGalaxy });

        render(
            <GalaxyModal
                isOpen
                onClose={vi.fn()}
                galaxy={ownedGalaxy}
                onConquer={vi.fn()}
                partyPower={10000}
                starlightUpgrades={{}}
                spaceship={INITIAL_SPACESHIP}
                onUpgradeShip={vi.fn()}
                towerFloor={10}
                voidAscensions={0}
                onAscend={vi.fn()}
                onPreparePlanetaryRun={vi.fn()}
                cosmicCycle={cosmicCycle}
                onOpenStarForge={onOpenStarForge}
            />
        );

        // Assert
        const bar = screen.getByTestId('galaxy-buffs-bar');
        expect(bar).toHaveTextContent(/1\/18/);
        expect(bar).toHaveTextContent(/\+10%/);

        // Act
        fireEvent.click(screen.getByTestId('open-star-forge-btn'));

        // Assert
        expect(onOpenStarForge).toHaveBeenCalledTimes(1);
    });

    it('StarForgeModal exibe sinergia cósmica e refina minérios da frota conforme estoque', () => {
        // Arrange
        const ownedGalaxy = INITIAL_GALAXY.map((s, idx) => idx < 2 ? { ...s, isOwned: true } : s);
        const cosmicCycle = computeCosmicCycleSummary({ galaxy: ownedGalaxy });
        const onRefineSpaceOre = vi.fn();

        render(
            <StarForgeModal
                isOpen
                onClose={vi.fn()}
                starFragments={5}
                gold={10000}
                onCraft={vi.fn()}
                cosmicCycle={cosmicCycle}
                spaceOres={{ starlight_ore: 12, void_alloy: 1, astral_platinum: 0 }}
                onRefineSpaceOre={onRefineSpaceOre}
            />
        );

        // Assert
        expect(screen.getByTestId('star-forge-cosmic-synergy')).toHaveTextContent(/\+2 Qualidade/);
        const starlightBtn = screen.getByTestId('refine-ore-starlight_ore') as HTMLButtonElement;
        const voidAlloyBtn = screen.getByTestId('refine-ore-void_alloy') as HTMLButtonElement;
        expect(starlightBtn.disabled).toBe(false);
        expect(voidAlloyBtn.disabled).toBe(true);

        // Act
        fireEvent.click(starlightBtn);

        // Assert
        expect(onRefineSpaceOre).toHaveBeenCalledWith('starlight_ore');
    });
});
