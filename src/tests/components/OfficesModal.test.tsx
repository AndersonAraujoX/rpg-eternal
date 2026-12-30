import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { OfficesModal } from '../../components/modals/OfficesModal';
import { OFFICE_IDS, createOfficesState } from '../../engine/offices';
import { INITIAL_HEROES } from '../../engine/initialData';
import type { Offices } from '../../hooks/useOffices';

const setup = () => {
    const state = createOfficesState();
    const worker = { ...INITIAL_HEROES.find(h => h.class === 'Fisherman')!, unlocked: true, assignment: 'office' as const };
    state.fishing.slots = [worker.id, null];
    state.altar.slots = ['x', null];
    const views = Object.fromEntries(OFFICE_IDS.map(id => [id, {
        post: state[id], worker: id === 'fishing' ? worker : null, rateLabel: '', warning: id === 'altar' ? 'Todos descansando.' : null, note: null, boosts: []
    }]));
    const onOpen = vi.fn();
    const onToggle = vi.fn();
    render(<OfficesModal
        isOpen onClose={vi.fn()} offices={{ state, views, assign: vi.fn(), release: vi.fn(), updateSettings: vi.fn() } as unknown as Offices}
        heroes={[worker]} locks={{ garden: 'Requer Andar 65 na Torre.' }} onOpen={onOpen}
        automation={{ autoGarden: false, autoCook: true, autoSellSurplus: false }} onToggleAutomation={onToggle}
    />);
    return { onOpen, onToggle };
};

describe('OfficesModal', () => {
    it('mostra os postos liberados, os bloqueados com motivo e quem precisa de atenção', () => {
        setup();
        expect(screen.getByText(/1 de 8 postos trabalhando/)).toBeInTheDocument();
        expect(screen.getByTestId('office-forge')).toBeInTheDocument();
        expect(screen.getByTestId('office-alchemy')).toBeInTheDocument();
        expect(screen.queryByTestId('office-garden')).toBeNull();
        expect(screen.getByText('Requer Andar 65 na Torre.')).toBeInTheDocument();
        expect(screen.getByText(/Precisa de atenção: Sacerdote do Altar\./)).toBeInTheDocument();
    });

    it('abre a tela da mecânica e liga a automação sem herói', () => {
        const { onOpen, onToggle } = setup();
        fireEvent.click(screen.getByLabelText('Abrir a tela: Mercador'));
        expect(onOpen).toHaveBeenCalledWith('market');
        fireEvent.click(screen.getByLabelText('Abrir a tela: Ferreiro da Forja'));
        expect(onOpen).toHaveBeenCalledWith('forge');
        fireEvent.click(screen.getByLabelText('Abrir a tela: Alquimista'));
        expect(onOpen).toHaveBeenCalledWith('alchemy');
        expect(screen.getByLabelText('Renovar pratos da Taverna')).toBeChecked();
        fireEvent.click(screen.getByLabelText('Colher e replantar sem jardineiro'));
        expect(onToggle).toHaveBeenCalledWith('autoGarden');
    });
});
