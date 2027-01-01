import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import React, { type ComponentProps } from 'react';
import { INDUSTRY_ITEMS, MACHINES, RECIPES, getMachineAtTier, getMaxTier, getUpgradeParts, type MachineNode } from '../../engine/industry';
import { INDUSTRY_BLUEPRINTS, deployBlueprint, evaluateBlueprint } from '../../engine/industryBlueprints';
import { LAST_ERA, type IndustryEra } from '../../engine/industryEras';
import { getMachineLock, getRecipeLock } from '../../engine/industryMachines';
import { refundEarlyLabs } from '../../engine/industrySave';
import { IndustryModal } from '../../components/modals/IndustryModal';
import { useIndustry } from '../../hooks/useIndustry';

const SAVE_KEY = 'rpg_eternal_industry';
const line = (id: string, machineId: string, recipeId: string, over: Partial<MachineNode> = {}): MachineNode => ({ id, machineId, recipeId, count: 1, ...over });
const setup = (save: object) => {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ nodes: [], ...save }));
    return renderHook(() => useIndustry()).result;
};

beforeEach(() => localStorage.clear());

describe('Peças nas máquinas', () => {
    it('as básicas custam só ouro; da Era do Vapor em diante, tudo pede peças que existem', () => {
        MACHINES.forEach(machine => {
            const basic = getMachineLock(machine.id, 0) === null;
            expect(Boolean(machine.parts), machine.id).toBe(!basic);
            for (let tier = 2; tier <= getMaxTier(machine); tier++) expect(getMachineAtTier(machine, tier).parts, machine.id).toBeTruthy();
            Object.keys(machine.parts ?? {}).forEach(id => expect(INDUSTRY_ITEMS.some(i => i.id === id), id).toBe(true));
        });
    });

    it('nenhuma era trava: do zero, sempre dá para fabricar as peças de tudo o que ela abre', () => {
        for (let era = 0 as IndustryEra; era <= LAST_ERA; era++) {
            const open = MACHINES.filter(m => getMachineLock(m.id, era as IndustryEra) === null);
            const items = new Set<string>();
            const built = new Set<string>();
            for (let changed = true; changed;) {
                const before = items.size + built.size;
                open.filter(m => Object.keys(m.parts ?? {}).every(id => items.has(id))).forEach(m => built.add(m.id));
                RECIPES.filter(r => getRecipeLock(r.id, era as IndustryEra) === null
                    && open.some(m => m.type === r.machineType && built.has(m.id))
                    && Object.keys(r.inputs).every(id => items.has(id)))
                    .forEach(r => Object.keys(r.outputs).forEach(id => items.add(id)));
                changed = items.size + built.size > before;
            }
            expect(open.filter(m => !built.has(m.id)).map(m => m.id), `era ${era}`).toEqual([]);
            open.forEach(m => m.upgrades?.forEach((upgrade, i) => {
                if (getMachineLock(m.id, era as IndustryEra, i + 2)) return;
                Object.keys(upgrade.parts ?? {}).forEach(id => expect(items.has(id), `${m.id} Mk${i + 2}: ${id}`).toBe(true));
            }));
        }
    });

    it('melhorar a linha pede peças para cada máquina dela', () => {
        expect(getUpgradeParts(line('f', 'stone_furnace', 'smelt_iron', { count: 3 }))).toEqual({ steel_plate: 30, iron_gear: 15 });
        expect(getUpgradeParts(line('f', 'stone_furnace', 'smelt_iron', { tier: 3 }))).toBeUndefined();
    });

    it('a linha pronta soma as peças e não compra nada sem elas', () => {
        const oil = INDUSTRY_BLUEPRINTS.find(b => b.id === 'bp_oil_petrochem')!;
        const buyMachine = vi.fn();
        const parts = { steel_plate: 100, basic_circuit: 70 };
        expect(evaluateBlueprint(oil, { gold: 1e9, era: 2 })).toMatchObject({ parts, hasParts: false, canBuild: false });
        expect(deployBlueprint(oil, { buyMachine, addNode: vi.fn() }, { gold: 1e9, era: 2, inventory: { steel_plate: 100, basic_circuit: 69 } }))
            .toEqual({ deployed: false, reason: 'missing_parts' });
        expect(buyMachine).not.toHaveBeenCalled();
        deployBlueprint(oil, { buyMachine, addNode: vi.fn() }, { gold: 1e9, era: 2, inventory: parts });
        expect(buyMachine).toHaveBeenCalledWith(2_125_000, expect.any(Function), parts);
    });

    it('o clique duplo no mesmo quadro gasta as peças uma vez só', () => {
        const hook = setup({ inventory: { steel_plate: 30, iron_gear: 20 } });
        const results: boolean[] = [];
        act(() => { for (let i = 0; i < 2; i++) results.push(hook.current.spendParts({ steel_plate: 20, iron_gear: 20 })); });
        expect(results).toEqual([true, false]);
        expect(hook.current.inventory).toMatchObject({ steel_plate: 10, iron_gear: 0 });
    });

    it('o Laboratório antigo devolve o que custou na época, não o preço de hoje', () => {
        expect(refundEarlyLabs({ nodes: [line('l', 'research_lab', '', { count: 2 })], inventory: {}, refund: 0 }, 2).refund).toBe(6000);
    });
});

