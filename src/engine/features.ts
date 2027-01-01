import type { Building } from './types';
import {
    BACKROOMS_BOSS_GATE,
    GALAXY_BOSS_GATE,
    GUILD_FLOOR_GATE,
    INDUSTRY_FLOOR_GATE,
    TOWN_GATE,
    canBuildIndustry,
    hasBuilding,
    isGalaxyOpen,
    isTownOpen,
    milestoneProgress,
} from './accessRules';
import {
    ERA_ORDER,
    evaluateHardGatesList,
    type EraId,
    type EvaluatedHardGate,
} from './hardGates';

export interface GameStateForUnlocks {
    bossLevel: number;
    highestFloor: number;
    voidAscensions: number;
    buildings: Building[];
    outerSpaceUnlocked: boolean;
    riftsUnlocked?: boolean;
    backroomsUnlockedTechs?: string[];
    backroomsFloor?: number;
    hasGuild?: boolean;
    guildLevel?: number;
    mobaWarActive?: boolean;
    playerTerritoriesCount?: number;
    industryUnlocked?: boolean;
}

export * from './progressionTree';

export interface FeatureDefinition {
    id: string;
    name: string;
    description: string;
    icon: string; // Emoji or Lucide icon name
    era: EraId;
    unlockRequirementText: string;
    tab: 'main' | 'combat' | 'skills' | 'system';
    checkUnlocked: (state: GameStateForUnlocks) => boolean;
    getProgress: (state: GameStateForUnlocks) => { current: number; max: number; percentage: number };
}

export interface EraFeatureSummary {
    era: EraId;
    gate: EvaluatedHardGate;
    features: FeatureDefinition[];
    unlockedCount: number;
    totalCount: number;
    nextLockedFeature: FeatureDefinition | null;
}

export interface NextEraPackageMilestone {
    era: EraId;
    gate: EvaluatedHardGate;
    upcomingFeatures: FeatureDefinition[];
}

const safeNonNegative = (value: unknown): number =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;

const normalizeState = (state: GameStateForUnlocks | null | undefined): GameStateForUnlocks => ({
    bossLevel: safeNonNegative(state?.bossLevel),
    highestFloor: safeNonNegative(state?.highestFloor),
    voidAscensions: safeNonNegative(state?.voidAscensions),
    buildings: Array.isArray(state?.buildings) ? state.buildings : [],
    outerSpaceUnlocked: Boolean(state?.outerSpaceUnlocked),
    riftsUnlocked: Boolean(state?.riftsUnlocked),
    backroomsUnlockedTechs: Array.isArray(state?.backroomsUnlockedTechs) ? state.backroomsUnlockedTechs : [],
    backroomsFloor: safeNonNegative(state?.backroomsFloor),
    hasGuild: Boolean(state?.hasGuild),
    guildLevel: safeNonNegative(state?.guildLevel),
    mobaWarActive: Boolean(state?.mobaWarActive),
    playerTerritoriesCount: safeNonNegative(state?.playerTerritoriesCount),
    industryUnlocked: Boolean(state?.industryUnlocked),
});

