import React from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MegEncounterCard } from '../../components/backrooms/MegEncounterCard';
import { INITIAL_BACKROOMS_EXPLORERS, INITIAL_BACKROOMS_RESOURCES } from '../../engine/backrooms';
import {
    MEG_ENCOUNTERS, TOTAL_CLUES, countClues, describeEncounterOption, getClueProgressMult, getEncounterBlock, getPendingEncounter,
    resolveEncounter, sanitizeEncounterChoices, type EncounterState
} from '../../engine/megEncounters';
import { getOngoingBoard } from '../../engine/ongoing';
import { useBackrooms } from '../../hooks/useBackrooms';

const rich = { ...INITIAL_BACKROOMS_RESOURCES, scrap: 100, almondWater: 10, anomalyParts: 0 };
const state = (extra: Partial<EncounterState> = {}): EncounterState => ({
    floor: 1, floorProgress: 10, explorers: INITIAL_BACKROOMS_EXPLORERS, resources: rich, choices: {}, ...extra
});

describe('Encontros dos andares 1 a 19', () => {
    it('todo encontro oferece duas opções diferentes, com ganho, antes de Laplace', () => {
        expect(new Set(MEG_ENCOUNTERS.map(e => e.id)).size).toBe(MEG_ENCOUNTERS.length);
        MEG_ENCOUNTERS.forEach((e, i) => {
            expect(e.floor).toBeLessThan(20);
            if (i > 0) expect(e.floor - MEG_ENCOUNTERS[i - 1].floor, e.id).toBeLessThanOrEqual(2);
            expect(e.options).toHaveLength(2);
            e.options.forEach(o => expect(describeEncounterOption(o).gains.length, o.id).toBeGreaterThan(0));
            // Sem a função certa ainda há saída
            expect(e.options.some(o => !o.role), e.id).toBe(true);
        });
    });

    it('a equipe inicial consegue resolver todos, um por vez', () => {
        let current = state({ floor: 19 });
        MEG_ENCOUNTERS.forEach(e => {
            expect(getPendingEncounter(19, current.choices)?.id).toBe(e.id);
            const rested = { ...current, explorers: INITIAL_BACKROOMS_EXPLORERS, resources: rich };
            const option = e.options.find(o => getEncounterBlock(o, rested.explorers, rich) === null)!;
            current = resolveEncounter(option.id, rested)!;
            current.explorers.forEach(x => expect(Math.min(x.hp, x.sanity)).toBeGreaterThan(0));
        });
        expect(getPendingEncounter(19, current.choices)).toBeNull();
    });

    it('cobra o custo, cansa quem fez e nunca pula o andar', () => {
        const after = resolveEncounter('squeeze', state({ floorProgress: 90 }))!;
        expect(after.floorProgress).toBe(99);
        expect(after.explorers.find(e => e.classType === 'scout')!.sanity).toBe(85);
        expect(resolveEncounter('squeeze', state({ floorProgress: 100 }))!.floorProgress).toBe(100);
        expect(resolveEncounter('nada', state())).toBeNull();
    });

    it('explica o bloqueio por recurso, função ou cansaço', () => {
        const [rest, listen] = MEG_ENCOUNTERS[1].options;
        expect(getEncounterBlock(rest, INITIAL_BACKROOMS_EXPLORERS, { ...rich, almondWater: 0 })).toBe('Faltam 1 de água');
        const noScientist = INITIAL_BACKROOMS_EXPLORERS.filter(e => e.classType !== 'scientist');
        expect(getEncounterBlock(listen, noScientist, rich)).toBe('Precisa de um pesquisador em condições');
        const tired = INITIAL_BACKROOMS_EXPLORERS.map(e => ({ ...e, sanity: 20 }));
        expect(getEncounterBlock(listen, tired, rich)).toBe('Precisa de um pesquisador em condições');
    });

    it('as pistas aceleram a exploração; do andar 20 em diante nenhum encontro espera', () => {
        const choices = { chalk_mark: 'follow', second_mark: 'solve', third_mark: 'copy' };
        expect(countClues(choices)).toBe(2);
        expect(getClueProgressMult(choices)).toBeCloseTo(1.1);
        expect(TOTAL_CLUES).toBe(4);
        expect(getPendingEncounter(20, {})).toBeNull();
    });

    it('save estragado vira vazio', () => {
        expect(sanitizeEncounterChoices({ papered_door: 'pry', chalk_mark: 'hack', x: 1 })).toEqual({ papered_door: 'pry' });
        expect(sanitizeEncounterChoices(null)).toEqual({});
    });

    it('no jogo, um clique duplo paga uma vez só', () => {
        const { result } = renderHook(() => useBackrooms());
        const before = result.current.backroomsResources.scrap;
        act(() => { result.current.chooseEncounter('pry'); result.current.chooseEncounter('pry'); });
        expect(result.current.backroomsResources.scrap).toBe(before + 15);
        expect(result.current.encounterChoices).toEqual({ papered_door: 'pry' });
        expect(result.current.backroomsLogs[0]).toContain('sucata boa');
    });

    it('a tela mostra ganho e custo, e o painel lateral chama o jogador', () => {
        const onChoose = vi.fn();
        render(<MegEncounterCard floor={1} choices={{}} explorers={INITIAL_BACKROOMS_EXPLORERS} resources={rich} onChoose={onChoose} />);
        expect(screen.getByTestId('encounter-option-squeeze')).toHaveTextContent('+30% do andar');
        expect(screen.getByTestId('encounter-option-squeeze')).toHaveTextContent('Custa 15 de sanidade (Aldo do Moinho)');
        fireEvent.click(screen.getByTestId('encounter-option-pry'));
        expect(onChoose).toHaveBeenCalledWith('pry');
        expect(getOngoingBoard({ now: 0, megEncounter: 'A porta' }).ready[0]).toMatchObject({ detail: 'A porta', target: 'backrooms' });
    });
});
