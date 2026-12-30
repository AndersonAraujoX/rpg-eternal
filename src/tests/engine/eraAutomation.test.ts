import { describe, expect, it } from 'vitest';
import {
    COMFORT_AUTOMATION_FLOOR,
    ERA_AUTOMATION_DEFINITIONS,
    evaluateUnlockedEraAutomations,
    getEraAutomationStatuses,
    getRetiredManualLayers,
    hydrateUnlockedEraAutomations,
    isEraAutomationUnlocked,
    type EraAutomationId,
    type EraProgressionState
} from '../../engine/eraAutomation';
import {
    isLayerToggleUnlockedByEra,
    resolveLayerAutomationByEra,
    shouldAutoSellSurplus,
    type LayerAutomationConfig
} from '../../engine/layerAutomation';

describe('ERA_AUTOMATION_DEFINITIONS', () => {
    it('define todas as 9 automações progressivas com persistência no Rebirth', () => {
        // Arrange
        const expectedIds: EraAutomationId[] = [
            'tower_basic',
            'garden_harvest',
            'fishing_passive',
            'forge_passive',
            'cooking_renew',
            'surplus_boom_sell',
            'fleet_dispatch',
            'logistics_priority',
            'industry_macro_collect'
        ];

        // Act
        const ids = ERA_AUTOMATION_DEFINITIONS.map(def => def.id);
        const allPersistent = ERA_AUTOMATION_DEFINITIONS.every(def => def.persistentOnRebirth === true);

        // Assert
        expect(ids).toEqual(expectedIds);
        expect(allPersistent).toBe(true);
    });
});

