import type { MobaUnit } from '../../engine/guildWarMoba';

/** Distância, em % da rota, para dois lutadores do mesmo lado se cobrirem na tela */
const CROWD_RANGE = 6;
const ROWS = 2;
const COLUMN_PX = 26;
const ROW_PX = 32;
/** Perto da própria base não há espaço atrás: o grupo se abre para a frente */
const BASE_RANGE = 20;

export interface LaneOffset { x: number; y: number }

/** Afasta quem está no mesmo ponto da rota, em duas fileiras atrás do primeiro. Só muda o desenho, não a batalha. */
export function getLaneOffsets(units: readonly MobaUnit[]): Map<string, LaneOffset> {
    const offsets = new Map<string, LaneOffset>();
    for (const side of ['allied', 'rival'] as const) {
        const advance = (unit: MobaUnit) => (side === 'allied' ? unit.position : 100 - unit.position);
        // Heróis e membros antes das tropas: ficam na frente do grupo
        const ordered = units.filter(u => u.side === side)
            .sort((a, b) => Number(a.type === 'minion') - Number(b.type === 'minion') || advance(b) - advance(a) || a.id.localeCompare(b.id));
        const groups: MobaUnit[][] = [];
        ordered.forEach(unit => {
            const group = groups.find(g => Math.abs(g[0].position - unit.position) < CROWD_RANGE);
            if (group) group.push(unit);
            else groups.push([unit]);
        });
        groups.forEach(group => {
            const towardsEnemy = side === 'allied' ? 1 : -1;
            const direction = advance(group[0]) < BASE_RANGE ? towardsEnemy : -towardsEnemy;
            group.forEach((unit, i) => offsets.set(unit.id, {
                x: direction * Math.floor(i / ROWS) * COLUMN_PX,
                y: group.length === 1 ? 0 : (i % ROWS === 0 ? -ROW_PX / 2 : ROW_PX / 2)
            }));
        });
    }
    return offsets;
}
