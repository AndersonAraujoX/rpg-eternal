import { describe, it, expect } from 'vitest';
import {
    WORLD_LEAGUES,
    buildWorldRankingBoard,
    getLeaguePassiveMultipliers,
    resolveWorldLeague,
    type WorldRankParticipant
} from '../../engine/worldRank';

describe('worldRank', () => {
    describe('resolveWorldLeague', () => {
        it('resolve ligas e divisões corretas ao longo da progressão', () => {
            // Arrange & Act
            const bronze = resolveWorldLeague(0);
            const silverLow = resolveWorldLeague(2_500);
            const silverMid = resolveWorldLeague(7_000);
            const silverHigh = resolveWorldLeague(12_000);
            const sovereign = resolveWorldLeague(100_000_000);

            // Assert
            expect(bronze.league.id).toBe('bronze');
            expect(bronze.division).toBe('III');
            expect(silverLow.league.id).toBe('silver');
            expect(silverLow.division).toBe('III');
            expect(silverMid.division).toBe('II');
            expect(silverHigh.division).toBe('I');
            expect(sovereign.league.id).toBe('sovereign');
            expect(sovereign.division).toBe('MAX');
            expect(sovereign.nextLeague).toBeNull();
            expect(sovereign.progressPercent).toBe(100);
        });

        it('trata poder negativo e NaN como Bronze III', () => {
            // Arrange & Act
            const neg = resolveWorldLeague(-500);
            const nan = resolveWorldLeague(Number.NaN);

            // Assert
            expect(neg.league.id).toBe('bronze');
            expect(neg.division).toBe('III');
            expect(nan.league.id).toBe('bronze');
            expect(nan.powerToNextLeague).toBe(WORLD_LEAGUES[1].minPower);
        });
    });

    describe('getLeaguePassiveMultipliers', () => {
        it('retorna multiplicadores passivos correspondentes à liga', () => {
            // Arrange & Act
            const goldMults = getLeaguePassiveMultipliers(20_000);

            // Assert
            expect(goldMults.league.id).toBe('gold');
            expect(goldMults.damageMult).toBeCloseTo(1.12, 5);
            expect(goldMults.goldMult).toBeCloseTo(1.10, 5);
            expect(goldMults.xpMult).toBeCloseTo(1.10, 5);
        });
    });

    describe('buildWorldRankingBoard', () => {
        const bots: WorldRankParticipant[] = [
            { id: 'b1', name: 'Alpha', avatar: 'A', power: 50_000, towerFloor: 10, level: 40, guild: 'G1' },
            { id: 'b2', name: 'Beta', avatar: 'B', power: 5_000, towerFloor: 35, level: 20, guild: 'G2' },
            { id: 'b3', name: 'Gamma', avatar: 'C', power: 20_000, towerFloor: 15, level: 60, guild: 'G3' }
        ];

        it('ordena por Poder, calcula próximo rival e filtra por liga', () => {
            // Arrange & Act
            const board = buildWorldRankingBoard(
                bots,
                { id: 'player', name: 'Você', avatar: 'V', power: 16_000, towerFloor: 20, level: 30 },
                'power',
                'gold'
            );

            // Assert
            expect(board.playerRow.globalRank).toBe(3);
            expect(board.playerRow.league.id).toBe('gold');
            expect(board.nextRival?.row.id).toBe('b3');
            expect(board.nextRival?.gap).toBe(4_000);
            expect(board.rows.every(r => r.league.id === 'gold')).toBe(true);
            expect(board.rows.map(r => r.id)).toEqual(['b1', 'b3', 'player']);
        });

        it('ordena corretamente pelas abas Torre e Nível', () => {
            // Arrange & Act
            const towerBoard = buildWorldRankingBoard(
                bots,
                { id: 'player', name: 'Você', avatar: 'V', power: 100, towerFloor: 25, level: 10 },
                'tower'
            );
            const levelBoard = buildWorldRankingBoard(
                bots,
                { id: 'player', name: 'Você', avatar: 'V', power: 100, towerFloor: 5, level: 70 },
                'level'
            );

            // Assert
            expect(towerBoard.rows.map(r => r.id)).toEqual(['b2', 'player', 'b3', 'b1']);
            expect(levelBoard.rows[0].id).toBe('player');
            expect(levelBoard.nextRival).toBeNull();
        });

        it('retorna jogador em #1 sem rival quando não há bots', () => {
            // Arrange & Act
            const board = buildWorldRankingBoard(
                [],
                { id: 'player', name: 'Você', avatar: 'V', power: 1000 },
                'power'
            );

            // Assert
            expect(board.totalParticipants).toBe(1);
            expect(board.playerRow.globalRank).toBe(1);
            expect(board.playerRow.leagueRank).toBe(1);
            expect(board.nextRival).toBeNull();
        });
    });
});
