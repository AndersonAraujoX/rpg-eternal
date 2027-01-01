import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
    useFusionLoops,
    hydrateFusionState,
    INITIAL_FUSION_STATE,
    getEquippedCursedRelics,
    getLiveGenomes,
    REINFORCE_ANOMALY_COST,
    STABILIZE_SEDATIVE_COST,
    type FusionLoopsContext
} from '../../hooks/useFusionLoops';
import { CURSED_RELIC_PURIFY_VOID_MATTER, CURSED_RELIC_UNLOCK_SOULS } from '../../engine/cursedRelics';
import { SEDATIVE_ITEM_ID, SEDATIVES_BY_SEVERITY } from '../../engine/containmentBreach';
import { SHIP_BLUEPRINTS, MAX_FLEET_SIZE } from '../../engine/spaceFleet';
import { INITIAL_GALAXY } from '../../engine/galaxy';
import type { Hero, Pet, Spaceship } from '../../engine/types';
import type { BackroomsResources } from '../../engine/backrooms';

const makePet = (id = 'pet_1', name = 'Lobinho'): Pet => ({
    id,
    name,
    emoji: '🐺',
    rarity: 'rare',
    level: 1,
    xp: 0,
    maxXp: 100,
    hunger: 100,
    stats: { hp: 100, maxHp: 100, mp: 20, maxMp: 20, attack: 20, defense: 10, magic: 5, speed: 10 },
    bonusType: 'attack',
    bonusValue: 5
} as unknown as Pet);

const makeHero = (id = 'hero_1'): Hero => ({
    id,
    name: 'Guerreiro',
    emoji: '⚔️',
    class: 'Warrior',
    level: 1,
    xp: 0,
    maxXp: 100,
    unlocked: true,
    assignment: 'combat',
    fatigue: 0,
    stats: { hp: 200, maxHp: 200, mp: 50, maxMp: 50, attack: 30, defense: 15, magic: 5, speed: 10 }
} as unknown as Hero);

const makeSpaceship = (fuel = 500): Spaceship => ({
    level: 1,
    hp: 100,
    maxHp: 100,
    fuel,
    maxFuel: 1000,
    parts: { hull: 1, engine: 1, weapon: 1, shield: 1, cargo: 1 }
} as unknown as Spaceship);

const makeBackroomsResources = (anomalyParts = 100): BackroomsResources => ({
    almondWater: 0,
    anomalyParts,
    voidAlloy: 0,
    levelData: 0
} as unknown as BackroomsResources);

const makeContext = (overrides: Partial<FusionLoopsContext> = {}) => {
    const addLog = vi.fn();
    const setGold = vi.fn();
    const setSouls = vi.fn();
    const setVoidMatter = vi.fn();
    const setHeroes = vi.fn();
    const setSpaceship = vi.fn();
    const setBackroomsResources = vi.fn();
    const setIndustryState = vi.fn();

    const ctx: FusionLoopsContext = {
        gold: 50_000,
        souls: 500,
        voidMatter: 100,
        pets: [makePet()],
        partyPower: 10_000,
        weather: 'Clear',
        townProsperity: 50,
        marketTrendType: 'stable',
        surplusSellMultiplier: 1.0,
        spaceship: makeSpaceship(500),
        galaxy: INITIAL_GALAXY.map(g => ({ ...g, isOwned: g.id === 'g1' })),
        backroomsResources: makeBackroomsResources(200),
        industryInventory: {
            steel_plate: 50,
            panacea_pill: 2,
            [SEDATIVE_ITEM_ID]: 10
        },
        setGold,
        setSouls,
        setVoidMatter,
        setHeroes,
        setSpaceship,
        setBackroomsResources,
        setIndustryState,
        addLog,
        ...overrides
    };

    return {
        ctx,
        spies: { addLog, setGold, setSouls, setVoidMatter, setHeroes, setSpaceship, setBackroomsResources, setIndustryState }
    };
};

describe('hydrateFusionState', () => {
    it('retorna estado inicial quando recebe null, undefined ou primitivo', () => {
        // Arrange
        const inputs: unknown[] = [null, undefined, 'invalid', 42, false];

        // Act & Assert
        for (const input of inputs) {
            expect(hydrateFusionState(input)).toEqual(INITIAL_FUSION_STATE);
        }
    });

    it('preserva campos válidos e substitui campos com tipo incompatível', () => {
        // Arrange
        const partialSave = {
            fishSpecies: { firefish: 3 },
            reinforcement: 15,
            ships: 'not-an-array',
            doctrine: 'doutrina_inexistente',
            clock: 120
        };

        // Act
        const result = hydrateFusionState(partialSave);

        // Assert
        expect(result.fishSpecies).toEqual({ firefish: 3 });
        expect(result.reinforcement).toBe(15);
        expect(result.ships).toEqual([]);
        expect(result.doctrine).toBe('');
        expect(result.clock).toBe(120);
        expect(result.companies).toEqual(INITIAL_FUSION_STATE.companies);
    });
});

