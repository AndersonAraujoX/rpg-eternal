import { act, renderHook } from '@testing-library/react';
import { useIndustry } from './useIndustry';
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('useIndustry', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('initializes with default state when localStorage is empty', () => {
        const { result } = renderHook(() => useIndustry());
        expect(result.current.inventory).toEqual({ gold: 0 });
        expect(result.current.nodes).toEqual([]);
        expect(result.current.era).toBe(0);
    });

    it('loads valid state from localStorage', () => {
        const validState = {
            inventory: { gold: 100, iron_ore: 50 },
            nodes: [{ id: 'n1', machineId: 'm1', recipeId: 'r1', count: 2 }],
            era: 2
        };
        localStorage.setItem('rpg_eternal_industry', JSON.stringify(validState));

        const { result } = renderHook(() => useIndustry());
        expect(result.current.inventory).toEqual(validState.inventory);
        expect(result.current.nodes).toEqual(validState.nodes);
        expect(result.current.era).toBe(2);
    });

    it('recovers gracefully from malformed inventory', () => {
        const malformedState = {
            inventory: { gold: 'invalid', iron_ore: 50, fake: { inner: 'object' }, array: [] },
            nodes: [],
            unlockedTechs: []
        };
        localStorage.setItem('rpg_eternal_industry', JSON.stringify(malformedState));

        const { result } = renderHook(() => useIndustry());
        // Should keep valid number, drop invalid strings/objects/arrays, and ensure gold is a number
        expect(result.current.inventory).toEqual({ gold: 0, iron_ore: 50 });
    });

    it('recovers gracefully from malformed nodes', () => {
        const malformedState = {
            inventory: { gold: 0 },
            nodes: [
                { id: 'n1', machineId: 'm1', recipeId: 'r1', count: 2 }, // Valid
                { id: 'n2', machineId: 'm2' }, // Missing properties
                'invalid_string_node', // Invalid type
                { id: 123, machineId: 456, recipeId: 'r3', count: 'invalid' } // Invalid property types
            ],
            unlockedTechs: []
        };
        localStorage.setItem('rpg_eternal_industry', JSON.stringify(malformedState));

        const { result } = renderHook(() => useIndustry());
        // Should only keep the completely valid node
        expect(result.current.nodes).toEqual([{ id: 'n1', machineId: 'm1', recipeId: 'r1', count: 2 }]);
    });

    it('recovers gracefully from malformed unlockedTechs', () => {
        const malformedState = {
            inventory: { gold: 0 },
            nodes: [],
            unlockedTechs: ['tech_modules', 123, { object: true }, null, undefined, 'tech2']
        };
        localStorage.setItem('rpg_eternal_industry', JSON.stringify(malformedState));

        const { result } = renderHook(() => useIndustry());
        // Only valid tech names count towards the converted era
        expect(result.current.era).toBe(2);
    });

    it('returns default state when JSON parsing fails', () => {
        localStorage.setItem('rpg_eternal_industry', '{ invalid json }');

        const { result } = renderHook(() => useIndustry());
        expect(result.current.inventory).toEqual({ gold: 0 });
        expect(result.current.nodes).toEqual([]);
        expect(result.current.era).toBe(0);
    });

    it('returns default state when parsed data is not an object', () => {
        localStorage.setItem('rpg_eternal_industry', JSON.stringify("string instead of object"));

        const { result } = renderHook(() => useIndustry());
        expect(result.current.inventory).toEqual({ gold: 0 });
        expect(result.current.nodes).toEqual([]);
        expect(result.current.era).toBe(0);
    });

    describe('eras', () => {
        const load = (save: object, megTechs: string[] = []) => {
            localStorage.setItem('rpg_eternal_industry', JSON.stringify(save));
            localStorage.setItem('rpg_eternal_save_v6', JSON.stringify({ backroomsUnlockedTechs: megTechs }));
            return renderHook(() => useIndustry()).result;
        };

        it('converts an old save once: era, perks, sciences and idle labs', () => {
            const hook = load({
                inventory: { science_green: 4, science_red: 1 }, unlockedTechs: ['tech_steel_processing'],
                nodes: [
                    { id: 'l', machineId: 'research_lab', recipeId: '', count: 2, modules: ['speed_module_1'] },
                    { id: 'g', machineId: 'assembler_1', recipeId: 'craft_science_green', count: 3 }
                ]
            }, ['superconductors_liminal']);
            expect(hook.current.era).toBe(2);
            expect(hook.current.keptPerks).toContain('forge_press');
            expect(hook.current.inventory).toMatchObject({ science_red: 5, speed_module_1: 1 });
            expect(hook.current.inventory).not.toHaveProperty('science_green');
            expect(hook.current.nodes).toMatchObject([{ id: 'g', recipeId: 'craft_science_red', count: 3 }]);
            expect(hook.current.refund).toBe(6000);
            const again = renderHook(() => useIndustry()).result;
            expect(again.current).toMatchObject({ era: 2, refund: 6000, keptPerks: hook.current.keptPerks });
        });

        it('a new save never skips an era just because the blueprint arrived', () => {
            expect(load({ era: 0, inventory: {}, nodes: [] }, ['hyperdense_alloy_hull']).current.era).toBe(0);
        });

        it('delivers, then advances a single era even on a double click', () => {
            const hook = load({ era: 0, inventory: { iron_ingot: 450, iron_gear: 250 }, nodes: [] });
            act(() => hook.current.advanceToNextEra(4));
            expect(hook.current.era).toBe(0);
            act(() => { hook.current.deliverQuota(); hook.current.deliverQuota(); });
            expect(hook.current.inventory).toMatchObject({ iron_ingot: 250, iron_gear: 150 });
            act(() => { hook.current.advanceToNextEra(4); hook.current.advanceToNextEra(4); });
            expect(hook.current.era).toBe(1);
            expect(JSON.parse(localStorage.getItem('rpg_eternal_industry')!)).toMatchObject({ era: 1, quotaDelivered: {} });
        });

        it('shrinking returns only the modules that no longer fit and keeps the last machine', () => {
            const modules = Array(4).fill('speed_module_1');
            const hook = load({ era: 4, inventory: {}, nodes: [{ id: 'g', machineId: 'assembler_1', tier: 2, recipeId: 'craft_gear', count: 2, modules }] });
            act(() => { hook.current.shrinkNode('g'); hook.current.shrinkNode('g'); });
            expect(hook.current.nodes).toMatchObject([{ count: 1, modules: modules.slice(0, 2) }]);
            expect(hook.current.inventory.speed_module_1).toBe(2);
        });
    });
});
