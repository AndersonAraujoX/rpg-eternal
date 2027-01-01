import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import React, { type ComponentProps } from 'react';
import { BACKROOMS_RESEARCHES } from '../../engine/backrooms';
import { FACTORIO_TECHS, INDUSTRY_ITEMS, findRecipeFor, getItemEffort, getSurplusPrice, simulateIndustryTick, type MachineNode } from '../../engine/industry';
import {
    ORDER_CLIENTS, advanceOrder, canProduce, getOrder, getOrderChoices, sanitizeOrders, type OrdersState
} from '../../engine/industryOrders';
import { MAX_ROCKET_BONUSES, SPACE_TECH_ID, advanceIndustry, getRocketSpeed, getTechPoints, runIndustryOffline, type IndustryProgress } from '../../engine/industryProgress';
import { IndustryModal } from '../../components/modals/IndustryModal';
import { OfflineModal } from '../../components/modals/OfflineModal';
import { useIndustry } from '../../hooks/useIndustry';

const line = (id: string, machineId: string, recipeId: string, count = 1): MachineNode => ({ id, machineId, recipeId, count });
const START = { megTechs: [], backroomsFloor: 1 };
const FULL = { megTechs: BACKROOMS_RESEARCHES.map(t => t.id), backroomsFloor: 100 };
const state = (over: Partial<IndustryProgress> = {}): IndustryProgress =>
    ({ inventory: {}, nodes: [line('m', 'burner_miner', 'mine_iron', 2)], unlockedTechs: [], ...over });

describe('Encomendas', () => {
    it('pedem só o que a fábrica consegue fazer, em qualquer fase', () => {
        ORDER_CLIENTS.forEach(client => {
            expect(getOrderChoices(client, START).length).toBeGreaterThan(0);
            expect(getOrderChoices(client, FULL)).toHaveLength(5);
            [START, FULL].forEach(access => getOrderChoices(client, access).forEach(id => {
                expect(canProduce(id, access), id).toBe(true);
                expect(INDUSTRY_ITEMS.some(i => i.id === id), id).toBe(true);
            }));
        });
        expect(getItemEffort('iron_gear')).toBe(8);
    });

    it('crescem a cada entrega, variam o item e pagam mais', () => {
        let orders: OrdersState = {};
        const first = getOrder('town', orders, FULL)!;
        const items = new Set<string>();
        for (let i = 0; i < 10; i++) {
            items.add(getOrder('town', orders, FULL)!.itemId);
            orders = advanceOrder('town', orders, FULL, true);
        }
        expect(items.size).toBe(5);
        expect(getOrder('town', orders, FULL)!.reward.gold!).toBeGreaterThan(first.reward.gold! * 2);
    });

    it('XP da guilda e sucata crescem bem menos que o pedido', () => {
        const at = (client: 'guild' | 'meg', size: number) => getOrder(client, { [client]: { done: size, skips: 0, size } }, FULL)!.reward;
        expect(at('guild', 30).guildXp! / at('guild', 0).guildXp!).toBeLessThan(6);
        expect(at('meg', 40).scrap).toBe(20);
    });

    it('vender nunca rende mais por esforço que entregar para a Vila', () => {
        INDUSTRY_ITEMS.filter(i => findRecipeFor(i.id)).forEach(i => {
            expect(getSurplusPrice(i.id) / getItemEffort(i.id), i.id).toBeLessThan(10);
        });
    });

    it('só os primeiros foguetes aceleram a fábrica', () => {
        expect(getRocketSpeed(1)).toBeCloseTo(1.02);
        expect(getRocketSpeed(5000)).toBe(getRocketSpeed(MAX_ROCKET_BONUSES));
    });

    it('trocar o pedido muda o item sem aumentar o tamanho; o pedido preso não muda com novas pesquisas', () => {
        const before = getOrder('guild', {}, FULL)!;
        const skipped = advanceOrder('guild', {}, FULL, false);
        expect(getOrder('guild', skipped, FULL)!.itemId).not.toBe(before.itemId);
        expect(skipped.guild).toMatchObject({ done: 0, skips: 1 });
        const early = advanceOrder('meg', {}, START, true);
        expect(getOrder('meg', early, FULL)!.itemId).toBe(getOrder('meg', early, START)!.itemId);
    });

    it('save estragado não quebra', () => {
        expect(sanitizeOrders({ town: { done: -3, skips: 'x', itemId: 'nada' }, guild: null, outro: 1 })).toEqual({ town: { done: 0, skips: 0, size: 0 } });
        // Save de antes do novo crescimento: o pedido volta a um tamanho possível
        expect(sanitizeOrders({ town: { done: 900, skips: 2 } }).town).toEqual({ done: 900, skips: 2, size: 20 });
        expect(sanitizeOrders('x')).toEqual({});
    });
});

