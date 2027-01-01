import { OFFICES, OFFICE_IDS, type OfficeId } from './offices';
import { SEEDS, type DailyQuest, type Expedition, type GardenPlot } from './types';
import type { ClanAssault } from './clanAssault';
import type { SmugglingConvoy } from './liminalInnovations';
import type { MiningMission } from './spaceFleet';

/** Tela que cada linha do painel "Em andamento" abre */
export type OngoingTarget =
    | 'daily_rewards' | 'garden' | 'expeditions' | 'offices' | 'galaxy' | 'backrooms' | 'industry_scp'
    | 'aria' | 'world_boss' | 'guild_war' | 'industry';

export interface OngoingItem {
    id: string;
    label: string;
    detail?: string;
    /** Tempo que falta; ausente quando o trabalho é contínuo */
    remainingMs?: number;
    /** 0 a 100 */
    progress?: number;
    /** O trabalho está parado e precisa de atenção */
    blocked?: boolean;
    target: OngoingTarget;
}

export interface OngoingBoard {
    alerts: OngoingItem[];
    ready: OngoingItem[];
    running: OngoingItem[];
}

export interface OngoingInput {
    now: number;
    expeditions?: Expedition[];
    /** Redução do tempo das expedições, de 0 a 1 */
    expeditionTimeReduction?: number;
    gardenPlots?: GardenPlot[];
    offices?: Partial<Record<OfficeId, { post: { slots: (string | null)[] }; worker: { name: string } | null; rateLabel: string; warning: string | null }>>;
    missions?: MiningMission[];
    convoys?: SmugglingConvoy[];
    dailyQuests?: DailyQuest[];
    contracts?: { completed: boolean; claimed: boolean }[];
    worldBossCanClaim?: boolean;
    assault?: ClanAssault | null;
    territories?: { id: string; name: string }[];
    /** Título do encontro da M.E.G. que espera uma decisão */
    megEncounter?: string;
    scpBreach?: { active: boolean; timer: number; maxTimer: number } | null;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const percent = (done: number, total: number) => (total > 0 ? Math.min(100, Math.max(0, (done / total) * 100)) : 100);

/** O ritmo real já inclui jardineiro e bônus; sem amostra, vale o tempo da semente. */
const plotRemainingMs = (plot: GardenPlot, now: number): number => {
    const elapsed = now - plot.plantedAt;
    if (plot.growth <= 0 || elapsed <= 0) return SEEDS[plot.seed!].growthTime * 1000;
    return (elapsed * (100 - plot.growth)) / plot.growth;
};

export const getOngoingBoard = (input: OngoingInput): OngoingBoard => {
    const { now } = input;
    const alerts: OngoingItem[] = [];
    const ready: OngoingItem[] = [];
    const running: OngoingItem[] = [];

    if (input.assault) {
        const { assault } = input;
        const place = input.territories?.find(t => t.id === assault.territoryId)?.name ?? 'seu território';
        alerts.push({ id: 'assault', label: `Clã ${assault.clan} ataca`, detail: place, remainingMs: assault.remainingMs, target: 'guild_war' });
    }
    if (input.scpBreach?.active) {
        alerts.push({ id: 'scp_breach', label: 'Anomalia solta', detail: 'Sítio-19, na M.E.G.', remainingMs: input.scpBreach.timer * 1000, target: 'industry_scp' });
    }

    const quests = (input.dailyQuests ?? []).filter(q => !q.claimed && q.current >= q.target).length;
    if (quests > 0) ready.push({ id: 'quests', label: 'Missões diárias', detail: plural(quests, 'recompensa', 'recompensas'), target: 'daily_rewards' });

    const contracts = (input.contracts ?? []).filter(c => c.completed && !c.claimed).length;
    if (contracts > 0) ready.push({ id: 'contracts', label: 'Contratos da Ella', detail: plural(contracts, 'concluído', 'concluídos'), target: 'aria' });

    if (input.megEncounter) ready.push({ id: 'meg_encounter', label: 'Expedição espera você', detail: input.megEncounter, target: 'backrooms' });

    if (input.worldBossCanClaim) ready.push({ id: 'world_boss', label: 'Chefe Mundial', detail: 'Recompensa à espera', target: 'world_boss' });

    const planted = (input.gardenPlots ?? []).filter(p => p.unlocked && p.seed);
    const ripe = planted.filter(p => p.growth >= 100).length;
    if (ripe > 0) ready.push({ id: 'garden_ready', label: 'Jardim', detail: plural(ripe, 'canteiro para colher', 'canteiros para colher'), target: 'garden' });

    const growing = planted.filter(p => p.growth < 100)
        .map(p => ({ growth: p.growth, remainingMs: plotRemainingMs(p, now) }))
        .sort((a, b) => a.remainingMs - b.remainingMs);
    if (growing.length > 0) {
        running.push({
            id: 'garden', label: 'Jardim', detail: plural(growing.length, 'canteiro crescendo', 'canteiros crescendo'),
            remainingMs: growing[0].remainingMs, progress: growing[0].growth, target: 'garden'
        });
    }

    for (const e of input.expeditions ?? []) {
        const total = e.duration * 1000 * (1 - (input.expeditionTimeReduction ?? 0));
        const elapsed = now - (e.startTime ?? now);
        running.push({
            id: `expedition_${e.id}_${e.startTime ?? 0}`, label: e.name, detail: plural(e.heroIds.length, 'herói', 'heróis'),
            remainingMs: Math.max(0, total - elapsed), progress: percent(elapsed, total), target: 'expeditions'
        });
    }

    const missions = (input.missions ?? []).filter(m => !m.claimed);
    const landed = missions.filter(m => m.completed).length;
    if (landed > 0) ready.push({ id: 'fleet_ready', label: 'Frota espacial', detail: plural(landed, 'nave com minério', 'naves com minério'), target: 'galaxy' });
    for (const m of missions.filter(x => !x.completed)) {
        running.push({
            id: m.id, label: 'Mineração espacial',
            remainingMs: Math.max(0, (m.durationSeconds - m.elapsedSeconds) * 1000), progress: percent(m.elapsedSeconds, m.durationSeconds), target: 'galaxy'
        });
    }

    const convoys = (input.convoys ?? []).filter(c => !c.completed);
    const arrived = convoys.filter(c => now - c.dispatchedAt >= c.durationSeconds * 1000).length;
    if (arrived > 0) ready.push({ id: 'convoy_ready', label: 'Comboio do Limiar', detail: plural(arrived, 'chegou', 'chegaram'), target: 'backrooms' });
    for (const c of convoys.filter(x => now - x.dispatchedAt < x.durationSeconds * 1000)) {
        const total = c.durationSeconds * 1000;
        const elapsed = now - c.dispatchedAt;
        running.push({ id: c.id, label: c.name, remainingMs: total - elapsed, progress: percent(elapsed, total), target: 'backrooms' });
    }

    running.sort((a, b) => a.remainingMs! - b.remainingMs!);

    // Ofícios não têm fim: vão depois do que está para acabar
    for (const id of OFFICE_IDS) {
        const office = input.offices?.[id];
        if (!office) continue;
        const staffed = office.post.slots.some(Boolean);
        if (!staffed && office.rateLabel === 'Parado') continue;
        running.push({
            id: `office_${id}`, label: office.worker ? `${OFFICES[id].title}: ${office.worker.name}` : OFFICES[id].title,
            detail: office.warning ?? office.rateLabel, blocked: Boolean(office.warning), target: 'offices'
        });
    }

    return { alerts, ready, running };
};

export const formatRemaining = (ms: number): string => {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    if (h > 0) return `${h}h ${String(m).padStart(2, '0')}min`;
    return `${m}:${String(total % 60).padStart(2, '0')}`;
};

const PANEL_MIN_WIDTH = 190;
const PANEL_MAX_WIDTH = 300;
const PANEL_GAP = 12;

/** Largura do painel na sobra à esquerda do jogo; null quando não cabe. */
export const getSidePanelWidth = (viewportWidth: number, gameWidth: number): number | null => {
    const free = (viewportWidth - gameWidth) / 2 - PANEL_GAP * 2;
    return free >= PANEL_MIN_WIDTH ? Math.min(PANEL_MAX_WIDTH, Math.floor(free)) : null;
};
