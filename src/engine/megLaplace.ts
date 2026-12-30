import type { BackroomsExplorer, BackroomsResources } from './backrooms';

export const LAPLACE_UNLOCK_FLOOR = 20;
export const LAPLACE_SCIENCE_FLOOR = 22;
export const LAPLACE_LEADER_FLOOR = 23;

export type LaplaceStage = 'locked' | 'survivor' | 'scientist' | 'director';

export interface LaplaceLeadershipBonuses {
    stage: LaplaceStage;
    title: string;
    badge: string;
    subtitle: string;
    progressMult: number;
    resourceMult: number;
    instabilityGainMult: number;
    aidCooldownMult: number;
    passiveSummary: string[];
}

export type LaplaceAidId = 'rations' | 'stabilize' | 'chart_route';

export interface LaplaceAidDefinition {
    id: LaplaceAidId;
    title: string;
    effectLabel: string;
    description: string;
    cooldownMs: number;
}

export const LAPLACE_AIDS: Record<LaplaceAidId, LaplaceAidDefinition> = {
    rations: {
        id: 'rations',
        title: 'Rações & Água de Amêndoa',
        effectLabel: '+4 Água · +15 Sucata · +25 HP/Sanidade',
        description: 'Divide os suprimentos que acumulou nas galerias para recuperar o esquadrão ativo.',
        cooldownMs: 180_000,
    },
    stabilize: {
        id: 'stabilize',
        title: 'Ancorar Membrana',
        effectLabel: '-25% Instabilidade · +2 Peças',
        description: 'Aplica uma âncora artesanal improvisada para reduzir a instabilidade dimensional.',
        cooldownMs: 240_000,
    },
    chart_route: {
        id: 'chart_route',
        title: 'Atalho Cartografado',
        effectLabel: '+25% Progresso do Andar · +10 Sucata',
        description: 'Compartilha anotações antigas de passagens seguras para acelerar o avanço.',
        cooldownMs: 300_000,
    },
};

export const LAPLACE_AID_IDS: LaplaceAidId[] = ['rations', 'stabilize', 'chart_route'];

export interface LaplaceState {
    cooldowns: Record<LaplaceAidId, number>;
    helpCount: number;
}

export const createInitialLaplaceState = (): LaplaceState => ({
    cooldowns: {
        rations: 0,
        stabilize: 0,
        chart_route: 0,
    },
    helpCount: 0,
});

const safeTimestamp = (value: unknown): number =>
    typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;

export const hydrateLaplaceState = (saved: unknown): LaplaceState => {
    const base = createInitialLaplaceState();
    if (!saved || typeof saved !== 'object') return base;
    const raw = saved as Partial<LaplaceState>;
    const rawCooldowns = raw.cooldowns && typeof raw.cooldowns === 'object' ? raw.cooldowns : {};
    for (const id of LAPLACE_AID_IDS) {
        base.cooldowns[id] = safeTimestamp((rawCooldowns as Record<string, unknown>)[id]);
    }
    base.helpCount = safeTimestamp(raw.helpCount);
    return base;
};

export const isLaplaceUnlocked = (floor: number): boolean =>
    typeof floor === 'number' && Number.isFinite(floor) && floor >= LAPLACE_UNLOCK_FLOOR;

export const getLaplaceStage = (floor: number): LaplaceStage => {
    if (!isLaplaceUnlocked(floor)) return 'locked';
    if (floor >= LAPLACE_LEADER_FLOOR) return 'director';
    if (floor >= LAPLACE_SCIENCE_FLOOR) return 'scientist';
    return 'survivor';
};

