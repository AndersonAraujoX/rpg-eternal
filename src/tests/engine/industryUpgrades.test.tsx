import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import React, { type ComponentProps } from 'react';
import {
    INDUSTRY_ITEMS, INDUSTRY_MODULES, MACHINES, SPACE_TECH, getLineEffects, getMachinePrice, getUpgradePrice, mergeLines,
    simulateIndustryTick, type MachineNode
} from '../../engine/industry';
import { INDUSTRY_BLUEPRINTS, calculateBlueprintCost } from '../../engine/industryBlueprints';
import { getLineFix } from '../../engine/industryDiagnosis';
import { IndustryModal } from '../../components/modals/IndustryModal';
import { useIndustry } from '../../hooks/useIndustry';

const line = (id: string, machineId: string, recipeId: string, over: Partial<MachineNode> = {}): MachineNode =>
    ({ id, machineId, recipeId, count: 1, ...over });
const power = line('sol', 'solar_panel', 'gen_solar', { count: 100 });
const gears = (over: Partial<MachineNode> = {}) => {
    const r = simulateIndustryTick([power, line('g', 'assembler_1', 'craft_gear', { tier: 3, ...over })], { iron_ingot: 1e6 }, 1);
    return { made: r.newInventory.iron_gear, used: 1e6 - r.newInventory.iron_ingot, mw: r.powerConsumed };
};

describe('Módulos', () => {
    it('todo módulo é um item fabricável do jogo', () => {
        Object.keys(INDUSTRY_MODULES).forEach(id => expect(INDUSTRY_ITEMS.some(i => i.id === id), id).toBe(true));
    });

    it('velocidade acelera e gasta mais, produtividade rende mais por insumo', () => {
        const base = gears();
        const speed = gears({ modules: Array(4).fill('speed_module_1') });
        expect(speed.made / base.made).toBeCloseTo(1.8);
        expect(speed.mw / base.mw).toBeCloseTo(2.2);
        const prod = gears({ modules: Array(4).fill('productivity_module_1') });
        expect(prod.made / prod.used).toBeCloseTo(1.16 * base.made / base.used);
        expect(prod.made).toBeLessThan(base.made);
    });

    it('cada peça vale para uma máquina: uma peça em dez máquinas dá um décimo do efeito', () => {
        expect(getLineEffects(line('g', 'assembler_1', '', { tier: 3, count: 10, modules: ['speed_module_1'] })).speed).toBeCloseTo(1.02);
    });

    it('funcionam no laboratório', () => {
        const run = (modules: string[]) => simulateIndustryTick([power, line('l', 'research_lab', '', { modules })], { science_white: 100 }, 1, 0, SPACE_TECH);
        const base = run([]);
        const speed = run(['speed_module_1', 'speed_module_1']);
        const prod = run(['productivity_module_1', 'productivity_module_1']);
        expect(speed.researchPointsGained / base.researchPointsGained).toBeCloseTo(1.4);
        expect(prod.researchPointsGained / (100 - prod.newInventory.science_white)).toBeCloseTo(1.08);
    });
});

describe('Níveis Mk1 a Mk3', () => {
    it('cada nível acelera a linha; a Fornalha só usa energia a partir do Mk2', () => {
        expect([1, 2, 3].map(tier => gears({ tier }).made)).toEqual([0.5, 0.875, 1.25]);
        const furnace = (tier: number) => simulateIndustryTick([power, line('f', 'stone_furnace', 'smelt_iron', { tier })], { iron_ore: 100 }, 1);
        expect([1, 2, 3].map(tier => furnace(tier).powerConsumed)).toEqual([0, 20, 20]);
    });

    it('melhorar custa a diferença de preço da linha inteira, e comprar direto no nível custa o mesmo', () => {
        const mk1 = line('a', 'assembler_1', 'craft_gear', { count: 3 });
        expect(getUpgradePrice(mk1, [mk1])).toBe(3 * (600_000 - 80_000));
        expect(getUpgradePrice({ ...mk1, tier: 2 }, [])).toBe(3 * (5_000_000 - 600_000));
        expect(getUpgradePrice({ ...mk1, tier: 3 }, [])).toBeNull();
        expect(getUpgradePrice(line('s', 'solar_panel', 'gen_solar'), [])).toBeNull();
    });

    it('linhas iguais viram uma; receita, nível ou módulo diferente continuam separados', () => {
        const a = line('a', 'assembler_1', 'craft_gear', { count: 2, modules: [] });
        const merged = mergeLines([a, { ...a, id: 'b', count: 3 }, { ...a, id: 'c', tier: 2 }, { ...a, id: 'd', recipeId: 'craft_wire' }, { ...a, id: 'e', recipeId: '' }, { ...a, id: 'f', recipeId: '' }]);
        expect(merged.map(n => [n.id, n.count])).toEqual([['a', 5], ['c', 2], ['d', 2], ['e', 2], ['f', 2]]);
    });
});

