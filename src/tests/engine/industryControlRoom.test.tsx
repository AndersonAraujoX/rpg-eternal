import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FactoryColumns } from '../../components/industry/FactoryColumns';
import { LineCard } from '../../components/industry/LineCard';
import { PowerGridMeter } from '../../components/industry/PowerGridMeter';
import { RECIPES, simulateIndustryTick, type MachineNode } from '../../engine/industry';
import { buildFactoryColumns, getLineFlow } from '../../engine/industryZones';
import { TAGGED_ITEMS, getItemTag } from '../../engine/itemTags';

const line = (id: string, machineId: string, recipeId: string, count = 1, extra: Partial<MachineNode> = {}): MachineNode =>
    ({ id, machineId, recipeId, count, ...extra });

describe('Etiquetas técnicas', () => {
    it('são curtas, únicas e nunca vazias', () => {
        const tags = TAGGED_ITEMS.map(id => getItemTag(id));
        expect(new Set(tags).size).toBe(tags.length);
        tags.forEach(tag => expect(tag).toMatch(/^[A-Za-zÇ0-9-]{1,6}$/));
        expect(getItemTag('novo', 'Novo Item')).toBe('NOVO');
    });
});

describe('Medidor da rede', () => {
    it('mostra a carga e fica sem avisos quando tudo vai bem', () => {
        render(<PowerGridMeter generated={1000} consumed={250} efficiency={1} smog={40} />);
        expect(screen.getByTestId('power-grid')).toHaveTextContent('250 / 1.000 MW');
        expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '25');
        expect(screen.queryByTestId('grid-alert')).toBeNull();
    });

    it('avisa a falta de energia e o ar que atrasa a fábrica', () => {
        render(<PowerGridMeter generated={100} consumed={400} efficiency={0.25} smog={90} />);
        expect(screen.getByTestId('power-grid-fill')).toHaveStyle({ width: '100%' });
        expect(screen.getByTestId('grid-alert')).toHaveTextContent('Falta energia: máquinas a 25%');
        expect(screen.getByTestId('grid-alert')).toHaveTextContent('Ar tóxico: -20% de ritmo');
    });

    it.each([[0, 0, 1, 'Rede desligada'], [0, 50, 0, 'Sem geração']])('sem geradores (%d/%d)', (generated, consumed, efficiency, text) => {
        render(<PowerGridMeter generated={generated} consumed={consumed} efficiency={efficiency} smog={0} />);
        expect(screen.getByTestId('power-grid')).toHaveTextContent(text);
    });
});

describe('Modo Fluxo', () => {
    const nodes = [
        line('m', 'burner_miner', 'mine_iron'), line('f', 'stone_furnace', 'smelt_iron', 4), line('p', 'solar_panel', 'gen_solar', 2),
        line('g', 'assembler_1', 'craft_gear'), line('s', 'assembler_1', 'craft_science_red')
    ];
    const { lineStatus } = simulateIndustryTick(nodes, {}, 1);
    const context = { nodes, lineStatus, inventory: {}, arsenal: { enabled: ['ammo' as const], running: [] } };

    it('separa em extração, refino, montagem e saída', () => {
        const { zones } = buildFactoryColumns(context);
        const ids = zones.map(z => z.stages.map(s => s.id));
        expect(ids[0]).toEqual(['mine_iron']);
        expect(ids[1]).toEqual(expect.arrayContaining(['smelt_iron', 'stock:copper_ingot']));
        expect(ids[2]).toEqual(expect.arrayContaining(['craft_gear', 'stock:overcharged_ammo']));
        expect(ids[3]).toEqual(expect.arrayContaining(['craft_science_red', 'arsenal:ammo']));
    });

    it('nenhum cartão se perde, com qualquer receita', () => {
        const all = RECIPES.map(r => line(r.id, 'assembler_1', r.id));
        const { flow, zones } = buildFactoryColumns({ nodes: all, lineStatus: {}, inventory: {} });
        expect(zones.flatMap(z => z.stages)).toHaveLength(flow.stages.length);
    });

    it('marca o gargalo em vermelho e oferece a correção', () => {
        const onFix = vi.fn();
        render(<FactoryColumns {...context} gold={1e6} onFix={onFix} getFix={() => ({ kind: 'expand', nodeId: 'm', count: 2, cost: 500, label: 'Ampliar Minério de Ferro' })} />);
        expect(screen.getByTestId('flow-stage-mine_iron')).toHaveAttribute('data-signal', 'full');
        expect(screen.getByTestId('flow-stage-craft_science_red')).toHaveAttribute('data-signal', 'bottleneck');
        fireEvent.click(screen.getByTestId('flow-stage-smelt_iron'));
        expect(screen.getByTestId('flow-stage-arsenal:ammo')).toHaveClass('opacity-30');
        fireEvent.click(within(screen.getByTestId('flow-detail')).getByRole('button'));
        expect(onFix).toHaveBeenCalledTimes(1);
    });
});

