import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { LeaderboardModal } from '../../components/modals/LeaderboardModal';
import { calculateCombatPower } from '../../engine/powerCalculator';
import type { WorldRankParticipant } from '../../engine/worldRank';

const sampleEntries: WorldRankParticipant[] = [
    { id: 'b1', name: 'RivalOuro', avatar: 'A', power: 30_000, towerFloor: 12, level: 25, guild: 'Ordem' },
    { id: 'b2', name: 'RivalPrata', avatar: 'B', power: 4_000, towerFloor: 40, level: 55, guild: 'Vanguard' }
];

describe('LeaderboardModal', () => {
    it('exibe liga, divisão, bônus passivos e próximo rival', () => {
        // Arrange
        render(
            <LeaderboardModal
                isOpen
                onClose={vi.fn()}
                entries={sampleEntries}
                currentPower={20_000}
                playerTowerFloor={18}
                playerLevel={30}
            />
        );

        // Assert
        expect(screen.getByTestId('player-league-badge')).toHaveTextContent(/Ouro/);
        expect(screen.getByText('+12% Dano')).toBeInTheDocument();
        expect(screen.getAllByText(/RivalOuro/).length).toBeGreaterThanOrEqual(2);
    });

    it('alterna entre abas Poder, Torre e Nível e filtra por Minha Liga', () => {
        // Arrange
        render(
            <LeaderboardModal
                isOpen
                onClose={vi.fn()}
                entries={sampleEntries}
                currentPower={20_000}
                playerTowerFloor={18}
                playerLevel={30}
            />
        );

        // Act: filtrar minha liga (Ouro)
        fireEvent.click(screen.getByTestId('rank-filter-league'));

        // Assert: RivalPrata (liga Prata) fica oculto
        expect(screen.queryByTestId('rank-row-b2')).toBeNull();
        expect(screen.getByTestId('rank-row-b1')).toBeInTheDocument();

        // Act: desfiltrar e ir para Torre
        fireEvent.click(screen.getByTestId('rank-filter-league'));
        fireEvent.click(screen.getByTestId('rank-tab-tower'));

        // Assert
        expect(screen.getByTestId('rank-row-b2')).toHaveTextContent(/Andar 40/);

        // Act: ir para Nível
        fireEvent.click(screen.getByTestId('rank-tab-level'));

        // Assert
        expect(screen.getByTestId('rank-row-b2')).toHaveTextContent(/Nv\. 55/);
    });

    it('expande e exibe o detalhamento dos 5 pilares de poder', () => {
        // Arrange
        const report = calculateCombatPower({
            heroes: [{
                id: 'h1',
                stats: { hp: 500, maxHp: 500, mp: 100, maxMp: 100, attack: 100, defense: 40, speed: 20, magic: 30 }
            }],
            equippedRelics: ['r1']
        });

        render(
            <LeaderboardModal
                isOpen
                onClose={vi.fn()}
                entries={sampleEntries}
                currentPower={report.totalPower}
                combatPowerReport={report}
            />
        );

        // Act
        expect(screen.queryByTestId('power-breakdown-panel')).toBeNull();
        fireEvent.click(screen.getByTestId('toggle-power-breakdown'));

        // Assert
        const panel = screen.getByTestId('power-breakdown-panel');
        expect(panel).toBeInTheDocument();
        expect(panel).toHaveTextContent(/Ofensiva/);
        expect(panel).toHaveTextContent(/Sobrevivência/);
        expect(panel).toHaveTextContent(/Crítico & Velocidade/);
        expect(panel).toHaveTextContent(/Pets de Combate/);
        expect(panel).toHaveTextContent(/Relíquias & Multiplicadores/);
    });
});
