import type { MonsterCard, RiftBlessing, RiftEvent, RiftEventEffect, RiftEventOption, Stats } from './types';

export type { RiftBlessing, RiftEvent, RiftEventEffect, RiftEventOption };

export interface CardDeckRiftSummary {
    uniqueCards: number;
    totalCardCopies: number;
    dominantStat: string | null;
    holographicHpBonusPct: number;
    deckResonanceLabel: string;
}

const STAT_LABELS_PT: Record<string, string> = {
    attack: 'Ataque',
    defense: 'Defesa',
    speed: 'Velocidade',
    gold: 'Ouro',
    xp: 'XP',
};

/**
 * Bênçãos táticas absorvidas do antigo duelo de cartas (CardBattleModal).
 */
export const CARD_TACTICAL_BLESSINGS: RiftBlessing[] = [
    {
        id: 'deck_vanguard',
        name: 'Vanguarda do Baralho',
        description: '+25% Ataque e +15% Defesa',
        rarity: 'rare',
        source: 'card',
        effect: (s) => ({
            ...s,
            attack: Math.floor(s.attack * 1.25),
            defense: Math.floor(s.defense * 1.15),
        }),
        icon: '🃏'
    },
    {
        id: 'holographic_overclock',
        name: 'Sobrecarga Holográfica',
        description: '+25% Velocidade e +20% Magia',
        rarity: 'rare',
        source: 'card',
        effect: (s) => ({
            ...s,
            speed: Math.floor(s.speed * 1.25),
            magic: Math.floor(s.magic * 1.2),
        }),
        icon: '💠'
    },
    {
        id: 'starlight_gambit',
        name: 'Gambito da Luz Estelar',
        description: '+45% Ataque, +45% Magia e +20% Vida Máxima',
        rarity: 'legendary',
        source: 'card',
        effect: (s) => ({
            ...s,
            attack: Math.floor(s.attack * 1.45),
            magic: Math.floor(s.magic * 1.45),
            maxHp: Math.floor(s.maxHp * 1.2),
            hp: Math.floor(s.hp * 1.2),
        }),
        icon: '✨'
    }
];

/**
 * Relíquias temporárias migradas do antigo RoguelikeModal (roguelike.ts -> RELICS_POOL).
 */
export const ROGUELIKE_RELIC_BLESSINGS: RiftBlessing[] = [
    {
        id: 'relic_rusty_sword',
        name: 'Espada Enferrujada',
        description: '+15% Ataque e +5 de Ataque',
        rarity: 'common',
        source: 'relic',
        icon: '⚔️',
        effect: (s) => ({ ...s, attack: Math.floor(s.attack * 1.15) + 5 }),
    },
    {
        id: 'relic_iron_shield',
        name: 'Escudo de Ferro',
        description: '+15% Defesa e +5 de Defesa',
        rarity: 'common',
        source: 'relic',
        icon: '🛡️',
        effect: (s) => ({ ...s, defense: Math.floor(s.defense * 1.15) + 5 }),
    },
    {
        id: 'relic_magic_wand',
        name: 'Varinha de Aprendiz',
        description: '+20% Magia e +10 MP Máximo',
        rarity: 'common',
        source: 'relic',
        icon: '🪄',
        effect: (s) => ({ ...s, magic: Math.floor(s.magic * 1.2), maxMp: s.maxMp + 10, mp: Math.min(s.maxMp + 10, s.mp + 10) }),
    },
    {
        id: 'relic_life_ring',
        name: 'Anel da Vitalidade',
        description: '+20% HP Máximo e cura 20% da vida',
        rarity: 'rare',
        source: 'relic',
        icon: '💍',
        effect: (s) => {
            const maxHp = Math.floor(s.maxHp * 1.2);
            const heal = Math.ceil(maxHp * 0.2);
            return { ...s, maxHp, hp: Math.min(maxHp, s.hp + heal) };
        },
    },
    {
        id: 'relic_ninja_hood',
        name: 'Capuz Ninja',
        description: '+25% Velocidade',
        rarity: 'rare',
        source: 'relic',
        icon: '🥷',
        effect: (s) => ({ ...s, speed: Math.floor(s.speed * 1.25) }),
    },
    {
        id: 'relic_clover',
        name: 'Trevo da Sorte',
        description: '+20% Ataque e +15% Velocidade',
        rarity: 'rare',
        source: 'relic',
        icon: '🍀',
        effect: (s) => ({ ...s, attack: Math.floor(s.attack * 1.2), speed: Math.floor(s.speed * 1.15) }),
    },
    {
        id: 'relic_phoenix_feather',
        name: 'Pena de Fênix',
        description: '+35% HP Máximo, restaura vida cheia e +15% Ataque/Defesa',
        rarity: 'legendary',
        source: 'relic',
        icon: '🪶',
        effect: (s) => {
            const maxHp = Math.floor(s.maxHp * 1.35);
            return {
                ...s,
                maxHp,
                hp: maxHp,
                attack: Math.floor(s.attack * 1.15),
                defense: Math.floor(s.defense * 1.15),
            };
        },
    },
];

/**
 * Eventos de dilema migrados do antigo RoguelikeModal (roguelike.ts -> EVENTS_POOL).
 */