describe('evaluateUnlockedEraAutomations', () => {
    it('desbloqueia automações progressivamente era a era', () => {
        // Arrange
        const townState: EraProgressionState = { currentEra: 'town' };
        const industryState: EraProgressionState = { currentEra: 'industry' };
        const starlightState: EraProgressionState = { currentEra: 'starlight' };
        const galaxyState: EraProgressionState = { currentEra: 'galaxy' };

        // Act
        const afterTown = evaluateUnlockedEraAutomations(townState, []);
        const afterIndustry = evaluateUnlockedEraAutomations(industryState, afterTown);
        const afterStarlight = evaluateUnlockedEraAutomations(starlightState, afterIndustry);
        const afterGalaxy = evaluateUnlockedEraAutomations(galaxyState, afterStarlight);

        // Assert
        expect(afterTown).toEqual(['tower_basic']);
        expect(afterIndustry).toEqual(['tower_basic', 'garden_harvest', 'fishing_passive', 'forge_passive']);
        expect(afterStarlight).toEqual([
            'tower_basic',
            'garden_harvest',
            'fishing_passive',
            'forge_passive',
            'cooking_renew',
            'surplus_boom_sell'
        ]);
        expect(afterGalaxy).toEqual([
            'tower_basic',
            'garden_harvest',
            'fishing_passive',
            'forge_passive',
            'cooking_renew',
            'surplus_boom_sell',
            'fleet_dispatch',
            'logistics_priority',
            'industry_macro_collect'
        ]);
    });

    it('reconhece entrada nas eras por indicadores de estado do jogo', () => {
        // Arrange
        const floorState: EraProgressionState = { highestFloor: 10 };
        const bossState: EraProgressionState = { bossLevel: 10 };
        const industryState: EraProgressionState = { industryUnlocked: true };
        const starlightCurrencyState: EraProgressionState = { starlight: 1.5 };
        const starlightUpgradeState: EraProgressionState = { starlightUpgrades: { drone_speed: 1 } };
        const outerSpaceState: EraProgressionState = { outerSpaceUnlocked: true };

        // Act & Assert
        expect(evaluateUnlockedEraAutomations(floorState)).toEqual(['tower_basic']);
        expect(evaluateUnlockedEraAutomations(bossState)).toEqual(['tower_basic']);
        expect(evaluateUnlockedEraAutomations(industryState)).toEqual(['garden_harvest', 'fishing_passive', 'forge_passive']);
        expect(evaluateUnlockedEraAutomations(starlightCurrencyState)).toEqual(['cooking_renew', 'surplus_boom_sell']);
        expect(evaluateUnlockedEraAutomations(starlightUpgradeState)).toEqual(['cooking_renew', 'surplus_boom_sell']);
        expect(evaluateUnlockedEraAutomations(outerSpaceState)).toEqual(['fleet_dispatch', 'logistics_priority', 'industry_macro_collect']);
    });

    it('antecipa automações de conforto (starlight) no Andar 80 ou Chefe 80 antes do Andar 180', () => {
        // Arrange
        const floorComfortState: EraProgressionState = { highestFloor: COMFORT_AUTOMATION_FLOOR };
        const bossComfortState: EraProgressionState = { bossLevel: COMFORT_AUTOMATION_FLOOR };

        // Act
        const fromFloor = evaluateUnlockedEraAutomations(floorComfortState);
        const fromBoss = evaluateUnlockedEraAutomations(bossComfortState);

        // Assert
        expect(fromFloor).toContain('cooking_renew');
        expect(fromFloor).toContain('surplus_boom_sell');
        expect(fromBoss).toContain('cooking_renew');
        expect(fromBoss).toContain('surplus_boom_sell');
    });

    it('resume corretamente camadas manuais aposentadas via getRetiredManualLayers', () => {
        // Arrange & Act & Assert
        expect(getRetiredManualLayers(null)).toEqual({
            townOfficesPassive: false,
            industryMacroManaged: false
        });
        expect(getRetiredManualLayers(['fishing_passive', 'garden_harvest'])).toEqual({
            townOfficesPassive: false,
            industryMacroManaged: false
        });
        expect(getRetiredManualLayers(['fishing_passive', 'garden_harvest', 'forge_passive'])).toEqual({
            townOfficesPassive: true,
            industryMacroManaged: false
        });
        expect(getRetiredManualLayers(['fishing_passive', 'garden_harvest', 'forge_passive', 'industry_macro_collect'])).toEqual({
            townOfficesPassive: true,
            industryMacroManaged: true
        });
    });

    it('mantém monotonicidade estrita após Rebirth mesmo com estado totalmente zerado', () => {
        // Arrange
        const previouslyUnlocked: EraAutomationId[] = [
            'tower_basic',
            'garden_harvest',
            'fishing_passive',
            'forge_passive',
            'cooking_renew',
            'surplus_boom_sell',
            'fleet_dispatch',
            'logistics_priority',
            'industry_macro_collect'
        ];
        const postRebirthState: EraProgressionState = {
            highestFloor: 1,
            bossLevel: 0,
            starlight: 0,
            totalStarlight: 0,
            voidAscensions: 0,
            townUnlocked: false,
            industryUnlocked: false,
            starlightUnlocked: false,
            galaxyUnlocked: false,
            outerSpaceUnlocked: false,
            starlightUpgrades: {},
            reachedEras: []
        };

        // Act
        const result = evaluateUnlockedEraAutomations(postRebirthState, previouslyUnlocked);

        // Assert
        expect(result).toEqual(previouslyUnlocked);
    });

    it('retorna lista vazia para entradas vazias, nulas ou indefinidas', () => {
        // Arrange & Act & Assert
        expect(evaluateUnlockedEraAutomations(null, null)).toEqual([]);
        expect(evaluateUnlockedEraAutomations(undefined, undefined)).toEqual([]);
        expect(evaluateUnlockedEraAutomations({}, [])).toEqual([]);
        expect(evaluateUnlockedEraAutomations({ highestFloor: 5, bossLevel: 9 }, [])).toEqual([]);
    });

    it('ignora valores inválidos e evita duplicatas ao mesclar desbloqueios', () => {
        // Arrange
        const dirtyPrevious = ['tower_basic', 'inexistente', 'tower_basic', 42 as unknown as string];
        const state: EraProgressionState = { reachedEras: ['town', 'starlight'] };

        // Act
        const result = evaluateUnlockedEraAutomations(state, dirtyPrevious);

        // Assert
        expect(result).toEqual(['tower_basic', 'cooking_renew', 'surplus_boom_sell']);
    });
});

