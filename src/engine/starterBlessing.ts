/** Bênção Inicial: a primeira escolha do jogador, no Andar 5 da Torre. Vale até o próximo Renascer. */
export type StarterBlessingId = 'swift_blade' | 'merchant_purse' | 'arcane_focus';

export interface StarterBlessingEffects {
    /** Multiplica o dano dos heróis */
    damageMult: number;
    /** Multiplica o ouro de chefes e monstros */
    goldMult: number;
    /** Multiplica a carga do Ultimate por turno */
    ultimateMult: number;
}

export interface StarterBlessing {
    id: StarterBlessingId;
    name: string;
    effectText: string;
    /** Versão curta, para a barra de escolha */
    shortText: string;
    effects: Readonly<StarterBlessingEffects>;
}

/** Antes da Vila, que abre no Andar 10. */
export const STARTER_BLESSING_FLOOR = 5;

export const NEUTRAL_BLESSING_EFFECTS: Readonly<StarterBlessingEffects> = { damageMult: 1, goldMult: 1, ultimateMult: 1 };

export const STARTER_BLESSINGS: readonly StarterBlessing[] = [
    {
        id: 'swift_blade', name: 'Lâmina Rápida', effectText: '+20% de dano dos heróis', shortText: '+20% de dano',
        effects: { ...NEUTRAL_BLESSING_EFFECTS, damageMult: 1.2 }
    },
    {
        id: 'merchant_purse', name: 'Bolsa do Mercador', effectText: '+25% de ouro de chefes e monstros', shortText: '+25% de ouro',
        effects: { ...NEUTRAL_BLESSING_EFFECTS, goldMult: 1.25 }
    },
    {
        id: 'arcane_focus', name: 'Foco Arcano', effectText: 'Ultimate carrega 30% mais rápido', shortText: 'Ultimate 30% mais rápido',
        effects: { ...NEUTRAL_BLESSING_EFFECTS, ultimateMult: 1.3 }
    }
];

export const getStarterBlessing = (id: unknown): StarterBlessing | undefined =>
    STARTER_BLESSINGS.find(b => b.id === id);

/** Saves antigos ou com valor inválido ficam sem bênção, e a escolha volta a ser oferecida. */
export const sanitizeStarterBlessing = (raw: unknown): StarterBlessingId | null => getStarterBlessing(raw)?.id ?? null;

export const getBlessingEffects = (id: unknown): Readonly<StarterBlessingEffects> =>
    getStarterBlessing(id)?.effects ?? NEUTRAL_BLESSING_EFFECTS;

/** Usa o andar atual, não o recorde: depois de Renascer, a escolha volta quando a nova subida chega lá. */
export const canChooseStarterBlessing = (current: unknown, towerFloor: unknown): boolean =>
    sanitizeStarterBlessing(current) === null
    && typeof towerFloor === 'number' && Number.isFinite(towerFloor) && towerFloor >= STARTER_BLESSING_FLOOR;

/** Devolve a bênção escolhida, ou null se a escolha não vale (andar baixo, já escolhida ou desconhecida). */
export const chooseStarterBlessing = (current: unknown, requested: unknown, towerFloor: unknown): StarterBlessing | null =>
    canChooseStarterBlessing(current, towerFloor) ? getStarterBlessing(requested) ?? null : null;
