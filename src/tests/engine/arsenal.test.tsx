import React from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ArsenalHud } from '../../components/ArsenalHud';
import { ArsenalPanel } from '../../components/industry/ArsenalPanel';
import {
    ARSENAL_LINES, NEUTRAL_ARSENAL, getArsenalEffects, getArsenalPower, isFighting, sanitizeArsenal, supplyArsenal, toggleArsenalLine, type ArsenalState
} from '../../engine/arsenal';
import { INDUSTRY_ITEMS, MACHINES, RECIPES } from '../../engine/industry';
import { useIndustry } from '../../hooks/useIndustry';
import { nextUltimateCharge } from '../../hooks/useCombatLoop';

// Nenhuma pesquisa feita
const access = { unlockedTechs: [] as string[], megTechs: [] as string[], backroomsFloor: 1 };
const on = (...enabled: ArsenalState['enabled']): ArsenalState => ({ enabled, running: [] });

describe('Arsenal Contínuo: regras', () => {
    it('toda linha usa um item e uma receita que existem', () => {
        ARSENAL_LINES.forEach(line => {
            expect(INDUSTRY_ITEMS.some(i => i.id === line.itemId), line.itemId).toBe(true);
            expect(RECIPES.find(r => r.id === line.recipeId)?.outputs[line.itemId]).toBeGreaterThan(0);
        });
    });

    it('uma Máquina de Montagem 1 sustenta munição, adrenalina ou escudo', () => {
        const speed = MACHINES.find(m => m.id === 'assembler_1')!.speedMultiplier!;
        ARSENAL_LINES.filter(l => l.id !== 'nuclear').forEach(line => {
            const recipe = RECIPES.find(r => r.id === line.recipeId)!;
            expect(recipe.outputs[line.itemId] * speed / recipe.time).toBeCloseTo(1 / line.secondsPerItem);
        });
    });

    it('com estoque, gasta o item e dá o bônus; sem estoque, o bônus some', () => {
        let state = on('ammo');
        let inventory: Record<string, number> = { overcharged_ammo: 1 };
        let active = 0;
        for (let i = 0; i < 60; i++) {
            ({ state, inventory } = supplyArsenal(state, inventory, 1, true));
            if (state.running.length) active++;
        }
        // Um item dura 30 s (o último segundo pode se perder no arredondamento)
        expect(active).toBeGreaterThanOrEqual(29);
        expect(active).toBeLessThanOrEqual(30);
        expect(inventory.overcharged_ammo).toBeGreaterThanOrEqual(0);
        expect(getArsenalEffects(state.running)).toEqual(NEUTRAL_ARSENAL);
    });

    it('linha parada só volta com 10 s de reserva, sem piscar', () => {
        expect(supplyArsenal(on('ammo'), { overcharged_ammo: 9 / 30 }, 1, true).state.running).toEqual([]);
        expect(supplyArsenal(on('ammo'), { overcharged_ammo: 11 / 30 }, 1, true).state.running).toEqual(['ammo']);
    });

    it('fora de combate não gasta nada nem deixa bônus ativo', () => {
        const inventory = { overcharged_ammo: 5 };
        const res = supplyArsenal({ enabled: ['ammo'], running: ['ammo'] }, inventory, 1, false);
        expect(res.inventory).toBe(inventory);
        expect(res.state).toEqual({ enabled: ['ammo'], running: [] });
    });

    it('só as linhas ligadas gastam', () => {
        const res = supplyArsenal(on('shield'), { overcharged_ammo: 5, Field_Shield_Generators: 5 }, 1, true);
        expect(res.inventory.overcharged_ammo).toBe(5);
        expect(res.inventory.Field_Shield_Generators).toBeLessThan(5);
    });

    it('as quatro juntas multiplicam o dano, seguram o relógio e carregam o Ultimate', () => {
        const all = getArsenalEffects(ARSENAL_LINES.map(l => l.id));
        expect(all.damageMult).toBeCloseTo(1.15 * 1.08 * 1.2);
        expect(all.critChance).toBeCloseTo(0.15);
        expect(all).toMatchObject({ bossTimerRate: 0.75, ultimateMult: 2, freezeImmune: true });
        expect(nextUltimateCharge(0, all.ultimateMult).nextCharge).toBe(10);
        expect(nextUltimateCharge(0).nextCharge).toBe(5);
    });

    it('cada linha tem um efeito só dela: a Adrenalina dá crítico, não dano', () => {
        const effects = ARSENAL_LINES.map(l => JSON.stringify(l.effects));
        expect(new Set(effects).size).toBe(ARSENAL_LINES.length);
        const adrenaline = getArsenalEffects(['adrenaline']);
        expect(adrenaline).toEqual({ ...NEUTRAL_ARSENAL, critChance: 0.15 });
        // 10% de crítico em dobro vira 25%: dano médio de 1,1 para 1,25
        expect(getArsenalPower(adrenaline, 0.1, 0)).toBeCloseTo(1.25 / 1.1);
        expect(getArsenalPower(adrenaline, 0.1, 1)).toBeGreaterThan(getArsenalPower(adrenaline, 0.1, 0));
        expect(getArsenalPower(NEUTRAL_ARSENAL, 0.1, 0)).toBe(1);
    });

    it('save antigo ou estragado começa com tudo desligado; ligadas voltam paradas', () => {
        expect(sanitizeArsenal(undefined)).toEqual({ enabled: [], running: [] });
        expect(sanitizeArsenal({ enabled: 'x' })).toEqual({ enabled: [], running: [] });
        expect(sanitizeArsenal({ enabled: ['nuclear', 'hack'], running: ['nuclear'] })).toEqual({ enabled: ['nuclear'], running: [] });
    });

    it('desligar corta o bônus na hora', () => {
        expect(toggleArsenalLine({ enabled: ['ammo'], running: ['ammo'] }, 'ammo')).toEqual({ enabled: [], running: [] });
    });

    it('há luta com herói em combate ou na Torre', () => {
        expect(isFighting([{ assignment: 'combat', unlocked: true }])).toBe(true);
        expect(isFighting([{ assignment: 'mine', unlocked: true }])).toBe(false);
        expect(isFighting([], { active: true })).toBe(true);
    });
});

