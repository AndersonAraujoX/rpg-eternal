import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TavernModal } from '../../components/modals/TavernModal';
import { RelicChamberModal } from '../../components/modals/RelicChamberModal';
import { PetSpaceModal } from '../../components/modals/PetSpaceModal';
import { PowerBreakdownPanel } from '../../components/PowerBreakdownPanel';
import { INITIAL_FUSION_STATE, type FusionLoops, type FusionState } from '../../hooks/useFusionLoops';
import { CURSED_RELICS_CATALOG, CURSED_RELIC_PURIFY_VOID_MATTER, CURSED_RELIC_UNLOCK_SOULS } from '../../engine/cursedRelics';
import { CATALOG_GENES } from '../../engine/geneHacking';
import { NEUTRAL_DOCTRINE } from '../../data/prestige.constants';
import type { GlobalModifiers } from '../../engine/modifiersManager';
import type { Pet } from '../../engine/types';

function createMockFusionLoops(stateOverrides: Partial<FusionState> = {}): FusionLoops {
    const state: FusionState = {
        ...INITIAL_FUSION_STATE,
        ...stateOverrides,
    };
    return {
        state,
        hydrate: vi.fn(),
        addIndustryItem: vi.fn(),
        addFishSpecies: vi.fn(),
        addHerbSpecies: vi.fn(),
        cook: vi.fn(),
        unlockCursedRelic: vi.fn(),
        toggleCursedRelic: vi.fn(),
        purifyCursed: vi.fn(),
        spliceGene: vi.fn(),
        stabilizePet: vi.fn(),
        purgeGenes: vi.fn(),
        reinforceContainment: vi.fn(),
        sedateBreach: vi.fn(),
        sendTaskForce: vi.fn(),
        tradeShares: vi.fn(),
        buildShip: vi.fn(),
        dispatchShip: vi.fn(),
        claimMission: vi.fn(),
        sellSpaceOre: vi.fn(),
        sellSurplus: vi.fn(),
        chooseDoctrine: vi.fn(),
    };
}

function createMockPet(overrides: Partial<Pet> = {}): Pet {
    return {
        id: 'pet-1',
        name: 'Fênix de Cinza',
        emoji: '🔥',
        rarity: 'rare',
        level: 5,
        xp: 10,
        maxXp: 100,
        stats: { hp: 100, maxHp: 100, attack: 25, defense: 10, speed: 12, magic: 15, mp: 50, maxMp: 50 },
        element: 'fire',
        ...overrides,
    };
}

function createMockGlobalModifiers(overrides: Partial<GlobalModifiers> = {}): GlobalModifiers {
    return {
        combat: {
            waterHeroCritDamageBonus: 0,
            overchargedComboBonus: false,
            divineRetribution: false,
            fusion: {
                freezeImmune: false,
                attackSpeedBonus: 0,
                critDamageBonus: 0,
                cookingRegen: 0,
                petRegen: 0,
                petLifesteal: 0,
                petAuraDamage: 0,
                bossGoldBonus: 0,
                reactionMult: 1,
                cursedRelics: [],
            },
        },
        crafting: {
            forgeSuccessRateBonus: 0,
            starlightBotSpeedMult: 1,
            starlightOfflineCapacityBonus: 0,
        },
        offline: {
            riftFragmentsPerHour: 0,
        },
        collection: {
            passiveFishPerHour: 0,
            gardenSpeedMult: 1,
            fishingLendaryChance: 0,
        },
        market: {
            metalOrePriceBonus: 0,
            warEconomyPriceMultiplier: 1,
            buildingCostMultiplier: 1,
            surplusSellMultiplier: 1,
        },
        industry: {
            portalPreserveBuildingSlots: 0,
            portalPreserveHeroSlots: 0,
            divineFavorPerTick: 0,
            divineSmiteHealExtension: 0,
            starForgeExtraAttempts: 0,
            starForgePerfectModChance: 0,
            adrenalineShotsAvailable: 0,
        },
        layer5: {
            gardenMaturationMult: 1,
            voidHarvestRuneFragments: false,
            voidHarvestRareMinerals: false,
            starlightBotRechargeBoost: 0,
            sacredConstellationUnlocked: false,
            elementalComboDamageMult: 1,
        },
        doctrine: NEUTRAL_DOCTRINE,
        layer6: {} as GlobalModifiers['layer6'],
        activeSynergyIds: [],
        backroomsScalars: {
            globalElementalDamage: 1,
            industrialSpeed: 1,
            offlineGoldBonus: 1,
        },
        ...overrides,
    };
}

