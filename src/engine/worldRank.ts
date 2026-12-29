export type WorldLeagueId =
    | 'bronze'
    | 'silver'
    | 'gold'
    | 'platinum'
    | 'diamond'
    | 'master'
    | 'sovereign';

export type WorldDivision = 'III' | 'II' | 'I' | 'MAX';
export type WorldRankCategory = 'power' | 'tower' | 'level';

export interface WorldLeagueDef {
    id: WorldLeagueId;
    name: string;
    minPower: number;
    damageBonus: number;
    goldBonus: number;
    xpBonus: number;
    accentClass: string;
}

export const WORLD_LEAGUES: readonly WorldLeagueDef[] = [
    { id: 'bronze', name: 'Bronze', minPower: 0, damageBonus: 0, goldBonus: 0, xpBonus: 0, accentClass: 'text-amber-700 border-amber-800' },
    { id: 'silver', name: 'Prata', minPower: 2_500, damageBonus: 0.05, goldBonus: 0.05, xpBonus: 0.05, accentClass: 'text-stone-300 border-stone-500' },
    { id: 'gold', name: 'Ouro', minPower: 15_000, damageBonus: 0.12, goldBonus: 0.10, xpBonus: 0.10, accentClass: 'text-amber-400 border-amber-600' },
    { id: 'platinum', name: 'Platina', minPower: 100_000, damageBonus: 0.20, goldBonus: 0.18, xpBonus: 0.15, accentClass: 'text-cyan-300 border-cyan-700' },
    { id: 'diamond', name: 'Diamante', minPower: 750_000, damageBonus: 0.32, goldBonus: 0.25, xpBonus: 0.25, accentClass: 'text-sky-300 border-sky-600' },
    { id: 'master', name: 'Mestre', minPower: 5_000_000, damageBonus: 0.48, goldBonus: 0.35, xpBonus: 0.35, accentClass: 'text-rose-300 border-rose-700' },
    { id: 'sovereign', name: 'Soberano', minPower: 50_000_000, damageBonus: 0.70, goldBonus: 0.50, xpBonus: 0.50, accentClass: 'text-yellow-300 border-yellow-500' }
];

export interface WorldLeagueProgress {
    league: WorldLeagueDef;
    division: WorldDivision;
    nextLeague: WorldLeagueDef | null;
    progressPercent: number;
    powerToNextLeague: number;
}

export interface WorldRankParticipant {
    id: string;
    name: string;
    avatar: string;
    power: number;
    towerFloor?: number;
    level?: number;
    guild?: string;
    isPlayer?: boolean;
}

export interface WorldRankRow extends WorldRankParticipant {
    globalRank: number;
    leagueRank: number;
    league: WorldLeagueDef;
    division: WorldDivision;
    metricValue: number;
}

export interface WorldRankingBoard {
    category: WorldRankCategory;
    rows: WorldRankRow[];
    totalParticipants: number;
    playerRow: WorldRankRow;
    playerLeague: WorldLeagueProgress;
    nextRival: { row: WorldRankRow; gap: number } | null;
}

export interface WorldLeaguePassiveMultipliers {
    damageMult: number;
    goldMult: number;
    xpMult: number;
    league: WorldLeagueDef;
}

function sanitizePower(power: number): number {
    if (!Number.isFinite(power) || power < 0) return 0;
    return power;
}

function getMetricValue(participant: WorldRankParticipant, category: WorldRankCategory): number {
    if (category === 'tower') return Math.max(1, Math.floor(participant.towerFloor ?? 1));
    if (category === 'level') return Math.max(1, Math.floor(participant.level ?? 1));
    return Math.max(0, Math.floor(sanitizePower(participant.power)));
}