describe('Arsenal Contínuo: fábrica', () => {
    beforeEach(() => localStorage.clear());
    const save = (stock: number) => localStorage.setItem('rpg_eternal_industry', JSON.stringify({
        inventory: { gold: 0, overcharged_ammo: stock }, nodes: [], unlockedTechs: [], arsenal: { enabled: ['ammo'] }
    }));

    it('o segundo da fábrica abastece a linha, e a escolha fica salva', () => {
        save(5);
        const { result } = renderHook(() => useIndustry());
        act(() => result.current.processTick(2, 0, true));
        // Fábrica em dobro não gasta o Arsenal em dobro
        expect(result.current.inventory.overcharged_ammo).toBeCloseTo(5 - 1 / 30);
        expect(result.current.arsenal?.running).toEqual(['ammo']);
        expect(result.current.metrics.flowPerSecond.overcharged_ammo * 2).toBeCloseTo(-1 / 30);
        expect(JSON.parse(localStorage.getItem('rpg_eternal_industry')!).arsenal.enabled).toEqual(['ammo']);
    });

    it('sem luta, o estoque fica intacto', () => {
        save(5);
        const { result } = renderHook(() => useIndustry());
        act(() => result.current.processTick(1));
        expect(result.current.inventory.overcharged_ammo).toBe(5);
        expect(result.current.arsenal?.running).toEqual([]);
    });
});

describe('Arsenal Contínuo: tela', () => {
    const show = (props: Partial<React.ComponentProps<typeof ArsenalPanel>> = {}) => render(
        <ArsenalPanel inventory={{}} netPerSecond={() => 0} access={access} fighting onToggle={vi.fn()} {...props} />
    );

    it('liga uma linha e mostra quanto dura o estoque', () => {
        const onToggle = vi.fn();
        show({ inventory: { overcharged_ammo: 10 }, arsenal: { enabled: ['ammo'], running: ['ammo'] }, netPerSecond: () => -1 / 30, onToggle });
        expect(screen.getByTestId('arsenal-ammo')).toHaveTextContent('Acaba em 5 min');
        expect(screen.getByText('Agora: +15% de dano')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('switch', { name: 'Munição Sobrecarregada' }));
        expect(onToggle).toHaveBeenCalledWith('ammo');
    });

    it('avisa quando a fábrica sustenta e quando falta estoque', () => {
        show({ inventory: { overcharged_ammo: 10 }, arsenal: { enabled: ['ammo', 'adrenaline'], running: ['ammo'] } });
        expect(screen.getByTestId('arsenal-ammo')).toHaveTextContent('A fábrica sustenta o gasto');
        expect(screen.getByTestId('arsenal-adrenaline')).toHaveTextContent('Parada: falta estoque');
    });

    it('item que a fábrica ainda não faz fica bloqueado e diz o que falta', () => {
        show();
        expect(screen.getByRole('switch', { name: 'Célula Nuclear' })).toBeDisabled();
        expect(screen.getByTestId('arsenal-nuclear')).toHaveTextContent(/Falta /);
    });
});

describe('Arsenal Contínuo: barra de combate', () => {
    const show = (props: Partial<React.ComponentProps<typeof ArsenalHud>> = {}) => render(
        <ArsenalHud inventory={{}} netPerSecond={() => 0} fighting onOpen={vi.fn()} {...props} />
    );

    it('mostra só as linhas ligadas e avisa quando o estoque seca', () => {
        const onOpen = vi.fn();
        show({ arsenal: { enabled: ['ammo', 'shield'], running: ['ammo'] }, inventory: { overcharged_ammo: 50 }, onOpen });
        expect(screen.getByTestId('arsenal-hud-ammo')).toHaveAttribute('data-status', 'sustained');
        expect(screen.getByTestId('arsenal-hud-shield')).toHaveTextContent('Escudo: sem estoque');
        expect(screen.queryByTestId('arsenal-hud-nuclear')).toBeNull();
        fireEvent.click(screen.getByTestId('arsenal-hud'));
        expect(onOpen).toHaveBeenCalledTimes(1);
    });

    it('mostra o tempo quando está acabando; fora de luta só espera', () => {
        const arsenal: ArsenalState = { enabled: ['ammo'], running: ['ammo'] };
        const { unmount } = show({ arsenal, inventory: { overcharged_ammo: 2 }, netPerSecond: () => -1 / 30 });
        expect(screen.getByTestId('arsenal-hud-ammo')).toHaveTextContent('Munição: 60 s');
        unmount();
        show({ arsenal, fighting: false });
        expect(screen.getByTestId('arsenal-hud-ammo')).toHaveAttribute('data-status', 'waiting');
    });

    it('sem linha ligada a barra não aparece', () => {
        const { container } = show();
        expect(container).toBeEmptyDOMElement();
    });
});
