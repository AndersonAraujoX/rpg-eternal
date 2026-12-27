import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import {
    GlobalDock,
    resolveBadgeValue,
    getItemBadge,
    getAxisBadgeSummary,
} from '../../components/common/GlobalDock';

describe('GlobalDock Component - 4-Axis Navigation & Badges (AAA Pattern)', () => {
    it('deve renderizar os botões principais de navegação (Caminho Feliz)', () => {
        // Arrange
        const onOpenMock = vi.fn();

        // Act
        render(
            <GlobalDock
                onOpenModal={onOpenMock}
                towerFloor={12}
                backroomsFloor={5}
                playerTerritoriesCount={3}
                industryMetrics={{ powerGenerated: 100, powerConsumed: 40 }}
            />
        );

        // Assert
        expect(screen.getByTestId('dock-btn-town')).toBeInTheDocument();
        expect(screen.getByTestId('dock-btn-backrooms')).toBeInTheDocument();
        expect(screen.getByTestId('dock-btn-guild-war')).toBeInTheDocument();
        expect(screen.getByTestId('dock-btn-industry')).toBeInTheDocument();
        expect(screen.getByText(/F.12/i)).toBeInTheDocument();
        expect(screen.getByText(/\+60 MW/i)).toBeInTheDocument();
    });

    it('deve desabilitar botões em lockedDestinations e impedir chamada a onOpenModal', () => {
        // Arrange
        const onOpenMock = vi.fn();
        render(
            <GlobalDock
                onOpenModal={onOpenMock}
                lockedDestinations={{
                    backrooms: 'Requer Posto Avançado M.E.G. na Vila.',
                }}
            />
        );

        // Act
        const backroomsBtn = screen.getByTestId('dock-btn-backrooms');
        fireEvent.click(backroomsBtn);

        // Assert
        expect(backroomsBtn).toBeDisabled();
        expect(backroomsBtn.getAttribute('title')).toContain('Bloqueado: Requer Posto Avançado M.E.G. na Vila.');
        expect(onOpenMock).not.toHaveBeenCalled();
    });

    it('deve agrupar todos os acessos estritamente nos 4 Eixos Contínuos', () => {
        // Arrange
        const onOpenMock = vi.fn();

        // Act
        render(
            <GlobalDock
                onOpenModal={onOpenMock}
                outerSpaceUnlocked={true}
                isScpUnlocked={true}
            />
        );

        // Assert
        const combatAxis = screen.getByTestId('dock-axis-combat');
        const buildAxis = screen.getByTestId('dock-axis-build');
        const empireAxis = screen.getByTestId('dock-axis-empire');
        const cosmicAxis = screen.getByTestId('dock-axis-cosmic');

        // Combate: Torre, Masmorra, Fendas, Boss, Arena
        expect(within(combatAxis).getByTestId('dock-btn-tower')).toBeInTheDocument();
        expect(within(combatAxis).getByTestId('dock-btn-dungeon')).toBeInTheDocument();
        expect(within(combatAxis).getByTestId('dock-btn-rifts')).toBeInTheDocument();
        expect(within(combatAxis).getByTestId('dock-btn-world-boss')).toBeInTheDocument();
        expect(within(combatAxis).getByTestId('dock-btn-arena')).toBeInTheDocument();

        // Build & Equipe: Taverna, Forja, Relíquias, Pets, Alquimia
        expect(within(buildAxis).getByTestId('dock-btn-tavern')).toBeInTheDocument();
        expect(within(buildAxis).getByTestId('dock-btn-forge')).toBeInTheDocument();
        expect(within(buildAxis).getByTestId('dock-btn-relic-chamber')).toBeInTheDocument();
        expect(within(buildAxis).getByTestId('dock-btn-pet-space')).toBeInTheDocument();
        expect(within(buildAxis).getByTestId('dock-btn-alchemy')).toBeInTheDocument();

        // Império & Economia: Vila, Mercado, Fábrica, Pesca, Jardim, Guerra/Guilda
        expect(within(empireAxis).getByTestId('dock-btn-town')).toBeInTheDocument();
        expect(within(empireAxis).getByTestId('dock-btn-market')).toBeInTheDocument();
        expect(within(empireAxis).getByTestId('dock-btn-industry')).toBeInTheDocument();
        expect(within(empireAxis).getByTestId('dock-btn-fishing')).toBeInTheDocument();
        expect(within(empireAxis).getByTestId('dock-btn-garden')).toBeInTheDocument();
        expect(within(empireAxis).getByTestId('dock-btn-guild-war')).toBeInTheDocument();

        // Anômalo & Cósmico: Backrooms, SCP, Galáxia, Starlight, Prestígio/Vazio
        expect(within(cosmicAxis).getByTestId('dock-btn-backrooms')).toBeInTheDocument();
        expect(within(cosmicAxis).getByTestId('dock-btn-scp')).toBeInTheDocument();
        expect(within(cosmicAxis).getByTestId('dock-btn-galaxy')).toBeInTheDocument();
        expect(within(cosmicAxis).getByTestId('dock-btn-starlight')).toBeInTheDocument();
        expect(within(cosmicAxis).getByTestId('dock-btn-prestige')).toBeInTheDocument();
    });

    it('deve focar apenas no eixo clicado e voltar a exibir todos ao clicar novamente', () => {
        // Arrange
        render(<GlobalDock onOpenModal={vi.fn()} />);

        // Act 1: Focar em Combate
        fireEvent.click(screen.getByTestId('dock-axis-tab-combat'));

        // Assert 1
        expect(screen.getByTestId('dock-axis-combat')).toBeInTheDocument();
        expect(screen.queryByTestId('dock-axis-empire')).not.toBeInTheDocument();

        // Act 2: Clicar novamente para restaurar todos os eixos
        fireEvent.click(screen.getByTestId('dock-axis-tab-combat'));

        // Assert 2
        expect(screen.getByTestId('dock-axis-combat')).toBeInTheDocument();
        expect(screen.getByTestId('dock-axis-build')).toBeInTheDocument();
        expect(screen.getByTestId('dock-axis-empire')).toBeInTheDocument();
        expect(screen.getByTestId('dock-axis-cosmic')).toBeInTheDocument();
    });

    it('deve disparar onOpenModal ao clicar nos botões de área', () => {
        // Arrange
        const onOpenMock = vi.fn();
        render(<GlobalDock onOpenModal={onOpenMock} />);

        // Act
        fireEvent.click(screen.getByTestId('dock-btn-town'));
        fireEvent.click(screen.getByTestId('dock-btn-backrooms'));
        fireEvent.click(screen.getByTestId('dock-btn-guild-war'));
        fireEvent.click(screen.getByTestId('dock-btn-industry'));
        fireEvent.click(screen.getByTestId('dock-btn-garden'));
        fireEvent.click(screen.getByTestId('dock-btn-tavern'));

        // Assert
        expect(onOpenMock).toHaveBeenCalledWith('town');
        expect(onOpenMock).toHaveBeenCalledWith('backrooms');
        expect(onOpenMock).toHaveBeenCalledWith('guild_war');
        expect(onOpenMock).toHaveBeenCalledWith('industry');
        expect(onOpenMock).toHaveBeenCalledWith('garden');
        expect(onOpenMock).toHaveBeenCalledWith('tavern');
    });

    it('deve exibir badges de notificação ativos nos botões e agregados nos eixos', () => {
        // Arrange
        const pendingBadges = {
            galaxy: 2,
            garden: true,
            industry: 3,
            aria: 1,
        };

        // Act
        render(
            <GlobalDock
                onOpenModal={vi.fn()}
                outerSpaceUnlocked={true}
                pendingBadges={pendingBadges}
            />
        );

        // Assert
        expect(screen.getByTestId('dock-badge-galaxy')).toHaveTextContent('2');
        expect(screen.getByTestId('dock-badge-garden')).toBeInTheDocument();
        expect(screen.getByTestId('dock-badge-industry')).toHaveTextContent('3');
        expect(screen.getByTestId('dock-badge-aria')).toHaveTextContent('1');
        // Eixo Império agrega 3 (industry) + boolean garden
        expect(screen.getByTestId('dock-axis-badge-empire')).toHaveTextContent('3');
        // Eixo Cósmico agrega 2 (galaxy)
        expect(screen.getByTestId('dock-axis-badge-cosmic')).toHaveTextContent('2');
        // Eixo Build sem pendências
        expect(screen.queryByTestId('dock-axis-badge-build')).not.toBeInTheDocument();
    });

    it('deve aplicar fallback limpo quando pendingBadges é omitido ou vazio', () => {
        // Arrange & Act
        const { rerender } = render(<GlobalDock onOpenModal={vi.fn()} />);

        // Assert 1: Omitido
        expect(screen.queryByTestId('dock-badge-garden')).not.toBeInTheDocument();
        expect(screen.queryByTestId('dock-axis-badge-combat')).not.toBeInTheDocument();
        expect(screen.queryByTestId('dock-axis-badge-build')).not.toBeInTheDocument();
        expect(screen.queryByTestId('dock-axis-badge-empire')).not.toBeInTheDocument();
        expect(screen.queryByTestId('dock-axis-badge-cosmic')).not.toBeInTheDocument();

        // Act 2: Valores inválidos/zerados
        rerender(
            <GlobalDock
                onOpenModal={vi.fn()}
                pendingBadges={{ garden: false, industry: 0, galaxy: -2, aria: Number.NaN }}
            />
        );

        // Assert 2
        expect(screen.queryByTestId('dock-badge-garden')).not.toBeInTheDocument();
        expect(screen.queryByTestId('dock-badge-industry')).not.toBeInTheDocument();
        expect(screen.queryByTestId('dock-badge-aria')).not.toBeInTheDocument();
    });

    it('deve limitar badges numéricos acima de 99 para "99+"', () => {
        // Arrange & Act
        render(
            <GlobalDock
                onOpenModal={vi.fn()}
                pendingBadges={{ market: 150 }}
            />
        );

        // Assert
        expect(screen.getByTestId('dock-badge-market')).toHaveTextContent('99+');
    });

    it('deve renderizar o botão do Sítio-19 SCP apenas quando desbloqueado', () => {
        // Arrange (Bloqueado)
        const { rerender } = render(
            <GlobalDock onOpenModal={vi.fn()} isScpUnlocked={false} />
        );

        // Assert 1: Não deve existir
        expect(screen.queryByTestId('dock-btn-scp')).not.toBeInTheDocument();

        // Act: Desbloquear
        rerender(
            <GlobalDock onOpenModal={vi.fn()} isScpUnlocked={true} scpActiveBreach={false} />
        );

        // Assert 2: Deve existir
        expect(screen.getByTestId('dock-btn-scp')).toBeInTheDocument();
        expect(screen.getByText(/SEGURO/i)).toBeInTheDocument();
    });

    it('deve exibir badge de alerta e animação de brecha quando houver alarme SCP', () => {
        // Arrange & Act
        render(
            <GlobalDock onOpenModal={vi.fn()} isScpUnlocked={true} scpActiveBreach={true} />
        );

        // Assert
        expect(screen.getByText(/BRECHA/i)).toBeInTheDocument();
        expect(screen.getByTestId('dock-badge-scp')).toBeInTheDocument();
    });

    it('deve alternar a visibilidade da barra ao clicar no botão de recolher', () => {
        // Arrange
        render(<GlobalDock onOpenModal={vi.fn()} />);

        // Act 1: Recolher
        const toggleBtn = screen.getByTestId('global-dock-toggle-btn');
        fireEvent.click(toggleBtn);

        // Assert 1: Botões internos recolhidos
        expect(screen.queryByTestId('dock-btn-town')).not.toBeInTheDocument();

        // Act 2: Expandir novamente
        fireEvent.click(toggleBtn);

        // Assert 2: Visível novamente
        expect(screen.getByTestId('dock-btn-town')).toBeInTheDocument();
    });

    it('deve disparar onQuickAction ao clicar nos botões de ação rápida', () => {
        // Arrange
        const quickActionMock = vi.fn();
        render(
            <GlobalDock
                onOpenModal={vi.fn()}
                onQuickAction={quickActionMock}
            />
        );

        // Act
        fireEvent.click(screen.getByTestId('dock-quick-claim-btn'));
        fireEvent.click(screen.getByTestId('dock-quick-autoequip-btn'));
        fireEvent.click(screen.getByTestId('dock-quick-sanity-btn'));

        // Assert
        expect(quickActionMock).toHaveBeenCalledWith('claim_tributes');
        expect(quickActionMock).toHaveBeenCalledWith('auto_equip');
        expect(quickActionMock).toHaveBeenCalledWith('quick_sanity');
    });

    it('deve disparar onToggleAria ao clicar no botão de guia da Aria', () => {
        // Arrange
        const toggleAriaMock = vi.fn();
        render(
            <GlobalDock
                onOpenModal={vi.fn()}
                isAriaOpen={false}
                onToggleAria={toggleAriaMock}
            />
        );

        // Act
        fireEvent.click(screen.getByTestId('dock-btn-aria'));

        // Assert
        expect(toggleAriaMock).toHaveBeenCalledWith(true);
    });
});

