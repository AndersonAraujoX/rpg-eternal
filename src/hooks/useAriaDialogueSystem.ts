import { useCallback, useEffect, useRef, useState } from 'react';
import {
    resolveSystemDialogue,
    type AriaDialogueScene
} from '../data/ariaSystemDialogues';

export const ARIA_DIALOGUE_STORAGE_KEY = 'eternal_rpg_aria_dialogue_v1';
export const DEFAULT_GLOBAL_COOLDOWN_MS = 90_000;
export const DEFAULT_PER_SYSTEM_COOLDOWN_MS = 180_000;

export interface AriaDialogueStorage {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
}

export interface PersistedAriaDialogueState {
    visitedSystems: string[];
    muteSystemTips: boolean;
}

export interface UseAriaDialogueSystemOptions {
    storage?: AriaDialogueStorage | null;
    now?: () => number;
    cooldownGlobalMs?: number;
    cooldownPerSystemMs?: number;
}

export interface AriaDialogueSystemHook {
    activeSystemScene: AriaDialogueScene | null;
    visitedSystems: string[];
    muteSystemTips: boolean;
    notifySystemOpen: (systemId: string | null, gameState: any) => void;
    dismissSystemScene: () => void;
    toggleMuteSystemTips: () => void;
    triggerCustomScene: (scene: AriaDialogueScene) => void;
}

const getDefaultStorage = (): AriaDialogueStorage | null => {
    try {
        if (typeof window !== 'undefined' && window.localStorage) {
            return window.localStorage;
        }
    } catch {
        return null;
    }
    return null;
};

const loadPersistedState = (storage: AriaDialogueStorage | null): PersistedAriaDialogueState => {
    if (!storage) {
        return { visitedSystems: [], muteSystemTips: false };
    }
    try {
        const raw = storage.getItem(ARIA_DIALOGUE_STORAGE_KEY);
        if (!raw) {
            return { visitedSystems: [], muteSystemTips: false };
        }
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        if (!parsed || typeof parsed !== 'object') {
            return { visitedSystems: [], muteSystemTips: false };
        }
        const visitedSystems = Array.isArray(parsed.visitedSystems)
            ? Array.from(new Set(parsed.visitedSystems.filter((s): s is string => typeof s === 'string')))
            : [];
        const muteSystemTips = Boolean(parsed.muteSystemTips);
        return { visitedSystems, muteSystemTips };
    } catch {
        return { visitedSystems: [], muteSystemTips: false };
    }
};

const savePersistedState = (
    storage: AriaDialogueStorage | null,
    state: PersistedAriaDialogueState
): void => {
    if (!storage) return;
    try {
        storage.setItem(ARIA_DIALOGUE_STORAGE_KEY, JSON.stringify(state));
    } catch {
        // Ignore quota / privacy mode errors
    }
};

export function useAriaDialogueSystem(
    options: UseAriaDialogueSystemOptions = {}
): AriaDialogueSystemHook {
    const storageRef = useRef<AriaDialogueStorage | null>(
        options.storage !== undefined ? options.storage : getDefaultStorage()
    );
    // Em ref para notifySystemOpen não mudar a cada render: quem o usa em efeito repetiria a dica com a tela aberta
    const nowRef = useRef(options.now ?? Date.now);
    const cooldownGlobalMs = options.cooldownGlobalMs ?? DEFAULT_GLOBAL_COOLDOWN_MS;
    const cooldownPerSystemMs = options.cooldownPerSystemMs ?? DEFAULT_PER_SYSTEM_COOLDOWN_MS;

    const [persisted, setPersisted] = useState<PersistedAriaDialogueState>(() =>
        loadPersistedState(storageRef.current)
    );
    const persistedRef = useRef(persisted);
    persistedRef.current = persisted;

    const [activeSystemScene, setActiveSystemScene] = useState<AriaDialogueScene | null>(null);
    const lastGlobalTipAtRef = useRef<number>(0);
    const lastSystemTipAtRef = useRef<Record<string, number>>({});

    useEffect(() => {
        savePersistedState(storageRef.current, persisted);
    }, [persisted]);

    const notifySystemOpen = useCallback(
        (systemId: string | null, gameState: any) => {
            if (!systemId) return;

            const current = persistedRef.current;
            const visitedSet = new Set(current.visitedSystems);
            const isFirstVisit = !visitedSet.has(systemId);
            const nowMs = nowRef.current();

            if (isFirstVisit) {
                const updated: PersistedAriaDialogueState = {
                    ...current,
                    visitedSystems: [...current.visitedSystems, systemId]
                };
                persistedRef.current = updated;
                setPersisted(updated);
                savePersistedState(storageRef.current, updated);

                if (!current.muteSystemTips) {
                    const introScene = resolveSystemDialogue(systemId, gameState, visitedSet, nowMs);
                    if (introScene) {
                        lastGlobalTipAtRef.current = nowMs;
                        lastSystemTipAtRef.current[systemId] = nowMs;
                        setActiveSystemScene(introScene);
                    }
                }
                return;
            }

            if (current.muteSystemTips) return;

            const lastGlobal = lastGlobalTipAtRef.current;
            const lastSystem = lastSystemTipAtRef.current[systemId] ?? 0;
            if (lastGlobal > 0 && nowMs - lastGlobal < cooldownGlobalMs) return;
            if (lastSystem > 0 && nowMs - lastSystem < cooldownPerSystemMs) return;

            const ctxScene = resolveSystemDialogue(systemId, gameState, visitedSet, nowMs);
            if (ctxScene) {
                lastGlobalTipAtRef.current = nowMs;
                lastSystemTipAtRef.current[systemId] = nowMs;
                setActiveSystemScene(ctxScene);
            }
        },
        [cooldownGlobalMs, cooldownPerSystemMs]
    );

    const dismissSystemScene = useCallback(() => {
        setActiveSystemScene(null);
    }, []);

    const toggleMuteSystemTips = useCallback(() => {
        setPersisted(prev => {
            const nextMute = !prev.muteSystemTips;
            const updated: PersistedAriaDialogueState = {
                ...prev,
                muteSystemTips: nextMute
            };
            persistedRef.current = updated;
            savePersistedState(storageRef.current, updated);
            if (nextMute) {
                setActiveSystemScene(null);
            }
            return updated;
        });
    }, []);

    const triggerCustomScene = useCallback((scene: AriaDialogueScene) => {
        setActiveSystemScene(scene);
    }, []);

    return {
        activeSystemScene,
        visitedSystems: persisted.visitedSystems,
        muteSystemTips: persisted.muteSystemTips,
        notifySystemOpen,
        dismissSystemScene,
        toggleMuteSystemTips,
        triggerCustomScene
    };
}
