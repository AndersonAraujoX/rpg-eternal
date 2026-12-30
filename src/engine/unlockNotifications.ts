import { FEATURES_LIST, type FeatureDefinition } from './features';

export interface UnlockMilestoneNotice {
    id: string;
    name: string;
    description: string;
    eraLabel: string;
}

const ERA_LABELS_PT: Record<string, string> = {
    tower: 'Torre',
    town: 'Vila',
    backrooms: 'Backrooms',
    industry: 'Indústria',
    galaxy: 'Galáxia',
};

/**
 * Compara o estado anterior e atual de desbloqueios e retorna apenas os marcos
 * que acabaram de abrir (false -> true). Quando prevUnlocks é null (carga inicial
 * do save), retorna lista vazia para evitar spam de notificações.
 */
export const detectNewlyUnlockedFeatures = (
    prevUnlocks: Record<string, boolean> | null | undefined,
    nextUnlocks: Record<string, boolean> | null | undefined,
    features: ReadonlyArray<Pick<FeatureDefinition, 'id' | 'name' | 'description' | 'era'>> = FEATURES_LIST
): UnlockMilestoneNotice[] => {
    if (!prevUnlocks || !nextUnlocks) return [];

    const notices: UnlockMilestoneNotice[] = [];
    for (const feature of features) {
        if (!prevUnlocks[feature.id] && nextUnlocks[feature.id]) {
            notices.push({
                id: feature.id,
                name: feature.name,
                description: feature.description,
                eraLabel: ERA_LABELS_PT[feature.era] ?? 'Progresso',
            });
        }
    }
    return notices;
};
