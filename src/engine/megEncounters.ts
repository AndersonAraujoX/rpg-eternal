import type { BackroomsClass, BackroomsExplorer, BackroomsResources } from './backrooms';
import { LAPLACE_UNLOCK_FLOOR } from './megLaplace';
import { MEG_ROLE_LABELS } from './megEras';

/**
 * Encontros dos andares 1 a 19: uma decisão por trecho, antes de Laplace aparecer.
 * A expedição não para enquanto o jogador decide, e o resultado é mostrado antes da escolha.
 */
export interface EncounterEffect {
    /** Pontos de progresso no andar atual */
    progress?: number;
    scrap?: number;
    almondWater?: number;
    anomalyParts?: number;
    /** Recuperação de vida e sanidade da equipe inteira */
    teamRest?: number;
    /** Marca de Laplace: acelera a exploração para sempre */
    clue?: boolean;
}

export interface EncounterOption {
    id: string;
    label: string;
    /** Só alguém desta função, em condições, consegue fazer */
    role?: BackroomsClass;
    cost?: { scrap?: number; almondWater?: number };
    /** Cansaço de quem resolve: vida e sanidade */
    toll?: { hp?: number; sanity?: number };
    effect: EncounterEffect;
    /** Registro do que aconteceu */
    result: string;
}

export interface MegEncounter {
    id: string;
    floor: number;
    title: string;
    text: string;
    options: EncounterOption[];
}

