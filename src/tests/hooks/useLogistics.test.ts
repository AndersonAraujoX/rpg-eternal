import { StrictMode, createElement, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import {
    DRONE_CATALOG, DRONE_SPEED_UPGRADE_ID, INITIAL_LOGISTICS_STATE, LOGISTICS_HUBS, LOGISTICS_ROUTES,
    LOGISTICS_ROUTE_IDS, MAX_DRONES, MAX_STORAGE_LEVEL, getDroneCost, getStarlightDroneBonus,
    hydrateLogisticsState, useLogistics, type LogisticsRouteId, type LogisticsState
} from '../../hooks/useLogistics';
import type { IndustryState } from '../../hooks/useIndustry';
import type { GardenPlot, Resources } from '../../engine/types';
import { INDUSTRY_ITEMS } from '../../engine/industry';
import { SEEDS } from '../../engine/types';
import { getDoctrineEffects } from '../../data/prestige.constants';
import { IndustryModal } from '../../components/modals/IndustryModal';
import { StarlightModal } from '../../components/modals/StarlightModal';

const NOW = 1_800_000_000_000;

interface World {
    gold?: number;
    resources?: Partial<Resources>;
    inventory?: Record<string, number>;
    plots?: GardenPlot[];
    power?: number;
    starlightUpgrades?: Record<string, number>;
    automationMult?: number;
}

const addLog = vi.fn();
const addHerbSpecies = vi.fn();

/** Jogo mínimo com os mesmos setters de useGame/useIndustry, em StrictMode para expor updaters impuros. */
const setup = (world: World = {}, saved?: unknown) => {
    const hook = renderHook(() => {
        const [gold, setGold] = useState(world.gold ?? 0);
        const [resources, setResources] = useState<Resources>({
            copper: 0, iron: 0, mithril: 0, fish: 0, herbs: 0, starFragments: 0, ...world.resources
        });
        const [industry, setIndustryState] = useState<IndustryState>({
            inventory: world.inventory ?? {}, nodes: [], unlockedTechs: []
        });
        const [gardenPlots, setGardenPlots] = useState<GardenPlot[]>(world.plots ?? []);
        const logistics = useLogistics({
            gold, resources, gardenPlots,
            industryInventory: industry.inventory,
            powerAvailableMW: world.power ?? 100,
            starlightUpgrades: world.starlightUpgrades ?? {},
            automationMult: world.automationMult ?? 1,
            setGold, setResources, setGardenPlots, setIndustryState, addHerbSpecies, addLog
        });
        return { gold, resources, inventory: industry.inventory, gardenPlots, logistics, setIndustryState };
    }, { wrapper: StrictMode });
    if (saved !== undefined) act(() => hook.result.current.logistics.hydrate(saved));
    return hook.result;
};

const network = (routes: LogisticsRouteId[], drones: Partial<LogisticsState['drones']> = { mk2: 1 }): LogisticsState => ({
    ...INITIAL_LOGISTICS_STATE,
    drones: { ...INITIAL_LOGISTICS_STATE.drones, ...drones },
    routes: Object.fromEntries(routes.map(id => [id, { active: true, progress: 0, delivered: 0 }]))
});

const seconds = (n: number) => {
    for (let i = 0; i < n; i++) act(() => { vi.advanceTimersByTime(1000); });
};

const statusOf = (result: ReturnType<typeof setup>, id: LogisticsRouteId) =>
    result.current.logistics.reports.find(r => r.id === id)?.status;

beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    addLog.mockClear();
    addHerbSpecies.mockClear();
});

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

