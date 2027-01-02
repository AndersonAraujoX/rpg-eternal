import React from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StarterBlessingCard } from '../../components/StarterBlessingCard';
import { INITIAL_BOSS, INITIAL_HEROES } from '../../engine/initialData';
import { useGame } from '../../hooks/useGame';

const SAVE = 'rpg_eternal_save_v6';
const loadGame = (floor: number, extra: object = {}) => {
    localStorage.setItem(SAVE, JSON.stringify({
        boss: { ...INITIAL_BOSS, level: 50 }, gold: 100, souls: 0, items: [], heroes: INITIAL_HEROES,
        tower: { floor, maxFloor: Math.max(floor, 40), active: false }, lastSaveTime: Date.now(), ...extra
    }));
    return renderHook(() => useGame());
};

describe('Bênção Inicial no jogo', () => {
    beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
    afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); localStorage.clear(); });

    it('save antigo acima do Andar 5 recebe a oferta e trava a primeira escolha', () => {
        const { result } = loadGame(30);
        expect(result.current.starterBlessing).toMatchObject({ id: null, isOffered: true });

        act(() => {
            result.current.starterBlessing.choose('merchant_purse');
            result.current.starterBlessing.choose('swift_blade');
        });

        expect(result.current.starterBlessing).toMatchObject({ id: 'merchant_purse', isOffered: false });
    });

    it('antes do Andar 5 não oferece nem aceita', () => {
        const { result } = loadGame(4);

        act(() => { result.current.starterBlessing.choose('swift_blade'); });

        expect(result.current.starterBlessing).toMatchObject({ id: null, isOffered: false });
    });

    it('a escolha é gravada e volta ao reabrir o jogo', () => {
        const first = loadGame(6);
        act(() => { first.result.current.starterBlessing.choose('arcane_focus'); });
        act(() => { vi.advanceTimersByTime(60_000); });
        first.unmount();

        const saved = JSON.parse(localStorage.getItem(SAVE)!);
        const again = renderHook(() => useGame());

        expect(saved.starterBlessing).toBe('arcane_focus');
        expect(again.result.current.starterBlessing).toMatchObject({ id: 'arcane_focus', isOffered: false });
    });

    it('o combate real usa os três bônus', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.99);
        const fight = (starterBlessing?: string) => {
            const { result, unmount } = loadGame(6, {
                starterBlessing, boss: { ...INITIAL_BOSS, level: 50, stats: { ...INITIAL_BOSS.stats, hp: 1, maxHp: 1 } }
            });
            act(() => { vi.advanceTimersByTime(1000); });
            act(() => { vi.advanceTimersByTime(1000); });
            const gold = result.current.gameStats.totalGoldEarned ?? 0;
            act(() => { vi.advanceTimersByTime(3000); });
            const seen = { gold, charge: result.current.ultimateCharge, share: result.current.powerBreakdown.shares.find(s => s.id === 'blessing')?.share ?? 0 };
            unmount();
            return seen;
        };

        const none = fight();
        const [blade, purse, focus] = ['swift_blade', 'merchant_purse', 'arcane_focus'].map(fight);

        expect(none.gold).toBeGreaterThan(0);
        expect(purse.gold / none.gold).toBeCloseTo(1.25, 2);
        expect(none.charge).toBeGreaterThan(0);
        expect(focus.charge / none.charge).toBeCloseTo(1.3);
        expect(none.share).toBe(0);
        expect(blade.share).toBeGreaterThan(0);
    });

    it('Renascer encerra a bênção e só oferece outra no Andar 5', () => {
        const { result } = loadGame(30, { starterBlessing: 'swift_blade' });
        expect(result.current.starterBlessing.id).toBe('swift_blade');

        act(() => { result.current.actions.triggerRebirth(); });
        act(() => { result.current.portalConfig?.onConfirm(); });

        expect(result.current.tower.floor).toBe(1);
        expect(result.current.starterBlessing).toMatchObject({ id: null, isOffered: false });
    });
});

describe('StarterBlessingCard', () => {
    it('pede confirmação antes da escolha sem volta', () => {
        const onChoose = vi.fn();
        render(<StarterBlessingCard onChoose={onChoose} />);
        expect(screen.getByRole('button', { name: 'Selecione uma bênção' })).toBeDisabled();

        fireEvent.click(screen.getByRole('button', { name: /^Foco Arcano/ }));
        expect(onChoose).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: 'Escolher Foco Arcano' }));

        expect(onChoose).toHaveBeenCalledExactlyOnceWith('arcane_focus');
    });
});
