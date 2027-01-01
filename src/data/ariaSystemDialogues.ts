import type { AriaEmotion } from './ariaPortraits';
import { resolveAriaEra, type AriaEraId } from './ariaEras';
import { GALAXY_PROJECT_NAME, LAST_PROJECT_STAGE, type GalaxyProjectDefinition } from '../engine/galaxyProject';
import type { StoryChapter } from './storyTutorial';

export type AriaDialogueMode = 'story' | 'system';

export interface AriaDialogueScene {
    id: string;
    mode: AriaDialogueMode;
    title: string;
    subtitle?: string;
    badge?: string;
    era?: AriaEraId;
    emotion: AriaEmotion;
    lines: string[];
    objectiveDescription?: string;
    actionLabel?: string;
    targetModal?: string;
}

export interface SystemIntroEntry {
    systemId: string;
    title: string;
    emotion: AriaEmotion;
    lines: string[];
}

export const SYSTEM_INTRO_DIALOGUES: Record<string, SystemIntroEntry> = {
    town: {
        systemId: 'town',
        title: 'Vila dos Sobreviventes',
        emotion: 'happy',
        lines: [
            'Aqui está o coração da nossa vila! Comece erguendo a Prefeitura para reunir os moradores.',
            'Cada construção que levantarmos fortalece nossos heróis e abre novos caminhos.'
        ]
    },
    tower: {
        systemId: 'tower',
        title: 'Torre da Eternidade',
        emotion: 'surprised',
        lines: [
            'Esta é a Torre da Eternidade — nossa prova de build em Andares para desbloquear novas Eras!',
            'No Mundo Normal (Nível de Chefe), fazemos farm contínuo, história e recursos. Quando estiver forte, suba Andares aqui.'
        ]
    },
    tavern: {
        systemId: 'tavern',
        title: 'Taverna dos Sobreviventes',
        emotion: 'happy',
        lines: [
            'A Taverna é onde recrutamos aliados e preparamos banquetes para a jornada!',
            'Combinar heróis de classes e elementos complementares ativa sinergias poderosas.'
        ]
    },
    forge: {
        systemId: 'forge',
        title: 'Forja do Reino',
        emotion: 'neutral',
        lines: [
            'Aqui transformamos minérios em aço mais forte para toda a equipe.',
            'Aprimore os slots de armas e armaduras — o bônus vale para todos os seus heróis!'
        ]
    },
    market: {
        systemId: 'market',
        title: 'Mercado & Bolsa',
        emotion: 'neutral',
        lines: [
            'Os preços sobem e descem conforme a maré do reino. Fique de olho nas tendências!',
            'Vender excedentes durante um Boom multiplica nossos cofres rapidamente.'
        ]
    },
    industry: {
        systemId: 'industry',
        title: 'Era Industrial',
        emotion: 'surprised',
        lines: [
            'Máquinas, energia e automação! Aqui transformamos recursos brutos em poder constante.',
            'Mantenha o saldo de energia positivo para nada parar!'
        ]
    },
    backrooms: {
        systemId: 'backrooms',
        title: 'Terminal M.E.G. · Limiar',
        emotion: 'serious',
        lines: [
            'Alerta... estes corredores amarelos não aparecem em nenhum mapa conhecido.',
            'Mantenha Água de Amêndoa em estoque para proteger a sanidade dos exploradores!'
        ]
    },
    galaxy: {
        systemId: 'galaxy',
        title: 'Fronteira Galáctica',
        emotion: 'surprised',
        lines: [
            'Conseguimos alcançar as estrelas! Daqui despachamos frotas modulares para o espaço.',
            'Volte quando as missões concluírem para recolher recursos cósmicos raros.'
        ]
    },
    fishing: {
        systemId: 'fishing',
        title: 'Cais de Pesca',
        emotion: 'happy',
        lines: [
            'Um momento de calma perto da água. Os peixes daqui viram ótimos pratos na Taverna!',
            'Junte peixes com ervas do Jardim para cozinhar bônus poderosos.'
        ]
    },
    garden: {
        systemId: 'garden',
        title: 'Jardim Botânico',
        emotion: 'happy',
        lines: [
            'Nossas sementes crescem enquanto lutamos. Colha quando atingirem 100%!',
            'As ervas alimentam tanto a Alquimia quanto a Cozinha da Taverna.'
        ]
    },
    alchemy: {
        systemId: 'alchemy',
        title: 'Laboratório de Alquimia',
        emotion: 'neutral',
        lines: [
            'Poções, essências e sedativos — essenciais contra brechas e desafios longos!',
            'Combine ervas raras para destravar bônus permanentes.'
        ]
    },
    rifts: {
        systemId: 'rifts',
        title: 'Fendas Dimensionais',
        emotion: 'serious',
        lines: [
            'Cuidado: dentro das Fendas cada escolha cobra um preço.',
            'Mas as recompensas e relíquias que saem daqui mudam o rumo da nossa build!'
        ]
    },
    guild: {
        systemId: 'guild',
        title: 'Salão da Guilda',
        emotion: 'happy',
        lines: [
            'Juntos somos mais fortes! Aqui organizamos nossa guilda, doações e tecnologias.'
        ]
    },
    guild_war: {
        systemId: 'guild_war',
        title: 'Guerra de Territórios',
        emotion: 'serious',
        lines: [
            'A disputa por territórios começou! Proteja nossas fronteiras e avance com estratégia.'
        ]
    },
    relic_chamber: {
        systemId: 'relic_chamber',
        title: 'Câmara de Relíquias',
        emotion: 'surprised',
        lines: [
            'Artefatos antigos de poder imenso... algumas relíquias são amaldiçoadas, escolha bem!'
        ]
    },
    pet_space: {
        systemId: 'pet_space',
        title: 'Espaço Pet & Genética',
        emotion: 'happy',
        lines: [
            'Seus companheiros também lutam e trabalham na Vila e na Indústria!',
            'Você pode evoluí-los e combinar genes raros aqui.'
        ]
    },
    starlight: {
        systemId: 'starlight',
        title: 'Santuário da Luz Estelar',
        emotion: 'surprised',
        lines: [
            'Aqui automatizamos tarefas antigas para a vila crescer sem esforço repetitivo!'
        ]
    },
    prestige: {
        systemId: 'prestige',
        title: 'Árvore Eterna',
        emotion: 'neutral',
        lines: [
            'Recomeçar mais forte é o segredo das lendas. Invista suas melhorias permanentes aqui.'
        ]
    },
    arena: {
        systemId: 'arena',
        title: 'Arena de Duelos',
        emotion: 'happy',
        lines: [
            'Teste a força da sua equipe em duelos rápidos e prove o valor da nossa guilda!'
        ]
    },
    world_boss: {
        systemId: 'world_boss',
        title: 'Chefe Mundial',
        emotion: 'serious',
        lines: [
            'Alerta! Uma criatura colossal ameaça o reino inteiro. Prepare sua melhor formação!'
        ]
    },
    shop: {
        systemId: 'shop',
        title: 'Loja do Acampamento',
        emotion: 'neutral',
        lines: [
            'Use seu ouro com sabedoria em melhorias imediatas para acelerar o início.'
        ]
    },
    inventory: {
        systemId: 'inventory',
        title: 'Equipamentos & Inventário',
        emotion: 'neutral',
        lines: [
            'Equipe os melhores itens nos seus heróis — um único drop pode destravar o próximo chefe!'
        ]
    },
    runes: {
        systemId: 'runes',
        title: 'Altar de Runas',
        emotion: 'surprised',
        lines: [
            'Runas gravam poder elemental nos seus heróis. Combine conjuntos para efeitos extras!'
        ]
    }
};