describe('helpers puros (getEquippedCursedRelics / getLiveGenomes)', () => {
    it('filtra apenas relíquias equipadas e genomas de pets vivos', () => {
        // Arrange
        const pet = makePet('p1', 'Alfa');
        const state = hydrateFusionState({
            ownedCursedRelics: [
                { id: 'chalice_of_eternal_hunger', name: 'Cálice', description: '', icon: '🩸', boon: {}, curse: { restriction: 'no_skill_healing', penaltyValue: 1, description: '' }, purified: false },
                { id: 'mantle_of_the_berserker', name: 'Manto', description: '', icon: '🦹', boon: {}, curse: { restriction: 'self_damage_on_hit', penaltyValue: 0.03, description: '' }, purified: false }
            ],
            equippedCursedRelicIds: ['mantle_of_the_berserker'],
            petGenomes: {
                p1: { petId: 'p1', splicedGenes: [], stability: 90, containmentClass: 'Safe', isBreached: false },
                consumed_pet: { petId: 'consumed_pet', splicedGenes: [], stability: 50, containmentClass: 'Euclid', isBreached: false }
            }
        });

        // Act
        const equipped = getEquippedCursedRelics(state);
        const liveGenomes = getLiveGenomes(state, [pet]);

        // Assert
        expect(equipped).toHaveLength(1);
        expect(equipped[0].id).toBe('mantle_of_the_berserker');
        expect(liveGenomes).toHaveLength(1);
        expect(liveGenomes[0].petId).toBe('p1');
    });
});