describe('Silo', () => {
    const PARTS = { low_density_structure: 5, rocket_fuel: 5, rocket_control_unit: 5 };

    it('sem o Silo não há peça de foguete; ele é construído uma vez e fica salvo', () => {
        const hook = setup({ era: 4, inventory: PARTS });
        act(() => hook.current.buildRocketPart());
        expect(hook.current.rocketPartsBuilt).toBe(0);
        act(() => hook.current.buildSilo());
        act(() => hook.current.buildRocketPart());
        expect(hook.current.rocketPartsBuilt).toBe(1);
        expect(renderHook(() => useIndustry()).result.current.siloBuilt).toBe(true);
    });

    it('quem já montava ou lançou foguetes fica com o Silo', () => {
        expect(setup({ era: 4, rocketPartsBuilt: 3 }).current.siloBuilt).toBe(true);
        expect(setup({ era: 4, rocketsLaunched: 1 }).current.siloBuilt).toBe(true);
        expect(setup({ era: 4 }).current.siloBuilt).toBe(false);
    });
});

describe('Tela', () => {
    const show = (over: object, gold: number, initialTab?: 'research') => {
        const spies = { addNode: vi.fn(), spendParts: vi.fn(() => true), buildSilo: vi.fn(), buyMachine: vi.fn((_cost: number, execute: () => void) => execute()) };
        const industryState = {
            inventory: {}, nodes: [], era: 2, metrics: { flowPerSecond: {} }, removeNode: vi.fn(), updateNode: vi.fn(), buildRocketPart: vi.fn(), launchRocket: vi.fn(() => false), ...spies, ...over
        } as unknown as ComponentProps<typeof IndustryModal>['industryState'];
        render(<IndustryModal isOpen onClose={vi.fn()} industryState={industryState} gold={gold} buyMachine={spies.buyMachine} initialTab={initialTab} />);
        return spies;
    };

    it('mostra quanto falta de cada peça e trava o botão', () => {
        show({ inventory: { steel_plate: 12, basic_circuit: 40 } }, 1e9);
        const button = screen.getByTestId('buy-machine-oil_refinery');
        expect(button).toBeDisabled();
        expect(button).toHaveTextContent('1.200.000g');
        expect(button.querySelector('[data-testid="part-steel_plate"]')).toHaveTextContent('12/60');
        expect(screen.getByTestId('buy-machine-burner_miner')).toBeEnabled();
    });

    it('com ouro e peças, cobra os dois', () => {
        const spies = show({ inventory: { steel_plate: 60, basic_circuit: 40 } }, 1_200_000);
        fireEvent.click(screen.getByTestId('buy-machine-oil_refinery'));
        expect(spies.spendParts).toHaveBeenCalledWith({ steel_plate: 60, basic_circuit: 40 });
        expect(spies.buyMachine).toHaveBeenCalledWith(1_200_000, expect.any(Function));
        expect(spies.addNode).toHaveBeenCalledWith('oil_refinery');
    });

    it('o Silo aparece com o preço na aba Foguete', () => {
        const spies = show({ era: 4, inventory: { steel_plate: 500, processing_unit: 100 } }, 50_000_000, 'research');
        fireEvent.click(screen.getByTestId('build-silo'));
        expect(spies.buyMachine).toHaveBeenCalledWith(50_000_000, expect.any(Function));
        expect(spies.buildSilo).toHaveBeenCalled();
    });
});
