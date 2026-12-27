import React, { useState } from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
    ARMADA_CAMPAIGNS, CHIMERA_GOLD_COST, FRONTIER_TECHS, INFUSIONS, INITIAL_MEG_FRONTIER_STATE, MAX_ARMADA_SIZE,
    getColosseumGold, hydrateMegFrontierState, useMegFrontier
} from '../../hooks/useMegFrontier';
import { ChimeraPanel, ColosseumPanel, DeepDivePanel, ArmadaPanel } from '../../components/frontier/FrontierPanels';
import { INITIAL_GALAXY, boostGalaxyIncome, calculateGalaxyIncome, isSectorVisible, mergeGalaxy } from '../../engine/galaxy';
import { getOreMult, getPropulsionMult, getVoidPortalLoot } from '../../engine/spaceFleet';
import { createChimericPet, infusePetBreeding } from '../../engine/liminalInnovations';
import type { BackroomsResources } from '../../engine/backrooms';
import type { IndustryState } from '../../hooks/useIndustry';
import type { Hero, Pet } from '../../engine/types';

const hero = (id: string, attack = 600, defense = 400) =>
    ({ id, name: id, emoji: 'x', unlocked: true, isDead: false, fatigue: 0, maxFatigue: 100, stats: { attack, defense } }) as unknown as Hero;
const pet = (id: string) => ({
    id, name: id, type: 'pet', rarity: 'rare', level: 1, bonus: '', emoji: 'p', xp: 0, maxXp: 1, isDead: false,
    stats: { attack: 100, defense: 100, speed: 100, magic: 10, hp: 10, maxHp: 10, mp: 0, maxMp: 0 }
}) as Pet;
const ALL = [...Object.values(FRONTIER_TECHS), 'steam_engine', 'silicon_network'];

const setup = (techs: string[] = ALL, over: { heroes?: Hero[]; floor?: number; rng?: () => number } = {}) => {
    const clock = { now: 1_800_000_000_000 };
    const addLog = vi.fn();
    const hook = renderHook(() => {
        const [heroes, setHeroes] = useState(over.heroes ?? [hero('a'), hero('b'), hero('c')]);
        const [pets, setPets] = useState([pet('p1'), pet('p2'), pet('p3')]);
        const [gold, setGold] = useState(100_000);
        const [glory, setGlory] = useState(0);
        const [relics, setUnpurifiedRelics] = useState(0);
        const [res, setRes] = useState<BackroomsResources>({ scrap: 0, almondWater: 1, anomalyParts: 0, liminalFluid: 2, voidAlloy: 0 });
        const [industry, setIndustryState] = useState({ inventory: { steel_plate: 60, basic_circuit: 30, engine_unit: 6 } } as unknown as IndustryState);
        const frontier = useMegFrontier({
            heroes, gold, floor: over.floor ?? 100, megTechs: techs, backroomsResources: res, industryInventory: industry.inventory,
            setHeroes, setPets, setGold, setGlory, setUnpurifiedRelics, setBackroomsResources: setRes, setIndustryState, addLog,
            rng: over.rng ?? (() => 0), now: () => clock.now
        });
        return { frontier, heroes, pets, gold, glory, relics, res, industry };
    });
    return { ...hook, clock, addLog };
};
const f = (h: ReturnType<typeof setup>) => h.result.current.frontier;

