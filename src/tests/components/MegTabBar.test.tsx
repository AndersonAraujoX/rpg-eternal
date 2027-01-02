import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BackroomsManagerModal } from '../../components/modals/BackroomsManagerModal';
import { INITIAL_BACKROOMS_OUTPOST, INITIAL_BACKROOMS_RESOURCES } from '../../engine/backrooms';
import { MEG_TABS } from '../../engine/megTabs';
import { INITIAL_SCP_STATE } from '../../engine/scpFoundation';

type Props = Partial<React.ComponentProps<typeof BackroomsManagerModal>>;
const actions = { recruitExplorer: vi.fn(), sendExplorer: vi.fn(), recallExplorer: vi.fn(), restExplorer: vi.fn(), useAlmondWater: vi.fn(), upgradeOutpost: vi.fn(), craftGear: vi.fn() };
const open = (props: Props = {}) => render(
    <BackroomsManagerModal
        isOpen onClose={vi.fn()} explorers={[]} outpost={INITIAL_BACKROOMS_OUTPOST} resources={INITIAL_BACKROOMS_RESOURCES}
        logs={[]} floor={5} floorProgress={0} bossHp={null} actions={actions} {...props}
    />
);
const site = (breach = false) => ({
    inventory: {}, unlockScpSite: vi.fn(),
    scpFoundation: {
        ...INITIAL_SCP_STATE, unlocked: true,
        activeBreach: breach ? { active: true, anomalyId: 'scp_173', timer: 20, maxTimer: 30, penaltyDescription: 'Fuga!' } : null
    }
});

describe('5 abas do M.E.G.', () => {
    it('reúne as 10 áreas em 5 abas, sem repetir nenhuma', () => {
        const all = MEG_TABS.flatMap(t => t.sections);
        expect(MEG_TABS).toHaveLength(5);
        expect(all).toHaveLength(10);
        expect(new Set(all).size).toBe(10);
    });

    it('Fortificações só aparece quando uma das áreas dela está liberada', () => {
        const { unmount } = open({ floor: 5 });
        expect(screen.queryByTestId('meg-tab-rifts')).toBeNull();
        unmount();
        open({ floor: 20 });
        fireEvent.click(screen.getByTestId('meg-tab-rifts'));
        expect(screen.getByTestId('meg-section-conquista')).toHaveAttribute('aria-pressed', 'true');
        expect(screen.queryByText(/Matriz Dimensional|Instabilidade:/)).toBeNull();
    });

    it('o Sítio-19 fica ao lado do Bestiário', () => {
        open({ scpSite: site(), scpOpen: true });
        fireEvent.click(screen.getByTestId('meg-tab-containment'));
        fireEvent.click(screen.getByTestId('meg-section-sitio19'));
        expect(screen.getByText(/SÍTIO-19 • INSTALAÇÃO SUBTERRÂNEA SCP/)).toBeInTheDocument();
    });

    it('diz como liberar o Sítio-19 quando ainda está fechado', () => {
        open({ scpSite: site() });
        fireEvent.click(screen.getByTestId('meg-tab-containment'));
        expect(screen.getByTestId('meg-section-sitio19')).toBeDisabled();
        expect(screen.getByTestId('meg-section-sitio19')).toHaveTextContent('instale uma máquina na Indústria');
    });

    it('atalho para o Sítio-19 abre nele, mas só depois de liberado', () => {
        const { unmount } = open({ scpSite: site(), scpOpen: true, initialSection: 'sitio19' });
        expect(screen.getByText(/SÍTIO-19 • INSTALAÇÃO SUBTERRÂNEA SCP/)).toBeInTheDocument();
        unmount();
        const closed = site();
        open({ scpSite: closed, initialSection: 'sitio19' });
        expect(screen.queryByText(/SÍTIO-19 • INSTALAÇÃO SUBTERRÂNEA SCP/)).toBeNull();
        expect(closed.unlockScpSite).not.toHaveBeenCalled();
    });

    it('com anomalia solta, abre direto na brecha', () => {
        open({ scpSite: site(true), scpOpen: true });
        expect(screen.getByText('Fuga!')).toBeInTheDocument();
    });

    it('avisa em outra aba e leva à emergência ao clicar', () => {
        open({ scpSite: site(true), scpOpen: true, initialSection: 'exploradores' });
        expect(screen.queryByText('Fuga!')).toBeNull();
        expect(screen.getByTestId('meg-tab-containment')).toContainElement(screen.getByRole('img', { name: 'Precisa de atenção' }));
        fireEvent.click(screen.getByTestId('meg-tab-containment'));
        expect(screen.getByText('Fuga!')).toBeInTheDocument();
    });
});
