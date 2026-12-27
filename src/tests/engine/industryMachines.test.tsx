import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React, { type ComponentProps } from 'react';
import { BACKROOMS_RESEARCHES } from '../../engine/backrooms';
import { FACTORIO_TECHS, MACHINES, RECIPES } from '../../engine/industry';
import {
    DRONE_TECHS, MACHINE_TECHS, MANUAL_MACHINE_ID, RECIPE_MEG_TECHS, getMachineLock, getMachinesFromTech
} from '../../engine/industryMachines';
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
    it('todas as máquinas, menos a mineração manual, dependem de uma pesquisa existente', () => {
        for (const machine of MACHINES) {
            if (machine.id === MANUAL_MACHINE_ID) expect(getMachineLock(machine.id, [])).toBeNull();
            else expect(getMachineLock(machine.id, []), machine.id).not.toBeNull();
        }
        [...Object.values(MACHINE_TECHS), ...Object.values(DRONE_TECHS), ...Object.values(RECIPE_MEG_TECHS)]
            .forEach(id => expect(techIds).toContain(id));
        Object.keys(MACHINE_TECHS).forEach(id => expect(MACHINES.some(m => m.id === id), id).toBe(true));
    });

    it('a pesquisa certa libera a máquina e a tecnologia lista o que abre', () => {
        expect(getMachineLock('steam_engine', ['steam_engine'])).toBeNull();
        expect(getMachinesFromTech('steam_engine')).toContain('Laboratório de Pesquisa');
    });

    it('a primeira ciência é possível só com o que já está liberado', () => {
        const starter = FACTORIO_TECHS.find(t => t.id === 'tech_automation_1')!;
        const locked = new Set(FACTORIO_TECHS.flatMap(t => t.unlockedRecipes));
        const canMake = (item: string): boolean => {
            const recipe = RECIPES.find(r => r.outputs[item]);
            return Boolean(recipe) && !locked.has(recipe!.id) && Object.keys(recipe!.inputs).every(canMake);
        };
        Object.keys(starter.cost).forEach(item => expect(canMake(item), item).toBe(true));
    });

    it('na tela, só a mineração manual pode ser comprada sem pesquisa, mesmo no andar 100', () => {
        const { addNode } = renderModal();
        MACHINES.filter(m => m.type !== 'generator' && m.type !== 'silo').forEach(m => {
            const button = screen.getByTestId(`buy-machine-${m.id}`) as HTMLButtonElement;
            expect(button.disabled, m.id).toBe(m.id !== MANUAL_MACHINE_ID);
        });
        fireEvent.click(screen.getByTestId('buy-machine-burner_miner'));
        expect(addNode).toHaveBeenCalledWith('burner_miner');
    });

    it('o andar sozinho não abre a receita anômala; a pesquisa abre', () => {
        const nodes = [{ id: 'n', machineId: 'assembler_1', recipeId: '', count: 1 }];
        renderModal({}, { nodes });
        expect(screen.queryByText(/Baliza Liminar/)).toBeNull();
        renderModal({ backroomsUnlockedTechs: ['liminal_beacons'] }, { nodes });
        expect(screen.getByText(/Montar: Baliza Liminar/)).toBeInTheDocument();
    });

    it('máquina antiga continua na fábrica, mas não expande sem a pesquisa', () => {
        renderModal({}, { nodes: [{ id: 'n', machineId: 'assembler_1', recipeId: 'craft_gear', count: 2 }] });
        expect(screen.getByDisplayValue(/Engrenagem/)).toBeInTheDocument();
        expect((screen.getByText(/Expandir Linha/).closest('button') as HTMLButtonElement).disabled).toBe(true);
    });
});