export const RIFT_EVENTS_POOL: RiftEvent[] = [
    {
        id: 'mysterious_fountain',
        title: 'Fonte Misteriosa',
        description: 'Uma fonte borbulha com água luminosa entre as rachaduras do tempo.',
        options: [
            { text: 'Beber da água (+25% HP da equipe)', effect: 'heal' },
            { text: 'Vasculhar o fundo (+1 Relíquia temporária)', effect: 'gain_relic' },
        ],
    },
    {
        id: 'sacrifice_altar',
        title: 'Altar do Sacrifício',
        description: 'Um altar de pedra negra pulsa com energia temporal instável.',
        options: [
            { text: 'Sacrificar sangue (-20% HP atual por 1 Relíquia)', effect: 'sacrifice_for_relic' },
            { text: 'Ignorar e seguir adiante', effect: 'pass' },
        ],
    },
    {
        id: 'wandering_merchant',
        title: 'Mercador da Fenda',
        description: 'Um viajante entre linhas do tempo oferece um único presente.',
        options: [
            { text: 'Aceitar Relíquia Estranha (+1 Relíquia temporária)', effect: 'gain_relic' },
            { text: 'Poção de Restauração (+25% HP da equipe)', effect: 'heal' },
        ],
    },
];

const BLESSINGS_POOL: RiftBlessing[] = [
    {
        id: 'temporal_might',
        name: 'Força Temporal',
        description: '+20% de Dano de Ataque',
        rarity: 'common',
        effect: (s) => ({ ...s, attack: Math.floor(s.attack * 1.2) }),
        icon: '⚔️'
    },
    {
        id: 'chrono_shield',
        name: 'Escudo do Tempo',
        description: '+20% Defesa',
        rarity: 'common',
        effect: (s) => ({ ...s, defense: Math.floor(s.defense * 1.2) }),
        icon: '🛡️'
    },
    {
        id: 'warp_speed',
        name: 'Velocidade de Dobra',
        description: '+15% Velocidade',
        rarity: 'common',
        effect: (s) => ({ ...s, speed: Math.floor(s.speed * 1.15) }),
        icon: '⚡'
    },
    {
        id: 'timeless_vitality',
        name: 'Vitalidade Atemporal',
        description: '+25% Vida Máxima',
        rarity: 'common',
        effect: (s) => ({ ...s, maxHp: Math.floor(s.maxHp * 1.25), hp: Math.floor(s.hp * 1.25) }),
        icon: '❤️'
    },
    {
        id: 'echo_strike',
        name: 'Golpe Ecoante',
        description: '+50% Ataque, -10% Defesa',
        rarity: 'rare',
        effect: (s) => ({ ...s, attack: Math.floor(s.attack * 1.5), defense: Math.floor(s.defense * 0.9) }),
        icon: '🌠'
    },
    {
        id: 'void_essence',
        name: 'Essência do Vazio',
        description: '+40% Magia, +10% Mana',
        rarity: 'rare',
        effect: (s) => ({ ...s, magic: Math.floor(s.magic * 1.4), maxMp: Math.floor(s.maxMp * 1.1) }),
        icon: '🔮'
    },
    {
        id: 'singularity',
        name: 'Singularidade',
        description: '+100% em todos os atributos, mas a Vida vai a 1',
        rarity: 'legendary',
        effect: (s) => ({ ...s, attack: s.attack * 2, defense: s.defense * 2, magic: s.magic * 2, speed: s.speed * 2, maxHp: 1, hp: 1 }),
        icon: '🌌'
    },
    ...CARD_TACTICAL_BLESSINGS,
    ...ROGUELIKE_RELIC_BLESSINGS
];

const safeCount = (value: unknown): number =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;

export const getCardDeckRiftSummary = (
    cards: MonsterCard[] | null | undefined = [],
    mechanizedCardsFused: boolean = false
): CardDeckRiftSummary => {
    const safeCards = Array.isArray(cards) ? cards.filter(Boolean) : [];
    const totalsByStat: Record<string, number> = {};
    let totalCardCopies = 0;

    for (const card of safeCards) {
        const copies = safeCount(card.count);
        if (copies <= 0) continue;
        totalCardCopies += copies;
        totalsByStat[card.stat] = (totalsByStat[card.stat] || 0) + copies;
    }

    let dominantStat: string | null = null;
    let dominantCount = 0;
    for (const [stat, count] of Object.entries(totalsByStat)) {
        if (count > dominantCount) {
            dominantStat = stat;
            dominantCount = count;
        }
    }

    const uniqueCards = safeCards.filter(c => safeCount(c.count) > 0).length;
    const holographicHpBonusPct = mechanizedCardsFused ? 10 : 0;
    const dominantLabel = dominantStat ? (STAT_LABELS_PT[dominantStat] ?? dominantStat) : null;
    const deckResonanceLabel = uniqueCards === 0
        ? 'Nenhuma carta coletada ainda.'
        : dominantLabel
            ? `${uniqueCards} carta(s) · ${totalCardCopies} cópia(s) · Foco em ${dominantLabel}`
            : `${uniqueCards} carta(s) · ${totalCardCopies} cópia(s)`;

    return {
        uniqueCards,
        totalCardCopies,
        dominantStat,
        holographicHpBonusPct,
        deckResonanceLabel,
    };
};

export const getRiftEventForFloor = (floor: number): RiftEvent | null => {
    if (!Number.isFinite(floor)) return null;
    const normalized = Math.floor(floor);
    if (normalized < 3 || normalized % 3 !== 0) return null;
    const index = (Math.floor(normalized / 3) - 1) % RIFT_EVENTS_POOL.length;
    return RIFT_EVENTS_POOL[index];
};

export const pickRandomRelicBlessing = (random: () => number = Math.random): RiftBlessing => {
    const raw = random();
    const safe = Number.isFinite(raw) ? raw : 0;
    const idx = Math.max(0, Math.min(ROGUELIKE_RELIC_BLESSINGS.length - 1, Math.floor(safe * ROGUELIKE_RELIC_BLESSINGS.length)));
    return ROGUELIKE_RELIC_BLESSINGS[idx];
};

export const generateBlessings = (_floor: number): RiftBlessing[] => {
    // Return 3 unique random blessings
    const shuffled = [...BLESSINGS_POOL].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3);
};
