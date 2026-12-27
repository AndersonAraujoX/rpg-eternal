import type { Building } from './types';

export interface TownCoord {
    x: number;
    y: number;
}

export type CitizenRole =
    | 'villager'
    | 'merchant'
    | 'blacksmith'
    | 'alchemist'
    | 'guard'
    | 'bard'
    | 'scholar'
    | 'fisher';

export interface TownCitizen {
    id: string;
    role: CitizenRole;
    name: string;
    emoji: string;
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    isWaiting: boolean;
    waitTimer: number;
    flip: boolean;
    bubbleText: string | null;
    bubbleTimer: number;
}

export interface GenerateTownCitizensOptions {
    population: number;
    buildings?: Building[];
    roadCoordinates: TownCoord[];
    rng?: () => number;
}

interface RoleConfig {
    name: string;
    emoji: string;
    dialogues: string[];
}

const ROLE_CONFIGS: Record<CitizenRole, RoleConfig> = {
    villager: {
        name: 'Aldeão',
        emoji: '🧑‍🌾',
        dialogues: [
            'Belo dia na praça central!',
            'Nossa vila está ficando muito próspera!',
            'Ouvi dizer que a Torre está ainda mais alta.',
        ],
    },
    merchant: {
        name: 'Mercador',
        emoji: '🧑‍💼',
        dialogues: [
            'Preços ótimos no mercado hoje!',
            'Chegaram suprimentos novos no armazém!',
            'O comércio da vila não para de crescer.',
        ],
    },
    blacksmith: {
        name: 'Ferreiro',
        emoji: '👨‍🔧',
        dialogues: [
            'A fornalha está tinindo hoje!',
            'Traga minério que eu forjo o melhor aço.',
            'Espada cega não vence chefe nenhum!',
        ],
    },
    alchemist: {
        name: 'Alquimista',
        emoji: '🧑‍🔬',
        dialogues: [
            'Cuidado, essa poção ainda está borbulhando!',
            'As ervas do jardim estão perfeitas.',
            'Destilação pronta para os exploradores.',
        ],
    },
    guard: {
        name: 'Guarda',
        emoji: '💂',
        dialogues: [
            'Tudo calmo pelos portões da vila.',
            'Mantenham a guarda alta à noite!',
            'A guilda protege nossa cidade.',
        ],
    },
    bard: {
        name: 'Bardo',
        emoji: '🧑‍🎤',
        dialogues: [
            'A taverna está animada hoje à noite!',
            'Uma canção pelas vitórias na Torre!',
            'Nada como música boa perto do chafariz.',
        ],
    },
    scholar: {
        name: 'Erudito',
        emoji: '🧑‍🏫',
        dialogues: [
            'Os tomos da biblioteca revelam segredos!',
            'Estudando runas antigas o dia todo.',
            'A magia arcana está forte nesta praça.',
        ],
    },
    fisher: {
        name: 'Pescador',
        emoji: '🧑‍🦯',
        dialogues: [
            'Os peixes estão mordendo bem na doca!',
            'Pesquei um raro esta manhã.',
            'Ótimo vento para sair de barco.',
        ],
    },
};

const BUILDING_ROLE_MAP: Array<{ buildingId: string; role: CitizenRole }> = [
    { buildingId: 'forge_workshop', role: 'blacksmith' },
    { buildingId: 'alchemy_lab', role: 'alchemist' },
    { buildingId: 'warehouse', role: 'merchant' },
    { buildingId: 'market', role: 'merchant' },
    { buildingId: 'barracks', role: 'guard' },
    { buildingId: 'guild_hall', role: 'guard' },
    { buildingId: 'library', role: 'scholar' },
    { buildingId: 'fishing_dock', role: 'fisher' },
    { buildingId: 'tavern', role: 'bard' },
];

const FALLBACK_COORD: TownCoord = { x: 3, y: 4 };
const MIN_CITIZENS = 3;
const MAX_CITIZENS = 10;
const DEFAULT_SPEED = 0.018;

const pickRandom = <T,>(items: T[], rng: () => number): T => {
    const idx = Math.min(items.length - 1, Math.max(0, Math.floor(rng() * items.length)));
    return items[idx];
};

export const calculateCitizenCount = (population: number): number => {
    const safePop = Number.isFinite(population) ? Math.max(0, population) : 0;
    return Math.min(MAX_CITIZENS, Math.max(MIN_CITIZENS, Math.floor(safePop / 80) + 2));
};

