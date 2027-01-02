import { createElement } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import {
    CONTRACT_BASE_SECONDS, INITIAL_ARIA_MISSIONS_STATE, OFFER_COOLDOWN_SECONDS, STALL_SECONDS,
    createAriaContract, findNextSystem, hydrateAriaMissionsState, useAriaMissions,
    type AriaContract, type AriaMissions, type AriaMissionsContext
} from '../../hooks/useAriaMissions';
import { AriaSidebar } from '../../components/AriaSidebar';
import { INITIAL_BUILDINGS } from '../../data/buildings';
import { INITIAL_BACKROOMS_EXPLORERS } from '../../engine/backrooms';
import { FEATURES_LIST, evaluateProgressionTree, type GameStateForUnlocks } from '../../engine/features';

const withBuildings = (...ids: string[]) =>
    INITIAL_BUILDINGS.map(b => ids.includes(b.id) ? { ...b, level: 1 } : b);

const makeCtx = (overrides: Partial<AriaMissionsContext> = {}): AriaMissionsContext => ({
    bossLevel: 6,
    tower: { floor: 1, maxFloor: 1, active: false },
    voidAscensions: 0,
    buildings: INITIAL_BUILDINGS,
    outerSpaceUnlocked: false,
    marketTrendType: 'neutral',
    gold: 0,
    resources: { copper: 0, iron: 0, mithril: 0, fish: 0, herbs: 0, starFragments: 0 },
    backroomsUnlockedTechs: [],
    backroomsFloor: 1,
    backroomsFloorProgress: 0,
    backroomsExplorers: INITIAL_BACKROOMS_EXPLORERS,
    industryInventory: { gold: 0 },
    setGold: vi.fn(),
    setSouls: vi.fn(),
    setStarlight: vi.fn(),
    addLog: vi.fn(),
    ...overrides
});

/** Chefe e andar no mesmo nível: nenhuma frente tem folga, só apoio ou um abate */
const makeWalledCtx = (overrides: Partial<AriaMissionsContext> = {}) => makeCtx({
    bossLevel: 22,
    tower: { floor: 22, maxFloor: 22, active: false },
    buildings: withBuildings('town_hall', 'forge_workshop'),
    ...overrides
});

const setup = (initial = makeCtx()) =>
    renderHook((ctx: AriaMissionsContext) => useAriaMissions(ctx), { initialProps: initial });

const seconds = (n: number) => act(() => { vi.advanceTimersByTime(n * 1000); });

const makeContract = (ctx = makeCtx(), clock = 0): AriaContract => createAriaContract(ctx, clock, 0, 0, () => 0)!;

const complete = (contract: AriaContract): AriaContract => ({
    ...contract,
    completed: true,
    objective: { ...contract.objective, current: contract.objective.required, completed: true }
});

