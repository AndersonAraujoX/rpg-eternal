import type { StarlightUpgrade } from './types';
import { isEraAutomationUnlocked, type EraAutomationId } from './eraAutomation';

export const COMFORT_UNLOCK_THRESHOLDS = {
    autoSellFloor: 50,
    autoEquipFloor: 80,
} as const;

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
        cost: 20,
        maxLevel: 1,
        effectType: 'auto_equip',
        effectValue: 1,
        icon: '🤖'
    },
    {
        id: 'auto_sell',
        name: 'Reciclador',
        description: 'Vende sozinho os itens da raridade escolhida nas Configurações.',
        cost: 10,
        maxLevel: 1,
        effectType: 'auto_sell',
        effectValue: 1,
        icon: '♻️'
    },
    {
        id: 'bot_offline_capacity',
        name: 'Reserva de Carga Estelar',
        description: '+25% no tempo máximo de coleta com o jogo fechado.',
        cost: 12,
        maxLevel: 1,
        effectType: 'offline_cargo_capacity',
        effectValue: 0.25,
        icon: '💾'
    },
    {
        id: 'stellar_preservation',
        name: 'Preservação Estelar',
        description: '+1 slot de prédio preservado ao atravessar o Portal por nível.',
        cost: 30,
        maxLevel: 2,
        effectType: 'portal_preservation',
        effectValue: 1,
        icon: '🏛️'
    },
    {
        id: 'doctrine_harmony',
        name: 'Harmonia de Doutrina',
        description: 'Reduz a penalidade da Doutrina ativa em 15% por nível.',
        cost: 35,
        maxLevel: 3,
        effectType: 'doctrine_harmony',
        effectValue: 0.15,
        icon: '⚖️'
    },
    {
        id: 'office_rhythm',
        name: 'Ritmo dos Ofícios',
        description: '+15% rendimento nos Ofícios da Vila e -10% recarga do Laplace por nível.',
        cost: 25,
        maxLevel: 3,
        effectType: 'office_rhythm',
        effectValue: 0.15,
        icon: '⚙️'
    },
    {
        id: 'stellar_convergence',
        name: 'Convergência Estelar',
        description: '+10% Almas no Renascimento e +5% Poder Global por nível (infinito).',
        cost: 40,
        maxLevel: 999,
        infinite: true,
        effectType: 'stellar_convergence',
        effectValue: 0.10,
        icon: '✨'
    }
];

export const getStarlightUpgradeCost = (upgrade: StarlightUpgrade, currentLevel: number) => {
    const safeLevel = Number.isFinite(currentLevel) && currentLevel > 0 ? Math.floor(currentLevel) : 0;
    if (upgrade.infinite) {
        return Math.floor(upgrade.cost * Math.pow(1.35, safeLevel));
    }
    return Math.floor(upgrade.cost * (1 + safeLevel * 0.5));
};

export interface StarlightSynergyBonuses {
    extraPreservationSlots: number;
    doctrineDrawbackReduction: number;
    officeYieldMult: number;
    laplaceCooldownMult: number;
    convergenceSoulsMult: number;
    convergencePowerMult: number;
}

const getLevel = (upgrades: Record<string, number> | undefined, id: string): number => {
    const raw = upgrades?.[id];
    return typeof raw === 'number' && Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
};

export const getStarlightSynergyBonuses = (upgrades?: Record<string, number>): StarlightSynergyBonuses => {
    const preservation = Math.min(2, getLevel(upgrades, 'stellar_preservation'));
    const harmony = Math.min(3, getLevel(upgrades, 'doctrine_harmony'));
    const rhythm = Math.min(3, getLevel(upgrades, 'office_rhythm'));
    const convergence = getLevel(upgrades, 'stellar_convergence');

    return {
        extraPreservationSlots: preservation,
        doctrineDrawbackReduction: harmony * 0.15,
        officeYieldMult: 1 + rhythm * 0.15,
        laplaceCooldownMult: Math.max(0.5, 1 - rhythm * 0.10),
        convergenceSoulsMult: 1 + convergence * 0.10,
        convergencePowerMult: 1 + convergence * 0.05,
    };
};

export interface ComfortUnlockState {
    starlightUpgrades?: Record<string, number> | null;
    highestFloor?: number;
    industryUnlocked?: boolean;
    unlockedEraAutomations?: ReadonlyArray<EraAutomationId> | null;
}

/**
 * Antecipação de conforto: permite liberar auto-venda e auto-equip antes do Andar 180
 * ao avançar na Torre, entrar na Indústria ou adquirir o upgrade em Luz Estelar.
 */
export const isComfortUpgradeUnlocked = (
    upgradeId: 'auto_sell' | 'auto_equip',
    state: ComfortUnlockState | null | undefined
): boolean => {
    if (!state || typeof state !== 'object') return false;
    const floor = typeof state.highestFloor === 'number' && Number.isFinite(state.highestFloor)
        ? state.highestFloor
        : 0;
    const hasUpgrade = getLevel(state.starlightUpgrades ?? undefined, upgradeId) > 0;
    if (hasUpgrade) return true;

    if (upgradeId === 'auto_sell') {
        return (
            state.industryUnlocked === true ||
            floor >= COMFORT_UNLOCK_THRESHOLDS.autoSellFloor ||
            isEraAutomationUnlocked(state.unlockedEraAutomations, 'forge_passive')
        );
    }

    return (
        floor >= COMFORT_UNLOCK_THRESHOLDS.autoEquipFloor ||
        isEraAutomationUnlocked(state.unlockedEraAutomations, 'cooking_renew')
    );
};
