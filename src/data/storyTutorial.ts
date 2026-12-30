import ariaGuideImg from '../assets/npc/aria_guide.webp';
import { GUILD_FLOOR_GATE } from '../engine/accessRules';
import { GUILD_LEADER_CONTRIBUTION, MEG_PASSAGES, countOwnedTerritories } from '../engine/megAdvisor';
import type { AriaEmotion } from './ariaPortraits';
import type { TutorialProgressInfo, TutorialStepReward } from './npcTutorial';

export type StoryAct = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type StoryTargetModal =
    | 'town'
    | 'backrooms'
    | 'tavern'
    | 'forge'
    | 'tower'
    | 'shop'
    | 'inventory'
    | 'guild'
    | 'guild_war'
    | 'industry'
    | 'rifts'
    | 'world_boss'
    | 'galaxy'
    | 'star_forge'
    | 'prestige';

export interface StoryChapter {
    id: string;
    act: StoryAct;
    actTitle: string;
    chapterNumber: number;
    title: string;
    npcName: string;
    npcRole: string;
    npcImage?: string;
    npcAvatar: string;
    /** Expressão emocional da Ella para o retrato e modulação da voz */
    emotion?: AriaEmotion;
    /** Falas curtas exibidas em sequência no overlay de cena */
    dialogueLines: string[];
    /** Resumo consolidado para exibição compacta */
    dialogue: string;
    hint: string;
    objectiveDescription: string;
    targetModal: StoryTargetModal;
    actionLabel: string;
    highlightTarget?: string;
    /** Se true, a cena abre automaticamente ao entrar neste capítulo pela primeira vez */
    autoShowCutscene?: boolean;
    reward: TutorialStepReward;
    checkCondition: (state: any) => boolean;
    calculateProgress: (state: any) => TutorialProgressInfo;
}

export interface StoryTutorialState {
    currentChapterIndex: number;
    currentChapterId?: string | null;
    seenCutsceneIds: string[];
    completedChapterIds: string[];
}

export const INITIAL_STORY_TUTORIAL_STATE: StoryTutorialState = {
    currentChapterIndex: 0,
    seenCutsceneIds: [],
    completedChapterIds: []
};

export const STORY_ACT_TITLES: Record<StoryAct, string> = {
    1: 'Ato I · O Encontro e a Pedra Fundamental',
    2: 'Ato II · Os Arquivos da Prefeitura',
    3: 'Ato III · O Que Dorme Sob as Fundações',
    4: 'Ato IV · As Bandeiras Acima do Abismo',
    5: 'Ato V · Engrenagens, Fumaça e Anomalias',
    6: 'Ato VI · Fendas, Relíquias e Titãs',
    7: 'Ato VII · A Fronteira Cósmica'
};

const getBuildings = (state: any): any[] =>
    Array.isArray(state?.buildings) ? state.buildings : [];

const hasBuildingLevel = (state: any, id: string, minLevel = 1): boolean =>
    getBuildings(state).some(b => b && b.id === id && (b.level ?? 0) >= minLevel);

const getUnlockedHeroesCount = (state: any): number =>
    Array.isArray(state?.heroes)
        ? state.heroes.filter((h: any) => h && h.unlocked).length
        : 0;

const getBossLevel = (state: any): number => {
    const lvl = Number(state?.boss?.level ?? state?.bossLevel ?? 1);
    return Number.isFinite(lvl) && lvl > 0 ? lvl : 1;
};

const getHighestFloor = (state: any): number => {
    const floor = Number(state?.highestFloor ?? state?.tower?.maxFloor ?? state?.tower?.floor ?? 1);
    return Number.isFinite(floor) && floor > 0 ? floor : 1;
};

/** Último andar antes da primeira entrada escondida em um território */
const FIRST_SEALED_FLOOR = MEG_PASSAGES[0];

const getGuildContribution = (state: any): number => {
    const given = Number(state?.guild?.totalContribution ?? 0);
    return Number.isFinite(given) ? Math.max(0, given) : 0;
};

const getOwnedTerritories = (state: any): number => countOwnedTerritories(state?.territories);

const getMegFloor = (state: any): number => {
    const floor = Number(state?.backroomsFloor ?? 1);
    return Number.isFinite(floor) ? floor : 1;
};

const getUnlockedTechs = (state: any): string[] =>
    Array.isArray(state?.backroomsUnlockedTechs) ? state.backroomsUnlockedTechs : [];

const hasTech = (state: any, techId: string): boolean =>
    getUnlockedTechs(state).includes(techId);

const hasAnyTech = (state: any, techIds: string[]): boolean => {
    const unlocked = getUnlockedTechs(state);
    return techIds.some(id => unlocked.includes(id));
};

const getVoidAscensions = (state: any): number => {
    const asc = Number(state?.voidAscensions ?? 0);
    return Number.isFinite(asc) ? Math.max(0, Math.floor(asc)) : 0;
};

const getAscensions = (state: any): number => {
    const asc = Number(state?.gameStats?.ascensions ?? 0);
    return Number.isFinite(asc) ? Math.max(0, Math.floor(asc)) : 0;
};

const getSouls = (state: any): number => {
    const souls = Number(state?.souls ?? 0);
    return Number.isFinite(souls) ? Math.max(0, Math.floor(souls)) : 0;
};

const getFleetShipsCount = (state: any): number =>
    Array.isArray(state?.fusionState?.ships) ? state.fusionState.ships.length : 0;

const getOwnedGalaxySectors = (state: any): number =>
    Array.isArray(state?.galaxy) ? state.galaxy.filter((s: any) => s && s.isOwned).length : 0;

const getStarForgeUses = (state: any): number => {
    const uses = Number(state?.starForgeDailyUses ?? 0);
    return Number.isFinite(uses) ? Math.max(0, Math.floor(uses)) : 0;
};

const getStarFragments = (state: any): number => {
    const frags = Number(state?.starFragments ?? 0);
    return Number.isFinite(frags) ? Math.max(0, Math.floor(frags)) : 0;
};

const toPct = (current: number, max: number): number => {
    if (max <= 0) return 100;
    return Math.max(0, Math.min(100, Math.floor((current / max) * 100)));
};

