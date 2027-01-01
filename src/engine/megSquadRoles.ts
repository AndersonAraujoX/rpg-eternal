import {
    BACKROOMS_LEVELS,
    type BackroomsClass, type BackroomsExplorer, type BackroomsLevel, type BackroomsResearch, type ExplorerStatus
} from './backrooms';

/**
 * Regras do esquadrão por setor. Guardas abrem caminho e protegem, pesquisadores coletam e estudam,
 * exploradores reconhecem o terreno e buscam quem se perdeu. Tudo aqui é puro: sorteio e relógio vêm de fora.
 */
export type RandomSource = () => number;
export type SectorRisk = 'low' | 'medium' | 'high';

const SECTOR_SIZE = 15;

/** Pontos de andar por segundo de cada guarda na frente de avanço. */
export const GUARD_PROGRESS_PER_SECOND = 0.7;
/** Em setor já vencido, o guarda só ajuda a frente à distância. */
export const REAR_GUARD_SHARE = 0.4;
/** Com um guarda por perto, só 1 em cada 10 acidentes acaba em alguém perdido. */
export const ESCORT_LOSS_MULT = 0.1;
/** Criaturas alcançam menos quem está escoltado. */
export const ESCORT_ENCOUNTER_MULT = 0.4;

const RECON_LOSS_STEP = 0.3;
const RECON_LOSS_FLOOR = 0.4;
const RECON_SANITY_STEP = 0.2;
const RECON_SANITY_FLOOR = 0.6;
const SCOUT_EXPOSURE = 0.5;
const TRACKER_LOSS_STEP = 0.15;

/** Chance por segundo de um pesquisador sem escolta se perder. */
const LOSS_PER_SECOND: Record<BackroomsLevel['dangerLevel'], number> = {
    low: 0.0001, medium: 0.0004, high: 0.0011, deadly: 0.0025
};

/** Vida e sanidade em que o turno acaba sozinho. */
export const SHIFT_RETREAT_RATIO = 0.1;
/** Quem foi resgatado volta com pelo menos esta fração de vida e sanidade. */
export const RESCUED_VITALS_RATIO = 0.3;

const RESCUE_BASE_SECONDS = 60;
const RESCUE_SECONDS_PER_DEPTH = 45;
const RESCUE_LEVEL_STEP = 0.05;
const RESCUE_TRACKER_STEP = 0.15;
export const LAPLACE_RESCUE_MULT = 1.5;
/** A busca sem explorador não custa nada, mas leva o triplo do tempo. */
export const EMERGENCY_RESCUE_SPEED = 1 / 3;

/** Estudo acumulado (0 a 100) dá até este desconto na próxima tecnologia. */
export const MAX_STUDY_DISCOUNT = 0.5;
export const MAX_STUDY = 100;

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
const finite = (value: unknown, fallback: number): number =>
    typeof value === 'number' && Number.isFinite(value) ? value : fallback;

// ---------------------------------------------------------------- Setores

/** Profundidade do setor: 0 no primeiro, 6 no último. */
export const getSectorDepth = (sectorId: string | null | undefined): number => {
    const level = BACKROOMS_LEVELS.find(l => l.id === sectorId);
    return level ? Math.floor((level.minFloor - 1) / SECTOR_SIZE) : 0;
};

/** Setor do andar atual, onde os guardas avançam com força total. */
export const getFrontSector = (floor: number): BackroomsLevel => {
    const safe = Math.max(1, finite(floor, 1));
    return [...BACKROOMS_LEVELS].reverse().find(l => safe >= l.minFloor) ?? BACKROOMS_LEVELS[0];
};

/** Setor em que a pessoa está alocada, mesmo enquanto descansa, resgata ou está perdida. */
export const getPost = (exp: Pick<BackroomsExplorer, 'assignedLevel' | 'returnSector'>): string | null =>
    exp.assignedLevel ?? exp.returnSector ?? null;

export interface SectorSquad {
    /** Só quem está em campo neste momento */
    guards: number;
    researchers: number;
    scouts: number;
    talents: Set<string>;
}

