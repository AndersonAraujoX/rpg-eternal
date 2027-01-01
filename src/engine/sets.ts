import type { ItemSet } from './types';

export const ITEM_SETS: ItemSet[] = [
    {
        id: 'set_iron',
        name: 'Legião de Ferro',
        bonuses: [{ count: 2, description: "Defesa +20%", stats: { defense: 0.2 } }],
        itemIds: []
    },
    {
        id: 'set_arcane',
        name: 'Conselho Arcano',
        bonuses: [{ count: 2, description: "Magia +20%", stats: { magic: 0.2 } }],
        itemIds: []
    },
    {
        id: 'set_ranger',
        name: 'Andarilho da Floresta',
        bonuses: [{ count: 2, description: "Velocidade +15%", stats: { speed: 0.15 } }],
        itemIds: []
    },
    {
        id: 'set_dragon',
        name: 'Matador de Dragões',
        bonuses: [{ count: 3, description: "Ataque +25%", stats: { attack: 0.25 } }],
        itemIds: []
    },
    {
        id: 'set_titan',
        name: 'Guarda dos Titãs',
        bonuses: [{ count: 3, description: "Vida +30%", stats: { maxHp: 0.3 } }],
        itemIds: []
    }
];