describe('Produção offline', () => {
    it('rende metade do ritmo e informa o saldo', () => {
        const { state: next, report } = runIndustryOffline(state(), 8 * 3600);
        expect(next.inventory.iron_ore).toBeCloseTo(8 * 3600 * 1.05, -1); // Ar limpo: +5%
        expect(report!.gained.iron_ore).toBeGreaterThanOrEqual(8 * 3600 - 1);
        expect(runIndustryOffline(state(), 600, 1.5).state.inventory.iron_ore).toBeCloseTo(945, 0);
    });

    it('uma cadeia com carvão e energia rende o mesmo que segundo a segundo', () => {
        const nodes = [
            { ...line('c', 'burner_miner', 'mine_coal'), tier: 2 }, line('s', 'steam_engine', 'gen_steam'),
            { ...line('i', 'burner_miner', 'mine_iron', 2), tier: 2 }, line('f', 'stone_furnace', 'smelt_iron', 8), line('g', 'assembler_1', 'craft_gear', 2)
        ];
        const seconds = 12 * 3600;
        let exact = state({ nodes, inventory: { coal: 20 } });
        for (let i = 0; i < seconds / 2; i++) exact = advanceIndustry(exact, 1).state;
        const { state: fast } = runIndustryOffline(state({ nodes, inventory: { coal: 20 } }), seconds);
        ['coal', 'iron_gear'].forEach(id => expect(Math.abs(fast.inventory[id] / exact.inventory[id] - 1), id).toBeLessThan(0.02));
    });

    it('conclui a pesquisa e nada acontece sem fábrica ou sem tempo', () => {
        const nodes = [line('w', 'solar_panel', 'gen_solar', 20), line('l', 'research_lab', '', 10)];
        const { state: next, report } = runIndustryOffline(state({ nodes, inventory: { science_red: 5000 }, activeResearch: 'tech_automation_1' }), 8 * 3600);
        expect(next.unlockedTechs).toEqual(['tech_automation_1']);
        expect(report!.techs).toEqual(['tech_automation_1']);
        const empty = state({ nodes: [] });
        expect(runIndustryOffline(empty, 1000)).toEqual({ state: empty, report: null });
        expect(runIndustryOffline(state(), NaN).report).toBeNull();
    });

    it('a tela de volta mostra o que a fábrica fez', () => {
        render(<OfflineModal offlineGains="Fora por 60 min." factoryReport={{ seconds: 3600, gained: { iron_ore: 1500, iron_gear: 20 }, techs: ['tech_automation_1'] }} onClose={vi.fn()} />);
        const text = screen.getByTestId('factory-offline').textContent!;
        expect(text).toContain('+1.500');
        expect(text.indexOf('Engrenagem')).toBeLessThan(text.indexOf('Minério'));
        expect(text).toContain('Pesquisa concluída');
    });
});

describe('Foguete e pesquisa espacial', () => {
    it('cada foguete acelera a fábrica em 2%', () => {
        expect(advanceIndustry(state({ rocketsLaunched: 5 }), 1).state.inventory.iron_ore).toBeCloseTo(2.2);
    });

    it('a pesquisa repete, fica mais cara e dá produtos grátis', () => {
        const tech = FACTORIO_TECHS.find(t => t.id === SPACE_TECH_ID)!;
        const start = state({ nodes: [line('p', 'solar_panel', 'gen_solar', 9), line('l', 'research_lab', '', 5)], inventory: { science_white: 9 }, activeResearch: SPACE_TECH_ID, researchProgress: { [SPACE_TECH_ID]: 499.5 } });
        const after = advanceIndustry(start, 1).state;
        expect(after).toMatchObject({ spaceProductivityLevel: 1, activeResearch: SPACE_TECH_ID, unlockedTechs: [], researchProgress: { [SPACE_TECH_ID]: 0 } });
        expect(getTechPoints(tech, 1)).toBe(1000);
        expect(advanceIndustry(state({ spaceProductivityLevel: 5 }), 1).state.inventory.iron_ore).toBeCloseTo(2.2);
    });
});

