import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React, { type ComponentProps } from 'react';
import { BACKROOMS_RESEARCHES } from '../../engine/backrooms';
import { MACHINES, RECIPES, simulateIndustryTick, type MachineNode } from '../../engine/industry';
import {
    DRONE_TECHS, MACHINE_TECHS, RECIPE_MEG_TECHS, TIER_TECHS, getMachineLock, getMachinesFromTech, getMegFactorySpeed
} from '../../engine/industryMachines';
import { canProduce } from '../../engine/industryOrders';
import { getRecipeLockText } from '../../engine/industryDiagnosis';
import { IndustryModal } from '../../components/modals/IndustryModal';

const techIds = BACKROOMS_RESEARCHES.map(t => t.id);

const renderModal = (props: Partial<ComponentProps<typeof IndustryModal>> = {}, state: object = {}) => {
    const buyMachine = vi.fn((_cost: number, execute: () => void) => execute());
    const addNode = vi.fn();
    const industryState = {
        inventory: {}, nodes: [], unlockedTechs: [],
        metrics: { powerGenerated: 0, powerConsumed: 0, powerEfficiency: 1, flowPerSecond: {}, labsActiveCount: 0 },
        addNode, removeNode: vi.fn(), updateNode: vi.fn(), startResearch: vi.fn(), buildRocketPart: vi.fn(),
        launchRocket: vi.fn(() => false), setBeltTier: vi.fn(), setInserterTier: vi.fn(), ...state
    } as unknown as ComponentProps<typeof IndustryModal>['industryState'];
    render(<IndustryModal isOpen onClose={vi.fn()} industryState={industryState} gold={1e9} buyMachine={buyMachine} backroomsFloor={100} {...props} />);
    return { buyMachine, addNode };
};

