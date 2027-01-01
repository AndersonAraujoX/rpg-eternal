import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { PortalResetModal } from '../../components/modals/PortalResetModal';
import { INITIAL_BUILDINGS } from '../../data/buildings';
import { INITIAL_HEROES } from '../../engine/initialData';

describe('PortalResetModal melhorias (AAA)', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('deve exibir checklist Mantém vs Reinicia e marcos de Ascensão', () => {
        // Arrange & Act
        render(
            <PortalResetModal
                isOpen
                soulsGained={50}
                currentSouls={100}
                voidAscensions={1}
                onConfirm={vi.fn()}
                onCancel={vi.fn()}
            />
        );

        // Assert
        expect(screen.getByTestId('portal-reset-checklist')).toBeInTheDocument();
        expect(screen.getByText('Você mantém')).toBeInTheDocument();
        expect(screen.getByText('Reinicia')).toBeInTheDocument();
        expect(screen.getByText(/\+50% sobre suas Almas atuais/)).toBeInTheDocument();
        expect(screen.getByText('Ascensão 1')).toBeInTheDocument();
    });

    it('não oferece vaga para Indústria e M.E.G., que já são mantidas', () => {
        const byId = (id: string) => ({ ...INITIAL_BUILDINGS.find(b => b.id === id)!, level: 1 });
        render(
            <PortalResetModal
                isOpen
                hasRealityAnchor
                buildings={['industry', 'backrooms_manager', 'barracks'].map(byId)}
                onConfirm={vi.fn()}
                onCancel={vi.fn()}
            />
        );
        fireEvent.click(screen.getByText(/^Prédios \(/));

        expect(screen.getByText(/Quartel \(Lv1\)/)).toBeInTheDocument();
        expect(screen.queryByText(/Indústria \(Lv/)).toBeNull();
        expect(screen.queryByText(/Posto Avançado M\.E\.G\. \(Lv/)).toBeNull();
    });

    it('avisa quais prédios voltam ao início e quais continuam, conforme a escolha', () => {
        const byId = (id: string, level: number) => ({ ...INITIAL_BUILDINGS.find(b => b.id === id)!, level });
        const props = {
            isOpen: true, hasRealityAnchor: true, onConfirm: vi.fn(), onCancel: vi.fn(),
            buildings: [byId('industry', 4), byId('barracks', 5), byId('market_hall', 2), byId('library', 1), byId('town_hall', 0)]
        };
        const { rerender } = render(<PortalResetModal {...props} soulsGained={40} />);
        const notice = () => screen.getByTestId('portal-town-notice').textContent;

        expect(notice()).toContain('Voltam ao início: Quartel Nv. 5, Mercado Central Nv. 2.');
        expect(notice()).toContain('Continuam de pé: Indústria Nv. 4.');

        fireEvent.click(screen.getByText(/^Prédios \(/));
        fireEvent.click(screen.getByText(/Quartel \(Lv5\)/));
        expect(notice()).toContain('Voltam ao início: Mercado Central Nv. 2.');
        expect(notice()).toContain('Continuam de pé: Indústria Nv. 4, Quartel Nv. 5.');

        // Ascensões não dão Almas nem derrubam a Vila
        rerender(<PortalResetModal {...props} />);
        expect(screen.queryByTestId('portal-town-notice')).toBeNull();
    });

    it('deve permitir preservar Prédios + Herói juntos quando Ascensão >= 1', () => {
        // Arrange
        const onConfirm = vi.fn();
        const buildings = [{ ...INITIAL_BUILDINGS[0], level: 3 }];
        const heroes = [{ ...INITIAL_HEROES[0], unlocked: true, level: 12 }];

        render(
            <PortalResetModal
                isOpen
                voidAscensions={1}
                hasRealityAnchor
                extraBuildingSlots={1}
                buildings={buildings}
                heroes={heroes}
                onConfirm={onConfirm}
                onCancel={vi.fn()}
            />
        );

        // Act
        fireEvent.click(screen.getByTestId('portal-preserve-both'));
        fireEvent.click(screen.getByText(new RegExp(buildings[0].name)));
        fireEvent.click(screen.getByText(new RegExp(heroes[0].name)));
        fireEvent.click(screen.getByText('Atravessar Portal'));
        act(() => {
            vi.advanceTimersByTime(3000);
        });

        // Assert
        expect(onConfirm).toHaveBeenCalledWith([buildings[0].id], heroes[0].id, undefined);
    });

    it('deve tocar e parar a voz do portal pelo botão e respeitar isSoundOn={false}', () => {
        // Arrange
        let onSpeaking: ((speaking: boolean) => void) | undefined;
        const voicePlayer = {
            setOnSpeakingChange: vi.fn((cb) => { onSpeaking = cb; }),
            playCue: vi.fn(() => {
                onSpeaking?.(true);
                return true;
            }),
            stop: vi.fn(() => {
                onSpeaking?.(false);
            }),
        };

        const { rerender } = render(
            <PortalResetModal
                isOpen
                kind="rebirth"
                isSoundOn={true}
                voicePlayer={voicePlayer}
                onConfirm={vi.fn()}
                onCancel={vi.fn()}
            />
        );

        const voiceBtn = screen.getByTestId('portal-voice-btn');

        // Act: start & stop voice
        fireEvent.click(voiceBtn);
        expect(voicePlayer.playCue).toHaveBeenCalledWith('rebirth');
        expect(voiceBtn).toHaveTextContent('Parar');

        fireEvent.click(voiceBtn);
        expect(voicePlayer.stop).toHaveBeenCalled();
        expect(voiceBtn).toHaveTextContent('Ouvir Voz do Portal');

        // Assert muted state disables button and suppresses playback on confirm
        voicePlayer.playCue.mockClear();
        rerender(
            <PortalResetModal
                isOpen
                kind="rebirth"
                isSoundOn={false}
                voicePlayer={voicePlayer}
                onConfirm={vi.fn()}
                onCancel={vi.fn()}
            />
        );
        expect(screen.getByTestId('portal-voice-btn')).toBeDisabled();
        fireEvent.click(screen.getByText('Atravessar Portal'));
        expect(voicePlayer.playCue).not.toHaveBeenCalled();
    });
});
