import { useCallback, useEffect, useRef, useState } from 'react';
import type { LogEntry } from '../engine/types';
import type { BackroomsResources } from '../engine/backrooms';
import {
    INITIAL_STORY_TUTORIAL_STATE,
    STORY_CHAPTERS,
    hydrateStoryTutorialState,
    resolveStoryProgress,
    type StoryChapter,
    type StoryTutorialState
} from '../data/storyTutorial';

export interface StoryTutorialContext {
    gameState: any;
    setGold: React.Dispatch<React.SetStateAction<number>>;
    setSouls?: React.Dispatch<React.SetStateAction<number>>;
    setBackroomsResources?: React.Dispatch<React.SetStateAction<BackroomsResources>>;
    addLog?: (message: string, type?: LogEntry['type']) => void;
    chapters?: ReadonlyArray<StoryChapter>;
}

/**
 * Gerencia a Campanha de Reconstrução da Aria (3 Atos / 8 Capítulos) com
 * avanço retroativo, recompensas sem duplicação e disparo de cenas por Ato.
 */
export function useStoryTutorial(ctx: StoryTutorialContext) {
    const chapters = ctx.chapters ?? STORY_CHAPTERS;
    const [state, setState] = useState<StoryTutorialState>(() => ({
        ...INITIAL_STORY_TUTORIAL_STATE,
        seenCutsceneIds: [],
        completedChapterIds: []
    }));
    const [activeCutscene, setActiveCutscene] = useState<StoryChapter | null>(null);

    const stateRef = useRef(state);
    const ctxRef = useRef(ctx);
    useEffect(() => {
        ctxRef.current = ctx;
    });

    const commit = useCallback((next: StoryTutorialState) => {
        stateRef.current = next;
        setState(next);
    }, []);

    const grantChapterReward = useCallback((chapter: StoryChapter) => {
        const c = ctxRef.current;
        const r = chapter.reward || {};
        if (r.gold && r.gold > 0) c.setGold(g => g + r.gold!);
        if (r.souls && r.souls > 0 && c.setSouls) c.setSouls(s => s + r.souls!);
        if ((r.backroomsScrap || r.almondWater || r.anomalyParts) && c.setBackroomsResources) {
            c.setBackroomsResources(prev => ({
                ...prev,
                scrap: (prev.scrap || 0) + (r.backroomsScrap || 0),
                almondWater: (prev.almondWater || 0) + (r.almondWater || 0),
                anomalyParts: (prev.anomalyParts || 0) + (r.anomalyParts || 0)
            }));
        }
        c.addLog?.(`Capítulo concluído: ${chapter.title} (Ato ${chapter.act})`, 'achievement');
    }, []);

    const maybeOpenCutsceneForIndex = useCallback((index: number, seenIds: string[]) => {
        const chapter = index < chapters.length ? chapters[index] : null;
        if (chapter && chapter.autoShowCutscene && !seenIds.includes(chapter.id)) {
            setActiveCutscene(chapter);
        }
    }, [chapters]);

    const checkAndAdvanceStory = useCallback(() => {
        const current = stateRef.current;
        const { nextIndex, newlyCompleted } = resolveStoryProgress(
            current.currentChapterIndex,
            ctxRef.current.gameState,
            chapters,
            new Set(current.seenCutsceneIds)
        );

        if (newlyCompleted.length === 0) {
            maybeOpenCutsceneForIndex(current.currentChapterIndex, current.seenCutsceneIds);
            return newlyCompleted;
        }

        const completedSet = new Set(current.completedChapterIds);
        const granted: StoryChapter[] = [];

        for (const ch of newlyCompleted) {
            if (!completedSet.has(ch.id)) {
                completedSet.add(ch.id);
                grantChapterReward(ch);
                granted.push(ch);
            }
        }

        const nextState: StoryTutorialState = {
            currentChapterIndex: nextIndex,
            currentChapterId: nextIndex < chapters.length ? chapters[nextIndex].id : null,
            seenCutsceneIds: current.seenCutsceneIds,
            completedChapterIds: Array.from(completedSet)
        };
        commit(nextState);
        maybeOpenCutsceneForIndex(nextIndex, nextState.seenCutsceneIds);
        return granted;
    }, [chapters, commit, grantChapterReward, maybeOpenCutsceneForIndex]);

    const dismissCutscene = useCallback(() => {
        setActiveCutscene(prev => {
            if (!prev) return null;
            const current = stateRef.current;
            if (!current.seenCutsceneIds.includes(prev.id)) {
                commit({
                    ...current,
                    seenCutsceneIds: [...current.seenCutsceneIds, prev.id]
                });
            }
            return null;
        });
    }, [commit]);

    const replayChapter = useCallback((chapterId: string) => {
        const found = chapters.find(ch => ch.id === chapterId);
        if (found) setActiveCutscene(found);
    }, [chapters]);

    const hydrate = useCallback((saved: unknown) => {
        const hydrated = hydrateStoryTutorialState(saved, chapters);
        commit(hydrated);
        setActiveCutscene(null);
    }, [chapters, commit]);

    const isStoryComplete = state.currentChapterIndex >= chapters.length;
    const currentChapter = !isStoryComplete ? chapters[state.currentChapterIndex] : null;

    return {
        state,
        chapters,
        currentChapter,
        isStoryComplete,
        activeCutscene,
        checkAndAdvanceStory,
        dismissCutscene,
        replayChapter,
        hydrate
    };
}

export type StoryTutorialHook = ReturnType<typeof useStoryTutorial>;