describe('Ligação com o save e a tela', () => {
    beforeEach(() => localStorage.clear());
    const setup = (saved: object) => {
        localStorage.setItem('rpg_eternal_industry', JSON.stringify({ inventory: {}, unlockedTechs: [], nodes: [], ...saved }));
        return renderHook(() => useIndustry()).result;
    };

    const STOCK = { iron_gear: 1e4, transport_belt: 1e4, basic_circuit: 1e4, hydroponic_irrigation: 1e4, copper_ingot: 1e4, iron_ingot: 1e4 };

    it('entregar cobra os itens uma vez só, mesmo com clique duplo', () => {
        const hook = setup({ inventory: { stone: 1500, ...STOCK }, orders: { town: { done: 0, skips: 0, itemId: 'stone' } } });
        const order = getOrder('town', hook.current.orders, START)!;
        expect(order).toMatchObject({ itemId: 'stone', amount: 600, reward: { gold: 6000 } });
        const paid: boolean[] = [];
        act(() => { paid.push(hook.current.deliverOrder(order, START), hook.current.deliverOrder(order, START)); });
        expect(paid).toEqual([true, false]);
        expect(hook.current.inventory.stone).toBe(900);
        const next = getOrder('town', hook.current.orders, START)!;
        act(() => { paid.push(hook.current.deliverOrder(next, START)); });
        expect(paid).toEqual([true, false, true]);
        expect(JSON.parse(localStorage.getItem('rpg_eternal_industry')!).orders.town.done).toBe(2);
    });

    it('save antigo com a pesquisa espacial concluída vira nível 1 e guarda o ritmo do último segundo', () => {
        const hook = setup({ unlockedTechs: [SPACE_TECH_ID, 'tech_rocket_silo'] });
        expect(hook.current.spaceProductivityLevel).toBe(1);
        expect(hook.current.unlockedTechs).toEqual(['tech_rocket_silo']);
        act(() => hook.current.processTick(1.3, 0.1));
        expect(JSON.parse(localStorage.getItem('rpg_eternal_industry')!)).toMatchObject({ tickSpeed: 1.3, tickCostReduction: 0.1, spaceProductivityLevel: 1 });
    });

    it('lançar o foguete só dá certo com as 100 peças e o satélite', () => {
        const hook = setup({ rocketPartsBuilt: 100, inventory: { satellite: 1 } });
        let ok = false;
        act(() => { ok = hook.current.launchRocket(); });
        expect(ok).toBe(true);
        expect(hook.current.rocketsLaunched).toBe(1);
        act(() => { ok = hook.current.launchRocket(); });
        expect(ok).toBe(false);
    });

    it('a aba mostra os pedidos, paga ao entregar e explica quem ainda não pede', () => {
        const nodes = [line('m', 'burner_miner', 'mine_stone')];
        const deliverOrder = vi.fn(() => true);
        const onOrderReward = vi.fn();
        const industryState = {
            inventory: { stone: 700 }, orders: { town: { done: 0, skips: 0, itemId: 'stone' } }, nodes, unlockedTechs: [], metrics: simulateIndustryTick(nodes, {}, 1), deliverOrder, skipOrder: vi.fn(),
            addNode: vi.fn(), removeNode: vi.fn(), updateNode: vi.fn(), startResearch: vi.fn(), buildRocketPart: vi.fn(), launchRocket: vi.fn(() => false)
        } as unknown as ComponentProps<typeof IndustryModal>['industryState'];
        render(<IndustryModal isOpen onClose={vi.fn()} industryState={industryState} gold={0} buyMachine={vi.fn()} onOrderReward={onOrderReward} orderClients={{ town: true, guild: false, meg: true }} />);
        expect(screen.getByText('1 pronta')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: /Encomendas/ }));
        expect(screen.getByText('Funde uma guilda para receber pedidos dela.')).toBeTruthy();
        const [town, meg] = screen.getAllByRole('button', { name: 'Entregar' }) as HTMLButtonElement[];
        expect(meg.disabled).toBe(true);
        fireEvent.click(town);
        expect(deliverOrder).toHaveBeenCalledTimes(1);
        expect(onOrderReward).toHaveBeenCalledWith({ gold: 6000 });
    });
});
