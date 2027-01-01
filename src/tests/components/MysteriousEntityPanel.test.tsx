import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MysteriousEntityPanel } from '../../components/MysteriousEntityPanel';
import mysteriousEntityImg from '../../assets/npc/mysterious_entity.webp';
import mysteriousEntitySpeakingImg from '../../assets/npc/mysterious_entity_speaking.webp';

describe('MysteriousEntityPanel (AAA)', () => {
    it('renders entity name, portrait, stage, ascension dialogue and next milestone at Asc 0', () => {
        // Arrange & Act
        render(<MysteriousEntityPanel ascensions={0} context="ascension" />);

        // Assert
        expect(screen.getByTestId('mysterious-entity-panel')).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Entidade Misteriosa' })).toBeInTheDocument();
        expect(screen.getByTestId('mysterious-entity-stage')).toHaveTextContent('Eco no Limiar');
        expect(screen.getByTestId('mysterious-entity-dialogue')).toHaveTextContent('Andar 100');
        expect(screen.getByTestId('mysterious-entity-next-seal')).toHaveTextContent('Asc. 1 — Preservação Dupla');
    });

    it('renders void context dialogue for Asc 3', () => {
        // Arrange & Act
        render(<MysteriousEntityPanel ascensions={3} context="void" />);

        // Assert
        expect(screen.getByTestId('mysterious-entity-stage')).toHaveTextContent('Arauto do Vazio');
        expect(screen.getByTestId('mysterious-entity-dialogue')).toHaveTextContent('Maré Astral');
        expect(screen.getByTestId('mysterious-entity-next-seal')).toHaveTextContent('Asc. 5 — Mestre das Doutrinas');
    });

    it('shows completed seals message at Asc 5 and above', () => {
        // Arrange & Act
        render(<MysteriousEntityPanel ascensions={6} context="void" />);

        // Assert
        expect(screen.getByTestId('mysterious-entity-stage')).toHaveTextContent('Testemunha do Núcleo');
        expect(screen.getByTestId('mysterious-entity-next-seal')).toHaveTextContent('Todos os selos de Ascensão foram despertados.');
    });

    it('handles negative or NaN ascensions gracefully', () => {
        // Arrange & Act
        render(<MysteriousEntityPanel ascensions={Number.NaN} />);

        // Assert
        expect(screen.getByTestId('mysterious-entity-stage')).toHaveTextContent('Eco no Limiar');
        expect(screen.getByText('Asc. 0')).toBeInTheDocument();
    });

    it('toggles speaking portrait animation and badge when playing and stopping voice', () => {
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

        // Act
        render(
            <MysteriousEntityPanel
                ascensions={0}
                context="ascension"
                isSoundOn={true}
                voicePlayer={voicePlayer}
            />
        );
        const panel = screen.getByTestId('mysterious-entity-panel');
        const portrait = screen.getByTestId('mysterious-entity-portrait') as HTMLImageElement;
        const btn = screen.getByTestId('mysterious-entity-voice-btn');

        expect(panel).toHaveAttribute('data-speaking', 'false');
        expect(portrait.getAttribute('src')).toBe(mysteriousEntityImg);

        fireEvent.click(btn);

        // Assert speaking state
        expect(voicePlayer.playCue).toHaveBeenCalledWith('threshold', 'ascension');
        expect(panel).toHaveAttribute('data-speaking', 'true');
        expect(screen.getByTestId('mysterious-entity-speaking-badge')).toHaveTextContent('Falando');
        expect(portrait.getAttribute('src')).toBe(mysteriousEntitySpeakingImg);
        expect(btn).toHaveTextContent('Parar');

        // Stop speaking
        act(() => {
            fireEvent.click(btn);
        });
        expect(voicePlayer.stop).toHaveBeenCalled();
        expect(panel).toHaveAttribute('data-speaking', 'false');
        expect(portrait.getAttribute('src')).toBe(mysteriousEntityImg);
    });

    it('disables voice button when isSoundOn is false', () => {
        // Arrange & Act
        render(<MysteriousEntityPanel ascensions={1} isSoundOn={false} />);

        // Assert
        expect(screen.getByTestId('mysterious-entity-voice-btn')).toBeDisabled();
    });
});