describe('useAriaMissions', () => {
    beforeEach(() => { vi.useFakeTimers(); });
    afterEach(() => { vi.useRealTimers(); });

    describe('Detecção de travamento', () => {
        it('oferece um contrato só depois do tempo sem avanço', () => {
            // Arrange
            const { result } = setup();

            // Act & Assert
            seconds(STALL_SECONDS - 1);
            expect(result.current.state.contracts).toHaveLength(0);
            expect(result.current.isStalled).toBe(false);
            seconds(1);
            expect(result.current.isStalled).toBe(true);
            expect(result.current.state.contracts).toHaveLength(1);
            expect(result.current.state.contracts[0].targetName).toBe('Vila da Aliança');
        });

        it('vencer um chefe reinicia a contagem', () => {
            // Arrange
            const { result, rerender } = setup();
            seconds(STALL_SECONDS - 10);

            // Act
            rerender(makeCtx({ bossLevel: 7 }));
            seconds(STALL_SECONDS - 10);

            // Assert
            expect(result.current.state.contracts).toHaveLength(0);
        });

        it('mantém o relógio vivo mesmo com renders constantes', () => {
            // Arrange
            const { result, rerender } = setup();

            // Act
            for (let i = 0; i < 20; i++) {
                rerender(makeCtx());
                act(() => { vi.advanceTimersByTime(500); });
            }

            // Assert
            expect(result.current.state.clock).toBe(10);
        });

        it('não emite outro contrato com um em andamento', () => {
            // Arrange
            const { result } = setup();

            // Act
            seconds(STALL_SECONDS + OFFER_COOLDOWN_SECONDS + 10);

            // Assert
            expect(result.current.state.contracts).toHaveLength(1);
            expect(result.current.state.issuedCount).toBe(1);
        });
    });

    describe('Escolha do objetivo', () => {
        it('usa a frente com folga comprovada e não passa do que o jogador já venceu', () => {
            // Arrange: chefe 6, torre no andar 1
            const contract = makeContract();

            // Assert
            expect(contract.front).toBe('tower');
            expect(contract.targetModal).toBe('tower');
            expect(contract.objective.required).toBe(5);
        });

        it('prioriza construir o sistema cujo requisito e custo já foram cumpridos', () => {
            // Arrange
            const ctx = makeWalledCtx({ buildings: withBuildings('town_hall'), gold: 5000 });

            // Act
            const contract = makeContract(ctx);

            // Assert
            expect(contract.buildingId).toBe('forge_workshop');
            expect(contract.targetModal).toBe('town');
            expect(contract.rewards.gold).toBeLessThanOrEqual(5000);
        });

        it('não oferece construção que o ouro não paga', () => {
            expect(findNextSystem(makeWalledCtx({ buildings: withBuildings('town_hall'), gold: 4999 }))?.step).toBe('gate');
        });

        it('nunca exige mais que o recorde da outra frente mais um abate', () => {
            for (let boss = 1; boss <= 230; boss += 7) {
                for (let floor = 1; floor <= 230; floor += 7) {
                    // Arrange
                    const ctx = makeCtx({ bossLevel: boss, tower: { floor, maxFloor: floor, active: false } });

                    // Act
                    const contract = createAriaContract(ctx, 0);

                    // Assert
                    if (!contract) continue;
                    const reached = (contract.front === 'arena' ? boss : floor) + contract.objective.required;
                    expect(contract.objective.required).toBeGreaterThan(0);
                    expect(reached).toBeLessThanOrEqual(Math.max(boss, floor) + 1);
                }
            }
        });

        it('sem folga, só oferece apoio de sistemas que o jogador consegue usar', () => {
            // Arrange
            const bare = makeWalledCtx();
            const withOutpost = makeWalledCtx({ buildings: withBuildings('town_hall', 'forge_workshop', 'backrooms_manager') });
            const atTransitionBoss = { ...withOutpost, backroomsFloor: 15 };

            // Act & Assert
            expect(createAriaContract(bare, 0, 0)?.category).toBe('boss_hunt');
            expect(createAriaContract(withOutpost, 0, 0)?.category).toBe('backrooms_recon');
            expect(createAriaContract(atTransitionBoss, 0, 0)?.category).toBe('boss_hunt');
        });

        it('limita as poções ao que os recursos atuais permitem', () => {
            // Arrange
            const ctx = makeWalledCtx({
                buildings: withBuildings('town_hall', 'forge_workshop', 'alchemy_lab'),
                resources: { copper: 0, iron: 0, mithril: 0, fish: 0, herbs: 11, starFragments: 0 }
            });

            // Act
            const contract = createAriaContract(ctx, 0, 0);

            // Assert
            expect(contract?.category).toBe('alchemical_synthesis');
            expect(contract?.objective.required).toBe(2);
        });

        it('não empurra para a Ascensão do Vazio quando só ela resta', () => {
            // Arrange
            const ctx = makeCtx({
                bossLevel: 300, tower: { floor: 300, maxFloor: 300, active: false },
                buildings: INITIAL_BUILDINGS.map(b => ({ ...b, level: b.id === 'breeding_center' ? 0 : 1 }))
            });

            // Act & Assert
            expect(findNextSystem(ctx)).toBeNull();
            expect(createAriaContract(ctx, 0)).toBeNull();
        });
    });

    describe('Progresso', () => {
        it('trackProgress conta abates só na frente do contrato', () => {
            // Arrange
            const inTower = makeCtx({ tower: { floor: 1, maxFloor: 1, active: true } });
            const { result, rerender } = setup();
            act(() => result.current.hydrate({ ...INITIAL_ARIA_MISSIONS_STATE, contracts: [makeContract()] }));

            // Act
            act(() => result.current.trackProgress('boss_hunt', 1));
            const inArena = result.current.state.contracts[0].objective.current;
            rerender(inTower);
            act(() => { result.current.trackProgress('boss_hunt', 1); result.current.trackProgress('boss_hunt', 1); });

            // Assert
            expect(inArena).toBe(0);
            expect(result.current.state.contracts[0].objective.current).toBe(2);
        });

        it('trackProgress ignora quantidade inválida e categorias medidas pelo estado', () => {
            // Arrange
            const ctx = makeWalledCtx({ buildings: withBuildings('town_hall', 'forge_workshop', 'backrooms_manager') });
            const { result } = setup(ctx);
            act(() => result.current.hydrate({ contracts: [createAriaContract(ctx, 0, 0)] }));

            // Act
            act(() => {
                result.current.trackProgress('backrooms_recon', 5);
                result.current.trackProgress('boss_hunt', Number.NaN);
                result.current.trackProgress('boss_hunt', -3);
            });

            // Assert
            expect(result.current.state.contracts[0].objective.current).toBe(0);
        });

        it('mede as salas das Backrooms pelo avanço real dos andares', () => {
            // Arrange
            const ctx = makeWalledCtx({
                buildings: withBuildings('town_hall', 'forge_workshop', 'backrooms_manager'), backroomsFloorProgress: 40
            });
            const { result, rerender } = setup(ctx);
            act(() => result.current.hydrate({ contracts: [createAriaContract(ctx, 0, 0, 0, () => 0)] , clock: 0 }));
            act(() => { vi.advanceTimersByTime(1000); });

            // Act
            rerender({ ...ctx, backroomsFloor: 2, backroomsFloorProgress: 0 });
            seconds(1);

            // Assert
            expect(result.current.state.contracts[0].objective.current).toBeCloseTo(3);
        });

        it('mede a produção industrial pelo estoque e ignora ouro e consumo', () => {
            // Arrange
            const buildings = withBuildings('town_hall', 'forge_workshop', 'industry');
            const ctx = makeWalledCtx({ buildings, industryInventory: { gold: 0, steel_plate: 10, gear: 5 } });
            const { result, rerender } = setup(ctx);
            const contract = createAriaContract(ctx, 0, 0, 1, () => 0);
            act(() => result.current.hydrate({ contracts: [contract] }));
            seconds(1);

            // Act
            rerender({ ...ctx, industryInventory: { gold: 900, steel_plate: 14, gear: 1 } });
            seconds(1);

            // Assert
            expect(contract?.category).toBe('industry_quota');
            expect(result.current.state.contracts[0].objective.current).toBe(4);
        });

        it('conclui o contrato de fundação quando o edifício é erguido', () => {
            // Arrange
            const ctx = makeWalledCtx({ buildings: withBuildings('town_hall'), gold: 5000 });
            const { result, rerender } = setup(ctx);
            act(() => result.current.hydrate({ contracts: [makeContract(ctx)] }));
            act(() => result.current.trackProgress('cosmic_trade', 50));
            expect(result.current.state.contracts[0].completed).toBe(false);

            // Act
            rerender({ ...ctx, buildings: withBuildings('town_hall', 'forge_workshop') });
            seconds(1);

            // Assert
            expect(result.current.state.contracts[0].completed).toBe(true);
        });
    });

    describe('Resgate e expiração', () => {
        it('resgate duplo no mesmo render paga uma única vez', () => {
            // Arrange
            const ctx = makeCtx();
            const contract = complete(makeContract(ctx));
            const { result } = setup(ctx);
            act(() => result.current.hydrate({ contracts: [contract] }));

            // Act
            act(() => { result.current.claim(contract.id); result.current.claim(contract.id); });

            // Assert
            expect(ctx.setGold).toHaveBeenCalledTimes(1);
            expect(ctx.setStarlight).toHaveBeenCalledTimes(1);
            const addGold = vi.mocked(ctx.setGold).mock.calls[0][0] as (g: number) => number;
            expect(addGold(100)).toBe(100 + contract.rewards.gold);
            expect(result.current.state.contracts).toHaveLength(0);
            expect(result.current.state.completedCount).toBe(1);
        });

        it('não paga contrato incompleto nem inexistente', () => {
            // Arrange
            const ctx = makeCtx();
            const contract = makeContract(ctx);
            const { result } = setup(ctx);
            act(() => result.current.hydrate({ contracts: [contract] }));

            // Act
            act(() => { result.current.claim(contract.id); result.current.claim('inexistente'); });

            // Assert
            expect(ctx.setGold).not.toHaveBeenCalled();
            expect(result.current.state.contracts).toHaveLength(1);
        });

        it('contrato vencido some sem recompensa; concluído não expira', () => {
            // Arrange
            const ctx = makeCtx();
            const active = { ...makeContract(ctx), id: 'ativo', expiresAtClock: 2 };
            const done = { ...complete(makeContract(ctx)), id: 'feito', expiresAtClock: 2 };
            const { result } = setup(ctx);
            act(() => result.current.hydrate({ contracts: [active, done] }));

            // Act
            seconds(3);

            // Assert
            expect(result.current.state.contracts.map(c => c.id)).toEqual(['feito']);
            expect(ctx.setGold).not.toHaveBeenCalled();
        });

        it('desistir respeita o intervalo entre ofertas', () => {
            // Arrange
            const { result } = setup();
            seconds(STALL_SECONDS);

            // Act
            act(() => result.current.abandon(result.current.state.contracts[0].id));
            seconds(OFFER_COOLDOWN_SECONDS - 1);
            const duringCooldown = result.current.state.contracts.length;
            seconds(1);

            // Assert
            expect(duringCooldown).toBe(0);
            expect(result.current.state.contracts).toHaveLength(1);
        });
    });

    describe('Hidratação', () => {
        it.each([undefined, null, 42, 'lixo', []])('save inválido (%s) volta ao estado inicial', saved => {
            expect(hydrateAriaMissionsState(saved)).toEqual(INITIAL_ARIA_MISSIONS_STATE);
        });

        it('preserva o estado após ida e volta por JSON', () => {
            // Arrange
            const state = { ...INITIAL_ARIA_MISSIONS_STATE, contracts: [makeContract()], clock: 500, lastAdvanceClock: 100, issuedCount: 1 };

            // Act & Assert
            expect(hydrateAriaMissionsState(JSON.parse(JSON.stringify(state)))).toEqual(state);
        });

        it('descarta contratos corrompidos, resgatados, repetidos e um segundo em andamento', () => {
            // Arrange
            const good = makeContract();

            // Act
            const state = hydrateAriaMissionsState({
                clock: 'x',
                contracts: [
                    null, { id: 'vazio' }, { ...good, id: 'r', claimed: true }, { ...good, id: 'c', category: 'hack' },
                    good, good, { ...good, id: 'outro' }
                ]
            });

            // Assert
            expect(state.clock).toBe(0);
            expect(state.contracts.map(c => c.id)).toEqual([good.id]);
        });

        it('não confia em `completed` sem progresso e limita prazos absurdos', () => {
            // Arrange
            const forged = { ...makeContract(), completed: true, expiresAtClock: Number.MAX_VALUE };

            // Act
            const [contract] = hydrateAriaMissionsState({ contracts: [forged] }).contracts;

            // Assert
            expect(contract.completed).toBe(false);
            expect(contract.expiresAtClock).toBeLessThan(CONTRACT_BASE_SECONDS * 100);
        });
    });
});

