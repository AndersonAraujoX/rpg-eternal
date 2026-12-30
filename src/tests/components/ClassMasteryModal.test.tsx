import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { ClassMasteryModal } from '../../components/modals/ClassMasteryModal';
import { CLASS_TALENTS } from '../../data/masteryData';
import type { Hero } from '../../engine/types';

const makeWarrior = (): Hero => ({
    id: 'h1',
    name: 'Aldric',
    class: 'Warrior',
    level: 20,
    unlocked: true,
    isDead: false,
    type: 'hero',
    stats: { hp: 100, maxHp: 100, mp: 10, maxMp: 10, attack: 10, defense: 10, speed: 10, magic: 5 }
} as Hero);

describe('ClassMasteryModal - Aperfeiçoamento Contínuo Automático', () => {
    it('exibe a faixa automática quando todos os 3 talentos estão ativos e há pontos sobrando', () => {
        // Arrange
        const allTalents = CLASS_TALENTS.Warrior.map(t => t.id);
        render(
            <ClassMasteryModal
                isOpen
                onClose={vi.fn()}
                heroes={[makeWarrior()]}
                classMastery={{
                    Warrior: { level: 27, xp: 100, maxXp: 1000, points: 21, unlockedTalents: allTalents }
                }}
                onBuyTalent={vi.fn()}
            />
        );

        // Assert
        const banner = screen.getByTestId('infinite-mastery-Warrior');
        expect(banner).toHaveTextContent(/Aperfeiçoamento Contínuo \(Automático\)/);
        expect(banner).toHaveTextContent(/\+42% Ataque\/Magia/);
        expect(banner).toHaveTextContent(/\+21% Vida/);
    });

    it('não exibe a faixa automática enquanto faltar talento para desbloquear', () => {
        // Arrange
        render(
            <ClassMasteryModal
                isOpen
                onClose={vi.fn()}
                heroes={[makeWarrior()]}
                classMastery={{
                    Warrior: { level: 5, xp: 0, maxXp: 100, points: 4, unlockedTalents: ['war_counter'] }
                }}
                onBuyTalent={vi.fn()}
            />
        );

        // Assert
        expect(screen.queryByTestId('infinite-mastery-Warrior')).toBeNull();
    });
});
