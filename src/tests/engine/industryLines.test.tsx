import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import React, { type ComponentProps } from 'react';
import { MACHINES, RECIPES, simulateIndustryTick, type LinePriority, type MachineNode } from '../../engine/industry';
import { BACKROOMS_RESEARCHES } from '../../engine/backrooms';
import { FACTORIO_TECHS } from '../../engine/industry';
import { describeLineStatus, getLineFix, getRecipeLockText, type DiagnosisContext } from '../../engine/industryDiagnosis';
import { IndustryModal } from '../../components/modals/IndustryModal';
import { useIndustry } from '../../hooks/useIndustry';

const line = (machineId: string, recipeId: string, count = 1, priority?: LinePriority): MachineNode =>
    ({ id: `${machineId}:${recipeId}`, machineId, recipeId, count, priority });
const run = (nodes: MachineNode[], inventory: Record<string, number>, seconds: number) => {
    let result = simulateIndustryTick(nodes, inventory, 1);
    for (let i = 1; i < seconds; i++) result = simulateIndustryTick(nodes, result.newInventory, 1);
    return result;
};
const ALL_MEG = BACKROOMS_RESEARCHES.map(t => t.id);
const ALL_TECHS = FACTORIO_TECHS.map(t => t.id);
const context = (nodes: MachineNode[], inventory: Record<string, number>, over: Partial<DiagnosisContext> = {}): DiagnosisContext => {
    const result = run(nodes, inventory, 30);
    return {
        nodes, inventory: result.newInventory, lineStatus: result.lineStatus, gold: 1e9,
        unlockedTechs: ALL_TECHS, megTechs: ALL_MEG, backroomsFloor: 100, ...over
    };
};

describe('Energia', () => {
    it('máquinas sem material não gastam energia nem derrubam a rede', () => {
        const nodes = [line('water_wheel', 'gen_water'), line('assembler_1', 'craft_wire'), line('assembler_1', 'craft_processing_unit', 5)];
        const result = run(nodes, { copper_ingot: 100 }, 5);
        expect(result.powerConsumed).toBe(30);
        expect(result.powerEfficiency).toBe(1);
    });

    it('com meio material gasta metade; laboratório sem pesquisa não gasta nada', () => {
        const half = simulateIndustryTick([line('water_wheel', 'gen_water'), line('assembler_1', 'craft_wire')], { copper_ingot: 0.25 }, 1);
        expect(half.powerConsumed).toBeCloseTo(15);
        const lab = line('research_lab', '');
        expect(simulateIndustryTick([lab], { science_red: 9 }, 1)).toMatchObject({ powerConsumed: 0, lineStatus: { [lab.id]: { reason: 'no_research' } } });
        const working = simulateIndustryTick([lab, line('water_wheel', 'gen_water')], { science_red: 9 }, 1, 0, FACTORIO_TECHS[0]);
        expect(working.powerConsumed).toBe(60);
        expect(working.researchPointsGained).toBeCloseTo(0.2);
    });

    it('o gerador recebe o combustível antes das linhas, mesmo as de prioridade alta', () => {
        const result = simulateIndustryTick([
            line('assembler_1', 'craft_dense_concrete', 10, 'high'), line('steam_engine', 'gen_steam')
        ], { coal: 0.1, iron_ore: 100 }, 1);
        expect(result.powerGenerated).toBeCloseTo(500);
    });
});

describe('Divisão de material', () => {
    const gear = (p?: LinePriority) => line('assembler_1', 'craft_gear', 2, p);
    const circuit = (p?: LinePriority) => line('assembler_1', 'craft_circuit', 2, p);
    const base = [line('water_wheel', 'gen_water', 4), line('burner_miner', 'mine_iron', 1), line('stone_furnace', 'smelt_iron', 2)];
    const made = (nodes: MachineNode[]) => {
        const inv = run(nodes, { copper_wire: 9999 }, 600).newInventory;
        return [inv.iron_gear || 0, inv.basic_circuit || 0];
    };

    it('a ordem da lista não muda o resultado e as duas linhas produzem', () => {
        const [gears, circuits] = made([...base, gear(), circuit()]);
        const [gears2, circuits2] = made([circuit(), gear(), ...base]);
        expect(gears).toBeGreaterThan(100);
        expect(circuits).toBeGreaterThan(100);
        expect([gears2, circuits2].map(Math.round)).toEqual([gears, circuits].map(Math.round));
    });

    it('prioridade alta recebe primeiro e baixa fica com a sobra', () => {
        const [normal] = made([...base, gear(), circuit()]);
        const [high, rest] = made([...base, gear('high'), circuit()]);
        const [low] = made([...base, gear('low'), circuit()]);
        expect(high).toBeGreaterThan(normal);
        expect(low).toBeLessThan(normal);
        expect(rest).toBeLessThan(10);
    });

    it('material que uma linha travada não usa volta para as outras, e o estoque nunca fica negativo', () => {
        const result = simulateIndustryTick([line('water_wheel', 'gen_water', 4), gear(), circuit()], { iron_ingot: 2, copper_wire: 0 }, 1);
        expect(result.newInventory.iron_gear).toBeCloseTo(1);
        const many = RECIPES.filter(r => r.machineType === 'assembler').map(r => line('assembler_1', r.id, 3));
        const inventory = Object.fromEntries(RECIPES.flatMap(r => Object.keys(r.inputs)).map((id, i) => [id, i % 5]));
        const end = run([line('nuclear_reactor', 'gen_nuclear', 9), ...many], { ...inventory, uranium_fuel_cell: 99 }, 60);
        Object.entries(end.newInventory).forEach(([id, amount]) => expect(amount >= 0 && Number.isFinite(amount), id).toBe(true));
        Object.values(end.lineStatus).forEach(s => expect(s.rate >= 0 && s.rate <= 1).toBe(true));
    });
});

