import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { OngoingPanel } from '../../components/OngoingPanel';

describe('OngoingPanel', () => {
    it('não ocupa a tela sem nada em andamento', () => {
        const { container } = render(<OngoingPanel board={{ alerts: [], ready: [], running: [] }} width={300} onOpen={vi.fn()} />);
        expect(container.innerHTML).toBe('');
    });

    it('mostra só as seções com itens e abre a tela da linha clicada', () => {
        const onOpen = vi.fn();
        render(<OngoingPanel width={300} onOpen={onOpen} board={{
            alerts: [],
            ready: [{ id: 'g', label: 'Jardim', detail: '1 canteiro para colher', target: 'garden' }],
            running: [{ id: 'e', label: 'Patrulha', remainingMs: 65_000, progress: 50, target: 'expeditions' }]
        }} />);
        expect(screen.queryByText('Alertas')).toBeNull();
        expect(screen.getByText('1:05')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: /Jardim/ }));
        fireEvent.click(screen.getByRole('button', { name: /Patrulha/ }));
        expect(onOpen.mock.calls).toEqual([['garden'], ['expeditions']]);
    });
});
