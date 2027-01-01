import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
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
        unlockedTechs: [],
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
    it('consolida as abas principais em Fábrica, Pesquisa & Foguete e o atalho do Sítio-19', () => {
        // Arrange & Act
        renderIndustryModal();

        // Assert
        expect(screen.getByRole('button', { name: /Fábrica/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Pesquisa & Foguete/i })).toBeInTheDocument();
        expect(screen.getByTestId('industry-scp-tab-btn')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /Energia & Matriz/i })).toBeNull();
        expect(screen.queryByRole('button', { name: /Estoque & Métricas/i })).toBeNull();
    });

    it('permite montar uma Linha Pronta em 1 clique e bloqueia blueprint sem pesquisa M.E.G.', () => {
        // Arrange
        const { buyMachine, addNode } = renderIndustryModal();
        const miningBtn = screen.getByTestId('deploy-blueprint-bp_mining_basics') as HTMLButtonElement;
        const smeltBtn = screen.getByTestId('deploy-blueprint-bp_iron_copper_smelt') as HTMLButtonElement;

        // Assert initial locks
        expect(miningBtn.disabled).toBe(false);
        expect(smeltBtn.disabled).toBe(true);

        // Act
        fireEvent.click(miningBtn);

        // Assert
        expect(buyMachine).toHaveBeenCalledWith(1500, expect.any(Function));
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

    it('abre o drawer de Geradores pelo cabeçalho e recolhe/expande o Modo Avançado', () => {
        // Arrange
        renderIndustryModal();
        expect(screen.queryByTestId('industry-power-drawer')).toBeNull();
        expect(screen.getByTestId('buy-machine-burner_miner')).toBeInTheDocument();

        // Act: abrir geradores
        fireEvent.click(screen.getByTestId('toggle-power-drawer'));

        // Assert
        expect(screen.getByTestId('industry-power-drawer')).toBeInTheDocument();
        expect(screen.getByTestId('buy-machine-water_wheel')).toBeInTheDocument();

        // Act: recolher modo avançado
        fireEvent.click(screen.getByTestId('toggle-advanced-mode'));

        // Assert
        expect(screen.queryByTestId('buy-machine-burner_miner')).toBeNull();
        expect(screen.getByText(/Expandir Modo Avançado/i)).toBeInTheDocument();
    });

    it('exibe sub-abas de Árvore Tecnológica e Silo de Foguete dentro de Pesquisa & Foguete', () => {
        // Arrange
        renderIndustryModal();

        // Act
        fireEvent.click(screen.getByRole('button', { name: /Pesquisa & Foguete/i }));
        expect(screen.getByTestId('toggle-future-techs')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /Silo de Foguete/i }));

        // Assert
        expect(screen.getByText(/SILO DE LANÇAMENTO ORBITAL/i)).toBeInTheDocument();
    });
});
