import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import React, { type ComponentProps } from 'react';
import {
    FACTORIO_TECHS, INDUSTRY_ITEMS, INDUSTRY_MODULES, MACHINES, getBoostedLines, getLineEffects, getMachinePrice,
    simulateIndustryTick, type MachineNode
} from '../../engine/industry';
import { INDUSTRY_BLUEPRINTS, calculateBlueprintCost } from '../../engine/industryBlueprints';
import { getLineFix } from '../../engine/industryDiagnosis';
import { IndustryModal } from '../../components/modals/IndustryModal';
import { useIndustry } from '../../hooks/useIndustry';

const line = (id: string, machineId: string, recipeId: string, over: Partial<MachineNode> = {}): MachineNode =>
    ({ id, machineId, recipeId, count: 1, ...over });
const power = line('sol', 'solar_panel', 'gen_solar', { count: 100 });
const gears = (over: Partial<MachineNode> = {}, extra: MachineNode[] = []) => {
    const r = simulateIndustryTick([power, line('g', 'assembler_3', 'craft_gear', over), ...extra], { iron_ingot: 1e6 }, 1);
    return { made: r.newInventory.iron_gear, used: 1e6 - r.newInventory.iron_ingot, mw: r.powerConsumed };
};

describe('Módulos', () => {
    it('todo módulo é um item fabricável do jogo', () => {
        Object.keys(INDUSTRY_MODULES).forEach(id => expect(INDUSTRY_ITEMS.some(i => i.id === id), id).toBe(true));
    });

    it('velocidade acelera e gasta mais, eficiência economiza, produtividade rende mais por insumo', () => {
        const base = gears();
        const speed = gears({ modules: Array(4).fill('speed_module_1') });
        expect(speed.made / base.made).toBeCloseTo(1.8);
        expect(speed.mw / base.mw).toBeCloseTo(2.2);
        expect(gears({ modules: ['efficiency_module_1'] }).mw / base.mw).toBeCloseTo(0.7);
        const prod = gears({ modules: Array(4).fill('productivity_module_1') });
        expect(prod.made / prod.used).toBeCloseTo(1.16 * base.made / base.used);
        expect(prod.made).toBeLessThan(base.made);
    });

    it('cada peça vale para uma máquina: uma peça em dez máquinas dá um décimo do efeito', () => {
        expect(getLineEffects(line('g', 'assembler_3', '', { count: 10, modules: ['speed_module_1'] }), false).speed).toBeCloseTo(1.02);
    });

    it('energia nunca chega a zero nem fica negativa', () => {
        expect(getLineEffects(line('g', 'assembler_3', '', { modules: Array(4).fill('efficiency_module_3') }), false).power).toBe(0.2);
    });

    it('funcionam no laboratório', () => {
        const run = (modules: string[]) => simulateIndustryTick([power, line('l', 'research_lab', '', { modules })], { science_red: 100 }, 1, 0, FACTORIO_TECHS[0]);
        const base = run([]);
        const speed = run(['speed_module_1', 'speed_module_1']);
        const prod = run(['productivity_module_1', 'productivity_module_1']);
        expect(speed.researchPointsGained / base.researchPointsGained).toBeCloseTo(1.4);
        expect(prod.researchPointsGained / (100 - prod.newInventory.science_red)).toBeCloseTo(1.08);
    });
});

describe('Baliza', () => {
    const beacon = (targets: string[], over: Partial<MachineNode> = {}) => line('b', 'liminal_beacon_station', '', { targets, ...over });

    it('acelera em 20% só as linhas escolhidas e gasta energia só quando elas trabalham', () => {
        const base = gears();
        const on = gears({}, [beacon(['g'])]);
        expect(on.made / base.made).toBeCloseTo(1.2);
        expect(on.mw - base.mw).toBe(120);
        expect(gears({}, [beacon([])])).toEqual(base);
        const idle = simulateIndustryTick([power, line('g', 'assembler_3', 'craft_gear'), beacon(['g'])], {}, 1);
        expect(idle.powerConsumed).toBe(0);
    });

    it('cobre 4 linhas por unidade, não soma com outra e ignora geradores', () => {
        const ids = ['1', '2', '3', '4', '5'];
        const lines = ids.map(id => line(id, 'assembler_1', 'craft_gear'));
        expect([...getBoostedLines([...lines, beacon(ids)])]).toEqual(['1', '2', '3', '4']);
        expect(getBoostedLines([...lines, beacon(ids, { count: 2 })]).size).toBe(5);
        const both = simulateIndustryTick([power, lines[0], beacon(['1']), { ...beacon(['1']), id: 'b2' }], { iron_ingot: 100 }, 1);
        expect(both.newInventory.iron_gear).toBeCloseTo(0.6);
        expect(getBoostedLines([power, beacon(['sol'])]).size).toBe(0);
    });

    it('Baliza de save antigo, com receita, não produz nem quebra', () => {
        const r = simulateIndustryTick([power, line('b', 'liminal_beacon_station', 'craft_gear')], { iron_ingot: 10 }, 1);
        expect(r.newInventory.iron_ingot).toBe(10);
    });
});