export const FEATURES_LIST: FeatureDefinition[] = [
    // =========================================================================
    // ERA 1: TORRE (Início)
    // =========================================================================
    {
        id: 'tavern',
        name: 'Taverna',
        description: 'Recrute heróis lendários para fortalecer seu exército.',
        icon: '🍻',
        era: 'tower',
        unlockRequirementText: 'Disponível no início',
        tab: 'main',
        checkUnlocked: () => true,
        getProgress: () => ({ current: 1, max: 1, percentage: 100 }),
    },
    {
        id: 'inventory',
        name: 'Mochila',
        description: 'Gerencie itens, equipamentos e runas de seus heróis.',
        icon: '🎒',
        era: 'tower',
        unlockRequirementText: 'Disponível no início',
        tab: 'main',
        checkUnlocked: () => true,
        getProgress: () => ({ current: 1, max: 1, percentage: 100 }),
    },
    {
        id: 'tower',
        name: 'Torre da Eternidade',
        description: 'Desafie andares infinitos de monstros por ouro e glória.',
        icon: '🏰',
        era: 'tower',
        unlockRequirementText: 'Disponível no início',
        tab: 'combat',
        checkUnlocked: () => true,
        getProgress: () => ({ current: 1, max: 1, percentage: 100 }),
    },

    // =========================================================================
    // ERA 2: VILA (Andar 10+)
    // =========================================================================
    {
        id: 'town',
        name: 'Vila da Aliança',
        description: 'Construa edifícios e gerencie a economia local.',
        icon: '🏡',
        era: 'town',
        unlockRequirementText: `Alcançar Andar ${TOWN_GATE} na Torre ou Chefe Nv. ${TOWN_GATE}`,
        tab: 'main',
        checkUnlocked: isTownOpen,
        getProgress: (state) => {
            const current = Math.min(TOWN_GATE, Math.max(safeNonNegative(state.bossLevel), safeNonNegative(state.highestFloor)));
            return { current, max: TOWN_GATE, percentage: Math.floor((current / TOWN_GATE) * 100) };
        },
    },
    {
        id: 'dungeon',
        name: 'Masmorra (Cofre)',
        description: 'Explore salas perigosas por tesouros e chaves.',
        icon: '🪙',
        era: 'town',
        unlockRequirementText: `Alcançar Andar ${TOWN_GATE} na Torre`,
        tab: 'combat',
        checkUnlocked: (state) => safeNonNegative(state.highestFloor) >= TOWN_GATE,
        getProgress: (state) => {
            const current = Math.min(TOWN_GATE, safeNonNegative(state.highestFloor));
            return { current, max: TOWN_GATE, percentage: Math.floor((current / TOWN_GATE) * 100) };
        },
    },
    {
        id: 'forge_workshop',
        name: 'Oficina de Forja',
        description: 'Melhore slots de equipamentos usando minérios.',
        icon: '🔨',
        era: 'town',
        unlockRequirementText: 'Alcançar Andar 20 na Torre',
        tab: 'main',
        checkUnlocked: (state) => safeNonNegative(state.highestFloor) >= 20,
        getProgress: (state) => {
            const current = Math.min(20, safeNonNegative(state.highestFloor));
            return { current, max: 20, percentage: Math.floor((current / 20) * 100) };
        },
    },
    {
        id: 'fishing_dock',
        name: 'Doca de Pesca',
        description: 'Pesque peixes e tesouros nas águas da vila.',
        icon: '⚓',
        era: 'town',
        unlockRequirementText: 'Alcançar Andar 35 na Torre',
        tab: 'skills',
        checkUnlocked: (state) => safeNonNegative(state.highestFloor) >= 35,
        getProgress: (state) => {
            const current = Math.min(35, safeNonNegative(state.highestFloor));
            return { current, max: 35, percentage: Math.floor((current / 35) * 100) };
        },
    },
    {
        id: 'guild_hall',
        name: 'Sede da Guilda',
        description: 'Gerencie monumentos, bônus de equipe e guerras.',
        icon: '🏰',
        era: 'town',
        unlockRequirementText: `Alcançar Andar ${GUILD_FLOOR_GATE} na Torre`,
        tab: 'main',
        checkUnlocked: (state) => safeNonNegative(state.highestFloor) >= GUILD_FLOOR_GATE,
        getProgress: (state) => {
            const current = Math.min(GUILD_FLOOR_GATE, safeNonNegative(state.highestFloor));
            return { current, max: GUILD_FLOOR_GATE, percentage: Math.floor((current / GUILD_FLOOR_GATE) * 100) };
        },
    },

    // =========================================================================
    // ERA 3: BACKROOMS / M.E.G.
    // =========================================================================
    {
        id: 'backrooms_manager',
        name: 'Limiar M.E.G.',
        description: 'Gerencie uma equipe de exploradores nas salas liminares do Limiar.',
        icon: '🏢',
        era: 'backrooms',
        unlockRequirementText: `Chefe Nv. ${BACKROOMS_BOSS_GATE} ou Posto M.E.G. construído na Vila`,
        tab: 'combat',
        checkUnlocked: (state) => safeNonNegative(state.bossLevel) >= BACKROOMS_BOSS_GATE || hasBuilding(state, 'backrooms_manager'),
        getProgress: (state) => {
            if (hasBuilding(state, 'backrooms_manager')) return { current: BACKROOMS_BOSS_GATE, max: BACKROOMS_BOSS_GATE, percentage: 100 };
            const current = Math.min(BACKROOMS_BOSS_GATE, safeNonNegative(state.bossLevel));
            return { current, max: BACKROOMS_BOSS_GATE, percentage: Math.floor((current / BACKROOMS_BOSS_GATE) * 100) };
        },
    },
    {
        id: 'alchemy_lab',
        name: 'Laboratório de Alquimia',
        description: 'Transmute recursos e crie elixires de poder.',
        icon: '🧪',
        era: 'backrooms',
        unlockRequirementText: `Alcançar Andar ${INDUSTRY_FLOOR_GATE} na Torre`,
        tab: 'skills',
        checkUnlocked: (state) => safeNonNegative(state.highestFloor) >= INDUSTRY_FLOOR_GATE,
        getProgress: (state) => {
            const current = Math.min(INDUSTRY_FLOOR_GATE, safeNonNegative(state.highestFloor));
            return { current, max: INDUSTRY_FLOOR_GATE, percentage: Math.floor((current / INDUSTRY_FLOOR_GATE) * 100) };
        },
    },
    {
        id: 'mystic_garden',
        name: 'Jardim Místico',
        description: 'Cultive plantas para poções e receitas especiais.',
        icon: '🌿',
        era: 'backrooms',
        unlockRequirementText: 'Alcançar Andar 65 na Torre',
        tab: 'skills',
        checkUnlocked: (state) => safeNonNegative(state.highestFloor) >= 65,
        getProgress: (state) => {
            const current = Math.min(65, safeNonNegative(state.highestFloor));
            return { current, max: 65, percentage: Math.floor((current / 65) * 100) };
        },
    },
    {
        id: 'boss_rush',
        name: 'Coliseu das Lendas',
        description: 'Desafie chefes consecutivos sem curar para obter recompensas extras.',
        icon: '🏟️',
        era: 'backrooms',
        unlockRequirementText: 'Atingir Chefe Nv. 80 no Mundo Normal',
        tab: 'combat',
        checkUnlocked: (state) => safeNonNegative(state.bossLevel) >= 80,
        getProgress: (state) => {
            const current = Math.min(80, safeNonNegative(state.bossLevel));
            return { current, max: 80, percentage: Math.floor((current / 80) * 100) };
        },
    },
    {
        id: 'breeding_center',
        name: 'Espaço Pet',
        description: 'Choque ovos, alimente e cruze companheiros leais.',
        icon: '🧬',
        era: 'town',
        unlockRequirementText: 'Alcançar Andar 30 na Torre ou realizar 1 Ascensão',
        tab: 'skills',
        checkUnlocked: (state) => safeNonNegative(state.highestFloor) >= 30 || safeNonNegative(state.voidAscensions) >= 1,
        getProgress: (state) => {
            if (safeNonNegative(state.voidAscensions) >= 1) return { current: 30, max: 30, percentage: 100 };
            const current = Math.min(30, safeNonNegative(state.highestFloor));
            return { current, max: 30, percentage: Math.floor((current / 30) * 100) };
        },
    },
    {
        id: 'prestige_tree',
        name: 'Árvore de Prestígio (Almas)',
        description: 'Desbloqueie poderes transcendentais permanentes.',
        icon: '⚡',
        era: 'backrooms',
        unlockRequirementText: 'Alcançar Chefe Nível 10',
        tab: 'main',
        checkUnlocked: (state) => safeNonNegative(state.voidAscensions) >= 1 || safeNonNegative(state.bossLevel) >= 10,
        getProgress: (state) => {
            const current = safeNonNegative(state.voidAscensions) >= 1 ? 10 : Math.min(10, safeNonNegative(state.bossLevel));
            return { current, max: 10, percentage: current * 10 };
        },
    },

    // =========================================================================
    // ERA 4: INDÚSTRIA
    // =========================================================================
    {
        id: 'industry',
        name: 'Complexo Industrial',
        description: 'Automação pesada. Depende da ciência recuperada pelo M.E.G.',
        icon: '🏭',
        era: 'industry',
        unlockRequirementText: `Indústria ativa, ou Posto M.E.G. + Tecnologia M.E.G. / Andar ${INDUSTRY_FLOOR_GATE}`,
        tab: 'main',
        checkUnlocked: canBuildIndustry,
        getProgress: (state) => milestoneProgress(safeNonNegative(state.highestFloor), INDUSTRY_FLOOR_GATE, canBuildIndustry(state)),
    },
    {
        id: 'rune_sanctuary',
        name: 'Santuário de Runas',
        description: 'Forje runas místicas e engaste em seus itens.',
        icon: '💎',
        era: 'industry',
        unlockRequirementText: 'Alcançar Andar 100 na Torre',
        tab: 'skills',
        checkUnlocked: (state) => safeNonNegative(state.highestFloor) >= 100,
        getProgress: (state) => {
            const current = Math.min(100, safeNonNegative(state.highestFloor));
            return { current, max: 100, percentage: Math.floor((current / 100) * 100) };
        },
    },
    {
        id: 'rifts',
        name: 'Fendas Temporais (Rifts)',
        description: 'Portal roguelike unificado com bênçãos dinâmicas, relíquias temporárias e dilemas.',
        icon: '🌀',
        era: 'industry',
        unlockRequirementText: 'Alcançar Andar 120 na Torre, Pesquisa M.E.G. ou Espaço Sideral',
        tab: 'combat',
        checkUnlocked: (state) => safeNonNegative(state.highestFloor) >= 120 || state.riftsUnlocked === true || state.outerSpaceUnlocked === true,
        getProgress: (state) => {
            if (state.riftsUnlocked || state.outerSpaceUnlocked) return { current: 120, max: 120, percentage: 100 };
            const current = Math.min(120, safeNonNegative(state.highestFloor));
            return { current, max: 120, percentage: Math.floor((current / 120) * 100) };
        },
    },
    {
        id: 'void_infusion',
        name: 'Forja do Vazio (Infusão)',
        description: 'Infundir equipamentos com Matéria do Vazio para obter atributos corrompidos.',
        icon: '🌌',
        era: 'industry',
        unlockRequirementText: 'Realizar 1 Ascensão ou alcançar Andar 120 na Torre',
        tab: 'skills',
        checkUnlocked: (state) => safeNonNegative(state.voidAscensions) >= 1 || safeNonNegative(state.highestFloor) >= 120,
        getProgress: (state) => {
            if (safeNonNegative(state.voidAscensions) >= 1) return { current: 120, max: 120, percentage: 100 };
            const current = Math.min(120, safeNonNegative(state.highestFloor));
            return { current, max: 120, percentage: Math.floor((current / 120) * 100) };
        },
    },

    // =========================================================================
    // ERA 5: GALÁXIA
    // =========================================================================
    {
        id: 'outer_space',
        name: 'Espaço Sideral (Galáxia)',
        description: 'Viaje no hiperespaço por setores, naves e forja estelar.',
        icon: '🪐',
        era: 'galaxy',
        unlockRequirementText: 'Pesquisar Dobra Espacial (M.E.G.) ou liberar Espaço Sideral',
        tab: 'combat',
        checkUnlocked: isGalaxyOpen,
        getProgress: (state) => {
            if (isGalaxyOpen(state)) return { current: GALAXY_BOSS_GATE, max: GALAXY_BOSS_GATE, percentage: 100 };
            return milestoneProgress(safeNonNegative(state.bossLevel), GALAXY_BOSS_GATE, false);
        },
    },
    {
        id: 'elemental_resonance',
        name: 'Templo Elemental',
        description: 'Desbloqueie passivas elementais usando essências de monstros.',
        icon: '🔮',
        era: 'galaxy',
        unlockRequirementText: 'Alcançar Andar 150 na Torre',
        tab: 'skills',
        checkUnlocked: (state) => safeNonNegative(state.highestFloor) >= 150,
        getProgress: (state) => {
            const current = Math.min(150, safeNonNegative(state.highestFloor));
            return { current, max: 150, percentage: Math.floor((current / 150) * 100) };
        },
    },
    {
        id: 'world_boss',
        name: 'Reide de Chefe Mundial',
        description: 'Enfrente Titãs massivos junto com outros guerreiros.',
        icon: '👹',
        era: 'galaxy',
        unlockRequirementText: 'Atingir Chefe Nv. 150 no Mundo Normal',
        tab: 'combat',
        checkUnlocked: (state) => safeNonNegative(state.bossLevel) >= 150,
        getProgress: (state) => {
            const current = Math.min(150, safeNonNegative(state.bossLevel));
            return { current, max: 150, percentage: Math.floor((current / 150) * 100) };
        },
    },
    {
        id: 'starlight',
        name: 'Luz Estelar (Automação)',
        description: 'Construa bots para automatizar compras, itens e ressurreições.',
        icon: '🔭',
        era: 'galaxy',
        unlockRequirementText: 'Alcançar Andar 180 na Torre',
        tab: 'system',
        checkUnlocked: (state) => safeNonNegative(state.highestFloor) >= 180,
        getProgress: (state) => {
            const current = Math.min(180, safeNonNegative(state.highestFloor));
            return { current, max: 180, percentage: Math.floor((current / 180) * 100) };
        },
    },
    {
        id: 'relic_chamber',
        name: 'Câmara de Relíquias',
        description: 'Equipe artefatos antigos que alteram as regras do jogo.',
        icon: '🏺',
        era: 'town',
        unlockRequirementText: 'Alcançar Andar 50 na Torre',
        tab: 'system',
        checkUnlocked: (state) => safeNonNegative(state.highestFloor) >= 50,
        getProgress: (state) => {
            const current = Math.min(50, safeNonNegative(state.highestFloor));
            return { current, max: 50, percentage: Math.floor((current / 50) * 100) };
        },
    },
];