const emptySquad = (): SectorSquad => ({ guards: 0, researchers: 0, scouts: 0, talents: new Set() });
const SQUAD_KEY: Record<BackroomsClass, 'guards' | 'researchers' | 'scouts'> = {
    soldier: 'guards', scientist: 'researchers', scout: 'scouts'
};

/** Quem está em campo agora em cada setor. */
export function surveySquads(explorers: readonly BackroomsExplorer[]): Map<string, SectorSquad> {
    const squads = new Map<string, SectorSquad>();
    for (const exp of explorers) {
        if (exp.benched || exp.status !== 'exploring' || !exp.assignedLevel) continue;
        const squad = squads.get(exp.assignedLevel) ?? emptySquad();
        squad[SQUAD_KEY[exp.classType]] += 1;
        exp.talents?.forEach(t => squad.talents.add(t));
        squads.set(exp.assignedLevel, squad);
    }
    return squads;
}

export const isEscorted = (squad: SectorSquad | undefined): boolean => (squad?.guards ?? 0) > 0;

// ---------------------------------------------------------------- Papéis

/** Avanço de andar por segundo; só guardas abrem caminho. */
export function getGuardProgress(exp: BackroomsExplorer, floor: number): number {
    if (exp.classType !== 'soldier' || exp.status !== 'exploring') return 0;
    return (GUARD_PROGRESS_PER_SECOND + exp.equipment.tracker * 0.1) * getFrontShare(exp.assignedLevel, floor);
}

export const getFrontShare = (sectorId: string | null, floor: number): number =>
    sectorId === getFrontSector(floor).id ? 1 : REAR_GUARD_SHARE;

export interface SectorYield {
    /** Ganho médio por segundo de cada pesquisador */
    scrap: number;
    anomalyParts: number;
    almondWater: number;
    study: number;
    /** Quantas vezes o rendimento do Setor 1 */
    multiplier: number;
}

export function getSectorYield(sectorId: string | null | undefined): SectorYield {
    const multiplier = 1 + getSectorDepth(sectorId) * 0.9;
    return {
        scrap: 0.1 * multiplier, anomalyParts: 0.002 * multiplier, almondWater: 0.008 * multiplier, study: 0.02 * multiplier, multiplier
    };
}

/** Batedores que ajudam a pessoa; o explorador não conta como batedor de si mesmo. */
const countRecon = (squad: SectorSquad | undefined, role: BackroomsClass): number =>
    Math.max(0, (squad?.scouts ?? 0) - (role === 'scout' ? 1 : 0));

/** Reconhecimento: menos sanidade perdida pelos colegas de setor. */
export const getReconSanityMult = (squad: SectorSquad | undefined, role: BackroomsClass): number =>
    Math.max(RECON_SANITY_FLOOR, 1 - countRecon(squad, role) * RECON_SANITY_STEP);

/** Chance de se perder no intervalo. Guardas e heróis só correm risco com vida ou sanidade a zero. */
export function getLossChance(
    exp: Pick<BackroomsExplorer, 'classType' | 'heroId' | 'equipment'>,
    sectorId: string | null,
    squad: SectorSquad | undefined,
    deltaSeconds: number
): number {
    const level = BACKROOMS_LEVELS.find(l => l.id === sectorId);
    if (!level || exp.heroId || exp.classType === 'soldier' || !(deltaSeconds > 0)) return 0;
    const perSecond = LOSS_PER_SECOND[level.dangerLevel]
        * (isEscorted(squad) ? ESCORT_LOSS_MULT : 1)
        * Math.max(RECON_LOSS_FLOOR, 1 - countRecon(squad, exp.classType) * RECON_LOSS_STEP)
        * (exp.classType === 'scout' ? SCOUT_EXPOSURE : 1)
        * Math.max(0.1, 1 - exp.equipment.tracker * TRACKER_LOSS_STEP);
    return 1 - Math.pow(1 - perSecond, deltaSeconds);
}