describe('useLogistics - transferências', () => {
    it('conserva itens ao levar cobre da Mina para a Indústria', () => {
        // Arrange
        const result = setup({ resources: { copper: 500 }, inventory: { copper_ore: 7 } }, network(['mine_copper']));

        // Act
        seconds(10);

        // Assert — Mk2: 15 × 2 / 10s = 3 por segundo
        expect(result.current.resources.copper).toBe(470);
        expect(result.current.inventory.copper_ore).toBe(37);
        expect(result.current.logistics.state.routes.mine_copper?.delivered).toBe(30);
    });

    it('acumula viagens parciais em vez de mover frações de item', () => {
        // Arrange — Mk1: 0,5 por segundo
        const result = setup({ resources: { copper: 500 } }, network(['mine_copper'], { mk1: 1 }));

        // Act & Assert
        seconds(1);
        expect(result.current.resources.copper).toBe(500);
        seconds(1);
        expect(result.current.resources.copper).toBe(499);
        expect(result.current.inventory.copper_ore).toBe(1);
    });

    it('converte 20 aços em 1 mithril sem consumir lotes incompletos', () => {
        // Arrange — reserva de 20: só há um lote de 20 disponível
        const result = setup({ inventory: { steel_plate: 59.5 } }, network(['forge_mithril']));

        // Act
        seconds(5);

        // Assert
        expect(result.current.inventory.steel_plate).toBe(39.5);
        expect(result.current.resources.mithril).toBe(1);
        expect(statusOf(result, 'forge_mithril')).toBe('source_empty');
    });

    it('respeita débitos da Indústria enfileirados no mesmo instante do tick', () => {
        // Arrange — 25 placas, reserva de 20: a fábrica consome 23 antes de os drones saírem
        const result = setup({ inventory: { iron_ingot: 25 } }, network(['forge_iron']));

        // Act
        act(() => {
            result.current.setIndustryState(prev => ({
                ...prev, inventory: { ...prev.inventory, iron_ingot: prev.inventory.iron_ingot - 23 }
            }));
            vi.advanceTimersByTime(1000);
        });

        // Assert
        expect(result.current.inventory.iron_ingot).toBe(2);
        expect(result.current.resources.iron).toBe(0);
    });

    it('para com a origem na reserva mínima', () => {
        // Arrange
        const reserve = LOGISTICS_HUBS.copper.reserve;
        const result = setup({ resources: { copper: reserve } }, network(['mine_copper']));

        // Act
        seconds(5);

        // Assert
        expect(result.current.resources.copper).toBe(reserve);
        expect(result.current.inventory.copper_ore).toBeUndefined();
        expect(statusOf(result, 'mine_copper')).toBe('source_empty');
    });

    it('para com o destino cheio e nunca ultrapassa a capacidade', () => {
        // Arrange
        const capacity = LOGISTICS_HUBS.copper_ore.capacity;
        const result = setup({ resources: { copper: 500 }, inventory: { copper_ore: capacity - 2 } }, network(['mine_copper']));

        // Act
        seconds(5);

        // Assert
        expect(result.current.inventory.copper_ore).toBe(capacity);
        expect(result.current.resources.copper).toBe(498);
        expect(statusOf(result, 'mine_copper')).toBe('target_full');
    });

    it('para sem energia excedente e desacelera com energia parcial', () => {
        // Arrange — Mk2 pede 1,2 MW
        const dark = setup({ resources: { copper: 500 }, power: 0 }, network(['mine_copper']));
        const half = setup({ resources: { copper: 500 }, power: 0.6 }, network(['mine_copper']));

        // Act
        seconds(10);

        // Assert
        expect(dark.current.resources.copper).toBe(500);
        expect(statusOf(dark, 'mine_copper')).toBe('no_power');
        expect(half.current.resources.copper).toBe(485);
        expect(half.current.logistics.power.efficiency).toBe(0.5);
    });

    it('prioriza rotas quando faltam drones e não move rotas desligadas', () => {
        // Arrange
        const result = setup(
            { resources: { copper: 500 }, inventory: { iron_ingot: 500 } },
            network(['mine_copper', 'forge_iron'])
        );

        // Act
        seconds(2);

        // Assert
        expect(statusOf(result, 'mine_copper')).toBe('running');
        expect(statusOf(result, 'forge_iron')).toBe('waiting_drone');

        // Act
        act(() => result.current.logistics.toggleRoute('mine_copper'));
        const copper = result.current.resources.copper;
        seconds(2);

        // Assert
        expect(statusOf(result, 'mine_copper')).toBe('off');
        expect(result.current.resources.copper).toBe(copper);
        expect(result.current.resources.iron).toBeGreaterThan(0);
    });
});

