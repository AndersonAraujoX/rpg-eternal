import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MysteriousEntityPanel } from '../../components/MysteriousEntityPanel';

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
});
