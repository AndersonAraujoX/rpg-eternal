import { describe, it, expect } from 'vitest';
import {
    BASE_PROTOCOL_SLOTS,
    EXPEDITION_REDUCTION_CAP,
    GLOBAL_SYNERGY_DEFINITIONS,
    MAX_PROTOCOL_SLOTS,
    aggregateProtocolEffects,
    checkGlobalSynergies,
    getProtocolSlotLimit,
    hydrateEquippedProtocols,
    resolveActiveProtocols,
    toggleSynergyProtocolSlot,
    type GlobalSynergy,
    type GlobalSynergyCheckState,
    type GlobalSynergyId,
} from '../../engine/globalSynergies';

const makeBuilding = (id: string, level = 1) => ({ id, level } as any);
const makeHero = (overrides: Record<string, any> = {}) => ({
    id: 'h1',
    name: 'Hero',
    class: 'Rogue',
    element: 'dark',
    unlocked: true,
    ...overrides,
} as any);

const emptyState = (): GlobalSynergyCheckState => ({
    activeSynergies: [],
    unlockedFeatures: {},
    heroes: [],
    backroomsExplorers: [],
    buildings: [],
    riftsActive: false,
});

const fullState = (): GlobalSynergyCheckState => ({
    activeSynergies: [{ id: 'reaction_burn', name: 'Burn', description: '', active: true } as any],
    unlockedFeatures: {
        alchemy_lab: true,
        backrooms_manager: true,
        starlight: true,
        town: true,
        outer_space: true,
        forge_workshop: true,
        fishing_dock: true,
        mystic_garden: true,
        elemental_resonance: true,
    },
    heroes: [makeHero()],
    backroomsExplorers: [{ id: 'e1', status: 'exploring' } as any],
    buildings: [
        makeBuilding('industry'),
        makeBuilding('market_hall'),
        makeBuilding('guild_hall'),
        makeBuilding('rune_sanctuary'),
        makeBuilding('expedition_post'),
    ],
    riftsActive: true,
    activeDishCount: 1,
    voidAscensions: 1,
    arenaUnlocked: true,
    equippedRelicsCount: 1,
});