describe('Gatilhos de features.ts', () => {
    const base: GameStateForUnlocks = {
        bossLevel: 1, highestFloor: 1, voidAscensions: 0, buildings: INITIAL_BUILDINGS, outerSpaceUnlocked: false
    };
    const isOpen = (id: string, state: GameStateForUnlocks) => FEATURES_LIST.find(f => f.id === id)!.checkUnlocked(state);

    it.each([
        { ...base }, { ...base, bossLevel: 10 }, { ...base, highestFloor: 10 },
        { ...base, highestFloor: 10, buildings: withBuildings('backrooms_manager') }
    ])('Vila e Backrooms seguem a árvore de progressão', state => {
        // Act
        const tree = evaluateProgressionTree(state);

        // Assert
        expect(isOpen('town', state)).toBe(tree.town.isUnlocked);
        expect(isOpen('backrooms_manager', state)).toBe(tree.backroom.isUnlocked);
    });

    it('Chefe 30 libera a obra do Posto, mas a árvore só abre com ele erguido', () => {
        const state = { ...base, bossLevel: 30 };
        const { backroom } = evaluateProgressionTree(state);
        expect(isOpen('backrooms_manager', state)).toBe(true);
        expect(backroom).toMatchObject({ isUnlocked: false, status: 'in_progress' });
    });
});

