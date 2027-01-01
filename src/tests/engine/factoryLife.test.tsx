import React from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AirQualityPanel } from '../../components/industry/AirQualityPanel';
import { FactoryFlowMap } from '../../components/industry/FactoryFlowMap';
import { RECIPES, simulateIndustryTick, type MachineNode } from '../../engine/industry';
import { buildFactoryFlow, findBottleneck, getFlowChain } from '../../engine/industryFlow';
import { advanceIndustry, type IndustryProgress } from '../../engine/industryProgress';
import { AIR_BANDS, NATURE_CLEANING, getAirBand, getAirSpeed, getSmogTarget, sanitizeSmog } from '../../engine/pollution';
import { useIndustry } from '../../hooks/useIndustry';

const line = (id: string, machineId: string, recipeId: string, count = 1, modules?: string[]): MachineNode => ({ id, machineId, recipeId, count, modules });
const tick = (nodes: MachineNode[], inventory: Record<string, number> = {}) => simulateIndustryTick(nodes, inventory, 1);
const run = (nodes: MachineNode[], seconds: number, smog?: number) => {
    let state: IndustryProgress = { nodes, inventory: { coal: 1e6, iron_ore: 1e6 }, unlockedTechs: [], smog };
    for (let i = 0; i < seconds; i++) state = advanceIndustry(state, 1).state;
    return state;
};

describe('Poluição', () => {
    it('vapor suja, água e sol não', () => {
        expect(tick([line('s', 'steam_engine', 'gen_steam', 2)], { coal: 10 }).emission).toBe(60);
        expect(tick([line('w', 'water_wheel', 'gen_water', 9), line('p', 'solar_panel', 'gen_solar', 9)]).emission).toBe(0);
    });

    it('só polui quem trabalha, e o módulo de Eficiência corta a fumaça', () => {
        expect(tick([line('s', 'steam_engine', 'gen_steam')]).emission).toBe(0);
        const power = line('w', 'water_wheel', 'gen_water', 50);
        const normal = tick([power, line('f', 'electric_furnace', 'smelt_iron', 2)], { iron_ore: 100 }).emission;
        const efficient = tick([power, line('f', 'electric_furnace', 'smelt_iron', 2, ['efficiency_module_1', 'efficiency_module_1'])], { iron_ore: 100 }).emission;
        expect(normal).toBe(2);
        expect(efficient).toBeLessThan(normal);
    });

    it('fábrica a vapor fica pesada; com purificadores ela volta a respirar', () => {
        const dirty = [line('s', 'steam_engine', 'gen_steam', 4)];
        const smoky = run(dirty, 3000);
        expect(getAirBand(smoky.smog!).speed).toBeLessThan(1);
        const clean = run([...dirty, line('a', 'air_purifier', 'clean_air', 6)], 3000, smoky.smog);
        expect(getAirBand(clean.smog!).label).toBe('Ar limpo');
    });

    it('purificador sem energia não filtra', () => {
        expect(tick([line('a', 'air_purifier', 'clean_air', 2)]).cleaning).toBe(0);
        expect(tick([line('a', 'air_purifier', 'clean_air', 2), line('w', 'water_wheel', 'gen_water')]).cleaning).toBe(30);
    });

    it('fábrica pequena não pesa o ar, e o tamanho sozinho não condena a grande', () => {
        expect(getSmogTarget(NATURE_CLEANING, 0)).toBe(0);
        expect(getSmogTarget(2000, 1500)).toBeLessThan(AIR_BANDS[1].min);
        expect(getSmogTarget(2000, 0)).toBeGreaterThan(AIR_BANDS[3].min);
    });

    it('o ar muda o ritmo da produção', () => {
        const make = (smog: number) => advanceIndustry({ nodes: [line('m', 'burner_miner', 'mine_iron')], inventory: {}, unlockedTechs: [], smog }, 1).state.inventory.iron_ore;
        expect(make(0)).toBeCloseTo(1.05);
        expect(make(40)).toBeCloseTo(1);
        expect(make(70)).toBeCloseTo(0.9);
        expect(make(100)).toBeCloseTo(0.8);
        expect(getAirSpeed(undefined)).toBe(1);
    });

    describe('save', () => {
        beforeEach(() => localStorage.clear());

        it('guarda a fumaça e ignora valor estragado', () => {
            expect(sanitizeSmog('x')).toBeUndefined();
            expect(sanitizeSmog(900)).toBe(100);
            localStorage.setItem('rpg_eternal_industry', JSON.stringify({ inventory: {}, nodes: [], unlockedTechs: [], smog: 70 }));
            const { result } = renderHook(() => useIndustry());
            expect(result.current.smog).toBe(70);
            act(() => result.current.processTick(1));
            expect(result.current.smog).toBeLessThan(70);
        });
    });

    it('a tela mostra o nível, para onde vai e vende o Purificador', () => {
        const onBuyPurifier = vi.fn();
        const props: React.ComponentProps<typeof AirQualityPanel> = { smog: 70, emission: 100, cleaning: 0, purifiers: 0, price: 6000, gold: 1e5, lockText: null, onBuyPurifier };
        const { rerender } = render(<AirQualityPanel {...props} />);
        expect(screen.getByTestId('air-quality')).toHaveTextContent('Ar pesado: -10% de ritmo');
        expect(screen.getByTestId('air-quality')).toHaveTextContent('Subindo para 80%');
        fireEvent.click(screen.getByTestId('buy-machine-air_purifier'));
        expect(onBuyPurifier).toHaveBeenCalledTimes(1);
        rerender(<AirQualityPanel {...props} lockText="M.E.G.: Motor a Vapor (andar 16)" />);
        expect(screen.getByTestId('buy-machine-air_purifier')).toBeDisabled();
    });
});