describe('Cartão de linha', () => {
    it('a produção por segundo bate com a simulação, com nível e módulos', () => {
        const node = line('a', 'assembler_1', 'craft_gear', 3, { tier: 2, modules: ['productivity_module_1', 'speed_module_1'] });
        const power = line('p', 'solar_panel', 'gen_solar', 20);
        const { newInventory } = simulateIndustryTick([power, node], { iron_ingot: 1000 }, 1);
        const { inputs, outputs } = getLineFlow(node);
        expect(newInventory.iron_gear).toBeCloseTo(outputs[0].perSecond);
        expect(1000 - newInventory.iron_ingot).toBeCloseTo(inputs[0].perSecond);
    });

    const setup = (props: Partial<React.ComponentProps<typeof LineCard>> = {}) => {
        const actions = { onFix: vi.fn(), onExpand: vi.fn(), onShrink: vi.fn(), onRemove: vi.fn(), onRecipe: vi.fn() };
        render(
            <LineCard node={line('g', 'assembler_1', 'craft_gear', 2)} status={{ rate: 0.5, reason: 'input', itemId: 'iron_ingot', have: 1, need: 2 }}
                fix={{ kind: 'expand', nodeId: 'f', count: 2, cost: 900, label: 'Ampliar Placa de Ferro' }} gold={5000} expandPrice={2500} locked={false}
                recipes={RECIPES.filter(r => r.machineType === 'assembler')} {...actions} {...props}>
                <p>Módulos aqui</p>
            </LineCard>
        );
        return actions;
    };

    it('fechado mostra o essencial e já corrige o gargalo', () => {
        const actions = setup();
        expect(screen.getByText('Engrenagem de Ferro ×2')).toBeInTheDocument();
        expect(screen.getByTestId('line-flow')).toHaveTextContent('0,5/s');
        expect(screen.queryByTestId('line-details')).toBeNull();
        fireEvent.click(screen.getByText(/Ampliar Placa de Ferro/));
        fireEvent.click(screen.getByLabelText(/Mais 1 máquina/));
        fireEvent.click(screen.getByLabelText(/Retirar 1 máquina/));
        expect([actions.onFix, actions.onExpand, actions.onShrink].map(f => f.mock.calls.length)).toEqual([1, 1, 1]);
    });

    it('aberto troca a receita, mostra os módulos e remove a linha', () => {
        const actions = setup();
        fireEvent.click(screen.getByText('Engrenagem de Ferro ×2'));
        expect(screen.getByText('Módulos aqui')).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText('Receita'), { target: { value: 'craft_wire' } });
        expect(actions.onRecipe).toHaveBeenCalledWith('craft_wire');
        fireEvent.click(screen.getByText('Remover linha'));
        expect(actions.onRemove).toHaveBeenCalledTimes(1);
    });

    it('não deixa zerar a linha, nem ampliar sem ouro; sem receita, pede uma', () => {
        setup({ node: line('x', 'assembler_1', '', 1), status: { rate: 0, reason: 'stopped' }, fix: null, gold: 0 });
        expect(screen.getByLabelText(/Retirar 1 máquina/)).toBeDisabled();
        expect(screen.getByLabelText(/Mais 1 máquina/)).toBeDisabled();
        fireEvent.click(screen.getByText('Escolha uma receita'));
        expect(screen.getByTestId('line-details')).toBeInTheDocument();
    });
});
