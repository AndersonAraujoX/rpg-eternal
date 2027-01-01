import React from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GalaxyModal } from '../../components/modals/GalaxyModal';
import { INITIAL_GALAXY } from '../../engine/galaxy';
import { INITIAL_SPACESHIP } from '../../engine/initialData';
import { useFusionLoops, type FusionLoopsContext } from '../../hooks/useFusionLoops';
import { useGame } from '../../hooks/useGame';

beforeEach(() => localStorage.clear());
afterEach(() => vi.useRealTimers());

const galaxy = INITIAL_GALAXY.map((s, i) => ({ ...s, isOwned: i < 6 }));
const makeCtx = (over: Partial<FusionLoopsContext> = {}) => ({
    gold: 1e6, souls: 0, voidMatter: 0, pets: [], partyPower: 0, townProsperity: 0, spaceship: { ...INITIAL_SPACESHIP },
    industryInventory: { steel_plate: 1000 }, backroomsResources: {}, megTechs: [], rocketsLaunched: 0, galaxy,
    setGold: vi.fn(), setSouls: vi.fn(), setVoidMatter: vi.fn(), setHeroes: vi.fn(), setSpaceship: vi.fn(),
    setBackroomsResources: vi.fn(), setIndustryState: vi.fn(), setStarlight: vi.fn(), gainStarlight: vi.fn(), addLog: vi.fn(), ...over
} as unknown as FusionLoopsContext);

const Modal = ({ ctx, onProjectStage }: { ctx: FusionLoopsContext; onProjectStage?: () => void }) => {
    const fusion = useFusionLoops(ctx);
    React.useEffect(() => { fusion.hydrate({ spaceOres: { starlight_ore: 2500, void_alloy: 1000 } }); }, [fusion.hydrate]);
    return <GalaxyModal isOpen onClose={vi.fn()} galaxy={galaxy} onConquer={vi.fn()} partyPower={1} starlightUpgrades={{}}
        spaceship={INITIAL_SPACESHIP} onUpgradeShip={vi.fn()} onPreparePlanetaryRun={vi.fn()} fusionLoops={fusion}
        industryInventory={{ steel_plate: 1000 }} megTechs={['space_warp']} rocketsLaunched={2} onProjectStage={onProjectStage} />;
};

describe('Projeto Final na tela da Galáxia', () => {
    it('entrega, conclui a etapa uma vez só e chama a cena', () => {
        const onProjectStage = vi.fn();
        render(<Modal ctx={makeCtx()} onProjectStage={onProjectStage} />);
        fireEvent.click(screen.getByRole('button', { name: 'Projeto Final' }));
        expect(screen.getByRole('button', { name: 'Concluir etapa' })).toBeDisabled();
        fireEvent.click(screen.getByRole('button', { name: 'Entregar minérios' }));
        fireEvent.click(screen.getByRole('button', { name: 'Concluir etapa' }));
        expect(onProjectStage).toHaveBeenCalledTimes(1);
        expect(onProjectStage).toHaveBeenCalledWith(expect.objectContaining({ stage: 1 }));
        expect(screen.getByTestId('project-stage-1')).toHaveTextContent('Concluída');
        expect(screen.getByText('Entidade Misteriosa')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Concluir etapa' })).toBeDisabled();
    });

    it('a Frota mostra o papel de cada casco, o consumo e o que o foguete faz', () => {
        render(<Modal ctx={makeCtx()} />);
        fireEvent.click(screen.getByRole('button', { name: 'Frota de Mineração' }));
        const fuel = screen.getByTestId('fuel-panel');
        expect(fuel).toHaveTextContent('Cada salto de conquista gasta 2, com a Dobra Espacial');
        expect(fuel).toHaveTextContent('soma +20 à capacidade');
        expect(fuel).toHaveTextContent('Lançados: 2');
        expect(screen.queryByText(/_chassis/)).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Construir Batedor' }));
        fireEvent.change(screen.getByLabelText('Setor para Batedor 1'), { target: { value: 'sector_collapse_core' } });
        expect(screen.getByText(/24% de chance de voltar só com/)).toBeInTheDocument();
    });
});

describe('missões e renda', () => {
    const fly = (roll: number) => {
        const ctx = makeCtx({ rng: () => roll });
        const { result } = renderHook(() => useFusionLoops(ctx));
        act(() => result.current.buildShip('scout'));
        act(() => result.current.dispatchShip(result.current.state.ships[0].id, 'sector_collapse_core'));
        act(() => result.current.hydrate({ ...result.current.state, missions: [{ ...result.current.state.missions[0], completed: true, collectedOre: 100 }] }));
        const id = result.current.state.missions[0].id;
        act(() => { result.current.claimMission(id); result.current.claimMission(id); });
        return { platinum: result.current.state.spaceOres.astral_platinum, starlight: vi.mocked(ctx.gainStarlight!).mock.calls };
    };

    it('voltar ileso do setor extremo paga o prêmio uma vez; ser atingido, só metade', () => {
        expect(fly(0.99)).toEqual({ platinum: 250, starlight: [[10]] });
        expect(fly(0)).toEqual({ platinum: 50, starlight: [] });
    });

    it('a renda dos setores chega mesmo com a tela se atualizando a cada segundo', () => {
        vi.useFakeTimers();
        localStorage.setItem('rpg_eternal_save_v6', JSON.stringify({
            galaxy: INITIAL_GALAXY.map(s => ({ ...s, isOwned: ['g9', 'g10'].includes(s.id) })),
            fusionState: { galaxyProject: { stage: 3, delivered: {} } }, lastSaveTime: Date.now()
        }));
        const { result } = renderHook(() => useGame());
        act(() => { vi.advanceTimersByTime(1000); });
        const before = result.current.starlight;
        for (let s = 0; s < 62; s++) act(() => { vi.advanceTimersByTime(1000); });
        // 5 do Ponto Ômega + 1 e 3 do perigo = 9 por minuto, com +50% do Farol aceso
        expect(result.current.starlight - before).toBe(13);
        expect(result.current.fusionLoops.state.spaceOres.astral_platinum).toBe(24);
    });
});