export function resolveWorldLeague(
    power: number,
    leagues: readonly WorldLeagueDef[] = WORLD_LEAGUES
): WorldLeagueProgress {
    const safePower = sanitizePower(power);
    let currentIndex = 0;

    for (let i = 0; i < leagues.length; i++) {
        if (safePower >= leagues[i].minPower) {
            currentIndex = i;
        }
    }

    const league = leagues[currentIndex];
    const nextLeague = currentIndex < leagues.length - 1 ? leagues[currentIndex + 1] : null;

    if (!nextLeague) {
        return {
            league,
            division: 'MAX',
            nextLeague: null,
            progressPercent: 100,
            powerToNextLeague: 0
        };
    }

    const span = Math.max(1, nextLeague.minPower - league.minPower);
    const ratio = (safePower - league.minPower) / span;
    const division: WorldDivision = ratio < 1 / 3 ? 'III' : ratio < 2 / 3 ? 'II' : 'I';
    const progressPercent = Math.min(100, Math.max(0, ratio * 100));
    const powerToNextLeague = Math.max(0, Math.ceil(nextLeague.minPower - safePower));

    return {
        league,
        division,
        nextLeague,
        progressPercent,
        powerToNextLeague
    };
}

export function getLeaguePassiveMultipliers(
    power: number,
    leagues: readonly WorldLeagueDef[] = WORLD_LEAGUES
): WorldLeaguePassiveMultipliers {
    const { league } = resolveWorldLeague(power, leagues);
    return {
        damageMult: 1 + league.damageBonus,
        goldMult: 1 + league.goldBonus,
        xpMult: 1 + league.xpBonus,
        league
    };
}

export function buildWorldRankingBoard(
    participants: readonly WorldRankParticipant[],
    player: Omit<WorldRankParticipant, 'isPlayer'>,
    category: WorldRankCategory = 'power',
    leagueFilter: WorldLeagueId | 'all' = 'all',
    leagues: readonly WorldLeagueDef[] = WORLD_LEAGUES
): WorldRankingBoard {
    const normalizedPlayer: WorldRankParticipant = {
        ...player,
        power: sanitizePower(player.power),
        towerFloor: Math.max(1, Math.floor(player.towerFloor ?? 1)),
        level: Math.max(1, Math.floor(player.level ?? 1)),
        isPlayer: true
    };

    const normalizedOthers: WorldRankParticipant[] = participants
        .filter(p => !p.isPlayer && p.id !== normalizedPlayer.id)
        .map(p => ({
            ...p,
            power: sanitizePower(p.power),
            towerFloor: Math.max(1, Math.floor(p.towerFloor ?? 1)),
            level: Math.max(1, Math.floor(p.level ?? 1)),
            isPlayer: false
        }));

    const combined = [...normalizedOthers, normalizedPlayer];

    const sorted = combined
        .map(entry => {
            const progress = resolveWorldLeague(entry.power, leagues);
            return {
                ...entry,
                league: progress.league,
                division: progress.division,
                metricValue: getMetricValue(entry, category)
            };
        })
        .sort((a, b) => {
            if (b.metricValue !== a.metricValue) return b.metricValue - a.metricValue;
            if (b.power !== a.power) return b.power - a.power;
            return a.id.localeCompare(b.id);
        });

    const leagueCounters = new Map<WorldLeagueId, number>();

    const allRows: WorldRankRow[] = sorted.map((entry, idx) => {
        const currentLeagueCount = (leagueCounters.get(entry.league.id) ?? 0) + 1;
        leagueCounters.set(entry.league.id, currentLeagueCount);

        return {
            ...entry,
            globalRank: idx + 1,
            leagueRank: currentLeagueCount
        };
    });

    const playerRow = allRows.find(r => r.isPlayer) ?? allRows[allRows.length - 1];
    const playerLeague = resolveWorldLeague(normalizedPlayer.power, leagues);

    let nextRival: { row: WorldRankRow; gap: number } | null = null;
    if (playerRow && playerRow.globalRank > 1) {
        const rivalRow = allRows[playerRow.globalRank - 2];
        if (rivalRow) {
            nextRival = {
                row: rivalRow,
                gap: Math.max(0, rivalRow.metricValue - playerRow.metricValue)
            };
        }
    }

    const rows = leagueFilter === 'all'
        ? allRows
        : allRows.filter(r => r.league.id === leagueFilter);

    return {
        category,
        rows,
        totalParticipants: allRows.length,
        playerRow,
        playerLeague,
        nextRival
    };
}