/** Converte um ganho médio fracionado em unidades inteiras. */
export const rollGain = (expected: number, random: RandomSource): number => {
    const safe = Math.max(0, finite(expected, 0));
    const whole = Math.floor(safe);
    return whole + (random() < safe - whole ? 1 : 0);
};

// ---------------------------------------------------------------- Visão por setor

export interface SectorOverview {
    level: BackroomsLevel;
    unlocked: boolean;
    isFront: boolean;
    /** Alocados por função, inclusive quem descansa; sem contar perdidos */
    posted: Record<BackroomsClass, number>;
    lost: number;
    escorted: boolean;
    /** Há guarda alocado, mas nenhum em campo agora */
    escortResting: boolean;
    risk: SectorRisk;
    yieldMultiplier: number;
}

const PLAIN_RESEARCHER = { classType: 'scientist' as const, equipment: { flashlight: 0, suit: 0, tracker: 0 } };

/** Risco de um pesquisador sem equipamento no setor, com o grupo que está em campo. */
export function getSectorRisk(sectorId: string, squad: SectorSquad | undefined): SectorRisk {
    const perMinute = getLossChance(PLAIN_RESEARCHER, sectorId, squad, 60);
    return perMinute < 0.01 ? 'low' : perMinute < 0.05 ? 'medium' : 'high';
}

export function getSectorOverview(explorers: readonly BackroomsExplorer[], floor: number): SectorOverview[] {
    const squads = surveySquads(explorers);
    const front = getFrontSector(floor).id;
    return BACKROOMS_LEVELS.map(level => {
        const posted: Record<BackroomsClass, number> = { soldier: 0, scientist: 0, scout: 0 };
        let lost = 0;
        for (const exp of explorers) {
            if (exp.benched || getPost(exp) !== level.id) continue;
            if (exp.status === 'lost') lost += 1;
            else posted[exp.classType] += 1;
        }
        const squad = squads.get(level.id);
        const escorted = isEscorted(squad);
        return {
            level, posted, lost, escorted,
            unlocked: finite(floor, 1) >= level.minFloor,
            isFront: level.id === front,
            escortResting: !escorted && posted.soldier > 0,
            risk: getSectorRisk(level.id, squad),
            yieldMultiplier: getSectorYield(level.id).multiplier
        };
    });
}

// ---------------------------------------------------------------- Alocação

const isTired = (exp: BackroomsExplorer): boolean => exp.hp < exp.maxHp || exp.sanity < exp.maxSanity;

/** Aloca ou, com `null`, tira do setor. Quem descansa ou resgata assume o posto quando terminar. */
export function assignPost(exp: BackroomsExplorer, sectorId: string | null): BackroomsExplorer {
    if (exp.status === 'lost') return exp;
    if (exp.status === 'resting' || exp.status === 'rescuing') return { ...exp, assignedLevel: null, returnSector: sectorId };
    return { ...exp, status: sectorId ? 'exploring' : 'idle', assignedLevel: sectorId, returnSector: null };
}

/** Manda para o descanso guardando o posto. */
export const sendToRest = (exp: BackroomsExplorer): BackroomsExplorer =>
    ({ ...exp, status: 'resting', assignedLevel: null, returnSector: getPost(exp) });

/** Próxima pessoa livre de uma função: sem posto e mais inteira primeiro. */
export const findFreeAgent = (explorers: readonly BackroomsExplorer[], role: BackroomsClass): BackroomsExplorer | null =>
    explorers
        .filter(e => !e.benched && e.status !== 'lost' && e.classType === role && !getPost(e))
        .sort((a, b) => b.hp + b.sanity - a.hp - a.sanity)[0] ?? null;

/** Quem sai do setor: quem já está fora de campo primeiro. */
export const findPostedAgent = (explorers: readonly BackroomsExplorer[], role: BackroomsClass, sectorId: string): BackroomsExplorer | null =>
    explorers
        .filter(e => !e.benched && e.status !== 'lost' && e.classType === role && getPost(e) === sectorId)
        .sort((a, b) => Number(a.status === 'exploring') - Number(b.status === 'exploring'))[0] ?? null;