describe('Deep-Dive', () => {
    it('vence as cinco salas, paga uma única vez pela profundidade e só cansa os heróis', () => {
        const h = setup();
        act(() => f(h).startDeepDive(['a', 'b', 'c'], 50));
        for (let i = 0; i < 5; i++) act(() => f(h).actDeepDive('advance'));
        act(() => f(h).actDeepDive('advance'));
        const r = h.result.current;
        expect(r.frontier.state.deepDive).toBeNull();
        expect(r.res.scrap).toBe((25 + 35 + 80) * 2);
        expect(r.res.anomalyParts).toBe(4);
        expect(r.relics).toBe(2);
        expect(r.heroes.every(x => !x.isDead && x.fatigue === 25)).toBe(true);
    });

    it('perder não dá saque nem mata; fugir salva metade', () => {
        const lost = setup(ALL, { rng: () => 0.99 });
        act(() => f(lost).startDeepDive(['a', 'b', 'c'], 25));
        act(() => f(lost).actDeepDive('advance'));
        expect(lost.result.current.res.scrap).toBe(0);
        expect(lost.result.current.heroes.some(x => x.isDead)).toBe(false);
        const fled = setup();
        act(() => f(fled).startDeepDive(['a', 'b', 'c'], 25));
        act(() => f(fled).actDeepDive('advance'));
        act(() => f(fled).actDeepDive('flee'));
        expect(fled.result.current.res.scrap).toBe(12);
    });

    it('usa as vagas da M.E.G., respeita a profundidade e o limite diário', () => {
        const one = setup([FRONTIER_TECHS.deepDive], { floor: 30 });
        act(() => f(one).startDeepDive(['a', 'b', 'c'], 25));
        expect(f(one).state.deepDive).toBeNull();
        act(() => f(one).startDeepDive(['a'], 50));
        expect(f(one).state.deepDive).toBeNull();
        for (let i = 0; i < 4; i++) {
            act(() => f(one).startDeepDive(['a'], 25));
            act(() => f(one).actDeepDive('flee'));
        }
        expect(f(one).state.daily.deepDive).toBe(3);
        one.clock.now += 86_400_000;
        act(() => f(one).startDeepDive(['a'], 25));
        expect(f(one).state.deepDive).not.toBeNull();
    });

    it('beber água gasta a água das Backrooms', () => {
        const h = setup();
        act(() => f(h).startDeepDive(['a', 'b', 'c'], 25));
        act(() => { f(h).actDeepDive('drink_almond_water'); f(h).actDeepDive('drink_almond_water'); });
        expect(h.result.current.res.almondWater).toBe(0);
    });
});

describe('Quimeras', () => {
    it('consome pais, ouro e insumo e cria um pet com o bônus anunciado', () => {
        const h = setup();
        const [p1, p2] = h.result.current.pets;
        act(() => { f(h).infusePets(p1, p2, 'liminal_fluid'); });
        const r = h.result.current;
        expect(r.pets).toHaveLength(2);
        expect(r.pets[1]).toMatchObject({ rarity: 'chimera', stats: { attack: 150, defense: 138, speed: 168 } });
        expect(r.gold).toBe(100_000 - CHIMERA_GOLD_COST);
        expect(r.res.liminalFluid).toBe(0);
    });

    it('sem insumo nada é gasto, e o texto de cada insumo bate com o efeito real', () => {
        const h = setup();
        const [p1, p2] = h.result.current.pets;
        act(() => { f(h).infusePets(p1, p2, 'scp_999_gel'); });
        expect(h.result.current.pets).toHaveLength(3);
        expect(h.result.current.gold).toBe(100_000);
        (Object.keys(INFUSIONS) as Array<keyof typeof INFUSIONS>).forEach(key => {
            const { chimericPet } = infusePetBreeding(p1, p2, key, { [INFUSIONS[key].itemId]: 9 }, true);
            expect(createChimericPet(p1, p2, chimericPet!).bonus).toBe(INFUSIONS[key].effect);
        });
    });
});

describe('Coliseu', () => {
    it('vitória sobe o degrau e paga; formação inválida não gasta entrada', () => {
        const h = setup();
        act(() => f(h).fightColosseum({ vanguard: ['a', 'b', 'c'], mid: [], rear: [] }));
        act(() => f(h).fightColosseum({ vanguard: ['a'], mid: ['a'], rear: [] }));
        expect(f(h).state.daily.colosseum).toBe(0);
        act(() => f(h).fightColosseum({ vanguard: ['a'], mid: [], rear: [] }));
        expect(f(h).state.colosseumRank).toBe(2);
        expect(h.result.current.glory).toBe(150);
        expect(h.result.current.gold).toBe(100_000 + getColosseumGold(1));
    });

    it('herói fraco perde para o rival e fica no mesmo degrau', () => {
        const h = setup(ALL, { heroes: [hero('a', 10, 10)] });
        act(() => f(h).fightColosseum({ vanguard: ['a'], mid: [], rear: [] }));
        expect(f(h).state.colosseumRank).toBe(1);
        expect(h.result.current.glory).toBe(25);
    });
});

