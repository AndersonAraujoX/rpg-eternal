import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useState } from 'react';
import { useGame } from '../../hooks/useGame';
import { useWorldBoss } from '../../hooks/useWorldBoss';
import { SIEGE_SHIELD_DURATION_MS, SIEGE_SHIELD_ITEM } from '../../engine/worldBoss';
import type { GameStats } from '../../engine/types';
import type { IndustryState } from '../../engine/industry';

describe('Escudos de Cerco no World Boss', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.useFakeTimers();
        vi.spyOn(Math, 'random').mockReturnValue(0.5); // sem crítico
    });
    afterEach(() => {
        vi.restoreAllMocks();
        vi.useRealTimers();
    });

    const setup = () => renderHook(() => useWorldBoss(1000, { bossKills: 0 } as GameStats, vi.fn(), vi.fn()));

    it('dá +15% no ataque manual e no dano passivo, e acaba depois de 60s', () => {
        const { result } = setup();
        const hit = (dmg?: number) => {
            const before = result.current.personalDamage;
            act(() => result.current.attackWorldBoss(dmg));
            return result.current.personalDamage - before;
        };

        expect(hit()).toBe(1000);
        act(() => { expect(result.current.activateSiegeShield(1)).toBe(true); });
        expect(hit()).toBe(1150);
        expect(hit(200)).toBe(230);
        act(() => { vi.advanceTimersByTime(SIEGE_SHIELD_DURATION_MS); });
        expect(hit()).toBe(1000);
    });

    it('não gasta sem estoque, com bônus já ligado ou com o chefe morto', () => {
        const { result } = setup();
        act(() => {
            expect(result.current.activateSiegeShield(0)).toBe(false);
            expect(result.current.activateSiegeShield(5)).toBe(true);
            expect(result.current.activateSiegeShield(5)).toBe(false);
        });
        act(() => { vi.advanceTimersByTime(SIEGE_SHIELD_DURATION_MS); });
        act(() => result.current.setWorldBoss(b => (b ? { ...b, isDead: true } : b)));
        act(() => { expect(result.current.activateSiegeShield(5)).toBe(false); });
    });

    it('no jogo, só atacar gasta o item: um por minuto, nunca por abrir a tela', () => {
        const { result } = renderHook(() => {
            const [industry, setIndustry] = useState({ inventory: { [SIEGE_SHIELD_ITEM]: 3 } } as unknown as IndustryState);
            return { game: useGame(industry.inventory, setIndustry, true), stock: industry.inventory[SIEGE_SHIELD_ITEM] };
        });
        act(() => { vi.advanceTimersByTime(5000); });
        expect(result.current.stock).toBe(3);

        act(() => { result.current.game.actions.attackWorldBoss(); result.current.game.actions.attackWorldBoss(); });
        act(() => { result.current.game.actions.attackWorldBoss(); });
        expect(result.current.stock).toBe(2);

        act(() => { vi.advanceTimersByTime(SIEGE_SHIELD_DURATION_MS); });
        act(() => { result.current.game.actions.attackWorldBoss(); });
        expect(result.current.stock).toBe(1);
    });
});
