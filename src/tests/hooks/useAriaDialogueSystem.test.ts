import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
    ARIA_DIALOGUE_STORAGE_KEY,
    useAriaDialogueSystem,
    type AriaDialogueStorage
} from '../../hooks/useAriaDialogueSystem';

const createMemoryStorage = (initial?: Record<string, string>): AriaDialogueStorage & { data: Record<string, string> } => {
    const data: Record<string, string> = { ...(initial ?? {}) };
    return {
        data,
        getItem: vi.fn((key: string) => (key in data ? data[key] : null)),
        setItem: vi.fn((key: string, value: string) => {
            data[key] = value;
        })
    };
};

describe('useAriaDialogueSystem (AAA)', () => {
    it('deve disparar cena de introdução na 1ª visita e persistir visitedSystems', () => {
        // Arrange
        const storage = createMemoryStorage();
        let now = 1_000_000;
        const { result } = renderHook(() =>
            useAriaDialogueSystem({ storage, now: () => now })
        );

        // Act
        act(() => {
            result.current.notifySystemOpen('town', { buildings: [] });
        });

        // Assert
        expect(result.current.activeSystemScene?.id).toBe('intro_town');
        expect(result.current.visitedSystems).toContain('town');
        expect(JSON.parse(storage.data[ARIA_DIALOGUE_STORAGE_KEY]).visitedSystems).toContain('town');
    });

    it('deve respeitar cooldown em revisitas e disparar quando cooldown expirar', () => {
        // Arrange
        const storage = createMemoryStorage();
        let now = 1_000_000;
        const { result } = renderHook(() =>
            useAriaDialogueSystem({
                storage,
                now: () => now,
                cooldownGlobalMs: 50_000,
                cooldownPerSystemMs: 100_000
            })
        );

        // Act: 1ª visita e dispensa
        act(() => {
            result.current.notifySystemOpen('market', { marketTrend: { type: 'boom' } });
            result.current.dismissSystemScene();
        });
        expect(result.current.activeSystemScene).toBeNull();

        // Act: revisita dentro do cooldown
        now += 30_000;
        act(() => {
            result.current.notifySystemOpen('market', { marketTrend: { type: 'boom' } });
        });
        expect(result.current.activeSystemScene).toBeNull();

        // Act: revisita após cooldown global e por sistema expirarem
        now += 80_000;
        act(() => {
            result.current.notifySystemOpen('market', { marketTrend: { type: 'boom' } });
        });

        // Assert
        expect(result.current.activeSystemScene?.id).toBe('ctx_market_boom');
    });

    it('deve manter notifySystemOpen estável entre renders, para a dica não voltar com a tela aberta', () => {
        const storage = createMemoryStorage();
        const { result, rerender } = renderHook(() => useAriaDialogueSystem({ storage }));
        const first = result.current.notifySystemOpen;

        rerender();
        act(() => { result.current.notifySystemOpen('town', { buildings: [] }); });

        expect(result.current.notifySystemOpen).toBe(first);
    });

    it('deve silenciar dicas de sistema e limpar cena ativa ao alternar muteSystemTips', () => {
        // Arrange
        const storage = createMemoryStorage();
        const { result } = renderHook(() =>
            useAriaDialogueSystem({ storage, now: () => 500_000 })
        );

        act(() => {
            result.current.notifySystemOpen('forge', {});
        });
        expect(result.current.activeSystemScene?.id).toBe('intro_forge');

        // Act: silencia
        act(() => {
            result.current.toggleMuteSystemTips();
        });

        // Assert
        expect(result.current.muteSystemTips).toBe(true);
        expect(result.current.activeSystemScene).toBeNull();

        // Act: tenta abrir novo sistema silenciado
        act(() => {
            result.current.notifySystemOpen('tavern', {});
        });
        expect(result.current.activeSystemScene).toBeNull();
        expect(result.current.visitedSystems).toContain('tavern');
    });

    it('deve fazer fallback limpo quando storage contém JSON corrompido e ignorar systemId null', () => {
        // Arrange
        const storage = createMemoryStorage({ [ARIA_DIALOGUE_STORAGE_KEY]: '{invalid-json' });
        const { result } = renderHook(() =>
            useAriaDialogueSystem({ storage, now: () => 10_000 })
        );

        // Act
        act(() => {
            result.current.notifySystemOpen(null, {});
        });

        // Assert
        expect(result.current.visitedSystems).toEqual([]);
        expect(result.current.muteSystemTips).toBe(false);
        expect(result.current.activeSystemScene).toBeNull();
    });
});
