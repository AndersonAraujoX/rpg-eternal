import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React, { type ComponentProps } from 'react';
import { FACTORIO_TECHS, MACHINES, RECIPES, simulateIndustryTick, type MachineNode } from '../../engine/industry';
import { BACKROOMS_RESEARCHES } from '../../engine/backrooms';
import { describeLineStatus, getLineFix, getRecipeLockText, type DiagnosisContext } from '../../engine/industryDiagnosis';
import { IndustryModal } from '../../components/modals/IndustryModal';

const line = (machineId: string, recipeId: string, count = 1): MachineNode =>
    ({ id: `${machineId}:${recipeId}`, machineId, recipeId, count });
const run = (nodes: MachineNode[], inventory: Record<string, number>, seconds: number) => {
    let result = simulateIndustryTick(nodes, inventory, 1);
    for (let i = 1; i < seconds; i++) result = simulateIndustryTick(nodes, result.newInventory, 1);
    return result;
};
const ALL_MEG = BACKROOMS_RESEARCHES.map(t => t.id);
const context = (nodes: MachineNode[], inventory: Record<string, number>, over: Partial<DiagnosisContext> = {}): DiagnosisContext => {
    const result = run(nodes, inventory, 30);
    return {
        nodes, inventory: result.newInventory, lineStatus: result.lineStatus, gold: 1e9,
        megTechs: ALL_MEG, backroomsFloor: 100, ...over
    };
};

describe('Energia', () => {
    it('máquinas sem material não gastam energia nem derrubam a rede', () => {
        const nodes = [line('solar_panel', 'gen_solar'), line('assembler_1', 'craft_wire'), line('assembler_1', 'craft_processing_unit', 5)];
        const result = run(nodes, { copper_ingot: 100 }, 5);
        expect(result.powerConsumed).toBe(30);
        expect(result.powerEfficiency).toBe(1);
    });

    it('com meio material gasta metade; laboratório sem pesquisa não gasta nada', () => {
        const half = simulateIndustryTick([line('solar_panel', 'gen_solar'), line('assembler_1', 'craft_wire')], { copper_ingot: 0.25 }, 1);
        expect(half.powerConsumed).toBeCloseTo(15);
        const lab = line('research_lab', '');
        expect(simulateIndustryTick([lab], { science_red: 9 }, 1)).toMatchObject({ powerConsumed: 0, lineStatus: { [lab.id]: { reason: 'no_research' } } });
        const working = simulateIndustryTick([lab, line('solar_panel', 'gen_solar')], { science_red: 9 }, 1, 0, FACTORIO_TECHS[0]);
        expect(working.powerConsumed).toBe(60);
        expect(working.researchPointsGained).toBeCloseTo(0.2);
    });

    it('o gerador recebe o combustível antes das linhas', () => {
        const result = simulateIndustryTick([
            line('assembler_1', 'craft_dense_concrete', 10), line('steam_engine', 'gen_steam')
        ], { coal: 0.1, iron_ore: 100 }, 1);
        expect(result.powerGenerated).toBeCloseTo(500);
    });
});

