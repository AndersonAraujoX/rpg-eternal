import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ClassMasteryModal } from '../../../components/modals/ClassMasteryModal';
import { INITIAL_CLASS_MASTERY, INITIAL_HEROES } from '../../../engine/initialData';
import type { ClassMastery } from '../../../engine/types';

const roster = INITIAL_HEROES.map(h => ({ ...h, unlocked: h.class === 'Warrior' || h.class === 'Mage' }));

const setup = (mastery: Record<string, ClassMastery> = INITIAL_CLASS_MASTERY, heroes = roster) => {
    const onBuyTalent = vi.fn();
    const onClose = vi.fn();
    render(<ClassMasteryModal isOpen onClose={onClose} classMastery={mastery} heroes={heroes} onBuyTalent={onBuyTalent} />);
    return { onBuyTalent, onClose };
};
const warrior = (over: Partial<ClassMastery>) => ({ ...INITIAL_CLASS_MASTERY, Warrior: { ...INITIAL_CLASS_MASTERY.Warrior, ...over } });

describe('ClassMasteryModal', () => {
    it('sem pontos, os talentos ficam travados e dizem o que falta', () => {
        const { onBuyTalent } = setup();
        const button = screen.getByRole('button', { name: 'Desbloquear Vigor do Veterano' });
        expect(button).toBeDisabled();
        expect(button).toHaveTextContent('Falta 1 ponto');
        fireEvent.click(button);
        expect(onBuyTalent).not.toHaveBeenCalled();
    });

    it('com ponto, compra o talento da classe certa', () => {
        const { onBuyTalent } = setup(warrior({ points: 1 }));
        fireEvent.click(screen.getByRole('button', { name: 'Desbloquear Vigor do Veterano' }));
        expect(onBuyTalent).toHaveBeenCalledWith('Warrior', 'war_hp');
        expect(screen.getByRole('button', { name: 'Desbloquear Poder Arcano' })).toBeDisabled();
    });

    it('talento comprado aparece ativo, sem botão', () => {
        setup(warrior({ unlockedTalents: ['war_hp'] }));
        expect(screen.queryByRole('button', { name: 'Desbloquear Vigor do Veterano' })).toBeNull();
        expect(screen.getByText('Ativo')).toBeInTheDocument();
    });

    it('herói evoluído aparece na classe original', () => {
        setup(INITIAL_CLASS_MASTERY, [{ ...INITIAL_HEROES[0], unlocked: true, class: 'Warlord' as never }]);
        expect(screen.getByRole('region', { name: 'Maestria de Warrior' })).toHaveTextContent(INITIAL_HEROES[0].name);
    });

    it('mostra só classes com herói ou progresso, com as que têm ponto primeiro, e fecha', () => {
        const { onClose } = setup({
            ...INITIAL_CLASS_MASTERY,
            Warrior: { ...INITIAL_CLASS_MASTERY.Warrior, level: 9 },
            Rogue: { ...INITIAL_CLASS_MASTERY.Rogue, level: 4, points: 3 }
        }, []);
        expect(screen.getAllByRole('region').map(r => r.getAttribute('aria-label'))).toEqual(['Maestria de Rogue', 'Maestria de Warrior']);
        fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
        expect(onClose).toHaveBeenCalled();
    });
});
