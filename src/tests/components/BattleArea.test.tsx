import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { BattleArea } from '../../components/BattleArea';

describe('BattleArea Component', () => {
    const defaultProps = {
        boss: {
            id: 'boss-test',
            name: 'Hydra',
            emoji: '🐍',
            type: 'boss' as const,
            level: 91,
            isDead: false,
            element: 'neutral',
            stats: { hp: 500, maxHp: 1000, mp: 0, maxMp: 0, attack: 50, magic: 0, defense: 10, speed: 10 }
        },
        ultimateCharge: 45,
        actions: {
            manualAttack: vi.fn()
        },
        artifacts: [
            { id: 'a1', name: 'Crown', description: 'Test', emoji: '👑', bonus: 'test', unlocked: true, bonusType: 'xp', bonusValue: 1.0 }
        ],
        synergies: [],
        partyDps: 125000,
        partyPower: 350000,
        combatEvents: [],
        suggestions: []
    };

    it('renders boss details correctly', () => {
        render(<BattleArea {...defaultProps} />);
        
        // Check if boss emoji is present
        const bossEmoji = screen.getByText('🐍');
        expect(bossEmoji).toBeDefined();

        // Check if artifact emoji is present
        const artifactEmoji = screen.getByText('👑');
        expect(artifactEmoji).toBeDefined();

        // Check if DPS is displayed
        const dpsText = screen.getByText(/DPS: 125.0K/i);
        expect(dpsText).toBeDefined();
    });

    it('liga previsão, postura, Ultimate e rastro ao duelo', () => {
        const combat = {
            view: {
                hasClock: true, milestone: true, clockSeconds: 30, clockPercent: 50, killSeconds: 40, willWin: false, deficitPct: 34, teamMult: 0.5,
                shellLeft: 4, vulnerableLeft: 0, heavyHit: true, reaction: null
            },
            tactics: { stance: 'balanced' as const, autoUltimate: false },
            setStance: vi.fn(), setAutoUltimate: vi.fn(), releaseUltimate: vi.fn()
        };
        render(<BattleArea {...defaultProps} ultimateCharge={100} combat={combat} />);

        expect(screen.getByTestId('kill-forecast').textContent).toBe('Falta +34% DPS');
        expect(screen.getByTestId('element-penalty')).toBeTruthy();
        expect(screen.getByTestId('shell-status').textContent).toContain('CARAPAÇA');
        expect(screen.getByTestId('hp-trail').className).toContain('delay-300');

        fireEvent.click(screen.getByText('Quebrar Carapaça'));
        fireEvent.click(screen.getByRole('radio', { name: 'Agressiva' }));
        fireEvent.click(screen.getByRole('switch'));
        expect(combat.releaseUltimate).toHaveBeenCalledOnce();
        expect(combat.setStance).toHaveBeenCalledWith('aggressive');
        expect(combat.setAutoUltimate).toHaveBeenCalledWith(true);
    });
});
