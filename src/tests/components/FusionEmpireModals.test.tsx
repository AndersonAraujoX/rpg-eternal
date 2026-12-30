import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MarketModal } from '../../components/modals/MarketModal';
import { GalaxyModal } from '../../components/modals/GalaxyModal';
import { PortalResetModal } from '../../components/modals/PortalResetModal';
import { BreachAlertBanner } from '../../components/BreachAlertBanner';
import { INITIAL_FUSION_STATE, type FusionLoops, type FusionState } from '../../hooks/useFusionLoops';
import { INITIAL_COMPANIES } from '../../engine/marketStockExchange';
import { MAX_FLEET_SIZE, SECTORS, assembleShip } from '../../engine/spaceFleet';
import { DOCTRINES } from '../../data/prestige.constants';
import { createBreachEvent } from '../../engine/containmentBreach';
import type { GalaxySector, MarketTrend, Resources, Spaceship } from '../../engine/types';

const makeFusionLoops = (stateOverrides: Partial<FusionState> = {}): FusionLoops => ({
    state: {
        ...INITIAL_FUSION_STATE,
        ...stateOverrides
    },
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
    chooseDoctrine: vi.fn()
});

const baseResources: Resources = {
    copper: 200,
    iron: 150,
    gold: 10000
} as Resources;

const baseSpaceship: Spaceship = {
    hull: 100,
    maxHull: 100,
    fuel: 100,
    maxFuel: 100,
    parts: { shields: 2, engine: 2, scanners: 1 }
};

const baseGalaxy: GalaxySector[] = [
    {
        id: 'sec_1',
        name: 'Terra Nova',
        description: 'Setor inicial seguro',
        x: 10,
        y: 10,
        type: 'planet',
        level: 1,
        isOwned: true,
        hazardLevel: 'safe',
        reward: { type: 'global_gold', value: 0.1 }
    } as GalaxySector
];