export const STORY_CHAPTERS: StoryChapter[] = [
    // ── ATO I — O ENCONTRO E A PEDRA FUNDAMENTAL (sem mencionar a Torre) ──
    {
        id: 'cap_1_encounter',
        act: 1,
        actTitle: STORY_ACT_TITLES[1],
        chapterNumber: 1,
        title: 'Sob as Cinzas',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'serious',
        autoShowCutscene: true,
        dialogueLines: [
            'Ei! Você ainda respira... Sou Ella. Encontrei você e esse Guerreiro ferido nos arredores do nosso vilarejo em ruínas.',
            'Saqueadores ainda rondam o acampamento tentando levar o que restou dos nossos suprimentos.',
            'Segure a linha e derrote os primeiros invasores até o Chefe Nv. 2 para recuperarmos nossas primeiras moedas!'
        ],
        dialogue: 'Sou Ella. Encontrei você e o Guerreiro sobrevivente nos escombros do vilarejo. Derrote os primeiros invasores até o Chefe Nv. 2 para recuperar moedas e garantir nossa sobrevivência.',
        hint: 'Deixe seu Guerreiro lutar na arena principal ou clique para acelerar a derrota dos primeiros invasores.',
        objectiveDescription: 'Derrote os primeiros invasores (alcance Chefe Nv. 2 ou acumule 100 Ouro).',
        targetModal: 'inventory',
        actionLabel: 'Ver Equipamento',
        highlightTarget: 'battle-area',
        reward: { gold: 250 },
        checkCondition: (state) => {
            if (!state) return false;
            return getBossLevel(state) >= 2 || (state.gold ?? 0) >= 100;
        },
        calculateProgress: (state) => {
            if (!state) return { current: 0, max: 100, label: '0 / 100 Ouro', percentage: 0 };
            if (getBossLevel(state) >= 2) {
                return { current: 100, max: 100, label: 'Invasores repelidos!', percentage: 100 };
            }
            const gold = Math.max(0, Math.min(100, Math.floor(state.gold ?? 0)));
            return { current: gold, max: 100, label: `${gold} / 100 Ouro`, percentage: toPct(gold, 100) };
        }
    },
    {
        id: 'cap_2_tavern',
        act: 1,
        actTitle: STORY_ACT_TITLES[1],
        chapterNumber: 2,
        title: 'A Taverna dos Sobreviventes',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'neutral',
        dialogueLines: [
            'Bom trabalho! Mas um único Guerreiro não consegue proteger nem reconstruir um vilarejo sozinho.',
            'A velha Taverna ainda está de pé logo ali. Recrute mais um aliado para formarmos a primeira equipe!'
        ],
        dialogue: 'Um único Guerreiro não reconstrói um reino. Vá até a velha Taverna e recrute um segundo herói para lutar ao nosso lado.',
        hint: 'Abra a Taverna na aba Build & Equipe e faça um recrutamento para liberar seu segundo herói.',
        objectiveDescription: 'Recrute um 2º herói na Taverna.',
        targetModal: 'tavern',
        actionLabel: 'Ir para a Taverna',
        highlightTarget: 'tavern-recruit',
        reward: { gold: 400 },
        checkCondition: (state) => {
            if (!state) return false;
            return getUnlockedHeroesCount(state) >= 2;
        },
        calculateProgress: (state) => {
            const count = Math.min(2, getUnlockedHeroesCount(state));
            return {
                current: count,
                max: 2,
                label: `${count} / 2 Heróis`,
                percentage: toPct(count, 2)
            };
        }
    },
    {
        id: 'cap_3_town_hall',
        act: 1,
        actTitle: STORY_ACT_TITLES[1],
        chapterNumber: 3,
        title: 'A Pedra Fundamental',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'happy',
        dialogueLines: [
            'Agora temos braços e moedas. É hora de erguer o coração administrativo da nossa vila: a Prefeitura.',
            'Com a Prefeitura de pé, os antigos moradores voltarão e poderemos vasculhar os arquivos selados nos escombros.'
        ],
        dialogue: 'É hora de reconstruir a Vila começando pela Prefeitura. Abra a Vila e erga a Prefeitura (Town Hall) para reunir os moradores e recuperar os arquivos antigos.',
        hint: 'Clique em "Ir para a Vila", entre na aba Construção e compre ou evolua a Prefeitura.',
        objectiveDescription: 'Erga a Prefeitura na Vila (nível 1 ou superior).',
        targetModal: 'town',
        actionLabel: 'Reconstruir Vila',
        highlightTarget: 'town-build-town_hall',
        reward: { gold: 1000, souls: 5 },
        checkCondition: (state) => {
            if (!state) return false;
            return hasBuildingLevel(state, 'town_hall', 1);
        },
        calculateProgress: (state) => {
            const built = hasBuildingLevel(state, 'town_hall', 1);
            return {
                current: built ? 1 : 0,
                max: 1,
                label: built ? 'Prefeitura erguida!' : 'Prefeitura pendente',
                percentage: built ? 100 : 0
            };
        }
    },

    // ── ATO II — OS ARQUIVOS DA PREFEITURA (Ella revela e explica a Torre só aqui!) ──
    {
        id: 'cap_4_tower_reveal',
        act: 2,
        actTitle: STORY_ACT_TITLES[2],
        chapterNumber: 4,
        title: 'O Chamado da Torre',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'surprised',
        autoShowCutscene: true,
        dialogueLines: [
            'Conseguimos! A Prefeitura está de pé — e olha o que encontramos nos arquivos soterrados: mapas antigos do reino.',
            'Os saqueadores não vieram do nada. Eles descem da Torre da Eternidade, uma fortaleza infinita que guarda tesouros e runas em cada andar.',
            'Cada andar é uma luta bem mais longa que a anterior. Entre, avance até o Andar 5 e volte à arena para treinar quando a subida ficar lenta!'
        ],
        dialogue: 'Nos arquivos da Prefeitura recém-erguida encontramos a verdade: os ataques vêm da Torre da Eternidade. Cada andar demora mais que o anterior e guarda tesouros e runas para sustentar nossa vila. Alcance o Andar 5 na Torre!',
        hint: 'Abra a Torre na aba Combate e suba até o Andar 5. Se a luta demorar, treine na arena e volte mais forte.',
        objectiveDescription: 'Alcance o Andar 5 na Torre da Eternidade.',
        targetModal: 'tower',
        actionLabel: 'Entrar na Torre',
        highlightTarget: 'header-tab-combat',
        reward: { gold: 2000, souls: 10 },
        checkCondition: (state) => {
            if (!state) return false;
            return getHighestFloor(state) >= 5;
        },
        calculateProgress: (state) => {
            const floor = Math.max(1, Math.min(5, getHighestFloor(state)));
            return {
                current: floor,
                max: 5,
                label: `Andar ${floor} / 5`,
                percentage: toPct(floor, 5)
            };
        }
    },
    {
        id: 'cap_5_forge_provisions',
        act: 2,
        actTitle: STORY_ACT_TITLES[2],
        chapterNumber: 5,
        title: 'Aço e Provisões',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'neutral',
        dialogueLines: [
            'Os andares mais altos da Torre cobram preparo. A vila agora existe para sustentar quem luta por ela.',
            'Faça sua primeira melhoria na Forja, cozinhe um prato na Cozinha da Taverna ou erga mais uma construção na Vila!'
        ],
        dialogue: 'A vila agora sustenta os heróis: fortaleça seu equipamento na Forja, cozinhe um prato na Taverna ou erga outra construção na Vila para multiplicar seu poder.',
        hint: 'Abra a Forja, a Cozinha da Taverna ou a Vila e realize seu primeiro aprimoramento.',
        objectiveDescription: 'Forje 1 item, cozinhe 1 prato na Taverna ou erga outro prédio na Vila.',
        targetModal: 'forge',
        actionLabel: 'Abrir Forja',
        highlightTarget: 'forge-upgrade',
        reward: { gold: 3500 },
        checkCondition: (state) => {
            if (!state) return false;
            const forged = (state.gameStats?.itemsForged ?? state.itemsForged ?? 0) >= 1;
            const cooked = (state.fusionState?.dishBuffs?.length ?? 0) >= 1;
            const otherBuilding = getBuildings(state).some(
                b => b && b.id !== 'town_hall' && (b.level ?? 0) >= 1
            );
            return forged || cooked || otherBuilding;
        },
        calculateProgress: (state) => {
            const done = Boolean(
                state &&
                ((state.gameStats?.itemsForged ?? state.itemsForged ?? 0) >= 1 ||
                    (state.fusionState?.dishBuffs?.length ?? 0) >= 1 ||
                    getBuildings(state).some(b => b && b.id !== 'town_hall' && (b.level ?? 0) >= 1))
            );
            return {
                current: done ? 1 : 0,
                max: 1,
                label: done ? 'Preparo concluído!' : '0 / 1 Aprimoramento',
                percentage: done ? 100 : 0
            };
        }
    },
    {
        id: 'cap_5b_first_rebirth',
        act: 2,
        actTitle: STORY_ACT_TITLES[2],
        chapterNumber: 6,
        title: 'O Primeiro Renascimento',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'serious',
        autoShowCutscene: true,
        dialogueLines: [
            'Antes de descermos além das fundações da Vila, preciso te contar algo que quase nunca digo em voz alta.',
            'Eu... já vi este mundo recomeçar antes. Cada Renascimento transforma o esforço da guilda em Almas (+5% de dano cada) e libera a Árvore de Prestígio.',
            'Realize 1 Renascimento, junte 25 Almas ou avance até o Andar 10 da Torre para provar que nossa guilda está pronta.'
        ],
        dialogue: 'Conheça o ciclo das Almas e do Prestígio antes de explorar o que há sob a Prefeitura.',
        hint: 'Use a Árvore de Prestígio para planejar seu Renascimento, acumule 25 Almas ou chegue ao Andar 10 da Torre.',
        objectiveDescription: 'Realize 1 Renascimento, acumule 25 Almas ou alcance o Andar 10 da Torre.',
        targetModal: 'prestige',
        actionLabel: 'Abrir Prestígio',
        reward: { gold: 5000, souls: 5 },
        checkCondition: (state) =>
            Boolean(state) &&
            (getAscensions(state) >= 1 ||
                getSouls(state) >= 25 ||
                getHighestFloor(state) >= 10 ||
                getBossLevel(state) >= 15),
        calculateProgress: (state) => {
            if (!state) {
                return { current: 0, max: 25, label: '0 / 25 Almas', percentage: 0 };
            }
            if (getAscensions(state) >= 1 || getHighestFloor(state) >= 10 || getBossLevel(state) >= 15) {
                return { current: 25, max: 25, label: 'Ciclo Compreendido!', percentage: 100 };
            }
            const souls = Math.min(25, getSouls(state));
            return { current: souls, max: 25, label: `${souls} / 25 Almas`, percentage: toPct(souls, 25) };
        }
    },

    // ── ATO III — O QUE DORME SOB AS FUNDAÇÕES (Transição Orgânica para Backrooms) ──
    {
        id: 'cap_6_liminal_door',
        act: 3,
        actTitle: STORY_ACT_TITLES[3],
        chapterNumber: 7,
        title: 'A Porta que Não Existe nos Mapas',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'serious',
        autoShowCutscene: true,
        dialogueLines: [
            'Temos um problema sério... Ao escavar para expandir os alicerces da Prefeitura, os construtores romperam uma parede selada com runas.',
            'Atrás dela não há rocha — há corredores amarelos intermináveis, um zumbido constante e diários assinados como "M.E.G.".',
            'Se não selarmos e estudarmos essa passagem, o que dorme lá embaixo vai engolir a vila. Reúna 40.000 de Ouro e erga o Posto Avançado M.E.G.!'
        ],
        dialogue: 'As escavações sob a Prefeitura romperam uma parede selada que leva a corredores amarelos intermináveis. Acumule 40.000 de Ouro ou erga o Posto Avançado M.E.G. na Vila para conter a passagem!',
        hint: 'Suba andares da Torre para acumular ouro e compre o Posto Avançado M.E.G. na Vila.',
        objectiveDescription: 'Acumule 40.000 de Ouro ou construa o Posto Avançado M.E.G. na Vila.',
        targetModal: 'town',
        actionLabel: 'Ir para a Vila',
        highlightTarget: 'town-build-backrooms_manager',
        reward: { gold: 5000, backroomsScrap: 20 },
        checkCondition: (state) => {
            if (!state) return false;
            return (state.gold ?? 0) >= 40000 || hasBuildingLevel(state, 'backrooms_manager', 1);
        },
        calculateProgress: (state) => {
            if (!state) return { current: 0, max: 40000, label: '0 / 40.000 Ouro', percentage: 0 };
            if (hasBuildingLevel(state, 'backrooms_manager', 1)) {
                return { current: 40000, max: 40000, label: 'Posto Avançado M.E.G. Ativo!', percentage: 100 };
            }
            const gold = Math.max(0, Math.min(40000, Math.floor(state.gold ?? 0)));
            return {
                current: gold,
                max: 40000,
                label: `${gold.toLocaleString()} / 40.000 Ouro`,
                percentage: toPct(gold, 40000)
            };
        }
    },
    {
        id: 'cap_7_almond_antidote',
        act: 3,
        actTitle: STORY_ACT_TITLES[3],
        chapterNumber: 8,
        title: 'O Antídoto do Zumbido',
        npcName: 'Dra. Evelyn & Ella',
        npcRole: 'Pesquisadora Chefe M.E.G.',
        npcImage: ariaGuideImg,
        npcAvatar: 'E',
        emotion: 'serious',
        dialogueLines: [
            'Os primeiros batedores voltaram desorientados — aquele lugar drena a mente, não apenas o corpo.',
            'Juntei a alquimia tradicional da vila com amostras dos corredores. Peça à equipe que contenha o Rato-Rei das Catacumbas e, com o que aprendermos, pesquise "Destilação Alquímica" para produzirmos Água de Amêndoa!'
        ],
        dialogue: 'Os corredores drenam a sanidade dos exploradores. Contenha o Rato-Rei no Bestiário da M.E.G. e pesquise "Destilação Alquímica" para purificar Água de Amêndoa.',
        hint: 'Na M.E.G., contenha o Rato-Rei no Bestiário e depois libere Destilação Alquímica em Tech Tree.',
        objectiveDescription: 'Pesquise "Destilação Alquímica" no Terminal M.E.G.',
        targetModal: 'backrooms',
        actionLabel: 'Abrir Terminal M.E.G.',
        highlightTarget: 'backrooms-tech',
        reward: { backroomsScrap: 40, almondWater: 5 },
        checkCondition: (state) => {
            if (!state) return false;
            return Array.isArray(state.backroomsUnlockedTechs) &&
                state.backroomsUnlockedTechs.includes('alchemical_distill');
        },
        calculateProgress: (state) => {
            const hasTech = Boolean(
                Array.isArray(state?.backroomsUnlockedTechs) &&
                state.backroomsUnlockedTechs.includes('alchemical_distill')
            );
            return {
                current: hasTech ? 1 : 0,
                max: 1,
                label: hasTech ? 'Destilação Alquímica Desbloqueada!' : 'Pendente de Pesquisa',
                percentage: hasTech ? 100 : 0
            };
        }
    },
    {
        id: 'cap_8_deep_mapping',
        act: 3,
        actTitle: STORY_ACT_TITLES[3],
        chapterNumber: 9,
        title: 'Mapeando o Impossível',
        npcName: 'Ella & Agente Robert',
        npcRole: 'Coordenação de Campo',
        npcImage: ariaGuideImg,
        npcAvatar: 'R',
        emotion: 'happy',
        dialogueLines: [
            'Com a Água de Amêndoa estabilizada, nossa mente aguenta a travessia.',
            'Contrate batedores, equipe-os e alcance o Andar 5 nas Backrooms. As ligas dali vão inaugurar a Era Industrial da nossa vila!'
        ],
        dialogue: 'Com a sanidade protegida, avance até o Andar 5 nas Backrooms para coletar materiais que inaugurarão a Era Industrial e abrirão os Contratos da Ella.',
        hint: 'Contrate exploradores no Terminal M.E.G., equipe-os e avance até o Andar 5.',
        objectiveDescription: 'Alcance o Andar 5 nas Backrooms com seus exploradores.',
        targetModal: 'backrooms',
        actionLabel: 'Explorar Backrooms',
        highlightTarget: 'backrooms-explore',
        reward: { gold: 15000, backroomsScrap: 50, anomalyParts: 2 },
        checkCondition: (state) => {
            if (!state) return false;
            return (state.backroomsFloor ?? 0) >= 5;
        },
        calculateProgress: (state) => {
            const floor = Math.max(1, Math.min(5, Math.floor(state?.backroomsFloor ?? 1)));
            return {
                current: floor,
                max: 5,
                label: `Andar ${floor} / 5`,
                percentage: toPct(floor, 5)
            };
        }
    },

    // ── ATO IV — AS BANDEIRAS ACIMA DO ABISMO (guilda e territórios abrem as passagens da M.E.G.) ──
    {
        id: 'cap_9_guild_hall',
        act: 4,
        actTitle: STORY_ACT_TITLES[4],
        chapterNumber: 10,
        title: 'O Caminho Interrompido',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'surprised',
        autoShowCutscene: true,
        dialogueLines: [
            'Os batedores chegaram ao Andar 15 e o caminho acaba ali. Na parede há um mapa da superfície, com os brasões de Xang, Zhauw, Yang...',
            'Os diários da M.E.G. explicam: as entradas para os andares de baixo estão escondidas nas terras dos clãs.',
            'Sozinhos não temos bandeira para reivindicar nada. Erga a Sede da Guilda na Vila!'
        ],
        dialogue: 'O caminho das Backrooms acaba no Andar 15. As próximas entradas estão escondidas nas terras dos clãs. Erga a Sede da Guilda na Vila para podermos disputá-las.',
        hint: `A Sede da Guilda fica na Vila, custa 10.000 de Ouro e exige o Andar ${GUILD_FLOOR_GATE} da Torre.`,
        objectiveDescription: 'Construa a Sede da Guilda na Vila.',
        targetModal: 'town',
        actionLabel: 'Ir para a Vila',
        highlightTarget: 'town-build-guild_hall',
        reward: { gold: 10000 },
        checkCondition: (state) => Boolean(state) && (hasBuildingLevel(state, 'guild_hall') || Boolean(state.guild)),
        calculateProgress: (state) => {
            const done = hasBuildingLevel(state, 'guild_hall') || Boolean(state?.guild);
            return { current: done ? 1 : 0, max: 1, label: done ? 'Sede erguida!' : 'Sede pendente', percentage: done ? 100 : 0 };
        }
    },
    {
        id: 'cap_10_guild_leader',
        act: 4,
        actTitle: STORY_ACT_TITLES[4],
        chapterNumber: 11,
        title: 'Uma Bandeira Nossa',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'neutral',
        dialogueLines: [
            'Não vamos servir a clã nenhum. Escolha um nome e funde a sua própria guilda!',
            'Podemos aprender as técnicas de todos eles. Mas uma bandeira sem tropas não assusta ninguém: doe 10.000 de Ouro e forme o exército.'
        ],
        dialogue: 'Funde sua guilda e doe 10.000 de Ouro. Sem exército não há como conquistar territórios.',
        hint: 'Abra a Guilda, escolha um nome e doe até somar 10.000 de Ouro.',
        objectiveDescription: 'Funde sua guilda e doe 10.000 de Ouro para formar o exército.',
        targetModal: 'guild',
        actionLabel: 'Abrir Guilda',
        reward: { souls: 25 },
        checkCondition: (state) => getGuildContribution(state) >= GUILD_LEADER_CONTRIBUTION,
        calculateProgress: (state) => {
            const given = Math.min(GUILD_LEADER_CONTRIBUTION, Math.floor(getGuildContribution(state)));
            return {
                current: given,
                max: GUILD_LEADER_CONTRIBUTION,
                label: state?.guild
                    ? `${given.toLocaleString('pt-BR')} / ${GUILD_LEADER_CONTRIBUTION.toLocaleString('pt-BR')} Ouro doado`
                    : 'Sem guilda',
                percentage: toPct(given, GUILD_LEADER_CONTRIBUTION)
            };
        }
    },
    {
        id: 'cap_11_first_territory',
        act: 4,
        actTitle: STORY_ACT_TITLES[4],
        chapterNumber: 12,
        title: 'A Primeira Bandeira',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'serious',
        autoShowCutscene: true,
        dialogueLines: [
            'Agora você comanda. Comece pelo Ponto de Desembarque, o território mais mal defendido do mapa.',
            'Quando a nossa bandeira subir, a M.E.G. vasculha o terreno. A entrada para os andares 16 em diante tem de estar por perto.'
        ],
        dialogue: 'Conquiste o primeiro território na Guerra de Clãs para achar a próxima entrada das Backrooms. O Ponto de Desembarque é o alvo mais fácil do mapa.',
        hint: 'Na Guerra de Clãs, escolha o Ponto de Desembarque e vença a batalha.',
        objectiveDescription: 'Domine 1 território na Guerra de Clãs.',
        targetModal: 'guild_war',
        actionLabel: 'Abrir Guerra de Clãs',
        reward: { gold: 20000, backroomsScrap: 60 },
        checkCondition: (state) => Boolean(state) && (getOwnedTerritories(state) >= 1 || getMegFloor(state) > FIRST_SEALED_FLOOR),
        calculateProgress: (state) => {
            const done = getOwnedTerritories(state) >= 1 || getMegFloor(state) > FIRST_SEALED_FLOOR;
            return { current: done ? 1 : 0, max: 1, label: done ? 'Território dominado!' : '0 / 1 território', percentage: done ? 100 : 0 };
        }
    },
    {
        id: 'cap_12_steam_age',
        act: 4,
        actTitle: STORY_ACT_TITLES[4],
        chapterNumber: 13,
        title: 'O Primeiro Apito',
        npcName: 'Ella & Aldo do Moinho',
        npcRole: 'Coordenação de Campo',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'happy',
        dialogueLines: [
            'Achamos a entrada, mas algo a guarda. As espadas dos heróis atravessam a criatura como fumaça. Só a gente da M.E.G. sabe feri-la.',
            'Atrás dela há caldeiras e trilhos. Um século inteiro de invenções espera por nós!',
            'Cada terra conquistada vai revelar outra entrada, e cada entrada terá o seu guardião.'
        ],
        dialogue: 'Com a entrada encontrada, a equipe da M.E.G. precisa vencer o chefe do Andar 15 e chegar à Era do Vapor. Cada território conquistado revela outra entrada.',
        hint: 'Chegue a 100% no Andar 15 e envie guardas contra o chefe.',
        objectiveDescription: 'Alcance o Andar 16 da M.E.G. e abra a Era do Vapor.',
        targetModal: 'backrooms',
        actionLabel: 'Explorar a M.E.G.',
        highlightTarget: 'backrooms-explore',
        reward: { gold: 50000, backroomsScrap: 100, anomalyParts: 5 },
        checkCondition: (state) => Boolean(state) && getMegFloor(state) > FIRST_SEALED_FLOOR,
        calculateProgress: (state) => {
            const goal = FIRST_SEALED_FLOOR + 1;
            const floor = Math.max(1, Math.min(goal, Math.floor(getMegFloor(state))));
            return { current: floor, max: goal, label: `Andar ${floor} / ${goal}`, percentage: toPct(floor, goal) };
        }
    },

    // ── ATO V — ENGRENAGENS, FUMAÇA E ANOMALIAS ──
    {
        id: 'cap_13_industry_awakening',
        act: 5,
        actTitle: STORY_ACT_TITLES[5],
        chapterNumber: 14,
        title: 'A Fornalha do Reino',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'happy',
        autoShowCutscene: true,
        dialogueLines: [
            'As caldeiras do Andar 16 acenderam uma ideia nos nossos engenheiros!',
            'Não dá mais para depender só de braços humanos. Se erguermos um Complexo Industrial na Vila, nossas linhas vão produzir aço, circuitos e energia sem descanso.',
            'Construa a Indústria na Vila e comece a automatizar o futuro do reino!'
        ],
        dialogue: 'Com a Era do Vapor aberta, erga o Complexo Industrial na Vila para automatizar aço, circuitos e energia.',
        hint: 'Na Vila ou no menu de Indústria, construa o prédio da Indústria (Nv. 1).',
        objectiveDescription: 'Construa o Complexo Industrial na Vila.',
        targetModal: 'town',
        actionLabel: 'Ir para a Vila',
        reward: { gold: 80000, backroomsScrap: 120 },
        checkCondition: (state) => Boolean(state) && (hasBuildingLevel(state, 'industry', 1) || Boolean(state?.industryUnlocked)),
        calculateProgress: (state) => {
            const done = Boolean(state) && (hasBuildingLevel(state, 'industry', 1) || Boolean(state?.industryUnlocked));
            return {
                current: done ? 1 : 0,
                max: 1,
                label: done ? 'Indústria Ativa!' : 'Pendente de Construção',
                percentage: done ? 100 : 0
            };
        }
    },
    {
        id: 'cap_14_electric_frontier',
        act: 5,
        actTitle: STORY_ACT_TITLES[5],
        chapterNumber: 15,
        title: 'Corrente e Contenção',
        npcName: 'Cientista Dra. Evelyn & Ella',
        npcRole: 'Pesquisadora Chefe M.E.G.',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'serious',
        dialogueLines: [
            'As fábricas estão roncando, mas a energia comum não vai aguentar o que vem abaixo.',
            'Nas profundezas das Backrooms há um pacote de tecnologia dimensional esperando para ser decifrado.',
            'Avance até o Andar 31 da M.E.G. ou pesquise o Pacote Dimensional na árvore tecnológica.'
        ],
        dialogue: 'Avance até o Andar 31 da M.E.G. ou pesquise o Pacote Dimensional para sustentar a expansão industrial.',
        hint: 'Desça com seus exploradores até o Andar 31 da M.E.G. ou conclua a pesquisa dimensional_pack.',
        objectiveDescription: 'Alcance o Andar 31 da M.E.G. ou pesquise o Pacote Dimensional.',
        targetModal: 'backrooms',
        actionLabel: 'Abrir Terminal M.E.G.',
        reward: { gold: 150000, almondWater: 10, anomalyParts: 8 },
        checkCondition: (state) => Boolean(state) && (getMegFloor(state) >= 31 || hasTech(state, 'dimensional_pack')),
        calculateProgress: (state) => {
            if (Boolean(state) && hasTech(state, 'dimensional_pack')) {
                return { current: 31, max: 31, label: 'Pacote Dimensional Ativo!', percentage: 100 };
            }
            const floor = Math.max(1, Math.min(31, Math.floor(getMegFloor(state))));
            return { current: floor, max: 31, label: `Andar ${floor} / 31`, percentage: toPct(floor, 31) };
        }
    },
    {
        id: 'cap_15_site19_containment',
        act: 5,
        actTitle: STORY_ACT_TITLES[5],
        chapterNumber: 16,
        title: 'Os Arquivos do Sítio-19',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'surprised',
        autoShowCutscene: true,
        dialogueLines: [
            'Espere... as escavações sob a Indústria romperam um cofre de concreto selado!',
            'Os registros chamam isso de Sítio-19. Lá embaixo existem anomalias vivas e máquinas que desafiam as leis da física.',
            'Expanda a Indústria até o Nv. 3 ou alcance o Andar 46 da M.E.G. para assumir o controle da contenção.'
        ],
        dialogue: 'As escavações revelaram o Sítio-19. Evolua a Indústria ao Nv. 3 ou chegue ao Andar 46 da M.E.G. para desbloquear a contenção.',
        hint: 'Evolua o prédio da Indústria para o Nível 3, libere o Sítio-19 ou alcance o Andar 46 nas Backrooms.',
        objectiveDescription: 'Desbloqueie o Sítio-19 (Indústria Nv. 3 ou Andar 46 da M.E.G.).',
        targetModal: 'industry',
        actionLabel: 'Acessar Indústria',
        reward: { gold: 250000, souls: 50, anomalyParts: 10 },
        checkCondition: (state) => Boolean(state) && (Boolean(state?.scpUnlocked) || hasBuildingLevel(state, 'industry', 3) || getMegFloor(state) >= 46),
        calculateProgress: (state) => {
            const done = Boolean(state) && (Boolean(state?.scpUnlocked) || hasBuildingLevel(state, 'industry', 3) || getMegFloor(state) >= 46);
            if (done) {
                return { current: 3, max: 3, label: 'Sítio-19 Aberto!', percentage: 100 };
            }
            const indLevel = getBuildings(state).find(b => b && b.id === 'industry')?.level ?? 0;
            const current = Math.max(0, Math.min(3, Math.floor(indLevel)));
            return { current, max: 3, label: `Indústria Nv. ${current} / 3`, percentage: toPct(current, 3) };
        }
    },

    // ── ATO VI — FENDAS, RELÍQUIAS E TITÃS ──
    {
        id: 'cap_16_temporal_rifts',
        act: 6,
        actTitle: STORY_ACT_TITLES[6],
        chapterNumber: 17,
        title: 'As Fendas do Tempo',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'serious',
        autoShowCutscene: true,
        dialogueLines: [
            'Os sensores enlouqueceram de novo... mas desta vez não é só nas Backrooms.',
            'O próprio tempo está rasgando em fendas sobre a Torre da Eternidade.',
            'Alcance o Andar 120 da Torre ou conclua a pesquisa Fendas Temporais na M.E.G. para atravessá-las!'
        ],
        dialogue: 'Fendas Temporais se abriram sobre a Torre. Alcance o Andar 120 ou pesquise rift_tech na M.E.G.',
        hint: 'Suba até o Andar 120 da Torre da Eternidade ou libere a tecnologia Fendas Temporais no Terminal M.E.G.',
        objectiveDescription: 'Desbloqueie as Fendas Temporais (Andar 120 ou Pesquisa M.E.G.).',
        targetModal: 'tower',
        actionLabel: 'Subir a Torre',
        reward: { gold: 400000, souls: 80 },
        checkCondition: (state) => Boolean(state) && (getHighestFloor(state) >= 120 || hasTech(state, 'rift_tech')),
        calculateProgress: (state) => {
            if (Boolean(state) && hasTech(state, 'rift_tech')) {
                return { current: 120, max: 120, label: 'Fendas Desbloqueadas!', percentage: 100 };
            }
            const floor = Math.max(1, Math.min(120, Math.floor(getHighestFloor(state))));
            return { current: floor, max: 120, label: `Torre ${floor} / 120`, percentage: toPct(floor, 120) };
        }
    },
    {
        id: 'cap_17_world_titan',
        act: 6,
        actTitle: STORY_ACT_TITLES[6],
        chapterNumber: 18,
        title: 'O Despertar do Titã Mundial',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'surprised',
        autoShowCutscene: true,
        dialogueLines: [
            'Você sentiu esse tremor? Todas as fronteiras da vila sacudiram ao mesmo tempo.',
            'Um Titã Mundial acordou diante do avanço da nossa aliança. Ele é grande demais para qualquer herói sozinho.',
            'Chegue ao Chefe Nv. 150 e reúna toda a força do reino para encarar a Reide!'
        ],
        dialogue: 'Um Titã Mundial despertou. Alcance o Chefe Nv. 150 para liberar a Reide de Chefe Mundial.',
        hint: 'Continue derrotando chefes no mundo principal até alcançar o Nível 150.',
        objectiveDescription: 'Alcance o Chefe Nv. 150 para liberar o Chefe Mundial.',
        targetModal: 'tavern',
        actionLabel: 'Fortalecer Equipe',
        reward: { gold: 750000, souls: 120 },
        checkCondition: (state) => Boolean(state) && getBossLevel(state) >= 150,
        calculateProgress: (state) => {
            const lvl = Math.max(1, Math.min(150, Math.floor(getBossLevel(state))));
            return { current: lvl, max: 150, label: `Chefe Nv. ${lvl} / 150`, percentage: toPct(lvl, 150) };
        }
    },
    {
        id: 'cap_18_liminal_era7',
        act: 6,
        actTitle: STORY_ACT_TITLES[6],
        chapterNumber: 19,
        title: 'O Fundo do Abismo',
        npcName: 'Ella & Agente Robert',
        npcRole: 'Coordenação de Campo',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'serious',
        dialogueLines: [
            'Quase ninguém chegou tão fundo nas Backrooms sem perder a memória de quem era.',
            'As pesquisas da Era 7 reúnem tudo o que aprendemos: mercado negro, bioengenharia, incursões profundas e frotas.',
            'Alcance o Andar 75 da M.E.G. ou conclua qualquer Inovação Liminar da Era 7.'
        ],
        dialogue: 'Alcance o Andar 75 da M.E.G. ou pesquise 1 Inovação Liminar da Era 7 para dominar o abismo.',
        hint: 'Desça até o Andar 75 das Backrooms ou pesquise uma tecnologia da Era 7 no Terminal M.E.G.',
        objectiveDescription: 'Alcance o Andar 75 da M.E.G. ou pesquise 1 Inovação Liminar.',
        targetModal: 'backrooms',
        actionLabel: 'Abrir Árvore M.E.G.',
        reward: { gold: 1200000, backroomsScrap: 250, anomalyParts: 20 },
        checkCondition: (state) =>
            Boolean(state) &&
            (getMegFloor(state) >= 75 ||
                hasAnyTech(state, [
                    'tech_black_market',
                    'tech_deep_dive',
                    'tech_bio_pets',
                    'tech_colosseum',
                    'tech_orbital_fleets'
                ])),
        calculateProgress: (state) => {
            const hasEra7 = hasAnyTech(state, [
                'tech_black_market',
                'tech_deep_dive',
                'tech_bio_pets',
                'tech_colosseum',
                'tech_orbital_fleets'
            ]);
            if (Boolean(state) && hasEra7) {
                return { current: 75, max: 75, label: 'Inovação Liminar Ativa!', percentage: 100 };
            }
            const floor = Math.max(1, Math.min(75, Math.floor(getMegFloor(state))));
            return { current: floor, max: 75, label: `Andar ${floor} / 75`, percentage: toPct(floor, 75) };
        }
    },

    // ── ATO VII — A FRONTEIRA CÓSMICA ──
    {
        id: 'cap_19_outer_space',
        act: 7,
        actTitle: STORY_ACT_TITLES[7],
        chapterNumber: 20,
        title: 'Rumo às Estrelas',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'happy',
        autoShowCutscene: true,
        dialogueLines: [
            'Lembra quando a gente só tinha um vilarejo em cinzas e uma espada quebrada?',
            'Olhe para cima agora. O céu deixou de ser o limite — nossas naves estão prontas para cruzar o hiperespaço!',
            'Desbloqueie o Espaço Externo e leve o estandarte da nossa guilda para a Galáxia!'
        ],
        dialogue: 'Desbloqueie o Espaço Externo e leve a guilda para a conquista da Galáxia.',
        hint: 'Libere o Espaço Externo ao avançar no Chefe Mundial (Nv. 50/100) ou pela pesquisa M.E.G.',
        objectiveDescription: 'Desbloqueie o Espaço Externo (Galáxia).',
        targetModal: 'backrooms',
        actionLabel: 'Abrir Pesquisa M.E.G.',
        reward: { gold: 2500000, souls: 200 },
        checkCondition: (state) => Boolean(state?.outerSpaceUnlocked),
        calculateProgress: (state) => {
            const done = Boolean(state?.outerSpaceUnlocked);
            return {
                current: done ? 1 : 0,
                max: 1,
                label: done ? 'Espaço Externo Liberado!' : 'Aguardando Lançamento',
                percentage: done ? 100 : 0
            };
        }
    },
    {
        id: 'cap_19b_steel_fleet',
        act: 7,
        actTitle: STORY_ACT_TITLES[7],
        chapterNumber: 21,
        title: 'A Frota de Aço',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Comandante Estelar',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'happy',
        dialogueLines: [
            'As Placas de Aço da nossa Indústria agora servem para um propósito maior: construir naves de mineração.',
            'Cada setor conquistado na Galáxia fortalece todo o reino com bônus globais e eleva a qualidade da Forja Estelar.',
            'Construa 1 nave na Frota de Mineração ou conquiste 1 setor no Mapa Estelar!'
        ],
        dialogue: 'Use Placas de Aço para erguer sua Frota de Mineração ou conquiste seu primeiro setor galáctico.',
        hint: 'Abra a Galáxia, construa uma nave na aba Frota de Mineração ou conquiste um setor no Mapa Estelar.',
        objectiveDescription: 'Construa 1 nave na Frota de Mineração ou conquiste 1 setor na Galáxia.',
        targetModal: 'galaxy',
        actionLabel: 'Abrir Galáxia',
        reward: { gold: 3000000, souls: 250 },
        checkCondition: (state) =>
            Boolean(state) &&
            (getFleetShipsCount(state) >= 1 || getOwnedGalaxySectors(state) >= 1 || getVoidAscensions(state) >= 1),
        calculateProgress: (state) => {
            const done = Boolean(
                state && (getFleetShipsCount(state) >= 1 || getOwnedGalaxySectors(state) >= 1 || getVoidAscensions(state) >= 1)
            );
            return {
                current: done ? 1 : 0,
                max: 1,
                label: done ? 'Frota em Operação!' : '0 / 1 Nave ou Setor',
                percentage: done ? 100 : 0
            };
        }
    },
    {
        id: 'cap_19c_star_forge',
        act: 7,
        actTitle: STORY_ACT_TITLES[7],
        chapterNumber: 22,
        title: 'Fogo das Estrelas',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Comandante Estelar',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'happy',
        dialogueLines: [
            'Os minérios trazidos pela Frota não servem apenas para venda — na Forja Estelar eles viram Fragmentos Estelares.',
            'E quanto mais setores controlarmos, maior será a qualidade mínima de cada peça forjada.',
            'Reúna 5 Fragmentos Estelares ou forje 1 equipamento na Forja Estelar!'
        ],
        dialogue: 'Refine minérios espaciais em Fragmentos Estelares e forje uma arma ou armadura lendária.',
        hint: 'Abra a Forja Estelar (ou pelo atalho na Galáxia) para refinar minérios da frota e forjar seu item.',
        objectiveDescription: 'Reúna 5 Fragmentos Estelares ou forje 1 item na Forja Estelar.',
        targetModal: 'star_forge',
        actionLabel: 'Abrir Forja Estelar',
        reward: { gold: 3500000, souls: 300 },
        checkCondition: (state) =>
            Boolean(state) &&
            (getStarForgeUses(state) >= 1 || getStarFragments(state) >= 5 || getVoidAscensions(state) >= 1),
        calculateProgress: (state) => {
            if (!state) {
                return { current: 0, max: 5, label: '0 / 5 Fragmentos', percentage: 0 };
            }
            if (getStarForgeUses(state) >= 1 || getVoidAscensions(state) >= 1) {
                return { current: 5, max: 5, label: 'Forja Estelar Concluída!', percentage: 100 };
            }
            const frags = Math.min(5, getStarFragments(state));
            return { current: frags, max: 5, label: `${frags} / 5 Fragmentos`, percentage: toPct(frags, 5) };
        }
    },
    {
        id: 'cap_20_eternal_ascension',
        act: 7,
        actTitle: STORY_ACT_TITLES[7],
        chapterNumber: 23,
        title: 'A Coroa da Eternidade',
        npcName: 'Ella (Guia dos Aventureiros)',
        npcRole: 'Guia do Reino & Instrutora',
        npcImage: ariaGuideImg,
        npcAvatar: 'A',
        emotion: 'happy',
        autoShowCutscene: true,
        dialogueLines: [
            'Conquistamos a terra, os abismos e o céu. Agora resta a escolha mais antiga deste mundo: renascer mais forte.',
            'Cada Ascensão apaga o que é passageiro, mas grava o nosso poder para sempre nas estrelas.',
            'Realize 1 Ascensão Divina ou alcance o Andar 220 da Torre — e eu estarei aqui para guiar o próximo ciclo!'
        ],
        dialogue: 'Realize 1 Ascensão Divina ou alcance o Andar 220 da Torre para concluir a grande jornada e iniciar ciclos mais poderosos.',
        hint: 'Use Ascender no menu superior ou suba até o Andar 220 da Torre da Eternidade.',
        objectiveDescription: 'Realize 1 Ascensão Divina ou alcance o Andar 220 da Torre.',
        targetModal: 'tower',
        actionLabel: 'Subir a Torre',
        reward: { gold: 5000000, souls: 500, anomalyParts: 50 },
        checkCondition: (state) => Boolean(state) && (getVoidAscensions(state) >= 1 || getHighestFloor(state) >= 220),
        calculateProgress: (state) => {
            if (Boolean(state) && getVoidAscensions(state) >= 1) {
                return { current: 1, max: 1, label: 'Ascensão Concluída!', percentage: 100 };
            }
            const floor = Math.max(1, Math.min(220, Math.floor(getHighestFloor(state))));
            return { current: floor, max: 220, label: `Torre ${floor} / 220`, percentage: toPct(floor, 220) };
        }
    }
];