// ---------------------------------------------------------------- Resgate

export const markLost = (exp: BackroomsExplorer, now: number): BackroomsExplorer => ({
    ...exp, status: 'lost', returnSector: getPost(exp), assignedLevel: null,
    lostAt: now, rescueProgress: 0, rescueTargetId: undefined, emergencyRescue: undefined
});

const canRescue = (exp: BackroomsExplorer): boolean => !exp.benched && exp.classType === 'scout' && exp.status !== 'lost';

/** Perdidos na ordem em que sumiram; saves antigos, sem horário, vêm primeiro. */
export const getLostQueue = (explorers: readonly BackroomsExplorer[]): BackroomsExplorer[] =>
    explorers.filter(e => e.status === 'lost' && !e.benched).sort((a, b) => finite(a.lostAt, 0) - finite(b.lostAt, 0));

/** Há gente perdida e nenhum explorador que possa ir atrás. */
export const needsEmergencyRescue = (explorers: readonly BackroomsExplorer[]): boolean =>
    getLostQueue(explorers).length > 0 && !explorers.some(canRescue);

export const getRescueDuration = (sectorId: string | null | undefined): number =>
    RESCUE_BASE_SECONDS + getSectorDepth(sectorId) * RESCUE_SECONDS_PER_DEPTH;

/** Velocidade da busca; sem explorador, é a da busca de emergência. */
export function getRescueSpeed(rescuer: BackroomsExplorer | null, laplaceActive: boolean): number {
    const base = rescuer
        ? 1 + (Math.max(1, rescuer.level ?? 1) - 1) * RESCUE_LEVEL_STEP + rescuer.equipment.tracker * RESCUE_TRACKER_STEP
        : EMERGENCY_RESCUE_SPEED;
    return base * (laplaceActive ? LAPLACE_RESCUE_MULT : 1);
}

/** Põe todos os perdidos na busca de emergência; devolve a mesma lista quando ela não se aplica. */
export const startEmergencyRescue = (explorers: BackroomsExplorer[]): BackroomsExplorer[] =>
    needsEmergencyRescue(explorers)
        ? explorers.map(e => e.status === 'lost' && !e.benched ? { ...e, emergencyRescue: true } : e)
        : explorers;

const releaseRescuer = (exp: BackroomsExplorer): BackroomsExplorer => {
    const free: BackroomsExplorer = { ...exp, rescueTargetId: undefined };
    if (exp.returnSector) return { ...free, status: 'exploring', assignedLevel: exp.returnSector, returnSector: null };
    return { ...free, status: isTired(exp) ? 'resting' : 'idle', assignedLevel: null };
};

const bringBack = (exp: BackroomsExplorer): BackroomsExplorer => ({
    ...exp, status: 'resting',
    hp: Math.max(exp.hp, exp.maxHp * RESCUED_VITALS_RATIO), sanity: Math.max(exp.sanity, exp.maxSanity * RESCUED_VITALS_RATIO),
    lostAt: undefined, rescueProgress: undefined, emergencyRescue: undefined
});

export interface RescueContext {
    deltaSeconds: number;
    laplaceActive: boolean;
}

