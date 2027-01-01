import type { ItemAffix } from './types';

/** Preço de uma forja. Os Fragmentos pesam mais: vêm dos minérios da Frota e de setores conquistados. */
export const STAR_FORGE_COST = { gold: 2_500_000, fragments: 250 } as const;

/** O item acompanha o progresso de quem forja, como o saque comum. */
export const getForgedBaseValue = (playerLevel: number): number => Math.max(50, Math.floor(playerLevel) || 0);

const PREFIXES: ItemAffix[] = [
    { id: 'p1', tier: 1, type: 'stats', name: 'Ardente', value: 0.1, stat: 'attack' },
    { id: 'p2', tier: 1, type: 'stats', name: 'Gélida', value: 0.1, stat: 'defense' },
    { id: 'p3', tier: 1, type: 'stats', name: 'do Vazio', value: 0.15, stat: 'magic' },
    { id: 'p4', tier: 1, type: 'stats', name: 'Estelar', value: 0.1, stat: 'speed' },
    { id: 'p5', tier: 1, type: 'stats', name: 'Cósmica', value: 0.05, stat: 'hp' }, // 5% all stats logic handled elsewhere or specific stat
    { id: 'p6', tier: 1, type: 'stats', name: 'Radiante', value: 0.15, stat: 'hp' },
    { id: 'p7', tier: 1, type: 'effect', name: 'Instável', value: 0.2, stat: 'attack' } // High risk high reward? For now just stats
];

const SUFFIXES: ItemAffix[] = [
    { id: 's1', tier: 1, type: 'stats', name: 'do Cometa', value: 0.1, stat: 'speed' },
    { id: 's2', tier: 1, type: 'stats', name: 'da Nebulosa', value: 0.15, stat: 'mp' },
    { id: 's3', tier: 1, type: 'stats', name: 'do Buraco Negro', value: 0.05, stat: 'attack' }, // Crit logic later
    { id: 's4', tier: 1, type: 'stats', name: 'da Supernova', value: 0.2, stat: 'attack' },
    { id: 's5', tier: 1, type: 'stats', name: 'do Pulsar', value: 0.1, stat: 'magic' },
    { id: 's6', tier: 1, type: 'stats', name: 'do Titã', value: 0.2, stat: 'defense' }
];

export const generateAffixes = (_itemLevel: number, _rarity: string, perfectModChanceBonus: number = 0): { prefix?: ItemAffix, suffix?: ItemAffix } => {
    const hasPrefix = Math.random() > 0.5;
    const hasSuffix = Math.random() > 0.5;

    let prefix: ItemAffix | undefined;
    let suffix: ItemAffix | undefined;

    // Plasma Catalyst bonus: boost affix values by the bonus percentage
    const perfectBoost = 1 + perfectModChanceBonus;

    if (hasPrefix || !hasSuffix) { // Ensure at least one if possible, or just random
        const p = PREFIXES[Math.floor(Math.random() * PREFIXES.length)];
        prefix = { ...p, value: p.value ? +(p.value * perfectBoost).toFixed(4) : p.value };
    }

    if (hasSuffix) {
        const s = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)];
        suffix = { ...s, value: s.value ? +(s.value * perfectBoost).toFixed(4) : s.value };
    }

    return { prefix, suffix };
};

export const calculateCraftingResult = (accuracy: number, heat: number): number => {
    // accuracy: 0-1 (how close to center of target)
    // heat: 0-1 (ideally 1.0 is max heat but sweet spot might be 0.7-0.9)

    // Simple logic for now: Accuracy is key.
    // If accuracy > 0.9 -> Excellent (90-100 quality)
    // If accuracy > 0.7 -> Good (70-89)
    // Else -> Poor (10-69)

    let baseQuality = accuracy * 100;

    // Bonus for heat sweet spot (0.8 - 0.9)
    if (heat >= 0.8 && heat <= 0.95) {
        baseQuality += 10;
    }

    return Math.min(100, Math.floor(baseQuality));
};
export const mysticReforge = (item: import('./types').Item): import('./types').Item => {
    if (item.rarity !== 'legendary' && item.rarity !== ('chimera' as any)) return item;

    const { prefix, suffix } = generateAffixes(item.level || 1, item.rarity);
    return {
        ...item,
        prefix,
        suffix,
        quality: calculateCraftingResult(Math.random(), Math.random()) // Randomize quality on reforge too
    };
};
