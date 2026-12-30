export interface AscensionMilestone {
    ascension: number;
    title: string;
    description: string;
}

export const ASCENSION_MILESTONES: AscensionMilestone[] = [
    {
        ascension: 1,
        title: 'Preservação Dupla',
        description: 'Permite preservar Prédios e Herói juntos no Portal e concede +15% Ouro global.',
    },
    {
        ascension: 2,
        title: 'Vigor da Vila',
        description: '+15% rendimento nos Ofícios da Vila e -15% recarga das ajudas de Laplace.',
    },
    {
        ascension: 3,
        title: 'Legado das Almas',
        description: '+15% Almas ao Renascer e começa cada ciclo com a Prefeitura Nv. 1.',
    },
    {
        ascension: 5,
        title: 'Mestre das Doutrinas',
        description: 'Reduz penalidades das Doutrinas em 25% e concede +20% Poder Global.',
    },
];

export interface AscensionMilestoneBonuses {
    dualPreservation: boolean;
    goldMult: number;
    officeYieldMult: number;
    laplaceCooldownMult: number;
    soulsMult: number;
    keepTownHall: boolean;
    doctrineDrawbackReduction: number;
    globalPowerMult: number;
}

const normalizeAscensions = (ascensions: number): number =>
    typeof ascensions === 'number' && Number.isFinite(ascensions) && ascensions > 0
        ? Math.floor(ascensions)
        : 0;

export const getAscensionMilestoneBonuses = (ascensions: number): AscensionMilestoneBonuses => {
    const asc = normalizeAscensions(ascensions);
    return {
        dualPreservation: asc >= 1,
        goldMult: asc >= 1 ? 1.15 : 1,
        officeYieldMult: asc >= 2 ? 1.15 : 1,
        laplaceCooldownMult: asc >= 2 ? 0.85 : 1,
        soulsMult: asc >= 3 ? 1.15 : 1,
        keepTownHall: asc >= 3,
        doctrineDrawbackReduction: asc >= 5 ? 0.25 : 0,
        globalPowerMult: asc >= 5 ? 1.20 : 1,
    };
};

export const getNextAscensionMilestone = (ascensions: number): AscensionMilestone | null => {
    const asc = normalizeAscensions(ascensions);
    return ASCENSION_MILESTONES.find(m => m.ascension > asc) ?? null;
};