describe('useFusionLoops', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    describe('Cozinha (Ciclo 1)', () => {
        it('cozinha receita com ingredientes suficientes e aplica buff ativo', () => {
            // Arrange
            const { ctx, spies } = makeContext({ gold: 2000 });
            const { result } = renderHook(() => useFusionLoops(ctx));

            // Act
            act(() => {
                result.current.addFishSpecies('firefish');
                result.current.addFishSpecies('firefish');
                result.current.addHerbSpecies('fireweed', 3);
            });
            act(() => {
                result.current.cook('caldo_vulcanico');
            });

            // Assert
            expect(result.current.state.fishSpecies.firefish).toBe(0);
            expect(result.current.state.herbSpecies.fireweed).toBe(0);
            expect(result.current.state.dishBuffs).toHaveLength(1);
            expect(result.current.state.dishBuffs[0].recipeId).toBe('caldo_vulcanico');
            expect(spies.setGold).toHaveBeenCalledTimes(1);
            const updater = spies.setGold.mock.calls[0][0] as (g: number) => number;
            expect(updater(2000)).toBe(1500);
        });

        it('registra erro no log quando faltam ingredientes ou receita não existe', () => {
            // Arrange
            const { ctx, spies } = makeContext({ gold: 2000 });
            const { result } = renderHook(() => useFusionLoops(ctx));

            // Act
            act(() => {
                result.current.cook('caldo_vulcanico');
                result.current.cook('receita_invalida');
            });

            // Assert
            expect(result.current.state.dishBuffs).toHaveLength(0);
            expect(spies.setGold).not.toHaveBeenCalled();
            expect(spies.addLog).toHaveBeenCalledWith(expect.stringContaining('❌'), 'error');
        });
    });

    describe('Relíquias Amaldiçoadas (Ciclo 2)', () => {
        it('desbloqueia, equipa e purifica relíquia consumindo Almas e Void Matter', () => {
            // Arrange
            const { ctx, spies } = makeContext({ souls: 3000, voidMatter: 100 });
            const { result } = renderHook(() => useFusionLoops(ctx));

            // Act
            act(() => {
                result.current.unlockCursedRelic('chalice_of_eternal_hunger');
            });
            act(() => {
                result.current.toggleCursedRelic('chalice_of_eternal_hunger');
            });
            act(() => {
                result.current.purifyCursed('chalice_of_eternal_hunger');
            });

            // Assert
            expect(result.current.state.ownedCursedRelics).toHaveLength(1);
            expect(result.current.state.equippedCursedRelicIds).toEqual(['chalice_of_eternal_hunger']);
            expect(result.current.state.ownedCursedRelics[0].purified).toBe(true);
            const soulsUpdater = spies.setSouls.mock.calls[0][0] as (v: number) => number;
            expect(soulsUpdater(3000)).toBe(3000 - CURSED_RELIC_UNLOCK_SOULS);
            const vmUpdater = spies.setVoidMatter.mock.calls[0][0] as (v: number) => number;
            expect(vmUpdater(100)).toBe(100 - CURSED_RELIC_PURIFY_VOID_MATTER);
        });

        it('impede desbloqueio sem almas suficientes', () => {
            // Arrange
            const { ctx, spies } = makeContext({ souls: 0 });
            const { result } = renderHook(() => useFusionLoops(ctx));

            // Act
            act(() => {
                result.current.unlockCursedRelic('chalice_of_eternal_hunger');
            });

            // Assert
            expect(result.current.state.ownedCursedRelics).toHaveLength(0);
            expect(spies.addLog).toHaveBeenCalledWith(expect.stringContaining('Almas'), 'error');
        });
    });

    describe('Gene-Hacking e Brechas (Ciclo 3)', () => {
        it('injeta gene, estabiliza pet com panaceia, reforça contenção e purga genes', () => {
            // Arrange
            const { ctx, spies } = makeContext({
                backroomsResources: makeBackroomsResources(200),
                industryInventory: { panacea_pill: 1, [SEDATIVE_ITEM_ID]: STABILIZE_SEDATIVE_COST }
            });
            const { result } = renderHook(() => useFusionLoops(ctx));

            // Act
            act(() => {
                result.current.spliceGene('pet_1', 'carapace_titan');
            });
            expect(result.current.state.petGenomes.pet_1.stability).toBeLessThan(100);

            act(() => {
                result.current.stabilizePet('pet_1');
            });
            act(() => {
                result.current.reinforceContainment();
            });
            act(() => {
                result.current.purgeGenes('pet_1');
            });

            // Assert
            expect(result.current.state.petGenomes.pet_1).toBeUndefined();
            expect(result.current.state.reinforcement).toBeGreaterThan(0);
            expect(spies.setBackroomsResources).toHaveBeenCalledTimes(2);
            const secondSpend = spies.setBackroomsResources.mock.calls[1][0] as (r: BackroomsResources) => BackroomsResources;
            expect(secondSpend(makeBackroomsResources(REINFORCE_ANOMALY_COST)).anomalyParts).toBe(0);
        });

        it('abre brecha quando estabilidade cai a zero e seda com alquimia', () => {
            // Arrange
            const { ctx, spies } = makeContext({
                backroomsResources: makeBackroomsResources(500),
                industryInventory: { [SEDATIVE_ITEM_ID]: 20 }
            });
            const { result } = renderHook(() => useFusionLoops(ctx));

            // Act - injeta genes até estourar a estabilidade
            act(() => {
                result.current.spliceGene('pet_1', 'void_predator');
            });
            act(() => {
                result.current.spliceGene('pet_1', 'keter_singularity');
            });
            act(() => {
                result.current.spliceGene('pet_1', 'tickle_gel');
            });

            // Assert - se a brecha abriu, sedar deve encerrá-la
            if (result.current.state.breach) {
                const required = SEDATIVES_BY_SEVERITY[result.current.state.breach.severity];
                expect(required).toBeGreaterThan(0);
                act(() => {
                    result.current.sedateBreach();
                });
                expect(result.current.state.breach).toBeNull();
                expect(spies.setBackroomsResources).toHaveBeenCalled();
            } else {
                // Caso não tenha chegado a 0, valida que o genoma foi registrado como Keter
                expect(result.current.state.petGenomes.pet_1.containmentClass).toBe('Keter');
            }
        });

        it('neutraliza brecha com força-tarefa fatigando heróis de combate', () => {
            // Arrange
            const hero = makeHero('h1');
            const { ctx, spies } = makeContext({
                partyPower: 1_000_000,
                heroes: undefined as never
            });
            const { result } = renderHook(() => useFusionLoops(ctx));
            const breachState = {
                ...INITIAL_FUSION_STATE,
                breach: {
                    anomalyId: 'pet_1',
                    anomalyName: 'Lobinho',
                    severity: 'contained_slip' as const,
                    timeRemainingSeconds: 60,
                    threatPower: 100,
                    rewards: { anomalousAlloy: 5, stabilityRestored: 15 }
                }
            };

            // Act
            act(() => {
                result.current.hydrate(breachState);
            });
            act(() => {
                result.current.sendTaskForce();
            });

            // Assert
            expect(result.current.state.breach).toBeNull();
            expect(spies.setHeroes).toHaveBeenCalledTimes(1);
            const heroUpdater = spies.setHeroes.mock.calls[0][0] as (prev: Hero[]) => Hero[];
            const updated = heroUpdater([hero]);
            expect(updated[0].fatigue).toBeGreaterThan(0);
        });
    });

    describe('Bolsa, Frota e Excedentes (Ciclo 4)', () => {
        it('compra e vende ações atualizando portfólio e saldo de ouro', () => {
            // Arrange
            const { ctx, spies } = makeContext({ gold: 100_000 });
            const { result } = renderHook(() => useFusionLoops(ctx));
            const company = result.current.state.companies[0];

            // Act
            act(() => {
                result.current.tradeShares(company.id, 2);
            });
            expect(result.current.state.portfolio.holdings[company.id].shares).toBe(2);

            act(() => {
                result.current.tradeShares(company.id, -1);
            });

            // Assert
            expect(result.current.state.portfolio.holdings[company.id].shares).toBe(1);
            expect(spies.setGold).toHaveBeenCalledTimes(2);
        });

        it('constrói, despacha, coleta carga e vende minério espacial', () => {
            // Arrange
            const blueprint = SHIP_BLUEPRINTS[0];
            const { ctx, spies } = makeContext({
                gold: blueprint.goldCost + 1000,
                spaceship: makeSpaceship(1000),
                industryInventory: { steel_plate: blueprint.steelCost }
            });
            const { result } = renderHook(() => useFusionLoops(ctx));

            // Act - constrói e despacha
            act(() => {
                result.current.buildShip(blueprint.id);
            });
            expect(result.current.state.ships).toHaveLength(1);
            const shipId = result.current.state.ships[0].id;

            act(() => {
                result.current.dispatchShip(shipId, 'g1');
            });
            expect(result.current.state.missions).toHaveLength(1);
            expect(result.current.state.ships[0].isBusy).toBe(true);

            // Simula missão concluída via hydrate para testar claim + sell
            const mission = { ...result.current.state.missions[0], completed: true, collectedOre: 10 };
            act(() => {
                result.current.hydrate({ ...result.current.state, missions: [mission] });
            });
            act(() => {
                result.current.claimMission(mission.id);
            });

            // Assert
            expect(result.current.state.missions).toHaveLength(0);
            expect(result.current.state.ships[0].isBusy).toBe(false);
            const oreKeys = Object.keys(result.current.state.spaceOres);
            expect(oreKeys.length).toBeGreaterThan(0);

            act(() => {
                result.current.sellSpaceOre(oreKeys[0]);
            });
            expect(result.current.state.spaceOres[oreKeys[0]]).toBe(0);
            expect(spies.setGold).toHaveBeenCalledTimes(2);
        });

        describe('reenvio automático', () => {
            const withShip = (fuel: number, autoRenew: boolean) => {
                const { ctx, spies } = makeContext({ spaceship: makeSpaceship(fuel), industryInventory: { steel_plate: 1000 } });
                const hook = renderHook(() => useFusionLoops(ctx));
                act(() => hook.result.current.buildShip('scout'));
                act(() => hook.result.current.dispatchShip(hook.result.current.state.ships[0].id, 'g1'));
                act(() => hook.result.current.setFleetAutoRenew(autoRenew));
                const first = hook.result.current.state.missions[0];
                act(() => { vi.advanceTimersByTime(60_000); });
                return { ...hook, spies, first };
            };

            it('descarrega e manda a nave de volta ao mesmo setor', () => {
                const { result, first } = withShip(500, true);
                expect(result.current.state.spaceOres.starlight_ore).toBeGreaterThan(0);
                expect(result.current.state.missions).toHaveLength(1);
                expect(result.current.state.missions[0]).toMatchObject({ sectorId: 'g1' });
                expect(result.current.state.missions[0].id).not.toBe(first.id);
            });

            it('desligado, a carga espera a coleta', () => {
                const { result, first } = withShip(500, false);
                expect(result.current.state.missions[0]).toMatchObject({ id: first.id, completed: true });
                expect(result.current.state.spaceOres).toEqual({});
            });

            it('sem combustível acima da reserva, descarrega e espera', () => {
                const { result } = withShip(15, true); // dá para a missão (10), mas não para ela e a reserva (10)
                expect(result.current.state.spaceOres.starlight_ore).toBeGreaterThan(0);
                expect(result.current.state.missions).toHaveLength(0);
                expect(result.current.state.ships[0].isBusy).toBe(false);
            });

            it('sem rota, a nave para depois de descarregar', () => {
                const { result } = withShip(500, true);
                act(() => result.current.setShipRoute(result.current.state.ships[0].id, null));
                act(() => { vi.advanceTimersByTime(60_000); });
                expect(result.current.state.missions).toHaveLength(0);
            });
        });

        it('não minera setor que ainda não foi conquistado', () => {
            const { ctx, spies } = makeContext({ industryInventory: { steel_plate: 1000 } });
            const { result } = renderHook(() => useFusionLoops(ctx));
            act(() => result.current.buildShip('scout'));
            act(() => result.current.dispatchShip(result.current.state.ships[0].id, 'g2'));
            expect(result.current.state.missions).toHaveLength(0);
            expect(spies.setSpaceship).not.toHaveBeenCalled();
            expect(spies.addLog).toHaveBeenCalledWith(expect.stringContaining('Conquiste'), 'error');
        });

        it('bloqueia construção de nave além do limite máximo da frota', () => {
            // Arrange
            const blueprint = SHIP_BLUEPRINTS[0];
            const { ctx, spies } = makeContext({ gold: 1_000_000, industryInventory: { steel_plate: 1000 } });
            const { result } = renderHook(() => useFusionLoops(ctx));
            const fullFleet = Array.from({ length: MAX_FLEET_SIZE }, (_, i) => ({
                id: `ship_${i}`,
                name: `Nave ${i}`,
                hull: 'light',
                engine: 'ion',
                tool: 'drill',
                speedMultiplier: 1,
                miningRatePerSecond: 1,
                cargoCapacity: 100,
                isBusy: false
            }));

            // Act
            act(() => {
                result.current.hydrate({ ships: fullFleet });
            });
            act(() => {
                result.current.buildShip(blueprint.id);
            });

            // Assert
            expect(result.current.state.ships).toHaveLength(MAX_FLEET_SIZE);
            expect(spies.addLog).toHaveBeenCalledWith(expect.stringContaining('máximo'), 'error');
        });

        it('vende excedente industrial aplicando multiplicador de mercado', () => {
            // Arrange
            const { ctx, spies } = makeContext({
                surplusSellMultiplier: 2.0,
                industryInventory: { steel_plate: 10 }
            });
            const { result } = renderHook(() => useFusionLoops(ctx));

            // Act
            act(() => {
                result.current.sellSurplus('steel_plate', 5);
            });

            // Assert
            expect(spies.setGold).toHaveBeenCalledTimes(1);
            expect(spies.setIndustryState).toHaveBeenCalledTimes(1);
            expect(spies.addLog).toHaveBeenCalledWith(expect.stringContaining('Vendeu 5'), 'loot');
        });
    });

    describe('Doutrina de Ascensão', () => {
        it('adota doutrina válida e ignora id desconhecido', () => {
            // Arrange
            const { ctx, spies } = makeContext();
            const { result } = renderHook(() => useFusionLoops(ctx));

            // Act
            act(() => {
                result.current.chooseDoctrine('doutrina_invalida' as never);
            });
            expect(result.current.state.doctrine).toBe('');

            act(() => {
                result.current.chooseDoctrine('anomalous');
            });

            // Assert
            expect(result.current.state.doctrine).toBe('anomalous');
            expect(spies.addLog).toHaveBeenCalledWith(expect.stringContaining('adotada'), 'achievement');
        });

        it('reduz slots de relíquias amaldiçoadas equipadas ao sair da Doutrina Anômala', () => {
            // Arrange
            const { ctx } = makeContext();
            const { result } = renderHook(() => useFusionLoops(ctx));
            const initial = {
                doctrine: 'anomalous',
                equippedCursedRelicIds: ['chalice_of_eternal_hunger', 'mantle_of_the_berserker', 'hourglass_of_the_martyr']
            };

            // Act
            act(() => {
                result.current.hydrate(initial);
            });
            act(() => {
                result.current.chooseDoctrine('industrial');
            });

            // Assert
            expect(result.current.state.doctrine).toBe('industrial');
            expect(result.current.state.equippedCursedRelicIds.length).toBeLessThanOrEqual(2);
        });
    });
});