/**
 * Avança retroativamente os capítulos já cumpridos, mas para antes de qualquer
 * capítulo com cutscene obrigatória ainda não vista (`autoShowCutscene`) quando
 * `seenCutsceneIds` é fornecido — impedindo pular Atos inteiros.
 */
export const resolveStoryProgress = (
    currentIndex: number,
    state: any,
    chapters: ReadonlyArray<StoryChapter> = STORY_CHAPTERS,
    seenCutsceneIds?: ReadonlySet<string>
): { nextIndex: number; newlyCompleted: StoryChapter[] } => {
    const safeStart = Number.isFinite(currentIndex)
        ? Math.max(0, Math.min(chapters.length, Math.floor(currentIndex)))
        : 0;
    let cursor = safeStart;
    const newlyCompleted: StoryChapter[] = [];

    while (cursor < chapters.length) {
        const chapter = chapters[cursor];
        if (
            seenCutsceneIds &&
            cursor > safeStart &&
            chapter.autoShowCutscene &&
            !seenCutsceneIds.has(chapter.id)
        ) {
            break;
        }
        let done = false;
        try {
            done = Boolean(chapter.checkCondition(state));
        } catch {
            done = false;
        }
        if (!done) break;
        newlyCompleted.push(chapter);
        cursor += 1;
    }

    return { nextIndex: cursor, newlyCompleted };
};