/** Um passo das buscas: destaca exploradores, avança cada uma e traz de volta quem foi encontrado. */
export function advanceRescues(
    explorers: BackroomsExplorer[],
    { deltaSeconds, laplaceActive }: RescueContext
): { explorers: BackroomsExplorer[]; logs: string[] } {
    const queue = getLostQueue(explorers);
    if (queue.length === 0 && !explorers.some(e => e.status === 'rescuing')) return { explorers, logs: [] };

    const logs: string[] = [];
    const roster = new Map(explorers.map(e => [e.id, e]));
    const taken = new Map<string, string>();
    for (const exp of explorers) {
        if (exp.status !== 'rescuing') continue;
        const target = exp.rescueTargetId ? roster.get(exp.rescueTargetId) : undefined;
        if (target?.status === 'lost' && !taken.has(target.id)) taken.set(target.id, exp.id);
        else roster.set(exp.id, releaseRescuer(exp));
    }

    for (const lost of queue) {
        if (taken.has(lost.id)) continue;
        const post = getPost(lost);
        const scout = [...roster.values()]
            .filter(e => canRescue(e) && e.status !== 'rescuing')
            .sort((a, b) => Number(getPost(b) === post) - Number(getPost(a) === post))[0];
        if (!scout) break;
        roster.set(scout.id, { ...scout, status: 'rescuing', rescueTargetId: lost.id, returnSector: getPost(scout), assignedLevel: null });
        taken.set(lost.id, scout.id);
        logs.push(`🧭 ${scout.name} saiu em busca de ${lost.name}.`);
    }

    // A busca de emergência procura uma pessoa por vez
    const emergency = queue.find(e => e.emergencyRescue && !taken.has(e.id));
    for (const lost of queue) {
        const rescuerId = taken.get(lost.id);
        if (!rescuerId && lost.id !== emergency?.id) continue;
        const rescuer = rescuerId ? roster.get(rescuerId)! : null;
        const gain = Math.max(0, finite(deltaSeconds, 0)) * getRescueSpeed(rescuer, laplaceActive) * 100 / getRescueDuration(getPost(lost));
        const progress = clamp(finite(lost.rescueProgress, 0) + gain, 0, 100);
        if (progress < 100) {
            roster.set(lost.id, { ...lost, rescueProgress: progress });
            continue;
        }
        roster.set(lost.id, bringBack(lost));
        if (rescuer) roster.set(rescuer.id, releaseRescuer(rescuer));
        logs.push(rescuer
            ? `🧭 ${rescuer.name} encontrou ${lost.name} e voltou com a pessoa ao acampamento.`
            : `🧭 A busca de emergência encontrou ${lost.name}.`);
    }
    return { explorers: explorers.map(e => roster.get(e.id)!), logs };
}

// ---------------------------------------------------------------- Situação de cada um

const FIELD_LABEL: Record<BackroomsClass, string> = {
    soldier: 'Avançando', scientist: 'Coletando & Pesquisando', scout: 'Reconhecimento'
};

export function describeAgentStatus(exp: BackroomsExplorer, explorers: readonly BackroomsExplorer[]): string {
    switch (exp.status) {
        case 'exploring': return FIELD_LABEL[exp.classType];
        case 'rescuing': {
            const target = explorers.find(e => e.id === exp.rescueTargetId);
            return target ? `Resgatando ${target.name} ${Math.floor(target.rescueProgress ?? 0)}%` : 'Voltando do resgate';
        }
        case 'resting': return 'Descansando';
        case 'lost': return 'Perdido';
        default: return 'Sem setor';
    }
}

// ---------------------------------------------------------------- Estudo

export const sanitizeStudy = (raw: unknown): number => clamp(finite(raw, 0), 0, MAX_STUDY);

export const getStudyDiscount = (study: number): number => sanitizeStudy(study) / MAX_STUDY * MAX_STUDY_DISCOUNT;

/** Custo da tecnologia com o estudo acumulado; nada que custava algo fica de graça. */
export function getStudiedCost(cost: BackroomsResearch['cost'], study: number): BackroomsResearch['cost'] {
    const mult = 1 - getStudyDiscount(study);
    return {
        scrap: Math.ceil(cost.scrap * mult), almondWater: Math.ceil(cost.almondWater * mult), anomalyParts: Math.ceil(cost.anomalyParts * mult)
    };
}

// ---------------------------------------------------------------- Saves

