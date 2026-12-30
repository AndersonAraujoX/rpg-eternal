import { isLaplaceUnlocked, type LaplaceMood } from './megLaplace';

export const LAPLACE_DISCOVERY_STORAGE_KEY = 'eternal_rpg_laplace_discovery_seen';

export type LaplaceDiscoveryPhase = 'static' | 'flashlight' | 'silhouette' | 'reveal' | 'recruit';

export interface LaplaceDiscoveryBeat {
    id: string;
    phase: LaplaceDiscoveryPhase;
    speaker: string;
    mood: LaplaceMood;
    text: string;
    playVoice: boolean;
}

export const LAPLACE_DISCOVERY_BEATS: readonly LaplaceDiscoveryBeat[] = [
    {
        id: 'beat_static',
        phase: 'static',
        speaker: 'Rádio M.E.G.',
        mood: 'serious',
        text: 'Chiado... frequência 404.7... Há um sinal metálico repetindo coordenadas no fundo do 20º Andar do Limiar.',
        playVoice: false,
    },
    {
        id: 'beat_flashlight',
        phase: 'flashlight',
        speaker: 'Equipe de Campo',
        mood: 'neutral',
        text: 'O feixe da lanterna atravessa o corredor amarelo. Nas paredes úmidas, dezenas de equações feitas a giz apontam para uma porta entreaberta.',
        playVoice: false,
    },
    {
        id: 'beat_silhouette',
        phase: 'silhouette',
        speaker: 'Voz Desconhecida',
        mood: 'surprised',
        text: 'Espere... abaixem a luz! Faz tanto tempo que não vejo um uniforme inteiro aqui dentro. Quem são vocês?',
        playVoice: true,
    },
    {
        id: 'beat_reveal',
        phase: 'reveal',
        speaker: 'Laplace',
        mood: 'neutral',
        text: 'Sou Laplace. Fiquei preso mapeando os ecos destes corredores... e parece que minhas anotações finalmente levaram alguém até mim.',
        playVoice: true,
    },
    {
        id: 'beat_recruit',
        phase: 'recruit',
        speaker: 'Laplace',
        mood: 'happy',
        text: 'Se vamos sobreviver ao Limiar, força bruta não basta. Tragam os dados que eu recalculo a rota — estamos juntos nessa.',
        playVoice: true,
    },
];

type StorageLike = Pick<Storage, 'getItem' | 'setItem'> | null | undefined;

const resolveStorage = (storage?: StorageLike): StorageLike => {
    if (storage !== undefined) return storage;
    try {
        return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
        return null;
    }
};

export const hasSeenLaplaceDiscovery = (storage?: StorageLike): boolean => {
    try {
        return resolveStorage(storage)?.getItem(LAPLACE_DISCOVERY_STORAGE_KEY) === '1';
    } catch {
        return false;
    }
};

export const markLaplaceDiscoverySeen = (storage?: StorageLike): void => {
    try {
        resolveStorage(storage)?.setItem(LAPLACE_DISCOVERY_STORAGE_KEY, '1');
    } catch {
        // Ignore storage quota or security errors
    }
};

export const shouldAutoShowLaplaceDiscovery = (
    floor: number,
    storage?: StorageLike
): boolean => isLaplaceUnlocked(floor) && !hasSeenLaplaceDiscovery(storage);
