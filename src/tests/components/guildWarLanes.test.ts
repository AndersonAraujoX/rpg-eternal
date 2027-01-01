import { describe, expect, it } from 'vitest';
import { getLaneOffsets } from '../../components/modals/guildWarLanes';
import type { MobaUnit } from '../../engine/guildWarMoba';

const unit = (id: string, position: number, over: Partial<MobaUnit> = {}) => ({ id, position, side: 'allied', type: 'hero', ...over }) as MobaUnit;

describe('lutadores na rota', () => {
    it('ninguém do mesmo lado fica sobre outro, mesmo com todos no mesmo ponto', () => {
        for (const side of ['allied', 'rival'] as const) for (const position of [5, 50, 95]) {
            const spots = [...getLaneOffsets(Array.from({ length: 8 }, (_, i) => unit(`u${i}`, position, { side }))).values()];
            expect(new Set(spots.map(o => `${o.x},${o.y}`)).size).toBe(8);
        }
    });

    it('sozinho fica no centro; perto da própria base o grupo abre para a frente', () => {
        expect(getLaneOffsets([unit('a', 50), unit('b', 70)]).get('a')!.x).toBeCloseTo(0);
        const third = (side: 'allied' | 'rival', position: number) => getLaneOffsets(['a', 'b', 'c'].map(id => unit(id, position, { side }))).get('c')!.x;
        expect(third('allied', 5)).toBeGreaterThan(0);
        expect(third('allied', 60)).toBeLessThan(0);
        expect(third('rival', 95)).toBeLessThan(0);
        expect(third('rival', 40)).toBeGreaterThan(0);
    });

    it('as tropas ficam atrás dos heróis e membros', () => {
        const offsets = getLaneOffsets([unit('tropa', 50, { type: 'minion' }), unit('a', 50), unit('b', 49, { type: 'guild_bot' })]);
        expect(offsets.get('a')!.x).toBeCloseTo(0);
        expect(offsets.get('b')!.x).toBeCloseTo(0);
        expect(offsets.get('tropa')!.x).toBeLessThan(0);
    });
});
