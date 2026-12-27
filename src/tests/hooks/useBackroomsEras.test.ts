import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useBackrooms } from '../../hooks/useBackrooms';

const setup = (floor: number) => {
    const h = renderHook(() => useBackrooms());
    act(() => {
        h.result.current.setBackroomsFloor(floor);
        h.result.current.setBackroomsResources({ scrap: 500, almondWater: 50, anomalyParts: 50, liminalFluid: 7, voidAlloy: 3 });
    });
    return h.result;
};

describe('useBackrooms por era', () => {
    it('recruta a função pedida e cobra o preço da época', () => {
        const r = setup(1);
        act(() => r.current.recruitExplorer('soldier'));
        expect(r.current.backroomsExplorers.at(-1)).toMatchObject({ classType: 'soldier', eraId: 'medieval' });
        expect(r.current.backroomsResources.scrap).toBe(490);
    });

    it('barra setor não alcançado, fortificação e equipamento acima da era', () => {
        const r = setup(1);
        const id = r.current.backroomsExplorers[0].id;
        act(() => r.current.sendExplorer(id, 'sec_2'));
        expect(r.current.backroomsExplorers[0].status).toBe('idle');
        act(() => { r.current.upgradeSectorModule('sec_1', 'radioTower'); });
        expect(r.current.sectorModules).toEqual({});
        act(() => r.current.craftGear(id, 'flashlight'));
        act(() => r.current.craftGear(id, 'flashlight'));
        expect(r.current.backroomsExplorers[0].equipment.flashlight).toBe(1);
    });

    it('pesquisar não apaga Fluido Liminar nem Liga do Vazio', () => {
        const r = setup(100);
        const before = r.current.backroomsUnlockedTechs.length;
        act(() => { r.current.researchTech('tech_med_1'); });
        expect(r.current.backroomsResources).toMatchObject({ liminalFluid: 7, voidAlloy: 3 });
        expect(before).toBeGreaterThanOrEqual(0);
    });
});

describe('passagem controlada pela guilda', () => {
    const reachPassage = (floor: number) => {
        const r = setup(floor);
        act(() => r.current.setBackroomsFloorProgress(100));
        return r;
    };

    it('o chefe só aparece com a entrada descoberta', () => {
        const r = reachPassage(15);
        act(() => r.current.processBackroomsTick(1));
        expect(r.current.backroomsBossHp).toBeNull();
        act(() => r.current.processBackroomsTick(1, false, { hasGuild: true, foundEntrances: 0 }));
        expect(r.current.backroomsBossHp).toBeNull();
        act(() => r.current.processBackroomsTick(1, false, { hasGuild: true, foundEntrances: 1 }));
        expect(r.current.backroomsBossHp).toBeGreaterThan(0);
        expect(r.current.backroomsFloor).toBe(15);
    });

    it('chegar a 100% sem territórios avisa e não avança', () => {
        const r = setup(15);
        act(() => {
            r.current.setBackroomsFloorProgress(99.99);
            r.current.setBackroomsExplorers(p => p.map(e => ({ ...e, status: 'exploring' as const, assignedLevel: 'sec_1' })));
        });
        for (let i = 0; i < 3; i++) act(() => r.current.processBackroomsTick(5));
        expect(r.current.backroomsFloor).toBe(15);
        expect(r.current.backroomsFloorProgress).toBe(100);
        expect(r.current.backroomsBossHp).toBeNull();
        expect(r.current.backroomsLogs.filter(l => l.includes('Fim do caminho conhecido'))).toHaveLength(1);
    });

    it('conquistar um território revela a próxima entrada uma vez só e avisa', () => {
        const r = setup(15);
        const land = [{ id: 'a', name: 'Ponto de Desembarque', owner: 'player' }, { id: 'b', name: 'Vale', owner: 'Xang' }];
        act(() => r.current.registerConquests(land));
        act(() => r.current.registerConquests(land));
        act(() => r.current.registerConquests([{ ...land[0], owner: 'Xang' }, land[1]]));
        expect(r.current.foundEntrances).toEqual(['a']);
        expect(r.current.backroomsLogs.filter(l => l.includes('Ponto de Desembarque: leva aos andares 16 a 23'))).toHaveLength(1);
    });

    it('andares comuns e o último andar não dependem da guilda', () => {
        const last = reachPassage(100);
        act(() => last.current.processBackroomsTick(1));
        expect(last.current.backroomsBossHp).toBeGreaterThan(0);
    });
});
