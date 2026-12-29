import type { Building } from './types';
import {
    BACKROOMS_BOSS_GATE, BACKROOMS_FLOORS, GALAXY_BOSS_GATE, GUILD_FLOOR_GATE, INDUSTRY_FLOOR_GATE,
    canBuildIndustry, isBackroomsOpen, isGalaxyOpen, isGuildOpen, isIndustryOpen, isTownOpen, milestoneProgress
} from './accessRules';

export type ProgressionBranch = 'main' | 'left' | 'right';

export interface ProgressionGameState {
    bossLevel?: number;
    highestFloor?: number;
    voidAscensions?: number;
    buildings?: Building[];
    outerSpaceUnlocked?: boolean;
    riftsUnlocked?: boolean;
    backroomsUnlockedTechs?: string[];
    backroomsFloor?: number;
    hasGuild?: boolean;
    guildLevel?: number;
    mobaWarActive?: boolean;
    playerTerritoriesCount?: number;
    industryUnlocked?: boolean;
}

export interface ProgressionNode {
    id: string;
    featureId?: string;
    name: string;
    shortName: string;
    description: string;
    icon: string;
    branch: ProgressionBranch;
    parentId?: string | null;
    unlockRequirementText: string;
    checkUnlocked: (state: ProgressionGameState) => boolean;
    getProgress: (state: ProgressionGameState) => { current: number; max: number; percentage: number };
    navigationTarget?: string; // Modal or screen trigger
    ariaAdvice?: string; // Dica e aconselhamento exclusivo da Aria para liberar e conquistar o modo
}

export interface EvaluatedProgressionNode extends ProgressionNode {
    isUnlocked: boolean;
    isParentUnlocked: boolean;
    progress: { current: number; max: number; percentage: number };
    status: 'unlocked' | 'in_progress' | 'locked';
}

/**
 * Definição dos nós da Árvore de Progressão do RPG Eternal
 * Linha Superior (Fluxo Principal): Torre infinita → Vila → Boss mundial
 * Ramificação Esquerda: Vila → Guildas → GVG / Conquista do andar
 * Ramificação Direita: Vila → Backroom → Conquista do andar / Tecnologia → Indústria → Galáxia
 */