/**
 * Hidratação defensiva para saves antigos ou parcialmente corrompidos.
 * Quando a lista de capítulos é fornecida, usa `currentChapterId` e o maior capítulo
 * concluído em `completedChapterIds` para evitar regressão se um capítulo novo for
 * inserido no meio da lista.
 */
export const hydrateStoryTutorialState = (
    saved: unknown,
    chaptersOrTotal: number | ReadonlyArray<StoryChapter> = STORY_CHAPTERS
): StoryTutorialState => {
    const chapters = Array.isArray(chaptersOrTotal)
        ? chaptersOrTotal
        : (typeof chaptersOrTotal === 'number' && chaptersOrTotal >= 0 && chaptersOrTotal <= STORY_CHAPTERS.length
            ? STORY_CHAPTERS.slice(0, chaptersOrTotal)
            : null);
    const totalChapters = Array.isArray(chaptersOrTotal)
        ? chaptersOrTotal.length
        : Math.max(0, typeof chaptersOrTotal === 'number' && Number.isFinite(chaptersOrTotal) ? Math.floor(chaptersOrTotal) : 0);

    if (!saved || typeof saved !== 'object') {
        return { ...INITIAL_STORY_TUTORIAL_STATE, seenCutsceneIds: [], completedChapterIds: [] };
    }
    const raw = saved as Record<string, unknown>;
    const rawIdx = typeof raw.currentChapterIndex === 'number' && Number.isFinite(raw.currentChapterIndex)
        ? Math.floor(raw.currentChapterIndex)
        : 0;
    const seenCutsceneIds = Array.isArray(raw.seenCutsceneIds)
        ? Array.from(new Set(raw.seenCutsceneIds.filter((id): id is string => typeof id === 'string')))
        : [];
    const completedChapterIds = Array.isArray(raw.completedChapterIds)
        ? Array.from(new Set(raw.completedChapterIds.filter((id): id is string => typeof id === 'string')))
        : [];

    let resolvedIndex = Math.max(0, Math.min(totalChapters, rawIdx));

    if (chapters && chapters.length > 0) {
        if (typeof raw.currentChapterId === 'string' && raw.currentChapterId.length > 0) {
            const idIdx = chapters.findIndex(ch => ch.id === raw.currentChapterId);
            if (idIdx >= 0) {
                resolvedIndex = idIdx;
            }
        }

        if (completedChapterIds.length > 0) {
            const completedSet = new Set(completedChapterIds);
            let highestCompletedIdx = -1;
            for (let i = 0; i < chapters.length; i++) {
                if (completedSet.has(chapters[i].id)) {
                    highestCompletedIdx = i;
                }
            }
            if (highestCompletedIdx >= 0) {
                resolvedIndex = Math.max(resolvedIndex, highestCompletedIdx + 1);
            }
        }
    }

    const currentChapterIndex = Math.max(0, Math.min(totalChapters, resolvedIndex));
    const currentChapterId = chapters && currentChapterIndex < chapters.length
        ? chapters[currentChapterIndex].id
        : null;

    return {
        currentChapterIndex,
        currentChapterId,
        seenCutsceneIds,
        completedChapterIds
    };
};