describe('Divisão de material', () => {
    const gear = () => line('assembler_1', 'craft_gear', 2);
    const circuit = () => line('assembler_1', 'craft_circuit', 2);
    const base = [line('solar_panel', 'gen_solar', 4), line('burner_miner', 'mine_iron', 1), line('stone_furnace', 'smelt_iron', 2)];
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

    it('falta ferro: Arsenal passa na frente da Pesquisa, que passa na frente do resto, sem tomar mais do que precisa', () => {
        const lab = line('research_lab', '', 5);
        const ammo = line('assembler_1', 'craft_overcharged_ammo', 2);
        const red = line('assembler_1', 'craft_science_red', 4);
        const nodes = [line('solar_panel', 'gen_solar', 9), lab, line('assembler_1', 'craft_dense_concrete', 1), line('assembler_1', 'craft_gear', 30), ammo, red];
        // Um segundo com pouco ferro; a ciência vermelha puxa a engrenagem
        const at = (iron: number, arsenal: Record<string, number>, research: boolean) => simulateIndustryTick(
            nodes, { iron_ingot: iron, copper_wire: 1e4, copper_ingot: 1e4, iron_gear: 0 }, 1, 0, research ? FACTORIO_TECHS[0] : null, 0, [], arsenal
        );
        const rest = at(1, {}, false).lineStatus[ammo.id].rate;
        const demanded = at(1, { overcharged_ammo: 1 / 30 }, false).lineStatus[ammo.id].rate;
        expect(demanded).toBeGreaterThan(rest * 2);
        // Com estoque folgado, o Arsenal não segura o material de ninguém
        const full = simulateIndustryTick(nodes, { iron_ingot: 1, copper_wire: 1e4, overcharged_ammo: 1000 }, 1, 0, null, 0, [], { overcharged_ammo: 1 / 30 });
        expect(full.lineStatus[ammo.id].rate).toBeCloseTo(rest);
        // O Arsenal leva só o que gasta (mais a folga): sobra ferro para as engrenagens
        expect(at(1, { overcharged_ammo: 1 / 30 }, false).newInventory.iron_gear).toBeGreaterThan(0.3);
    });

    it('a pesquisa ativa recebe o cobre antes das linhas comuns', () => {
        const red = line('assembler_1', 'craft_science_red', 5);
        const nodes = [line('solar_panel', 'gen_solar', 20), line('research_lab', '', 5), line('assembler_1', 'craft_wire', 40), red];
        const rate = (research: boolean) => simulateIndustryTick(nodes, { copper_ingot: 2, iron_gear: 100 }, 1, 0, research ? FACTORIO_TECHS[0] : null).lineStatus[red.id].rate;
        expect(rate(true)).toBe(1);
        expect(rate(false)).toBeLessThan(0.2);
    });

    it('material que uma linha travada não usa volta para as outras, e o estoque nunca fica negativo', () => {
        const result = simulateIndustryTick([line('solar_panel', 'gen_solar', 4), gear(), circuit()], { iron_ingot: 2, copper_wire: 0 }, 1);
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
        const ctx = context([line('solar_panel', 'gen_solar'), smelter, gear], {});
        expect(getLineFix(gear.id, ctx)).toMatchObject({ kind: 'build', machineId: 'burner_miner', recipeId: 'mine_iron' });
    });

    it('sem energia sugere gerador que funcione; no começo, primeiro o carvão e depois o vapor', () => {
        const wire = line('assembler_1', 'craft_wire');
        const ctx = context([wire], { copper_ingot: 1000 });
        expect(describeLineStatus(ctx.lineStatus[wire.id])).toBe('Falta energia');
        // O vapor rende mais, mas não há carvão chegando
        expect(getLineFix(wire.id, ctx)).toMatchObject({ kind: 'build', machineId: 'solar_panel' });
        expect(getLineFix(wire.id, { ...ctx, megTechs: [] })).toMatchObject({ kind: 'build', recipeId: 'mine_coal' });
        const mined = context([wire, line('burner_miner', 'mine_coal')], { copper_ingot: 1000 }, { megTechs: [] });
        expect(getLineFix(wire.id, mined)).toMatchObject({ kind: 'build', machineId: 'steam_engine', recipeId: 'gen_steam' });
    });

    it('gerador sem carvão: a causa é o carvão, não a falta de geradores', () => {
        const wire = line('assembler_1', 'craft_wire');
        const ctx = context([line('steam_engine', 'gen_steam'), wire], { copper_ingot: 1000 });
        expect(getLineFix(wire.id, ctx)).toMatchObject({ kind: 'build', recipeId: 'mine_coal' });
    });

    it('nunca sugere máquina ou receita bloqueada, para qualquer receita do jogo', () => {
        for (const [megTechs, backroomsFloor] of [[[], 1], [ALL_MEG, 100]] as Array<[string[], number]>) {
            for (const recipe of RECIPES) {
                const machine = MACHINES.find(m => m.type === recipe.machineType)!;
                const node = line(machine.id, recipe.id);
                const ctx = context([node], {}, { megTechs, backroomsFloor });
                const fix = getLineFix(node.id, ctx);
                if (fix?.kind === 'build') {
                    expect(getRecipeLockText(fix.recipeId, ctx), recipe.id).toBeNull();
                    expect(MACHINES.find(m => m.id === fix.machineId)!.type).toBe(RECIPES.find(r => r.id === fix.recipeId)!.machineType);
                }
            }
        }
    });
});

describe('Tela', () => {
    const smelter = line('stone_furnace', 'smelt_iron', 4);
    const miner = line('burner_miner', 'mine_iron', 1);

    it('mostra o motivo, o botão compra a solução e a ordem automática é explicada', () => {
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
        // No diagrama, como gargalo, e na própria linha
        expect(screen.getAllByText('Falta Minério de Ferro: 1/s de 2/s')).toHaveLength(2);
        expect(screen.getByTestId('flow-detail')).toHaveTextContent('Gargalo: Placa de Ferro');
        fireEvent.click(screen.getAllByText(/Ampliar Minério de Ferro/)[0]);
        expect(buyMachine).toHaveBeenCalledWith(500, expect.any(Function));
        expect(updateNode).toHaveBeenCalledWith(miner.id, { count: 2 });
        expect(screen.queryByRole('group', { name: 'Prioridade de material' })).toBeNull();
        expect(screen.getByTestId('auto-priority')).toHaveTextContent('Geradores, Arsenal, Pesquisa e depois o resto');
    });
});
