import { describe, it, expect } from 'vitest';
import {
    calculateSocialBridges,
    NEUTRAL_SOCIAL_BRIDGES,
    SOCIAL_BRIDGE_LIMITS,
    type SocialBridgesInput,
} from '../../engine/socialBridges';

describe('calculateSocialBridges', () => {
    describe('fallback neutro', () => {
        it('retorna valores neutros quando input é undefined', () => {
            // Arrange
            const input = undefined;

            // Act
            const result = calculateSocialBridges(input);

            // Assert
            expect(result).toEqual(NEUTRAL_SOCIAL_BRIDGES);
        });

        it('retorna valores neutros quando input é null', () => {
            // Arrange
            const input = null;

            // Act
            const result = calculateSocialBridges(input);

            // Assert
            expect(result).toEqual(NEUTRAL_SOCIAL_BRIDGES);
        });

        it('retorna uma nova instância para evitar mutação externa do fallback', () => {
            // Arrange
            const first = calculateSocialBridges(undefined);
            first.arenaGloryForgeDiscount = 0.99;

            // Act
            const second = calculateSocialBridges(undefined);

            // Assert
            expect(second.arenaGloryForgeDiscount).toBe(0);
        });

        it('retorna valores neutros para objeto vazio', () => {
            // Arrange
            const input: SocialBridgesInput = {};

            // Act
            const result = calculateSocialBridges(input);

            // Assert
            expect(result).toEqual(NEUTRAL_SOCIAL_BRIDGES);
        });
    });

    describe('caminho feliz', () => {
        it('calcula todos os bônus corretamente para entradas válidas', () => {
            // Arrange
            const input: SocialBridgesInput = {
                arenaGlory: 500,
                arenaRank: 25,
                restingHeroesCount: 3,
                liminalDefenseBonus: 0.12,
                ownedTerritoriesCount: 4,
                teamMorale: 80,
            };

            // Act
            const result = calculateSocialBridges(input);

            // Assert
            expect(result.arenaGloryForgeDiscount).toBeCloseTo(0.13, 4);
            expect(result.campfireFatigueRecoveryMult).toBeCloseTo(1.45, 4);
            expect(result.guildContrabandDefenseBonus).toBeCloseTo(0.2, 4);
            expect(result.guildTeamMoraleBonus).toBeCloseTo(0.09, 4);
        });

        it('aplica bônus de rank para top 10, top 50 e top 100', () => {
            // Arrange & Act
            const top10 = calculateSocialBridges({ arenaRank: 10 });
            const top50 = calculateSocialBridges({ arenaRank: 50 });
            const top100 = calculateSocialBridges({ arenaRank: 100 });
            const outside = calculateSocialBridges({ arenaRank: 101 });

            // Assert
            expect(top10.arenaGloryForgeDiscount).toBeCloseTo(0.05, 4);
            expect(top50.arenaGloryForgeDiscount).toBeCloseTo(0.03, 4);
            expect(top100.arenaGloryForgeDiscount).toBeCloseTo(0.015, 4);
            expect(outside.arenaGloryForgeDiscount).toBe(0);
        });
    });

    describe('casos de borda: zero, negativos, nulos e inválidos', () => {
        it('trata zeros como ausência de bônus (estado neutro)', () => {
            // Arrange
            const input: SocialBridgesInput = {
                arenaGlory: 0,
                arenaRank: 0,
                restingHeroesCount: 0,
                liminalDefenseBonus: 0,
                ownedTerritoriesCount: 0,
                teamMorale: 0,
            };

            // Act
            const result = calculateSocialBridges(input);

            // Assert
            expect(result).toEqual(NEUTRAL_SOCIAL_BRIDGES);
        });

        it('sanitiza valores negativos sem gerar penalidades ou inversões', () => {
            // Arrange
            const input: SocialBridgesInput = {
                arenaGlory: -500,
                arenaRank: -3,
                restingHeroesCount: -2,
                liminalDefenseBonus: -0.2,
                ownedTerritoriesCount: -5,
                teamMorale: -40,
            };

            // Act
            const result = calculateSocialBridges(input);

            // Assert
            expect(result).toEqual(NEUTRAL_SOCIAL_BRIDGES);
        });

        it('sanitiza NaN, Infinity e null em campos individuais', () => {
            // Arrange
            const input: SocialBridgesInput = {
                arenaGlory: Number.NaN,
                arenaRank: Number.POSITIVE_INFINITY,
                restingHeroesCount: null,
                liminalDefenseBonus: Number.NaN,
                ownedTerritoriesCount: Number.NEGATIVE_INFINITY,
                teamMorale: Number.NaN,
            };

            // Act
            const result = calculateSocialBridges(input);

            // Assert
            expect(result).toEqual(NEUTRAL_SOCIAL_BRIDGES);
        });

        it('não concede bônus de moral quando moral está no limiar neutro ou abaixo (<= 50)', () => {
            // Arrange
            const inputAtThreshold: SocialBridgesInput = { teamMorale: 50 };
            const inputBelowThreshold: SocialBridgesInput = { teamMorale: 20 };

            // Act
            const resultAt = calculateSocialBridges(inputAtThreshold);
            const resultBelow = calculateSocialBridges(inputBelowThreshold);

            // Assert
            expect(resultAt.guildTeamMoraleBonus).toBe(0);
            expect(resultBelow.guildTeamMoraleBonus).toBe(0);
        });

        it('trunca valores fracionários de contagens discretas (heróis descansando e territórios)', () => {
            // Arrange
            const input: SocialBridgesInput = {
                restingHeroesCount: 2.9,
                ownedTerritoriesCount: 3.7,
            };

            // Act
            const result = calculateSocialBridges(input);

            // Assert
            expect(result.campfireFatigueRecoveryMult).toBeCloseTo(1.3, 4);
            expect(result.guildContrabandDefenseBonus).toBeCloseTo(0.06, 4);
        });
    });

    describe('caps máximos de segurança', () => {
        it('respeita todos os tetos máximos mesmo com valores extremos', () => {
            // Arrange
            const input: SocialBridgesInput = {
                arenaGlory: 999999,
                arenaRank: 1,
                restingHeroesCount: 50,
                liminalDefenseBonus: 1.5,
                ownedTerritoriesCount: 100,
                teamMorale: 250,
            };

            // Act
            const result = calculateSocialBridges(input);

            // Assert
            expect(result.arenaGloryForgeDiscount).toBe(
                SOCIAL_BRIDGE_LIMITS.maxArenaGloryForgeDiscount
            );
            expect(result.campfireFatigueRecoveryMult).toBe(
                SOCIAL_BRIDGE_LIMITS.maxCampfireRecoveryMult
            );
            expect(result.guildContrabandDefenseBonus).toBe(
                SOCIAL_BRIDGE_LIMITS.maxGuildContrabandDefenseBonus
            );
            expect(result.guildTeamMoraleBonus).toBe(
                SOCIAL_BRIDGE_LIMITS.maxGuildTeamMoraleBonus
            );
        });
    });
});
