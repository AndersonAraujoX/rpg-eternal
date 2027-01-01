import { elementLabel, heroClassLabel } from '../utils/labels';
import { getBaseClass } from './classes';
import type { Hero, ElementType } from './types';

export type SynergyType = 'defense' | 'vampirism' | 'attackSpeed' | 'resources' | 'burn' | 'freeze' | 'blind' | 'cd_reduction' | 'crit_dmg' | 'mitigation' | 'void_execute' | 'void_dodge' | 'overload';

export interface Synergy {
    id: string;
    name: string;
    description: string;
    icon: string;
    isActive: boolean;
    type: SynergyType;
    value: number;
}

interface SynergyDefinition {
    id: string;
    name: string;
    description: string;
    icon: string;
    type: SynergyType;
    value: number;
    // Conditions
    classes?: string[]; // Exact match all (Legacy)
    minCount?: number; // Count check
    elements?: ElementType[]; // Requires these elements present in party
    classSet?: string[]; // Requires ANY X of these classes
    classSetCount?: number; // How many from classSet needed
    elementSet?: ElementType[]; // Requires ANY X of these elements
    elementSetCount?: number; // How many from elementSet needed
}

export const SYNERGY_DEFINITIONS: SynergyDefinition[] = [
    // --- CLASS FORMATIONS ---
    {
        id: 'iron_phalanx',
        name: 'Falange de Ferro',
        description: '2+ Guerreiros/Paladinos: +20% de redução de dano',
        icon: '🛡️',
        type: 'mitigation',
        value: 0.2,
        classSet: ['Warrior', 'Paladin'],
        classSetCount: 2
    },
    {
        id: 'arcane_resonance',
        name: 'Ressonância Arcana',
        description: '2+ Magos/Feiticeiros: -20% de recarga das habilidades',
        icon: '🔮',
        type: 'cd_reduction',
        value: 0.2,
        classSet: ['Mage', 'Sorcerer', 'Warlock', 'Necromancer'],
        classSetCount: 2
    },
    {
        id: 'shadow_strike',
        name: 'Golpe Sombrio',
        description: '2+ Ladinos/Assassinos: +50% de dano crítico',
        icon: '🗡️',
        type: 'crit_dmg',
        value: 0.5,
        classSet: ['Rogue', 'Assassin', 'Ninja'],
        classSetCount: 2
    },

    // --- ELEMENTAL REACTIONS ---
    {
        id: 'reaction_burn',
        name: 'Inferno (Fogo + Natureza)',
        description: 'Queimadura: 5% da Vida Máxima do Chefe por segundo',
        icon: '🔥',
        type: 'burn',
        value: 0.05,
        elements: ['fire', 'nature']
    },
    {
        id: 'reaction_steam',
        name: 'Nuvem de Vapor (Fogo + Água)',
        description: 'Cegueira: o Chefe erra 20% mais',
        icon: '☁️',
        type: 'blind',
        value: 0.2,
        elements: ['fire', 'water']
    },
    {
        id: 'reaction_freeze',
        name: 'Permafrost (Água + Natureza)',
        description: 'Congelamento: -30% de velocidade do Chefe',
        icon: '❄️',
        type: 'freeze',
        value: 0.3,
        elements: ['water', 'nature']
    },
    {
        id: 'reaction_lightning',
        name: 'Sobrecarga de Raio (Luz + Natureza)',
        description: 'Raio: Chance de curar aliados em reações elementais de raio.',
        icon: '⚡',
        type: 'overload',
        value: 0.25,
        elements: ['light', 'nature']
    },

    // --- ELEMENTAL RESONANCE ---
    {
        id: 'resonance_pyro',
        name: 'Ressonância do Fogo',
        description: '3+ heróis de Fogo: +20% de velocidade de ataque',
        icon: '🔥',
        type: 'attackSpeed',
        value: 0.2,
        elementSet: ['fire'],
        elementSetCount: 3
    },
    {
        id: 'resonance_hydro',
        name: 'Ressonância da Água',
        description: '3+ heróis de Água: +20% de vampirismo',
        icon: '💧',
        type: 'vampirism',
        value: 0.2,
        elementSet: ['water'],
        elementSetCount: 3
    },
    {
        id: 'resonance_terra',
        name: 'Ressonância da Natureza',
        description: '3+ heróis de Natureza: +20% de redução de dano',
        icon: '🛡️',
        type: 'mitigation',
        value: 0.2,
        elementSet: ['nature'],
        elementSetCount: 3
    },

    // --- LEGACY / GENERAL ---
    {
        id: 'divine_five',
        name: 'Cinco Divinos',
        description: '5 heróis ativos: +10% de Ouro e XP',
        icon: '✨',
        type: 'resources',
        value: 0.1,
        minCount: 5
    }
];

