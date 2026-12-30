export type CombatModeId = 'world' | 'tower' | 'dungeon' | 'void';

export interface CombatModeInput {
    towerActive?: boolean;
    towerFloor?: number;
    bossLevel?: number;
    dungeonActive?: boolean;
    voidActive?: boolean;
}

export interface CombatModePresentation {
    mode: CombatModeId;
    modeName: string;
    roleSummary: string;
    progressLabel: string;
    headerBadge: string;
    tooltip: string;
}

const safePositiveFloorOrLevel = (value: unknown): number => {
    if (typeof value !== 'number' || !Number.isFinite(value)) return 1;
    return Math.max(1, Math.floor(value));
};

/**
 * Fonte única dos rótulos que diferenciam Mundo Normal (Chefe Nv.)
 * da Torre da Eternidade (Andar) e modos temporários.
 */
export const resolveCombatModePresentation = (
    input: CombatModeInput
): CombatModePresentation => {
    const towerFloor = safePositiveFloorOrLevel(input?.towerFloor);
    const bossLevel = safePositiveFloorOrLevel(input?.bossLevel);

    if (input?.towerActive) {
        return {
            mode: 'tower',
            modeName: 'Torre da Eternidade',
            roleSummary: 'Prova de build e desbloqueio de Eras',
            progressLabel: `Andar ${towerFloor}`,
            headerBadge: `Torre · Andar ${towerFloor}`,
            tooltip: `Torre da Eternidade (Andar ${towerFloor}): prova de build e desbloqueio de Eras.`,
        };
    }

    if (input?.voidActive) {
        return {
            mode: 'void',
            modeName: 'Dimensão do Vazio',
            roleSummary: 'Desafio temporário de Matéria do Vazio',
            progressLabel: `Chefe Nv. ${bossLevel}`,
            headerBadge: `Vazio · Chefe ${bossLevel}`,
            tooltip: `Dimensão do Vazio: desafio temporário para farmar Matéria do Vazio.`,
        };
    }

    if (input?.dungeonActive) {
        return {
            mode: 'dungeon',
            modeName: 'Masmorra (Cofre)',
            roleSummary: 'Exploração por tesouros e chaves',
            progressLabel: `Chefe Nv. ${bossLevel}`,
            headerBadge: `Masmorra · Chefe ${bossLevel}`,
            tooltip: `Masmorra (Cofre): exploração manual por tesouros, ouro e relíquias.`,
        };
    }

    return {
        mode: 'world',
        modeName: 'Mundo Normal',
        roleSummary: 'Farm contínuo, história e recursos',
        progressLabel: `Chefe Nv. ${bossLevel}`,
        headerBadge: `Mundo · Chefe ${bossLevel}`,
        tooltip: `Mundo Normal (Chefe Nv. ${bossLevel}): farm contínuo, história e recursos. Para liberar Eras, suba Andares na Torre.`,
    };
};