const hasTownHall = (state: any): boolean => {
    const buildings = Array.isArray(state?.buildings) ? state.buildings : [];
    return buildings.some((b: any) => b && b.id === 'town_hall' && (b.level ?? 0) >= 1);
};

const hasReadyGardenPlot = (state: any): boolean => {
    const plots = Array.isArray(state?.gardenPlots) ? state.gardenPlots : [];
    return plots.some((p: any) => p && (p.growth ?? 0) >= 100);
};

const getHighestFloor = (state: any): number => {
    const floor = Number(state?.highestFloor ?? state?.tower?.maxFloor ?? state?.tower?.floor ?? 1);
    return Number.isFinite(floor) && floor > 0 ? floor : 1;
};

export const resolveSystemDialogue = (
    systemId: string,
    state: any,
    visitedSystems: ReadonlySet<string>,
    nowMs: number = Date.now()
): AriaDialogueScene | null => {
    if (!systemId || typeof systemId !== 'string') {
        return null;
    }

    const intro = SYSTEM_INTRO_DIALOGUES[systemId];
    if (!visitedSystems.has(systemId)) {
        if (!intro) return null;
        return {
            id: `intro_${systemId}`,
            mode: 'system',
            title: intro.title,
            badge: 'Novo Sistema',
            emotion: intro.emotion,
            lines: [...intro.lines]
        };
    }

    const safeState = state && typeof state === 'object' ? state : {};

    if (systemId === 'market') {
        const trendType = safeState.marketTrend?.type;
        if (trendType === 'boom' || trendType === 'bull') {
            return {
                id: 'ctx_market_boom',
                mode: 'system',
                title: 'Mercado em Alta!',
                badge: 'Dica de Sistema',
                emotion: 'happy',
                lines: ['O mercado está em alta! Ótimo momento para vender excedentes e reforçar nossos cofres.']
            };
        }
        if (trendType === 'crash') {
            return {
                id: 'ctx_market_crash',
                mode: 'system',
                title: 'Queda no Mercado',
                badge: 'Alerta',
                emotion: 'serious',
                lines: ['Cuidado! O mercado despencou — segure seus estoques até a poeira baixar.']
            };
        }
    }

    if (systemId === 'town' && !hasTownHall(safeState)) {
        return {
            id: 'ctx_town_no_hall',
            mode: 'system',
            title: 'Prefeitura Pendente',
            badge: 'Dica de Sistema',
            emotion: 'serious',
            lines: ['Ainda precisamos erguer a Prefeitura! Ela é o coração da vila e destrava os arquivos antigos.']
        };
    }

    if (systemId === 'garden' && hasReadyGardenPlot(safeState)) {
        return {
            id: 'ctx_garden_ready',
            mode: 'system',
            title: 'Colheita Pronta!',
            badge: 'Dica de Sistema',
            emotion: 'happy',
            lines: ['Suas ervas já estão prontas para colheita! Vamos recolher antes de plantar novas sementes.']
        };
    }

    if (systemId === 'backrooms') {
        const almondWater = Number(safeState.backroomsResources?.almondWater ?? 0);
        if (Number.isFinite(almondWater) && almondWater <= 1) {
            return {
                id: 'ctx_backrooms_low_water',
                mode: 'system',
                title: 'Sanidade em Risco',
                badge: 'Alerta',
                emotion: 'serious',
                lines: ['Atenção: estamos quase sem Água de Amêndoa! Sem ela os exploradores perdem sanidade rápido.']
            };
        }
    }

    if (systemId === 'galaxy') {
        const missionEndTime = Number(safeState.spaceship?.missionEndTime ?? 0);
        if (missionEndTime > 0 && nowMs >= missionEndTime) {
            return {
                id: 'ctx_galaxy_mission_done',
                mode: 'system',
                title: 'Frota Retornou!',
                badge: 'Dica de Sistema',
                emotion: 'happy',
                lines: ['Sua frota espacial concluiu a expedição! Recolha os espólios e envie a próxima missão.']
            };
        }
    }

    if (systemId === 'tower') {
        const bossLevel = Number(safeState.bossLevel ?? safeState.boss?.level ?? 1);
        if (bossLevel >= 1 && getHighestFloor(safeState) < 5) {
            return {
                id: 'ctx_tower_early',
                mode: 'system',
                title: 'Rumo ao Andar 5',
                badge: 'Dica de Sistema',
                emotion: 'neutral',
                lines: ['Cada andar acima traz mais ouro e runas. Alcance o Andar 5 para fortalecer nossa reconstrução!']
            };
        }
    }

    return null;
};

