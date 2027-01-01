import React from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MegHeroSlots } from '../../components/backrooms/MegHeroSlots';
import {
    BACKROOMS_RESEARCHES, INITIAL_BACKROOMS_EXPLORERS, INITIAL_BACKROOMS_OUTPOST, INITIAL_BACKROOMS_RESOURCES, simulateBackroomsTick
} from '../../engine/backrooms';
import { INITIAL_HEROES } from '../../engine/initialData';
import { MEG_HERO_SLOT_TECHS, MEG_LEADER, enlistMegHero, getMegHeroSlots, getMegHeroes, syncMegHeroes } from '../../engine/megHeroes';
import { useBackrooms } from '../../hooks/useBackrooms';

const heroes = INITIAL_HEROES.map(h => ({ ...h, unlocked: true }));
const ALL = [...MEG_HERO_SLOT_TECHS];
const ids = heroes.map(h => h.id);
const team = (list: typeof INITIAL_BACKROOMS_EXPLORERS) => getMegHeroes(list).map(e => e.heroId);

describe('Vagas de herói da M.E.G.', () => {
    it('começa só com o Guerreiro e a gente comum', () => {
        expect(team(INITIAL_BACKROOMS_EXPLORERS)).toEqual(['h1']);
        expect(INITIAL_BACKROOMS_EXPLORERS.filter(e => !e.heroId)).toHaveLength(2);
        expect(INITIAL_HEROES.find(h => h.id === MEG_LEADER.id)).toMatchObject({ name: MEG_LEADER.name, class: 'Warrior', unlocked: true });
    });

    it('abre uma vaga por tecnologia até o máximo de 3', () => {
        expect(getMegHeroSlots([])).toBe(1);
        expect(getMegHeroSlots(['steam_engine'])).toBe(2);
        expect(getMegHeroSlots(ALL)).toBe(3);
        expect(getMegHeroSlots(BACKROOMS_RESEARCHES.map(r => r.id))).toBe(3);
        for (const t of ALL) expect(BACKROOMS_RESEARCHES.find(r => r.id === t)?.effectText).toContain('vaga de herói');
    });

    it('recusa herói sem vaga, repetido, não recrutado e o quarto', () => {
        const start = INITIAL_BACKROOMS_EXPLORERS;
        expect(enlistMegHero(start, heroes[1], []).success).toBe(false);
        expect(enlistMegHero(start, { ...heroes[1], unlocked: false }, ALL).success).toBe(false);
        const two = enlistMegHero(start, heroes[1], ALL);
        expect(enlistMegHero(two.explorers, heroes[1], ALL).success).toBe(false);
        const three = enlistMegHero(two.explorers, heroes[2], ALL);
        expect(team(three.explorers)).toEqual(['h1', 'h2', 'h3']);
        expect(enlistMegHero(three.explorers, heroes[3], ALL).message).toContain('no máximo 3');
    });

    it('save antigo ganha o Guerreiro; Renascimento tira quem voltou a ser bloqueado', () => {
        const old = INITIAL_BACKROOMS_EXPLORERS.filter(e => !e.heroId);
        expect(team(syncMegHeroes(old, ids, []))).toEqual(['h1']);
        const { explorers } = enlistMegHero(INITIAL_BACKROOMS_EXPLORERS, heroes[1], ALL);
        expect(syncMegHeroes(explorers, ids, ALL)).toBe(explorers);
        expect(team(syncMegHeroes(explorers, ['h1'], ALL))).toEqual(['h1']);
        expect(team(syncMegHeroes(explorers, ids, []))).toEqual(['h1']);
    });

    it('herói esgotado volta a descansar em vez de se perder', () => {
        const dying = INITIAL_BACKROOMS_EXPLORERS.map(e => ({ ...e, status: 'exploring' as const, assignedLevel: 'sec_1', sanity: 0.0001, hp: 0 }));
        const { updatedExplorers } = simulateBackroomsTick(dying, INITIAL_BACKROOMS_OUTPOST, INITIAL_BACKROOMS_RESOURCES, [], 1, 1, null, false,
            // No pior sorteio nem a escolta do herói segura os colegas
            { random: () => 0 });
        expect(updatedExplorers.find(e => e.heroId)?.status).toBe('resting');
        expect(updatedExplorers.filter(e => !e.heroId).every(e => e.status === 'lost')).toBe(true);
    });

    it('sair e voltar mantém o progresso, e o Guerreiro não sai', () => {
        const { result: r } = renderHook(() => useBackrooms());
        act(() => r.current.setBackroomsUnlockedTechs(['steam_engine']));
        act(() => { r.current.enlistMegHero(heroes[1]); });
        act(() => r.current.setBackroomsExplorers(p => p.map(e => e.heroId === 'h2' ? { ...e, level: 4 } : e)));
        act(() => { r.current.dismissMegHero('h2'); r.current.dismissMegHero('h1'); });
        expect(team(r.current.backroomsExplorers)).toEqual(['h1']);
        act(() => { r.current.enlistMegHero(heroes[1]); });
        expect(r.current.backroomsExplorers.filter(e => e.heroId === 'h2')).toMatchObject([{ level: 4, benched: false }]);
    });

    it('a tela mostra a vaga trancada e deixa ocupar a aberta', () => {
        const onEnlist = vi.fn();
        const props = { explorers: INITIAL_BACKROOMS_EXPLORERS, heroes, onEnlist };
        const { rerender } = render(<MegHeroSlots {...props} unlockedTechs={[]} />);
        expect(screen.getByText('Pesquise Motor a Vapor (andar 16)')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Colocar na vaga' })).toBeNull();
        rerender(<MegHeroSlots {...props} unlockedTechs={['steam_engine']} />);
        fireEvent.change(screen.getByLabelText('Herói para a M.E.G.'), { target: { value: 'h3' } });
        fireEvent.click(screen.getByRole('button', { name: 'Colocar na vaga' }));
        expect(onEnlist).toHaveBeenCalledWith(expect.objectContaining({ id: 'h3' }));
    });
});
