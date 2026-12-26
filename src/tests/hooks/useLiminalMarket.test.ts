import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
    BLACK_MARKET_TECH_ID,
    INITIAL_LIMINAL_MARKET_STATE,
    calculateGuildDefenseBonus,
    hydrateLiminalMarketState,
    tickLiminalMarket,
    useLiminalMarket,
    type LiminalMarketContext
} from '../../hooks/useLiminalMarket';
import { DEFAULT_AUCTIONS } from '../../engine/liminalInnovations';
import type { BackroomsResources } from '../../engine/backrooms';

const makeResources = (overrides: Partial<BackroomsResources> = {}): BackroomsResources => ({
    scrap: 100,
    almondWater: 10,
    anomalyParts: 10,
    liminalFluid: 5,
    voidAlloy: 5,
    ...overrides
});

const makeContext = (overrides: Partial<LiminalMarketContext> = {}) => {
    const setGold = vi.fn();
    const setBackroomsResources = vi.fn();
    const onDeliverGuildRewards = vi.fn();
    const addLog = vi.fn();

    const ctx: LiminalMarketContext = {
        gold: 10000,
        setGold,
        unlockedTechs: [BLACK_MARKET_TECH_ID],
        backroomsResources: makeResources(),
        setBackroomsResources,
        onDeliverGuildRewards,
        addLog,
        ...overrides
    };

    return { ctx, setGold, setBackroomsResources, onDeliverGuildRewards, addLog };
};

