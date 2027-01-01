import type { BackroomsClass, BackroomsExplorer } from './backrooms';
import { SHIFT_RETREAT_RATIO, sendToRest } from './megSquadRoles';

export type MegGear = 'flashlight' | 'suit' | 'tracker';
export type MegFeature = 'fortifications' | 'noclip' | 'autoRetreat' | 'autoReturn' | 'supportDrones' | 'temporalAnchor';
export type MegEraId = 'medieval' | 'steam' | 'electric' | 'digital' | 'laboratory' | 'space' | 'liminal';

export interface MegProfession {
    title: string;
    emoji: string;
}

export interface MegEra {
    id: MegEraId;
    name: string;
    minFloor: number;
    /** Nome da base mostrado no topo da tela */
    headquarters: string;
    recruitCost: number;
    /** Nível máximo de equipamento que a época sabe fabricar */
    gearCap: number;
    professions: Record<BackroomsClass, MegProfession>;
    gear: Record<MegGear, string>;
    unlocks: string[];
}

/** As eras acompanham os setores: vencer o chefe de transição abre a época seguinte. */
export const MEG_ERAS: MegEra[] = [
    {
        id: 'medieval',
        name: 'Era Medieval',
        minFloor: 1,
        headquarters: 'Acampamento da Expedição',
        recruitCost: 10,
        gearCap: 1,
        professions: {
            scout: { title: 'Guia da mata', emoji: '🧑‍🌾' },
            soldier: { title: 'Vigia da vila', emoji: '🛡️' },
            scientist: { title: 'Herbalista', emoji: '🧙' }
        },
        gear: { flashlight: 'Tocha', suit: 'Gibão de couro', tracker: 'Novelo de linha' },
        unlocks: ['Gente da vila', 'Pesquisas medievais', 'Captura de criaturas']
    },
    {
        id: 'steam',
        name: 'Era do Vapor',
        minFloor: 16,
        headquarters: 'Posto a Vapor',
        recruitCost: 15,
        gearCap: 2,
        professions: {
            scout: { title: 'Guia de mina', emoji: '⛏️' },
            soldier: { title: 'Vigia da fábrica', emoji: '👮' },
            scientist: { title: 'Maquinista', emoji: '🧑‍🔧' }
        },
        gear: { flashlight: 'Lampião a óleo', suit: 'Casaco de lona', tracker: 'Bússola' },
        unlocks: ['Fortificações nos setores', 'Equipamento nível 2']
    },
    {
        id: 'electric',
        name: 'Era Elétrica',
        minFloor: 31,
        headquarters: 'Central Elétrica',
        recruitCost: 15,
        gearCap: 3,
        professions: {
            scout: { title: 'Telegrafista', emoji: '📻' },
            soldier: { title: 'Sentinela', emoji: '🪖' },
            scientist: { title: 'Eletricista', emoji: '💡' }
        },
        gear: { flashlight: 'Lanterna elétrica', suit: 'Capa emborrachada', tracker: 'Rádio de válvula' },
        unlocks: ['Salas Secretas', 'Equipamento nível 3']
    },
    {
        id: 'digital',
        name: 'Era Digital',
        minFloor: 46,
        headquarters: 'Terminal M.E.G. V2.0',
        recruitCost: 20,
        gearCap: 3,
        professions: {
            scout: { title: 'Agente de campo', emoji: '🏃' },
            soldier: { title: 'Segurança M.E.G.', emoji: '🕶️' },
            scientist: { title: 'Analista de sistemas', emoji: '🧑‍💻' }
        },
        gear: { flashlight: 'Lanterna LED', suit: 'Colete tático', tracker: 'Rastreador digital' },
        unlocks: ['Monitor vital: a equipe recua com 25% de HP ou Sanidade, em vez de 10%']
    },
    {
        id: 'laboratory',
        name: 'Era do Laboratório',
        minFloor: 61,
        headquarters: 'Terminal M.E.G. V3.0',
        recruitCost: 20,
        gearCap: 3,
        professions: {
            scout: { title: 'Agente Hazmat', emoji: '🥽' },
            soldier: { title: 'Força de contenção', emoji: '🦺' },
            scientist: { title: 'Cientista', emoji: '🧑‍🔬' }
        },
        gear: { flashlight: 'Holofote UV', suit: 'Traje Hazmat', tracker: 'Radar de proximidade' },
        unlocks: ['Escala de turnos: volta ao setor com 70% de HP e Sanidade']
    },
    {
        id: 'space',
        name: 'Era Espacial',
        minFloor: 76,
        headquarters: 'Terminal M.E.G. Orbital',
        recruitCost: 25,
        gearCap: 3,
        professions: {
            scout: { title: 'Piloto', emoji: '🧑‍🚀' },
            soldier: { title: 'Defesa orbital', emoji: '🛰️' },
            scientist: { title: 'Especialista orbital', emoji: '🔭' }
        },
        gear: { flashlight: 'Farol orbital', suit: 'Traje pressurizado', tracker: 'Sonar gravitacional' },
        unlocks: ['Drones de apoio: +25% de sucata']
    },
    {
        id: 'liminal',
        name: 'Era Liminar',
        minFloor: 91,
        headquarters: 'Terminal M.E.G. Liminar',
        recruitCost: 25,
        gearCap: 3,
        professions: {
            scout: { title: 'Viajante liminar', emoji: '🌀' },
            soldier: { title: 'Sentinela temporal', emoji: '⏳' },
            scientist: { title: 'Cronologista', emoji: '👁️' }
        },
        gear: { flashlight: 'Luz quântica', suit: 'Traje de fase', tracker: 'Âncora dimensional' },
        unlocks: ['Âncora temporal: ninguém mais se perde']
    }
];