describe('Diagrama de fluxo', () => {
    const nodes = [
        line('m', 'burner_miner', 'mine_iron'), line('f', 'stone_furnace', 'smelt_iron', 4),
        line('w', 'water_wheel', 'gen_water'), line('g', 'assembler_1', 'craft_gear'), line('c', 'assembler_1', 'craft_wire')
    ];
    const { lineStatus } = tick(nodes, { copper_ingot: 5 });
    const flow = buildFactoryFlow({ nodes, lineStatus, inventory: {} });
    const stage = (id: string) => flow.stages.find(s => s.id === id)!;

    it('ordena da matéria-prima ao produto e marca o que falta', () => {
        expect([stage('mine_iron'), stage('smelt_iron'), stage('craft_gear')].map(s => s.column)).toEqual([0, 1, 2]);
        expect(stage('stock:copper_ingot').state).toBe('stock');
        // A água não troca material com ninguém
        expect(stage('gen_water')).toBeUndefined();
        expect(flow.links.find(l => l.to === 'smelt_iron')?.state).toBe('short');
        const places = flow.stages.map(s => `${s.column}:${s.row}`);
        expect(new Set(places).size).toBe(places.length);
    });

    it('a cadeia junta quem abastece e quem depende', () => {
        expect([...getFlowChain(flow, 'smelt_iron')].sort()).toEqual(['craft_gear', 'mine_iron', 'smelt_iron']);
        expect(findBottleneck(flow)?.id).toBe('smelt_iron');
    });

    it('aguenta todas as receitas ao mesmo tempo', () => {
        const all = RECIPES.map(r => line(r.id, 'assembler_1', r.id));
        const big = buildFactoryFlow({ nodes: all, lineStatus: {}, inventory: {}, arsenal: { enabled: ['ammo', 'nuclear'], running: ['ammo'] } });
        big.links.forEach(l => expect(big.stages.some(s => s.id === l.from) && big.stages.some(s => s.id === l.to)).toBe(true));
        expect(big.links.some(l => l.to === 'arsenal:ammo')).toBe(true);
    });

    it('Arsenal sem estoque e sem fábrica aparece em falta; com estoque, espera a luta', () => {
        const arsenal = { enabled: ['shield' as const], running: [] };
        const states = (stock: number) => buildFactoryFlow({ nodes: [], lineStatus: {}, arsenal, inventory: { Field_Shield_Generators: stock } })
            .stages.map(s => s.state);
        expect(states(0)).toEqual(['missing', 'stopped']);
        expect(states(5)).toEqual(['stock', 'waiting']);
    });

    it('clicar em um produto destaca a cadeia e mostra a correção', () => {
        const onFix = vi.fn();
        render(<FactoryFlowMap nodes={nodes} lineStatus={lineStatus} inventory={{}} gold={1e6} onFix={onFix}
            getFix={() => ({ kind: 'expand', nodeId: 'm', count: 2, cost: 500, label: 'Ampliar Minério de Ferro' })} />);
        expect(screen.getByTestId('flow-detail')).toHaveTextContent('Gargalo: Placa de Ferro');
        fireEvent.click(screen.getByTestId('flow-stage-smelt_iron'));
        expect(screen.getByTestId('flow-stage-craft_wire')).toHaveClass('opacity-30');
        expect(screen.getByTestId('flow-stage-craft_gear')).not.toHaveClass('opacity-30');
        fireEvent.click(screen.getByText(/Ampliar Minério de Ferro/));
        expect(onFix).toHaveBeenCalledTimes(1);
    });
});
