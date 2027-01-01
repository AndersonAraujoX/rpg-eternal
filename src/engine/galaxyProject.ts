import { MAX_GALAXY_PROJECT_SLOTS } from './globalSynergies';
import { SPACE_ORES } from './spaceFleet';
import type { GalaxySector } from './types';

/**
 * O Farol da Singularidade: o projeto que encerra a Fronteira Cósmica, no mesmo molde das cotas de era da Indústria.
 * As etapas são em ordem; os minérios podem ser entregues aos poucos.
 */
export type GalaxyProjectStage = 0 | 1 | 2 | 3;

export interface GalaxyProjectState {
    /** Etapas já concluídas */
    stage: GalaxyProjectStage;
    /** Minérios entregues à etapa em andamento */
    delivered: Record<string, number>;
}

export interface GalaxyProjectDefinition {
    stage: 1 | 2 | 3;
    name: string;
    sectors?: number;
    rockets?: number;
    sectorIds?: readonly string[];
    ores?: Readonly<Record<string, number>>;
    reward: string;
    /** Falas da guia (Era Cósmica), ao concluir */
    guideLines: readonly string[];
    entityLine: string;
}

export const GALAXY_PROJECT_NAME = 'Farol da Singularidade';
export const INITIAL_GALAXY_PROJECT: GalaxyProjectState = { stage: 0, delivered: {} };
export const LAST_PROJECT_STAGE = 3;

export const GALAXY_PROJECT_STAGES: readonly GalaxyProjectDefinition[] = [
    {
        stage: 1, name: 'Fundação do Farol', sectors: 6,
        ores: { starlight_ore: 2000, void_alloy: 1000 },
        reward: '+25% de toda a Luz Estelar',
        guideLines: [
            'A base do Farol está de pé. Dá para ver a luz dela até da nossa Vila.',
            'Seis setores respondem ao mesmo sinal. Agora precisamos de doze, e de foguetes para erguer o resto.'
        ],
        entityLine: 'Uma luz onde só havia silêncio. Faz eras que ninguém acende nada aqui. Continue, e terei de olhar.'
    },
    {
        stage: 2, name: 'Coração Estelar', sectors: 12, rockets: 10,
        reward: '+1 slot de Protocolo de Sinergia e +5% de chance de item perfeito na Forja Estelar',
        guideLines: [
            'O Coração está batendo! Cada foguete que lançamos virou parte dele.',
            'Só faltam os dois lugares que ninguém atravessou: o Ponto Ômega e o Abismo da Singularidade.'
        ],
        entityLine: 'Seu Farol já ilumina os selos que eu guardo. Além do Ômega há um Abismo. Foi de lá que eu vim.'
    },
    {
        stage: 3, name: 'O Último Horizonte', sectorIds: ['g10', 'g18'],
        reward: 'Farol aceso: mais +25% de toda a Luz Estelar e a Fronteira Cósmica concluída',
        guideLines: [
            'O Farol acendeu. Do Ponto Ômega ao Abismo, não existe mais escuro na nossa Galáxia.',
            'Começamos com uma espada quebrada e um vilarejo em cinzas. Olha onde chegamos.',
            'Quem estiver perdido lá fora vai ver esta luz e saber para onde voltar. Obrigada por ter me trazido até aqui.'
        ],
        entityLine: 'Guardei este fim para que ninguém o alcançasse, e você o transformou em porto. Meu posto termina aqui, viajante. O horizonte agora é seu.'
    }
];

const count = (value: unknown): number => typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;

/** Saves antigos ou corrompidos: etapa inválida volta ao início e entrega nunca passa da cota. */
export const sanitizeGalaxyProject = (saved: unknown): GalaxyProjectState => {
    if (!saved || typeof saved !== 'object') return INITIAL_GALAXY_PROJECT;
    const raw = saved as { stage?: unknown; delivered?: unknown };
    const stage = Math.min(LAST_PROJECT_STAGE, count(raw.stage)) as GalaxyProjectStage;
    const given = (raw.delivered && typeof raw.delivered === 'object' ? raw.delivered : {}) as Record<string, unknown>;
    const delivered: Record<string, number> = {};
    for (const [ore, required] of Object.entries(GALAXY_PROJECT_STAGES[stage]?.ores ?? {})) {
        const amount = Math.min(required, count(given[ore]));
        if (amount > 0) delivered[ore] = amount;
    }
    return { stage, delivered };
};