export const MEG_ROLE_LABELS: Record<BackroomsClass, { label: string; hint: string }> = {
    scout: { label: 'Explorador', hint: 'Reconhece o setor e busca quem se perdeu' },
    soldier: { label: 'Guarda', hint: 'Avança os andares, enfrenta chefes e escolta o setor' },
    scientist: { label: 'Pesquisador', hint: 'Coleta recursos e estuda para a Tech Tree' }
};

const FEATURE_ERA: Record<MegFeature, MegEraId> = {
    fortifications: 'steam',
    noclip: 'electric',
    autoRetreat: 'digital',
    autoReturn: 'laboratory',
    supportDrones: 'space',
    temporalAnchor: 'liminal'
};

const COMMON_NAMES = [
    'Aldo', 'Brites', 'Catarina', 'Duarte', 'Elvira', 'Fernão', 'Gil', 'Helena', 'Inês', 'Joana',
    'Lopo', 'Mécia', 'Nuno', 'Olívia', 'Pero', 'Rosa', 'Simão', 'Teresa', 'Urraca', 'Vasco'
];
const COMMON_ORIGINS = ['do Moinho', 'da Ponte', 'do Vale', 'da Serra', 'do Poço', 'da Ribeira', 'do Curral', 'da Feira'];

/** Nomes que o jogo sorteava antes das eras; só eles são trocados na migração. */
const LEGACY_NAMES = new Set([
    'Robert "Scout" Chen', 'Dr. Evelyn Carter', 'John Doe', 'Alice Cooper', 'Bob Martin', 'Sarah Connor', 'Gordon Freeman',
    'Clara Oswald', 'David Miller', 'Elena Rostova', 'Marcus Vance', 'Rachel Green'
]);

export const AUTO_RETREAT_THRESHOLD = 0.25;
/** Com a escala de turnos, ninguém espera ficar inteiro para voltar. */
export const SHIFT_READY_RATIO = 0.7;
export const DRONE_SCRAP_MULT = 1.25;

const safeFloor = (floor: number): number => (Number.isFinite(floor) ? Math.max(1, floor) : 1);

export const getMegEra = (floor: number): MegEra =>
    [...MEG_ERAS].reverse().find(e => safeFloor(floor) >= e.minFloor) ?? MEG_ERAS[0];

