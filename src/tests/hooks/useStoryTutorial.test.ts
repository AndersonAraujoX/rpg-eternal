import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useStoryTutorial } from '../../hooks/useStoryTutorial';

describe('useStoryTutorial hook (AAA)', () => {
    const createMocks = () => ({
        setGold: vi.fn(),
        setSouls: vi.fn(),
        setBackroomsResources: vi.fn(),
        addLog: vi.fn()
    });

    it('deve abrir cutscene automática no Capítulo 1 na primeira verificação e dispensá-la', () => {
        // Arrange
        const mocks = createMocks();
        const { result } = renderHook(() =>
            useStoryTutorial({ gameState: { gold: 0, boss: { level: 1 }, heroes: [] }, ...mocks })
        );

        // Act 1: dispara abertura do Cap. 1
        act(() => {
            result.current.checkAndAdvanceStory();
        });

        // Assert 1
        expect(result.current.activeCutscene?.id).toBe('cap_1_encounter');

        // Act 2: dispensa cutscene
        act(() => {
            result.current.dismissCutscene();
        });

        // Assert 2
        expect(result.current.activeCutscene).toBeNull();
        expect(result.current.state.seenCutsceneIds).toContain('cap_1_encounter');

        // Act 3: não reabre automaticamente depois de vista
        act(() => {
            result.current.checkAndAdvanceStory();
        });
        expect(result.current.activeCutscene).toBeNull();
    });

    it('deve avançar capítulos, entregar recompensas sem duplicação e disparar cutscene do Ato II', () => {
        // Arrange
        const mocks = createMocks();
        let gameState = {
            gold: 200,
            boss: { level: 2 },
            heroes: [{ id: 'h1', unlocked: true }, { id: 'h2', unlocked: true }],
            buildings: [{ id: 'town_hall', level: 1 }],
            highestFloor: 1
        };

        const { result, rerender } = renderHook(
            (props) => useStoryTutorial({ gameState: props.state, ...mocks }),
            { initialProps: { state: gameState } }
        );

        // Act 1: avança Cap. 1, 2 e 3
        act(() => {
            result.current.checkAndAdvanceStory();
        });

        // Assert 1: parou no Cap. 4 (Ato II) e abriu cutscene de revelação da Torre
        expect(result.current.state.currentChapterIndex).toBe(3);
        expect(result.current.currentChapter?.id).toBe('cap_4_tower_reveal');
        expect(result.current.activeCutscene?.id).toBe('cap_4_tower_reveal');
        expect(mocks.setGold).toHaveBeenCalledTimes(3);
        expect(mocks.setSouls).toHaveBeenCalledTimes(1);

        // Act 2: chamar novamente sem progresso novo não duplica recompensas
        act(() => {
            result.current.checkAndAdvanceStory();
        });
        expect(mocks.setGold).toHaveBeenCalledTimes(3);

        // Act 3: replay de capítulo anterior abre a cena manualmente
        rerender({ state: gameState });
        act(() => {
            result.current.replayChapter('cap_1_encounter');
        });
        expect(result.current.activeCutscene?.id).toBe('cap_1_encounter');
    });

    it('deve hidratar save antigo defensivamente e ignorar replay de id inexistente', () => {
        // Arrange
        const mocks = createMocks();
        const { result } = renderHook(() =>
            useStoryTutorial({ gameState: null, ...mocks })
        );

        // Act
        act(() => {
            result.current.hydrate({
                currentChapterIndex: 5,
                seenCutsceneIds: ['cap_1_encounter'],
                completedChapterIds: ['cap_1_encounter', 'cap_2_tavern']
            });
            result.current.replayChapter('nao_existe');
        });

        // Assert
        expect(result.current.state.currentChapterIndex).toBe(5);
        expect(result.current.currentChapter?.id).toBe('cap_5b_first_rebirth');
        expect(result.current.activeCutscene).toBeNull();
    });

    it('nunca deve pular o Ato II direto para o Ato III quando cutscenes do Ato II ainda não foram vistas', () => {
        // Arrange: todas as metas do Ato I e Ato II já cumpridas de uma vez
        const mocks = createMocks();
        const gameState = {
            gold: 200,
            souls: 15,
            boss: { level: 15 },
            heroes: [{ id: 'h1', unlocked: true }, { id: 'h2', unlocked: true }],
            buildings: [{ id: 'town_hall', level: 1 }, { id: 'barracks', level: 1 }],
            highestFloor: 10
        };

        const { result } = renderHook(() =>
            useStoryTutorial({ gameState, ...mocks })
        );

        // Act 1: avança do Cap. 1 — deve parar no Cap. 4 (Ato II) porque a cutscene ainda não foi vista
        act(() => {
            result.current.checkAndAdvanceStory();
        });
        expect(result.current.currentChapter?.id).toBe('cap_4_tower_reveal');
        expect(result.current.currentChapter?.act).toBe(2);
        expect(result.current.activeCutscene?.id).toBe('cap_4_tower_reveal');

        // Act 2: dispensa cutscene do Cap. 4 e avança — deve parar no Cap. 5b (ainda Ato II)
        act(() => {
            result.current.dismissCutscene();
        });
        act(() => {
            result.current.checkAndAdvanceStory();
        });
        expect(result.current.currentChapter?.id).toBe('cap_5b_first_rebirth');
        expect(result.current.currentChapter?.act).toBe(2);
        expect(result.current.activeCutscene?.id).toBe('cap_5b_first_rebirth');

        // Act 3: dispensa cutscene do Cap. 5b e avança — só agora entra no Ato III
        act(() => {
            result.current.dismissCutscene();
        });
        act(() => {
            result.current.checkAndAdvanceStory();
        });
        expect(result.current.currentChapter?.id).toBe('cap_6_liminal_door');
        expect(result.current.currentChapter?.act).toBe(3);
    });
});
