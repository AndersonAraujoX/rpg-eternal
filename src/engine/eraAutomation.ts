/**
 * Matriz de Automação Progressiva por Era.
 * Cada nova era desbloqueia automações que permanecem permanentemente ativas
 * entre Ascensões/Rebirths (comportamento estritamente monotônico).
 */

export type EraId = 'town' | 'industry' | 'starlight' | 'galaxy';

export type EraAutomationId =
    | 'tower_basic'
    | 'garden_harvest'
    | 'fishing_passive'
    | 'forge_passive'
    | 'cooking_renew'
    | 'surplus_boom_sell'
    | 'fleet_dispatch'
    | 'logistics_priority'
    | 'industry_macro_collect';

/** Andar ou nível de chefe que antecipa as automações de conforto antes do pico de fadiga (Andar 180). */
export const COMFORT_AUTOMATION_FLOOR = 80;

export interface EraAutomationDefinition {
    readonly id: EraAutomationId;
    readonly era: EraId;
    readonly eraLabel: string;
    readonly label: string;
    readonly description: string;
    readonly persistentOnRebirth: true;
}

export interface EraProgressionState {
    /** Eras explicitamente alcançadas pelo jogador. */
    reachedEras?: ReadonlyArray<EraId | string> | null;
    /** Era atual informada pelo fluxo de progressão. */
    currentEra?: EraId | string | null;
    /** Flags diretas compatíveis com os estados do jogo. */
    townUnlocked?: boolean;
    industryUnlocked?: boolean;
    starlightUnlocked?: boolean;
    galaxyUnlocked?: boolean;
    outerSpaceUnlocked?: boolean;
    /** Indicadores numéricos opcionais de progressão. */
    highestFloor?: number;
    bossLevel?: number;
    starlight?: number;
    totalStarlight?: number;
    starlightUpgrades?: Record<string, number> | null;
    voidAscensions?: number;
}

export interface EraAutomationStatus {
    readonly definition: EraAutomationDefinition;
    readonly unlocked: boolean;
}

export const ERA_ORDER: readonly EraId[] = ['town', 'industry', 'starlight', 'galaxy'];

export const ERA_AUTOMATION_DEFINITIONS: readonly EraAutomationDefinition[] = [
    {
        id: 'tower_basic',
        era: 'town',
        eraLabel: 'Vila',
        label: 'Torre Básica',
        description: 'Automatiza ações básicas de progressão na Torre.',
        persistentOnRebirth: true
    },
    {
        id: 'garden_harvest',
        era: 'industry',
        eraLabel: 'Indústria',
        label: 'Colheita do Jardim',
        description: 'Colhe e replanta canteiros maduros automaticamente.',
        persistentOnRebirth: true
    },
    {
        id: 'fishing_passive',
        era: 'industry',
        eraLabel: 'Indústria',
        label: 'Pesca Passiva',
        description: 'Mantém a coleta contínua de peixes em segundo plano.',
        persistentOnRebirth: true
    },
    {
        id: 'forge_passive',
        era: 'industry',
        eraLabel: 'Indústria',
        label: 'Forja Básica Passiva',
        description: 'Minera e abastece minérios básicos continuamente sem precisar de herói alocado.',
        persistentOnRebirth: true
    },
    {
        id: 'cooking_renew',
        era: 'starlight',
        eraLabel: 'Starlight',
        label: 'Renovação da Cozinha',
        description: 'Renova automaticamente buffs de pratos expirados na Taverna.',
        persistentOnRebirth: true
    },
    {
        id: 'surplus_boom_sell',
        era: 'starlight',
        eraLabel: 'Starlight',
        label: 'Venda de Excedentes no Boom',
        description: 'Vende excedentes automaticamente quando o mercado entra em Boom ou Bull.',
        persistentOnRebirth: true
    },
    {
        id: 'fleet_dispatch',
        era: 'galaxy',
        eraLabel: 'Galáxia',
        label: 'Despacho de Frota',
        description: 'Envia e gerencia missões da frota espacial automaticamente.',
        persistentOnRebirth: true
    },
    {
        id: 'logistics_priority',
        era: 'galaxy',
        eraLabel: 'Galáxia',
        label: 'Prioridade Logística',
        description: 'Rebalanceia rotas e drones logísticos priorizando gargalos.',
        persistentOnRebirth: true
    },
    {
        id: 'industry_macro_collect',
        era: 'galaxy',
        eraLabel: 'Galáxia',
        label: 'Macro-Gestão Industrial',
        description: 'Mantém a Indústria em auto-coleta básica e operação contínua ao alcançar a Galáxia.',
        persistentOnRebirth: true
    }
];

const VALID_ERA_AUTOMATION_IDS = new Set<string>(ERA_AUTOMATION_DEFINITIONS.map(def => def.id));

const isValidEraAutomationId = (value: unknown): value is EraAutomationId =>
    typeof value === 'string' && VALID_ERA_AUTOMATION_IDS.has(value);

const hasReachedExplicitEra = (state: EraProgressionState, era: EraId): boolean => {
    if (state.currentEra === era) return true;
    return Array.isArray(state.reachedEras) && state.reachedEras.includes(era);
};