describe('TavernModal - aba Cozinha', () => {
    const baseTavernProps = {
        heroes: [],
        gold: 5000,
        tavernPurchases: 0,
        summonTavern: vi.fn(),
        onClose: vi.fn(),
        setGold: vi.fn(),
    };

    it('exibe estoque, receitas e permite cozinhar quando há ingredientes (happy path)', () => {
        // Arrange
        const now = Date.now();
        const fusionLoops = createMockFusionLoops({
            fishSpecies: { firefish: 4, golden_bream: 1 },
            herbSpecies: { fireweed: 5 },
            dishBuffs: [
                {
                    id: 'buff_1',
                    recipeId: 'caldo_vulcanico',
                    name: 'Caldo Vulcânico de Fogo',
                    icon: '🍲',
                    expiresAt: now + 3600 * 1000,
                    effects: { attackSpeedBonus: 0.25 },
                },
            ],
        });
        render(<TavernModal {...baseTavernProps} fusionLoops={fusionLoops} />);

        // Act
        fireEvent.click(screen.getByRole('button', { name: /Cozinha/i }));
        const cookButtons = screen.getAllByRole('button', { name: 'Cozinhar' });
        fireEvent.click(cookButtons[0]);

        // Assert
        expect(screen.getByText('Estoque de Ingredientes')).toBeTruthy();
        expect(screen.getByText('Pratos Ativos')).toBeTruthy();
        expect(screen.getByText(/Caldo Vulcânico de Fogo/i, { selector: 'span.font-bold' })).toBeTruthy();
        expect(fusionLoops.cook).toHaveBeenCalledWith('caldo_vulcanico');
    });

    it('desabilita botão Cozinhar quando faltam ingredientes ou ouro (edge case)', () => {
        // Arrange
        const fusionLoops = createMockFusionLoops({
            fishSpecies: {},
            herbSpecies: {},
            dishBuffs: [],
        });
        render(<TavernModal {...baseTavernProps} gold={10} fusionLoops={fusionLoops} />);

        // Act
        fireEvent.click(screen.getByRole('button', { name: /Cozinha/i }));
        const cookButtons = screen.getAllByRole('button', { name: 'Cozinhar' }) as HTMLButtonElement[];

        // Assert
        expect(screen.getByText('Nenhum prato ativo no momento.')).toBeTruthy();
        expect(cookButtons.every(btn => btn.disabled)).toBe(true);
    });

    it('exibe estado indisponível quando fusionLoops não é fornecido (backwards compat)', () => {
        // Arrange
        render(<TavernModal {...baseTavernProps} />);

        // Act
        fireEvent.click(screen.getByRole('button', { name: /Cozinha/i }));

        // Assert
        expect(screen.getByText('Cozinha indisponível neste momento.')).toBeTruthy();
    });
});