describe('GlobalDock badge helpers (AAA Pattern)', () => {
    it('resolveBadgeValue deve normalizar booleanos, números e valores inválidos', () => {
        // Arrange & Act & Assert
        expect(resolveBadgeValue(true)).toEqual({ active: true, count: null });
        expect(resolveBadgeValue(false)).toEqual({ active: false, count: null });
        expect(resolveBadgeValue(4.8)).toEqual({ active: true, count: 4 });
        expect(resolveBadgeValue(0)).toEqual({ active: false, count: null });
        expect(resolveBadgeValue(-3)).toEqual({ active: false, count: null });
        expect(resolveBadgeValue(Number.POSITIVE_INFINITY)).toEqual({ active: false, count: null });
        expect(resolveBadgeValue(undefined)).toEqual({ active: false, count: null });
    });

    it('getItemBadge deve priorizar maior valor numérico entre aliases', () => {
        // Arrange
        const item = { badgeKeys: ['galaxy', 'fleet'], alertActive: false };

        // Act
        const badge = getItemBadge(item, { galaxy: true, fleet: 5 });

        // Assert
        expect(badge).toEqual({ active: true, count: 5 });
    });

    it('getAxisBadgeSummary deve somar badges numéricos dos itens e da chave direta do eixo', () => {
        // Arrange
        const axis = {
            id: 'empire' as const,
            items: [
                {
                    id: 'a',
                    modalKey: 'a',
                    label: 'A',
                    testId: 'a',
                    title: 'A',
                    icon: null,
                    badgeKeys: ['industry'],
                    activeClassName: '',
                },
                {
                    id: 'b',
                    modalKey: 'b',
                    label: 'B',
                    testId: 'b',
                    title: 'B',
                    icon: null,
                    badgeKeys: ['market'],
                    activeClassName: '',
                },
            ],
        };

        // Act
        const summary = getAxisBadgeSummary(axis, { empire: 1, industry: 2, market: 4 });

        // Assert
        expect(summary).toEqual({ active: true, count: 7 });
    });
});
