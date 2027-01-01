import { getResearchBlock, planContainment } from './megContainment';
import {
    BACKROOMS_ENTITIES, BACKROOMS_LEVELS, BACKROOMS_RESEARCHES, getTransitionBoss,
    type BackroomsExplorer, type BackroomsResources, type ContainedEntity
} from './backrooms';
import { getMegEra, getNextMegEra } from './megEras';
import { LEADER_CONTRIBUTION } from './guild';
import { getFrontSector, getLostQueue, getPost, getSectorOverview, needsEmergencyRescue } from './megSquadRoles';

/** Situação da guilda que a M.E.G. enxerga. */
export interface MegGuildStatus {
    hasGuild: boolean;
    /** Entradas do Limiar já descobertas em territórios conquistados */
    foundEntrances: number;
    /** Ouro que ainda falta doar para formar o exército; 0 ou ausente quando já está formado */
    missingContribution?: number;
}

/** Só uma guilda com exército formado ataca territórios. */
export const GUILD_LEADER_CONTRIBUTION = LEADER_CONTRIBUTION;

export const toMegGuildStatus = (
    guild: { totalContribution?: number } | null | undefined,
    foundEntranceIds: string[] | null | undefined
): MegGuildStatus => ({
    hasGuild: Boolean(guild),
    foundEntrances: foundEntranceIds?.length ?? 0,
    missingContribution: guild ? Math.max(0, GUILD_LEADER_CONTRIBUTION - (guild.totalContribution || 0)) : 0
});

/**
 * Andares que terminam em uma entrada escondida. Cada território conquistado revela a próxima,
 * e a descoberta vale para sempre, mesmo que o território seja perdido ou o mapa mude.
 */
export const MEG_PASSAGES = [15, 23, 30, 38, 45, 53, 60, 68, 75, 83, 90];
const LAST_FLOOR = 100;

/** Andares que a entrada de número `index` (0 = primeira) abre; null se não existe. */
export const getPassageFloors = (index: number): { from: number; to: number } | null =>
    MEG_PASSAGES[index] === undefined
        ? null
        : { from: MEG_PASSAGES[index] + 1, to: MEG_PASSAGES[index + 1] ?? LAST_FLOOR };

export interface MegGate {
    /** Último andar antes da entrada */
    floor: number;
    /** Andares que a entrada abre */
    from: number;
    to: number;
    /** Quantas entradas precisam ter sido descobertas */
    required: number;
    found: number;
    hasGuild: boolean;
    open: boolean;
}

export const NO_GUILD: MegGuildStatus = { hasGuild: false, foundEntrances: 0 };

export const countOwnedTerritories = (territories: { owner: string }[] | null | undefined): number =>
    Array.isArray(territories) ? territories.filter(t => t.owner === 'player').length : 0;

/** Próxima entrada no caminho da M.E.G.; null depois da última. */
export function getMegGate(floor: number, guild: MegGuildStatus): MegGate | null {
    const safeFloor = Number.isFinite(floor) ? Math.max(1, floor) : 1;
    const index = MEG_PASSAGES.findIndex(f => f >= safeFloor);
    const floors = getPassageFloors(index);
    if (!floors) return null;
    const found = Number.isFinite(guild.foundEntrances) ? Math.max(0, guild.foundEntrances) : 0;
    return { floor: MEG_PASSAGES[index], ...floors, required: index + 1, found, hasGuild: guild.hasGuild, open: found > index };
}

/** A entrada só barra no próprio andar da passagem; o resto do setor continua livre. */
export const isMegPassageBlocked = (floor: number, guild: MegGuildStatus): boolean => {
    const gate = getMegGate(floor, guild);
    return gate !== null && gate.floor === floor && !gate.open;
};

export const describeMegGate = (gate: MegGate): string => {
    const missing = gate.required - gate.found;
    const conquest = missing === 1 ? 'mais 1 território' : `mais ${missing} territórios`;
    const goal = `para achar a entrada dos andares ${gate.from} a ${gate.to}`;
    return gate.hasGuild ? `Conquiste ${conquest} ${goal}.` : `Funde sua guilda e conquiste ${conquest} ${goal}.`;
};

/** Junta à lista os territórios do jogador que ainda não revelaram uma entrada. */
export function findNewEntrances<T extends { id: string; owner: string }>(foundIds: string[], territories: T[] | null | undefined): T[] {
    return (territories ?? []).filter(t => t.owner === 'player' && !foundIds.includes(t.id));
}

