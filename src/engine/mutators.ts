export interface TowerMutator {
    id: string;
    name: string;
    description: string;
    effectType: 'regen' | 'damage_conversion' | 'stat_mod' | 'element_boost' | 'crowd_control';
    value: number; // e.g. 0.5 for 50%
    stat?: 'hp' | 'mp' | 'attack' | 'defense' | 'magic' | 'speed';
}

export const MUTATORS: TowerMutator[] = [
    {
        id: 'mana_flow',
        name: 'Fluxo de Mana',
        description: '+50% de regeneração de Mana para todos os heróis.',
        effectType: 'regen',
        stat: 'mp',
        value: 0.5
    },
    {
        id: 'bloodthirst',
        name: 'Sede de Sangue',
        description: 'Habilidades de cura causam dano.',
        effectType: 'damage_conversion',
        value: 1
    },
    {
        id: 'glass_cannon',
        name: 'Canhão de Vidro',
        description: '+200% de dano causado, mas -50% de Vida Máxima.',
        effectType: 'stat_mod',
        stat: 'attack',
        value: 2.0 // Also handled as special case for HP reduction
    },
    {
        id: 'elemental_chaos',
        name: 'Caos Elemental',
        description: '+100% de dano de um elemento aleatório.',
        effectType: 'element_boost',
        value: 1.0
    },
    {
        id: 'iron_wall',
        name: 'Muralha de Ferro',
        description: '+100% de Defesa, -50% de Velocidade.',
        effectType: 'stat_mod',
        stat: 'defense',
        value: 1.0
    }
];

export const getDailyMutator = (): TowerMutator => {
    // Simple daily rotation based on day of year
    const day = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
    return MUTATORS[day % MUTATORS.length];
};

/** Mutador fixo dos andares glaciais: heróis sem imunidade perdem o turno. */
export const PERMAFROST_MUTATOR: TowerMutator = {
    id: 'permafrost',
    name: 'Permafrost',
    description: 'O chefe congela cada herói em 60% dos turnos. Caldo Vulcânico concede imunidade.',
    effectType: 'crowd_control',
    value: 0.6
};

export const PERMAFROST_FLOOR_INTERVAL = 10;

/** Todo 10º andar da Torre é glacial. */
export const getTowerFloorMutator = (floor: number): TowerMutator | undefined =>
    floor > 0 && floor % PERMAFROST_FLOOR_INTERVAL === 0 ? PERMAFROST_MUTATOR : undefined;
