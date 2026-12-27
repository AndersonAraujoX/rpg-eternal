const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);

interface AscensionSave {
    voidAscensions?: unknown;
    divinity?: unknown;
    constellations?: Array<{ level?: unknown; cost?: unknown }>;
    buildings?: Array<{ id?: string; level?: unknown }>;
}

/**
 * Saves antigos não guardavam as Ascensões. Cada uma rendia 1 Divindade, então o saldo
 * somado ao que foi gasto em constelações devolve ao jogador o que ele tinha.
 */
export function resolveSavedAscensions(state: AscensionSave): number {
    if (typeof state.voidAscensions === 'number') return num(state.voidAscensions);
    const spent = (Array.isArray(state.constellations) ? state.constellations : [])
        .reduce((sum, c) => sum + num(c?.level) * num(c?.cost), 0);
    const hasPetSpace = (Array.isArray(state.buildings) ? state.buildings : [])
        .some(b => b?.id === 'breeding_center' && num(b.level) > 0);
    return Math.max(num(state.divinity) + spent, hasPetSpace ? 1 : 0);
}