/** Saves antigos: toda entrada que o jogador já atravessou conta como descoberta. */
export const migrateFoundEntrances = (saved: unknown, floor: number | undefined): string[] =>
    Array.isArray(saved)
        ? [...new Set(saved.filter((id): id is string => typeof id === 'string'))]
        : MEG_PASSAGES.filter(f => f < (floor ?? 1)).map(f => `entrada-antiga-${f}`);

export type MegSuggestionTarget = 'guild' | 'guild_war' | 'exploradores' | 'entidades' | 'instabilidade' | 'techTree';

export interface MegSuggestion {
    id: string;
    text: string;
    /** Tela ou aba onde o jogador resolve; ausente quando basta esperar */
    target?: MegSuggestionTarget;
}

export interface MegAdvisorState {
    floor: number;
    floorProgress: number;
    bossHp: number | null;
    explorers: BackroomsExplorer[];
    resources: BackroomsResources;
    unlockedTechs: string[];
    containedEntities: ContainedEntity[];
    dimensionalInstability: number;
    guild: MegGuildStatus;
    /** Encontro à espera de uma decisão */
    encounterTitle?: string;
    /** Estudo acumulado para a próxima tecnologia */
    study?: number;
}

/** Andares de antecedência com que a M.E.G. avisa sobre a próxima passagem. */
const GATE_WARNING_FLOORS = 5;
const HEALTHY_RATIO = 0.5;

const isHealthy = (e: BackroomsExplorer): boolean =>
    e.hp >= e.maxHp * HEALTHY_RATIO && e.sanity >= e.maxSanity * HEALTHY_RATIO;