describe('RelicChamberModal - aba Amaldiçoadas', () => {
    const baseRelicProps = {
        isOpen: true,
        onClose: vi.fn(),
        ownedRelics: [],
        equippedRelics: [],
        gold: 1000,
        souls: CURSED_RELIC_UNLOCK_SOULS,
        voidMatter: CURSED_RELIC_PURIFY_VOID_MATTER,
        actions: {
            buyRelic: vi.fn(),
            equipRelic: vi.fn(),
            unequipRelic: vi.fn(),
        },
    };

    it('permite desbloquear relíquia amaldiçoada com Almas (happy path)', () => {
        // Arrange
        const fusionLoops = createMockFusionLoops();
        render(<RelicChamberModal {...baseRelicProps} fusionLoops={fusionLoops} />);

        // Act
        fireEvent.click(screen.getByRole('button', { name: /Amaldiçoadas/i }));
        const unlockButtons = screen.getAllByRole('button', { name: /Desbloquear/i });
        fireEvent.click(unlockButtons[0]);

        // Assert
        expect(screen.getByText(/Slots da Doutrina:/i)).toBeTruthy();
        expect(fusionLoops.unlockCursedRelic).toHaveBeenCalledWith('chalice_of_eternal_hunger');
    });

    it('permite equipar, desequipar e purificar respeitando limite de slots da doutrina (edge case)', () => {
        // Arrange
        const chalice = CURSED_RELICS_CATALOG.chalice_of_eternal_hunger;
        const mantle = CURSED_RELICS_CATALOG.mantle_of_the_berserker;
        const hourglass = CURSED_RELICS_CATALOG.hourglass_of_the_martyr;
        const fusionLoops = createMockFusionLoops({
            ownedCursedRelics: [chalice, mantle, hourglass],
            equippedCursedRelicIds: [chalice.id, mantle.id],
            doctrine: '', // limite padrão = 2
        });
        render(<RelicChamberModal {...baseRelicProps} fusionLoops={fusionLoops} />);

        // Act
        fireEvent.click(screen.getByRole('button', { name: /Amaldiçoadas/i }));
        const unequipButtons = screen.getAllByRole('button', { name: 'Desequipar' });
        fireEvent.click(unequipButtons[0]);
        const purifyButtons = screen.getAllByRole('button', { name: /Purificar/i });
        fireEvent.click(purifyButtons[0]);
        const fullSlotButton = screen.getByRole('button', { name: 'Slots Cheios' }) as HTMLButtonElement;

        // Assert
        expect(fullSlotButton.disabled).toBe(true);
        expect(fusionLoops.toggleCursedRelic).toHaveBeenCalledWith(chalice.id);
        expect(fusionLoops.purifyCursed).toHaveBeenCalledWith(chalice.id);
    });

    it('exibe mensagem de erro/indisponível sem fusionLoops (backwards compat)', () => {
        // Arrange
        render(<RelicChamberModal {...baseRelicProps} />);

        // Act
        fireEvent.click(screen.getByRole('button', { name: /Amaldiçoadas/i }));

        // Assert
        expect(screen.getByText('Sistema de Relíquias Amaldiçoadas indisponível.')).toBeTruthy();
    });
});

describe('PetSpaceModal - seção Gene-Hacking', () => {
    const basePetProps = {
        isOpen: true,
        onClose: vi.fn(),
        pets: [createMockPet()],
        gold: 5000,
        souls: 5000,
        onFeedGold: vi.fn(),
        onFeedSouls: vi.fn(),
        onAssignPet: vi.fn(),
        onBreed: vi.fn(),
    };

    it('exibe estabilidade, classe de contenção e permite injetar, estabilizar, purgar e reforçar (happy path)', () => {
        // Arrange
        const fusionLoops = createMockFusionLoops({
            petGenomes: {
                'pet-1': {
                    petId: 'pet-1',
                    splicedGenes: [CATALOG_GENES.carapace_titan],
                    stability: 55,
                    containmentClass: 'Euclid',
                    isBreached: false,
                },
            },
            reinforcement: 10,
        });
        render(
            <PetSpaceModal
                {...basePetProps}
                fusionLoops={fusionLoops}
                backroomsResources={{ anomalyParts: 100 } as any}
                industryInventory={{ panacea_pill: 1 }}
            />
        );

        // Act
        fireEvent.click(screen.getByRole('button', { name: /Gene-Hacking/i }));
        fireEvent.click(screen.getByRole('button', { name: 'Estabilizar' }));
        fireEvent.click(screen.getByRole('button', { name: 'Purgar Genes' }));
        fireEvent.click(screen.getByRole('button', { name: /Reforçar/i }));
        const injectButtons = screen.getAllByRole('button', { name: 'Injetar' });
        fireEvent.click(injectButtons[0]);

        // Assert
        expect(screen.getAllByText('Euclid').length).toBeGreaterThanOrEqual(1);
        expect(screen.getByText('55%')).toBeTruthy();
        expect(fusionLoops.stabilizePet).toHaveBeenCalledWith('pet-1');
        expect(fusionLoops.purgeGenes).toHaveBeenCalledWith('pet-1');
        expect(fusionLoops.reinforceContainment).toHaveBeenCalledTimes(1);
        expect(fusionLoops.spliceGene).toHaveBeenCalledWith('pet-1', 'tickle_gel');
    });

    it('exibe estado vazio quando não há pets (empty state)', () => {
        // Arrange
        const fusionLoops = createMockFusionLoops();
        render(<PetSpaceModal {...basePetProps} pets={[]} fusionLoops={fusionLoops} />);

        // Act
        fireEvent.click(screen.getByRole('button', { name: /Gene-Hacking/i }));

        // Assert
        expect(screen.getByText('Selecione ou invoque um pet para modificar seu genoma.')).toBeTruthy();
    });

    it('bloqueia injeção de novos genes quando o pet está em brecha (edge case)', () => {
        // Arrange
        const fusionLoops = createMockFusionLoops({
            petGenomes: {
                'pet-1': {
                    petId: 'pet-1',
                    splicedGenes: [CATALOG_GENES.keter_singularity],
                    stability: 0,
                    containmentClass: 'Keter',
                    isBreached: true,
                },
            },
        });
        render(
            <PetSpaceModal
                {...basePetProps}
                fusionLoops={fusionLoops}
                backroomsResources={{ anomalyParts: 200 } as any}
                industryInventory={{ alchemy_sedative: 5 }}
            />
        );

        // Act
        fireEvent.click(screen.getByRole('button', { name: /Gene-Hacking/i }));
        const injectButtons = screen.getAllByRole('button', { name: 'Injetar' }) as HTMLButtonElement[];

        // Assert
        expect(screen.getByText(/Em Brecha de Contenção/i)).toBeTruthy();
        expect(injectButtons.every(btn => btn.disabled)).toBe(true);
    });
});

