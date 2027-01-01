import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useBackrooms } from '../../hooks/useBackrooms';
import { createRandomExplorer, type BackroomsExplorer } from '../../engine/backrooms';

// Sem sorteio favorável: nada de encontros, perdas ou achados ao acaso
beforeEach(() => { vi.spyOn(Math, 'random').mockReturnValue(0.999999); });
afterEach(() => { vi.restoreAllMocks(); });

const agent = (id: string, over: Partial<BackroomsExplorer>): BackroomsExplorer => ({ ...createRandomExplorer(1, over.classType), id, name: id, ...over });
const lost = agent('Gil', { classType: 'scientist', status: 'lost', hp: 0, sanity: 0, returnSector: 'sec_1', lostAt: 1 });

const setup = (explorers: BackroomsExplorer[], floor = 1) => {
    const { result } = renderHook(() => useBackrooms());
    act(() => { result.current.setBackroomsExplorers(explorers); result.current.setBackroomsFloor(floor); });
    return result;
};
const find = (r: ReturnType<typeof setup>, id: string) => r.current.backroomsExplorers.find(e => e.id === id)!;

describe('useBackrooms com papéis por setor', () => {
    it('aloca pela função e avança o andar com o guarda', () => {
        const r = setup([agent('g', { classType: 'soldier' }), agent('p', { classType: 'scientist' })]);
        act(() => r.current.adjustSector('sec_1', 'scientist', 1));
        act(() => r.current.processBackroomsTick(10));
        expect(r.current.backroomsFloorProgress).toBe(0);
        expect(r.current.backroomsStudy).toBeGreaterThan(0);
        act(() => r.current.adjustSector('sec_1', 'soldier', 1));
        act(() => r.current.processBackroomsTick(10));
        expect(r.current.backroomsFloorProgress).toBeCloseTo(7, 5);
        act(() => r.current.adjustSector('sec_1', 'soldier', -1));
        expect(find(r, 'g').status).toBe('idle');
    });

    it('não aloca em setor fechado nem quem está perdido', () => {
        const r = setup([agent('g', { classType: 'soldier' }), lost]);
        act(() => r.current.adjustSector('sec_2', 'soldier', 1));
        act(() => r.current.sendExplorer('Gil', 'sec_1'));
        expect(find(r, 'g').status).toBe('idle');
        expect(find(r, 'Gil').status).toBe('lost');
    });

    it('o explorador resgata sozinho e volta ao posto', () => {
        const r = setup([agent('e', { classType: 'scout', status: 'exploring', assignedLevel: 'sec_1' }), lost]);
        act(() => r.current.processBackroomsTick(30));
        expect(find(r, 'e').status).toBe('rescuing');
        act(() => r.current.processBackroomsTick(30));
        expect(find(r, 'Gil').status).toBe('resting');
        expect(find(r, 'e')).toMatchObject({ status: 'exploring', assignedLevel: 'sec_1' });
    });

    it('Laplace, a partir do andar 20, acelera o resgate', () => {
        const progress = (floor: number) => {
            const r = setup([agent('e', { classType: 'scout' }), lost], floor);
            act(() => r.current.processBackroomsTick(10));
            return find(r, 'Gil').rescueProgress!;
        };
        expect(progress(20)).toBeGreaterThan(progress(19));
    });

    it('sem explorador, a busca de emergência traz a pessoa de volta', () => {
        const r = setup([agent('g', { classType: 'soldier' }), lost]);
        act(() => r.current.processBackroomsTick(500));
        expect(find(r, 'Gil').status).toBe('lost');
        act(() => r.current.requestEmergencyRescue());
        act(() => r.current.processBackroomsTick(181));
        expect(find(r, 'Gil').status).toBe('resting');
    });

    it('pesquisar gasta o estudo e cobra o preço com desconto', () => {
        const r = setup([]);
        act(() => {
            r.current.setBackroomsStudy(100);
            r.current.setBackroomsResources({ scrap: 8, almondWater: 0, anomalyParts: 0 });
            r.current.setContainedEntities([{ id: 'crypt_rat' } as never]);
        });
        // Custa 15 de sucata sem estudo
        const tech = 'cult_rotation';
        act(() => r.current.researchTech(tech));
        expect(r.current.backroomsUnlockedTechs).toEqual([tech]);
        expect(r.current.backroomsResources.scrap).toBe(0);
        expect(r.current.backroomsStudy).toBe(0);
    });
});