describe('useLiminalMarket', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    describe('placeBid', () => {
        it('deve aceitar lance válido com ouro suficiente e deduzir via setter', () => {
            // Arrange
            const { ctx, setGold, addLog } = makeContext({ gold: 5000 });
            const { result } = renderHook(() => useLiminalMarket(ctx));
            const auctionId = 'auction_overclock_schematic';

            // Act
            let actionRes: ReturnType<typeof result.current.placeBid>;
            act(() => {
                actionRes = result.current.placeBid(auctionId, 3000);
            });

            // Assert
            expect(actionRes!.success).toBe(true);
            const updated = result.current.state.auctions.find(a => a.id === auctionId);
            expect(updated?.currentBid).toBe(3000);
            expect(updated?.highestBidder).toBe('player');
            expect(setGold).toHaveBeenCalledTimes(1);
            const updater = setGold.mock.calls[0][0] as (prev: number) => number;
            expect(updater(5000)).toBe(2000);
            expect(addLog).toHaveBeenCalledWith(expect.stringContaining('3000'), 'info');
        });

        it('deve recusar lance quando o ouro for insuficiente sem chamar setGold', () => {
            // Arrange
            const { ctx, setGold } = makeContext({ gold: 100 });
            const { result } = renderHook(() => useLiminalMarket(ctx));

            // Act
            let actionRes: ReturnType<typeof result.current.placeBid>;
            act(() => {
                actionRes = result.current.placeBid('auction_overclock_schematic', 3000);
            });

            // Assert
            expect(actionRes!.success).toBe(false);
            expect(actionRes!.message).toContain('Saldo insuficiente');
            expect(setGold).not.toHaveBeenCalled();
        });

        it('deve recusar lance quando a tecnologia tech_black_market não estiver desbloqueada', () => {
            // Arrange
            const { ctx, setGold } = makeContext({ unlockedTechs: [] });
            const { result } = renderHook(() => useLiminalMarket(ctx));

            // Act
            let actionRes: ReturnType<typeof result.current.placeBid>;
            act(() => {
                actionRes = result.current.placeBid('auction_overclock_schematic', 3000);
            });

            // Assert
            expect(result.current.isBlackMarketUnlocked).toBe(false);
            expect(actionRes!.success).toBe(false);
            expect(actionRes!.message).toContain('Rotas do Mercado Negro');
            expect(setGold).not.toHaveBeenCalled();
        });

        it('deve recusar lance inválido, menor ou igual ao atual, ou em leilão inexistente', () => {
            // Arrange
            const { ctx } = makeContext();
            const { result } = renderHook(() => useLiminalMarket(ctx));

            // Act
            let resNotFound: ReturnType<typeof result.current.placeBid>;
            let resNegative: ReturnType<typeof result.current.placeBid>;
            let resTooLow: ReturnType<typeof result.current.placeBid>;
            act(() => {
                resNotFound = result.current.placeBid('nao_existe', 5000);
                resNegative = result.current.placeBid('auction_overclock_schematic', -10);
                resTooLow = result.current.placeBid('auction_overclock_schematic', 2500);
            });

            // Assert
            expect(resNotFound!.success).toBe(false);
            expect(resNegative!.success).toBe(false);
            expect(resTooLow!.success).toBe(false);
        });
    });

    describe('convoys (dispatch & claim)', () => {
        it('deve despachar comboio válido e concluir sem interceptação entregando recompensas à guilda', () => {
            // Arrange
            const { ctx, setBackroomsResources, setGold, onDeliverGuildRewards } = makeContext();
            const { result } = renderHook(() => useLiminalMarket(ctx));

            // Act: despacho
            let dispatchRes: ReturnType<typeof result.current.dispatchConvoy>;
            act(() => {
                dispatchRes = result.current.dispatchConvoy('route_scrap_courier');
            });

            // Assert: despacho
            expect(dispatchRes!.success).toBe(true);
            expect(result.current.state.convoys).toHaveLength(1);
            expect(setBackroomsResources).toHaveBeenCalledTimes(1);

            const convoyId = result.current.state.convoys[0].id;

            // Act: avançar tempo e coletar sem interceptação (rng alto)
            vi.advanceTimersByTime(31_000);
            let claimRes: ReturnType<typeof result.current.claimConvoy>;
            act(() => {
                claimRes = result.current.claimConvoy(convoyId, () => 0.99);
            });

            // Assert: coleta concluída
            expect(claimRes!.success).toBe(true);
            expect(claimRes!.intercepted).toBe(false);
            expect(claimRes!.gainedChaosMarks).toBe(10);
            expect(claimRes!.gainedGold).toBe(1500);
            expect(result.current.state.chaosMarks).toBe(10);
            expect(result.current.state.totalConvoysCompleted).toBe(1);
            expect(result.current.state.totalConvoysIntercepted).toBe(0);
            expect(setGold).toHaveBeenCalledTimes(1);
            expect(onDeliverGuildRewards).toHaveBeenCalledWith({
                chaosMarks: 10,
                gold: 1500,
                defenseBonus: 0.01
            });
        });

        it('deve entregar metade das recompensas quando o comboio for interceptado', () => {
            // Arrange
            const { ctx, onDeliverGuildRewards, addLog } = makeContext();
            const { result } = renderHook(() => useLiminalMarket(ctx));
            act(() => {
                result.current.dispatchConvoy('route_almond_express');
            });
            const convoyId = result.current.state.convoys[0].id;

            // Act: avançar tempo e forçar interceptação (rng = 0)
            vi.advanceTimersByTime(61_000);
            let claimRes: ReturnType<typeof result.current.claimConvoy>;
            act(() => {
                claimRes = result.current.claimConvoy(convoyId, () => 0.0);
            });

            // Assert
            expect(claimRes!.success).toBe(true);
            expect(claimRes!.intercepted).toBe(true);
            expect(claimRes!.gainedChaosMarks).toBe(12); // floor(25 * 0.5)
            expect(claimRes!.gainedGold).toBe(2000);     // floor(4000 * 0.5)
            expect(result.current.state.totalConvoysIntercepted).toBe(1);
            expect(result.current.state.convoys[0].intercepted).toBe(true);
            expect(onDeliverGuildRewards).toHaveBeenCalledWith({
                chaosMarks: 12,
                gold: 2000,
                defenseBonus: 0.01
            });
            expect(addLog).toHaveBeenLastCalledWith(expect.stringContaining('emboscada'), 'warning');
        });

        it('deve impedir coleta antecipada, coleta duplicada e comboio inexistente', () => {
            // Arrange
            const { ctx } = makeContext();
            const { result } = renderHook(() => useLiminalMarket(ctx));
            act(() => {
                result.current.dispatchConvoy('route_scrap_courier');
            });
            const convoyId = result.current.state.convoys[0].id;

            // Act: tentar coletar antes do tempo e com id inválido
            let earlyClaim: ReturnType<typeof result.current.claimConvoy>;
            let missingClaim: ReturnType<typeof result.current.claimConvoy>;
            act(() => {
                earlyClaim = result.current.claimConvoy(convoyId, () => 0.99);
                missingClaim = result.current.claimConvoy('id_invalido', () => 0.99);
            });

            // Assert
            expect(earlyClaim!.success).toBe(false);
            expect(earlyClaim!.message).toContain('em trânsito');
            expect(missingClaim!.success).toBe(false);

            // Act: concluir e tentar coletar novamente
            vi.advanceTimersByTime(31_000);
            let firstClaim: ReturnType<typeof result.current.claimConvoy>;
            let duplicateClaim: ReturnType<typeof result.current.claimConvoy>;
            act(() => {
                firstClaim = result.current.claimConvoy(convoyId, () => 0.99);
                duplicateClaim = result.current.claimConvoy(convoyId, () => 0.99);
            });

            // Assert
            expect(firstClaim!.success).toBe(true);
            expect(duplicateClaim!.success).toBe(false);
            expect(duplicateClaim!.message).toContain('já foi coletado');
        });

        it('deve recusar despacho quando rota for desconhecida ou carga insuficiente', () => {
            // Arrange
            const { ctx } = makeContext({ backroomsResources: makeResources({ scrap: 0 }) });
            const { result } = renderHook(() => useLiminalMarket(ctx));

            // Act
            let unknownRoute: ReturnType<typeof result.current.dispatchConvoy>;
            let lowCargo: ReturnType<typeof result.current.dispatchConvoy>;
            act(() => {
                unknownRoute = result.current.dispatchConvoy('rota_fantasma');
                lowCargo = result.current.dispatchConvoy('route_scrap_courier');
            });

            // Assert
            expect(unknownRoute!.success).toBe(false);
            expect(lowCargo!.success).toBe(false);
            expect(lowCargo!.message).toContain('Carga insuficiente');
        });
    });

    describe('tick & guild defense bonus', () => {
        it('deve concluir leilão vencido pelo jogador no tick e notificar guilda', () => {
            // Arrange
            const { ctx, onDeliverGuildRewards, addLog } = makeContext({ gold: 5000 });
            const { result } = renderHook(() => useLiminalMarket(ctx));
            act(() => {
                result.current.placeBid('auction_overclock_schematic', 3000);
            });

            // Act
            act(() => {
                result.current.tick(200);
            });

            // Assert
            const wonItem = result.current.state.auctions.find(a => a.id === 'auction_overclock_schematic');
            expect(wonItem?.isWon).toBe(true);
            expect(wonItem?.timeLeftSeconds).toBe(0);
            expect(result.current.state.wonAuctionIds).toContain('auction_overclock_schematic');
            expect(result.current.state.guildDefenseBonus).toBe(0.05);
            expect(onDeliverGuildRewards).toHaveBeenCalledWith({
                chaosMarks: 0,
                gold: 0,
                defenseBonus: 0.05
            });
            expect(addLog).toHaveBeenLastCalledWith(expect.stringContaining('Leilão vencido'), 'success');
        });

        it('deve ignorar deltaSeconds inválido ou não positivo e limitar bônus de comboios', () => {
            // Arrange
            const state = { ...INITIAL_LIMINAL_MARKET_STATE };

            // Act & Assert
            expect(tickLiminalMarket(state, 0).nextState).toBe(state);
            expect(tickLiminalMarket(state, -10).nextState).toBe(state);
            expect(tickLiminalMarket(state, Number.NaN).nextState).toBe(state);
            expect(calculateGuildDefenseBonus(['a1', 'a2'], 100)).toBe(0.35);
        });
    });

    describe('hydrateLiminalMarketState', () => {
        it('deve retornar estado inicial seguro para saves nulos, undefined ou inválidos', () => {
            // Arrange
            const invalidInputs: unknown[] = [null, undefined, 'corrompido', 42, [], {}];

            // Act & Assert
            invalidInputs.forEach(input => {
                const hydrated = hydrateLiminalMarketState(input);
                expect(hydrated.auctions).toHaveLength(DEFAULT_AUCTIONS.length);
                expect(hydrated.convoys).toEqual([]);
                expect(hydrated.wonAuctionIds).toEqual([]);
                expect(hydrated.chaosMarks).toBe(0);
                expect(hydrated.guildDefenseBonus).toBe(0);
            });
        });

        it('deve restaurar dados válidos e descartar itens corrompidos via hydrate do hook', () => {
            // Arrange
            const { ctx } = makeContext();
            const { result } = renderHook(() => useLiminalMarket(ctx));
            const saved = {
                auctions: [
                    { ...DEFAULT_AUCTIONS[0], currentBid: 4200, highestBidder: 'player' },
                    { id: 123, broken: true }
                ],
                convoys: [
                    {
                        id: 'c1',
                        name: 'Corredor',
                        riskLevel: 'low',
                        cargoRequired: { scrap: 25 },
                        rewardChaosMarks: 10,
                        rewardGold: 1500,
                        durationSeconds: 30,
                        dispatchedAt: 1000,
                        completed: true,
                        intercepted: false
                    },
                    'lixo'
                ],
                wonAuctionIds: ['auction_overclock_schematic', 999],
                chaosMarks: 45,
                totalConvoysCompleted: 3,
                totalConvoysIntercepted: 1
            };

            // Act
            act(() => {
                result.current.hydrate(saved);
            });

            // Assert
            expect(result.current.state.auctions).toHaveLength(1);
            expect(result.current.state.auctions[0].currentBid).toBe(4200);
            expect(result.current.state.convoys).toHaveLength(1);
            expect(result.current.state.wonAuctionIds).toEqual(['auction_overclock_schematic']);
            expect(result.current.state.chaosMarks).toBe(45);
            expect(result.current.state.totalConvoysCompleted).toBe(3);
            expect(result.current.state.totalConvoysIntercepted).toBe(1);
            expect(result.current.state.guildDefenseBonus).toBe(0.08);
        });
    });
});