export const MEG_ENCOUNTERS: readonly MegEncounter[] = [
    {
        id: 'papered_door', floor: 1, title: 'A porta coberta de papel',
        text: 'Atrás do papel de parede úmido há uma porta estreita. Alguém a pregou por fora.',
        options: [
            { id: 'pry', label: 'Arrancar as tábuas', toll: { hp: 15 }, effect: { scrap: 15 }, result: 'As tábuas e os pregos viraram sucata boa.' },
            { id: 'squeeze', label: 'Procurar outra passagem', role: 'scout', toll: { sanity: 15 }, effect: { progress: 30 }, result: 'Um vão no rodapé levou a equipe adiante.' }
        ]
    },
    {
        id: 'humming_lights', floor: 2, title: 'O zumbido muda de tom',
        text: 'As luzes zumbem mais alto a cada passo. A equipe começa a falar baixo.',
        options: [
            { id: 'rest', label: 'Parar e acalmar todos', cost: { almondWater: 1 }, effect: { teamRest: 40 }, result: 'A equipe dividiu a água e recuperou o fôlego.' },
            { id: 'listen', label: 'Seguir o som', role: 'scientist', toll: { sanity: 25 }, effect: { anomalyParts: 1, progress: 10 }, result: 'O som vinha de uma peça que ninguém soube explicar.' }
        ]
    },
    {
        id: 'lost_cart', floor: 4, title: 'Uma carroça sem marcas de roda',
        text: 'Há uma carroça da vila no meio do corredor. Ninguém deu falta dela.',
        options: [
            { id: 'dismantle', label: 'Desmontar a carroça', effect: { scrap: 20 }, result: 'Eixo, ferragens e tábuas foram para o acampamento.' },
            { id: 'load', label: 'Usar para levar suprimentos', cost: { scrap: 10 }, effect: { progress: 45 }, result: 'Com a carroça consertada, a equipe andou o dobro.' }
        ]
    },
    {
        id: 'chalk_mark', floor: 5, title: 'Uma seta de giz',
        text: 'Uma seta recente aponta para um corredor sem luz. Ao lado, uma conta matemática pela metade.',
        options: [
            { id: 'follow', label: 'Seguir a seta', toll: { hp: 15, sanity: 15 }, effect: { clue: true }, result: 'A conta continua em outra parede. Alguém está medindo este lugar.' },
            { id: 'ignore', label: 'Manter a rota', effect: { progress: 35 }, result: 'A equipe anotou a seta e seguiu o caminho conhecido.' }
        ]
    },
    {
        id: 'hound_tracks', floor: 7, title: 'Marcas de garra na parede',
        text: 'As marcas são da altura de um homem. Algo respira depois da curva.',
        options: [
            { id: 'ambush', label: 'Montar uma emboscada', role: 'soldier', toll: { hp: 35 }, effect: { anomalyParts: 3 }, result: 'A criatura caiu. O corpo deixou peças estranhas.' },
            { id: 'bait', label: 'Distrair com água doce', cost: { almondWater: 2 }, effect: { progress: 40 }, result: 'Enquanto ela bebia, todos passaram.' }
        ]
    },
    {
        id: 'empty_camp', floor: 8, title: 'Um acampamento igual ao seu',
        text: 'As barracas são as mesmas. A fogueira ainda está quente, e falta um cobertor.',
        options: [
            { id: 'search', label: 'Vasculhar as barracas', toll: { sanity: 20 }, effect: { scrap: 25, almondWater: 1 }, result: 'Os bolsos dos casacos estavam cheios. Os nomes, riscados.' },
            { id: 'sleep', label: 'Descansar aqui', effect: { teamRest: 60 }, result: 'Todos dormiram bem. Ninguém quis contar o sonho.' }
        ]
    },
    {
        id: 'second_mark', floor: 9, title: 'A conta continua',
        text: 'O giz volta a aparecer, agora em latim. A letra é firme, e a última linha está úmida.',
        options: [
            { id: 'solve', label: 'Terminar a conta', role: 'scientist', toll: { sanity: 30 }, effect: { clue: true }, result: 'O resultado é um número: vinte.' },
            { id: 'tools', label: 'Recolher o material largado', effect: { scrap: 30 }, result: 'Réguas de latão, um compasso e giz pela metade.' }
        ]
    },
    {
        id: 'flooded_hall', floor: 11, title: 'O corredor alagado',
        text: 'A água é morna e cheira a amêndoa. Não dá para ver o fundo.',
        options: [
            { id: 'bottle', label: 'Encher os cantis', toll: { hp: 20 }, effect: { almondWater: 4 }, result: 'Quatro cantis cheios e uma bota perdida.' },
            { id: 'swim', label: 'Atravessar a nado', role: 'scout', toll: { hp: 25 }, effect: { progress: 50 }, result: 'Do outro lado, o corredor já era outro.' }
        ]
    },
    {
        id: 'voice', floor: 12, title: 'Alguém chama pelo nome',
        text: 'A voz é da vila e sabe o nome de todos. Vem de uma sala trancada.',
        options: [
            { id: 'guard', label: 'Montar guarda e esperar', role: 'soldier', toll: { sanity: 20 }, effect: { anomalyParts: 2, scrap: 10 }, result: 'Quando a voz se calou, a sala abriu sozinha.' },
            { id: 'run', label: 'Tapar os ouvidos e correr', toll: { sanity: 10 }, effect: { progress: 35 }, result: 'Ninguém respondeu, e a voz ficou para trás.' }
        ]
    },
    {
        id: 'third_mark', floor: 14, title: 'Um mapa desenhado no chão',
        text: 'O mapa mostra os andares por onde a equipe passou. Um ponto marcado se move.',
        options: [
            { id: 'wait', label: 'Estudar o mapa', toll: { hp: 10, sanity: 25 }, effect: { clue: true }, result: 'O ponto parou no vigésimo andar e escreveu: venham.' },
            { id: 'copy', label: 'Copiar só o atalho', effect: { progress: 50 }, result: 'O atalho existia e fechou depois de usado.' }
        ]
    },
    {
        id: 'pipes', floor: 16, title: 'Canos que ninguém instalou',
        text: 'O vapor passa pelas paredes em pulsos, como respiração. Uma válvula está solta.',
        options: [
            { id: 'salvage', label: 'Desmontar a tubulação', toll: { hp: 25 }, effect: { scrap: 45 }, result: 'Cobre e latão para encher duas mochilas.' },
            { id: 'valve', label: 'Regular a válvula', role: 'scientist', toll: { sanity: 20 }, effect: { anomalyParts: 2, teamRest: 30 }, result: 'O corredor aqueceu, e a parede abriu um nicho.' }
        ]
    },
    {
        id: 'last_mark', floor: 18, title: 'O giz ainda está fresco',
        text: 'A letra é a mesma, agora apressada: eles ouvem quem conta em voz alta.',
        options: [
            { id: 'answer', label: 'Escrever uma resposta', toll: { sanity: 30 }, effect: { clue: true }, result: 'Antes de virarem a esquina, a resposta já tinha outra embaixo.' },
            { id: 'supplies', label: 'Preparar o encontro', effect: { scrap: 25, almondWater: 2 }, result: 'Mochilas cheias para quem espera lá em cima.' }
        ]
    }
];

/** Escolha feita em cada encontro */
export type EncounterChoices = Record<string, string>;

/** Cada marca de Laplace seguida acelera a exploração, mesmo depois do andar 20. */
export const CLUE_PROGRESS_BONUS = 0.05;
export const TOTAL_CLUES = MEG_ENCOUNTERS.filter(e => e.options.some(o => o.effect.clue)).length;

export const countClues = (choices: EncounterChoices): number =>
    MEG_ENCOUNTERS.filter(e => e.options.find(o => o.id === choices[e.id])?.effect.clue).length;

export const getClueProgressMult = (choices: EncounterChoices): number => 1 + countClues(choices) * CLUE_PROGRESS_BONUS;

/** O encontro mais antigo sem resposta; depois que Laplace aparece, nenhum espera mais. */
export const getPendingEncounter = (floor: number, choices: EncounterChoices): MegEncounter | null =>
    floor >= LAPLACE_UNLOCK_FLOOR ? null : MEG_ENCOUNTERS.find(e => e.floor <= floor && !choices[e.id]) ?? null;

