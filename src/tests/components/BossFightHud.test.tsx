import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BossFightHud, CombatControls, type BossFightHudProps, type CombatControlsProps } from '../../components/BossFightHud';
import type { BossFightView } from '../../engine/bossFight';

const view: BossFightView = {
    hasClock: true, milestone: false, clockSeconds: 32, clockPercent: 53, killSeconds: 18, shellLeft: 0, vulnerableLeft: 0, heavyHit: false, reaction: null
};

const show = (props: Partial<BossFightHudProps> = {}) => render(<BossFightHud view={view} element="fire" ultimateCharge={40} {...props} />);

const showControls = (props: Partial<CombatControlsProps> = {}) => {
    const handlers = { onStance: vi.fn(), onAutoUltimate: vi.fn(), onUltimate: vi.fn() };
    render(<CombatControls shellUp={false} tactics={{ stance: 'balanced', autoUltimate: true }} ultimateCharge={40} {...handlers} {...props} />);
    return handlers;
};

describe('BossFightHud', () => {
    it('mostra previsão, relógio e fraqueza', () => {
        show();
        const forecast = screen.getByTestId('kill-forecast');
        expect(forecast.textContent).toBe('Mata em 18s');
        expect(forecast.dataset.inTime).toBe('true');
        expect(screen.getByText(/Relógio: 32s/)).toBeTruthy();
        expect(screen.getByTestId('boss-weakness').textContent).toBe('Fraco contra: Água +50%');
    });

    it('avisa quando não dá tempo, também em texto', () => {
        show({ view: { ...view, killSeconds: 41 } });
        expect(screen.getByTestId('kill-forecast').textContent).toBe('Mata em 41s (não dá tempo)');
    });

    it('sem relógio mostra só a previsão', () => {
        show({ view: { ...view, hasClock: false, killSeconds: 600 }, element: 'neutral' });
        expect(screen.queryByText(/Relógio/)).toBeNull();
        expect(screen.getByTestId('kill-forecast').dataset.inTime).toBe('true');
        expect(screen.getByText('Sem fraqueza elemental')).toBeTruthy();
    });

    it('o botão do Ultimate só funciona carregado e no manual', () => {
        const { onUltimate } = showControls({ tactics: { stance: 'balanced', autoUltimate: false }, ultimateCharge: 100, shellUp: true });
        fireEvent.click(screen.getByText('Quebrar Carapaça'));
        expect(onUltimate).toHaveBeenCalledOnce();
    });

    it('no automático o botão fica desligado', () => {
        showControls({ ultimateCharge: 100 });
        expect((screen.getByTestId('release-ultimate') as HTMLButtonElement).disabled).toBe(true);
    });

    it('troca postura e modo do Ultimate', () => {
        const { onStance, onAutoUltimate } = showControls();
        fireEvent.click(screen.getByRole('radio', { name: 'Tática' }));
        expect(onStance).toHaveBeenCalledWith('tactical');
        fireEvent.click(screen.getByRole('switch'));
        expect(onAutoUltimate).toHaveBeenCalledWith(false);
    });

    it('avisa a Carapaça e a vulnerabilidade', () => {
        const { unmount } = show({ view: { ...view, shellLeft: 3.2 } });
        expect(screen.getByTestId('shell-status').textContent).toBe('CARAPAÇA 4s: metade do dano');
        unmount();
        show({ view: { ...view, vulnerableLeft: 8 } });
        expect(screen.getByTestId('shell-status').textContent).toBe('VULNERÁVEL 8s: dano em dobro');
    });

    it('destaca a reação e aguenta ainda não ter luta', () => {
        show({ view: { ...view, reaction: { id: 'r', text: 'Queimadura', value: 1500 } } });
        expect(screen.getByTestId('reaction-callout').textContent).toContain('Queimadura');
        show({ view: null });
    });
});
