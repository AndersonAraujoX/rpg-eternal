/**
 * Arsenal Contínuo: linhas que levam itens da fábrica aos heróis durante a luta.
 * O bônus só vale enquanto houver item para gastar.
 */
export type ArsenalLineId = 'ammo' | 'adrenaline' | 'shield' | 'nuclear';

export interface ArsenalEffects {
    /** Multiplica o dano dos heróis */
    damageMult: number;
    /** Soma à chance de crítico dos heróis */
    critChance: number;
    /** Ritmo do relógio do Chefe (1 = normal) */
    bossTimerRate: number;
    /** Multiplica a carga do Ultimate por turno */
    ultimateMult: number;
    /** Heróis não congelam nos andares glaciais da Torre */
    freezeImmune: boolean;
}

export const NEUTRAL_ARSENAL: Readonly<ArsenalEffects> = { damageMult: 1, critChance: 0, bossTimerRate: 1, ultimateMult: 1, freezeImmune: false };

export interface ArsenalLine {
    id: ArsenalLineId;
    name: string;
    /** Nome curto para a barra de combate */
    shortName: string;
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
        id: 'ammo', name: 'Munição Sobrecarregada', shortName: 'Munição', itemId: 'overcharged_ammo', recipeId: 'craft_overcharged_ammo', secondsPerItem: 30,
        effectText: '+15% de dano dos heróis', effects: { damageMult: 1.15 }
    },
    {
        id: 'adrenaline', name: 'Adrenalina', shortName: 'Adrenalina', itemId: 'adrenaline_shot', recipeId: 'craft_adrenaline_shot', secondsPerItem: 60,
        effectText: '+15% de chance de crítico dos heróis', effects: { critChance: 0.15 }
    },
    {
        id: 'shield', name: 'Escudo de Campo', shortName: 'Escudo', itemId: 'Field_Shield_Generators', recipeId: 'craft_field_shield_generators', secondsPerItem: 90,
        effectText: '+8% de dano. O tempo do Chefe corre 25% mais devagar e ninguém congela na Torre',
        effects: { damageMult: 1.08, bossTimerRate: 0.75, freezeImmune: true }
    },
    {
        id: 'nuclear', name: 'Célula Nuclear', shortName: 'Nuclear', itemId: 'uranium_fuel_cell', recipeId: 'craft_fuel_cell', secondsPerItem: 100,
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
        critChance: sum.critChance + (effects.critChance ?? 0),
        bossTimerRate: sum.bossTimerRate * (effects.bossTimerRate ?? 1),
        ultimateMult: sum.ultimateMult * (effects.ultimateMult ?? 1),
        freezeImmune: sum.freezeImmune || Boolean(effects.freezeImmune)
    }), NEUTRAL_ARSENAL);

/** Quanto as linhas ativas multiplicam o dano médio, contando os críticos a mais. */
export const getArsenalPower = (effects: ArsenalEffects, critChance: number, critDamageBonus: number): number => {
    const average = (chance: number) => 1 + Math.min(1, chance) * (1 + critDamageBonus);
    return effects.damageMult * average(critChance + effects.critChance) / average(critChance);
};

export type ArsenalStatus = 'off' | 'waiting' | 'dry' | 'sustained' | 'draining';

/** Situação de uma linha; `secondsLeft` só quando o estoque está acabando. */
export function getArsenalStatus(
    line: ArsenalLine, state: ArsenalState, stock: number, netPerSecond: number, fighting: boolean
): { status: ArsenalStatus; secondsLeft?: number } {
    if (!state.enabled.includes(line.id)) return { status: 'off' };
    if (!fighting) return { status: 'waiting' };
    if (!state.running.includes(line.id)) return { status: 'dry' };
    return netPerSecond >= -1e-6 ? { status: 'sustained' } : { status: 'draining', secondsLeft: stock / -netPerSecond };
}

export const formatArsenalTime = (seconds: number): string =>
    seconds < 120 ? `${Math.floor(seconds)} s` : seconds < 5400 ? `${Math.floor(seconds / 60)} min` : `${Math.floor(seconds / 3600)} h`;

/** Há luta contra o Chefe ou na Torre, onde o Arsenal é gasto. */
export const isFighting = (heroes: ReadonlyArray<{ assignment?: string; unlocked?: boolean }>, tower?: { active: boolean }): boolean =>
    Boolean(tower?.active) || heroes.some(h => h.assignment === 'combat' && h.unlocked);
