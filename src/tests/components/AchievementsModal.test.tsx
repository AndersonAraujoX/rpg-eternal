import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AchievementsModal } from '../../components/modals/AchievementsModal';
import { INITIAL_GAME_STATS } from '../../engine/initialData';
import { TITLES_CATALOG } from '../../engine/titles';

describe('AchievementsModal / Salão dos Títulos (AAA)', () => {
    it('não deve renderizar nada quando isOpen=false', () => {
        // Arrange & Act
        const { container } = render(
            <AchievementsModal
                isOpen={false}
                onClose={vi.fn()}
                achievements={TITLES_CATALOG}
                stats={INITIAL_GAME_STATS}
            />
        );

        // Assert
        expect(container.firstChild).toBeNull();
    });

    it('deve exibir Salão dos Títulos, patente atual, poder e filtrar conquistados/pendentes', () => {
        // Arrange
        const titles = TITLES_CATALOG.map((t, i) => ({ ...t, isUnlocked: i < 3 }));
        const stats = { ...INITIAL_GAME_STATS, ascensions: 2 };

        render(
            <AchievementsModal
                isOpen={true}
                onClose={vi.fn()}
                achievements={titles}
                stats={stats}
            />
        );

        // Assert cabeçalho e patente
        expect(screen.getByText('SALÃO DOS TÍTULOS')).toBeTruthy();
        expect(screen.getByTestId('titles-current-rank').textContent).toContain('Aventureiro Reconhecido');
        expect(Number(screen.getByTestId('titles-power-rating').textContent?.replace(/\D/g, ''))).toBeGreaterThan(0);

        // Act: filtrar apenas conquistados
        fireEvent.click(screen.getByTestId('titles-filter-unlocked'));
        expect(screen.getByTestId('title-card-k1')).toBeTruthy();
        expect(screen.queryByTestId('title-card-a2')).toBeNull();

        // Act: filtrar apenas pendentes
        fireEvent.click(screen.getByTestId('titles-filter-locked'));
        expect(screen.queryByTestId('title-card-k1')).toBeNull();
        expect(screen.getByTestId('title-card-a2').textContent).toContain('2 / 5');
    });

    it('deve exibir mensagem amigável quando lista de títulos estiver vazia', () => {
        // Arrange & Act
        render(
            <AchievementsModal
                isOpen={true}
                onClose={vi.fn()}
                achievements={[]}
                stats={INITIAL_GAME_STATS}
            />
        );

        // Assert
        expect(screen.getByText('Nenhum título encontrado neste filtro.')).toBeTruthy();
    });

    it('deve filtrar títulos por categoria (ex.: M.E.G. e Indústria)', () => {
        // Arrange
        render(
            <AchievementsModal
                isOpen={true}
                onClose={vi.fn()}
                achievements={TITLES_CATALOG}
                stats={{ ...INITIAL_GAME_STATS, megFloor: 20, industryMachines: 3 }}
            />
        );

        // Act: filtrar por M.E.G.
        fireEvent.click(screen.getByTestId('titles-cat-meg'));

        // Assert
        expect(screen.getByTestId('title-card-meg4')).toBeTruthy();
        expect(screen.queryByTestId('title-card-k1')).toBeNull();
        expect(screen.queryByTestId('title-card-ind1')).toBeNull();

        // Act: filtrar por Indústria
        fireEvent.click(screen.getByTestId('titles-cat-industry'));

        // Assert
        expect(screen.getByTestId('title-card-ind2')).toBeTruthy();
        expect(screen.queryByTestId('title-card-meg4')).toBeNull();
    });
});
