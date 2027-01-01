import { createElement, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import {
    ABYSSAL_MAX_DEPTH, ABYSSAL_SCRAP_COST, ABYSSAL_WIPE_FATIGUE, ABYSSAL_WIPE_INSANITY, EXPEDITION_DAILY_LIMIT,
    INITIAL_EXPEDITION_MODES_STATE, hydrateExpeditionModesState, useExpeditionModes,
    type ExpeditionModes, type ExpeditionModesState
} from '../../hooks/useExpeditionModes';
import { INITIAL_HEROES } from '../../engine/initialData';
import { RiftModal } from '../../components/modals/RiftModal';

const NOON = new Date(2026, 0, 10, 12).getTime();
const DAY = 24 * 3600 * 1000;

interface Setup { scrap?: number; insanity?: number; rng?: () => number }

/** Carteira com estado real, para que cobranças e créditos em dobro apareçam no saldo. */
const setup = ({ scrap = 100, insanity = 0, rng = () => 0.5 }: Setup = {}) => {
    const clock = { now: NOON };
    const addLog = vi.fn();
    const view = renderHook(() => {
        const [heroes, setHeroes] = useState([{ ...INITIAL_HEROES[0], unlocked: true, assignment: 'combat' as const, insanity, fatigue: 0 }]);
        const [riftFragments, setRiftFragments] = useState(0);
        const [backroomsResources, setBackroomsResources] = useState({ scrap, almondWater: 0, anomalyParts: 0 });
        const modes = useExpeditionModes({
            heroes, backroomsResources,
            setHeroes: setHeroes as never, setRiftFragments, setBackroomsResources: setBackroomsResources as never,
            addLog, rng, now: () => clock.now
        });
        return { modes, heroes, riftFragments, scrap: backroomsResources.scrap };
    });
    const get = () => view.result.current;
    const run = (action: (m: ExpeditionModes) => void) => act(() => action(get().modes));
    return { get, run, addLog, clock };
};
type Game = ReturnType<typeof setup>;

const clearAbyssalFloor = ({ get, run }: Game, choice: 'optionA' | 'optionB' = 'optionA') => {
    for (let node = get().modes.state.abyssal?.currentNodeId; node; node = get().modes.state.abyssal?.currentNodeId) {
        const id = node;
        run(m => id.endsWith('_2') ? m.chooseMoral(id, choice) : m.advanceAbyssal(id));
    }
};

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('Expedição Abissal', () => {
    it('conclui a corrida e credita a recompensa uma única vez, mesmo com clique duplo', () => {
        // Arrange
        const game = setup();
        game.run(m => m.startAbyssal());
        clearAbyssalFloor(game);
        const loot = game.get().modes.state.abyssal!.collectedScraps;
        // Act
        game.run(m => { m.concludeAbyssal(); m.concludeAbyssal(); });
        // Assert: 25 por andar + 10 pela bênção
        expect(loot).toBeGreaterThan(50);
        expect(game.get().scrap).toBe(100 - ABYSSAL_SCRAP_COST + loot);
        expect(game.get().riftFragments).toBe(35);
        expect(game.get().modes.state).toMatchObject({ abyssal: null, lastReport: { outcome: 'victory' } });
    });

    it('o dilema moral altera sanidade, vida e bússola', () => {
        const game = setup();
        game.run(m => m.startAbyssal());
        const [first, moral] = game.get().modes.state.abyssal!.nodes;
        game.run(m => m.advanceAbyssal(first.id));
        const before = game.get().modes.state.abyssal!;

        game.run(m => m.chooseMoral(moral.id, 'optionA'));

        const after = game.get().modes.state.abyssal!;
        expect(after.party[0].sanity).toBe(before.party[0].sanity - 15);
        expect(after.moralCompass).toBe(-25);
        expect(after.collectedScraps).toBe(before.collectedScraps + 50);
    });

    it('sem sucata suficiente não entra nem gasta entrada', () => {
        const game = setup({ scrap: ABYSSAL_SCRAP_COST - 1 });
        game.run(m => m.startAbyssal());
        expect(game.get().modes.state).toEqual(INITIAL_EXPEDITION_MODES_STATE);
        expect(game.get().scrap).toBe(ABYSSAL_SCRAP_COST - 1);
        expect(game.addLog).toHaveBeenCalledWith(expect.stringContaining('Sucatas'), 'error');
    });

    it('clique duplo não cobra duas entradas nem resolve duas salas', () => {
        const game = setup();
        game.run(m => { m.startAbyssal(); m.startAbyssal(); });
        const [first] = game.get().modes.state.abyssal!.nodes;
        game.run(m => { m.advanceAbyssal(first.id); m.advanceAbyssal(first.id); });
        expect(game.get().scrap).toBe(100 - ABYSSAL_SCRAP_COST);
        expect(game.get().modes.state.daily.abyssal).toBe(1);
        expect(game.get().modes.state.abyssal!.nodes.filter(n => n.cleared)).toHaveLength(1);
    });

    it('recuar no primeiro andar paga metade da sucata e nenhuma energia de fenda', () => {
        const game = setup();
        game.run(m => m.startAbyssal());
        game.run(m => m.advanceAbyssal(m.state.abyssal!.currentNodeId!));
        const loot = game.get().modes.state.abyssal!.collectedScraps;
        game.run(m => m.retreatAbyssal());
        expect(game.get().scrap).toBe(100 - ABYSSAL_SCRAP_COST + Math.floor(loot / 2));
        expect(game.get().riftFragments).toBe(0);
        expect(game.get().modes.state.lastReport?.outcome).toBe('escaped');
    });

    it('a morte da equipe paga 30% da sucata e cansa os heróis', () => {
        const game = setup();
        game.run(m => m.startAbyssal());
        const run = game.get().modes.state.abyssal!;
        game.run(m => m.hydrate({
            ...m.state,
            abyssal: { ...run, collectedScraps: 96, party: run.party.map(p => ({ ...p, hp: 1 })), nodes: run.nodes.map((n, i) => i ? n : { ...n, type: 'encounter' }) }
        }));
        game.run(m => m.advanceAbyssal(run.currentNodeId!));
        // 96 + 6 do confronto = 102
        expect(game.get().scrap).toBe(100 - ABYSSAL_SCRAP_COST + 30);
        expect(game.get().riftFragments).toBe(5);
        expect(game.get().heroes[0]).toMatchObject({ fatigue: ABYSSAL_WIPE_FATIGUE, insanity: ABYSSAL_WIPE_INSANITY });
        expect(game.get().modes.state).toMatchObject({ abyssal: null, lastReport: { outcome: 'wiped' } });
    });

    it('o limite diário bloqueia a quarta entrada e renova no dia seguinte', () => {
        const game = setup({ scrap: 1000 });
        for (let i = 0; i <= EXPEDITION_DAILY_LIMIT; i++) game.run(m => { m.startAbyssal(); m.retreatAbyssal(); });
        expect(game.get().scrap).toBe(1000 - EXPEDITION_DAILY_LIMIT * ABYSSAL_SCRAP_COST);
        game.clock.now += DAY;
        game.run(m => m.startAbyssal());
        expect(game.get().modes.state.abyssal).not.toBeNull();
    });

    it('a insanidade do herói reduz a sanidade inicial', () => {
        const game = setup({ insanity: 50 });
        game.run(m => m.startAbyssal());
        expect(game.get().modes.state.abyssal!.party[0]).toMatchObject({ sanity: 50, mentalState: 'paranoid' });
    });

    it('não desce além do último andar', () => {
        const game = setup();
        game.run(m => m.startAbyssal());
        const run = game.get().modes.state.abyssal!;
        game.run(m => m.hydrate({
            ...m.state,
            abyssal: { ...run, currentDepth: ABYSSAL_MAX_DEPTH, currentNodeId: null, nodes: run.nodes.map(n => ({ ...n, cleared: true })) }
        }));
        game.run(m => m.descendAbyssal(ABYSSAL_MAX_DEPTH));
        expect(game.get().modes.state.abyssal!.currentDepth).toBe(ABYSSAL_MAX_DEPTH);
    });
});

describe('Persistência', () => {
    it('a corrida em andamento sobrevive a salvar e recarregar', () => {
        const game = setup();
        game.run(m => { m.startAbyssal(); });
        const saved = game.get().modes.state;
        expect(hydrateExpeditionModesState(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
    });

    it.each([undefined, null, 'x', 7, [], {}])('save inválido (%j) volta ao estado inicial', saved => {
        expect(hydrateExpeditionModesState(saved)).toEqual(INITIAL_EXPEDITION_MODES_STATE);
    });

    it('descarta corridas corrompidas e preserva o limite diário', () => {
        const game = setup();
        game.run(m => { m.startAbyssal(); });
        const good = game.get().modes.state as ExpeditionModesState;
        const { abyssal, daily } = hydrateExpeditionModesState({
            ...good,
            abyssal: { ...good.abyssal, party: [{ id: 'h1' }] }
        });
        expect(abyssal).toBeNull();
        expect(daily).toEqual(good.daily);
    });

    it('save antigo perde a Grade Tática e mantém o último relatório da Expedição Abissal', () => {
        const report = { outcome: 'victory', message: 'Evacuou.', scraps: 40, riftFragments: 3, gold: 0, keys: 0 };
        const old = { abyssal: null, grid: null, daily: { date: '2026-01-10', abyssal: 2, grid: 3 } };
        const kept = hydrateExpeditionModesState({ ...old, lastReport: { ...report, mode: 'abyssal' } });
        expect(kept).toEqual({
            abyssal: null, daily: { date: '2026-01-10', abyssal: 2 },
            lastReport: { outcome: 'victory', message: 'Evacuou.', scraps: 40, riftFragments: 3 }
        });
        expect(hydrateExpeditionModesState({ ...old, lastReport: { ...report, mode: 'grid' } }).lastReport).toBeNull();
    });
});

describe('Abas nos modais', () => {
    const riftProps = { isOpen: true, onClose: vi.fn(), riftState: null, startRift: vi.fn(), selectBlessing: vi.fn(), exitRift: vi.fn(), gameStats: {} };

    it('sem a prop opcional os modais continuam como antes', () => {
        render(createElement(RiftModal, riftProps));
        expect(screen.queryByRole('tab')).toBeNull();
        expect(screen.getByText('Entrar na Fenda')).toBeTruthy();
    });

    it('RiftModal mostra equipe e consequências do dilema', () => {
        const game = setup();
        game.run(m => m.startAbyssal());
        game.run(m => m.advanceAbyssal(m.state.abyssal!.currentNodeId!));
        render(createElement(RiftModal, { ...riftProps, expeditionModes: game.get().modes }));
        fireEvent.click(screen.getByRole('tab', { name: /Expedição Abissal/ }));
        expect(screen.getByText(/Focado/)).toBeTruthy();
        expect(screen.getByText('Sanidade -15 · Sucata +50 · Moral -25')).toBeTruthy();
        act(() => { fireEvent.click(screen.getByText('Sacrificar Pesquisador')); });
        expect(game.get().modes.state.abyssal!.moralCompass).toBe(-25);
    });
});
