import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GalaxyMap } from '../../components/galaxy/GalaxyMap';
import { INITIAL_GALAXY } from '../../engine/galaxy';
import { INITIAL_SPACESHIP } from '../../engine/initialData';

const props = { spaceship: INITIAL_SPACESHIP, partyPower: 1e9, onConquer: vi.fn(), onExplore: vi.fn() };
const own = (...ids: string[]) => INITIAL_GALAXY.map(s => ({ ...s, isOwned: ids.includes(s.id) }));

describe('mapa estelar', () => {
    it('o círculo usa a mesma escala dos setores e cresce com o Motor', () => {
        const { rerender } = render(<GalaxyMap {...props} sectors={own()} />);
        expect(screen.getByTestId('jump-range').getAttribute('r')).toBe('25');
        expect(screen.getByRole('button', { name: /^Cinturão de Asteroides Alfa.*Pronto/ })).toBeTruthy();
        expect(screen.getByRole('button', { name: /^Sirius B, Estrela: Fora do alcance/ })).toBeTruthy();
        rerender(<GalaxyMap {...props} sectors={own()} spaceship={{ ...INITIAL_SPACESHIP, parts: { ...INITIAL_SPACESHIP.parts, engine: 2 } }} />);
        expect(screen.getByTestId('jump-range').getAttribute('r')).toBe('50');
        expect(screen.getByRole('button', { name: /^Sirius B, Estrela: Pronto/ })).toBeTruthy();
    });

    it('cada setor conquistado tem uma rota até a base', () => {
        render(<GalaxyMap {...props} sectors={own('g1', 'g2', 'g12')} />);
        expect(screen.getAllByTestId('sector-route')).toHaveLength(3);
    });

    it('o painel mostra o que falta e bloqueia a conquista', () => {
        const onConquer = vi.fn();
        render(<GalaxyMap {...props} onConquer={onConquer} partyPower={10} sectors={own()} />);
        fireEvent.click(screen.getByRole('button', { name: /^Ponto Ômega/ }));
        const panel = within(screen.getByRole('complementary'));
        expect(['range', 'shields', 'fuel', 'power'].map(id => panel.getByTestId(`requirement-${id}`).dataset.met)).toEqual(['false', 'false', 'true', 'false']);
        const button = panel.getByRole('button', { name: 'Falta: Alcance, Escudos, Poder' });
        fireEvent.click(button);
        expect(onConquer).not.toHaveBeenCalled();
    });

    it('depois da conquista o painel do setor se atualiza', () => {
        const onConquer = vi.fn();
        const { rerender } = render(<GalaxyMap {...props} onConquer={onConquer} sectors={own()} />);
        fireEvent.click(screen.getByRole('button', { name: /^Terra Nova/ }));
        fireEvent.click(screen.getByRole('button', { name: 'Iniciar conquista' }));
        expect(onConquer).toHaveBeenCalledWith(expect.objectContaining({ id: 'g1' }));
        rerender(<GalaxyMap {...props} sectors={own('g1')} />);
        expect(screen.getByRole('button', { name: 'Explorar de novo' })).toBeTruthy();
        expect(screen.queryByTestId('requirement-range')).toBeNull();
    });
});
