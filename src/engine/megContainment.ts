import {
    BACKROOMS_ENTITIES,
    type BackroomsClass, type BackroomsExplorer, type BackroomsResearch, type BackroomsResources, type ContainedEntity
} from './backrooms';
import { MEG_ROLE_LABELS } from './megEras';
import { getStudiedCost } from './megSquadRoles';

interface ContainmentRule {
    /** Pessoas da equipe necessárias */
    people: number;
    /** Funções que precisam estar no grupo */
    roles: BackroomsClass[];
    /** Fração da vida e da sanidade máximas perdida por cada um */
    hpLoss: number;
    sanityLoss: number;
}

/** Quanto mais perigosa a criatura, maior o grupo e pior ele volta. */
export const CONTAINMENT_RULES: Record<ContainedEntity['danger'], ContainmentRule> = {
    low: { people: 1, roles: [], hpLoss: 0.15, sanityLoss: 0.15 },
    medium: { people: 2, roles: ['soldier'], hpLoss: 0.3, sanityLoss: 0.25 },
    high: { people: 3, roles: ['soldier', 'scientist'], hpLoss: 0.4, sanityLoss: 0.35 },
    deadly: { people: 4, roles: ['soldier', 'scientist'], hpLoss: 0.45, sanityLoss: 0.45 }
};

const READY_RATIO = 0.5;
const SUIT_PROTECTION = 0.22;

/** Gente da M.E.G. em condições de encarar uma criatura. Heróis não participam. */
export const getContainmentCrew = (explorers: BackroomsExplorer[]): BackroomsExplorer[] =>
    explorers.filter(e => !e.heroId
        && (e.status === 'idle' || e.status === 'exploring')
        && e.hp >= e.maxHp * READY_RATIO && e.sanity >= e.maxSanity * READY_RATIO);

export interface ContainmentPlan {
    ready: boolean;
    team: BackroomsExplorer[];
    /** Ex.: "Guarda", "2 pessoas" */
    missing: string[];
}

/** Monta o grupo: primeiro as funções exigidas, depois guardas e quem estiver mais inteiro. */
export function planContainment(entity: ContainedEntity, explorers: BackroomsExplorer[]): ContainmentPlan {
    const rule = CONTAINMENT_RULES[entity.danger];
    const crew = getContainmentCrew(explorers).sort((a, b) =>
        Number(b.classType === 'soldier') - Number(a.classType === 'soldier') || b.hp / b.maxHp - a.hp / a.maxHp);
    const team: BackroomsExplorer[] = [];
    const missing: string[] = [];
    for (const role of rule.roles) {
        const member = crew.find(e => e.classType === role && !team.includes(e));
        if (member) team.push(member);
        else missing.push(MEG_ROLE_LABELS[role].label);
    }
    for (const member of crew) {
        if (team.length + missing.length >= rule.people) break;
        if (!team.includes(member)) team.push(member);
    }
    const people = rule.people - team.length - missing.length;
    if (people > 0) missing.push(people === 1 ? '1 pessoa' : `${people} pessoas`);
    return { ready: missing.length === 0, team, missing };
}

/** Texto curto do grupo exigido, ex.: "3 pessoas, com Guarda e Pesquisador". */
export function describeContainment(entity: ContainedEntity): string {
    const { people, roles } = CONTAINMENT_RULES[entity.danger];
    const count = people === 1 ? '1 pessoa' : `${people} pessoas`;
    return roles.length ? `${count}, com ${roles.map(r => MEG_ROLE_LABELS[r].label).join(' e ')}` : count;
}

/** O grupo volta ferido e vai descansar. Ninguém se perde numa contenção. */
export function applyContainmentToll(entity: ContainedEntity, team: BackroomsExplorer[], explorers: BackroomsExplorer[]): BackroomsExplorer[] {
    const rule = CONTAINMENT_RULES[entity.danger];
    const ids = new Set(team.map(e => e.id));
    return explorers.map(e => {
        if (!ids.has(e.id)) return e;
        const guard = (e.classType === 'soldier' ? 0.6 : 1) * (1 - e.equipment.suit * SUIT_PROTECTION);
        const focus = e.classType === 'scientist' ? 0.65 : 1;
        return {
            ...e,
            hp: Math.max(1, e.hp - e.maxHp * rule.hpLoss * guard),
            sanity: Math.max(1, e.sanity - e.maxSanity * rule.sanityLoss * focus),
            status: 'resting' as const,
            returnSector: e.assignedLevel ?? e.returnSector ?? null,
            assignedLevel: null
        };
    });
}

const isContained = (id: string, contained: ContainedEntity[]): boolean =>
    contained.some(e => (e.entityId || e.id) === id);

/** Criatura que ainda precisa ser contida para estudar a tecnologia; null se já foi. */
export function getMissingCreature(tech: BackroomsResearch, contained: ContainedEntity[]): ContainedEntity | null {
    if (isContained(tech.creatureId, contained)) return null;
    return BACKROOMS_ENTITIES.find(e => e.id === tech.creatureId) ?? null;
}

export interface MegResearchState {
    floor: number;
    resources: BackroomsResources;
    unlockedTechs: string[];
    contained: ContainedEntity[];
    /** Estudo acumulado pelos pesquisadores (0 a 100), que barateia a tecnologia */
    study?: number;
}

/** Única regra de pesquisa: tela, conselheira e ação consultam daqui. Null quando pode pesquisar. */
export function getResearchBlock(tech: BackroomsResearch, { floor, resources, unlockedTechs, contained, study = 0 }: MegResearchState): string | null {
    if (unlockedTechs.includes(tech.id)) return `${tech.name} já foi pesquisada.`;
    if (floor < tech.minFloor) return `${tech.name} exige o andar ${tech.minFloor}.`;
    const creature = getMissingCreature(tech, contained);
    if (creature) return `Contenha ${creature.name} para estudar ${tech.name}.`;
    const cost = getStudiedCost(tech.cost, study);
    if (resources.scrap < cost.scrap || resources.almondWater < cost.almondWater || resources.anomalyParts < cost.anomalyParts) {
        return `Recursos de pesquisa insuficientes para ${tech.name}.`;
    }
    return null;
}