export const getLaplaceLeadershipBonuses = (floor: number): LaplaceLeadershipBonuses => {
    const stage = getLaplaceStage(floor);
    if (stage === 'director') {
        return {
            stage,
            title: 'Diretor Laplace',
            badge: `Líder da M.E.G. · ${LAPLACE_LEADER_FLOOR}º+ Andar`,
            subtitle: 'Assume o comando da M.E.G., aplicando ciência avançada e disciplina de campo a toda a operação.',
            progressMult: 1.30,
            resourceMult: 1.25,
            instabilityGainMult: 0.70,
            aidCooldownMult: 0.80,
            passiveSummary: [
                '+30% Progresso de Andar',
                '+25% Recursos da M.E.G.',
                '-30% Ganho de Instabilidade',
                '-20% Recarga das Ajudas',
            ],
        };
    }
    if (stage === 'scientist') {
        return {
            stage,
            title: 'Laplace · Estrategista',
            badge: `Liderança & Ciência · ${LAPLACE_SCIENCE_FLOOR}º Andar`,
            subtitle: 'Passou a auxiliar o comando da M.E.G., revelando domínio científico e capacidade de liderança.',
            progressMult: 1.15,
            resourceMult: 1.15,
            instabilityGainMult: 0.85,
            aidCooldownMult: 1,
            passiveSummary: [
                '+15% Progresso de Andar',
                '+15% Recursos da M.E.G.',
                '-15% Ganho de Instabilidade',
            ],
        };
    }
    if (stage === 'survivor') {
        return {
            stage,
            title: 'Laplace',
            badge: `Sobrevivente · ${LAPLACE_UNLOCK_FLOOR}º Andar`,
            subtitle: 'Ex-pesquisador perdido nas Backrooms. Sobreviveu improvisando âncoras e mapeando atalhos.',
            progressMult: 1,
            resourceMult: 1,
            instabilityGainMult: 1,
            aidCooldownMult: 1,
            passiveSummary: [],
        };
    }
    return {
        stage: 'locked',
        title: 'Laplace',
        badge: `Transmissão Perdida · ${LAPLACE_UNLOCK_FLOOR}º Andar`,
        subtitle: 'Sinal ainda fora de alcance.',
        progressMult: 1,
        resourceMult: 1,
        instabilityGainMult: 1,
        aidCooldownMult: 1,
        passiveSummary: [],
    };
};

export const getLaplaceAidRemainingMs = (
    state: LaplaceState,
    aidId: LaplaceAidId,
    now: number
): number => {
    const readyAt = state.cooldowns[aidId] ?? 0;
    if (!Number.isFinite(readyAt) || !Number.isFinite(now)) return 0;
    return Math.max(0, readyAt - now);
};

