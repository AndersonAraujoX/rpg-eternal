import { describe, it, expect, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import React, { type ComponentProps } from 'react';
import { IndustryModal } from '../../components/modals/IndustryModal';
import { INDUSTRY_ITEMS } from '../../engine/industry';

const renderIndustryModal = (
    props: Partial<ComponentProps<typeof IndustryModal>> = {},
    stateOverrides: Record<string, unknown> = {}
) => {
    const buyMachine = vi.fn((_cost: number, execute: () => void) => execute());
    const addNode = vi.fn();
    const industryState = {
        inventory: {},
        nodes: [],
        era: 0,
        metrics: {
            powerGenerated: 0,
            powerConsumed: 0,
            powerEfficiency: 1,
            flowPerSecond: {},
            labsActiveCount: 0
        },
        addNode,
        removeNode: vi.fn(),
        updateNode: vi.fn(),
        startResearch: vi.fn(),
        buildRocketPart: vi.fn(),
        launchRocket: vi.fn(() => false),
        setBeltTier: vi.fn(),
        setInserterTier: vi.fn(),
        ...stateOverrides
    } as unknown as ComponentProps<typeof IndustryModal>['industryState'];

    render(
        <IndustryModal
            isOpen
            onClose={vi.fn()}
            industryState={industryState}
            gold={100000}
            buyMachine={buyMachine}
            backroomsUnlockedTechs={[]}
            {...props}
        />
    );

    return { buyMachine, addNode };
};

describe('IndustryModal - Redesign (A + B + C)', () => {
    it('consolida as abas principais em Fábrica, Foguete e o atalho do Sítio-19', () => {
        // Arrange & Act
        renderIndustryModal();

        // Assert
        expect(screen.getByRole('button', { name: /Fábrica/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Foguete' })).toBeInTheDocument();
        expect(screen.getByTestId('industry-scp-tab-btn')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /Energia & Matriz/i })).toBeNull();
        expect(screen.queryByRole('button', { name: /Estoque & Métricas/i })).toBeNull();
    });

    it('permite montar uma Linha Pronta em 1 clique e bloqueia a de uma era futura', () => {
        // Arrange
        const { buyMachine, addNode } = renderIndustryModal();
        const miningBtn = screen.getByTestId('deploy-blueprint-bp_mining_basics') as HTMLButtonElement;
        const steamBtn = screen.getByTestId('deploy-blueprint-bp_steam_science') as HTMLButtonElement;

        // Assert initial locks
        expect(miningBtn.disabled).toBe(false);
        expect(steamBtn.disabled).toBe(true);

        // Act
        fireEvent.click(miningBtn);

        // Assert
        expect(buyMachine).toHaveBeenCalledWith(75_000, expect.any(Function));
        expect(addNode).toHaveBeenCalledTimes(3);
        expect(addNode).toHaveBeenCalledWith('burner_miner', 'mine_iron');
        expect(addNode).toHaveBeenCalledWith('burner_miner', 'mine_copper');
        expect(addNode).toHaveBeenCalledWith('burner_miner', 'mine_coal');
    });

    it('alterna entre Estoque Ativo e Catálogo Completo de itens', () => {
        // Arrange
        renderIndustryModal({}, { inventory: { iron_ore: 25 } });

        // Assert active-only default
        expect(screen.getByText(/\(1 \/ 72 itens\)|\(1 \//)).toBeInTheDocument();

        // Act
        fireEvent.click(screen.getByTestId('toggle-full-inventory'));

        // Assert full catalog
        expect(screen.getByText(`(${INDUSTRY_ITEMS.length} / ${INDUSTRY_ITEMS.length} itens)`)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Todos os Itens/i })).toBeInTheDocument();
    });

    it('abre o drawer de Geradores pelo cabeçalho e recolhe a compra de máquinas', () => {
        // Arrange
        renderIndustryModal();
        expect(screen.queryByTestId('industry-power-drawer')).toBeNull();
        expect(screen.getByTestId('buy-machine-burner_miner')).toBeInTheDocument();

        // Act: abrir geradores
        fireEvent.click(screen.getByTestId('toggle-power-drawer'));

        // Assert
        expect(screen.getByTestId('industry-power-drawer')).toBeInTheDocument();
        expect(screen.getByTestId('buy-machine-steam_engine')).toBeInTheDocument();

        // Act: recolher a compra avulsa
        fireEvent.click(screen.getByTestId('toggle-advanced-mode'));

        // Assert
        expect(screen.queryByTestId('buy-machine-burner_miner')).toBeNull();
        expect(screen.getByTestId('toggle-advanced-mode')).toHaveTextContent('Expandir');
    });

    it('a aba Foguete traz o silo e a pesquisa espacial, sem sub-abas', () => {
        // Arrange
        renderIndustryModal({}, { era: 4, spaceProductivityLevel: 2, spaceProgress: 300 });

        // Act
        fireEvent.click(screen.getByRole('button', { name: 'Foguete' }));

        // Assert
        expect(screen.getByText(/SILO DE LANÇAMENTO ORBITAL/i)).toBeInTheDocument();
        expect(screen.getByTestId('space-research')).toHaveTextContent('300 / 1.500 pontos');
    });

    it('o projeto de era mostra a cota, entrega o estoque e só avança com cota e planta', () => {
        // Arrange
        const deliverQuota = vi.fn();
        const advanceToNextEra = vi.fn();
        const state = { inventory: { iron_ingot: 50 }, deliverQuota, advanceToNextEra, tickSpeed: 2, metrics: {
            powerGenerated: 0, powerConsumed: 0, powerEfficiency: 1, flowPerSecond: { iron_ingot: 0.5 }, labsActiveCount: 0
        } };
        renderIndustryModal({}, state);

        // Assert: 150 placas a 0,5/s numa fábrica a 2×
        expect(screen.getByTestId('quota-iron_ingot')).toHaveTextContent('Faltam 2m 30s no ritmo atual');
        expect(screen.getByTestId('quota-iron_gear')).toHaveTextContent('Parado — sem produção');
        expect(screen.getByTestId('era-advance')).toBeDisabled();
        expect(screen.getByTestId('era-project')).toHaveTextContent('Falta a planta');
        fireEvent.click(screen.getByTestId('era-deliver'));
        expect(deliverQuota).toHaveBeenCalledTimes(1);
        cleanup();

        // Act
        renderIndustryModal({ backroomsUnlockedTechs: ['steam_engine'] }, { ...state, quotaDelivered: { iron_ingot: 200, iron_gear: 100 } });
        fireEvent.click(screen.getByRole('button', { name: 'Avançar para Era do Vapor' }));
        expect(advanceToNextEra).toHaveBeenCalledWith(1);
    });
});
