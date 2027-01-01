import React from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ShopModal } from '../../components/modals/ShopModal';
import { INITIAL_BOSS, INITIAL_TALENTS } from '../../engine/initialData';
import { hydrateTalents, planTalentPurchase } from '../../engine/soulTalents';
import type { GameActions } from '../../engine/types';
import { useGame } from '../../hooks/useGame';

const [sharpness] = INITIAL_TALENTS; // custo 10, ×1,5

describe('Loja de Talentos de Alma', () => {
    beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
    afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

    it('jogo novo e save com a lista vazia têm todos os talentos', () => {
        expect(renderHook(() => useGame()).result.current.talents).toEqual(INITIAL_TALENTS);
        localStorage.setItem('rpg_eternal_save_v6', JSON.stringify({ talents: [], souls: 5, lastSaveTime: Date.now() }));
        expect(renderHook(() => useGame()).result.current.talents).toEqual(INITIAL_TALENTS);
    });

    it('mantém nível e custo já comprados', () => {
        const talents = hydrateTalents([{ ...sharpness, level: 3, cost: 33 }]);
        expect(talents).toHaveLength(INITIAL_TALENTS.length);
        expect(talents[0]).toMatchObject({ id: sharpness.id, level: 3, cost: 33 });
        expect(hydrateTalents(undefined)).toEqual(INITIAL_TALENTS);
    });

    it('x10 compra só o que as Almas pagam e respeita o nível máximo', () => {
        // 10 + 15 + 22 = 47; o próximo custaria 33
        expect(planTalentPurchase(sharpness, 10, 50)).toEqual({ levels: 3, total: 47, nextCost: 33 });
        expect(planTalentPurchase(sharpness, 1, 9).levels).toBe(0);
        expect(planTalentPurchase({ ...sharpness, level: sharpness.maxLevel - 1 }, 100, 1e9).levels).toBe(1);
    });

    it('a compra em lote cobra o custo somado', () => {
        localStorage.setItem('rpg_eternal_save_v6', JSON.stringify({ souls: 50, lastSaveTime: Date.now() }));
        const { result } = renderHook(() => useGame());
        act(() => { result.current.actions.buyTalent(sharpness.id, 10); });
        expect(result.current.souls).toBe(3);
        expect(result.current.talents[0]).toMatchObject({ level: 3, cost: 33 });
    });

    it('o botão mostra os níveis e o custo reais', () => {
        const buyTalent = vi.fn();
        render(<ShopModal isOpen onClose={vi.fn()} souls={50} talents={[sharpness]} boss={INITIAL_BOSS} actions={{ buyTalent } as unknown as GameActions} />);
        fireEvent.click(screen.getByText('x10'));
        fireEvent.click(screen.getByRole('button', { name: 'Melhorar +3 (47 Almas)' }));
        expect(buyTalent).toHaveBeenCalledWith(sharpness.id, 10);
    });
});
