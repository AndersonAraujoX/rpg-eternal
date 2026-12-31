import { isLaplaceUnlocked, type LaplaceMood } from './megLaplace';

export const LAPLACE_DISCOVERY_STORAGE_KEY = 'eternal_rpg_laplace_discovery_seen';

export type LaplaceDiscoveryPhase = 'echoes' | 'lantern' | 'silhouette' | 'reveal' | 'recruit';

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
        id: 'beat_echoes',
        phase: 'echoes',
        speaker: 'Guia de Mina',
        mood: 'serious',
        text: 'Escutem... há batidas metálicas ritmadas ecoando nos arcos do 20º Andar — e a agulha da bússola está tremendo na direção daquela galeria.',
        playVoice: false,
    },
    {
        id: 'beat_lantern',
        phase: 'lantern',
        speaker: 'Equipe de Campo',
        mood: 'neutral',
        text: 'O clarão do lampião a óleo corta a neblina. Nas paredes de pedra úmidas, dezenas de equações feitas a giz apontam para uma porta entreaberta.',
        playVoice: false,
    },
    {
        id: 'beat_silhouette',
        phase: 'silhouette',
        speaker: 'Voz Desconhecida',
        mood: 'surprised',
        text: 'Alto lá! Baixem esse lampião... Faz tanto tempo que não vejo gente de verdade da superfície por aqui. Quem são vocês?',
        playVoice: true,
    },
    {
        id: 'beat_reveal',
        phase: 'reveal',
        speaker: 'Laplace',
        mood: 'neutral',
        text: 'Sou Laplace. Fiquei preso mapeando os ecos destes arcos a giz... e parece que minhas marcas finalmente trouxeram alguém até mim.',
        playVoice: true,
    },
    {
        id: 'beat_recruit',
        phase: 'recruit',
        speaker: 'Laplace',
        mood: 'happy',
        text: 'Se vamos sobreviver ao Limiar, força bruta não basta. Tragam suas anotações que eu recalculo a rota — estamos juntos nessa.',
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
