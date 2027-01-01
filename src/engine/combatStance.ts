/** Posturas de combate: trocam dano, ritmo do relógio do Chefe e carga do Ultimate. */
export type CombatStanceId = 'aggressive' | 'balanced' | 'tactical';

export interface CombatStance {
    id: CombatStanceId;
    name: string;
    effectText: string;
    /** Multiplica o dano dos heróis */
    damageMult: number;
    /** Soma à chance de crítico dos heróis */
    critChance: number;
    /** Ritmo do relógio do Chefe (1 = normal) */
    clockRate: number;
    /** Multiplica a carga do Ultimate por turno */
    ultimateMult: number;
    /** Multiplica o dano das Reações Elementais */
    reactionMult: number;
}

export const COMBAT_STANCES: readonly CombatStance[] = [
    {
        id: 'aggressive', name: 'Agressiva',
        effectText: '+25% de dano e +10% de crítico. O relógio do Chefe corre 20% mais rápido',
        damageMult: 1.25, critChance: 0.10, clockRate: 1.2, ultimateMult: 1, reactionMult: 1
    },
    {
        id: 'balanced', name: 'Equilibrada',
        effectText: 'Dano e relógio normais',
        damageMult: 1, critChance: 0, clockRate: 1, ultimateMult: 1, reactionMult: 1
    },
    {
        id: 'tactical', name: 'Tática',
        effectText: '-15% de dano. Ultimate carrega 45% mais rápido, Reações Elementais causam +50% e o relógio do Chefe corre 15% mais devagar',
        damageMult: 0.85, critChance: 0, clockRate: 0.85, ultimateMult: 1.45, reactionMult: 1.5
    }
];

export interface CombatTactics {
    stance: CombatStanceId;
    /** Solta o Ultimate assim que carrega; desligado, espera o clique */
    autoUltimate: boolean;
}

export const DEFAULT_TACTICS: Readonly<CombatTactics> = { stance: 'balanced', autoUltimate: true };

export const getStance = (id: CombatStanceId): CombatStance =>
    COMBAT_STANCES.find(s => s.id === id) ?? COMBAT_STANCES[1];

/** Saves antigos ou inválidos voltam ao comportamento de sempre: Equilibrada com Ultimate automático. */
export function sanitizeTactics(raw: unknown): CombatTactics {
    const saved = (raw ?? {}) as Partial<CombatTactics>;
    return {
        stance: COMBAT_STANCES.find(s => s.id === saved.stance)?.id ?? DEFAULT_TACTICS.stance,
        autoUltimate: typeof saved.autoUltimate === 'boolean' ? saved.autoUltimate : DEFAULT_TACTICS.autoUltimate
    };
}