export const generateTownCitizens = ({
    population,
    buildings = [],
    roadCoordinates,
    rng = Math.random,
}: GenerateTownCitizensOptions): TownCitizen[] => {
    const safeRoads =
        Array.isArray(roadCoordinates) && roadCoordinates.length > 0
            ? roadCoordinates
            : [FALLBACK_COORD];
    const safeBuildings = Array.isArray(buildings) ? buildings : [];
    const targetCount = calculateCitizenCount(population);

    const activeRoles: CitizenRole[] = [];
    for (const mapping of BUILDING_ROLE_MAP) {
        const built = safeBuildings.some(b => b && b.id === mapping.buildingId && (b.level ?? 0) > 0);
        if (built && !activeRoles.includes(mapping.role)) {
            activeRoles.push(mapping.role);
        }
    }

    const fillerRoles: CitizenRole[] = ['villager', 'merchant', 'guard', 'bard', 'scholar'];
    const rolesToSpawn: CitizenRole[] = [];

    for (let i = 0; i < targetCount; i++) {
        if (i < activeRoles.length) {
            rolesToSpawn.push(activeRoles[i]);
        } else {
            rolesToSpawn.push(fillerRoles[(i - activeRoles.length) % fillerRoles.length]);
        }
    }

    return rolesToSpawn.map((role, index) => {
        const cfg = ROLE_CONFIGS[role];
        const spawn = safeRoads[index % safeRoads.length] ?? FALLBACK_COORD;
        const target = pickRandom(safeRoads, rng) ?? spawn;

        return {
            id: `citizen-${role}-${index}`,
            role,
            name: cfg.name,
            emoji: cfg.emoji,
            x: spawn.x,
            y: spawn.y,
            targetX: target.x,
            targetY: target.y,
            isWaiting: false,
            waitTimer: 0,
            flip: target.x < spawn.x,
            bubbleText: null,
            bubbleTimer: 0,
        };
    });
};

export const stepTownCitizens = (
    citizens: TownCitizen[],
    roadCoordinates: TownCoord[],
    rng: () => number = Math.random,
    speed: number = DEFAULT_SPEED
): TownCitizen[] => {
    if (!Array.isArray(citizens) || citizens.length === 0) {
        return [];
    }
    if (speed <= 0) {
        return citizens;
    }

    const safeRoads =
        Array.isArray(roadCoordinates) && roadCoordinates.length > 0
            ? roadCoordinates
            : [FALLBACK_COORD];

    return citizens.map(citizen => {
        let { x, y, targetX, targetY, isWaiting, waitTimer, flip, bubbleText, bubbleTimer } = citizen;

        if (bubbleTimer > 0) {
            bubbleTimer -= 1;
            if (bubbleTimer <= 0) {
                bubbleText = null;
                bubbleTimer = 0;
            }
        }

        if (isWaiting) {
            waitTimer -= 1;
            if (waitTimer <= 0) {
                isWaiting = false;
                const nextTarget = pickRandom(safeRoads, rng) ?? FALLBACK_COORD;
                targetX = nextTarget.x;
                targetY = nextTarget.y;
                flip = targetX < x;
            }
        } else {
            const dx = targetX - x;
            const dy = targetY - y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < Math.max(0.05, speed)) {
                x = targetX;
                y = targetY;
                isWaiting = true;
                waitTimer = 70 + Math.floor(rng() * 110);

                if (rng() < 0.25) {
                    const cfg = ROLE_CONFIGS[citizen.role];
                    bubbleText = pickRandom(cfg.dialogues, rng);
                    bubbleTimer = 110;
                }
            } else {
                x += (dx / distance) * speed;
                y += (dy / distance) * speed;
                flip = targetX < x;
            }
        }

        return {
            ...citizen,
            x,
            y,
            targetX,
            targetY,
            isWaiting,
            waitTimer,
            flip,
            bubbleText,
            bubbleTimer,
        };
    });
};

export const interactWithCitizen = (
    citizen: TownCitizen,
    rng: () => number = Math.random
): TownCitizen => {
    const cfg = ROLE_CONFIGS[citizen.role];
    return {
        ...citizen,
        isWaiting: true,
        waitTimer: Math.max(citizen.waitTimer, 90),
        bubbleText: pickRandom(cfg.dialogues, rng),
        bubbleTimer: 140,
    };
};