describe('useLogistics - velocidade', () => {
    it('acelera a frota com o upgrade Starlight', () => {
        // Arrange
        const starlightUpgrades = { [DRONE_SPEED_UPGRADE_ID]: 5 };
        const result = setup({ resources: { copper: 500 }, starlightUpgrades }, network(['mine_copper']));

        // Act
        seconds(10);

        // Assert — +100%: 60 em vez de 30
        expect(result.current.inventory.copper_ore).toBe(60);
        expect(getStarlightDroneBonus({ [DRONE_SPEED_UPGRADE_ID]: 99 })).toBe(1);
    });

    it('corta a vazão pela metade na Doutrina Arcana', () => {
        // Arrange
        const { automationMult } = getDoctrineEffects('arcane');
        const result = setup({ resources: { copper: 500 }, automationMult }, network(['mine_copper']));

        // Act
        seconds(10);

        // Assert
        expect(result.current.inventory.copper_ore).toBe(15);
        expect(result.current.logistics.reports.find(r => r.id === 'mine_copper')?.ratePerSecond).toBeCloseTo(1.5);
    });
});

describe('useLogistics - colheita passiva', () => {
    const plot = (id: number, ageSeconds: number): GardenPlot => ({
        id, unlocked: true, seed: 'moonleaf', growth: 0, plantedAt: NOW - ageSeconds * 1000
    });

    it('colhe só canteiros maduros, credita a espécie e replanta pagando a semente', () => {
        // Arrange
        const result = setup({ gold: 1000, plots: [plot(0, 3600), plot(1, 10)] }, network(['garden_harvest']));

        // Act
        seconds(1);

        // Assert
        const { herbs } = result.current.resources;
        const { min, max } = SEEDS.moonleaf.harvestYield;
        expect(herbs).toBeGreaterThanOrEqual(min);
        expect(herbs).toBeLessThanOrEqual(max);
        expect(addHerbSpecies).toHaveBeenCalledExactlyOnceWith('spirit_lotus', herbs);
        expect(result.current.gold).toBe(1000 - SEEDS.moonleaf.cost);
        expect(result.current.gardenPlots[0]).toMatchObject({ seed: 'moonleaf', growth: 0, plantedAt: NOW + 1000 });
        expect(result.current.gardenPlots[1]).toEqual(plot(1, 10));
    });

    it('deixa o canteiro vazio quando o replantio está desligado ou falta ouro', () => {
        // Arrange
        const off = setup({ gold: 1000, plots: [plot(0, 3600)] }, { ...network(['garden_harvest']), autoReplant: false });
        const poor = setup({ gold: 5, plots: [plot(0, 3600)] }, network(['garden_harvest']));

        // Act
        seconds(1);

        // Assert
        expect(off.current.gardenPlots[0].seed).toBeNull();
        expect(off.current.gold).toBe(1000);
        expect(poor.current.gardenPlots[0].seed).toBeNull();
        expect(poor.current.gold).toBe(5);
    });
});

describe('useLogistics - construção', () => {
    it('cobra uma única vez em clique duplo quando só há saldo para um drone', () => {
        // Arrange
        const cost = getDroneCost('mk1', 0);
        const result = setup({ gold: cost.gold + 1, inventory: { ...cost.items } });

        // Act
        act(() => {
            result.current.logistics.buildDrone('mk1');
            result.current.logistics.buildDrone('mk1');
        });

        // Assert
        expect(result.current.logistics.state.drones.mk1).toBe(1);
        expect(result.current.gold).toBe(1);
        expect(result.current.inventory).toEqual({ iron_gear: 0, basic_circuit: 0 });
        expect(addLog).toHaveBeenCalledWith(expect.stringContaining('Requer'), 'error');
    });

    it('abre a rota debitando o custo e não cobra de novo pela mesma rota', () => {
        // Arrange
        const { cost } = LOGISTICS_ROUTES.mine_iron;
        const result = setup({ gold: cost.gold * 3, inventory: { transport_belt: cost.items.transport_belt * 3 } });

        // Act
        act(() => {
            result.current.logistics.openRoute('mine_iron');
            result.current.logistics.openRoute('mine_iron');
        });

        // Assert
        expect(result.current.gold).toBe(cost.gold * 2);
        expect(result.current.inventory.transport_belt).toBe(cost.items.transport_belt * 2);
        expect(statusOf(result, 'mine_iron')).toBe('no_drones');
    });

    it('usa apenas itens que existem na Indústria', () => {
        // Arrange
        const known = new Set(INDUSTRY_ITEMS.map(i => i.id));
        const used = [
            ...Object.values(DRONE_CATALOG).flatMap(d => Object.keys(d.cost.items)),
            ...LOGISTICS_ROUTE_IDS.flatMap(id => Object.keys(LOGISTICS_ROUTES[id].cost.items)),
            ...Object.values(LOGISTICS_HUBS).filter(h => h.ref.store === 'industry').map(h => h.ref.key)
        ];

        // Act
        const unknown = used.filter(id => !known.has(id));

        // Assert
        expect(unknown).toEqual([]);
    });
});

