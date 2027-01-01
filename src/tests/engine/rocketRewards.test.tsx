import { INITIAL_GALAXY } from '../../engine/galaxy';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import React, { type ComponentProps } from 'react';
import { INITIAL_SPACESHIP } from '../../engine/initialData';
import { ROCKET_REWARDS, getRocketFleetMult, refuelFromRocket } from '../../engine/rocketRewards';
import { IndustryModal } from '../../components/modals/IndustryModal';
import { useFusionLoops, type FusionLoopsContext } from '../../hooks/useFusionLoops';
import { useGame } from '../../hooks/useGame';
import { useIndustry } from '../../hooks/useIndustry';

beforeEach(() => localStorage.clear());

describe('Recompensas do foguete', () => {
    it('a Frota ganha 5% por foguete, até 20 foguetes, e o tanque cresce e enche', () => {
        expect([undefined, 0, 1, 20, 500].map(getRocketFleetMult)).toEqual([1, 1, 1.05, 2, 2]);
        expect(refuelFromRocket({ ...INITIAL_SPACESHIP, fuel: 3, maxFuel: 100 })).toMatchObject({ fuel: 120, maxFuel: 120 });
    });

    it('lançar paga a Ciência Cósmica uma vez só, mesmo com clique duplo', () => {
        localStorage.setItem('rpg_eternal_industry', JSON.stringify({ rocketPartsBuilt: 100, inventory: { satellite: 2 }, nodes: [], unlockedTechs: [] }));
        const { result } = renderHook(() => useIndustry());
        const launches: boolean[] = [];
        act(() => { launches.push(result.current.launchRocket(), result.current.launchRocket()); });
        expect(launches).toEqual([true, false]);
        expect(result.current.inventory).toMatchObject({ science_white: ROCKET_REWARDS.science, satellite: 1 });
    });

    it('o jogo entrega combustível e Luz Estelar, mais na estreia', () => {
        const { result } = renderHook(() => useGame());
        const before = { fuel: result.current.spaceship.maxFuel, starlight: result.current.starlight };
        act(() => result.current.actions.claimRocketLaunch(0));
        expect(result.current.spaceship).toMatchObject({ fuel: before.fuel + 20, maxFuel: before.fuel + 20 });
        expect(result.current.starlight).toBe(before.starlight + 100);
        act(() => result.current.actions.claimRocketLaunch(1));
        expect(result.current.starlight).toBe(before.starlight + 110);
    });

    it('a missão da Frota fica mais curta e traz mais minério', () => {
        const fly = (rocketsLaunched: number) => {
            const ctx = {
                gold: 1e6, souls: 0, voidMatter: 0, pets: [], partyPower: 0, townProsperity: 0, spaceship: { ...INITIAL_SPACESHIP }, galaxy: INITIAL_GALAXY.map(g => ({ ...g, isOwned: true })),
                industryInventory: { steel_plate: 1000 }, backroomsResources: {}, megTechs: [], rocketsLaunched, rng: () => 0.99,
                setGold: vi.fn(), setSouls: vi.fn(), setVoidMatter: vi.fn(), setHeroes: vi.fn(), setSpaceship: vi.fn(),
                setBackroomsResources: vi.fn(), setIndustryState: vi.fn(), addLog: vi.fn()
            } as unknown as FusionLoopsContext;
            const { result } = renderHook(() => useFusionLoops(ctx));
            act(() => result.current.buildShip('scout'));
            act(() => result.current.dispatchShip(result.current.state.ships[0].id, 'g1'));
            const mission = result.current.state.missions[0];
            act(() => result.current.hydrate({ ...result.current.state, missions: [{ ...mission, completed: true, collectedOre: 100 }] }));
            act(() => result.current.claimMission(mission.id));
            return { seconds: mission.durationSeconds, ore: Object.values(result.current.state.spaceOres)[0] };
        };
        expect(fly(0)).toEqual({ seconds: 16, ore: 100 });
        expect(fly(10)).toEqual({ seconds: 11, ore: 150 });
    });

    it('a tela lista as cinco recompensas e avisa o jogo só quando o lançamento dá certo', () => {
        const onRocketLaunched = vi.fn();
        const launchRocket = vi.fn().mockReturnValueOnce(false).mockReturnValue(true);
        const industryState = {
            inventory: { satellite: 1 }, nodes: [], era: 4, rocketPartsBuilt: 100, rocketsLaunched: 2, launchRocket,
            metrics: { powerGenerated: 0, powerConsumed: 0, powerEfficiency: 1, flowPerSecond: {}, labsActiveCount: 0 }
        } as unknown as ComponentProps<typeof IndustryModal>['industryState'];
        render(<IndustryModal isOpen onClose={vi.fn()} industryState={industryState} gold={0} buyMachine={vi.fn()} onRocketLaunched={onRocketLaunched} />);
        fireEvent.click(screen.getByRole('button', { name: /^Foguete\s*PRONTO$/ }));
        const rewards = screen.getByTestId('rocket-rewards');
        ['Combustível Espacial', 'Ciência Cósmica', 'Luz Estelar', 'Frota na Galáxia', 'Fábrica'].forEach(name =>
            expect(within(rewards).getByText(name)).toBeInTheDocument());
        expect(rewards).toHaveTextContent('hoje +10%');
        fireEvent.click(screen.getByRole('button', { name: /LANÇAR FOGUETE/ }));
        expect(onRocketLaunched).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: /LANÇAR FOGUETE/ }));
        expect(onRocketLaunched.mock.calls).toEqual([[2]]);
    });
});
