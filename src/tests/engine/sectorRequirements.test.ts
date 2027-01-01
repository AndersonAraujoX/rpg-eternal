import { describe, expect, it } from 'vitest';
import { INITIAL_GALAXY } from '../../engine/galaxy';
import { INITIAL_SPACESHIP } from '../../engine/initialData';
import { describeSectorYield, getRequiredPower, getSectorRequirements } from '../../engine/sectorRequirements';
import type { GalaxySector, Spaceship } from '../../engine/types';

const ship = (parts: Partial<Spaceship['parts']> = {}, rest: Partial<Spaceship> = {}): Spaceship =>
    ({ ...INITIAL_SPACESHIP, ...rest, parts: { ...INITIAL_SPACESHIP.parts, ...parts } });
const sector = (patch: Partial<GalaxySector> = {}): GalaxySector =>
    ({ ...INITIAL_GALAXY[0], x: 30, y: 40, difficulty: 1000, hazardLevel: 'medium', ...patch });
const missing = (...args: Parameters<typeof getSectorRequirements>) => getSectorRequirements(...args).filter(r => !r.met).map(r => r.id);

describe('requisitos do setor', () => {
    it('cada requisito é avaliado no limite exato', () => {
        expect(missing(sector(), ship({ engine: 2, shields: 3 }, { fuel: 5 }), 1000)).toEqual([]);
        expect(missing(sector(), ship({ engine: 1, shields: 2 }, { fuel: 4 }), 999)).toEqual(['range', 'shields', 'fuel', 'power']);
    });

    it('distância quebrada é mostrada para cima, igual ao que bloqueia', () => {
        const [range] = getSectorRequirements(sector({ x: 50.1, y: 0 }), ship({ engine: 2 }), 1000);
        expect(range).toMatchObject({ have: 50, need: 51, met: false });
    });

    it('casco destruído bloqueia e só então aparece', () => {
        expect(getSectorRequirements(sector(), ship(), 1000).some(r => r.id === 'hull')).toBe(false);
        expect(missing(sector(), ship({ engine: 2, shields: 3 }, { hull: 0 }), 1000)).toEqual(['hull']);
    });

    it('scanners reduzem o poder exigido até o teto', () => {
        expect(getRequiredPower(sector(), ship())).toBe(1000);
        expect(getRequiredPower(sector(), ship({ scanners: 2 }), 1)).toBe(800);
        expect(getRequiredPower(sector(), ship({ scanners: 99 }), 5)).toBe(300);
        expect(getRequiredPower({ difficulty: undefined as unknown as number }, ship())).toBe(0);
    });

    it('todo setor do jogo mostra um rendimento, com a pesquisa de asteroides na conta', () => {
        INITIAL_GALAXY.forEach(s => expect(describeSectorYield(s), s.id).toMatch(/^\+\d/));
        const miner = sector({ reward: { type: 'mithril', value: 10 } });
        expect(describeSectorYield(miner)).toBe('+10 de mithril a cada 10 s');
        expect(describeSectorYield(miner, ['asteroid_mining'])).toBe('+14 de mithril a cada 10 s');
        expect(describeSectorYield(sector({ reward: undefined as unknown as GalaxySector['reward'] }))).toBe('Sem rendimento');
    });
});
