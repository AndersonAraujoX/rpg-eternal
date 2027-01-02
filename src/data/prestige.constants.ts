export interface PrestigeNode {
    id: string;
    name: string;
    description: string;
    icon: string;
    baseCost: number; // Base souls cost at level 0→1
    maxLevel: number;
    effect: string;
    row: number;
    col: number;
    requires?: string;
}

export const PRESTIGE_NODES: PrestigeNode[] = [
    // Row 0 - Base
    { id: 'atk_1', name: 'Força das Almas', description: '+10% de Ataque por nível', icon: '⚔️', baseCost: 1, maxLevel: 10, effect: '+10% ATQ', row: 0, col: 1 },
    { id: 'hp_1', name: 'Vitalidade Eterna', description: '+10% de Vida Máxima por nível', icon: '❤️', baseCost: 1, maxLevel: 10, effect: '+10% HP', row: 0, col: 3 },
    { id: 'gold_1', name: 'Ambição do Renascido', description: '+15% de Ouro por nível', icon: '🪙', baseCost: 1, maxLevel: 10, effect: '+15% Ouro', row: 0, col: 2 },
    // Row 1 - Mid
    { id: 'atk_2', name: 'Alma Feroz', description: '+20% de Dano Crítico por nível', icon: '🔥', baseCost: 3, maxLevel: 5, effect: '+20% CRIT', row: 1, col: 1, requires: 'atk_1' },
    { id: 'hp_2', name: 'Sangue de Titã', description: '+30% de HP e de regeneração por nível', icon: '🛡️', baseCost: 3, maxLevel: 5, effect: '+30% HP+Regen', row: 1, col: 3, requires: 'hp_1' },
    { id: 'xp_1', name: 'Sabedoria Ancestral', description: '+25% de XP ganho por nível', icon: '📚', baseCost: 2, maxLevel: 8, effect: '+25% XP', row: 1, col: 2, requires: 'gold_1' },
    // Row 2 - Advanced
    { id: 'speed_1', name: 'Velocidade do Espírito', description: '+5% de velocidade de ataque por nível', icon: '⚡', baseCost: 5, maxLevel: 5, effect: '+5% Vel.', row: 2, col: 1, requires: 'atk_2' },
    { id: 'souls_1', name: 'Coletor de Almas', description: '+20% de Almas ao renascer', icon: '👻', baseCost: 5, maxLevel: 5, effect: '+20% Almas', row: 2, col: 2, requires: 'xp_1' },
    { id: 'boss_1', name: 'Caçador de Chefes', description: '+50% de Ouro ao derrotar chefes por nível', icon: '💀', baseCost: 5, maxLevel: 5, effect: '+50% Boss Ouro', row: 2, col: 3, requires: 'hp_2' },
    // Row 3 - Legendary
    { id: 'legend_1', name: 'Lenda Imortal', description: 'Heróis renascem 2 níveis acima por nível', icon: '🌟', baseCost: 15, maxLevel: 3, effect: '+2 Níveis iniciais', row: 3, col: 2, requires: 'souls_1' },
    // Row 4 - Fast-Start & Vila
    { id: 'fast_gold', name: 'Cofre Herdado', description: 'Começa cada renascimento com +500 de Ouro extra por nível.', icon: '💰', baseCost: 4, maxLevel: 5, effect: '+500 Ouro inicial', row: 4, col: 1, requires: 'gold_1' },
    { id: 'fast_office', name: 'Vigor dos Ofícios', description: '+10% de rendimento em todos os Ofícios da Vila por nível.', icon: '🛠️', baseCost: 6, maxLevel: 5, effect: '+10% Ofícios', row: 4, col: 2, requires: 'souls_1' },
    { id: 'fast_tower', name: 'Salto da Torre', description: 'Começa cada renascimento com +3 andares liberados na Torre por nível.', icon: '🗼', baseCost: 8, maxLevel: 5, effect: '+3 Andares iniciais', row: 4, col: 3, requires: 'boss_1' },
];

/** Cost for upgrading a node from currentLevel → currentLevel+1. Scales ×1.6 per level. */
export const getPrestigeNodeCost = (node: PrestigeNode, currentLevel: number): number => {
    return Math.ceil(node.baseCost * Math.pow(1.6, currentLevel));
};

/**
 * Prédios que o Renascer nunca derruba: são a porta de sistemas permanentes (a Galáxia não depende de prédio).
 * O resto da Vila reinicia de propósito, para cada ciclo ter o que reconstruir.
 */
export const REBIRTH_KEPT_BUILDINGS: readonly string[] = ['industry', 'backrooms_manager'];

// ── Os dois resets do jogo ──────────────────────────────────────────────
export type ResetKind = 'rebirth' | 'ascension';
/** O portal também serve ao reinício da Torre, que não é um ciclo. */
export type PortalKind = ResetKind | 'tower';

/** Andar atual da Torre exigido para Ascender. */
export const ASCENSION_MIN_FLOOR = 100;
export const ASCENSION_DIVINITY = 1;

