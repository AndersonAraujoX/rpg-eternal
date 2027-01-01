import { beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { ARSENAL_LINES } from '../../engine/arsenal';
import {
    CARD_FUSION_COST, DEITY_OFFERING, FACTORY_PERKS, SIEGE_STRIKES, VOID_STABILIZER_COST, getFactoryPerks
} from '../../engine/factoryBonuses';
import { INDUSTRY_ITEMS, INDUSTRY_MODULES, RECIPES, SPACE_TECH } from '../../engine/industry';
import { ORDER_CLIENTS, getOrderChoices } from '../../engine/industryOrders';
import { upgradeSavedFactory } from '../../engine/industrySave';
import { ERA_PROJECTS, RECIPE_ERAS } from '../../engine/industryEras';
import { useIndustry } from '../../hooks/useIndustry';
import { DRONE_CATALOG, LOGISTICS_ROUTES } from '../../hooks/useLogistics';

const ids = new Set(INDUSTRY_ITEMS.map(i => i.id));

describe('Itens da Indústria', () => {
    it('todo item alimenta o Arsenal, o foguete, a cota de uma era, uma máquina, os drones ou uma encomenda', () => {
        const useful = new Set<string>([
            ...ARSENAL_LINES.map(l => l.itemId),
            'low_density_structure', 'rocket_fuel', 'rocket_control_unit', 'satellite',
            ...Object.keys(SPACE_TECH.cost),
            ...ERA_PROJECTS.flatMap(p => Object.keys(p.quota)),
            ...Object.keys(INDUSTRY_MODULES),
            ...[...Object.values(DRONE_CATALOG), ...Object.values(LOGISTICS_ROUTES)].flatMap(x => Object.keys(x.cost.items)),
            ...ORDER_CLIENTS.flatMap(c => ([0, 1, 2, 3, 4] as const).flatMap(era => getOrderChoices(c, { era })))
        ]);
        // O que entra na receita de algo útil também é útil
        for (let size = 0; size !== useful.size;) {
            size = useful.size;
            RECIPES.filter(r => Object.keys(r.outputs).some(o => useful.has(o))).forEach(r => Object.keys(r.inputs).forEach(i => useful.add(i)));
        }
        // Os dois isótopos saem da mesma receita
        expect([...ids].filter(id => !useful.has(id))).toEqual([]);
        expect(ids.size).toBeLessThanOrEqual(38);
    });

    it('nenhuma receita, era, custo ou bônus aponta para algo que não existe', () => {
        RECIPES.forEach(r => [...Object.keys(r.inputs), ...Object.keys(r.outputs)].forEach(id => expect(ids.has(id), `${r.id}: ${id}`).toBe(true)));
        Object.keys(RECIPE_ERAS).forEach(id => expect(RECIPES.some(r => r.id === id), id).toBe(true));
        ERA_PROJECTS.forEach(p => expect(FACTORY_PERKS.some(perk => perk.era === p.era), p.name).toBe(true));
        [DEITY_OFFERING, CARD_FUSION_COST, VOID_STABILIZER_COST, ...Object.values(SIEGE_STRIKES)].forEach(c => expect(ids.has(c.itemId), c.itemId).toBe(true));
    });
});

describe('Bônus que não dependem mais de itens', () => {
    it('vêm da era construída ou do que o save antigo já tinha', () => {
        expect(getFactoryPerks()).toEqual([]);
        expect(getFactoryPerks(1, ['reality_anchor']).sort()).toEqual(['auto_fishing', 'forge_press', 'garden_irrigation', 'reality_anchor']);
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
