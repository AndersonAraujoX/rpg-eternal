import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MarketModal } from '../../components/modals/MarketModal';
import { INITIAL_COMPANIES, createInitialPortfolio } from '../../engine/marketStockExchange';

const makeFusionLoopsStub = (overrides: Record<string, any> = {}) => ({
    state: {
        companies: [INITIAL_COMPANIES[0]],
        portfolio: {
            ...createInitialPortfolio(0),
            holdings: {},
            totalDividendsEarned: 12500,
        },
        spaceOres: {},
        contractPurchases: {},
    },
    tradeShares: vi.fn(),
    sellSpaceOre: vi.fn(),
    sellSurplus: vi.fn(),
    executeContract: vi.fn(),
    contractResetSecondsLeft: 420,
    ...overrides,
});

describe('MarketModal Late-Game UI (AAA)', () => {
    it('shows Market Hall badge and discounted black market item price', () => {
        // Arrange
        const buyItem = vi.fn();
        const fusion = makeFusionLoopsStub();

        // Act
        render(
            <MarketModal
                isOpen
                onClose={vi.fn()}
                stock={[
                    {
                        id: 'item_1',
                        name: 'Relíquia',
                        description: 'Teste',
                        cost: 1000,
                        currency: 'gold',
                        emoji: '📦',
                        stock: 1,
                        type: 'artifact',
                    } as any,
                ]}
                buyItem={buyItem}
                gold={5000}
                divinity={0}
                voidMatter={0}
                timer={120}
                resources={{} as any}
                sellOre={vi.fn()}
                fusionLoops={fusion as any}
                marketHallLevel={4}
            />
        );

        // Assert
        expect(screen.getByTestId('market-hall-badge')).toHaveTextContent('Mercado Central Nv. 4');
        expect(screen.getByTestId('market-hall-badge')).toHaveTextContent('-10% Compra');
        expect(screen.getByText(/900 Ouro/)).toBeInTheDocument();
    });

    it('buys maximum affordable shares via the MÁX button on the Stock Exchange tab', () => {
        // Arrange
        const tradeShares = vi.fn();
        const company = { ...INITIAL_COMPANIES[0], currentPrice: 100 };
        const fusion = makeFusionLoopsStub({
            state: {
                companies: [company],
                portfolio: { ...createInitialPortfolio(0), totalDividendsEarned: 500 },
                spaceOres: {},
                contractPurchases: {},
            },
            tradeShares,
        });

        render(
            <MarketModal
                isOpen
                onClose={vi.fn()}
                stock={[]}
                buyItem={vi.fn()}
                gold={750}
                divinity={0}
                voidMatter={0}
                timer={60}
                resources={{} as any}
                sellOre={vi.fn()}
                fusionLoops={fusion as any}
                marketHallLevel={2}
            />
        );

        // Act
        fireEvent.click(screen.getByRole('button', { name: 'Bolsa & Excedentes' }));
        fireEvent.click(screen.getByRole('button', { name: 'MÁX (7)' }));

        // Assert
        expect(tradeShares).toHaveBeenCalledWith(company.id, 7);
        expect(screen.getByText(/Dividendos recebidos:/)).toBeInTheDocument();
    });

    it('renders late-game arbitrage contracts tab, locks high-tier contracts, and executes unlocked ones', () => {
        // Arrange
        const executeContract = vi.fn();
        const fusion = makeFusionLoopsStub({ executeContract });

        render(
            <MarketModal
                isOpen
                onClose={vi.fn()}
                stock={[]}
                buyItem={vi.fn()}
                gold={1_000_000}
                divinity={0}
                voidMatter={0}
                timer={60}
                resources={{} as any}
                sellOre={vi.fn()}
                fusionLoops={fusion as any}
                marketHallLevel={2}
            />
        );

        // Act
        fireEvent.click(screen.getByRole('button', { name: 'Contratos' }));
        const soulsCard = screen.getByTestId('arbitrage-contract_souls');
        const voidCard = screen.getByTestId('arbitrage-contract_void_matter');

        fireEvent.click(soulsCard.querySelector('button')!);

        // Assert
        expect(executeContract).toHaveBeenCalledWith('contract_souls');
        expect(voidCard.querySelector('button')).toBeDisabled();
        expect(voidCard).toHaveTextContent('Requer Mercado Central Nv. 5');
    });

    it('shows locked M.E.G. goods preview and gates contracts by researched M.E.G. tech', () => {
        // Arrange
        const fusion = makeFusionLoopsStub();
        render(
            <MarketModal
                isOpen
                onClose={vi.fn()}
                stock={[]}
                buyItem={vi.fn()}
                gold={100_000_000}
                divinity={0}
                voidMatter={0}
                timer={60}
                resources={{} as any}
                sellOre={vi.fn()}
                fusionLoops={fusion as any}
                marketHallLevel={5}
                unlockedMegTechs={['cosmic_radar']}
            />
        );

        // Assert - Locked M.E.G. goods preview on main tab
        expect(screen.getByTestId('market-meg-locked-section')).toBeInTheDocument();
        expect(screen.getByTestId('market-locked-void_potion')).toHaveTextContent('Destilação Alquímica');

        // Act - Switch to Contracts tab
        fireEvent.click(screen.getByRole('button', { name: 'Contratos' }));
        const cosmicDustCard = screen.getByTestId('arbitrage-contract_cosmic_dust');
        const voidCard = screen.getByTestId('arbitrage-contract_void_matter');

        // Assert - cosmic_radar unlocks cosmic dust contract, while void matter still awaits portal tech
        expect(cosmicDustCard.querySelector('button')).toBeEnabled();
        expect(voidCard.querySelector('button')).toBeDisabled();
        expect(voidCard).toHaveTextContent('Requer M.E.G.: Portal do Vazio Estelar');
    });
});