describe('FusionEmpireModals (AAA Pattern)', () => {
    // ═══════════════════════════════════════════════════════════════
    // MarketModal — Bolsa & Excedentes
    // ═══════════════════════════════════════════════════════════════
    describe('MarketModal', () => {
        it('mantém retrocompatibilidade sem fusionLoops e não exibe aba Bolsa & Excedentes', () => {
            // Arrange & Act
            render(
                <MarketModal
                    isOpen={true}
                    onClose={vi.fn()}
                    stock={[]}
                    buyItem={vi.fn()}
                    gold={5000}
                    divinity={0}
                    voidMatter={0}
                    timer={60000}
                    resources={baseResources}
                    sellOre={vi.fn()}
                />
            );

            // Assert
            expect(screen.getByText('Mercado Negro')).toBeInTheDocument();
            expect(screen.queryByRole('button', { name: /Bolsa & Excedentes/i })).not.toBeInTheDocument();
        });

        it('exibe multiplicador de boom, negocia ações e vende minérios espaciais e excedentes', () => {
            // Arrange
            const companies = [
                { ...INITIAL_COMPANIES[0], currentPrice: 120, previousPrice: 100 },
                { ...INITIAL_COMPANIES[1], currentPrice: 40, previousPrice: 50 }
            ];
            const fusionLoops = makeFusionLoops({
                companies,
                portfolio: {
                    cash: 0,
                    holdings: { [companies[0].id]: { shares: 5, totalCost: 500 } },
                    totalDividendsEarned: 0
                },
                spaceOres: { starlight_ore: 10 }
            });
            const boomTrend: MarketTrend = {
                type: 'boom',
                multiplier: 2.0,
                name: 'Economic Boom',
                description: 'Hyper-inflation!',
                endTime: Date.now() + 60000
            };

            // Act
            render(
                <MarketModal
                    isOpen={true}
                    onClose={vi.fn()}
                    stock={[]}
                    buyItem={vi.fn()}
                    gold={5000}
                    divinity={0}
                    voidMatter={0}
                    timer={60000}
                    resources={baseResources}
                    sellOre={vi.fn()}
                    fusionLoops={fusionLoops}
                    marketTrend={boomTrend}
                    industryInventory={{ steel_plate: 25 }}
                />
            );
            fireEvent.click(screen.getByRole('button', { name: /Bolsa & Excedentes/i }));

            // Assert — multiplier & price variations
            expect(screen.getByText(/Multiplicador de Venda: 2x/i)).toBeInTheDocument();
            expect(screen.getByText(/\+20 \(\+20\.0%\)/)).toBeInTheDocument();
            expect(screen.getByText(/-10 \(-20\.0%\)/)).toBeInTheDocument();

            // Act — buy, sell, sell space ore, sell surplus
            const buy1Buttons = screen.getAllByRole('button', { name: 'Comprar 1' });
            fireEvent.click(buy1Buttons[0]);
            fireEvent.click(screen.getAllByRole('button', { name: 'Vender 1' })[0]);
            fireEvent.click(screen.getAllByRole('button', { name: 'Vender Minério' })[0]);
            fireEvent.click(screen.getByRole('button', { name: 'Vender 10' }));

            // Assert — callbacks
            expect(fusionLoops.tradeShares).toHaveBeenCalledWith(companies[0].id, 1);
            expect(fusionLoops.tradeShares).toHaveBeenCalledWith(companies[0].id, -1);
            expect(fusionLoops.sellSpaceOre).toHaveBeenCalledWith('starlight_ore');
            expect(fusionLoops.sellSurplus).toHaveBeenCalledWith('steel_plate', 10);
        });

        it('trata casos de borda: listas vazias, ouro insuficiente e zero ações possuídas', () => {
            // Arrange
            const fusionLoops = makeFusionLoops({
                companies: [],
                spaceOres: {}
            });

            // Act
            render(
                <MarketModal
                    isOpen={true}
                    onClose={vi.fn()}
                    stock={[]}
                    buyItem={vi.fn()}
                    gold={0}
                    divinity={0}
                    voidMatter={0}
                    timer={0}
                    resources={baseResources}
                    sellOre={vi.fn()}
                    fusionLoops={fusionLoops}
                    industryInventory={{}}
                />
            );
            fireEvent.click(screen.getByRole('button', { name: /Bolsa & Excedentes/i }));

            // Assert
            expect(screen.getByText(/Multiplicador de Venda: 1x/i)).toBeInTheDocument();
            expect(screen.getByText(/Nenhuma empresa listada/i)).toBeInTheDocument();
            expect(screen.getByText(/Nenhum minério espacial em estoque/i)).toBeInTheDocument();
            expect(screen.getByText(/Nenhum excedente industrial disponível/i)).toBeInTheDocument();
        });

        it('desabilita botões de compra sem ouro e de venda sem ações possuídas', () => {
            // Arrange
            const fusionLoops = makeFusionLoops({
                companies: [{ ...INITIAL_COMPANIES[0], currentPrice: 500, previousPrice: 500 }],
                portfolio: { cash: 0, holdings: {}, totalDividendsEarned: 0 }
            });

            // Act
            render(
                <MarketModal
                    isOpen={true}
                    onClose={vi.fn()}
                    stock={[]}
                    buyItem={vi.fn()}
                    gold={10}
                    divinity={0}
                    voidMatter={0}
                    timer={10000}
                    resources={baseResources}
                    sellOre={vi.fn()}
                    fusionLoops={fusionLoops}
                />
            );
            fireEvent.click(screen.getByRole('button', { name: /Bolsa & Excedentes/i }));

            // Assert
            expect(screen.getByRole('button', { name: 'Comprar 1' })).toBeDisabled();
            expect(screen.getByRole('button', { name: 'Comprar 10' })).toBeDisabled();
            expect(screen.getByRole('button', { name: 'Vender 1' })).toBeDisabled();
            expect(screen.getByRole('button', { name: 'Vender Tudo' })).toBeDisabled();
        });
    });

    // ═══════════════════════════════════════════════════════════════
    // GalaxyModal — Frota de Mineração
    // ═══════════════════════════════════════════════════════════════
    describe('GalaxyModal', () => {
        it('mantém retrocompatibilidade sem fusionLoops e oculta aba Frota de Mineração', () => {
            // Arrange & Act
            render(
                <GalaxyModal
                    isOpen={true}
                    onClose={vi.fn()}
                    galaxy={baseGalaxy}
                    onConquer={vi.fn()}
                    partyPower={500}
                    starlightUpgrades={{}}
                    spaceship={baseSpaceship}
                    onUpgradeShip={vi.fn()}
                    towerFloor={10}
                    voidAscensions={0}
                    onAscend={vi.fn()}
                    onPreparePlanetaryRun={vi.fn()}
                />
            );

            // Assert
            expect(screen.getByRole('button', { name: /Mapa Estelar/i })).toBeInTheDocument();
            expect(screen.queryByRole('button', { name: /Frota de Mineração/i })).not.toBeInTheDocument();
        });

        it('permite construir nave, despachar para setor e coletar carga de missão concluída', () => {
            // Arrange
            const idleShip = assembleShip('ship_1', 'Batedor 1', 'scout_chassis', 'chemical_thruster', 'plasma_cutter');
            const busyShip = {
                ...assembleShip('ship_2', 'Corveta 2', 'corvette_chassis', 'ion_engine', 'subatomic_drill'),
                isBusy: true
            };
            const completedMission = {
                id: 'mission_1',
                shipId: busyShip.id,
                sectorId: SECTORS[0].id,
                oreType: SECTORS[0].oreType,
                durationSeconds: 50,
                startedAt: Date.now() - 60000,
                elapsedSeconds: 50,
                completed: true,
                collectedOre: 80,
                hazardsAvoided: 0,
                claimed: false
            };
            const fusionLoops = makeFusionLoops({
                ships: [idleShip, busyShip],
                missions: [completedMission]
            });

            // Act
            render(
                <GalaxyModal
                    isOpen={true}
                    onClose={vi.fn()}
                    galaxy={baseGalaxy}
                    onConquer={vi.fn()}
                    partyPower={500}
                    starlightUpgrades={{}}
                    spaceship={baseSpaceship}
                    onUpgradeShip={vi.fn()}
                    towerFloor={10}
                    voidAscensions={0}
                    onAscend={vi.fn()}
                    onPreparePlanetaryRun={vi.fn()}
                    fusionLoops={fusionLoops}
                    industryInventory={{ steel_plate: 200 }}
                />
            );
            fireEvent.click(screen.getByRole('button', { name: /Frota de Mineração/i }));

            fireEvent.click(screen.getByRole('button', { name: 'Construir Batedor' }));
            fireEvent.change(screen.getByLabelText('Setor para Batedor 1'), { target: { value: SECTORS[1].id } });
            fireEvent.click(screen.getByRole('button', { name: 'Despachar' }));
            fireEvent.click(screen.getByRole('button', { name: /Coletar Carga/i }));

            // Assert
            expect(fusionLoops.buildShip).toHaveBeenCalledWith('scout');
            expect(fusionLoops.dispatchShip).toHaveBeenCalledWith('ship_1', SECTORS[1].id);
            expect(fusionLoops.claimMission).toHaveBeenCalledWith('mission_1');
        });

        it('desabilita construção quando frota está cheia ou sem aço, e bloqueia coleta incompleta', () => {
            // Arrange
            const fullFleet = Array.from({ length: MAX_FLEET_SIZE }, (_, idx) =>
                assembleShip(`ship_${idx}`, `Nave ${idx + 1}`, 'scout_chassis', 'chemical_thruster', 'plasma_cutter')
            );
            const activeMission = {
                id: 'mission_inc',
                shipId: fullFleet[0].id,
                sectorId: SECTORS[0].id,
                oreType: SECTORS[0].oreType,
                durationSeconds: 100,
                startedAt: Date.now(),
                elapsedSeconds: 20,
                completed: false,
                collectedOre: 10,
                hazardsAvoided: 0,
                claimed: false
            };
            const fusionLoops = makeFusionLoops({
                ships: fullFleet,
                missions: [activeMission]
            });

            // Act
            render(
                <GalaxyModal
                    isOpen={true}
                    onClose={vi.fn()}
                    galaxy={baseGalaxy}
                    onConquer={vi.fn()}
                    partyPower={500}
                    starlightUpgrades={{}}
                    spaceship={{ ...baseSpaceship, fuel: 0 }}
                    onUpgradeShip={vi.fn()}
                    towerFloor={10}
                    voidAscensions={0}
                    onAscend={vi.fn()}
                    onPreparePlanetaryRun={vi.fn()}
                    fusionLoops={fusionLoops}
                    industryInventory={{ steel_plate: 0 }}
                />
            );
            fireEvent.click(screen.getByRole('button', { name: /Frota de Mineração/i }));

            // Assert
            const fullButtons = screen.getAllByRole('button', { name: 'Frota Cheia' });
            expect(fullButtons).toHaveLength(3);
            fullButtons.forEach(btn => expect(btn).toBeDisabled());
            const dispatchButtons = screen.getAllByRole('button', { name: 'Despachar' });
            dispatchButtons.forEach(btn => expect(btn).toBeDisabled());
            expect(screen.getByRole('button', { name: /Coletar Carga/i })).toBeDisabled();
        });

        it('exibe estados vazios quando não há naves nem missões', () => {
            // Arrange
            const fusionLoops = makeFusionLoops({ ships: [], missions: [] });

            // Act
            render(
                <GalaxyModal
                    isOpen={true}
                    onClose={vi.fn()}
                    galaxy={baseGalaxy}
                    onConquer={vi.fn()}
                    partyPower={500}
                    starlightUpgrades={{}}
                    spaceship={baseSpaceship}
                    onUpgradeShip={vi.fn()}
                    towerFloor={10}
                    voidAscensions={0}
                    onAscend={vi.fn()}
                    onPreparePlanetaryRun={vi.fn()}
                    fusionLoops={fusionLoops}
                />
            );
            fireEvent.click(screen.getByRole('button', { name: /Frota de Mineração/i }));

            // Assert
            expect(screen.getByText(/Nenhuma nave construída ainda/i)).toBeInTheDocument();
            expect(screen.getByText(/Nenhuma missão em andamento/i)).toBeInTheDocument();
        });
    });

    // ═══════════════════════════════════════════════════════════════
    // PortalResetModal — Doutrina da Ascensão
    // ═══════════════════════════════════════════════════════════════
    describe('PortalResetModal', () => {
        it('mantém retrocompatibilidade sem fusionLoops e oculta Doutrina da Ascensão', () => {
            // Arrange & Act
            render(
                <PortalResetModal
                    isOpen={true}
                    onConfirm={vi.fn()}
                    onCancel={vi.fn()}
                />
            );

            // Assert
            expect(screen.getByText('ASCENDER')).toBeInTheDocument();
            expect(screen.queryByText(/Doutrina da Ascensão/i)).not.toBeInTheDocument();
        });

        it('lista todas as doutrinas com bônus/desvantagem, destaca a ativa e só troca ao confirmar', () => {
            // Arrange
            const fusionLoops = makeFusionLoops({ doctrine: 'industrial' });

            // Act
            vi.useFakeTimers();
            const onConfirm = vi.fn();
            render(
                <PortalResetModal
                    isOpen={true}
                    onConfirm={onConfirm}
                    onCancel={vi.fn()}
                    fusionLoops={fusionLoops}
                />
            );

            // Assert
            expect(screen.getByText(/Doutrina da Ascensão/i)).toBeInTheDocument();
            for (const doctrine of DOCTRINES) {
                expect(screen.getByText(doctrine.name)).toBeInTheDocument();
                expect(screen.getByText(`+ ${doctrine.boon}`)).toBeInTheDocument();
                expect(screen.getByText(`− ${doctrine.drawback}`)).toBeInTheDocument();
            }
            expect(screen.getByText('Ativa')).toBeInTheDocument();

            // Act — switch doctrine
            fireEvent.click(screen.getByRole('button', { name: /Doutrina Arcana/i }));

            // Assert — a escolha só vale se a ascensão for confirmada
            expect(fusionLoops.chooseDoctrine).not.toHaveBeenCalled();
            expect(screen.getByText('Escolhida')).toBeInTheDocument();
            fireEvent.click(screen.getByRole('button', { name: /Atravessar Portal/i }));
            act(() => { vi.advanceTimersByTime(3000); });
            vi.useRealTimers();
            expect(onConfirm).toHaveBeenCalledWith([], undefined, 'arcane');
        });
    });

    // ═══════════════════════════════════════════════════════════════
    // BreachAlertBanner
    // ═══════════════════════════════════════════════════════════════
    describe('BreachAlertBanner', () => {
        it('renderiza alerta Code Red com contagem regressiva e aciona sedar / força-tarefa', () => {
            // Arrange
            const breach = {
                ...createBreachEvent('pet_1', 'SCP-096', 'code_red', 'village'),
                timeRemainingSeconds: 75
            };
            const onSedate = vi.fn();
            const onSendTaskForce = vi.fn();

            // Act
            render(
                <BreachAlertBanner
                    breach={breach}
                    onSedate={onSedate}
                    onSendTaskForce={onSendTaskForce}
                    sedativesAvailable={5}
                    partyPower={5000}
                />
            );

            // Assert
            expect(screen.getByRole('alert')).toBeInTheDocument();
            expect(screen.getByText('CODE RED')).toBeInTheDocument();
            expect(screen.getByText(/SCP-096/)).toBeInTheDocument();
            expect(screen.getByRole('timer')).toHaveTextContent('1:15');
            expect(screen.getByText(/\(5\/3\)/)).toBeInTheDocument();

            // Act — buttons
            fireEvent.click(screen.getByRole('button', { name: /Sedar \(Alquimia\)/i }));
            fireEvent.click(screen.getByRole('button', { name: /Força-Tarefa/i }));

            // Assert
            expect(onSedate).toHaveBeenCalledTimes(1);
            expect(onSendTaskForce).toHaveBeenCalledTimes(1);
        });

        it('não renderiza nada quando breach é nulo, indefinido, neutralizado ou falhou', () => {
            // Arrange
            const neutralized = { ...createBreachEvent('p1', 'A1', 'code_yellow'), neutralized: true };
            const failed = { ...createBreachEvent('p2', 'A2', 'code_orange'), failed: true };

            // Act & Assert
            const { container: c1 } = render(<BreachAlertBanner breach={null} onSedate={vi.fn()} onSendTaskForce={vi.fn()} />);
            expect(c1.firstChild).toBeNull();

            const { container: c2 } = render(<BreachAlertBanner breach={undefined} onSedate={vi.fn()} onSendTaskForce={vi.fn()} />);
            expect(c2.firstChild).toBeNull();

            const { container: c3 } = render(<BreachAlertBanner breach={neutralized} onSedate={vi.fn()} onSendTaskForce={vi.fn()} />);
            expect(c3.firstChild).toBeNull();

            const { container: c4 } = render(<BreachAlertBanner breach={failed} onSedate={vi.fn()} onSendTaskForce={vi.fn()} />);
            expect(c4.firstChild).toBeNull();
        });

        it('limita contagem regressiva negativa em 0:00 e exibe severidade code_orange', () => {
            // Arrange
            const breach = {
                ...createBreachEvent('p3', 'Anomalia Laranja', 'code_orange', 'industry'),
                timeRemainingSeconds: -5
            };

            // Act
            render(<BreachAlertBanner breach={breach} onSedate={vi.fn()} onSendTaskForce={vi.fn()} />);

            // Assert
            expect(screen.getByText('CODE ORANGE')).toBeInTheDocument();
            expect(screen.getByRole('timer')).toHaveTextContent('0:00');
        });
    });
});