const CLASSES: readonly BackroomsClass[] = ['scout', 'soldier', 'scientist'];
const STATUSES: readonly ExplorerStatus[] = ['idle', 'exploring', 'resting', 'lost', 'rescuing'];
const DEFAULT_VITALS = 100;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Conserta uma lista de agentes vinda do save, de qualquer versão. Não inventa nem apaga gente válida. */
export function sanitizeSquad(raw: unknown, floor: unknown): BackroomsExplorer[] {
    if (!Array.isArray(raw)) return [];
    const reached = finite(floor, 1);
    const sectorOrNull = (id: unknown): string | null =>
        BACKROOMS_LEVELS.find(l => l.id === id && reached >= l.minFloor)?.id ?? null;
    const seen = new Set<string>();

    const squad = raw.flatMap((entry): BackroomsExplorer[] => {
        if (!isRecord(entry) || typeof entry.id !== 'string' || !entry.id || seen.has(entry.id)) return [];
        seen.add(entry.id);
        const gear = isRecord(entry.equipment) ? entry.equipment : {};
        const gearLevel = (key: string) => clamp(Math.floor(finite(gear[key], 0)), 0, 3);
        const maxHp = Math.max(1, finite(entry.maxHp, DEFAULT_VITALS));
        const maxSanity = Math.max(1, finite(entry.maxSanity, DEFAULT_VITALS));
        const assigned = sectorOrNull(entry.assignedLevel);
        const saved = STATUSES.includes(entry.status as ExplorerStatus) ? entry.status as ExplorerStatus : 'idle';
        const status = saved === 'exploring' && !assigned ? 'idle' : saved;
        const inField = status === 'exploring';
        return [{
            ...(entry as unknown as BackroomsExplorer),
            name: typeof entry.name === 'string' && entry.name ? entry.name : 'Agente sem nome',
            classType: CLASSES.includes(entry.classType as BackroomsClass) ? entry.classType as BackroomsClass : 'scout',
            emoji: typeof entry.emoji === 'string' ? entry.emoji : '',
            maxHp, maxSanity,
            hp: clamp(finite(entry.hp, maxHp), 0, maxHp),
            sanity: clamp(finite(entry.sanity, maxSanity), 0, maxSanity),
            equipment: { flashlight: gearLevel('flashlight'), suit: gearLevel('suit'), tracker: gearLevel('tracker') },
            talents: Array.isArray(entry.talents) ? entry.talents.filter((t): t is string => typeof t === 'string') : [],
            status,
            assignedLevel: inField ? assigned : null,
            returnSector: inField ? null : assigned ?? sectorOrNull(entry.returnSector),
            lostAt: status === 'lost' ? finite(entry.lostAt, 0) : undefined,
            rescueProgress: status === 'lost' ? clamp(finite(entry.rescueProgress, 0), 0, 100) : undefined,
            emergencyRescue: status === 'lost' && entry.emergencyRescue === true ? true : undefined,
            rescueTargetId: status === 'rescuing' && typeof entry.rescueTargetId === 'string' ? entry.rescueTargetId : undefined
        }];
    });
    const lostIds = new Set(squad.filter(e => e.status === 'lost').map(e => e.id));
    return squad.map(e => e.status === 'rescuing' && (e.classType !== 'scout' || !lostIds.has(e.rescueTargetId ?? '')) ? releaseRescuer(e) : e);
}

/**
 * Antes dos papéis, qualquer função avançava de andar. Se a expedição antiga andava sem guardas,
 * os que estavam parados assumem o setor mais fundo já ocupado, para ela não parar ao carregar.
 */
export function postLegacyGuards(explorers: BackroomsExplorer[]): BackroomsExplorer[] {
    const active = explorers.filter(e => !e.benched && e.status === 'exploring' && e.assignedLevel);
    if (active.length === 0 || active.some(e => e.classType === 'soldier')) return explorers;
    const deepest = active.reduce((a, b) => getSectorDepth(b.assignedLevel) > getSectorDepth(a.assignedLevel) ? b : a).assignedLevel;
    return explorers.map(e =>
        !e.benched && e.classType === 'soldier' && (e.status === 'idle' || e.status === 'resting') && !getPost(e) ? assignPost(e, deepest) : e);
}