export const getUnlocksState = (state: GameStateForUnlocks): Record<string, boolean> => {
    const safeState = normalizeState(state);
    const unlocks: Record<string, boolean> = {};
    FEATURES_LIST.forEach((f) => {
        unlocks[f.id] = f.checkUnlocked(safeState);
    });
    return unlocks;
};

export const getFeaturesByEra = (): Record<EraId, FeatureDefinition[]> => {
    const grouped: Record<EraId, FeatureDefinition[]> = {
        tower: [],
        town: [],
        backrooms: [],
        industry: [],
        galaxy: [],
    };
    for (const feature of FEATURES_LIST) {
        grouped[feature.era].push(feature);
    }
    return grouped;
};

export const getEraFeatureSummaries = (
    state: GameStateForUnlocks | null | undefined
): EraFeatureSummary[] => {
    const safeState = normalizeState(state);
    const gates = evaluateHardGatesList(safeState);
    const byEra = getFeaturesByEra();

    return gates.map((gate) => {
        const features = byEra[gate.era] ?? [];
        const unlockedCount = features.filter((f) => f.checkUnlocked(safeState)).length;
        const nextLockedFeature = features.find((f) => !f.checkUnlocked(safeState)) ?? null;
        return {
            era: gate.era,
            gate,
            features,
            unlockedCount,
            totalCount: features.length,
            nextLockedFeature,
        };
    });
};

export const getNextEraPackageMilestone = (
    state: GameStateForUnlocks | null | undefined
): NextEraPackageMilestone | null => {
    const summaries = getEraFeatureSummaries(state);
    for (const era of ERA_ORDER) {
        const summary = summaries.find((s) => s.era === era);
        if (summary && !summary.gate.unlocked) {
            return {
                era: summary.era,
                gate: summary.gate,
                upcomingFeatures: summary.features,
            };
        }
    }
    return null;
};