/** Escolhe o próximo passo mais útil: primeiro perigos e bloqueios, depois melhorias. */
export function suggestMegNextStep(state: MegAdvisorState): MegSuggestion {
    const { floor, resources, explorers } = state;
    const era = getMegEra(floor);
    const available = explorers.filter(e => e.status !== 'lost');
    const exploring = available.filter(e => e.status === 'exploring');
    const canRecruit = resources.scrap >= era.recruitCost;
    const gate = getMegGate(floor, state.guild);
    const missingGold = state.guild.hasGuild ? Math.ceil(state.guild.missingContribution ?? 0) : 0;
    const gateTarget = gate?.hasGuild && missingGold === 0 ? 'guild_war' : 'guild';
    const gateHelp = gate
        ? describeMegGate(gate) + (missingGold > 0 ? ` Doe mais ${missingGold.toLocaleString('pt-BR')} de ouro à guilda para formar o exército.` : '')
        : '';

    if (state.dimensionalInstability >= 80) {
        return { id: 'instability', text: 'A instabilidade está crítica. Sele a fenda antes que ela alcance a vila.', target: 'instabilidade' };
    }
    if (available.length === 0) {
        return canRecruit
            ? { id: 'recruit_first', text: 'Ninguém pode explorar. Recrute alguém para retomar a expedição.', target: 'exploradores' }
            : { id: 'no_scrap', text: 'Todos se perderam e falta sucata para recrutar. Territórios com fenda rendem sucata.', target: state.guild.hasGuild ? 'guild_war' : 'guild' };
    }
    if (state.bossHp === null && gate && !gate.open && gate.floor === floor && state.floorProgress >= 100) {
        return { id: 'gate_blocked', text: `Fim do caminho conhecido. ${gateHelp}`, target: gateTarget };
    }
    const lost = getLostQueue(explorers);
    if (needsEmergencyRescue(explorers) && lost.some(e => !e.emergencyRescue)) {
        return canRecruit
            ? { id: 'recruit_scout', text: `${lost[0].name} se perdeu e não há explorador para a busca. Recrute um ou peça o Resgate de Emergência.`, target: 'exploradores' }
            : { id: 'emergency_rescue', text: `${lost[0].name} se perdeu e não há explorador. Peça o Resgate de Emergência.`, target: 'exploradores' };
    }
    if (exploring.length === 0) {
        const ready = available.find(e => e.status === 'idle' && isHealthy(e));
        if (ready) return { id: 'send', text: `Ninguém está em campo. Aloque ${ready.name} em um setor.`, target: 'exploradores' };
        // Quem tem posto volta sozinho; só quem está parado depende do jogador
        return available.some(e => e.status === 'idle')
            ? { id: 'rest', text: 'A equipe está esgotada. Coloque todos para descansar antes da próxima saída.', target: 'exploradores' }
            : { id: 'wait_rest', text: 'A equipe está descansando. Quem tem setor volta sozinho quando melhorar.' };
    }
    const tired = exploring.find(e => !isHealthy(e));
    if (tired) return { id: 'recall', text: `${tired.name} está em perigo. Dê água ou mande descansar.`, target: 'exploradores' };
    if (!available.some(e => e.classType === 'soldier' && getPost(e))) {
        return { id: 'no_guard', text: 'Nenhum guarda alocado. Sem eles, a expedição não avança de andar.', target: 'exploradores' };
    }
    if (state.bossHp !== null) {
        const boss = getTransitionBoss(floor);
        return { id: 'boss', text: `Reforce o ataque contra ${boss?.name ?? 'o chefe'}. Só os guardas o enfrentam.`, target: 'exploradores' };
    }
    if (state.encounterTitle) {
        return { id: 'encounter', text: `A equipe espera sua decisão: ${state.encounterTitle}.`, target: 'exploradores' };
    }
    if (gate && !gate.open && gate.floor - floor < GATE_WARNING_FLOORS) {
        return { id: 'gate_soon', text: `O caminho conhecido acaba no andar ${gate.floor}. ${gateHelp}`, target: gateTarget };
    }

    const sectors = getSectorOverview(explorers, floor);
    const exposed = sectors.find(s => s.posted.scientist > 0 && s.posted.soldier === 0 && s.risk !== 'low');
    if (exposed) {
        return { id: 'escort', text: `Há pesquisador sem escolta no ${exposed.level.name}. Aloque um guarda lá.`, target: 'exploradores' };
    }
    const front = getFrontSector(floor);
    if (!sectors.some(s => s.isFront && s.posted.soldier > 0)) {
        return { id: 'move_front', text: `O avanço agora é no ${front.name}. Aloque um guarda lá para ir mais rápido.`, target: 'exploradores' };
    }

    const affordable = (cost: { scrap?: number; almondWater?: number; anomalyParts?: number; liminalFluid?: number }) =>
        resources.scrap >= (cost.scrap ?? 0)
        && resources.almondWater >= (cost.almondWater ?? 0)
        && resources.anomalyParts >= (cost.anomalyParts ?? 0)
        && (resources.liminalFluid ?? 0) >= (cost.liminalFluid ?? 0);

    const tech = BACKROOMS_RESEARCHES.find(t =>
        getResearchBlock(t, { floor, resources, unlockedTechs: state.unlockedTechs, contained: state.containedEntities, study: state.study }) === null);
    if (tech) return { id: 'research', text: `Já dá para pesquisar ${tech.name}: ${tech.effectText}.`, target: 'techTree' };

    const captured = new Set(state.containedEntities.map(e => e.entityId || e.id));
    const creature = [...BACKROOMS_ENTITIES].sort((a, b) => a.minFloor - b.minFloor).find(e => e.minFloor <= floor && !captured.has(e.id) && affordable(e.captureCost));
    if (creature) {
        const { ready, missing } = planContainment(creature, explorers);
        if (!ready) {
            return { id: 'capture_team', text: `Para conter ${creature.name}, falta na equipe: ${missing.join(', ')}. Recrute ou deixe descansar.`, target: 'exploradores' };
        }
        const study = BACKROOMS_RESEARCHES.find(t => t.creatureId === creature.id && !state.unlockedTechs.includes(t.id));
        return {
            id: 'capture',
            text: study ? `Contenha ${creature.name} para poder pesquisar ${study.name}.` : `Contenha ${creature.name}: ${creature.synergyBonusText}.`,
            target: 'entidades'
        };
    }

    const idle = available.find(e => e.status === 'idle' && isHealthy(e));
    if (idle) return { id: 'send_more', text: `${idle.name} está sem setor. Aloque para ajudar a expedição.`, target: 'exploradores' };
    if (canRecruit && available.length < BACKROOMS_LEVELS.filter(l => floor >= l.minFloor).length + 2) {
        return { id: 'recruit_more', text: 'Sobra sucata. Mais uma pessoa reforça os setores.', target: 'exploradores' };
    }

    const next = getNextMegEra(floor);
    return {
        id: 'keep_going',
        text: next ? `Continue explorando. A ${next.name} começa no andar ${next.minFloor}.` : 'Continue explorando até o andar 100.'
    };
}