describe('Diagnóstico', () => {
    const smelter = line('stone_furnace', 'smelt_iron', 4);

    it('diz o item que falta e quanto, e manda ampliar quem o produz', () => {
        const miner = line('burner_miner', 'mine_iron', 1);
        const ctx = context([miner, smelter], {});
        expect(describeLineStatus(ctx.lineStatus[smelter.id])).toBe('Falta Minério de Ferro: 1/s de 2/s');
        expect(getLineFix(smelter.id, ctx)).toMatchObject({ kind: 'expand', nodeId: miner.id, count: 2, cost: 500 });
        expect(getLineFix(miner.id, ctx)).toBeNull();
    });

    it('sobe a cadeia até a causa: sem mineradora, a engrenagem pede minério', () => {
        const gear = line('assembler_1', 'craft_gear');
        const ctx = context([line('water_wheel', 'gen_water'), smelter, gear], {});
        expect(getLineFix(gear.id, ctx)).toMatchObject({ kind: 'build', machineId: 'burner_miner', recipeId: 'mine_iron' });
    });

    it('sem energia sugere gerador que funcione; sem a pesquisa, diz qual falta', () => {
        const wire = line('assembler_1', 'craft_wire');
        const ctx = context([wire], { copper_ingot: 1000 });
        expect(describeLineStatus(ctx.lineStatus[wire.id])).toBe('Falta energia');
        // O Motor a Vapor rende mais, mas não há carvão chegando
        expect((getLineFix(wire.id, { ...ctx, megTechs: ['windmills', 'steam_engine'] }) as { machineId: string }).machineId).toBe('water_wheel');
        expect(getLineFix(wire.id, { ...ctx, megTechs: [] })).toMatchObject({ kind: 'blocked', label: expect.stringContaining('andar 10') });
    });

    it('gerador sem carvão: a causa é o carvão, não a falta de geradores', () => {
        const wire = line('assembler_1', 'craft_wire');
        const ctx = context([line('steam_engine', 'gen_steam'), wire], { copper_ingot: 1000 });
        expect(getLineFix(wire.id, ctx)).toMatchObject({ kind: 'build', recipeId: 'mine_coal' });
    });

    it('nunca sugere máquina ou receita bloqueada, para qualquer receita do jogo', () => {
        for (const [megTechs, unlockedTechs, backroomsFloor] of [[[], [], 1], [ALL_MEG, ALL_TECHS, 100]] as Array<[string[], string[], number]>) {
            for (const recipe of RECIPES) {
                const machine = MACHINES.find(m => m.type === recipe.machineType)!;
                const node = line(machine.id, recipe.id);
                const ctx = context([node], {}, { megTechs, unlockedTechs, backroomsFloor });
                const fix = getLineFix(node.id, ctx);
                if (fix?.kind === 'build') {
                    expect(getRecipeLockText(fix.recipeId, ctx), recipe.id).toBeNull();
                    expect(MACHINES.find(m => m.id === fix.machineId)!.type).toBe(RECIPES.find(r => r.id === fix.recipeId)!.machineType);
                }
            }
        }
    });
});

describe('Tela e save', () => {
    const smelter = line('stone_furnace', 'smelt_iron', 4);
    const miner = line('burner_miner', 'mine_iron', 1);

    it('mostra o motivo, o botão compra a solução e a prioridade é gravada', () => {
        const nodes = [miner, smelter];
        const result = run(nodes, {}, 10);
        const updateNode = vi.fn();
        const buyMachine = vi.fn((_cost: number, execute: () => void) => execute());
        const industryState = {
            inventory: result.newInventory, nodes, unlockedTechs: [], metrics: result,
            addNode: vi.fn(), removeNode: vi.fn(), updateNode, startResearch: vi.fn(), buildRocketPart: vi.fn(), launchRocket: vi.fn(() => false)
        } as unknown as ComponentProps<typeof IndustryModal>['industryState'];
        render(<IndustryModal isOpen onClose={vi.fn()} industryState={industryState} gold={1e6} buyMachine={buyMachine} backroomsUnlockedTechs={['iron_metallurgy']} />);
        expect(screen.getByText('1 linha lenta')).toBeTruthy();
        expect(screen.getByText('Falta Minério de Ferro: 1/s de 2/s')).toBeTruthy();
        fireEvent.click(screen.getByText(/Ampliar Minério de Ferro/));
        expect(buyMachine).toHaveBeenCalledWith(500, expect.any(Function));
        expect(updateNode).toHaveBeenCalledWith(miner.id, { count: 2 });
        const pickers = screen.getAllByRole('group', { name: 'Prioridade de material' });
        expect(pickers).toHaveLength(1);
        fireEvent.click(within(pickers[0]).getByText('Alta'));
        expect(updateNode).toHaveBeenCalledWith(smelter.id, { priority: 'high' });
    });

    it('a prioridade sobrevive ao recarregar e valor inválido volta ao normal', () => {
        localStorage.setItem('rpg_eternal_industry', JSON.stringify({ inventory: {}, unlockedTechs: [], nodes: [{ ...smelter, priority: 'high' }, { ...miner, priority: 'x' }] }));
        const { result } = renderHook(() => useIndustry());
        expect(result.current.nodes.map(n => n.priority)).toEqual(['high', undefined]);
        act(() => result.current.processTick(1));
        expect(result.current.metrics.lineStatus[miner.id].reason).toBe('full');
        localStorage.clear();
    });
});
