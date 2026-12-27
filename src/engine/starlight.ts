import type { StarlightUpgrade } from './types';

export const STARLIGHT_UPGRADES: StarlightUpgrade[] = [
    {
        id: 'galaxy_scanner',
        name: 'Scanner Galáctico',
        description: 'Mapeia pontos fracos dos setores: -10% de dificuldade de conquista por nível.',
        cost: 10,
        maxLevel: 5,
        effectType: 'galaxy_difficulty',
        effectValue: 0.1, // -10% per level (Max -50%)
        icon: '📡'
    },
    {
        id: 'drone_overdrive',
        name: 'Drone Overdrive',
        description: 'Acelera os drones da Logística industrial em +20% por nível.',
        cost: 20,
        maxLevel: 5,
        effectType: 'logistics_speed',
        effectValue: 0.2,
        icon: '🚁'
    },
    {
        id: 'stellar_forge',
        name: 'Forja Estelar',
        description: 'Calor estelar na Forja: -10% de minério por peça, por nível.',
        cost: 15,
        maxLevel: 5,
        effectType: 'crafting_cost',
        effectValue: 0.1, // -10% per level
        icon: '⚒️'
    },
    {
        id: 'auto_equip',
        name: 'Protocolo de Saque',
        description: 'Cada saque de chefe sorteia dois itens e guarda o de maior valor.',
        cost: 50,
        maxLevel: 1,
        effectType: 'auto_equip',
        effectValue: 1,
        icon: '🤖'
    },
    {
        id: 'auto_sell',
        name: 'Reciclador',
        description: 'Vende sozinho os itens da raridade escolhida nas Configurações.',
        cost: 25,
        maxLevel: 1,
        effectType: 'auto_sell',
        effectValue: 1,
        icon: '♻️'
    },
    {
        id: 'bot_offline_capacity',
        name: 'Reserva de Carga Estelar',
        description: '+25% no tempo máximo de coleta com o jogo fechado.',
        cost: 20,
        maxLevel: 1,
        effectType: 'offline_cargo_capacity',
        effectValue: 0.25,
        icon: '💾'
    }
];

export const getStarlightUpgradeCost = (upgrade: StarlightUpgrade, currentLevel: number) => {
    // Linear or Exponential? Starlight is rare. Linear increase seems fair for now.
    // Base cost + (Level * Base Cost)
    return Math.floor(upgrade.cost * (1 + currentLevel * 0.5));
};