describe('Preço por quantidade', () => {
    const miner = MACHINES.find(m => m.id === 'burner_miner')!;

    it('as 5 primeiras têm preço de tabela; depois cada uma custa 5% mais que a anterior', () => {
        expect([0, 4, 5, 6, 14].map(n => getMachinePrice(miner, n))).toEqual([25_000, 25_000, 26_250, 27_563, 40_722]);
    });

    it('linha pronta e correção sugerida cobram o mesmo preço da compra avulsa', () => {
        const nodes = [line('m', 'burner_miner', 'mine_iron', { count: 4 }), line('f', 'stone_furnace', 'smelt_iron', { count: 20 })];
        const basics = INDUSTRY_BLUEPRINTS.find(b => b.id === 'bp_mining_basics')!;
        expect(calculateBlueprintCost(basics, MACHINES, nodes)).toBe(25_000 + 26_250 + 27_563);
        const grown = [{ ...nodes[0], count: 5 }, nodes[1]];
        const r = simulateIndustryTick(grown, { iron_ore: 1 }, 1);
        expect(getLineFix('f', { nodes: grown, lineStatus: r.lineStatus, inventory: {}, gold: 1e9, era: 0 }))
            .toMatchObject({ kind: 'expand', nodeId: 'm', cost: 26_250 });
    });
});

describe('Encaixar e retirar', () => {
    beforeEach(() => localStorage.clear());
    const setup = (nodes: MachineNode[], inventory: Record<string, number>) => {
        localStorage.setItem('rpg_eternal_industry', JSON.stringify({ inventory, era: 4, nodes }));
        return renderHook(() => useIndustry()).result;
    };

    it('uma escolha enche a linha, trocar devolve os anteriores e nenhuma peça some', () => {
        const hook = setup([line('g', 'assembler_1', 'craft_gear', { tier: 2, count: 2 })], { speed_module_1: 5.5, productivity_module_1: 3 });
        act(() => hook.current.setLineModule('g', 'speed_module_1'));
        expect(hook.current.nodes[0].modules).toHaveLength(4);
        expect(hook.current.inventory.speed_module_1).toBe(1.5);
        act(() => hook.current.setLineModule('g', 'productivity_module_1'));
        expect(hook.current.nodes[0].modules).toEqual(Array(3).fill('productivity_module_1'));
        expect(hook.current.inventory).toMatchObject({ speed_module_1: 5.5, productivity_module_1: 0 });
        act(() => hook.current.setLineModule('g', 'iron_ore'));
        act(() => hook.current.removeNode('g'));
        expect(hook.current.inventory).toMatchObject({ speed_module_1: 5.5, productivity_module_1: 3 });
    });

    it('melhorar sobe o nível, junta com a linha igual e para no Mk3', () => {
        const hook = setup([line('a', 'stone_furnace', 'smelt_iron', { count: 2 }), line('b', 'stone_furnace', 'smelt_iron', { tier: 2, count: 3 })], {});
        act(() => hook.current.upgradeNode('a'));
        expect(hook.current.nodes).toMatchObject([{ id: 'a', tier: 2, count: 5 }]);
        act(() => hook.current.upgradeNode('a'));
        act(() => hook.current.upgradeNode('a'));
        expect(hook.current.nodes[0].tier).toBe(3);
        act(() => hook.current.addNode('steam_engine', 'gen_steam'));
        act(() => hook.current.addNode('steam_engine', 'gen_steam'));
        expect(hook.current.nodes[1].count).toBe(2);
    });

    it('save antigo vira níveis, sem perder produção, peças nem ouro, e só uma vez', () => {
        const hook = setup([
            line('1', 'electric_miner', 'mine_iron', { count: 2 }), line('2', 'oil_pumpjack', 'pump_oil'), line('3', 'electric_furnace', 'smelt_iron', { modules: ['quantum_inserter', 'efficiency_module_3'] }),
            line('4', 'assembler_2', 'craft_gear'), line('5', 'assembler_2', 'craft_gear', { count: 4 }), line('6', 'assembler_3', 'craft_eff_mod'),
            line('7', 'water_wheel', 'gen_water', { count: 4 }), line('8', 'antimatter_reactor', 'gen_antimatter', { count: 2 }),
            line('9', 'liminal_beacon_station', '', { count: 1, targets: ['1'] } as Partial<MachineNode>)
        ], { efficiency_module_1: 2, liminal_beacon: 1.5, speed_module_1: 1 });
        expect(hook.current.nodes.map(n => [n.machineId, n.tier ?? 1, n.recipeId, n.count])).toEqual([
            ['burner_miner', 2, 'mine_iron', 2], ['burner_miner', 2, 'pump_oil', 1], ['stone_furnace', 3, 'smelt_iron', 1],
            ['assembler_1', 2, 'craft_gear', 5], ['assembler_1', 3, '', 1], ['nuclear_reactor', 1, 'gen_nuclear', 2], ['solar_panel', 1, 'gen_solar', 2]
        ]);
        expect(hook.current.nodes[2].modules).toEqual(['speed_module_1']);
        expect(hook.current.inventory).toEqual({ speed_module_1: 1 + 2 + 1 + 3, gold: 0 });
        expect(hook.current.refund).toBe(2000 + 2 * 90000 + 80000);
        // Fechar antes de receber não perde nem repete o ouro
        const again = renderHook(() => useIndustry()).result;
        expect(again.current.refund).toBe(262000);
        act(() => again.current.clearRefund());
        expect(renderHook(() => useIndustry()).result.current.refund).toBe(0);
        expect(again.current.nodes).toEqual(hook.current.nodes);
    });
});

