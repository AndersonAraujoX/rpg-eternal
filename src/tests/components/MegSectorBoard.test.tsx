import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MegSectorBoard } from '../../components/backrooms/MegSectorBoard';
import { BackroomsManagerModal } from '../../components/modals/BackroomsManagerModal';
import { INITIAL_BACKROOMS_OUTPOST, INITIAL_BACKROOMS_RESOURCES, createRandomExplorer, type BackroomsExplorer } from '../../engine/backrooms';

const agent = (id: string, over: Partial<BackroomsExplorer>): BackroomsExplorer => ({ ...createRandomExplorer(1, over.classType), id, name: id, ...over });
const researcher = agent('Brites', { classType: 'scientist', status: 'exploring', assignedLevel: 'sec_2' });
const guard = agent('Nuno', { classType: 'soldier', status: 'exploring', assignedLevel: 'sec_2' });
const lost = agent('Gil', { classType: 'scientist', status: 'lost', returnSector: 'sec_1', lostAt: 1, rescueProgress: 42 });
const scout = agent('Aldo', { classType: 'scout' });

const board = (explorers: BackroomsExplorer[], floor = 20) => {
    const onAdjust = vi.fn();
    const onEmergencyRescue = vi.fn();
    render(<MegSectorBoard explorers={explorers} floor={floor} study={50} onAdjust={onAdjust} onEmergencyRescue={onEmergencyRescue} />);
    return { onAdjust, onEmergencyRescue };
};

describe('MegSectorBoard', () => {
    it('mostra contagem, escolta, risco e estudo por setor', () => {
        board([researcher]);
        const row = screen.getByTestId('meg-sector-sec_2');
        expect(row).toHaveTextContent('Sem escolta');
        expect(row).toHaveTextContent('Risco médio');
        expect(row).toHaveTextContent('Frente de avanço');
        expect(within(row).getByTestId('count-scientist')).toHaveTextContent('1');
        expect(screen.getByTestId('meg-sector-board')).toHaveTextContent('próxima tecnologia 25% mais barata');
        expect(screen.getByText(/abre no andar 31/)).toBeInTheDocument();
    });

    it('com guarda em campo passa a mostrar a escolta', () => {
        board([researcher, guard]);
        expect(screen.getByTestId('meg-sector-sec_2')).toHaveTextContent('Com escoltaRisco baixo');
    });

    it('aloca e tira pelos botões, só quando há quem mover', () => {
        const { onAdjust } = board([researcher, scout]);
        const row = within(screen.getByTestId('meg-sector-sec_2'));
        fireEvent.click(row.getByRole('button', { name: 'Alocar Explorador' }));
        fireEvent.click(row.getByRole('button', { name: 'Tirar Pesquisador' }));
        expect(onAdjust.mock.calls).toEqual([['sec_2', 'scout', 1], ['sec_2', 'scientist', -1]]);
        expect(row.getByRole('button', { name: 'Alocar Guarda' })).toBeDisabled();
        expect(row.getByRole('button', { name: 'Tirar Guarda' })).toBeDisabled();
    });

    it('Resgate de Emergência só aparece quando ninguém pode buscar', () => {
        const { onEmergencyRescue } = board([lost, guard]);
        fireEvent.click(screen.getByRole('button', { name: /Resgate de Emergência/ }));
        expect(onEmergencyRescue).toHaveBeenCalledOnce();
    });

    it('esconde o botão com explorador disponível e durante a busca', () => {
        const first = render(<MegSectorBoard explorers={[lost, scout]} floor={1} study={0} onEmergencyRescue={vi.fn()} />);
        expect(screen.queryByRole('button', { name: /Resgate de Emergência/ })).toBeNull();
        first.unmount();
        board([{ ...lost, emergencyRescue: true }]);
        expect(screen.queryByRole('button', { name: /Resgate de Emergência/ })).toBeNull();
        expect(screen.getByRole('status')).toHaveTextContent('Busca de emergência: Gil 42%');
    });
});

describe('aba Esquadrão', () => {
    const actions = {
        recruitExplorer: vi.fn(), sendExplorer: vi.fn(), recallExplorer: vi.fn(), restExplorer: vi.fn(), useAlmondWater: vi.fn(),
        upgradeOutpost: vi.fn(), craftGear: vi.fn(), adjustSector: vi.fn(), requestEmergencyRescue: vi.fn()
    };

    it('mostra o que cada agente faz e troca de setor pela lista', () => {
        const rescuer = { ...scout, status: 'rescuing' as const, rescueTargetId: 'Gil' };
        render(
            <BackroomsManagerModal isOpen onClose={() => {}} explorers={[guard, researcher, rescuer, lost]} outpost={INITIAL_BACKROOMS_OUTPOST}
                resources={INITIAL_BACKROOMS_RESOURCES} logs={[]} floor={20} floorProgress={0} bossHp={null} actions={actions} />
        );
        for (const text of ['Avançando', 'Coletando & Pesquisando', 'Resgatando Gil 42%', 'Perdido']) expect(screen.getByText(text)).toBeInTheDocument();
        expect(screen.getByRole('progressbar', { name: 'Resgate de Gil' })).toHaveAttribute('aria-valuenow', '42');
        const [first] = screen.getAllByRole('combobox', { name: 'Setor' });
        fireEvent.change(first, { target: { value: 'sec_1' } });
        expect(actions.sendExplorer).toHaveBeenCalledWith('Nuno', 'sec_1');
        fireEvent.change(first, { target: { value: '' } });
        expect(actions.recallExplorer).toHaveBeenCalledWith('Nuno');
    });
});
