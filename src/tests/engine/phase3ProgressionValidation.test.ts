import { describe, expect, it } from 'vitest';
import { getUnlocksState, type GameStateForUnlocks } from '../../engine/features';
import {
    evaluateHardGatesList,
    getNextGateRequirement,
    getOverallSpineProgress,
    isEraUnlocked,
} from '../../engine/hardGates';
import {
    isDestinationUnlocked,
    resolveDestinationToHub,
    type ModalAccessState,
} from '../../engine/shortcutGuard';
import {
    evaluateUnlockedEraAutomations,
    getRetiredManualLayers,
    hydrateUnlockedEraAutomations,
} from '../../engine/eraAutomation';
import type { Building } from '../../engine/types';

const makeBuilding = (id: string, level: number): Building => ({
    id,
    name: id,
    description: '',
    level,
    cost: 0,
    effect: { type: 'gold', value: 0 },
} as Building);

describe('Phase 3 Progression Validation (AAA)', () => {
    it('scenario 1: brand-new save (Floor 1, Boss 1, 0 Ascensions, no buildings)', () => {
        // Arrange
        const state: GameStateForUnlocks & ModalAccessState = {
            bossLevel: 1,
            highestFloor: 1,
            voidAscensions: 0,
            buildings: [],
            outerSpaceUnlocked: false,
            riftsUnlocked: false,
            industryUnlocked: false,
            backroomsUnlockedTechs: [],
        };

        // Act
        const gates = evaluateHardGatesList(state);
        const nextGate = getNextGateRequirement(state);
        const unlocks = getUnlocksState(state);
        const automations = evaluateUnlockedEraAutomations(state, []);
        const retired = getRetiredManualLayers(automations);

        // Assert - hardGates
        expect(gates.filter(g => g.unlocked).map(g => g.era)).toEqual(['tower']);
        expect(nextGate?.era).toBe('town');
        expect(isEraUnlocked('town', state)).toBe(false);

        // Assert - features
        expect(unlocks.tower).toBe(true);
        expect(unlocks.tavern).toBe(true);
        expect(unlocks.inventory).toBe(true);
        expect(unlocks.town).toBe(false);
        expect(unlocks.forge_workshop).toBe(false);
        expect(unlocks.breeding_center).toBe(false);
        expect(unlocks.relic_chamber).toBe(false);
        expect(unlocks.void_infusion).toBe(false);
        expect(unlocks.industry).toBe(false);
        expect(unlocks.outer_space).toBe(false);

        // Assert - shortcutGuard
        for (const dest of ['market', 'guild', 'backrooms', 'breeding', 'relic_chamber', 'void_infusion']) {
            expect(isDestinationUnlocked(dest, state).unlocked, dest).toBe(false);
            const resolved = resolveDestinationToHub(dest, state);
            expect(resolved.unlocked, dest).toBe(false);
            expect(resolved.target, dest).toBeUndefined();
        }

        // Assert - eraAutomation
        expect(automations).toEqual([]);
        expect(retired).toEqual({ townOfficesPassive: false, industryMacroManaged: false });
    });

    it('scenario 2: post-1st Ascension (voidAscensions: 1, Floor 1, rebuilt buildings empty)', () => {
        // Arrange
        const state: GameStateForUnlocks & ModalAccessState = {
            bossLevel: 1,
            highestFloor: 1,
            voidAscensions: 1,
            buildings: [],
            outerSpaceUnlocked: false,
            riftsUnlocked: false,
            industryUnlocked: false,
            backroomsUnlockedTechs: [],
        };

        // Act
        const unlocks = getUnlocksState(state);
        const automations = evaluateUnlockedEraAutomations(state, ['tower_basic', 'garden_harvest']);

        // Assert - ascension-gated features stay open while tower/building gates remain respected
        expect(unlocks.prestige_tree).toBe(true);
        expect(unlocks.breeding_center).toBe(true);
        expect(unlocks.void_infusion).toBe(true);
        expect(unlocks.relic_chamber).toBe(false);

        // Assert - shortcutGuard respects building requirement for pet_space/breeding
        expect(isDestinationUnlocked('prestige', state).unlocked).toBe(true);
        expect(isDestinationUnlocked('void_infusion', state).unlocked).toBe(true);
        expect(isDestinationUnlocked('pet_space', state).unlocked).toBe(false);
        expect(isDestinationUnlocked('breeding', state).unlocked).toBe(false);

        // Assert - era automation is strictly monotonic across Rebirth
        expect(automations).toContain('tower_basic');
        expect(automations).toContain('garden_harvest');
    });

    it('scenario 3: advanced save with M.E.G. technologies and buildings unlocked', () => {
        // Arrange
        const state: GameStateForUnlocks & ModalAccessState = {
            bossLevel: 160,
            highestFloor: 200,
            voidAscensions: 3,
            buildings: [
                makeBuilding('guild_hall', 1),
                makeBuilding('market_hall', 3),
                makeBuilding('breeding_center', 1),
                makeBuilding('rune_sanctuary', 1),
                makeBuilding('backrooms_manager', 1),
                makeBuilding('industry', 2),
            ],
            backroomsUnlockedTechs: ['dimensional_science_pack', 'rift_tech', 'space_warp'],
            outerSpaceUnlocked: true,
            riftsUnlocked: true,
            industryUnlocked: true,
        };

        // Act
        const gates = evaluateHardGatesList(state);
        const nextGate = getNextGateRequirement(state);
        const overall = getOverallSpineProgress(state);
        const unlocks = getUnlocksState(state);
        const automations = evaluateUnlockedEraAutomations(
            {
                ...state,
                townUnlocked: true,
                industryUnlocked: true,
                starlightUnlocked: true,
                galaxyUnlocked: true,
            },
            []
        );
        const retired = getRetiredManualLayers(automations);

        // Assert - all 5 eras open
        expect(gates.every(g => g.unlocked)).toBe(true);
        expect(nextGate).toBeNull();
        expect(overall).toBe(100);

        // Assert - key late-game features open
        expect(unlocks.industry).toBe(true);
        expect(unlocks.rifts).toBe(true);
        expect(unlocks.outer_space).toBe(true);
        expect(unlocks.relic_chamber).toBe(true);

        // Assert - shortcutGuard routes legacy shortcuts to unified Hubs
        expect(resolveDestinationToHub('market', state).target).toEqual({
            hub: 'economy',
            tab: 'market',
            destination: 'market',
        });
        expect(resolveDestinationToHub('breeding', state).target).toEqual({
            hub: 'pets',
            tab: 'breeding',
            destination: 'pet_space',
        });
        expect(resolveDestinationToHub('runes', state).target).toEqual({
            hub: 'power',
            tab: 'runes',
            destination: 'runes',
        });
        expect(resolveDestinationToHub('relic_chamber', state).target).toEqual({
            hub: 'power',
            tab: 'relic_chamber',
            destination: 'relic_chamber',
        });
        expect(resolveDestinationToHub('void_infusion', state).target).toEqual({
            hub: 'power',
            tab: 'void_infusion',
            destination: 'void_infusion',
        });
        expect(resolveDestinationToHub('starlight', state).target).toEqual({
            hub: 'eternity',
            tab: 'starlight',
            destination: 'starlight',
        });

        // Assert - retired manual layers active
        expect(retired).toEqual({ townOfficesPassive: true, industryMacroManaged: true });
    });

    it('scenario 4: handles null, undefined, NaN, and negative edge cases safely', () => {
        // Arrange
        const corruptUnlocksState = {
            bossLevel: Number.NaN,
            highestFloor: -99,
            voidAscensions: -5,
            buildings: null as unknown as Building[],
            outerSpaceUnlocked: false,
            backroomsUnlockedTechs: undefined,
        };

        // Act & Assert - hardGates
        expect(evaluateHardGatesList(null).find(g => g.era === 'tower')?.unlocked).toBe(true);
        expect(evaluateHardGatesList(undefined).find(g => g.era === 'town')?.unlocked).toBe(false);
        expect(getNextGateRequirement(null)?.era).toBe('town');
        expect(getOverallSpineProgress(undefined)).toBeGreaterThanOrEqual(0);
        expect(getOverallSpineProgress(undefined)).toBeLessThanOrEqual(100);

        // Act & Assert - features
        const unlocks = getUnlocksState(corruptUnlocksState);
        expect(unlocks.tower).toBe(true);
        expect(unlocks.town).toBe(false);
        expect(unlocks.relic_chamber).toBe(false);

        // Act & Assert - shortcutGuard
        expect(isDestinationUnlocked('', corruptUnlocksState).unlocked).toBe(false);
        expect(resolveDestinationToHub(null as unknown as string, corruptUnlocksState).unlocked).toBe(false);

        // Act & Assert - eraAutomation
        expect(hydrateUnlockedEraAutomations(null)).toEqual([]);
        expect(evaluateUnlockedEraAutomations(null, ['invalid_id', 'tower_basic'])).toEqual(['tower_basic']);
    });
});
