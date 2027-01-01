import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React, { type ComponentProps } from 'react';
import { BACKROOMS_RESEARCHES } from '../../engine/backrooms';
import { MACHINES, RECIPES, simulateIndustryTick } from '../../engine/industry';
import { ERA_PROJECTS, MACHINE_ERAS, RECIPE_ERAS, TIER_ERAS, type IndustryEra } from '../../engine/industryEras';
import { DRONE_TECHS, getDroneLock, getIndustryUnlockText, getMachineLock, getMegFactorySpeed, getRecipeLock } from '../../engine/industryMachines';
import { canProduce } from '../../engine/industryOrders';
import { IndustryModal } from '../../components/modals/IndustryModal';

const techIds = BACKROOMS_RESEARCHES.map(t => t.id);

const renderModal = (props: Partial<ComponentProps<typeof IndustryModal>> = {}, state: object = {}) => {
    const buyMachine = vi.fn((_cost: number, execute: () => void) => execute());
    const addNode = vi.fn();
    const industryState = {
        inventory: {}, nodes: [], era: 0,
        metrics: { powerGenerated: 0, powerConsumed: 0, powerEfficiency: 1, flowPerSecond: {}, labsActiveCount: 0 },
        addNode, removeNode: vi.fn(), updateNode: vi.fn(), startResearch: vi.fn(), buildRocketPart: vi.fn(),
        launchRocket: vi.fn(() => false), setBeltTier: vi.fn(), setInserterTier: vi.fn(), ...state
    } as unknown as ComponentProps<typeof IndustryModal>['industryState'];
    const { unmount } = render(<IndustryModal isOpen onClose={vi.fn()} industryState={industryState} gold={1e9} buyMachine={buyMachine} backroomsFloor={100} {...props} />);
    return { buyMachine, addNode, unmount };
};

describe('Máquinas liberadas por era', () => {
    it('as máquinas básicas vêm prontas e as demais pedem uma era', () => {
        expect(MACHINES.filter(m => !getMachineLock(m.id, 0)).map(m => m.id))
            .toEqual(['burner_miner', 'stone_furnace', 'assembler_1', 'steam_engine']);
        [...ERA_PROJECTS.map(p => p.blueprintTechId), ...Object.values(DRONE_TECHS)].forEach(id => expect(techIds).toContain(id));
        [...Object.keys(MACHINE_ERAS), ...Object.keys(TIER_ERAS)].forEach(id => expect(MACHINES.some(m => m.id === id), id).toBe(true));
    });

    it('a era é a única trava das receitas', () => {
        ['craft_gear', 'craft_wire', 'craft_circuit'].forEach(id => expect(getRecipeLock(id, 0), id).toBeNull());
        expect(getRecipeLock('smelt_steel', 0)).toBe('Abre na Era do Vapor');
        expect(getRecipeLock('craft_plastic', 1)).toBe('Abre na Era dos Supercondutores');
        RECIPES.forEach(r => expect(getRecipeLock(r.id, 4), r.id).toBeNull());
    });

    it('a era aberta fabrica tudo dela sem depender da seguinte', () => {
        RECIPES.forEach(r => {
            const era = (RECIPE_ERAS[r.id] ?? 0) as IndustryEra;
            Object.keys(r.outputs).forEach(item => expect(canProduce(item, { era }), item).toBe(true));
        });
    });

    it('cada cota pode ser feita na era anterior, com a energia que já existe', () => {
        expect(getMachineLock('steam_engine', 0)).toBeNull();
        ERA_PROJECTS.forEach(p => Object.keys(p.quota).forEach(item =>
            expect(canProduce(item, { era: (p.era - 1) as IndustryEra }), `${p.name}: ${item}`).toBe(true)));
    });

    it('avançar de era acelera o que já se fazia, e o Foguete acelera tudo', () => {
        const run = (era: IndustryEra) => simulateIndustryTick([
            { id: 'w', machineId: 'solar_panel', recipeId: 'gen_solar', count: 1 }, { id: 'g', machineId: 'assembler_1', recipeId: 'craft_gear', count: 1 }
        ], { iron_ingot: 1e3 }, 1, 0, null, 0, era);
        expect(run(1).newInventory.iron_gear).toBeCloseTo(run(0).newInventory.iron_gear * 1.2);
        expect(run(4).newInventory.iron_gear).toBeCloseTo(run(1).newInventory.iron_gear);
        expect([run(2), run(3)].map(r => r.powerGenerated)).toEqual([200, 240]);
    });

    it('drones pedem a era, e os melhores também a pesquisa deles', () => {
        expect(getDroneLock('mk1', 1, techIds)).toBe('Abre na Era dos Supercondutores');
        expect(getDroneLock('mk1', 2, [])).toBeNull();
        expect(getDroneLock('mk2', 2, [])).toContain('M.E.G.');
        expect(getDroneLock('mk2', 2, ['quantum_automation'])).toBeNull();
    });

    it('a M.E.G. diz o que a pesquisa leva à Indústria', () => {
        expect(getIndustryUnlockText('steam_engine')).toContain('planta da Era do Vapor');
        expect(getIndustryUnlockText('quantum_automation')).toBe('Drone Mk2');
        expect(getIndustryUnlockText('iron_metallurgy')).toBeNull();
    });

    it('as pesquisas que abriam Baliza, encaixes e antimatéria agora aceleram a fábrica toda', () => {
        expect(getMegFactorySpeed([])).toBe(1);
        expect(getMegFactorySpeed(['liminal_beacons', 'quantum_automation', 'antimatter_reactor', 'x'])).toBeCloseTo(1.35);
    });

    it('na tela, só as máquinas básicas podem ser compradas na base, mesmo no andar 100', () => {
        const { addNode } = renderModal();
        MACHINES.filter(m => !['generator', 'silo', 'purifier'].includes(m.type)).forEach(m => {
            const button = screen.getByTestId(`buy-machine-${m.id}`) as HTMLButtonElement;
            expect(button.disabled, m.id).toBe(getMachineLock(m.id, 0) !== null);
        });
        fireEvent.click(screen.getByTestId('buy-machine-burner_miner'));
        expect(addNode).toHaveBeenCalledWith('burner_miner');
    });

    it('a planta da M.E.G. sozinha não abre a receita; a era construída abre', () => {
        const nodes = [{ id: 'n', machineId: 'assembler_1', recipeId: '', count: 1 }];
        const { unmount } = renderModal({ backroomsUnlockedTechs: ['steam_engine'] }, { nodes });
        fireEvent.click(screen.getByText('Escolha uma receita'));
        expect(screen.queryByText(/Ciência: Vapor/)).toBeNull();
        unmount();
        renderModal({}, { nodes, era: 1 });
        fireEvent.click(screen.getByText('Escolha uma receita'));
        expect(screen.getByText(/Ciência: Vapor/)).toBeInTheDocument();
    });

    it('linha Mk2 antes da era continua na fábrica, mas não expande', () => {
        renderModal({}, { nodes: [{ id: 'n', machineId: 'stone_furnace', tier: 2, recipeId: 'smelt_iron', count: 2 }] });
        expect(screen.getByTestId('line-card-n')).toHaveTextContent('Placa de Ferro ×2');
        expect(screen.getByRole('button', { name: /Mais 1 máquina/ })).toBeDisabled();
    });
});
