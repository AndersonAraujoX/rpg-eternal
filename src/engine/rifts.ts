import type { MonsterCard, Stats } from './types';

export interface RiftBlessing {
    id: string;
    name: string;
    description: string;
    rarity: 'common' | 'rare' | 'legendary';
    effect: (stats: Stats) => Stats;
    icon: string;
}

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
        description: '+25% Attack and +15% Defense',
        rarity: 'rare',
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
        description: '+25% Speed and +20% Magic',
        rarity: 'rare',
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
        description: '+45% Attack, +45% Magic and +20% Max HP',
        rarity: 'legendary',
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

const BLESSINGS_POOL: RiftBlessing[] = [
    {
        id: 'temporal_might',
        name: 'Temporal Might',
        description: '+20% Attack Damage',
        rarity: 'common',
        effect: (s) => ({ ...s, attack: Math.floor(s.attack * 1.2) }),
        icon: '⚔️'
    },
    {
        id: 'chrono_shield',
        name: 'Chrono Shield',
        description: '+20% Defense',
        rarity: 'common',
        effect: (s) => ({ ...s, defense: Math.floor(s.defense * 1.2) }),
        icon: '🛡️'
    },
    {
        id: 'warp_speed',
        name: 'Warp Speed',
        description: '+15% Speed',
        rarity: 'common',
        effect: (s) => ({ ...s, speed: Math.floor(s.speed * 1.15) }),
        icon: '⚡'
    },
    {
        id: 'timeless_vitality',
        name: 'Timeless Vitality',
        description: '+25% Max HP',
        rarity: 'common',
        effect: (s) => ({ ...s, maxHp: Math.floor(s.maxHp * 1.25), hp: Math.floor(s.hp * 1.25) }),
        icon: '❤️'
    },
    {
        id: 'echo_strike',
        name: 'Echo Strike',
        description: '+50% Attack, -10% Def',
        rarity: 'rare',
        effect: (s) => ({ ...s, attack: Math.floor(s.attack * 1.5), defense: Math.floor(s.defense * 0.9) }),
        icon: '🌠'
    },
    {
        id: 'void_essence',
        name: 'Void Essence',
        description: '+40% Magic, +10% MP',
        rarity: 'rare',
        effect: (s) => ({ ...s, magic: Math.floor(s.magic * 1.4), maxMp: Math.floor(s.maxMp * 1.1) }),
        icon: '🔮'
    },
    {
        id: 'singularity',
        name: 'Singularity',
        description: '+100% All Stats, but Set HP to 1',
        rarity: 'legendary',
        effect: (s) => ({ ...s, attack: s.attack * 2, defense: s.defense * 2, magic: s.magic * 2, speed: s.speed * 2, maxHp: 1, hp: 1 }),
        icon: '🌌'
    },
    ...CARD_TACTICAL_BLESSINGS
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

export const generateBlessings = (_floor: number): RiftBlessing[] => {
    // Return 3 unique random blessings
    const shuffled = [...BLESSINGS_POOL].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3);
};