export const checkSynergies = (heroes: Hero[]): Synergy[] => {
    const activeHeroes = heroes.filter(h => h.assignment === 'combat' && !h.isDead && h.unlocked);
    const activeClasses = new Set<string>(activeHeroes.map(h => getBaseClass(h.class)));
    const activeElements = new Set(activeHeroes.map(h => h.element));

    return SYNERGY_DEFINITIONS.map(def => {
        let active = false;

        // 1. Exact Class Match (Legacy)
        if (def.classes) {
            active = def.classes.every(c => activeClasses.has(c));
        }
        // 2. Class Set Count (New)
        else if (def.classSet && def.classSetCount) {
            const count = activeHeroes.filter(h => def.classSet?.includes(getBaseClass(h.class))).length;
            active = count >= def.classSetCount;
        }
        // 3. Element Set Count (New - Resonance)
        else if (def.elementSet && def.elementSetCount) {
            const count = activeHeroes.filter(h => def.elementSet?.includes(h.element)).length;
            active = count >= def.elementSetCount;
        }
        // 4. Elemental Reaction (New)
        else if (def.elements) {
            active = def.elements.every(e => activeElements.has(e));
        }
        // 5. Simple Count (Legacy)
        else if (def.minCount) {
            active = activeHeroes.length >= def.minCount;
        }

        return {
            id: def.id,
            name: def.name,
            description: def.description,
            icon: def.icon,
            isActive: active,
            type: def.type,
            value: def.value
        };
    }).filter(s => s.isActive);
};

export const getSynergySuggestions = (heroes: Hero[]): string[] => {
    const activeHeroes = heroes.filter(h => h.assignment === 'combat' && !h.isDead && h.unlocked);
    const activeClasses = new Map<string, number>();
    const activeElements = new Map<ElementType, number>();

    // Count classes and elements
    activeHeroes.forEach(h => {
        activeClasses.set(h.class, (activeClasses.get(h.class) || 0) + 1);
        activeElements.set(h.element, (activeElements.get(h.element) || 0) + 1);
    });

    const suggestions: string[] = [];

    SYNERGY_DEFINITIONS.forEach(def => {
        // 1. Class Set Suggestions (e.g. Iron Phalanx)
        if (def.classSet && def.classSetCount) {
            const count = activeHeroes.filter(h => def.classSet?.includes(getBaseClass(h.class))).length;
            if (count > 0 && count === def.classSetCount - 1) {
                // Determine which class names to show (mocking a "Class Group" name would be better, but listing works)
                suggestions.push(`Falta 1 ${heroClassLabel(def.classSet[0])} para ativar ${def.name}`);
            }
        }

        // 2. Element Set (Resonance)
        if (def.elementSet && def.elementSetCount) {
            const count = activeHeroes.filter(h => def.elementSet?.includes(h.element)).length;
            if (count > 0 && count === def.elementSetCount - 1) {
                const elem = def.elementSet[0];
                suggestions.push(`Falta 1 herói de ${elementLabel(elem)} para ${def.name}`);
            }
        }

        // 3. Elemental Reactions (e.g. Fire + Nature)
        if (def.elements && def.elements.length === 2) {
            const [e1, e2] = def.elements;
            const hasE1 = (activeElements.get(e1) || 0) > 0;
            const hasE2 = (activeElements.get(e2) || 0) > 0;

            if (hasE1 && !hasE2) {
                suggestions.push(`Falta um herói de ${elementLabel(e2)} para ativar ${def.name}`);
            } else if (!hasE1 && hasE2) {
                suggestions.push(`Falta um herói de ${elementLabel(e1)} para ativar ${def.name}`);
            }
        }
    });

    return suggestions.slice(0, 3); // Limit to top 3 suggestions
};

export interface CurseBuildReport {
    /** Fontes de cura que continuam funcionando sob a maldição */
    sources: string[];
    /** Escolhas da formação que a maldição anula */
    warnings: string[];
}

/**
 * Lê a formação sob a ótica das relíquias amaldiçoadas: o que ainda sustenta o grupo
 * e quais curandeiros viraram peso morto.
 */
export const analyzeCurseBuild = (
    heroes: Hero[],
    activeSynergies: Synergy[],
    opts: { skillHealMult: number; petRegen: number; petLifesteal: number; cookingRegen: number }
): CurseBuildReport => {
    const sources: string[] = [];
    const warnings: string[] = [];

    const vampirism = activeSynergies.find(s => s.type === 'vampirism');
    if (vampirism) sources.push(`${vampirism.icon} ${vampirism.name}: vampirismo`);
    if (opts.petLifesteal > 0) sources.push(`🦇 Pet: ${(opts.petLifesteal * 100).toFixed(0)}% de vampirismo`);
    if (opts.petRegen > 0) sources.push(`🧚 Pet: ${(opts.petRegen * 100).toFixed(0)}% de HP por turno`);
    if (opts.cookingRegen > 0) sources.push(`🥣 Culinária: ${(opts.cookingRegen * 100).toFixed(0)}% de HP por turno`);

    const healers = heroes.filter(h =>
        h.assignment === 'combat' && h.unlocked && h.skills?.some(s => s.type === 'active' && s.effectType === 'heal')
    );
    if (opts.skillHealMult < 1) {
        healers.forEach(h => warnings.push(
            `${h.emoji} ${h.name}: cura por magia reduzida a ${Math.round(opts.skillHealMult * 100)}%`
        ));
    } else if (healers.length > 0) {
        sources.push(`✨ Magias de cura: ${healers.map(h => h.name).join(', ')}`);
    }
    if (sources.length === 0) {
        warnings.push('Nenhuma fonte de cura ativa: as bênçãos enfraquecem conforme o HP cai.');
    }

    return { sources, warnings };
};