describe('Aba Contratos da AriaSidebar', () => {
    const makeMissions = (contracts: AriaContract[]): AriaMissions => ({
        state: { ...INITIAL_ARIA_MISSIONS_STATE, contracts },
        hydrate: vi.fn(), trackProgress: vi.fn(), claim: vi.fn(), abandon: vi.fn(),
        isStalled: false, nextSystem: findNextSystem(makeCtx())
    });
    const show = (ariaMissions?: AriaMissions, onOpenModal = vi.fn()) => {
        render(createElement(AriaSidebar, { currentTutorialIndex: 0, isOpen: true, onToggle: vi.fn(), onOpenModal, ariaMissions }));
        return onOpenModal;
    };

    it('não aparece sem a prop opcional', () => {
        show();
        expect(screen.queryByRole('tab', { name: /Contratos/ })).toBeNull();
    });

    it('mostra objetivo, prazo e recompensa, e o atalho abre o sistema', () => {
        // Arrange
        const contract = makeContract();
        const onOpenModal = show(makeMissions([contract]));

        // Act
        fireEvent.click(screen.getByRole('tab', { name: 'Contratos' }));
        fireEvent.click(screen.getByRole('button', { name: 'Abrir Torre' }));

        // Assert
        expect(screen.getByText(contract.objective.targetDescription)).toBeDefined();
        expect(screen.getByText('0 / 5')).toBeDefined();
        expect(screen.getByText(/40:00/)).toBeDefined();
        expect(screen.getByText(/\+10 Luz Estelar/)).toBeDefined();
        expect(onOpenModal).toHaveBeenCalledWith('tower');
    });

    it('contrato concluído pode ser resgatado e é sinalizado na aba', () => {
        // Arrange
        const contract = complete(makeContract());
        const missions = makeMissions([contract]);
        show(missions);

        // Act
        fireEvent.click(screen.getByRole('tab', { name: 'Contratos (1)' }));
        fireEvent.click(screen.getByRole('button', { name: 'Resgatar recompensa' }));

        // Assert
        expect(missions.claim).toHaveBeenCalledWith(contract.id);
    });

    it('um pedido externo abre direto nos contratos', () => {
        const props = { currentTutorialIndex: 0, isOpen: true, ariaMissions: makeMissions([complete(makeContract())]) };
        const { rerender } = render(createElement(AriaSidebar, { ...props, contractsRequest: 0 }));
        expect(screen.queryByRole('button', { name: 'Resgatar recompensa' })).toBeNull();

        rerender(createElement(AriaSidebar, { ...props, contractsRequest: 1 }));

        expect(screen.getByRole('button', { name: 'Resgatar recompensa' })).toBeDefined();
    });

    it('sem contratos, explica quando a Aria oferece um', () => {
        show(makeMissions([]));
        fireEvent.click(screen.getByRole('tab', { name: 'Contratos' }));
        expect(screen.getByTestId('aria-contracts-empty')).toBeDefined();
    });
});