describe('hydrateUnlockedEraAutomations', () => {
    it('sanitiza dados inválidos e retorna IDs válidos em ordem canônica sem duplicatas', () => {
        // Arrange
        const invalidInputs: unknown[] = [null, undefined, 'tower_basic', 123, {}];
        const rawSaved = ['logistics_priority', 'tower_basic', 'foo', null, 'tower_basic', 'garden_harvest'];

        // Act & Assert
        for (const input of invalidInputs) {
            expect(hydrateUnlockedEraAutomations(input)).toEqual([]);
        }
        expect(hydrateUnlockedEraAutomations(rawSaved)).toEqual([
            'tower_basic',
            'garden_harvest',
            'logistics_priority'
        ]);
    });
});

describe('isEraAutomationUnlocked e getEraAutomationStatuses', () => {
    it('reporta corretamente o status de cada automação para exibição na UI', () => {
        // Arrange
        const unlocked: EraAutomationId[] = ['tower_basic', 'cooking_renew'];

        // Act
        const statuses = getEraAutomationStatuses(unlocked);

        // Assert
        expect(isEraAutomationUnlocked(unlocked, 'tower_basic')).toBe(true);
        expect(isEraAutomationUnlocked(unlocked, 'fleet_dispatch')).toBe(false);
        expect(isEraAutomationUnlocked(null, 'tower_basic')).toBe(false);
        expect(statuses).toHaveLength(ERA_AUTOMATION_DEFINITIONS.length);
        expect(statuses.find(s => s.definition.id === 'tower_basic')?.unlocked).toBe(true);
        expect(statuses.find(s => s.definition.id === 'cooking_renew')?.unlocked).toBe(true);
        expect(statuses.find(s => s.definition.id === 'garden_harvest')?.unlocked).toBe(false);
    });
});

describe('integração com layerAutomation', () => {
    it('controla os toggles de camada com base nas eras desbloqueadas', () => {
        // Arrange
        const fullConfig: LayerAutomationConfig = {
            autoGarden: true,
            autoCook: true,
            autoSellSurplus: true,
            defaultSeed: 'moonleaf'
        };
        const industryOnly: EraAutomationId[] = ['tower_basic', 'garden_harvest', 'fishing_passive'];
        const withStarlight: EraAutomationId[] = [...industryOnly, 'cooking_renew', 'surplus_boom_sell'];

        // Act
        const withoutGate = resolveLayerAutomationByEra(fullConfig, undefined);
        const gatedIndustry = resolveLayerAutomationByEra(fullConfig, industryOnly);
        const gatedStarlight = resolveLayerAutomationByEra(fullConfig, withStarlight);

        // Assert
        expect(withoutGate).toEqual(fullConfig);
        expect(isLayerToggleUnlockedByEra('autoGarden', industryOnly)).toBe(true);
        expect(isLayerToggleUnlockedByEra('autoCook', industryOnly)).toBe(false);
        expect(isLayerToggleUnlockedByEra('autoSellSurplus', industryOnly)).toBe(false);
        expect(gatedIndustry).toEqual({
            autoGarden: true,
            autoCook: false,
            autoSellSurplus: false,
            defaultSeed: 'moonleaf'
        });
        expect(gatedStarlight).toEqual(fullConfig);
    });

    it('mantém compatibilidade retroativa em shouldAutoSellSurplus e respeita gate de era quando informado', () => {
        // Arrange
        const locked: EraAutomationId[] = ['tower_basic', 'garden_harvest'];
        const unlocked: EraAutomationId[] = ['surplus_boom_sell'];

        // Act & Assert
        expect(shouldAutoSellSurplus('boom', true)).toBe(true);
        expect(shouldAutoSellSurplus('boom', true, locked)).toBe(false);
        expect(shouldAutoSellSurplus('boom', true, unlocked)).toBe(true);
        expect(shouldAutoSellSurplus('bull', true, unlocked)).toBe(true);
        expect(shouldAutoSellSurplus('crash', true, unlocked)).toBe(false);
        expect(shouldAutoSellSurplus('boom', true, null)).toBe(false);
    });
});
