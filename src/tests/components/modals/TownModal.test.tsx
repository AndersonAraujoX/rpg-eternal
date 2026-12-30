import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TownModal } from '../../../components/modals/TownModal';
import type { Building, Hero } from '../../../engine/types';

const mockBuilding = (id: string, name: string, level = 0, emoji = '🏠'): Building => ({
    id,
    name,
    description: `${name} description`,
    emoji,
    level,
    maxLevel: 10,
    cost: 100,
    costScaling: 1.5,
    currency: 'gold',
    effectValue: 0.1,
    bonus: `+${level * 10}%`,
    width: 1,
    height: 1
});

const baseProps = {
    isOpen: true,
    onClose: vi.fn(),
    buildings: [
        mockBuilding('town_hall', 'Prefeitura', 1, '🏛️'),
        mockBuilding('guild_hall', 'Guilda', 0, '🏰'),
        mockBuilding('industry', 'Indústria', 0, '🏢'),
        mockBuilding('pantheon', 'Panteão', 1, '🏛️'),
        mockBuilding('altar_deities', 'Altar', 1, '⛪'),
    ],
    gold: 500,
    upgradeBuilding: vi.fn(),
    tower: { maxFloor: 0, currentFloor: 0 } as any,
    openIndustry: vi.fn(),
    openForge: vi.fn(),
    openFishing: vi.fn(),
    openAlchemy: vi.fn(),
    openExpeditions: vi.fn(),
    openGarden: vi.fn(),
    openRunes: vi.fn(),
    heroes: [] as Hero[],
    monuments: [null, null, null],
    enshrineHero: vi.fn(),
    patronDeity: null,
    deityLevel: 1,
    deityFavor: 0,
    deityEnergy: 0,
    pledgeDeity: vi.fn(),
    offerToDeity: vi.fn(),
    souls: 0,
    divinity: 0,
    invokeWeather: vi.fn(),
    resources: { herbs: 0 } as any,
};

describe('TownModal', () => {
    it('renders overview mode without crashing', () => {
        render(<TownModal {...baseProps} />);
        expect(screen.getByText('PREFEITURA')).toBeDefined();
    });

    it('does not render when isOpen is false', () => {
        const { container } = render(<TownModal {...baseProps} isOpen={false} />);
        expect(container.firstChild).toBeNull();
    });

    it('navigates to construction mode and renders buildings', () => {
        render(<TownModal {...baseProps} />);
        const gerenciarBtn = screen.getByText('Construção');
        fireEvent.click(gerenciarBtn);
        expect(screen.getByText('MODO CONSTRUÇÃO')).toBeDefined();
    });

    it('navigates to temple deities view and renders deity selection', () => {
        render(<TownModal {...baseProps} />);
        fireEvent.click(screen.getByTestId('town-tab-temple'));
        expect(screen.getByText('ALTAR DOS DEUSES')).toBeDefined();
        expect(screen.getByText(/Escolha seu deus padroeiro/i)).toBeDefined();
        expect(screen.getByTestId('temple-summary-bar')).toBeInTheDocument();
    });

    it('renders deity detail view when a patron is set', () => {
        render(<TownModal {...baseProps} patronDeity="aurelius" deityLevel={2} deityFavor={500} deityEnergy={50} souls={10000} divinity={200} />);
        fireEvent.click(screen.getByTestId('town-tab-temple'));
        expect(screen.getByText(/Tributos e oferendas/i)).toBeDefined();
        expect(screen.getByText(/Ritual do clima/i)).toBeDefined();
        expect(screen.getByTestId('temple-summary-bar')).toHaveTextContent(/aurelius Nv\. 2/i);
    });

    it('renders offerings and weather panels when deity is set', () => {
        render(<TownModal {...baseProps} patronDeity="aurelius" deityLevel={1} deityFavor={0} deityEnergy={100} souls={5000} divinity={100} resources={{ herbs: 15 } as any} />);
        fireEvent.click(screen.getByTestId('town-tab-temple'));
        expect(screen.getByText('Oferecer 5.000 Almas')).toBeDefined();
        expect(screen.getByText('Oferecer 100 Divindade')).toBeDefined();
        expect(screen.getByText('Estação das Chuvas')).toBeDefined();
        expect(screen.getByText('Eclipse Solar')).toBeDefined();
        expect(screen.getByText('Aurora Boreal')).toBeDefined();
    });

    it('switches between Pantheon, Altar, and Sanctuary subtabs inside Temple', () => {
        // Arrange
        const buildingsWithAll = [
            ...baseProps.buildings,
            mockBuilding('curse_sanctuary', 'Santuário', 1, '🕯️'),
        ];
        render(<TownModal {...baseProps} buildings={buildingsWithAll} />);

        // Assert: top bar only shows consolidated Temple tab
        expect(screen.getByTestId('town-tab-temple')).toBeInTheDocument();
        expect(screen.queryByTestId('temple-subtab-pantheon')).toBeNull();

        // Act & Assert: open Temple and switch subtabs
        fireEvent.click(screen.getByTestId('town-tab-temple'));
        fireEvent.click(screen.getByTestId('temple-subtab-pantheon'));
        expect(screen.getByText('PANTEÃO DA ETERNIDADE')).toBeDefined();

        fireEvent.click(screen.getByTestId('temple-subtab-sanctuary'));
        expect(screen.getByText('SANTUÁRIO')).toBeDefined();
    });

    it('hides Temple tab when none of the sacred buildings are built', () => {
        // Arrange
        const basicBuildings = [mockBuilding('town_hall', 'Prefeitura', 1, '🏛️')];
        render(<TownModal {...baseProps} buildings={basicBuildings} />);

        // Assert
        expect(screen.queryByTestId('town-tab-temple')).toBeNull();
    });

    it('supports grid positioning and interaction', () => {
        const setBuildingsMock = vi.fn();
        const buildingsWithUnplaced = [
            { ...mockBuilding('town_hall', 'Prefeitura', 1, '🏛️'), placed: true, x: 2, y: 2 },
            { ...mockBuilding('guild_hall', 'Guilda', 1, '🏰'), placed: false },
        ];
        render(<TownModal {...baseProps} buildings={buildingsWithUnplaced} setBuildings={setBuildingsMock} />);
        
        // Should show the placed town hall emoji on the grid map
        const gridCell = screen.getByText('🏛️');
        expect(gridCell).toBeDefined();

        // Click the unplaced building's "Colocar" button
        const colocarBtn = screen.getByText('Colocar');
        fireEvent.click(colocarBtn);

        // Click the empty slot coords to place it (e.g. at 0, 0)
        const emptyCell = screen.getByTestId('tile-0-0');
        fireEvent.click(emptyCell);

        expect(setBuildingsMock).toHaveBeenCalled();
    });
});