export const PROGRESSION_NODES: ProgressionNode[] = [
    // ==========================================
    // LINHA SUPERIOR (FLUXO PRINCIPAL)
    // ==========================================
    {
        id: 'tower',
        featureId: 'tower',
        name: 'Torre da Eternidade',
        shortName: 'Torre Infinita',
        description: 'Enfrente andares infinitos de monstros por ouro, glória e ascensão.',
        icon: '🏰',
        branch: 'main',
        parentId: null,
        unlockRequirementText: 'Disponível no início',
        navigationTarget: 'tower',
        ariaAdvice: 'Suba os andares da Torre Infinita para acumular poder inicial e ouro. Ao atingir o Andar 10, você encontrará a Vila da Aliança!',
        checkUnlocked: () => true,
        getProgress: (state) => {
            const current = Math.max(1, state.highestFloor ?? 1);
            return { current, max: current, percentage: 100 };
        }
    },
    {
        id: 'town',
        featureId: 'town',
        name: 'Vila da Aliança',
        shortName: 'Vila',
        description: 'Centro de civilização, construções estratégicas e economia do reino.',
        icon: '🏡',
        branch: 'main',
        parentId: 'tower',
        unlockRequirementText: 'Alcançar Andar 10 na Torre ou Chefe Nv. 10',
        navigationTarget: 'town',
        ariaAdvice: 'A Vila é o ponto de conexão de todo o reino! A partir dela surgem os dois grandes caminhos: as Guildas e as Backrooms, além do Boss Mundial.',
        checkUnlocked: (state) => {
            const floor = state.highestFloor ?? 1;
            const boss = state.bossLevel ?? 0;
            return floor >= 10 || boss >= 10;
        },
        getProgress: (state) => {
            const floor = Math.max(0, state.highestFloor ?? 1);
            const boss = Math.max(0, state.bossLevel ?? 0);
            const current = Math.min(10, Math.max(floor, boss));
            return { current, max: 10, percentage: Math.floor((current / 10) * 100) };
        }
    },
    {
        id: 'world_boss',
        featureId: 'world_boss',
        name: 'Reide de Chefe Mundial',
        shortName: 'Boss Mundial',
        description: 'Confronte Titãs Colossais com todo o poder acumulado da sua guilda e vila.',
        icon: '👹',
        branch: 'main',
        parentId: 'town',
        unlockRequirementText: 'Vila Ativa + Atingir Chefe Nv. 150',
        navigationTarget: 'world_boss',
        ariaAdvice: 'Com a Vila ativa e alcançando o Chefe Nv. 150, Titãs colossais surgem em reides mundiais! Reúna seu melhor esquadrão.',
        checkUnlocked: (state) => {
            const townUnlocked = (state.highestFloor ?? 1) >= 10 || (state.bossLevel ?? 0) >= 10;
            const boss = state.bossLevel ?? 0;
            return townUnlocked && boss >= 150;
        },
        getProgress: (state) => {
            const boss = Math.max(0, state.bossLevel ?? 0);
            const current = Math.min(150, boss);
            return { current, max: 150, percentage: Math.floor((current / 150) * 100) };
        }
    },

    // ==========================================
    // RAMIFICAÇÃO ESQUERDA (A PARTIR DE VILA)
    // ==========================================
    {
        id: 'guilds',
        featureId: 'guild_hall',
        name: 'Sede da Guilda',
        shortName: 'Guildas',
        description: 'Reúna guerreiros lendários, construa monumentos e lidere sua aliança.',
        icon: '🛡️',
        branch: 'left',
        parentId: 'town',
        unlockRequirementText: `Andar ${GUILD_FLOOR_GATE} da Torre + construir a Sede da Guilda na Vila`,
        navigationTarget: 'guild',
        ariaAdvice: `Alcance o Andar ${GUILD_FLOOR_GATE} da Torre e construa a Sede na Vila: assim você funda sua guilda para disputar territórios e guerras!`,
        checkUnlocked: (state) => isTownOpen(state) && isGuildOpen(state),
        getProgress: (state) => milestoneProgress(state.highestFloor ?? 1, GUILD_FLOOR_GATE, isGuildOpen(state))
    },
    {
        id: 'gvg',
        featureId: 'guild_war',
        name: 'Guerra de Guildas (GVG)',
        shortName: 'GVG',
        description: 'Batalha MOBA e captura de bandeira em tempo real contra guildas rivais.',
        icon: '⚔️',
        branch: 'left',
        parentId: 'guilds',
        unlockRequirementText: 'Guilda Desbloqueada + Convocação de Guerra',
        navigationTarget: 'guild_war',
        ariaAdvice: 'Modo MOBA de Guerra de Guilda! Destrua as torres adversárias, defenda as rotas e capture a bandeira da vitória!',
        checkUnlocked: (state) => {
            const guildsUnlocked = PROGRESSION_NODES.find(n => n.id === 'guilds')?.checkUnlocked(state) ?? false;
            return guildsUnlocked;
        },
        getProgress: (state) => {
            const isUnlocked = PROGRESSION_NODES.find(n => n.id === 'guilds')?.checkUnlocked(state) ?? false;
            return { current: isUnlocked ? 1 : 0, max: 1, percentage: isUnlocked ? 100 : 0 };
        }
    },
    {
        id: 'guild_conquest',
        featureId: 'guild_territories',
        name: 'Conquista de Andar da Guilda',
        shortName: 'Conquista do Andar',
        description: 'Domine territórios no mapa estratégico e expanda a influência da guilda.',
        icon: '🚩',
        branch: 'left',
        parentId: 'guilds',
        unlockRequirementText: 'Guilda Desbloqueada + Mapa de Territórios',
        navigationTarget: 'guild_war',
        ariaAdvice: 'Conquiste andares e territórios no mapa estratégico da guilda para arrecadar tributos e fortalecer todos os membros!',
        checkUnlocked: (state) => {
            const guildsUnlocked = PROGRESSION_NODES.find(n => n.id === 'guilds')?.checkUnlocked(state) ?? false;
            return guildsUnlocked;
        },
        getProgress: (state) => {
            const count = state.playerTerritoriesCount ?? 0;
            const current = Math.min(5, count);
            const guildsUnlocked = PROGRESSION_NODES.find(n => n.id === 'guilds')?.checkUnlocked(state) ?? false;
            return {
                current: guildsUnlocked ? current : 0,
                max: 5,
                percentage: guildsUnlocked ? Math.floor((current / 5) * 100) : 0
            };
        }
    },

    // ==========================================
    // RAMIFICAÇÃO DIREITA (A PARTIR DE VILA)
    // ==========================================
    {
        id: 'backroom',
        featureId: 'backrooms_manager',
        name: 'Posto Avançado Backroom (M.E.G.)',
        shortName: 'Backroom',
        description: 'Explore as salas liminares misteriosas e resgate tecnologias anômalas.',
        icon: '🏢',
        branch: 'right',
        parentId: 'town',
        unlockRequirementText: 'Chefe Nv. 30 + construir o Posto M.E.G. na Vila',
        navigationTarget: 'backrooms',
        ariaAdvice: 'Cuidado onde pisa! Estabeleça o Posto M.E.G. na Vila (Chefe Nv. 30) para explorar salas liminares e recuperar artefatos dimensionais.',
        checkUnlocked: (state) => isTownOpen(state) && isBackroomsOpen(state),
        getProgress: (state) => milestoneProgress(state.bossLevel ?? 0, BACKROOMS_BOSS_GATE, isBackroomsOpen(state))
    },
    {
        id: 'backrooms_conquest',
        featureId: 'backrooms_floors',
        name: 'Conquista de Andares Liminares',
        shortName: 'Conquista do Andar',
        description: 'Desbrave e domine níveis perigosos ao longo de 100 andares e 7 eras das Backrooms.',
        icon: '🚪',
        branch: 'right',
        parentId: 'backroom',
        unlockRequirementText: 'Backroom Desbloqueada + Expedição de Andares',
        navigationTarget: 'backrooms',
        ariaAdvice: 'São 100 andares liminares em 7 eras. Use Água de Amêndoa para manter a sanidade dos seus exploradores!',
        checkUnlocked: (state) => {
            const backroomUnlocked = PROGRESSION_NODES.find(n => n.id === 'backroom')?.checkUnlocked(state) ?? false;
            return backroomUnlocked;
        },
        getProgress: (state) => {
            const backroomUnlocked = PROGRESSION_NODES.find(n => n.id === 'backroom')?.checkUnlocked(state) ?? false;
            const floor = state.backroomsFloor ?? 1;
            const current = Math.min(BACKROOMS_FLOORS, Math.max(1, floor));
            return {
                current: backroomUnlocked ? current : 0,
                max: BACKROOMS_FLOORS,
                percentage: backroomUnlocked ? Math.floor((current / BACKROOMS_FLOORS) * 100) : 0
            };
        }
    },
    {
        id: 'backrooms_tech',
        featureId: 'backrooms_tech',
        name: 'Tecnologia M.E.G.',
        shortName: 'Tecnologia',
        description: 'Laboratório científico com matriz de pesquisa de ponta e nanociência.',
        icon: '🔬',
        branch: 'right',
        parentId: 'backroom',
        unlockRequirementText: 'Backroom Desbloqueada + Pesquisa Científica',
        navigationTarget: 'backrooms',
        ariaAdvice: 'Pesquise nanociência e antimatéria no laboratório M.E.G. O Pacote Dimensional abrirá o caminho para a Indústria pesada!',
        checkUnlocked: (state) => {
            const backroomUnlocked = PROGRESSION_NODES.find(n => n.id === 'backroom')?.checkUnlocked(state) ?? false;
            return backroomUnlocked;
        },
        getProgress: (state) => {
            const backroomUnlocked = PROGRESSION_NODES.find(n => n.id === 'backroom')?.checkUnlocked(state) ?? false;
            const techCount = (state.backroomsUnlockedTechs ?? []).length;
            const current = Math.min(5, techCount);
            return {
                current: backroomUnlocked ? current : 0,
                max: 5,
                percentage: backroomUnlocked ? Math.floor((current / 5) * 100) : 0
            };
        }
    },
    {
        id: 'industry',
        featureId: 'industry',
        name: 'Complexo Industrial & Automação',
        shortName: 'Indústria',
        description: 'Linhas de montagem, fundições pesadas e manufatura de ponta.',
        icon: '🏭',
        branch: 'right',
        parentId: 'backrooms_tech',
        unlockRequirementText: 'Tecnologia M.E.G. ou Andar 50 + construir a Indústria na Vila',
        navigationTarget: 'industry',
        ariaAdvice: 'Automação industrial e fundição pesada! A Indústria manufatura as ligas essenciais para a construção da nave estelar.',
        checkUnlocked: (state) => isTownOpen(state) && isIndustryOpen(state),
        getProgress: (state) => isIndustryOpen(state) || isBackroomsOpen(state)
            ? milestoneProgress(canBuildIndustry(state) ? INDUSTRY_FLOOR_GATE : state.highestFloor ?? 1, INDUSTRY_FLOOR_GATE, isIndustryOpen(state))
            : { current: 0, max: INDUSTRY_FLOOR_GATE, percentage: 0 }
    },
    {
        id: 'galaxy',
        featureId: 'outer_space',
        name: 'Conquista Galáctica (Espaço Sideral)',
        shortName: 'Galáxia',
        description: 'Voe pelo cosmos, colonize sistemas estelares e forje naves capitânia.',
        icon: '🪐',
        branch: 'right',
        parentId: 'industry',
        unlockRequirementText: 'Dobra Espacial (M.E.G.), ou Indústria ativa + Chefe Nv. 100',
        navigationTarget: 'galaxy',
        ariaAdvice: 'O ápice da tecnologia! Com a Dobra Espacial e a Indústria pesada, viaje pelo cosmos, conquiste setores e forje naves capitânia!',
        checkUnlocked: (state) => isGalaxyOpen(state),
        getProgress: (state) => isGalaxyOpen(state)
            ? { current: 1, max: 1, percentage: 100 }
            : milestoneProgress(state.bossLevel ?? 0, GALAXY_BOSS_GATE, false)
    }
];