describe('Tela', () => {
    it('melhora a linha, escolhe o módulo e mostra o preço novo', () => {
        const nodes = [line('g', 'assembler_1', 'craft_gear', { tier: 3, count: 5, modules: ['speed_module_1'] }), line('f', 'stone_furnace', 'smelt_iron', { count: 2 })];
        const setLineModule = vi.fn();
        const upgradeNode = vi.fn();
        const spendParts = vi.fn(() => true);
        const buyMachine = vi.fn((_cost: number, execute: () => void) => execute());
        const industryState = {
            inventory: { speed_module_1: 3, steel_plate: 20, iron_gear: 10 }, nodes, era: 0, metrics: simulateIndustryTick(nodes, {}, 1),
            addNode: vi.fn(), removeNode: vi.fn(), updateNode: vi.fn(), setLineModule, upgradeNode, spendParts, startResearch: vi.fn(), buildRocketPart: vi.fn(), launchRocket: vi.fn(() => false)
        } as unknown as ComponentProps<typeof IndustryModal>['industryState'];
        const props = { isOpen: true, onClose: vi.fn(), industryState, gold: 1e9, buyMachine };
        const { rerender } = render(<IndustryModal {...props} />);
        fireEvent.click(screen.getByRole('button', { name: /Engrenagem.*×5/ }));
        fireEvent.click(screen.getByRole('button', { name: /Placa de Ferro ×2/ }));
        expect(screen.getByText('1 de 20 encaixes')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Módulos de Velocidade' }));
        expect(setLineModule).toHaveBeenCalledWith('g', 'speed_module_1');
        expect(screen.getByRole('button', { name: 'Módulos de Produtividade' })).toBeDisabled();
        fireEvent.click(screen.getByText('Retirar módulos'));
        expect(setLineModule).toHaveBeenLastCalledWith('g', null);
        expect(screen.getByRole('button', { name: /Mais 1 máquina de Engrenagem.*5\.250\.000g \+ 20 Placa de Aço/ })).toBeTruthy();
        // Mk3 não tem mais o que melhorar; a Fornalha Mk2 pede a Era do Vapor
        expect(screen.queryByTestId('upgrade-g')).toBeNull();
        expect(screen.getByTestId('upgrade-f')).toBeDisabled();
        rerender(<IndustryModal {...props} industryState={{ ...industryState, era: 1 }} />);
        fireEvent.click(screen.getByTestId('upgrade-f'));
        expect(buyMachine).toHaveBeenCalledWith(2 * (300_000 - 40_000), expect.any(Function));
        expect(spendParts).toHaveBeenCalledWith({ steel_plate: 20, iron_gear: 10 });
        expect(upgradeNode).toHaveBeenCalledWith('f');
    });
});