export const formatLaplaceCooldown = (remainingMs: number): string => {
    const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

const LAPLACE_LORE_LINES = [
    'Perdi a conta dos ciclos aqui embaixo. A poeira dos arcos não envelhece... só o meu cabelo.',
    'Ouça o conselho de quem caiu cedo demais: Água de Amêndoa vale mais que qualquer espada neste lugar.',
    'Desenhei mapas inteiros que mudaram na manhã seguinte. Os únicos atalhos reais são os que cheiram a ferrugem.',
    'Vocês trouxeram gente da vila? Bom. Sozinho, até o silêncio aprende a falar seu nome.',
];

const LAPLACE_SCIENCE_LINES = [
    'Recalibrei os instrumentos do posto. A instabilidade não é aleatória — ela segue harmônicos que consigo prever.',
    'Com organização de verdade, cada agente rende o dobro sem desperdiçar Água de Amêndoa.',
    'Guardei meus cálculos por anos achando que nunca mais serviriam. É bom ver a ciência funcionando em equipe.',
];

const LAPLACE_DIRECTOR_LINES = [
    'Traje limpo, protocolo ativo. A partir de agora, a M.E.G. não apenas sobrevive — nós mapeamos e dominamos cada setor.',
    'Todos os postos reportam sincronizados. Mantenhamos o ganho de instabilidade baixo e o avanço constante.',
    'Passei tempo demais perdido nos corredores escuros. Hoje eu garanto que nenhum de vocês se perca aqui dentro.',
];

export interface LaplaceDialogueContext {
    floor: number;
    dimensionalInstability: number;
    explorers: BackroomsExplorer[];
    lineIndex?: number;
}

export const getLaplaceDialogue = ({
    floor,
    dimensionalInstability,
    explorers,
    lineIndex = 0,
}: LaplaceDialogueContext): string => {
    if (dimensionalInstability >= 70) {
        return 'O zumbido está forte demais! A membrana vai rasgar se não ancorarmos este andar agora.';
    }
    const active = explorers.filter(e => !e.benched);
    const injured = active.some(e => e.hp < e.maxHp * 0.4 || e.sanity < e.maxSanity * 0.4);
    if (injured) {
        return 'Seu pessoal está no limite. Peguem minhas rações e um gole de Água de Amêndoa antes de descerem mais.';
    }
    const stage = getLaplaceStage(floor);
    const pool = stage === 'director'
        ? LAPLACE_DIRECTOR_LINES
        : stage === 'scientist'
            ? LAPLACE_SCIENCE_LINES
            : LAPLACE_LORE_LINES;
    const idx = Math.abs(Math.floor(lineIndex)) % pool.length;
    return pool[idx];
};

export interface LaplaceAidInput {
    floor: number;
    state: LaplaceState;
    resources: BackroomsResources;
    explorers: BackroomsExplorer[];
    dimensionalInstability: number;
    floorProgress: number;
}

export interface LaplaceAidResult {
    success: boolean;
    message: string;
    state: LaplaceState;
    resources: BackroomsResources;
    explorers: BackroomsExplorer[];
    dimensionalInstability: number;
    floorProgress: number;
}

export const applyLaplaceAid = (
    aidId: LaplaceAidId,
    input: LaplaceAidInput,
    now: number
): LaplaceAidResult => {
    const def = LAPLACE_AIDS[aidId];
    if (!def) {
        return {
            success: false,
            message: 'Ajuda de Laplace inválida.',
            state: input.state,
            resources: input.resources,
            explorers: input.explorers,
            dimensionalInstability: input.dimensionalInstability,
            floorProgress: input.floorProgress,
        };
    }

    if (!isLaplaceUnlocked(input.floor)) {
        return {
            success: false,
            message: `Laplace só pode ser encontrado a partir do ${LAPLACE_UNLOCK_FLOOR}º andar.`,
            state: input.state,
            resources: input.resources,
            explorers: input.explorers,
            dimensionalInstability: input.dimensionalInstability,
            floorProgress: input.floorProgress,
        };
    }

    const remaining = getLaplaceAidRemainingMs(input.state, aidId, now);
    if (remaining > 0) {
        return {
            success: false,
            message: `Laplace ainda está preparando isso (${formatLaplaceCooldown(remaining)}).`,
            state: input.state,
            resources: input.resources,
            explorers: input.explorers,
            dimensionalInstability: input.dimensionalInstability,
            floorProgress: input.floorProgress,
        };
    }

    const cooldownMs = Math.round(def.cooldownMs * getLaplaceLeadershipBonuses(input.floor).aidCooldownMult);
    const nextState: LaplaceState = {
        cooldowns: { ...input.state.cooldowns, [aidId]: now + cooldownMs },
        helpCount: input.state.helpCount + 1,
    };

    if (aidId === 'rations') {
        const resources: BackroomsResources = {
            ...input.resources,
            almondWater: (input.resources.almondWater || 0) + 4,
            scrap: (input.resources.scrap || 0) + 15,
        };
        const explorers = input.explorers.map(e =>
            e.benched
                ? e
                : {
                    ...e,
                    hp: Math.min(e.maxHp, e.hp + 25),
                    sanity: Math.min(e.maxSanity, e.sanity + 25),
                }
        );
        return {
            success: true,
            message: 'Laplace dividiu rações: +4 Água, +15 Sucata e +25 HP/Sanidade para o esquadrão.',
            state: nextState,
            resources,
            explorers,
            dimensionalInstability: input.dimensionalInstability,
            floorProgress: input.floorProgress,
        };
    }

    if (aidId === 'stabilize') {
        const resources: BackroomsResources = {
            ...input.resources,
            anomalyParts: (input.resources.anomalyParts || 0) + 2,
        };
        const dimensionalInstability = Math.max(0, input.dimensionalInstability - 25);
        return {
            success: true,
            message: 'Laplace ancorou a membrana: -25% Instabilidade e +2 Peças de Anomalia.',
            state: nextState,
            resources,
            explorers: input.explorers,
            dimensionalInstability,
            floorProgress: input.floorProgress,
        };
    }

    const resources: BackroomsResources = {
        ...input.resources,
        scrap: (input.resources.scrap || 0) + 10,
    };
    const floorProgress = Math.min(100, input.floorProgress + 25);
    return {
        success: true,
        message: 'Laplace marcou um atalho seguro: +25% Progresso do Andar e +10 Sucata.',
        state: nextState,
        resources,
        explorers: input.explorers,
        dimensionalInstability: input.dimensionalInstability,
        floorProgress,
    };
};
