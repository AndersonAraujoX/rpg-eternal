import { getBaseClass } from './classes';
import type { BackroomsClass, BackroomsExplorer } from './backrooms';
import type { Hero } from './types';

export type MegHeroSource = Pick<Hero, 'id' | 'name' | 'emoji' | 'class' | 'unlocked'>;

/** O Guerreiro sempre ocupa a primeira vaga. */
export const MEG_LEADER: MegHeroSource = { id: 'h1', name: 'Guerreiro', emoji: '🛡️', class: 'Warrior', unlocked: true };

/** Cada tecnologia abre uma vaga além da do Guerreiro. */
export const MEG_HERO_SLOT_TECHS = ['steam_engine', 'silicon_network'] as const;
export const MAX_MEG_HEROES = 1 + MEG_HERO_SLOT_TECHS.length;

/** Heróis aguentam mais que gente comum, mas seguem as mesmas regras em campo. */
const HERO_VITALITY = 150;

const GUARDS = ['Warrior', 'Paladin', 'Templar', 'Berserker', 'Samurai', 'Viking', 'Dragoon', 'Monk', 'Blacksmith'];
const RESEARCHERS = ['Mage', 'Healer', 'Warlock', 'Sage', 'Necromancer', 'Bard', 'Druid', 'Sorcerer', 'Engineer',
    'Alchemist', 'Illusionist'];

export const getMegHeroRole = (heroClass: string): BackroomsClass => {
    const base = getBaseClass(heroClass);
    return GUARDS.includes(base) ? 'soldier' : RESEARCHERS.includes(base) ? 'scientist' : 'scout';
};

export const getMegHeroSlots = (techs: string[] = []): number =>
    1 + MEG_HERO_SLOT_TECHS.filter(t => techs.includes(t)).length;

export const getMegHeroes = (explorers: BackroomsExplorer[]): BackroomsExplorer[] =>
    explorers.filter(e => e.heroId && !e.benched);

export const createMegHero = (hero: MegHeroSource): BackroomsExplorer => ({
    id: `hero_${hero.id}`,
    heroId: hero.id,
    name: hero.name,
    emoji: hero.emoji,
    classType: getMegHeroRole(hero.class),
    hp: HERO_VITALITY,
    maxHp: HERO_VITALITY,
    sanity: HERO_VITALITY,
    maxSanity: HERO_VITALITY,
    status: 'idle',
    assignedLevel: null,
    equipment: { flashlight: 0, suit: 0, tracker: 0 },
    level: 1,
    xp: 0,
    talents: []
});

/** Sai da equipe guardando nível, talentos e equipamento para quando voltar. */
export const benchMegHero = (exp: BackroomsExplorer): BackroomsExplorer =>
    ({
        ...exp, benched: true, status: exp.status === 'exploring' || exp.status === 'rescuing' ? 'idle' : exp.status,
        assignedLevel: null, returnSector: null, rescueTargetId: undefined
    });

export function enlistMegHero(
    explorers: BackroomsExplorer[],
    hero: MegHeroSource,
    techs: string[]
): { success: boolean; explorers: BackroomsExplorer[]; message: string } {
    const fail = (message: string) => ({ success: false, explorers, message });
    const team = getMegHeroes(explorers);
    if (!hero.unlocked) return fail(`${hero.name} ainda não foi recrutado.`);
    if (team.some(e => e.heroId === hero.id)) return fail(`${hero.name} já está na M.E.G.`);
    if (team.length >= getMegHeroSlots(techs)) {
        return fail(team.length >= MAX_MEG_HEROES
            ? `A M.E.G. aceita no máximo ${MAX_MEG_HEROES} heróis.`
            : 'Sem vaga para heróis. Pesquise novas tecnologias da M.E.G.');
    }
    const known = explorers.some(e => e.heroId === hero.id);
    return {
        success: true,
        explorers: known
            ? explorers.map(e => e.heroId === hero.id ? { ...e, benched: false } : e)
            : [...explorers, createMegHero(hero)],
        message: `${hero.name} entrou na M.E.G.`
    };
}

/**
 * Garante o Guerreiro na equipe e tira quem não pode mais estar nela: herói que deixou de estar
 * recrutado (Renascimento) ou acima das vagas abertas. Devolve a mesma lista se nada mudar.
 */
export function syncMegHeroes(explorers: BackroomsExplorer[], unlockedHeroIds: string[], techs: string[]): BackroomsExplorer[] {
    const leader = explorers.find(e => e.heroId === MEG_LEADER.id);
    let free = getMegHeroSlots(techs) - 1;
    let changed = !leader || !!leader.benched;
    const synced = explorers.map(e => {
        if (!e.heroId) return e;
        if (e.heroId === MEG_LEADER.id) return e.benched ? { ...e, benched: false } : e;
        if (e.benched) return e;
        if (unlockedHeroIds.includes(e.heroId) && free > 0) {
            free--;
            return e;
        }
        changed = true;
        return benchMegHero(e);
    });
    if (!changed) return explorers;
    return leader ? synced : [createMegHero(MEG_LEADER), ...synced];
}
