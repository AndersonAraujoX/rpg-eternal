import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useGame } from '../../hooks/useGame';
import { INITIAL_HEROES } from '../../engine/initialData';

const SAVE_KEY = 'rpg_eternal_save_v6';
const id = (cls: string) => INITIAL_HEROES.find(h => h.class === cls)!.id;
const heroes = INITIAL_HEROES.map(h => ({
    ...h, unlocked: ['Warrior', 'Fisherman', 'Druid'].includes(h.class),
    assignment: h.class === 'Warrior' ? 'combat' : 'none'
}));
const mount = (extra: object = {}) => {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ heroes, gold: 1e6, divinity: 50, voidMatter: 0, ...extra }));
    return renderHook(() => useGame());
};
const run = (seconds: number) => { for (let i = 0; i < seconds; i += 5) act(() => { vi.advanceTimersByTime(5000); }); };

beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

describe('Ofícios no jogo', () => {
    it('pescador e jardineiro produzem sozinhos, cansam e sobrevivem ao recarregar', () => {
        const { result, unmount } = mount();
        act(() => {
            result.current.offices.assign('fishing', 0, id('Fisherman'));
            result.current.offices.assign('garden', 0, id('Druid'));
        });
        run(100);
        const g = result.current;
        expect(g.heroes.find(h => h.id === id('Fisherman'))).toMatchObject({ assignment: 'office' });
        expect(g.heroes.find(h => h.id === id('Fisherman'))!.fatigue).toBeGreaterThan(0);
        expect(g.resources.fish).toBeGreaterThanOrEqual(3);
        expect(g.offices.state.garden.produced).toBeGreaterThan(0);
        expect(g.gardenPlots.filter(p => p.seed).length).toBeGreaterThan(0);

        act(() => { window.dispatchEvent(new Event('pagehide')); });
        unmount();
        const again = renderHook(() => useGame());
        act(() => { vi.advanceTimersByTime(2000); });
        expect(again.result.current.offices.state.fishing.slots[0]).toBe(id('Fisherman'));
        expect(again.result.current.offices.views.fishing.worker?.id).toBe(id('Fisherman'));
    }, 30000);

    it('não tira o último herói do combate', () => {
        const { result } = mount();
        act(() => { result.current.offices.assign('fishing', 0, id('Warrior')); });
        expect(result.current.offices.state.fishing.slots[0]).toBeNull();
        expect(result.current.heroes.find(h => h.id === id('Warrior'))!.assignment).toBe('combat');
    });

    it('o Mercado cobra na moeda certa e entrega o item', () => {
        const crate = { id: 'gold_crate_0', name: 'Carga', description: '', cost: 2, currency: 'divinity' as const, stock: 1, type: 'potion', value: 100000, emoji: '💰' };
        const potion = { ...crate, id: 'void_potion_1', cost: 50000, currency: 'gold' as const, value: 5 };
        const { result } = mount({ marketStock: [crate, potion], marketTimer: 3000 });
        const before = { gold: result.current.gold, divinity: result.current.divinity };
        act(() => { result.current.buyMarketItem(crate); });
        expect(result.current.divinity).toBe(before.divinity - 2);
        expect(result.current.gold).toBe(before.gold + 100000);
        act(() => { result.current.buyMarketItem(potion); });
        expect(result.current.voidMatter).toBe(5);
        expect(result.current.marketStock).toHaveLength(0);
    });

    const crew = (free: string[]) => INITIAL_HEROES.map(h => ({
        ...h, unlocked: h.class === 'Warrior' || free.includes(h.class), assignment: h.class === 'Warrior' ? 'combat' : 'none'
    }));

    it('o Mestre envia uma vez, espera a volta e reenvia a mesma expedição', () => {
        const { result } = mount({ heroes: crew(['Ranger', 'Mage']) });
        act(() => { result.current.offices.assign('expeditions', 0, id('Ranger')); });
        run(10);
        expect(result.current.activeExpeditions).toHaveLength(1);
        expect(result.current.activeExpeditions[0]).toMatchObject({ id: 'exp_forest', heroIds: [id('Mage')] });
        expect(result.current.activeExpeditions[0].duration).toBeLessThan(300);
        expect(result.current.heroes.find(h => h.id === id('Mage'))!.assignment).toBe('expedition');
        expect(result.current.offices.state.expeditions.produced).toBe(1);
        run(300);
        expect(result.current.offices.state.expeditions.produced).toBe(2);
        expect(result.current.activeExpeditions).toHaveLength(1);
    }, 30000);

    const trend = (type: string, multiplier: number) => ({ type, multiplier, name: '', description: '', endTime: Date.now() + 3.6e6 });
    const ores = { copper: 1000, iron: 1000 };

    it('o Mercador vende na alta, guarda a reserva e compra a lista uma vez por unidade', () => {
        const egg = { id: 'gold_crate_0', name: 'Carga', description: '', cost: 2, currency: 'divinity', stock: 2, type: 'potion', value: 100000, emoji: '' };
        const { result } = mount({
            heroes: crew(['Rogue']), resources: ores, marketTrend: trend('boom', 2), marketStock: [egg], marketTimer: 3000
        });
        act(() => {
            result.current.offices.updateSettings({ wishlist: ['gold_crate'] });
            result.current.offices.assign('market', 0, id('Rogue'));
        });
        const { divinity } = result.current;
        run(10);
        expect(result.current.resources.copper).toBeGreaterThanOrEqual(100);
        expect(result.current.resources.copper).toBeLessThan(1000);
        expect(result.current.offices.state.market.produced).toBeGreaterThan(0);
        expect(result.current.divinity).toBe(divinity - 4);
        expect(result.current.marketStock).toHaveLength(0);
    }, 30000);

    it('o Mercador guarda os minérios fora da alta', () => {
        const { result } = mount({ heroes: crew(['Rogue']), resources: ores, marketTrend: trend('neutral', 1) });
        act(() => { result.current.offices.assign('market', 0, id('Rogue')); });
        run(10);
        expect(result.current.resources.copper).toBeGreaterThanOrEqual(1000);
        expect(result.current.offices.state.market.produced).toBe(0);
        expect(result.current.offices.views.market.note).toMatch(/alta/);
    }, 30000);

    it('o Sacerdote oferece até a reserva e as vendas do Mercador viram favor', () => {
        const { result } = mount({
            heroes: crew(['Paladin', 'Rogue']), souls: 11000, patronDeity: 'aurelius', deityLevel: 20, deityFavor: 0,
            resources: ores, marketTrend: trend('boom', 2)
        });
        act(() => {
            result.current.offices.updateSettings({
                offerings: { souls: { enabled: true, reserve: 1000 }, divinity: { enabled: false, reserve: 0 } }
            });
            result.current.offices.assign('altar', 0, id('Paladin'));
            result.current.offices.assign('market', 0, id('Rogue'));
        });
        run(10);
        expect(result.current.deityFavor).toBeGreaterThanOrEqual(150); // 1800 minérios / 10
        const beforeOffering = result.current.deityFavor;
        run(600);
        expect(result.current.offices.state.altar.produced).toBeGreaterThanOrEqual(1);
        expect(result.current.souls).toBeGreaterThanOrEqual(1000);
        expect(result.current.deityFavor).toBeGreaterThanOrEqual(beforeOffering + 500);
        expect(result.current.offices.views.market.boosts).toContain('Aurelius +50%');
    }, 30000);

    it('o Purificador acalma quem está abalado e remove só a maldição marcada', () => {
        const { result } = mount({
            heroes: crew(['Healer', 'Mage']).map(h => (h.class === 'Warrior' ? { ...h, insanity: 50, curses: ['blood', 'evil'] } : h))
        });
        const warrior = () => result.current.heroes.find(h => h.id === id('Warrior'))!;
        act(() => {
            result.current.offices.updateSettings({ cureCurses: ['blood'] });
            result.current.offices.assign('sanctuary', 0, id('Healer'));
            result.current.offices.assign('pantheon', 0, id('Mage'));
        });
        const { gold } = result.current;
        run(5);
        expect(warrior().curses).toEqual(['evil']);
        expect(result.current.gold).toBeLessThan(gold);
        run(60);
        expect(warrior().insanity).toBeLessThanOrEqual(45);
        expect(warrior().insanity).toBeGreaterThan(30);
        expect(result.current.offices.views.sanctuary.boosts[0]).toMatch(/Guardião/);
        expect(result.current.heroes.find(h => h.id === id('Mage'))!.fatigue).toBeGreaterThan(0);
    }, 30000);

    it('ao voltar, aplica os ganhos offline uma única vez e mostra o resumo', () => {
        const staff: Record<string, string> = {
            Fisherman: 'fishing', Druid: 'garden', Ranger: 'expeditions', Paladin: 'altar', Healer: 'sanctuary'
        };
        const officesState = Object.fromEntries(Object.entries(staff).map(([cls, office]) => [office, { slots: [id(cls), null] }]));
        const { result } = mount({
            heroes: crew([...Object.keys(staff), 'Mage']).map(h => ({
                ...h, assignment: staff[h.class] ? 'office' : h.assignment, insanity: h.class === 'Warrior' ? 80 : 0
            })),
            officesState: { ...officesState, settings: { offerings: { souls: { enabled: true, reserve: 0 } } } },
            souls: 25000, patronDeity: 'gaya', deityLevel: 1, deityFavor: 0, lastSaveTime: Date.now() - 2 * 3600 * 1000
        });
        const step = (n: number) => { for (let i = 0; i < n; i++) act(() => { vi.advanceTimersByTime(100); }); };
        step(40);
        const g = result.current;
        expect(g.offlineGains).toMatch(/Ofícios da Vila\nPesca: \+\d+ peixes/);
        expect(g.offlineGains).toMatch(/Jardim: .*\nExpedições: \d+ de volta.*\nAltar: 5 oferendas \(25\.000 Almas\)\.\nSantuário: -80/);
        expect(g.resources.fish).toBeGreaterThan(200);
        expect(Object.values(g.fusion.state.fishSpecies).reduce((a, b) => a + b, 0)).toBeGreaterThan(10);
        expect(g.heroes.find(h => h.id === id('Warrior'))!.insanity).toBe(0);
        expect(g.deityLevel).toBe(2); // 5 x 500 = 2500 de favor: gasta 1000 e sobra 1500
        expect(g.activeExpeditions.length).toBeLessThanOrEqual(1);
        const trips = g.offices.state.expeditions.produced;
        expect(trips).toBeGreaterThan(15);
        const fish = g.resources.fish;
        step(40);
        expect(result.current.resources.fish).toBeLessThan(fish + 5);
        expect(result.current.offices.state.expeditions.produced).toBeLessThanOrEqual(trips + 1);
    }, 30000);

    it('o Mercador vende na alta enquanto você está fora', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.4); // tendência "bull"
        const { result } = mount({
            heroes: crew(['Rogue']).map(h => (h.class === 'Rogue' ? { ...h, assignment: 'office' } : h)), resources: ores,
            marketTrend: trend('neutral', 1), officesState: { market: { slots: [id('Rogue'), null] } }, lastSaveTime: Date.now() - 2 * 3600 * 1000
        });
        run(5);
        vi.restoreAllMocks();
        expect(result.current.offlineGains).toMatch(/Mercado: \+[\d.]+ de Ouro em minérios/);
        expect(result.current.resources.copper).toBeLessThan(1000);
        expect(result.current.offices.state.market.produced).toBeGreaterThan(20000);
    }, 30000);
});
