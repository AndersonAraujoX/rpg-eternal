import { beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { ARSENAL_LINES } from '../../engine/arsenal';
import {
    CARD_FUSION_COST, DEITY_OFFERING, FACTORY_PERKS, SIEGE_STRIKES, VOID_STABILIZER_COST, getFactoryPerks
} from '../../engine/factoryBonuses';
import { FACTORIO_TECHS, INDUSTRY_ITEMS, INDUSTRY_MODULES, RECIPES } from '../../engine/industry';
import { ORDER_CLIENTS, getOrderChoices } from '../../engine/industryOrders';
import { upgradeSavedFactory } from '../../engine/industrySave';
import { BACKROOMS_RESEARCHES } from '../../engine/backrooms';
import { useIndustry } from '../../hooks/useIndustry';
import { DRONE_CATALOG, LOGISTICS_ROUTES } from '../../hooks/useLogistics';

const ids = new Set(INDUSTRY_ITEMS.map(i => i.id));

describe('Itens da Indústria', () => {
    it('todo item alimenta o Arsenal, o foguete, a pesquisa, uma máquina, os drones ou uma encomenda', () => {
        const access = { megTechs: BACKROOMS_RESEARCHES.map(t => t.id) };
        const useful = new Set<string>([
            ...ARSENAL_LINES.map(l => l.itemId),
            'low_density_structure', 'rocket_fuel', 'rocket_control_unit', 'satellite',
            ...FACTORIO_TECHS.flatMap(t => Object.keys(t.cost)),
            ...Object.keys(INDUSTRY_MODULES),
            ...[...Object.values(DRONE_CATALOG), ...Object.values(LOGISTICS_ROUTES)].flatMap(x => Object.keys(x.cost.items)),
            ...ORDER_CLIENTS.flatMap(c => getOrderChoices(c, access)),
            'science_gray'
        ]);
        // O que entra na receita de algo útil também é útil
        for (let size = 0; size !== useful.size;) {
            size = useful.size;
            RECIPES.filter(r => Object.keys(r.outputs).some(o => useful.has(o))).forEach(r => Object.keys(r.inputs).forEach(i => useful.add(i)));
        }
        // Os dois isótopos saem da mesma receita
        expect([...ids].filter(id => !useful.has(id))).toEqual([]);
        expect(ids.size).toBeLessThanOrEqual(41);
    });

    it('nenhuma receita, pesquisa, custo ou bônus aponta para algo que não existe', () => {
        RECIPES.forEach(r => [...Object.keys(r.inputs), ...Object.keys(r.outputs)].forEach(id => expect(ids.has(id), `${r.id}: ${id}`).toBe(true)));
        FACTORIO_TECHS.forEach(t => t.boostedRecipes.forEach(id => expect(RECIPES.some(r => r.id === id), id).toBe(true)));
        FACTORY_PERKS.forEach(p => expect(FACTORIO_TECHS.some(t => t.id === p.techId), p.id).toBe(true));
        [DEITY_OFFERING, CARD_FUSION_COST, VOID_STABILIZER_COST, ...Object.values(SIEGE_STRIKES)].forEach(c => expect(ids.has(c.itemId), c.itemId).toBe(true));
    });
});

describe('Bônus que não dependem mais de itens', () => {
    it('vêm da pesquisa ou do que o save antigo já tinha', () => {
        expect(getFactoryPerks()).toEqual([]);
        expect(getFactoryPerks(['tech_nuclear_power'], ['reality_anchor'])).toEqual(['portal_stabilizer', 'reality_anchor']);
    });
});

describe('Save antigo', () => {
    beforeEach(() => localStorage.clear());

    it('troca os itens cortados, guarda o bônus e devolve o excedente em ouro', () => {
        const r = upgradeSavedFactory([], { transport_belt: 30, iron_gear: 5, siege_catapult: 2, reality_anchor: 3, dark_matter: 2.9, almond_water: 4, coal: 7 });
        expect(r.inventory).toEqual({ iron_gear: 35, overcharged_ammo: 16, coal: 7 });
        expect(r.keptPerks).toEqual(['reality_anchor']);
        expect(r.refund).toBe(2 * 85000 + 2 * 2500);
    });

    it('converte uma vez só e mantém o bônus ao recarregar', () => {
        localStorage.setItem('rpg_eternal_industry', JSON.stringify({
            inventory: { portal_stabilizer: 1, inserter: 4 }, unlockedTechs: [], nodes: [{ id: 'b', machineId: 'assembler_1', recipeId: 'craft_belt', count: 2 }],
            orders: { town: { done: 3, skips: 0, size: 3, itemId: 'dense_concrete' } }, selectedBeltTier: 'red', selectedInserterTier: 'fast'
        }));
        const first = renderHook(() => useIndustry()).result;
        act(() => undefined);
        expect(first.current.keptPerks).toEqual(['portal_stabilizer']);
        expect(first.current.nodes).toMatchObject([{ machineId: 'assembler_1', recipeId: '', count: 2 }]);
        expect(first.current.orders?.town).toEqual({ done: 3, skips: 0, size: 3 });
        const saved = JSON.parse(localStorage.getItem('rpg_eternal_industry')!);
        expect(saved).not.toHaveProperty('selectedBeltTier');
        const again = renderHook(() => useIndustry()).result;
        expect(again.current.keptPerks).toEqual(['portal_stabilizer']);
        expect(again.current.inventory).toMatchObject({ basic_circuit: 8 });
    });
});
