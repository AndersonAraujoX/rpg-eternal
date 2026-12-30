import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { ProvisionsHubModal } from '../../components/modals/ProvisionsHubModal';

describe('ProvisionsHubModal', () => {
    it('renderiza as 4 abas e a barra de sinergia cruzada com contadores', () => {
        // Arrange
        render(
            <ProvisionsHubModal
                isOpen
                activeTab="tavern"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                summary={{ fishCount: 12, herbsCount: 7, activeDishesCount: 2, sedativeStock: 4 }}
                renderTab={(tab) => <div data-testid={`tab-content-${tab}`}>{tab}</div>}
            />
        );

        // Assert
        expect(screen.getByTestId('hub-tab-tavern')).toBeInTheDocument();
        expect(screen.getByTestId('hub-tab-fishing')).toBeInTheDocument();
        expect(screen.getByTestId('hub-tab-garden')).toBeInTheDocument();
        expect(screen.getByTestId('hub-tab-alchemy')).toBeInTheDocument();

        const synergyBar = screen.getByTestId('provisions-synergy-bar');
        expect(synergyBar).toHaveTextContent('Peixes: 12');
        expect(synergyBar).toHaveTextContent('Ervas: 7');
        expect(synergyBar).toHaveTextContent('Banquetes: 2');
        expect(synergyBar).toHaveTextContent('Sedativos SCP: 4');
        expect(screen.getByTestId('tab-content-tavern')).toBeInTheDocument();
    });

    it('navega entre abas via botões e chips de sinergia, abre Sítio-19 e fecha', () => {
        // Arrange
        const onSelectTab = vi.fn();
        const onOpenIndustry = vi.fn();
        const onClose = vi.fn();

        render(
            <ProvisionsHubModal
                isOpen
                activeTab="tavern"
                onSelectTab={onSelectTab}
                onClose={onClose}
                summary={{ fishCount: 3, herbsCount: 5, activeDishesCount: 1, sedativeStock: 2 }}
                onOpenIndustry={onOpenIndustry}
                renderTab={() => <div />}
            />
        );

        // Act
        fireEvent.click(screen.getByTestId('synergy-chip-fishing'));
        fireEvent.click(screen.getByTestId('hub-tab-garden'));
        fireEvent.click(screen.getByTestId('synergy-chip-alchemy'));
        fireEvent.click(screen.getByTestId('provisions-open-site19'));
        fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));

        // Assert
        expect(onSelectTab).toHaveBeenNthCalledWith(1, 'fishing');
        expect(onSelectTab).toHaveBeenNthCalledWith(2, 'garden');
        expect(onSelectTab).toHaveBeenNthCalledWith(3, 'alchemy');
        expect(onOpenIndustry).toHaveBeenCalledTimes(1);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('não renderiza nada quando isOpen é false', () => {
        // Arrange
        const { container } = render(
            <ProvisionsHubModal
                isOpen={false}
                activeTab="tavern"
                onSelectTab={vi.fn()}
                onClose={vi.fn()}
                summary={{ fishCount: 0, herbsCount: 0, activeDishesCount: 0, sedativeStock: 0 }}
                renderTab={() => <div>oculto</div>}
            />
        );

        // Assert
        expect(container.firstChild).toBeNull();
    });

    it('oculta abas e chips bloqueados no modo normal e exibe com cadeado no modo dev', () => {
        // Arrange
        const onSelectTab = vi.fn();
        const lockedTabs = {
            fishing: 'Requer Andar 35 na Torre.',
            alchemy: 'Requer Andar 50 na Torre.',
            garden: 'Requer Andar 65 na Torre.'
        };
        const { rerender } = render(
            <ProvisionsHubModal
                isOpen
                activeTab="tavern"
                onSelectTab={onSelectTab}
                onClose={vi.fn()}
                summary={{ fishCount: 0, herbsCount: 0, activeDishesCount: 0, sedativeStock: 0 }}
                lockedTabs={lockedTabs}
                showLockedSystems={false}
                renderTab={() => <div />}
            />
        );

        // Assert modo normal: abas e chips bloqueados não aparecem
        expect(screen.getByTestId('hub-tab-tavern')).toBeInTheDocument();
        expect(screen.queryByTestId('hub-tab-fishing')).toBeNull();
        expect(screen.queryByTestId('hub-tab-garden')).toBeNull();
        expect(screen.queryByTestId('hub-tab-alchemy')).toBeNull();
        expect(screen.queryByTestId('synergy-chip-fishing')).toBeNull();
        expect(screen.queryByTestId('synergy-chip-garden')).toBeNull();
        expect(screen.queryByTestId('synergy-chip-alchemy')).toBeNull();

        // Act: ativar modo dev
        rerender(
            <ProvisionsHubModal
                isOpen
                activeTab="tavern"
                onSelectTab={onSelectTab}
                onClose={vi.fn()}
                summary={{ fishCount: 0, herbsCount: 0, activeDishesCount: 0, sedativeStock: 0 }}
                lockedTabs={lockedTabs}
                showLockedSystems={true}
                renderTab={() => <div />}
            />
        );

        // Assert modo dev: abas e chips bloqueados estão desabilitados com motivo no title
        const fishingTab = screen.getByTestId('hub-tab-fishing') as HTMLButtonElement;
        const gardenTab = screen.getByTestId('hub-tab-garden') as HTMLButtonElement;
        const alchemyTab = screen.getByTestId('hub-tab-alchemy') as HTMLButtonElement;
        expect(fishingTab.disabled).toBe(true);
        expect(gardenTab.disabled).toBe(true);
        expect(alchemyTab.disabled).toBe(true);
        expect(fishingTab.title).toContain('Andar 35');
        expect(alchemyTab.title).toContain('Andar 50');
        expect(gardenTab.title).toContain('Andar 65');
        expect((screen.getByTestId('synergy-chip-fishing') as HTMLButtonElement).disabled).toBe(true);
        expect((screen.getByTestId('synergy-chip-garden') as HTMLButtonElement).disabled).toBe(true);
        expect((screen.getByTestId('synergy-chip-alchemy') as HTMLButtonElement).disabled).toBe(true);

        // Act: tentar clicar nas abas/chips bloqueados vs taverna liberada
        fireEvent.click(fishingTab);
        fireEvent.click(gardenTab);
        fireEvent.click(alchemyTab);
        fireEvent.click(screen.getByTestId('synergy-chip-fishing'));
        fireEvent.click(screen.getByTestId('hub-tab-tavern'));

        // Assert: apenas taverna foi chamada
        expect(onSelectTab).toHaveBeenCalledTimes(1);
        expect(onSelectTab).toHaveBeenCalledWith('tavern');
    });
});
