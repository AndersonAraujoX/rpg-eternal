import ariaGuideImg from '../assets/npc/aria_guide.webp';
import ariaTalkOpenImg from '../assets/npc/aria_talk_open.webp';
import ariaHappyImg from '../assets/npc/aria_happy.webp';
import ariaSeriousImg from '../assets/npc/aria_serious.webp';
import ariaSurprisedImg from '../assets/npc/aria_surprised.webp';

export type AriaEmotion = 'neutral' | 'happy' | 'serious' | 'surprised';

export interface AriaPortraitPair {
    closed: string;
    open: string;
}

export const ARIA_PORTRAITS: Record<AriaEmotion, AriaPortraitPair> = {
    neutral: { closed: ariaGuideImg, open: ariaTalkOpenImg },
    happy: { closed: ariaHappyImg, open: ariaTalkOpenImg },
    serious: { closed: ariaSeriousImg, open: ariaTalkOpenImg },
    surprised: { closed: ariaSurprisedImg, open: ariaTalkOpenImg }
};

const VALID_EMOTIONS = new Set<AriaEmotion>(['neutral', 'happy', 'serious', 'surprised']);

const resolveEmotion = (emotion?: AriaEmotion): AriaEmotion =>
    emotion && VALID_EMOTIONS.has(emotion) ? emotion : 'neutral';

export const getAriaPortraitFrame = (
    emotion?: AriaEmotion,
    mouthOpen = false
): string => {
    const pair = ARIA_PORTRAITS[resolveEmotion(emotion)];
    return mouthOpen ? pair.open : pair.closed;
};

const SERIOUS_KEYWORDS = [
    'alerta',
    'problema',
    'anomalia',
    'perigo',
    'brecha',
    'gargalo',
    'urgente',
    'cuidado',
    'ruínas',
    'ruinas',
    'ferido',
    'saqueadores',
    'zumbido',
    'sanidade',
    'selada',
    'ameaça',
    'ameaca',
    'engolir'
];

const HAPPY_KEYWORDS = [
    'parabéns',
    'parabens',
    'conseguimos',
    'vitória',
    'vitoria',
    'concluído',
    'concluido',
    'concluída',
    'concluida',
    'erguida',
    'bom trabalho',
    'excelente',
    'ótimo',
    'otimo',
    'sucesso',
    'recompensa',
    'pronto'
];

const SURPRISED_KEYWORDS = [
    'olha',
    'descoberta',
    'impossível',
    'impossivel',
    'segredo',
    'encontramos',
    'verdade',
    'incrível',
    'incrivel',
    'uau',
    '?!',
    '!?'
];

export const inferAriaEmotion = (
    text?: string | null,
    fallback?: AriaEmotion
): AriaEmotion => {
    const safeFallback = resolveEmotion(fallback);
    if (!text || typeof text !== 'string' || !text.trim()) {
        return safeFallback;
    }

    const normalized = text.toLowerCase();

    if (SERIOUS_KEYWORDS.some(kw => normalized.includes(kw))) {
        return 'serious';
    }
    if (SURPRISED_KEYWORDS.some(kw => normalized.includes(kw))) {
        return 'surprised';
    }
    if (HAPPY_KEYWORDS.some(kw => normalized.includes(kw))) {
        return 'happy';
    }

    return safeFallback;
};