const hasAnyPositiveUpgrade = (upgrades: Record<string, number> | null | undefined): boolean => {
    if (!upgrades || typeof upgrades !== 'object' || Array.isArray(upgrades)) return false;
    return Object.values(upgrades).some(level => typeof level === 'number' && Number.isFinite(level) && level > 0);
};

const isEraEntered = (state: EraProgressionState, era: EraId): boolean => {
    if (hasReachedExplicitEra(state, era)) return true;

    switch (era) {
        case 'town':
            return (
                state.townUnlocked === true ||
                (typeof state.highestFloor === 'number' && Number.isFinite(state.highestFloor) && state.highestFloor >= 10) ||
                (typeof state.bossLevel === 'number' && Number.isFinite(state.bossLevel) && state.bossLevel >= 10)
            );
        case 'industry':
            return state.industryUnlocked === true;
        case 'starlight':
            return (
                state.starlightUnlocked === true ||
                (typeof state.highestFloor === 'number' && Number.isFinite(state.highestFloor) && state.highestFloor >= COMFORT_AUTOMATION_FLOOR) ||
                (typeof state.bossLevel === 'number' && Number.isFinite(state.bossLevel) && state.bossLevel >= COMFORT_AUTOMATION_FLOOR) ||
                (typeof state.starlight === 'number' && Number.isFinite(state.starlight) && state.starlight > 0) ||
                (typeof state.totalStarlight === 'number' && Number.isFinite(state.totalStarlight) && state.totalStarlight > 0) ||
                (typeof state.voidAscensions === 'number' && Number.isFinite(state.voidAscensions) && state.voidAscensions > 0) ||
                hasAnyPositiveUpgrade(state.starlightUpgrades)
            );
        case 'galaxy':
            return state.galaxyUnlocked === true || state.outerSpaceUnlocked === true;
    }
};

/**
 * Normaliza e sanitiza uma lista salva de automações desbloqueadas por era.
 * Remove duplicatas, ignora valores inválidos e devolve em ordem canônica.
 */
export const hydrateUnlockedEraAutomations = (saved: unknown): EraAutomationId[] => {
    if (!Array.isArray(saved)) return [];

    const validSet = new Set<EraAutomationId>();
    for (const item of saved) {
        if (isValidEraAutomationId(item)) {
            validSet.add(item);
        }
    }

    return ERA_AUTOMATION_DEFINITIONS
        .map(def => def.id)
        .filter(id => validSet.has(id));
};

/**
 * Avalia quais automações por era estão desbloqueadas dado o estado atual e a
 * lista previamente desbloqueada. É estritamente monotônica: nunca revoga
 * automações já conquistadas mesmo após um Rebirth com estado zerado.
 */
export const evaluateUnlockedEraAutomations = (
    state: EraProgressionState | null | undefined,
    previouslyUnlocked?: ReadonlyArray<EraAutomationId | string> | null
): EraAutomationId[] => {
    const unlockedSet = new Set<EraAutomationId>(hydrateUnlockedEraAutomations(previouslyUnlocked));

    if (state && typeof state === 'object' && !Array.isArray(state)) {
        for (const def of ERA_AUTOMATION_DEFINITIONS) {
            if (isEraEntered(state, def.era)) {
                unlockedSet.add(def.id);
            }
        }
    }

    return ERA_AUTOMATION_DEFINITIONS
        .map(def => def.id)
        .filter(id => unlockedSet.has(id));
};

/**
 * Verifica se uma automação específica está desbloqueada na lista fornecida.
 */
export const isEraAutomationUnlocked = (
    unlocked: ReadonlyArray<EraAutomationId> | null | undefined,
    id: EraAutomationId
): boolean => Array.isArray(unlocked) && unlocked.includes(id);

/**
 * Retorna a matriz completa de status (definição + desbloqueada) para exibição na UI.
 */
export const getEraAutomationStatuses = (
    unlocked: ReadonlyArray<EraAutomationId> | null | undefined
): EraAutomationStatus[] => {
    const unlockedSet = new Set<EraAutomationId>(hydrateUnlockedEraAutomations(unlocked));
    return ERA_AUTOMATION_DEFINITIONS.map(definition => ({
        definition,
        unlocked: unlockedSet.has(definition.id)
    }));
};

export interface RetiredManualLayers {
    /** Verdadeiro quando Ofícios da Vila (Pesca, Jardim e Forja básica) operam 100% passivos. */
    townOfficesPassive: boolean;
    /** Verdadeiro quando a Indústria já opera em macro-gestão / auto-coleta básica. */
    industryMacroManaged: boolean;
}

/**
 * Resume quais camadas manuais da Era anterior já foram aposentadas.
 */
export const getRetiredManualLayers = (
    unlocked: ReadonlyArray<EraAutomationId> | null | undefined
): RetiredManualLayers => ({
    townOfficesPassive:
        isEraAutomationUnlocked(unlocked, 'fishing_passive') &&
        isEraAutomationUnlocked(unlocked, 'garden_harvest') &&
        isEraAutomationUnlocked(unlocked, 'forge_passive'),
    industryMacroManaged: isEraAutomationUnlocked(unlocked, 'industry_macro_collect')
});