/** Matéria do Vazio paga pela Ascensão: 1 a cada 10 andares do andar atual. */
export const getAscensionVoidMatter = (towerFloor: number): number =>
    Number.isFinite(towerFloor) && towerFloor > 0 ? Math.floor(towerFloor / 10) : 0;

/** O que cada reset mantém e reinicia. Fonte única dos textos das telas. */
export const RESET_RULES: Record<ResetKind, { keeps: readonly string[]; resets: readonly string[] }> = {
    rebirth: {
        keeps: [
            'Almas & Árvore Eterna',
            'Coleção e genética dos Pets',
            'Relíquias, Títulos & Luz Estelar',
            'Indústria, M.E.G. & Galáxia',
            'Laplace & Automações'
        ],
        resets: [
            'Ouro & Itens',
            'Nível dos Heróis e dos Pets',
            'Chefe & andar da Torre',
            'Bênção Inicial, que volta no Andar 5',
            'Resto da Vila, salvo prédios protegidos'
        ]
    },
    ascension: {
        keeps: [
            'Divindade, Mapa Estelar & Ascensões',
            'Matéria do Vazio & Luz Estelar',
            'Relíquias, Títulos & coleção de Pets',
            'Indústria, M.E.G. & Galáxia'
        ],
        resets: [
            'Tudo o que o Renascer reinicia',
            'Almas e o dano que elas dão',
            'Árvore Eterna',
            'Talentos comprados com Almas'
        ]
    }
};

// ── Doutrinas de Ascensão ───────────────────────────────────────────────
export type DoctrineId = 'industrial' | 'anomalous' | 'arcane';

export interface DoctrineEffects {
    /** Velocidade da Indústria */
    industrySpeed: number;
    /** Velocidade de viagem e mineração da frota */
    fleetSpeed: number;
    /** Ataque/Magia próprios dos heróis */
    heroBaseMult: number;
    /** Ataque/Magia vindos de equipamentos */
    gearMult: number;
    cursedRelicSlots: number;
    keterGeneMult: number;
    /** Frequência das checagens de brecha */
    breachFrequency: number;
    reactionMult: number;
    banquetMult: number;
    /** Coletas passivas (dragas e automação global) */
    automationMult: number;
}

export const NEUTRAL_DOCTRINE: DoctrineEffects = {
    industrySpeed: 1,
    fleetSpeed: 1,
    heroBaseMult: 1,
    gearMult: 1,
    cursedRelicSlots: 2,
    keterGeneMult: 1,
    breachFrequency: 1,
    reactionMult: 1,
    banquetMult: 1,
    automationMult: 1
};

export interface Doctrine {
    id: DoctrineId;
    name: string;
    icon: string;
    boon: string;
    drawback: string;
    effects: Partial<DoctrineEffects>;
}

export const DOCTRINES: Doctrine[] = [
    {
        id: 'industrial',
        name: 'Doutrina Industrial',
        icon: '🏭',
        boon: 'Indústria e frota 2x mais rápidas. Equipamentos valem o dobro.',
        drawback: 'Ataque e magia próprios dos heróis caem 40%.',
        effects: { industrySpeed: 2, fleetSpeed: 2, heroBaseMult: 0.6, gearMult: 2 }
    },
    {
        id: 'anomalous',
        name: 'Doutrina Anômala',
        icon: '☣️',
        boon: '+1 slot de Relíquia Amaldiçoada e genes Keter 50% mais fortes.',
        drawback: 'O risco de brecha é testado 2x mais vezes.',
        effects: { cursedRelicSlots: 3, keterGeneMult: 1.5, breachFrequency: 2 }
    },
    {
        id: 'arcane',
        name: 'Doutrina Arcana',
        icon: '🔮',
        boon: 'Reações elementais e banquetes 2x mais fortes.',
        drawback: 'Indústria e coletas passivas pela metade.',
        effects: { reactionMult: 2, banquetMult: 2, industrySpeed: 0.5, automationMult: 0.5 }
    }
];

export const getDoctrineEffects = (id?: DoctrineId | null, drawbackReduction = 0): DoctrineEffects => {
    const base: DoctrineEffects = {
        ...NEUTRAL_DOCTRINE,
        ...DOCTRINES.find(d => d.id === id)?.effects
    };
    const safeReduction = typeof drawbackReduction === 'number' && Number.isFinite(drawbackReduction)
        ? Math.max(0, Math.min(0.75, drawbackReduction))
        : 0;
    if (safeReduction === 0 || !id) return base;

    return {
        ...base,
        heroBaseMult: base.heroBaseMult < 1 ? base.heroBaseMult + (1 - base.heroBaseMult) * safeReduction : base.heroBaseMult,
        breachFrequency: base.breachFrequency > 1 ? 1 + (base.breachFrequency - 1) * (1 - safeReduction) : base.breachFrequency,
        automationMult: base.automationMult < 1 ? base.automationMult + (1 - base.automationMult) * safeReduction : base.automationMult,
        industrySpeed: base.industrySpeed < 1 ? base.industrySpeed + (1 - base.industrySpeed) * safeReduction : base.industrySpeed,
    };
};
