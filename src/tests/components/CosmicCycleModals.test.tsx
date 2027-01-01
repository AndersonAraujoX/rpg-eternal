import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { GalaxyModal } from '../../components/modals/GalaxyModal';
import { StarForgePanel } from '../../components/galaxy/StarForgePanel';
import { computeCosmicCycleSummary } from '../../engine/cosmicCycle';
import { INITIAL_GALAXY } from '../../engine/galaxy';
import { INITIAL_SPACESHIP } from '../../engine/initialData';

describe('Cosmic Cycle Modals (Galáxia + Forja Estelar)', () => {
    it('GalaxyModal exibe barra de buffs globais e abre a Forja Estelar', () => {
        // Arrange
        const ownedGalaxy = INITIAL_GALAXY.map((s, idx) => idx === 0 ? { ...s, isOwned: true } : s);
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
                cosmicCycle={cosmicCycle}
                starForge={{ starFragments: 300, gold: 3_000_000, onCraft: vi.fn() }}
            />
        );

        // Assert
        const bar = screen.getByTestId('galaxy-buffs-bar');
        expect(bar).toHaveTextContent(/1\/18/);
        expect(bar).toHaveTextContent(/\+10%/);

        // Act
        fireEvent.click(screen.getByTestId('galaxy-tab-forge'));

        // Assert
        expect(screen.getByTestId('star-forge-panel')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'ACENDER A FORJA' })).toBeEnabled();
    });

    it('StarForgePanel exibe sinergia cósmica e refina minérios da frota conforme estoque', () => {
        // Arrange
        const ownedGalaxy = INITIAL_GALAXY.map((s, idx) => idx < 2 ? { ...s, isOwned: true } : s);
        const cosmicCycle = computeCosmicCycleSummary({ galaxy: ownedGalaxy });
        const onRefineSpaceOre = vi.fn();

        render(
            <StarForgePanel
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

    it('a forja cobra o preço do endgame e o item acompanha o nível de quem forja', () => {
        const onCraft = vi.fn();
        const forge = (playerLevel: number) => {
            const { unmount } = render(<StarForgePanel starFragments={250} gold={2_500_000} playerLevel={playerLevel} onCraft={onCraft} />);
            fireEvent.click(screen.getByRole('button', { name: 'ACENDER A FORJA' }));
            const hammer = screen.getByTestId('star-forge-panel').querySelector('button')!;
            [1, 2, 3].forEach(() => fireEvent.click(hammer));
            expect(screen.getByText('Forjado com Sucesso')).toBeInTheDocument();
            unmount();
            return onCraft.mock.lastCall!;
        };
        const [item, gold, fragments] = forge(300);
        expect([gold, fragments]).toEqual([2_500_000, 250]);
        expect(item.value).toBeGreaterThanOrEqual(300);
        expect(forge(1)[0].value).toBeLessThan(101);

        render(<StarForgePanel starFragments={249} gold={2_500_000} onCraft={onCraft} />);
        expect(screen.getByRole('button', { name: 'ACENDER A FORJA' })).toBeDisabled();
    });
});