export interface ProjectLine {
    id: string;
    label: string;
    current: number;
    required: number;
    done: boolean;
    /** Só nas linhas de minério */
    oreId?: string;
    hint?: string;
}

export interface ProjectInput {
    project: GalaxyProjectState;
    galaxy: readonly GalaxySector[];
    rocketsLaunched?: number;
    megTechs?: readonly string[];
}

/** A etapa em andamento; `null` com o Farol aceso. */
export const getCurrentStage = (project: GalaxyProjectState): GalaxyProjectDefinition | null =>
    GALAXY_PROJECT_STAGES[project.stage] ?? null;

export const getStageLines = (def: GalaxyProjectDefinition, { project, galaxy, rocketsLaunched, megTechs }: ProjectInput): ProjectLine[] => {
    const line = (id: string, label: string, current: number, required: number, extra: Partial<ProjectLine> = {}): ProjectLine =>
        ({ id, label, current: Math.min(current, required), required, done: current >= required, ...extra });
    const lines: ProjectLine[] = [];
    if (def.sectors) lines.push(line('sectors', 'Setores conquistados', galaxy.filter(s => s.isOwned).length, def.sectors));
    if (def.rockets) {
        lines.push(line('rockets', 'Foguetes lançados', count(rocketsLaunched), def.rockets, { hint: 'Lance foguetes no Silo da Indústria.' }));
    }
    for (const id of def.sectorIds ?? []) {
        const sector = galaxy.find(s => s.id === id);
        const hidden = id === 'g18' && !sector?.isOwned && megTechs !== undefined && !megTechs.includes('cosmic_radar');
        lines.push(line(id, `Conquistar ${sector?.name ?? id}`, sector?.isOwned ? 1 : 0, 1,
            hidden ? { hint: 'Oculto: depende da pesquisa Radar Cósmico, na M.E.G.' } : {}));
    }
    for (const [oreId, required] of Object.entries(def.ores ?? {})) {
        lines.push(line(oreId, SPACE_ORES[oreId]?.name ?? oreId, project.delivered[oreId] ?? 0, required, { oreId }));
    }
    return lines;
};

/** Entrega o que houver em estoque, até a cota; `null` se não há nada a entregar. */
export const deliverOres = (
    project: GalaxyProjectState, spaceOres: Readonly<Record<string, number>>
): { project: GalaxyProjectState; spaceOres: Record<string, number>; spent: Record<string, number> } | null => {
    const delivered = { ...project.delivered };
    const ores = { ...spaceOres };
    const spent: Record<string, number> = {};
    for (const [oreId, required] of Object.entries(getCurrentStage(project)?.ores ?? {})) {
        const amount = Math.min(required - (delivered[oreId] ?? 0), count(ores[oreId]));
        if (amount <= 0) continue;
        delivered[oreId] = (delivered[oreId] ?? 0) + amount;
        ores[oreId] -= amount;
        spent[oreId] = amount;
    }
    return Object.keys(spent).length > 0 ? { project: { ...project, delivered }, spaceOres: ores, spent } : null;
};

export const canCompleteStage = (input: ProjectInput): boolean => {
    const def = getCurrentStage(input.project);
    return def !== null && getStageLines(def, input).every(l => l.done);
};

/** Conclui a etapa em andamento; `null` enquanto faltar algo. */
export const completeStage = (input: ProjectInput): { project: GalaxyProjectState; completed: GalaxyProjectDefinition } | null => {
    const completed = getCurrentStage(input.project);
    return completed && canCompleteStage(input) ? { project: { stage: completed.stage, delivered: {} }, completed } : null;
};

export interface GalaxyProjectBonuses {
    starlightMult: number;
    protocolSlots: number;
    forgePerfectBonus: number;
}

export const getProjectBonuses = (stage: GalaxyProjectStage): GalaxyProjectBonuses => ({
    starlightMult: 1 + (stage >= 1 ? 0.25 : 0) + (stage >= 3 ? 0.25 : 0),
    protocolSlots: stage >= 2 ? MAX_GALAXY_PROJECT_SLOTS : 0,
    forgePerfectBonus: stage >= 2 ? 0.05 : 0
});
