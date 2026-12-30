import {
    canBuildIndustry,
    isBackroomsOpen,
    isGalaxyOpen,
    isIndustryOpen,
    isTownOpen,
    type AccessRuleState,
} from './accessRules';

export type EmpireFlowNodeId = 'town' | 'backrooms' | 'industry' | 'galaxy' | 'starlight';
export type EmpireFlowNodeStatus = 'active' | 'bottleneck' | 'locked';

export interface EmpireFlowNode {
    id: EmpireFlowNodeId;
    label: string;
    feedsNext: string;
    status: EmpireFlowNodeStatus;
    targetDestination: string;
}

export interface EmpireFlowBottleneck {
    nodeId: EmpireFlowNodeId;
    title: string;
    reason: string;
    actionLabel: string;
    targetDestination: string;
    severity: 'blocked' | 'warning' | 'ready';
}

export interface EmpireFlowInput extends AccessRuleState {
    scrap?: number;
    steelPlates?: number;
    industryPowerDeficit?: boolean;
    starlight?: number;
}

export interface EmpireFlowDiagnosis {
    nodes: EmpireFlowNode[];
    bottleneck: EmpireFlowBottleneck;
    completedCount: number;
}

const safeNum = (value: unknown): number => {
    if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
    return Math.max(0, value);
};

const BASE_FLOW_NODES: ReadonlyArray<{
    id: EmpireFlowNodeId;
    label: string;
    feedsNext: string;
    targetDestination: string;
}> = [
    { id: 'town', label: 'Vila', feedsNext: 'Ouro, prédios e Posto M.E.G.', targetDestination: 'town' },
    { id: 'backrooms', label: 'M.E.G.', feedsNext: 'Sucata e tecnologias', targetDestination: 'backrooms' },
    { id: 'industry', label: 'Indústria', feedsNext: 'Placas de aço e energia', targetDestination: 'industry' },
    { id: 'galaxy', label: 'Galáxia', feedsNext: 'Minérios cósmicos e frota', targetDestination: 'galaxy' },
    { id: 'starlight', label: 'Luz Estelar', feedsNext: 'Automação permanente', targetDestination: 'starlight' },
];

/**
 * Diagnostica automaticamente o gargalo atual na cadeia:
 * Vila → M.E.G. → Indústria → Galáxia → Luz Estelar.
 */
export const diagnoseEmpireFlow = (input?: EmpireFlowInput | null): EmpireFlowDiagnosis => {
    const state: EmpireFlowInput = input && typeof input === 'object' ? input : {};
    const bossLevel = safeNum(state.bossLevel);
    const highestFloor = safeNum(state.highestFloor);
    const scrap = safeNum(state.scrap);
    const starlight = safeNum(state.starlight);
    const powerDeficit = Boolean(state.industryPowerDeficit);

    const townOpen = isTownOpen(state);
    const backroomsOpen = isBackroomsOpen(state);
    const industryOpen = isIndustryOpen(state);
    const galaxyOpen = isGalaxyOpen(state);
    const starlightOpen = highestFloor >= 180 || starlight > 0;

    const openFlags: Record<EmpireFlowNodeId, boolean> = {
        town: townOpen,
        backrooms: backroomsOpen,
        industry: industryOpen,
        galaxy: galaxyOpen,
        starlight: starlightOpen,
    };

    let bottleneck: EmpireFlowBottleneck;

    if (!townOpen) {
        bottleneck = {
            nodeId: 'town',
            title: 'Liberar a Vila',
            reason: 'Próximo marco: alcançar Andar 10 na Torre ou Chefe Nv. 10 no Mundo Normal.',
            actionLabel: 'Subir Torre',
            targetDestination: 'tower',
            severity: 'blocked',
        };
    } else if (!backroomsOpen) {
        const needsLevel = bossLevel < 30 && highestFloor < 30;
        bottleneck = {
            nodeId: 'backrooms',
            title: 'Estabelecer Posto M.E.G.',
            reason: needsLevel
                ? 'Próximo marco: atingir Chefe Nv. 30 no Mundo Normal ou Andar 30 na Torre.'
                : 'Marco atingido! Construa o Posto Avançado M.E.G. na Vila.',
            actionLabel: needsLevel ? 'Subir Torre' : 'Ir para a Vila',
            targetDestination: needsLevel ? 'tower' : 'town',
            severity: 'blocked',
        };
    } else if (!industryOpen) {
        const readyToBuild = canBuildIndustry(state);
        bottleneck = {
            nodeId: 'industry',
            title: 'Erguer a Indústria',
            reason: readyToBuild
                ? 'Tecnologia pronta! Construa o Complexo Industrial na Vila.'
                : 'Pesquise tecnologia no M.E.G. ou alcance o Andar 50 na Torre.',
            actionLabel: readyToBuild ? 'Ir para a Vila' : 'Abrir M.E.G.',
            targetDestination: readyToBuild ? 'town' : 'backrooms',
            severity: 'blocked',
        };
    } else if (powerDeficit) {
        bottleneck = {
            nodeId: 'industry',
            title: 'Déficit de Energia na Indústria',
            reason: 'Indústria parada por falta de energia. Construa geradores para retomar a produção.',
            actionLabel: 'Abrir Indústria',
            targetDestination: 'industry',
            severity: 'warning',
        };
    } else if (scrap < 10 && !galaxyOpen) {
        bottleneck = {
            nodeId: 'backrooms',
            title: 'Falta Sucata do M.E.G.',
            reason: 'Indústria parada por falta de Sucata do M.E.G. Envie exploradores nas Backrooms.',
            actionLabel: 'Abrir M.E.G.',
            targetDestination: 'backrooms',
            severity: 'warning',
        };
    } else if (!galaxyOpen) {
        const canPushBoss = bossLevel >= 100;
        bottleneck = {
            nodeId: 'galaxy',
            title: 'Abrir a Rota Galáctica',
            reason: canPushBoss
                ? 'Chefe Nv. 100 atingido! Libere o Espaço Sideral para lançar a frota.'
                : 'Pesquise Dobra Espacial no M.E.G. ou atinja Chefe Nv. 100 no Mundo Normal.',
            actionLabel: canPushBoss ? 'Ir para Galáxia' : 'Abrir M.E.G.',
            targetDestination: canPushBoss ? 'galaxy' : 'backrooms',
            severity: 'blocked',
        };
    } else if (!starlightOpen) {
        bottleneck = {
            nodeId: 'starlight',
            title: 'Ativar Luz Estelar',
            reason: 'Próximo marco: alcançar Andar 180 na Torre ou reiniciar a Torre no Andar 20+.',
            actionLabel: 'Subir Torre',
            targetDestination: 'tower',
            severity: 'blocked',
        };
    } else {
        bottleneck = {
            nodeId: 'starlight',
            title: 'Ciclo Completo Ativo',
            reason: 'Todas as Eras estão conectadas. Reinvista Luz Estelar e frotas para escalar.',
            actionLabel: 'Abrir Luz Estelar',
            targetDestination: 'starlight',
            severity: 'ready',
        };
    }

    const nodes: EmpireFlowNode[] = BASE_FLOW_NODES.map(base => {
        let status: EmpireFlowNodeStatus = openFlags[base.id] ? 'active' : 'locked';
        if (base.id === bottleneck.nodeId && bottleneck.severity !== 'ready') {
            status = 'bottleneck';
        }
        return { ...base, status };
    });

    const completedCount = nodes.filter(n => openFlags[n.id]).length;

    return {
        nodes,
        bottleneck,
        completedCount,
    };
};