/**
 * Avalia o estado de um nó específico da progressão com tratamento defensivo
 */
export function evaluateProgressionNode(
    node: ProgressionNode,
    state: ProgressionGameState | null | undefined
): EvaluatedProgressionNode {
    const safeState: ProgressionGameState = state ?? {};

    // Avalia o pai
    let isParentUnlocked = true;
    if (node.parentId) {
        const parentNode = PROGRESSION_NODES.find(n => n.id === node.parentId);
        isParentUnlocked = parentNode ? parentNode.checkUnlocked(safeState) : true;
    }

    let isUnlocked = false;
    let progress = { current: 0, max: 1, percentage: 0 };

    try {
        isUnlocked = node.checkUnlocked(safeState);
        progress = node.getProgress(safeState);
    } catch {
        isUnlocked = false;
        progress = { current: 0, max: 1, percentage: 0 };
    }

    let status: 'unlocked' | 'in_progress' | 'locked' = 'locked';
    if (isUnlocked) {
        status = 'unlocked';
    } else if (isParentUnlocked && progress.percentage > 0) {
        status = 'in_progress';
    }

    return {
        ...node,
        isUnlocked,
        isParentUnlocked,
        progress,
        status
    };
}

/**
 * Retorna todos os nós de uma ramificação específica
 */
export function getBranchNodes(branch: ProgressionBranch): ProgressionNode[] {
    return PROGRESSION_NODES.filter(node => node.branch === branch);
}

/**
 * Retorna o mapa completo avaliado da árvore de progressão
 */
export function evaluateProgressionTree(
    state: ProgressionGameState | null | undefined
): Record<string, EvaluatedProgressionNode> {
    const result: Record<string, EvaluatedProgressionNode> = {};
    for (const node of PROGRESSION_NODES) {
        result[node.id] = evaluateProgressionNode(node, state);
    }
    return result;
}

/**
 * Encontra um nó pelo ID de forma segura
 */
export function getProgressionNodeById(id: string): ProgressionNode | undefined {
    return PROGRESSION_NODES.find(n => n.id === id);
}
