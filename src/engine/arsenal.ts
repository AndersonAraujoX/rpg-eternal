/**
 * Arsenal Contínuo: linhas que levam itens da fábrica aos heróis durante a luta.
 * O bônus só vale enquanto houver item para gastar.
 */
export type ArsenalLineId = 'ammo' | 'adrenaline' | 'shield' | 'nuclear';

export interface ArsenalEffects {
    /** Multiplica o dano dos heróis */
    damageMult: number;
    /** Ritmo do relógio do Chefe (1 = normal) */
    bossTimerRate: number;
    /** Multiplica a carga do Ultimate por turno */
    ultimateMult: number;
    /** Heróis não congelam nos andares glaciais da Torre */
    freezeImmune: boolean;
}

export const NEUTRAL_ARSENAL: Readonly<ArsenalEffects> = { damageMult: 1, bossTimerRate: 1, ultimateMult: 1, freezeImmune: false };

export interface ArsenalLine {
    id: ArsenalLineId;
    name: string;
    itemId: string;
    recipeId: string;
    /** Um item gasto a cada N segundos de luta */
    secondsPerItem: number;
    effectText: string;
    effects: Partial<ArsenalEffects>;
}

/** Nas três primeiras, o gasto é o que uma Máquina de Montagem 1 produz sozinha. */
export const ARSENAL_LINES: readonly ArsenalLine[] = [
    {
        id: 'ammo', name: 'Munição Sobrecarregada', itemId: 'overcharged_ammo', recipeId: 'craft_overcharged_ammo', secondsPerItem: 30,
        effectText: '+15% de dano dos heróis', effects: { damageMult: 1.15 }
    },
    {
        id: 'adrenaline', name: 'Adrenalina', itemId: 'adrenaline_shot', recipeId: 'craft_adrenaline_shot', secondsPerItem: 60,
        effectText: 'Heróis atacam 15% mais rápido', effects: { damageMult: 1.15 }
    },
    {
        id: 'shield', name: 'Escudo de Campo', itemId: 'Field_Shield_Generators', recipeId: 'craft_field_shield_generators', secondsPerItem: 90,
        effectText: '+8% de dano. O tempo do Chefe corre 25% mais devagar e ninguém congela na Torre',
        effects: { damageMult: 1.08, bossTimerRate: 0.75, freezeImmune: true }
    },
    {
        id: 'nuclear', name: 'Célula Nuclear', itemId: 'uranium_fuel_cell', recipeId: 'craft_fuel_cell', secondsPerItem: 100,
        effectText: '+20% de dano e Ultimate carrega em dobro', effects: { damageMult: 1.2, ultimateMult: 2 }
    }
];

export interface ArsenalState {
    /** Linhas que o jogador ligou */
    enabled: ArsenalLineId[];
    /** Linhas abastecidas no último segundo de luta */
    running: ArsenalLineId[];
}

export const INITIAL_ARSENAL: ArsenalState = { enabled: [], running: [] };

/** Reserva para uma linha parada voltar; evita que ela ligue e desligue a cada segundo. */
export const ARSENAL_RESTART_SECONDS = 10;

export const getArsenalRate = (line: ArsenalLine): number => 1 / line.secondsPerItem;

export function sanitizeArsenal(raw: unknown): ArsenalState {
    const enabled = (raw as Partial<ArsenalState> | null | undefined)?.enabled;
    return {
        enabled: Array.isArray(enabled) ? ARSENAL_LINES.map(l => l.id).filter(id => enabled.includes(id)) : [],
        // Recomeça parada: quem confirma o abastecimento é o próximo segundo de luta
        running: []
    };
}

export const toggleArsenalLine = (state: ArsenalState = INITIAL_ARSENAL, id: ArsenalLineId): ArsenalState => state.enabled.includes(id)
    ? { enabled: state.enabled.filter(x => x !== id), running: state.running.filter(x => x !== id) }
    : { ...state, enabled: [...state.enabled, id] };

/** Gasta os itens de `seconds` de luta. Fora de combate nada é gasto e nada fica ativo. */
export function supplyArsenal(
    state: ArsenalState = INITIAL_ARSENAL, inventory: Record<string, number>, seconds: number, fighting: boolean
): { state: ArsenalState; inventory: Record<string, number> } {
    if (!fighting || state.enabled.length === 0) {
        return { state: state.running.length ? { ...state, running: [] } : state, inventory };
    }
    const next = { ...inventory };
    const running = ARSENAL_LINES.filter(line => {
        if (!state.enabled.includes(line.id)) return false;
        const stock = next[line.itemId] || 0;
        const reserve = state.running.includes(line.id) ? seconds : Math.max(seconds, ARSENAL_RESTART_SECONDS);
        if (stock < reserve * getArsenalRate(line)) return false;
        next[line.itemId] = stock - seconds * getArsenalRate(line);
        return true;
    }).map(line => line.id);
    const same = running.length === state.running.length && running.every((id, i) => id === state.running[i]);
    return { state: same ? state : { ...state, running }, inventory: next };
}

export const getArsenalEffects = (running: readonly ArsenalLineId[] = []): ArsenalEffects => ARSENAL_LINES
    .filter(line => running.includes(line.id))
    .reduce<ArsenalEffects>((sum, { effects }) => ({
        damageMult: sum.damageMult * (effects.damageMult ?? 1),
        bossTimerRate: sum.bossTimerRate * (effects.bossTimerRate ?? 1),
        ultimateMult: sum.ultimateMult * (effects.ultimateMult ?? 1),
        freezeImmune: sum.freezeImmune || Boolean(effects.freezeImmune)
    }), NEUTRAL_ARSENAL);

/** Há luta contra o Chefe ou na Torre, onde o Arsenal é gasto. */
export const isFighting = (heroes: ReadonlyArray<{ assignment?: string; unlocked?: boolean }>, tower?: { active: boolean }): boolean =>
    Boolean(tower?.active) || heroes.some(h => h.assignment === 'combat' && h.unlocked);
