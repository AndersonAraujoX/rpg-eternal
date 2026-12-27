import { createElement, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import {
    ABYSSAL_MAX_DEPTH, ABYSSAL_SCRAP_COST, ABYSSAL_WIPE_FATIGUE, ABYSSAL_WIPE_INSANITY, EXPEDITION_DAILY_LIMIT, GRID_GOLD_COST,
    INITIAL_EXPEDITION_MODES_STATE, createSolvableGrid, hydrateExpeditionModesState, useExpeditionModes,
    type ExpeditionModes, type ExpeditionModesState
} from '../../hooks/useExpeditionModes';
import type { GridTileType } from '../../engine/tacticalDungeonGrid';
import type { DungeonState } from '../../engine/dungeon';
import { INITIAL_HEROES } from '../../engine/initialData';
import { RiftModal } from '../../components/modals/RiftModal';
import { DungeonModal } from '../../components/modals/DungeonModal';

const NOON = new Date(2026, 0, 10, 12).getTime();
const DAY = 24 * 3600 * 1000;

interface Setup { scrap?: number; gold?: number; insanity?: number; rng?: () => number }

/** Carteira com estado real, para que cobranças e créditos em dobro apareçam no saldo. */
const setup = ({ scrap = 100, gold = 5000, insanity = 0, rng = () => 0.5 }: Setup = {}) => {
    const clock = { now: NOON };
    const addLog = vi.fn();
    const view = renderHook(() => {
        const [heroes, setHeroes] = useState([{ ...INITIAL_HEROES[0], unlocked: true, assignment: 'combat' as const, insanity, fatigue: 0 }]);
        const [goldNow, setGold] = useState(gold);
        const [keys, setKeys] = useState(0);
        const [riftFragments, setRiftFragments] = useState(0);
        const [backroomsResources, setBackroomsResources] = useState({ scrap, almondWater: 0, anomalyParts: 0 });
        const modes = useExpeditionModes({
            heroes, gold: goldNow, backroomsResources,
            setHeroes: setHeroes as never, setGold, setKeys, setRiftFragments, setBackroomsResources: setBackroomsResources as never,
            addLog, rng, now: () => clock.now
        });
        return { modes, heroes, gold: goldNow, keys, riftFragments, scrap: backroomsResources.scrap };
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

/** Corrida com o ladrilho pedido logo à direita da equipe. */
const loadGridWith = (game: Game, type: GridTileType, partyHp = 500) => {
    const grid = createSolvableGrid(1, () => 0.9);
    grid.tiles[1][2] = { ...grid.tiles[1][2], type };
    game.run(m => m.hydrate({
        ...INITIAL_EXPEDITION_MODES_STATE,
        grid: { grid: { ...grid, partyHp }, partyIds: ['h1'], partyClasses: ['Warrior'], scraps: 0, message: '' }
    }));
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

describe('Grade Tática', () => {
    it('conclui a incursão e credita baú, guardião e escada uma única vez', () => {
        const game = setup({ rng: () => 0.9 });
        game.run(m => { m.startGrid(); m.startGrid(); });
        expect(game.get().gold).toBe(5000 - GRID_GOLD_COST);
        const run = game.get().modes.state.grid!;
        const tiles = run.grid.tiles.map(r => [...r]);
        tiles[1][2] = { ...tiles[1][2], type: 'chest' };
        tiles[1][3] = { ...tiles[1][3], type: 'elite_monster' };
        game.run(m => m.hydrate({ ...m.state, grid: { ...run, grid: { ...run.grid, tiles } } }));

        game.run(m => { m.moveGrid('right'); m.moveGrid('right'); });
        game.run(m => { m.resolveGridElite('fight'); m.resolveGridElite('fight'); });
        for (let i = 0; i < 3; i++) game.run(m => m.moveGrid('right'));
        for (let i = 0; i < 5; i++) game.run(m => m.moveGrid('down'));
        expect(game.get().modes.state.grid!.grid.floorCompleted).toBe(true);
        game.run(m => { m.finishGrid(); m.finishGrid(); });

        expect(game.get()).toMatchObject({ gold: 5000 - GRID_GOLD_COST + 250, keys: 1, scrap: 110, riftFragments: 5 });
        expect(game.get().modes.state.grid).toBeNull();
    });

    it('parede bloqueia o movimento', () => {
        const game = setup();
        loadGridWith(game, 'floor');
        game.run(m => m.moveGrid('up'));
        expect(game.get().modes.state.grid!.grid.playerPosition).toEqual({ x: 1, y: 1 });
        expect(game.get().modes.state.grid!.message).toContain('parede');
    });

    it('guardião pendente trava o movimento até ser resolvido', () => {
        const game = setup();
        loadGridWith(game, 'elite_monster');
        game.run(m => { m.moveGrid('right'); m.moveGrid('right'); });
        expect(game.get().modes.state.grid!.grid.playerPosition).toEqual({ x: 2, y: 1 });
        game.run(m => m.resolveGridElite('flee'));
        game.run(m => m.moveGrid('right'));
        expect(game.get().modes.state.grid).toMatchObject({ scraps: 0, grid: { partyHp: 475, playerPosition: { x: 3, y: 1 } } });
    });

    it('morrer para o guardião perde o saque e cansa a equipe', () => {
        const game = setup();
        loadGridWith(game, 'elite_monster', 10);
        game.run(m => m.moveGrid('right'));
        game.run(m => m.resolveGridElite('fight'));
        expect(game.get()).toMatchObject({ gold: 5000, keys: 0, scrap: 100, riftFragments: 0 });
        expect(game.get().heroes[0].fatigue).toBe(20);
        expect(game.get().modes.state).toMatchObject({ grid: null, lastReport: { outcome: 'wiped' } });
    });

    it('sem ouro suficiente não entra', () => {
        const game = setup({ gold: GRID_GOLD_COST - 1 });
        game.run(m => m.startGrid());
        expect(game.get().modes.state.grid).toBeNull();
        expect(game.get().gold).toBe(GRID_GOLD_COST - 1);
    });

    it('descer mantém vida e saque e aprofunda o andar', () => {
        const game = setup({ rng: () => 0.9 });
        loadGridWith(game, 'stairs_down', 320);
        game.run(m => m.moveGrid('right'));
        game.run(m => { m.descendGrid(1); m.descendGrid(1); });
        expect(game.get().modes.state.grid!.grid).toMatchObject({ depth: 2, partyHp: 320, floorCompleted: false });
    });

    it('garante caminho até a escada mesmo quando o sorteio só gera paredes', () => {
        const { tiles } = createSolvableGrid(1, () => 0);
        const corridor = [...tiles[1].slice(1, 7), ...tiles.slice(1, 7).map(r => r[6])];
        expect(corridor.some(t => t.type === 'wall')).toBe(false);
        expect(tiles[6][6].type).toBe('stairs_down');
    });
});

describe('Persistência', () => {
    it('a corrida em andamento sobrevive a salvar e recarregar', () => {
        const game = setup();
        game.run(m => { m.startAbyssal(); m.startGrid(); });
        const saved = game.get().modes.state;
        expect(hydrateExpeditionModesState(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
    });

    it.each([undefined, null, 'x', 7, [], {}])('save inválido (%j) volta ao estado inicial', saved => {
        expect(hydrateExpeditionModesState(saved)).toEqual(INITIAL_EXPEDITION_MODES_STATE);
    });

    it('descarta corridas corrompidas e preserva o limite diário', () => {
        const game = setup();
        game.run(m => { m.startAbyssal(); m.startGrid(); });
        const good = game.get().modes.state as ExpeditionModesState;
        const { abyssal, grid, daily } = hydrateExpeditionModesState({
            ...good,
            abyssal: { ...good.abyssal, party: [{ id: 'h1' }] },
            grid: { ...good.grid, grid: { ...good.grid!.grid, playerPosition: { x: 99, y: 1 } } }
        });
        expect({ abyssal, grid }).toEqual({ abyssal: null, grid: null });
        expect(daily).toEqual(good.daily);
    });
});

describe('Abas nos modais', () => {
    const dungeonProps = () => ({ onMove: vi.fn(), onDescend: vi.fn(), onExit: vi.fn(), onOpenMastery: vi.fn() });
    const classic: DungeonState = {
        active: true, level: 1, width: 1, height: 1, grid: [['start']], revealed: [[true]], playerPos: { x: 0, y: 0 }, keys: {}
    } as unknown as DungeonState;
    const riftProps = { isOpen: true, onClose: vi.fn(), riftState: null, startRift: vi.fn(), selectBlessing: vi.fn(), exitRift: vi.fn(), gameStats: {} };

    it('sem a prop opcional os modais continuam como antes', () => {
        render(createElement(RiftModal, riftProps));
        expect(screen.queryByRole('tab')).toBeNull();
        expect(screen.getByText('Entrar na Fenda')).toBeTruthy();
        cleanup();
        const props = dungeonProps();
        const { container } = render(createElement(DungeonModal, { ...props, dungeon: null }));
        expect(container.innerHTML).toBe('');
        cleanup();
        render(createElement(DungeonModal, { ...props, dungeon: classic }));
        fireEvent.keyDown(window, { key: 'ArrowUp' });
        expect(props.onMove).toHaveBeenCalledWith(0, -1);
        expect(screen.queryByRole('tab')).toBeNull();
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

    it('as setas movem só a grade com a aba aberta e param ao fechar', () => {
        const game = setup();
        loadGridWith(game, 'floor');
        const modes = { ...game.get().modes, moveGrid: vi.fn() };
        const props = dungeonProps();
        const view = render(createElement(DungeonModal, { ...props, dungeon: classic, expeditionModes: modes }));

        fireEvent.keyDown(window, { key: 'ArrowRight' });
        expect(modes.moveGrid).not.toHaveBeenCalled();
        expect(props.onMove).toHaveBeenCalledTimes(1);

        fireEvent.click(screen.getByRole('tab', { name: /Grade Tática/ }));
        fireEvent.keyDown(window, { key: 'ArrowRight' });
        fireEvent.keyDown(window, { key: 's' });
        expect(modes.moveGrid.mock.calls).toEqual([['right']]);
        expect(props.onMove).toHaveBeenCalledTimes(1);

        // Esc volta à masmorra sem abandoná-la
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(props.onExit).not.toHaveBeenCalled();
        view.unmount();
        fireEvent.keyDown(window, { key: 'ArrowRight' });
        expect(modes.moveGrid).toHaveBeenCalledTimes(1);
    });

    it('a Grade Tática abre sem masmorra ativa e esconde ladrilhos na névoa', () => {
        const game = setup();
        loadGridWith(game, 'chest');
        const onCloseTactical = vi.fn();
        render(createElement(DungeonModal, { ...dungeonProps(), dungeon: null, expeditionModes: game.get().modes, tacticalOpen: true, onCloseTactical }));
        expect(screen.getByLabelText('Baú')).toBeTruthy();
        expect(screen.queryByLabelText('Escada')).toBeNull();
        act(() => { fireEvent.click(screen.getByLabelText('Mover para a direita')); });
        expect(game.get().modes.state.grid!.grid.keysFound).toBe(1);
        fireEvent.click(screen.getByLabelText('Fechar Grade Tática'));
        expect(onCloseTactical).toHaveBeenCalledOnce();
    });
});