describe('PowerBreakdownPanel', () => {
    it('expande e exibe todas as fontes ativas de poder (happy path)', () => {
        // Arrange
        const chalice = CURSED_RELICS_CATALOG.chalice_of_eternal_hunger;
        const globalModifiers = createMockGlobalModifiers({
            activeSynergyIds: ['syn_1', 'syn_2'],
            combat: {
                waterHeroCritDamageBonus: 0.2,
                overchargedComboBonus: false,
                divineRetribution: false,
                fusion: {
                    freezeImmune: true,
                    attackSpeedBonus: 0.25,
                    critDamageBonus: 0.35,
                    cookingRegen: 0.2,
                    petRegen: 0.1,
                    petLifesteal: 0.05,
                    petAuraDamage: 0.1,
                    bossGoldBonus: 0.15,
                    reactionMult: 2,
                    cursedRelics: [chalice],
                },
            },
            market: {
                metalOrePriceBonus: 0,
                warEconomyPriceMultiplier: 1,
                buildingCostMultiplier: 0.6,
                surplusSellMultiplier: 2,
            },
        });

        render(
            <PowerBreakdownPanel
                globalModifiers={globalModifiers}
                doctrine="arcane"
                dishBuffsCount={2}
                cursedRelicsCount={1}
            />
        );

        // Act
        const toggleButton = screen.getByRole('button', { name: /Fontes de Poder/i });
        fireEvent.click(toggleButton);

        // Assert
        expect(toggleButton.getAttribute('aria-expanded')).toBe('true');
        expect(screen.getByText('2 pratos')).toBeTruthy();
        expect(screen.getByText(/Cálice da Fome Eterna/i)).toBeTruthy();
        expect(screen.getByText('Doutrina Arcana', { exact: false })).toBeTruthy();
        expect(screen.getByText('Venda Exced.: 2.00x')).toBeTruthy();
    });

    it('exibe 0 ativas quando modificadores estão neutros (edge case)', () => {
        // Arrange
        const neutralMods = createMockGlobalModifiers();
        render(<PowerBreakdownPanel globalModifiers={neutralMods} defaultExpanded />);

        // Act
        const badge = screen.getByText('0 ativas');

        // Assert
        expect(badge).toBeTruthy();
        expect(screen.getByText('Nenhuma relíquia amaldiçoada equipada.')).toBeTruthy();
    });
});