describe('hydrateLogisticsState', () => {
    it('volta ao estado inicial com save ausente ou inválido', () => {
        // Arrange
        const inputs: unknown[] = [null, undefined, 'x', 42, [], {}, { drones: 'x', routes: [], storageLevel: NaN }];

        // Act & Assert
        for (const input of inputs) expect(hydrateLogisticsState(input)).toEqual(INITIAL_LOGISTICS_STATE);
    });

    it('descarta valores corrompidos, limita a frota e preserva o que é válido', () => {
        // Arrange
        const saved = {
            drones: { mk1: 999, mk2: -4, mk3_starlight: 2, mk9: 1 },
            routes: { mine_copper: { active: true, progress: 7, delivered: 12 }, rota_falsa: { active: true }, mine_iron: null },
            storageLevel: 500,
            autoReplant: false
        };

        // Act
        const result = hydrateLogisticsState(saved);

        // Assert
        expect(result).toEqual({
            drones: { mk1: MAX_DRONES - 2, mk2: 0, mk3_starlight: 2 },
            routes: { mine_copper: { active: true, progress: 0, delivered: 12 } },
            storageLevel: MAX_STORAGE_LEVEL,
            autoReplant: false
        });
    });

    it('sobrevive a uma ida e volta por JSON', () => {
        // Arrange
        const state = network(['mine_copper', 'garden_harvest'], { mk1: 2, mk3_starlight: 1 });

        // Act
        const result = hydrateLogisticsState(JSON.parse(JSON.stringify(state)));

        // Assert
        expect(result).toEqual(state);
    });
});

describe('Interface da logística', () => {
    const industryState = {
        inventory: {}, nodes: [], unlockedTechs: [],
        metrics: { powerGenerated: 0, powerConsumed: 0, powerEfficiency: 1, flowPerSecond: {}, labsActiveCount: 0 }
    } as unknown as React.ComponentProps<typeof IndustryModal>['industryState'];
    const props = { isOpen: true, onClose: vi.fn(), industryState, gold: 0, buyMachine: vi.fn() };

    it('esconde a aba sem a prop logistics', () => {
        // Arrange & Act
        render(createElement(IndustryModal, props));

        // Assert
        expect(screen.queryByTestId('industry-logistics-tab-btn')).toBeNull();
    });

    it('mostra o motivo da parada e desliga a rota pela aba', () => {
        // Arrange
        const result = setup({ resources: { copper: 500 }, power: 0 }, network(['mine_copper']));
        const view = render(createElement(IndustryModal, { ...props, logistics: result.current.logistics }));
        fireEvent.click(screen.getByTestId('industry-logistics-tab-btn'));
        const row = within(screen.getByTestId('logistics-route-mine_copper'));
        expect(row.getByText(/sem energia excedente/)).toBeInTheDocument();

        // Act
        fireEvent.click(row.getByText('Desligar'));
        view.rerender(createElement(IndustryModal, { ...props, logistics: result.current.logistics }));

        // Assert
        expect(row.getByText('Desligada')).toBeInTheDocument();
    });

    it('mostra o bônus dos drones no StarlightModal', () => {
        // Arrange & Act
        render(createElement(StarlightModal, {
            isOpen: true, onClose: vi.fn(), starlight: 0, upgrades: { [DRONE_SPEED_UPGRADE_ID]: 2 }, onBuy: vi.fn()
        }));

        // Assert
        expect(screen.getByTestId('starlight-drone-bonus')).toHaveTextContent('+40% de velocidade');
    });
});