export const sanitizeEncounterChoices = (raw: unknown): EncounterChoices => {
    if (!raw || typeof raw !== 'object') return {};
    return Object.fromEntries(MEG_ENCOUNTERS.flatMap(e => {
        const choice = (raw as Record<string, unknown>)[e.id];
        return e.options.some(o => o.id === choice) ? [[e.id, choice as string]] : [];
    }));
};

/** Quem resolve: a pessoa mais inteira que aguenta o cansaço sem se perder. */
export function findEncounterActor(option: EncounterOption, explorers: readonly BackroomsExplorer[]): BackroomsExplorer | null {
    const { hp = 0, sanity = 0 } = option.toll ?? {};
    return explorers
        .filter(e => !e.benched && e.status !== 'lost' && (!option.role || e.classType === option.role) && e.hp > hp && e.sanity > sanity)
        .sort((a, b) => (b.hp + b.sanity) - (a.hp + a.sanity))[0] ?? null;
}

/** Por que a opção não pode ser escolhida agora; `null` quando pode. */
export function getEncounterBlock(option: EncounterOption, explorers: readonly BackroomsExplorer[], resources: BackroomsResources): string | null {
    const { scrap = 0, almondWater = 0 } = option.cost ?? {};
    if (resources.scrap < scrap) return `Faltam ${Math.ceil(scrap - resources.scrap)} de sucata`;
    if (resources.almondWater < almondWater) return `Faltam ${Math.ceil(almondWater - resources.almondWater)} de água`;
    if (findEncounterActor(option, explorers)) return null;
    return option.role ? `Precisa de um ${MEG_ROLE_LABELS[option.role].label.toLowerCase()} em condições` : 'Ninguém está em condições';
}

/** O que a opção cobra e entrega, em frases curtas. */
export function describeEncounterOption(option: EncounterOption): { gains: string[]; costs: string[] } {
    const { effect, cost = {}, toll = {} } = option;
    const gains = [
        effect.clue && `Pista de Laplace: +${CLUE_PROGRESS_BONUS * 100}% de exploração para sempre`,
        effect.progress && `+${effect.progress}% do andar`,
        effect.scrap && `+${effect.scrap} de sucata`,
        effect.almondWater && `+${effect.almondWater} de água`,
        effect.anomalyParts && `+${effect.anomalyParts} ${effect.anomalyParts === 1 ? 'peça' : 'peças'} de anomalia`,
        effect.teamRest && `Equipe recupera ${effect.teamRest} de vida e sanidade`
    ];
    const costs = [
        cost.scrap && `${cost.scrap} de sucata`,
        cost.almondWater && `${cost.almondWater} de água`,
        toll.hp && `${toll.hp} de vida`,
        toll.sanity && `${toll.sanity} de sanidade`
    ];
    const text = (list: unknown[]) => list.filter((s): s is string => typeof s === 'string');
    return { gains: text(gains), costs: text(costs) };
}

export interface EncounterState {
    floor: number;
    floorProgress: number;
    explorers: BackroomsExplorer[];
    resources: BackroomsResources;
    choices: EncounterChoices;
}

/** Aplica a escolha; `null` quando não há encontro ou a opção está bloqueada. */
export function resolveEncounter(optionId: string, state: EncounterState): (EncounterState & { message: string }) | null {
    const encounter = getPendingEncounter(state.floor, state.choices);
    const option = encounter?.options.find(o => o.id === optionId);
    if (!encounter || !option || getEncounterBlock(option, state.explorers, state.resources)) return null;
    const actor = findEncounterActor(option, state.explorers)!;
    const { effect, cost = {}, toll = {} } = option;
    const rest = effect.teamRest ?? 0;

    return {
        ...state,
        choices: { ...state.choices, [encounter.id]: option.id },
        // O último ponto é sempre da equipe: chefes e troca de andar seguem pelo caminho normal
        floorProgress: Math.max(state.floorProgress, Math.min(99, state.floorProgress + (effect.progress ?? 0))),
        resources: {
            ...state.resources,
            scrap: state.resources.scrap - (cost.scrap ?? 0) + (effect.scrap ?? 0),
            almondWater: state.resources.almondWater - (cost.almondWater ?? 0) + (effect.almondWater ?? 0),
            anomalyParts: state.resources.anomalyParts + (effect.anomalyParts ?? 0)
        },
        explorers: state.explorers.map(e => {
            if (e.benched || e.status === 'lost') return e;
            const tired = e.id === actor.id;
            return {
                ...e,
                hp: Math.min(e.maxHp, e.hp + rest - (tired ? toll.hp ?? 0 : 0)),
                sanity: Math.min(e.maxSanity, e.sanity + rest - (tired ? toll.sanity ?? 0 : 0))
            };
        }),
        message: `${encounter.title}: ${actor.name} decidiu "${option.label.toLowerCase()}". ${option.result}`
    };
}