describe('Máquinas liberadas pela M.E.G.', () => {
    it('as máquinas básicas vêm prontas e as demais pedem um marco existente', () => {
        expect(MACHINES.filter(m => !getMachineLock(m.id, [])).map(m => m.id))
            .toEqual(['burner_miner', 'stone_furnace', 'assembler_1', 'steam_engine']);
        [...Object.values(MACHINE_TECHS), ...Object.values(DRONE_TECHS), ...Object.values(TIER_TECHS).flat(), ...Object.values(RECIPE_MEG_TECHS)]
            .forEach(id => expect(techIds).toContain(id));
        Object.keys(MACHINE_TECHS).forEach(id => expect(MACHINES.some(m => m.id === id), id).toBe(true));
        Object.keys(RECIPE_MEG_TECHS).forEach(id => expect(RECIPES.some(r => r.id === id), id).toBe(true));
    });

    it('pesquisa de laboratório nunca bloqueia receita: só o marco da M.E.G. conta', () => {
        const lock = (id: string, megTechs: string[]) => getRecipeLockText(id, { megTechs, backroomsFloor: 100 });
        ['craft_gear', 'craft_wire', 'craft_circuit', 'craft_belt', 'craft_science_red', 'craft_science_green']
            .forEach(id => expect(lock(id, []), id).toBeNull());
        expect(lock('smelt_steel', [])).toContain('Motor a Vapor');
        expect(lock('craft_plastic', ['steam_engine'])).toContain('Supercondutores');
        const all = ['liminal_beacons', 'quantum_automation', 'dimensional_science_pack', 'antimatter_reactor', 'hyperdense_alloy_hull'];
        RECIPES.forEach(r => expect(lock(r.id, all), r.id).toBeNull());
    });

    it('a época aberta fabrica tudo dela sem depender da seguinte', () => {
        const order = ['', 'steam_engine', 'superconductors_liminal', 'fission_nuclear', 'hyperdense_alloy_hull'];
        order.forEach((_, i) => {
            const access = { megTechs: order.slice(1, i + 1), backroomsFloor: 1 };
            Object.entries(RECIPE_MEG_TECHS).filter(([, tech]) => tech === order[i]).forEach(([id]) => {
                Object.keys(RECIPES.find(r => r.id === id)!.outputs).forEach(item => expect(canProduce(item, access), item).toBe(true));
            });
        });
    });

    it('saves antigos não perdem nada: a pesquisa que abria a máquina continua valendo', () => {
        ([['oil_refinery', 'large_mining', 1], ['stone_furnace', 'quantum_automation', 3], ['assembler_1', 'silicon_network', 3], ['stone_furnace', 'superconductors_liminal', 2]] as const)
            .forEach(([machine, tech, tier]) => expect(getMachineLock(machine, [tech], tier), machine).toBeNull());
        expect(getMachineLock('rocket_silo', ['fission_nuclear'])).not.toBeNull();
    });

    it('melhoria concluída acelera as receitas dela e faz o gerador render mais', () => {
        const run = (nodes: MachineNode[], techs: string[]) => simulateIndustryTick(nodes, { iron_ingot: 1e3 }, 1, 0, null, 0, techs);
        const gear = [{ id: 'w', machineId: 'solar_panel', recipeId: 'gen_solar', count: 1 }, { id: 'g', machineId: 'assembler_1', recipeId: 'craft_gear', count: 1 }];
        expect(run(gear, ['tech_automation_1']).newInventory.iron_gear).toBeCloseTo(run(gear, []).newInventory.iron_gear * 1.2);
        const solar = [{ id: 's', machineId: 'solar_panel', recipeId: 'gen_solar', count: 1 }];
        expect(run(solar, ['tech_solar_energy']).powerGenerated).toBeCloseTo(240);
    });

    it('a pesquisa certa libera a máquina e a tecnologia lista o que abre', () => {
        expect(getMachineLock('research_lab', ['steam_engine'])).toBeNull();
        expect(getMachinesFromTech('steam_engine')).toEqual(expect.arrayContaining(['Laboratório de Pesquisa', 'Fornalha Mk2']));
    });

    it('as pesquisas que abriam Baliza, encaixes e antimatéria agora aceleram a fábrica toda', () => {
        expect(getMegFactorySpeed([])).toBe(1);
        expect(getMegFactorySpeed(['liminal_beacons', 'quantum_automation', 'antimatter_reactor', 'x'])).toBeCloseTo(1.35);
    });

    it('na tela, só as máquinas básicas podem ser compradas sem marco, mesmo no andar 100', () => {
        const { addNode } = renderModal();
        MACHINES.filter(m => !['generator', 'silo', 'purifier'].includes(m.type)).forEach(m => {
            const button = screen.getByTestId(`buy-machine-${m.id}`) as HTMLButtonElement;
            expect(button.disabled, m.id).toBe(getMachineLock(m.id, []) !== null);
        });
        fireEvent.click(screen.getByTestId('buy-machine-burner_miner'));
        expect(addNode).toHaveBeenCalledWith('burner_miner');
    });

    it('o andar sozinho não abre a receita anômala; a pesquisa abre', () => {
        const nodes = [{ id: 'n', machineId: 'assembler_1', recipeId: '', count: 1 }];
        renderModal({}, { nodes });
        expect(screen.queryByText(/Ciência: Dimensional/)).toBeNull();
        renderModal({ backroomsUnlockedTechs: ['dimensional_science_pack'] }, { nodes });
        expect(screen.getByText(/Ciência: Dimensional/)).toBeInTheDocument();
    });

    it('linha Mk2 de save antigo continua na fábrica, mas não expande sem o marco', () => {
        renderModal({}, { nodes: [{ id: 'n', machineId: 'stone_furnace', tier: 2, recipeId: 'smelt_iron', count: 2 }] });
        expect(screen.getByDisplayValue(/Placa de Ferro/)).toBeInTheDocument();
        expect((screen.getByText(/Mais uma máquina/).closest('button') as HTMLButtonElement).disabled).toBe(true);
    });
});
