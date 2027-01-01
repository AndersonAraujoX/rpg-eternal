import { describe, expect, it } from 'vitest';
import { INDUSTRY_ITEMS, RECIPES } from '../../engine/industry';
import {
    COSMIC_SCIENCE, ERA_PROJECTS, LIMINAL_SCIENCE, STEAM_SCIENCE, advanceEra, calculateQuotaEta, convertLegacyScience, deliverToQuota,
    getAdvanceBlock, getNextProject, getQuotaLines, resolveSavedEra, sanitizeQuotaDelivery, type EraState
} from '../../engine/industryEras';

describe('calculateQuotaEta', () => {
    it.each([
        [90, 1, 'Faltam 1m 30s no ritmo atual', 90],
        [10, 4, 'Faltam 3s no ritmo atual', 3],
        [7200, 1, 'Faltam 2h 0m no ritmo atual', 7200]
    ])('faltando %d a %d por segundo', (missing, rate, text, seconds) => {
        const eta = calculateQuotaEta(missing, rate);
        expect(eta).toEqual({ status: 'running', seconds, text });
    });

    it.each([0, -2, NaN, Infinity * 0, Number.MIN_VALUE])('ritmo %d conta como parado', rate => {
        expect(calculateQuotaEta(50, rate)).toEqual({ status: 'stopped', seconds: null, text: 'Parado — sem produção' });
    });

    it.each([[0, 0], [-5, 1], [0, NaN]])('já concluído (%d, %d)', (missing, rate) => {
        expect(calculateQuotaEta(missing, rate).status).toBe('done');
    });
});

describe('Projetos de era', () => {
    it('são quatro, com uma ciência por era e só itens que existem', () => {
        expect(ERA_PROJECTS.map(p => p.era)).toEqual([1, 2, 3, 4]);
        expect(new Set(ERA_PROJECTS.map(p => p.scienceId)).size).toBe(4);
        ERA_PROJECTS.flatMap(p => [p.scienceId, ...Object.keys(p.quota)]).forEach(id => {
            expect(INDUSTRY_ITEMS.some(i => i.id === id), id).toBe(true);
            if (id !== COSMIC_SCIENCE) expect(RECIPES.some(r => r.outputs[id]), id).toBe(true);
        });
    });

    it('a cota nunca pede a ciência da própria era, que ainda não dá para fazer', () => {
        ERA_PROJECTS.forEach(p => expect(p.quota[p.scienceId]).toBeUndefined());
    });

    it('a entrega tira do estoque só o que falta', () => {
        const state: EraState = { era: 0, inventory: { iron_ingot: 500, iron_gear: 30.9 } };
        const after = deliverToQuota(state);
        expect(after.inventory.iron_ingot).toBe(300);
        expect(after.inventory.iron_gear).toBeCloseTo(0.9);
        expect(after.quotaDelivered).toEqual({ iron_ingot: 200, iron_gear: 30 });
        expect(deliverToQuota(after)).toBe(after);
    });

    it('o tempo desconta o que já está no estoque', () => {
        const [plates, gears] = getQuotaLines({ era: 0, inventory: { iron_ingot: 80 }, quotaDelivered: { iron_ingot: 60 } }, { iron_ingot: 1 });
        expect(plates).toMatchObject({ delivered: 60, ready: 80, eta: { seconds: 60 } });
        expect(gears.eta.status).toBe('stopped');
    });

    it('avança com cota completa e planta, e zera as entregas', () => {
        const full: EraState = { era: 0, inventory: {}, quotaDelivered: { iron_ingot: 200, iron_gear: 100 } };
        expect(getAdvanceBlock({ ...full, quotaDelivered: {} }, 1)).toBe('quota');
        expect(getAdvanceBlock(full, 0)).toBe('blueprint');
        expect(advanceEra(full, 0)).toBe(full);
        expect(advanceEra(full, 1)).toMatchObject({ era: 1, quotaDelivered: {} });
    });

    it('sem a planta a cota já pode ser entregue', () => {
        const state: EraState = { era: 1, inventory: { steel_plate: 10 } };
        expect(getAdvanceBlock(state, 1)).toBe('quota');
        expect(deliverToQuota(state).quotaDelivered).toEqual({ steel_plate: 10 });
    });

    it('depois do Foguete não há mais projeto', () => {
        const end: EraState = { era: 4, inventory: { iron_ingot: 999 } };
        expect(getNextProject(4)).toBeNull();
        expect(getAdvanceBlock(end, 4)).toBe('finished');
        expect(deliverToQuota(end)).toBe(end);
    });
});

describe('Saves antigos', () => {
    it.each([
        [[], 0],
        [['tech_automation_1', 'tech_logistics_1'], 0],
        [['tech_steel_processing'], 1],
        [['tech_steel_processing', 'tech_modules'], 2],
        [['tech_nuclear_power'], 3],
        [['tech_rocket_silo'], 4],
        [['desconhecida'], 0]
    ])('pesquisas %j viram a era %d', (unlockedTechs, era) => {
        expect(resolveSavedEra(undefined, { unlockedTechs })).toBe(era);
    });

    it('vale o que a fábrica já opera e os foguetes', () => {
        const nodes = [{ machineId: 'nuclear_reactor', recipeId: 'gen_nuclear' }];
        expect(resolveSavedEra(undefined, { nodes })).toBe(3);
        expect(resolveSavedEra(undefined, { nodes: [{ machineId: 'stone_furnace', tier: 2, recipeId: '' }] })).toBe(1);
        expect(resolveSavedEra(undefined, { megTechs: ['large_mining'] })).toBe(2);
        // Receitas que eram livres desde o começo não empurram a era
        expect(resolveSavedEra(undefined, { nodes: [{ machineId: 'assembler_1', recipeId: 'craft_field_shield_generators' }] })).toBe(0);
        expect(resolveSavedEra(undefined, { rocketsLaunched: 1 })).toBe(4);
    });

    it('a era salva vence; valor estragado é recalculado', () => {
        expect(resolveSavedEra(1, { unlockedTechs: ['tech_rocket_silo'] })).toBe(1);
        expect(resolveSavedEra(9, { unlockedTechs: ['tech_modules'] })).toBe(2);
        expect(resolveSavedEra('2', {})).toBe(0);
    });

    it('limpa entregas estragadas ou de outra era', () => {
        expect(sanitizeQuotaDelivery({ iron_ingot: 999, iron_gear: 'x', steel_plate: 5 }, 0)).toEqual({ iron_ingot: 200 });
        expect(sanitizeQuotaDelivery(null, 0)).toEqual({});
        expect(sanitizeQuotaDelivery({ iron_ingot: 5 }, 4)).toEqual({});
    });

    it('converte as ciências antigas sem perder nenhuma, uma vez só', () => {
        const once = convertLegacyScience({ science_red: 5, science_green: 10, science_gray: 1, science_purple: 7, iron_ore: 3 });
        expect(once).toEqual({ [STEAM_SCIENCE]: 16, [LIMINAL_SCIENCE]: 7, iron_ore: 3 });
        expect(convertLegacyScience(once)).toEqual(once);
    });
});
