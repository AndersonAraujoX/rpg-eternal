import { describe, it, expect } from 'vitest';
import {
    fuseHybridAvatar,
    determineAvatarAffinity,
    calculateAvatarPartyBonus,
    type FusionComponentHero,
    type FusionComponentPet,
    type FusionComponentRelic,
    type HybridAvatar
} from '../../engine/hybridAvatar';
import type { Stats } from '../../engine/types';

describe('Hybrid Avatar Engine (Hero + Pet + Relic)', () => {
    const baseStats: Stats = {
        attack: 100,
        defense: 80,
        hp: 500,
        maxHp: 500,
        mp: 50,
        maxMp: 50,
        speed: 15
    };

    const mockHero: FusionComponentHero = {
        id: 'hero_paladin',
        name: 'Sir Arthur',
        class: 'Paladin',
        level: 100,
        stats: { ...baseStats }
    };

    const mockPet: FusionComponentPet = {
        id: 'pet_phoenix',
        name: 'Ignis',
        generation: 2,
        stats: { ...baseStats, attack: 150, speed: 25 }
    };

    const mockRelic: FusionComponentRelic = {
        id: 'relic_aegis',
        name: 'Égide Solar',
        multiplier: 1.2,
        rarity: 'legendary',
        bonusAura: 'Aura Solar de Chamas'
    };

    describe('determineAvatarAffinity', () => {
        it('should correctly map classes to specific avatar affinities (Happy Path)', () => {
            // Arrange & Act & Assert
            expect(determineAvatarAffinity('Paladin')).toBe('solar_crusader');
            expect(determineAvatarAffinity('Assassin')).toBe('void_stalker');
            expect(determineAvatarAffinity('Sorcerer')).toBe('aether_archon');
            expect(determineAvatarAffinity('Berserker')).toBe('abyssal_titan');
        });
    });

    describe('fuseHybridAvatar', () => {
        it('should fuse valid hero, pet, and relic into transcendent avatar with amplified stats (Happy Path)', () => {
            // Arrange & Act
            const avatar = fuseHybridAvatar(mockHero, mockPet, mockRelic);

            // Assert
            expect(avatar.id).toBeDefined();
            expect(avatar.name).toBe('Sir Arthur & Ignis');
            expect(avatar.affinity).toBe('solar_crusader');
            expect(avatar.title).toBe('Cruzado Solar Primordial');
            expect(avatar.tier).toBe(4); // 100 / 50 + 2 = 4
            // Stats: (100 + 150 * 0.5) * 1.2 = (100 + 75) * 1.2 = 210
            expect(avatar.combinedStats.attack).toBe(210);
            expect(avatar.combinedStats.speed).toBe(25); // Max of hero (15) and pet (25)
            expect(avatar.isAscended).toBe(true);
            expect(avatar.uniqueAura).toContain('Aura Solar de Chamas');
        });

        it('should throw an error if any component is missing or invalid (Exception Handling)', () => {
            // Arrange & Act & Assert
            expect(() => fuseHybridAvatar(null as any, mockPet, mockRelic)).toThrow('Valid Hero is required');
            expect(() => fuseHybridAvatar(mockHero, null as any, mockRelic)).toThrow('Valid Pet is required');
            expect(() => fuseHybridAvatar(mockHero, mockPet, null as any)).toThrow('Valid Relic is required');
        });
    });

    describe('calculateAvatarPartyBonus', () => {
        it('should calculate scaled team combat bonuses based on avatar tier (Happy Path)', () => {
            // Arrange
            const avatar = fuseHybridAvatar(mockHero, mockPet, mockRelic); // tier 4

            // Act
            const bonus = calculateAvatarPartyBonus(avatar);

            // Assert
            // scaling = 4 * 0.05 = 0.20
            // attackBonus = 0.15 + 0.20 = 0.35
            expect(bonus.attackBonus).toBe(0.35);
            expect(bonus.defenseBonus).toBe(0.30);
            expect(bonus.critChanceBonus).toBe(0.15);
        });

        it('should return zero bonuses when avatar is not ascended (Edge Case)', () => {
            // Arrange
            const unascendedAvatar: HybridAvatar = {
                ...fuseHybridAvatar(mockHero, mockPet, mockRelic),
                isAscended: false
            };

            // Act
            const bonus = calculateAvatarPartyBonus(unascendedAvatar);

            // Assert
            expect(bonus.attackBonus).toBe(0);
            expect(bonus.defenseBonus).toBe(0);
            expect(bonus.critChanceBonus).toBe(0);
        });
    });
});