describe('globalSynergies protocols (AAA)', () => {
    describe('checkGlobalSynergies', () => {
        it('returns empty list when no protocol conditions are satisfied', () => {
            // Arrange
            const state = emptyState();

            // Act
            const result = checkGlobalSynergies(state);

            // Assert
            expect(result).toEqual([]);
        });

        it('activates all eligible legacy and new protocols when requirements are met', () => {
            // Arrange
            const state = fullState();

            // Act
            const result = checkGlobalSynergies(state);
            const activeIds = result.map(p => p.id);

            // Assert
            expect(result.length).toBe(GLOBAL_SYNERGY_DEFINITIONS.length);
            expect(result.every(p => p.isActive)).toBe(true);
            for (const def of GLOBAL_SYNERGY_DEFINITIONS) {
                expect(activeIds).toContain(def.id);
            }
        });
    });

    describe('getProtocolSlotLimit', () => {
        it('returns base slot limit for early game and invalid inputs', () => {
            // Arrange & Act & Assert
            expect(getProtocolSlotLimit(null)).toBe(BASE_PROTOCOL_SLOTS);
            expect(getProtocolSlotLimit(undefined)).toBe(BASE_PROTOCOL_SLOTS);
            expect(getProtocolSlotLimit({ highestFloor: 50, voidAscensions: 0, outerSpaceUnlocked: false })).toBe(BASE_PROTOCOL_SLOTS);
            expect(getProtocolSlotLimit({ highestFloor: Number.NaN, voidAscensions: Number.NaN })).toBe(BASE_PROTOCOL_SLOTS);
        });

        it('returns max slot limit at floor 100+, 1+ ascension, or outerSpaceUnlocked', () => {
            // Arrange & Act & Assert
            expect(getProtocolSlotLimit({ highestFloor: 100 })).toBe(MAX_PROTOCOL_SLOTS);
            expect(getProtocolSlotLimit({ voidAscensions: 1 })).toBe(MAX_PROTOCOL_SLOTS);
            expect(getProtocolSlotLimit({ outerSpaceUnlocked: true })).toBe(MAX_PROTOCOL_SLOTS);
        });
    });

    describe('hydrateEquippedProtocols', () => {
        it('filters invalid, non-string, and duplicate IDs and caps at maxSlots', () => {
            // Arrange
            const saved = [
                'protocol_war_banquet',
                'invalid_id',
                123,
                null,
                'protocol_war_banquet',
                'protocol_ghost_fleet',
                'protocol_runic_smelter',
                'protocol_tidal_forge',
            ];

            // Act
            const hydrated2 = hydrateEquippedProtocols(saved, 2);
            const hydrated3 = hydrateEquippedProtocols(saved, 3);

            // Assert
            expect(hydrated2).toEqual(['protocol_war_banquet', 'protocol_ghost_fleet']);
            expect(hydrated3).toEqual(['protocol_war_banquet', 'protocol_ghost_fleet', 'protocol_runic_smelter']);
        });

        it('returns empty array for non-arrays or non-positive slot limits', () => {
            // Arrange & Act & Assert
            expect(hydrateEquippedProtocols(null)).toEqual([]);
            expect(hydrateEquippedProtocols(undefined)).toEqual([]);
            expect(hydrateEquippedProtocols({ a: 1 })).toEqual([]);
            expect(hydrateEquippedProtocols(['protocol_war_banquet'], 0)).toEqual([]);
            expect(hydrateEquippedProtocols(['protocol_war_banquet'], -2)).toEqual([]);
        });
    });

    describe('toggleSynergyProtocolSlot', () => {
        const eligible: GlobalSynergyId[] = [
            'protocol_war_banquet',
            'protocol_ghost_fleet',
            'protocol_runic_smelter',
        ];

        it('equips, unequips, and swaps eligible protocols within slot limit', () => {
            // Arrange & Act - equip 1
            const step1 = toggleSynergyProtocolSlot([], 'protocol_war_banquet', eligible, 2);
            // Act - equip 2
            const step2 = toggleSynergyProtocolSlot(step1.nextEquipped, 'protocol_ghost_fleet', eligible, 2);
            // Act - attempt 3rd (exceeds limit)
            const blocked = toggleSynergyProtocolSlot(step2.nextEquipped, 'protocol_runic_smelter', eligible, 2);
            // Act - unequip 1st then equip 3rd (swap)
            const unequipped = toggleSynergyProtocolSlot(step2.nextEquipped, 'protocol_war_banquet', eligible, 2);
            const swapped = toggleSynergyProtocolSlot(unequipped.nextEquipped, 'protocol_runic_smelter', eligible, 2);

            // Assert
            expect(step1).toEqual({ nextEquipped: ['protocol_war_banquet'], changed: true });
            expect(step2).toEqual({ nextEquipped: ['protocol_war_banquet', 'protocol_ghost_fleet'], changed: true });
            expect(blocked.changed).toBe(false);
            expect(blocked.error).toMatch(/Limite de 2 slots/i);
            expect(unequipped).toEqual({ nextEquipped: ['protocol_ghost_fleet'], changed: true });
            expect(swapped).toEqual({ nextEquipped: ['protocol_ghost_fleet', 'protocol_runic_smelter'], changed: true });
        });

        it('rejects ineligible protocols and blocks toggles during locked combat', () => {
            // Arrange & Act
            const ineligible = toggleSynergyProtocolSlot([], 'protocol_tidal_forge', eligible, 2);
            const lockedEquip = toggleSynergyProtocolSlot([], 'protocol_war_banquet', eligible, 2, true);
            const lockedUnequip = toggleSynergyProtocolSlot(['protocol_war_banquet'], 'protocol_war_banquet', eligible, 2, true);

            // Assert
            expect(ineligible.changed).toBe(false);
            expect(ineligible.error).toMatch(/elegível/i);
            expect(lockedEquip.changed).toBe(false);
            expect(lockedEquip.error).toMatch(/combate especial/i);
            expect(lockedUnequip.changed).toBe(false);
            expect(lockedUnequip.nextEquipped).toEqual(['protocol_war_banquet']);
        });
    });

    describe('resolveActiveProtocols', () => {
        const eligible: GlobalSynergy[] = checkGlobalSynergies(fullState());

        it('returns empty array when no eligible protocols exist', () => {
            // Arrange & Act & Assert
            expect(resolveActiveProtocols([], ['protocol_war_banquet'], 2)).toEqual([]);
        });

        it('uses valid equipped IDs up to maxSlots and falls back to first eligible when empty or invalid', () => {
            // Arrange & Act
            const chosen = resolveActiveProtocols(
                eligible,
                ['protocol_runic_smelter', 'protocol_runic_smelter', 'protocol_tidal_forge', 'protocol_war_banquet'],
                2
            );
            const fallbackEmpty = resolveActiveProtocols(eligible, [], 2);
            const fallbackNull = resolveActiveProtocols(eligible, null, 2);
            const fallbackInvalid = resolveActiveProtocols(eligible, ['nonexistent' as GlobalSynergyId], 2);

            // Assert
            expect(chosen.map(p => p.id)).toEqual(['protocol_runic_smelter', 'protocol_tidal_forge']);
            expect(fallbackEmpty.map(p => p.id)).toEqual(eligible.slice(0, 2).map(p => p.id));
            expect(fallbackNull.map(p => p.id)).toEqual(eligible.slice(0, 2).map(p => p.id));
            expect(fallbackInvalid.map(p => p.id)).toEqual(eligible.slice(0, 2).map(p => p.id));
        });
    });

    describe('aggregateProtocolEffects', () => {
        it('sums modifiers across active protocols, builds summary badges, and caps expedition reduction at 50%', () => {
            // Arrange
            const protocols: GlobalSynergy[] = [
                {
                    ...GLOBAL_SYNERGY_DEFINITIONS.find(d => d.id === 'global_synergy_explorers')!,
                    isActive: true,
                    modifiers: { expeditionTimeReduction: 0.35, scrapBonus: 0.15 },
                },
                {
                    ...GLOBAL_SYNERGY_DEFINITIONS.find(d => d.id === 'protocol_ghost_fleet')!,
                    isActive: true,
                    modifiers: { expeditionTimeReduction: 0.30, fleetSpeedBonus: 0.25 },
                },
                {
                    ...GLOBAL_SYNERGY_DEFINITIONS.find(d => d.id === 'protocol_war_banquet')!,
                    isActive: true,
                    modifiers: { dpsBonus: 0.18, bossDamageBonus: 0.12 },
                },
            ];

            // Act
            const aggregated = aggregateProtocolEffects(protocols);

            // Assert
            expect(aggregated.expeditionTimeReduction).toBe(EXPEDITION_REDUCTION_CAP);
            expect(aggregated.scrapBonus).toBeCloseTo(0.15);
            expect(aggregated.fleetSpeedBonus).toBeCloseTo(0.25);
            expect(aggregated.dpsBonus).toBeCloseTo(0.18);
            expect(aggregated.bossDamageBonus).toBeCloseTo(0.12);
            expect(aggregated.summaryBadges).toContain('-50% Expedição');
            expect(aggregated.summaryBadges).toContain('+18% DPS');
            expect(aggregated.summaryBadges).toContain('+12% Chefe');
        });

        it('returns zeroed modifiers and empty badges for null, undefined, or empty list', () => {
            // Arrange & Act & Assert
            for (const input of [null, undefined, []] as const) {
                const res = aggregateProtocolEffects(input);
                expect(res.dpsBonus).toBe(0);
                expect(res.expeditionTimeReduction).toBe(0);
                expect(res.goldBonus).toBe(0);
                expect(res.summaryBadges).toEqual([]);
            }
        });
    });
});