export const getNextMegEra = (floor: number): MegEra | null =>
    MEG_ERAS.find(e => e.minFloor > safeFloor(floor)) ?? null;

export const getFeatureFloor = (feature: MegFeature): number =>
    MEG_ERAS.find(e => e.id === FEATURE_ERA[feature])!.minFloor;

export const isMegFeatureUnlocked = (feature: MegFeature, floor: number): boolean =>
    safeFloor(floor) >= getFeatureFloor(feature);

/** Terminal, radar e efeito CRT só fazem sentido quando já existem computadores. */
export const isComputerEra = (floor: number): boolean => safeFloor(floor) >= 46;

export const getProfession = (explorer: Pick<BackroomsExplorer, 'classType' | 'eraId'>): MegProfession | null =>
    MEG_ERAS.find(e => e.id === explorer.eraId)?.professions[explorer.classType] ?? null;

export const createPeriodName = (random: () => number = Math.random): string => {
    const pick = (list: string[]) => list[Math.min(list.length - 1, Math.floor(random() * list.length))];
    return `${pick(COMMON_NAMES)} ${pick(COMMON_ORIGINS)}`;
};

/** Saves antigos: dá aos agentes sem era a profissão da época em que o jogador está. */
export function migrateExplorersToEra(explorers: BackroomsExplorer[], floor: number): BackroomsExplorer[] {
    if (!Array.isArray(explorers)) return [];
    const era = getMegEra(floor);
    return explorers.map((exp, i) => {
        if (exp.eraId || exp.heroId) return exp;
        const rename = era.minFloor < 31 && LEGACY_NAMES.has(exp.name);
        return {
            ...exp,
            eraId: era.id,
            emoji: era.professions[exp.classType]?.emoji ?? exp.emoji,
            name: rename
                ? `${COMMON_NAMES[i % COMMON_NAMES.length]} ${COMMON_ORIGINS[(i * 3) % COMMON_ORIGINS.length]}`
                : exp.name
        };
    });
}

/** Revezamento dos turnos a cada tick; as eras modernas o deixam mais seguro. */
export function applyMegAutomation(
    previous: BackroomsExplorer[],
    current: BackroomsExplorer[],
    floor: number
): { explorers: BackroomsExplorer[]; logs: string[] } {
    const monitored = isMegFeatureUnlocked('autoRetreat', floor);
    const retreatRatio = monitored ? AUTO_RETREAT_THRESHOLD : SHIFT_RETREAT_RATIO;
    const before = new Map(previous.map(e => [e.id, e]));
    const logs: string[] = [];
    const explorers = current.map(exp => {
        const old = before.get(exp.id);
        const sector = old?.assignedLevel ?? exp.assignedLevel;

        if (exp.status === 'lost' && old?.status === 'exploring' && isMegFeatureUnlocked('temporalAnchor', floor)) {
            logs.push(`⏳ Âncora temporal: ${exp.name} foi puxado de volta antes de se perder.`);
            return { ...exp, status: 'resting' as const, assignedLevel: null, returnSector: sector, lostAt: undefined, rescueProgress: undefined, hp: Math.max(15, exp.hp), sanity: Math.max(15, exp.sanity) };
        }
        if (exp.status === 'exploring'
            && (exp.hp <= exp.maxHp * retreatRatio || exp.sanity <= exp.maxSanity * retreatRatio)) {
            logs.push(monitored ? `📟 Monitor vital: ${exp.name} recuou para descansar.` : `⛺ ${exp.name} chegou ao limite e foi descansar.`);
            return sendToRest(exp);
        }
        if (exp.status === 'idle' && old?.status === 'resting' && exp.returnSector) {
            logs.push(`🧭 ${exp.name} descansou e voltou ao setor.`);
            return { ...exp, status: 'exploring' as const, assignedLevel: exp.returnSector, returnSector: null };
        }
        return exp;
    });
    return { explorers, logs };
}