describe('Preço por quantidade', () => {
    const miner = MACHINES.find(m => m.id === 'burner_miner')!;

    it('as 5 primeiras têm preço de tabela; depois cada uma custa 5% mais que a anterior', () => {
        expect([0, 4, 5, 6, 14].map(n => getMachinePrice(miner, n))).toEqual([500, 500, 525, 551, 814]);
    });

    it('linha pronta e correção sugerida cobram o mesmo preço da compra avulsa', () => {
        const nodes = [line('m', 'burner_miner', 'mine_iron', { count: 4 }), line('f', 'stone_furnace', 'smelt_iron', { count: 20 })];
        const basics = INDUSTRY_BLUEPRINTS.find(b => b.id === 'bp_mining_basics')!;
        expect(calculateBlueprintCost(basics, MACHINES, nodes)).toBe(500 + 525 + 551);
        const grown = [{ ...nodes[0], count: 5 }, nodes[1]];
        const r = simulateIndustryTick(grown, { iron_ore: 1 }, 1);
        expect(getLineFix('f', { nodes: grown, lineStatus: r.lineStatus, inventory: {}, gold: 1e9, unlockedTechs: [], megTechs: ['iron_metallurgy'], backroomsFloor: 30 }))
            .toMatchObject({ kind: 'expand', nodeId: 'm', cost: 525 });
    });
});

describe('Encaixar e retirar', () => {
    beforeEach(() => localStorage.clear());
    const setup = (nodes: MachineNode[], inventory: Record<string, number>) => {
        localStorage.setItem('rpg_eternal_industry', JSON.stringify({ inventory, unlockedTechs: [], nodes }));
        return renderHook(() => useIndustry()).result;
    };

    it('respeita encaixes e estoque, e nenhuma peça some ou se duplica', () => {
        const hook = setup([line('g', 'assembler_2', 'craft_gear', { count: 2 })], { speed_module_1: 5.5, efficiency_module_1: 3 });
        act(() => hook.current.changeModules('g', 'speed_module_1', 99));
        expect(hook.current.nodes[0].modules).toHaveLength(4);
        expect(hook.current.inventory.speed_module_1).toBe(1.5);
        act(() => hook.current.changeModules('g', 'efficiency_module_1', 1));
        expect(hook.current.inventory.efficiency_module_1).toBe(3);
        act(() => hook.current.changeModules('g', 'speed_module_1', -1));
        act(() => hook.current.changeModules('g', 'efficiency_module_1', 1));
        expect(hook.current.inventory).toMatchObject({ speed_module_1: 2.5, efficiency_module_1: 2 });
        act(() => hook.current.changeModules('g', 'iron_ore', 1));
        act(() => hook.current.removeNode('g'));
        expect(hook.current.inventory).toMatchObject({ speed_module_1: 5.5, efficiency_module_1: 3 });
    });

    it('máquina sem encaixe não aceita peça; remover a linha limpa a Baliza; as escolhas ficam salvas', () => {
        const hook = setup([line('g', 'assembler_1', 'craft_gear'), line('b', 'liminal_beacon_station', '', { targets: ['g', 'x'] })], { speed_module_1: 1 });
        act(() => hook.current.changeModules('g', 'speed_module_1', 1));
        expect(hook.current.inventory.speed_module_1).toBe(1);
        expect(hook.current.nodes[1].targets).toEqual(['g', 'x']);
        act(() => hook.current.removeNode('g'));
        expect(hook.current.nodes[0].targets).toEqual(['x']);
    });
});

describe('Tela', () => {
    it('encaixa módulo, escolhe linhas da Baliza e mostra o preço novo', () => {
        const nodes = [line('g', 'assembler_3', 'craft_gear', { count: 5, modules: ['speed_module_1'] }), line('b', 'liminal_beacon_station', '')];
        const updateNode = vi.fn();
        const changeModules = vi.fn();
        const industryState = {
            inventory: { speed_module_1: 3 }, nodes, unlockedTechs: [], metrics: simulateIndustryTick(nodes, {}, 1),
            addNode: vi.fn(), removeNode: vi.fn(), updateNode, changeModules, startResearch: vi.fn(), buildRocketPart: vi.fn(), launchRocket: vi.fn(() => false)
        } as unknown as ComponentProps<typeof IndustryModal>['industryState'];
        render(<IndustryModal isOpen onClose={vi.fn()} industryState={industryState} gold={1e9} buyMachine={vi.fn()} />);
        expect(screen.getByText('1 de 20 encaixes')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Encaixar Módulo de Velocidade I' }));
        expect(changeModules).toHaveBeenCalledWith('g', 'speed_module_1', 1);
        fireEvent.click(screen.getByRole('button', { name: 'Encher com Módulo de Velocidade I' }));
        expect(changeModules).toHaveBeenLastCalledWith('g', 'speed_module_1', 3);
        fireEvent.click(screen.getByRole('checkbox', { name: /Engrenagem de Ferro, 5× Máquina de Montagem 3/ }));
        expect(updateNode).toHaveBeenCalledWith('b', { targets: ['g'] });
        expect(screen.getByText(/Expandir Linha \(\+1 Linha por 18\.900g\)/)).toBeTruthy();
    });
});
