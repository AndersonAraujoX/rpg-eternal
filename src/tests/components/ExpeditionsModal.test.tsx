import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ExpeditionsModal } from '../../components/modals/ExpeditionsModal';
import type { Hero } from '../../engine/types';

const makeHero = (id: string, assignment: Hero['assignment'] = 'none'): Hero => ({
    id,
    name: `Hero ${id}`,
    class: 'warrior',
    level: 5,
    xp: 0,
    maxXp: 100,
    statPoints: 0,
    unlocked: true,
    assignment,
    isDead: false,
    fatigue: 0,
    maxFatigue: 100,
    insanity: 0,
    skills: [],
    stats: { hp: 100, maxHp: 100, mp: 10, maxMp: 10, attack: 15, defense: 10, magic: 5, speed: 10 },
    equipment: { weapon: null, armor: null, accessory: null },
    emoji: '⚔️',
    element: 'neutral',
} as Hero);

describe('ExpeditionsModal (AAA)', () => {
    it('renders nothing when isOpen is false', () => {
        // Arrange & Act
        const { container } = render(
            <ExpeditionsModal
                isOpen={false}
                onClose={vi.fn()}
                activeExpeditions={[]}
                heroes={[makeHero('h1')]}
                startExpedition={vi.fn()}
            />
        );

        // Assert
        expect(container.firstChild).toBeNull();
    });

    it('starts a field expedition with available heroes and shows M.E.G. guild speedup', () => {
        // Arrange
        const startExpedition = vi.fn();
        const startGuildExpedition = vi.fn();

        render(
            <ExpeditionsModal
                isOpen
                onClose={vi.fn()}
                activeExpeditions={[]}
                heroes={[makeHero('h1'), makeHero('h2')]}
                startExpedition={startExpedition}
                startGuildExpedition={startGuildExpedition}
                hasGuild
                guildExpeditionSpeedup={0.2}
            />
        );

        // Act
        const buttons = screen.getAllByRole('button', { name: /Enviar|Iniciar|Despachar/i });
        fireEvent.click(buttons[0]);

        // Assert
        expect(screen.getByText(/Bônus M\.E\.G\. ativo: -20% duração/i)).toBeInTheDocument();
        expect(startExpedition).toHaveBeenCalledTimes(1);
        expect(startExpedition.mock.calls[0][1]).toEqual(['h1', 'h2']);
    });

    it('calls startGuildExpedition when launching a guild expedition with guild unlocked', () => {
        // Arrange
        const startExpedition = vi.fn();
        const startGuildExpedition = vi.fn();

        render(
            <ExpeditionsModal
                isOpen
                onClose={vi.fn()}
                activeExpeditions={[]}
                heroes={[makeHero('h1')]}
                startExpedition={startExpedition}
                startGuildExpedition={startGuildExpedition}
                hasGuild
            />
        );

        // Act
        const guildSection = screen.getByLabelText('Expedições da Guilda');
        const guildButton = guildSection.querySelector('button:not(:disabled)') as HTMLButtonElement;
        expect(guildButton).toBeTruthy();
        fireEvent.click(guildButton);

        // Assert
        expect(startGuildExpedition).toHaveBeenCalledTimes(1);
        expect(startExpedition).not.toHaveBeenCalled();
    });
});