describe('Armada', () => {
    it('constrói com peças da Indústria, um almirante por nave, e a campanha paga uma vez', () => {
        const h = setup();
        act(() => { f(h).buildWarship('frigate'); f(h).buildWarship('frigate'); });
        const [s1, s2] = f(h).state.armada;
        expect(h.result.current.industry.inventory).toMatchObject({ steel_plate: 20, basic_circuit: 10, engine_unit: 2 });
        act(() => f(h).assignAdmiral(s1.id, 'a'));
        act(() => f(h).assignAdmiral(s2.id, 'a'));
        expect(f(h).state.armada.map(s => s.assignedAdmiralHeroId)).toEqual([null, 'a']);
        act(() => f(h).startCampaign('siege'));
        expect(f(h).state.campaign).toBeNull();
        act(() => f(h).startCampaign('patrol'));
        act(() => f(h).claimCampaign());
        expect(h.result.current.gold).toBe(100_000);
        h.clock.now += ARMADA_CAMPAIGNS[0].seconds * 1000;
        act(() => { f(h).claimCampaign(); f(h).claimCampaign(); });
        expect(h.result.current.gold).toBe(125_000);
        expect(h.result.current.res.voidAlloy).toBe(2);
    });
});

describe('Travas, saves e telas', () => {
    it('sem a pesquisa nenhuma ação funciona e a tela diz o que falta', () => {
        const h = setup([]);
        const [p1, p2] = h.result.current.pets;
        act(() => {
            f(h).startDeepDive(['a'], 25);
            f(h).infusePets(p1, p2, 'liminal_fluid');
            f(h).fightColosseum({ vanguard: ['a'], mid: [], rear: [] });
            f(h).buildWarship('frigate');
        });
        expect(f(h).state).toEqual(INITIAL_MEG_FRONTIER_STATE);
        expect(h.result.current.pets).toHaveLength(3);
        render(<><DeepDivePanel frontier={f(h)} /><ChimeraPanel frontier={f(h)} pets={[p1]} /><ColosseumPanel frontier={f(h)} /><ArmadaPanel frontier={f(h)} /></>);
        expect(screen.getAllByText(/Depende da pesquisa/)).toHaveLength(4);
    });

    it('save sobrevive à ida e volta, e lixo volta ao início', () => {
        const h = setup();
        act(() => { f(h).startDeepDive(['a', 'b', 'c'], 25); f(h).buildWarship('frigate'); });
        const state = f(h).state;
        expect(hydrateMegFrontierState(JSON.parse(JSON.stringify(state)))).toEqual(state);
        for (const bad of [null, 1, [], { deepDive: { active: true }, armada: [{}, 3], campaign: { id: 'x' }, colosseumRank: 'a' }]) {
            expect(hydrateMegFrontierState(bad)).toEqual(INITIAL_MEG_FRONTIER_STATE);
        }
        expect(hydrateMegFrontierState({ armada: Array(9).fill(state.armada[0]) }).armada).toHaveLength(MAX_ARMADA_SIZE);
    });

    it('na tela do Coliseu, um herói ocupa só uma posição', () => {
        const h = setup();
        render(<ColosseumPanel frontier={f(h)} />);
        const slot = (name: string) => screen.getByLabelText(name) as HTMLSelectElement;
        fireEvent.change(slot('Vanguarda 1'), { target: { value: 'a' } });
        fireEvent.change(slot('Meio 1'), { target: { value: 'a' } });
        expect(slot('Vanguarda 1').value).toBe('');
        expect(slot('Meio 1').value).toBe('a');
    });
});

describe('Tecnologias da Galáxia', () => {
    it('o Radar revela os setores ocultos, inclusive em saves antigos', () => {
        const old = INITIAL_GALAXY.slice(0, 15).map((s, i) => i === 0 ? { ...s, isOwned: true } : s);
        const merged = mergeGalaxy(old);
        expect(merged).toHaveLength(INITIAL_GALAXY.length);
        expect(merged[0].isOwned).toBe(true);
        expect(merged.filter(s => isSectorVisible(s, []))).toHaveLength(15);
        expect(merged.filter(s => isSectorVisible(s, ['cosmic_radar']))).toHaveLength(18);
    });

    it('Asteroides, Propulsão e Portal só valem com a pesquisa', () => {
        const income = calculateGalaxyIncome(INITIAL_GALAXY.map(s => ({ ...s, isOwned: true })));
        expect(boostGalaxyIncome(income, [])).toEqual(income);
        expect(boostGalaxyIncome(income, ['asteroid_mining']).gold).toBe(Math.round(income.gold * 1.4));
        expect([getOreMult([]), getOreMult(['asteroid_mining'])]).toEqual([1, 1.4]);
        expect([getPropulsionMult([]), getPropulsionMult(['antimatter_prop'])]).toEqual([1, 1 / 0.75]);
        expect(getVoidPortalLoot([], 3)).toEqual({ cosmicDust: 0, voidMatter: 0 });
        expect(getVoidPortalLoot(['stellar_void_portal'], 3)).toEqual({ cosmicDust: 30, voidMatter: 3 });
    });
});
