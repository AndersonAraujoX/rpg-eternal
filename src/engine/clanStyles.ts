import type { Territory } from './types';

/** Jeito de lutar de cada clã na batalha por território. Os números multiplicam a força base dos rivais. */
export interface ClanStyle {
    name: string;
    description: string;
    tip: string;
    hp: number;
    attack: number;
    /** Acima de 1 eles chegam sempre antes à bandeira e a luta deixa de ser justa */
    speed: number;
    towerHp: number;
    /** Força das tropas que chegam em ondas */
    minions: number;
    /** Parte da defesa dos seus lutadores que os golpes ignoram, de 0 a 1 */
    pierce: number;
    /** Velocidade do renascimento: 1,4 volta 40% mais rápido */
    respawnRate: number;
}

const PLAIN: ClanStyle = {
    name: 'Milícia', description: 'Tropas locais, sem estilo próprio.', tip: 'Bom lugar para começar.',
    hp: 1, attack: 1, speed: 1, towerHp: 1, minions: 1, pierce: 0, respawnRate: 1
};

const CLAN_STYLES: Partial<Record<Territory['owner'], ClanStyle>> = {
    Xang: {
        ...PLAIN, name: 'Fúria', description: 'Golpes pesados, mas pouca vida.',
        tip: 'Guarde Comando para a Cura Total no primeiro choque.', hp: 0.9, attack: 1.25
    },
    Zhauw: {
        ...PLAIN, name: 'Feitiçaria', description: 'A magia atravessa boa parte da defesa.',
        tip: 'Defesa ajuda pouco: aposte em vida e ataque.', pierce: 0.7
    },
    Yang: {
        ...PLAIN, name: 'Relâmpago', description: 'Quem cai volta à luta 40% mais rápido.',
        tip: 'Vença pela bandeira: abatê-los não abre espaço por muito tempo.', hp: 0.95, attack: 0.95, respawnRate: 1.4
    },
    Kael: {
        ...PLAIN, name: 'Enxame', description: 'Ondas de tropas muito mais fortes.',
        tip: 'O Bombardeio elimina todas as tropas de uma rota.', hp: 0.95, minions: 1.2
    },
    Vyrn: {
        ...PLAIN, name: 'Muralha', description: 'Muita vida e torres reforçadas, mas golpes fracos.',
        tip: 'Dispute a bandeira: as torres deles custam a cair.', hp: 1.15, attack: 0.85, speed: 1, towerHp: 1.5
    }
};

export const getClanStyle = (owner: Territory['owner'] | undefined): ClanStyle => (owner && CLAN_STYLES[owner]) || PLAIN;
