import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { LaplaceCampPanel } from '../../components/backrooms/LaplaceCampPanel';
import { createInitialLaplaceState } from '../../engine/megLaplace';
import { INITIAL_BACKROOMS_EXPLORERS } from '../../engine/backrooms';

describe('LaplaceCampPanel (AAA)', () => {
    it('deve exibir estado bloqueado abaixo do 20º andar', () => {
        // Arrange & Act
        render(
            <LaplaceCampPanel
                floor={12}
                dimensionalInstability={0}
                explorers={INITIAL_BACKROOMS_EXPLORERS}
                laplaceState={createInitialLaplaceState()}
                onRequestAid={vi.fn()}
                now={1_000}
            />
        );

        // Assert
        expect(screen.getByTestId('laplace-locked')).toBeInTheDocument();
        expect(screen.getByText(/Andar 12 \/ 20/)).toBeInTheDocument();
        expect(screen.queryByTestId('laplace-panel')).toBeNull();
    });

    it('deve exibir retrato de Laplace, 3 ajudas e acionar callback ao pedir ajuda', () => {
        // Arrange
        const onRequestAid = vi.fn();
        render(
            <LaplaceCampPanel
                floor={20}
                dimensionalInstability={15}
                explorers={INITIAL_BACKROOMS_EXPLORERS}
                laplaceState={createInitialLaplaceState()}
                onRequestAid={onRequestAid}
                now={1_000}
            />
        );

        // Act
        fireEvent.click(screen.getByTestId('laplace-aid-btn-rations'));
        fireEvent.click(screen.getByTestId('laplace-next-line'));

        // Assert
        expect(screen.getByTestId('laplace-panel')).toBeInTheDocument();
        expect(screen.getByAltText('Laplace')).toBeInTheDocument();
        expect(onRequestAid).toHaveBeenCalledWith('rations');
        expect(screen.getByTestId('laplace-aid-stabilize')).toBeInTheDocument();
        expect(screen.getByTestId('laplace-aid-chart_route')).toBeInTheDocument();
    });

    it('deve desabilitar botão e exibir contagem regressiva quando ajuda está em cooldown', () => {
        // Arrange
        const state = {
            cooldowns: { rations: 66_000, stabilize: 0, chart_route: 0 },
            helpCount: 1,
        };

        // Act
        render(
            <LaplaceCampPanel
                floor={25}
                dimensionalInstability={10}
                explorers={INITIAL_BACKROOMS_EXPLORERS}
                laplaceState={state}
                onRequestAid={vi.fn()}
                now={1_000}
            />
        );

        // Assert
        const btn = screen.getByTestId('laplace-aid-btn-rations') as HTMLButtonElement;
        expect(btn.disabled).toBe(true);
        expect(btn.textContent).toContain('01:05');
        expect((screen.getByTestId('laplace-aid-btn-stabilize') as HTMLButtonElement).disabled).toBe(false);
    });

    it('deve exibir bônus de ciência no 22º andar e trocar roupa/título para Diretor no 23º andar', () => {
        // Arrange
        const { rerender } = render(
            <LaplaceCampPanel
                floor={20}
                dimensionalInstability={10}
                explorers={INITIAL_BACKROOMS_EXPLORERS}
                laplaceState={createInitialLaplaceState()}
                onRequestAid={vi.fn()}
                now={1_000}
            />
        );
        const survivorSrc = (screen.getByAltText('Laplace') as HTMLImageElement).getAttribute('src');
        expect(screen.getByTestId('laplace-panel').getAttribute('data-laplace-stage')).toBe('survivor');
        expect(screen.queryByTestId('laplace-leadership-bonuses')).toBeNull();

        // Act: Andar 22 (Liderança & Ciência)
        rerender(
            <LaplaceCampPanel
                floor={22}
                dimensionalInstability={10}
                explorers={INITIAL_BACKROOMS_EXPLORERS}
                laplaceState={createInitialLaplaceState()}
                onRequestAid={vi.fn()}
                now={1_000}
            />
        );

        // Assert Andar 22
        expect(screen.getByTestId('laplace-panel').getAttribute('data-laplace-stage')).toBe('scientist');
        expect(screen.getByTestId('laplace-leadership-bonuses')).toBeInTheDocument();
        expect(screen.getByText('+15% Progresso de Andar')).toBeInTheDocument();

        // Act: Andar 23 (Diretor da M.E.G. com nova roupa)
        rerender(
            <LaplaceCampPanel
                floor={23}
                dimensionalInstability={10}
                explorers={INITIAL_BACKROOMS_EXPLORERS}
                laplaceState={createInitialLaplaceState()}
                onRequestAid={vi.fn()}
                now={1_000}
            />
        );

        // Assert Andar 23
        expect(screen.getByTestId('laplace-panel').getAttribute('data-laplace-stage')).toBe('director');
        expect(screen.getByText('Diretor Laplace')).toBeInTheDocument();
        expect(screen.getByText('+30% Progresso de Andar')).toBeInTheDocument();
        const directorSrc = (screen.getByAltText('Diretor Laplace') as HTMLImageElement).getAttribute('src');
        expect(directorSrc).toBeTruthy();
        expect(directorSrc).not.toBe(survivorSrc);
    });

    it('deve reagir ao humor da instabilidade e aos capítulos do Diário Científico da M.E.G.', () => {
        // Arrange
        render(
            <LaplaceCampPanel
                floor={23}
                dimensionalInstability={85}
                explorers={INITIAL_BACKROOMS_EXPLORERS}
                unlockedTechs={['superconductors_liminal']}
                laplaceState={createInitialLaplaceState()}
                onRequestAid={vi.fn()}
                now={1_000}
            />
        );

        // Assert humor inicial em alerta pela instabilidade
        expect(screen.getByTestId('laplace-panel').getAttribute('data-laplace-mood')).toBe('serious');
        expect(screen.getByTestId('laplace-mood-badge').textContent).toContain('Em Alerta');

        // Capítulo 3 ainda bloqueado sem liminal_beacons
        const lockedCh3 = screen.getByTestId('laplace-story-laplace_ch3_command') as HTMLButtonElement;
        expect(lockedCh3.disabled).toBe(true);

        // Act: abre capítulo 2 (superconductors_liminal -> humor surprised)
        fireEvent.click(screen.getByTestId('laplace-story-laplace_ch2_superconductors'));

        // Assert
        expect(screen.getByTestId('laplace-panel').getAttribute('data-laplace-mood')).toBe('surprised');
        expect(screen.getByTestId('laplace-mood-badge').textContent).toContain('Fascinado');
        expect(screen.getByTestId('laplace-dialogue-text').textContent).toContain('supercondutores');
    });

    it('deve aplicar tema automático pela era e permitir troca manual entre os estilos de Laplace', () => {
        // Arrange
        render(
            <LaplaceCampPanel
                floor={20}
                dimensionalInstability={10}
                explorers={INITIAL_BACKROOMS_EXPLORERS}
                laplaceState={createInitialLaplaceState()}
                onRequestAid={vi.fn()}
                now={1_000}
            />
        );

        const panel = screen.getByTestId('laplace-panel');
        const select = screen.getByTestId('laplace-theme-select');

        // Assert: Andar 20 -> Steampunk
        expect(panel).toHaveAttribute('data-laplace-theme', 'steampunk');

        // Act & Assert: troca manual
        fireEvent.change(select, { target: { value: 'cyberpunk' } });
        expect(panel).toHaveAttribute('data-laplace-theme', 'cyberpunk');

        fireEvent.change(select, { target: { value: 'cosmopunk' } });
        expect(panel).toHaveAttribute('data-laplace-theme', 'cosmopunk');
    });
});