export const storyChapterToScene = (
    chapter: StoryChapter,
    totalChapters = 8
): AriaDialogueScene => {
    const lines = chapter.dialogueLines?.length
        ? chapter.dialogueLines
        : chapter.dialogue
            ? [chapter.dialogue]
            : [];
    const eraTheme = resolveAriaEra({ act: chapter.act });

    return {
        id: chapter.id,
        mode: 'story',
        title: chapter.title,
        subtitle: `${chapter.npcName} · ${eraTheme.roleTitle}`,
        badge: `${chapter.actTitle} · Cap. ${chapter.chapterNumber}/${totalChapters}`,
        era: eraTheme.id,
        emotion: chapter.emotion ?? 'neutral',
        lines,
        objectiveDescription: chapter.objectiveDescription,
        actionLabel: chapter.actionLabel,
        targetModal: chapter.targetModal
    };
};

/** A fala que fecha cada etapa do Farol da Singularidade. */
export const galaxyProjectToScene = (def: GalaxyProjectDefinition): AriaDialogueScene => ({
    id: `galaxy_project_${def.stage}`,
    mode: 'story',
    title: def.name,
    subtitle: GALAXY_PROJECT_NAME,
    badge: def.stage === LAST_PROJECT_STAGE ? 'Fronteira Cósmica concluída' : `Etapa ${def.stage} de ${LAST_PROJECT_STAGE}`,
    era: 'cosmic',
    emotion: def.stage === 2 ? 'surprised' : 'happy',
    lines: [...def.guideLines]
});
