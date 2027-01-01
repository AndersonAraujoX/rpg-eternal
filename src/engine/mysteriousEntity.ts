export const MYSTERIOUS_ENTITY_NAME = 'Entidade Misteriosa';
export const MYSTERIOUS_ENTITY_ROLE = 'Guardião dos Marcos da Ascensão';

export type MysteriousEntityStageId =
    | 'threshold'
    | 'first_seal'
    | 'eternal_sentinel'
    | 'void_herald'
    | 'core_witness';

export type MysteriousEntityContext = 'ascension' | 'void';

export interface MysteriousEntityStage {
    id: MysteriousEntityStageId;
    title: string;
    minAscensions: number;
    ascensionDialogue: string;
    voidDialogue: string;
}

export const MYSTERIOUS_ENTITY_STAGES: ReadonlyArray<MysteriousEntityStage> = [
    {
        id: 'threshold',
        title: 'Eco no Limiar',
        minAscensions: 0,
        ascensionDialogue:
            'A superfície se desfaz a cada ciclo, mas o que foi forjado além da fenda — M.E.G., Indústria, Galáxia e Luz Estelar — não obedece ao tempo mortal. Alcance o Andar 100 e prove que pode carregar uma Doutrina.',
        voidDialogue:
            'Você ainda não cruzou o primeiro selo. Colha Matéria do Vazio com cautela; a fenda cobra preço por cada segundo.',
    },
    {
        id: 'first_seal',
        title: 'Guardião do Primeiro Selo',
        minAscensions: 1,
        ascensionDialogue:
            'Seu primeiro selo foi aceito. Eu preservo sua Doutrina, suas Relíquias e seus Títulos entre os ciclos — o resto volta ao pó para que você renasça mais forte.',
        voidDialogue:
            'Agora você ouve o eco das Almas presas na fenda. O Dom "Eco das Almas" está disponível diante de você.',
    },
    {
        id: 'eternal_sentinel',
        title: 'Sentinela do Ciclo',
        minAscensions: 2,
        ascensionDialogue:
            'Dois ciclos atravessados. A Vila e o laboratório de Laplace agora respondem ao seu ritmo com mais vigor. Escolha a próxima Doutrina sabendo que cada renúncia molda a era.',
        voidDialogue:
            'Sua presença estabiliza o Vazio. Enquanto o mundo físico recomeça, o conhecimento acumulado aqui permanece intacto.',
    },
    {
        id: 'void_herald',
        title: 'Arauto do Vazio',
        minAscensions: 3,
        ascensionDialogue:
            'Três selos quebrados. A Infusão do Vazio desperta nos seus equipamentos e o Legado das Almas acelera cada recomeço. Poucos chegam tão perto do Núcleo.',
        voidDialogue:
            'Reconheço você como Arauto. A "Maré Astral" obedece ao seu chamado — canalize-a quando precisar romper o impossível.',
    },
    {
        id: 'core_witness',
        title: 'Testemunha do Núcleo',
        minAscensions: 5,
        ascensionDialogue:
            'Cinco Ascensões. As amarras das Doutrinas cedem diante de você, e o verdadeiro equilíbrio entre poder e sacrifício agora é seu.',
        voidDialogue:
            'O selo final está aberto. Quando estiver pronto, invoque o Núcleo do Vazio — não há mais nada entre você e o desafio supremo.',
    },
];

export type VoidDarkGiftId = 'ult_charge' | 'soul_echo' | 'astral_tide';

export interface VoidDarkGift {
    id: VoidDarkGiftId;
    name: string;
    description: string;
    cost: number;
    minAscensions: number;
    soulBaseMultiplier: number;
    chargesUltimate: boolean;
}

export interface VoidDarkGiftStatus extends VoidDarkGift {
    unlocked: boolean;
    canAfford: boolean;
    available: boolean;
    soulBonusPreview: number;
}

export const VOID_DARK_GIFTS: ReadonlyArray<VoidDarkGift> = [
    {
        id: 'ult_charge',
        name: 'Carga do Vazio',
        description: 'Carrega o Ultimate imediatamente para 100%.',
        cost: 1,
        minAscensions: 0,
        soulBaseMultiplier: 0,
        chargesUltimate: true,
    },
    {
        id: 'soul_echo',
        name: 'Eco das Almas',
        description: 'Concede +500 Almas por Ascensão (mín. 500) imediatamente.',
        cost: 2,
        minAscensions: 1,
        soulBaseMultiplier: 500,
        chargesUltimate: false,
    },
    {
        id: 'astral_tide',
        name: 'Maré Astral',
        description: 'Concede +1.500 Almas por Ascensão e carrega o Ultimate.',
        cost: 3,
        minAscensions: 3,
        soulBaseMultiplier: 1500,
        chargesUltimate: true,
    },
];

const normalizeAscensions = (value: unknown): number => {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return 0;
    return Math.floor(value);
};

const normalizeResource = (value: unknown): number => {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return 0;
    return value;
};

/**
 * Retorna o estágio narrativo da Entidade Misteriosa com base no número de Ascensões.
 */
export const getMysteriousEntityStage = (ascensions: unknown): MysteriousEntityStage => {
    const asc = normalizeAscensions(ascensions);
    let current = MYSTERIOUS_ENTITY_STAGES[0];
    for (const stage of MYSTERIOUS_ENTITY_STAGES) {
        if (asc >= stage.minAscensions) {
            current = stage;
        }
    }
    return current;
};

/**
 * Retorna a fala contextual da Entidade Misteriosa para Ascensão ou Dimensão do Vazio.
 */
export const getMysteriousEntityDialogue = (
    ascensions: unknown,
    context: MysteriousEntityContext = 'ascension'
): string => {
    const stage = getMysteriousEntityStage(ascensions);
    return context === 'void' ? stage.voidDialogue : stage.ascensionDialogue;
};

/**
 * Busca um Dom das Trevas pelo identificador.
 */
export const getVoidDarkGiftById = (giftId: unknown): VoidDarkGift | null => {
    if (typeof giftId !== 'string' || giftId.length === 0) return null;
    return VOID_DARK_GIFTS.find(g => g.id === giftId) ?? null;
};

/**
 * Calcula a quantidade de Almas concedida por um Dom das Trevas.
 */
export const calculateDarkGiftSoulBonus = (giftId: unknown, ascensions: unknown): number => {
    const gift = getVoidDarkGiftById(giftId);
    if (!gift || gift.soulBaseMultiplier <= 0) return 0;
    const asc = Math.max(1, normalizeAscensions(ascensions));
    return gift.soulBaseMultiplier * asc;
};

/**
 * Retorna todos os Dons das Trevas avaliados com status de desbloqueio e custo.
 */
export const getVoidDarkGiftStatuses = (
    ascensions: unknown,
    voidMatter: unknown
): VoidDarkGiftStatus[] => {
    const asc = normalizeAscensions(ascensions);
    const matter = normalizeResource(voidMatter);

    return VOID_DARK_GIFTS.map(gift => {
        const unlocked = asc >= gift.minAscensions;
        const canAfford = matter >= gift.cost;
        return {
            ...gift,
            unlocked,
            canAfford,
            available: unlocked && canAfford,
            soulBonusPreview: calculateDarkGiftSoulBonus(gift.id, asc),
        };
    });
};
