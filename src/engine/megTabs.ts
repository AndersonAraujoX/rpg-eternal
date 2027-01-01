/** O Terminal M.E.G. em 5 abas; cada aba reúne as áreas que se usam juntas. */
export type MegSection =
    | 'exploradores' | 'deepDive' | 'laplace'
    | 'entidades' | 'sitio19'
    | 'techTree' | 'marcos'
    | 'instabilidade' | 'noclip' | 'conquista'
    | 'contrabando';

export interface MegTab {
    id: 'squad' | 'containment' | 'research' | 'rifts' | 'contraband';
    label: string;
    sections: readonly MegSection[];
}

export const MEG_TABS: readonly MegTab[] = [
    { id: 'squad', label: 'Esquadrão & Laplace', sections: ['exploradores', 'deepDive', 'laplace'] },
    { id: 'containment', label: 'Contenção & Anomalias', sections: ['entidades', 'sitio19'] },
    { id: 'research', label: 'Tech Tree & Marcos', sections: ['techTree', 'marcos'] },
    { id: 'rifts', label: 'Fendas & Fortificações', sections: ['instabilidade', 'noclip', 'conquista'] },
    { id: 'contraband', label: 'Contrabando', sections: ['contrabando'] }
];

export const getMegTabOf = (section: MegSection): MegTab =>
    MEG_TABS.find(tab => tab.sections.includes(section)) ?? MEG_TABS[0];

export interface MegSectionStatus {
    label: string;
    /** Ausente quando o sistema não foi passado para a tela */
    hidden?: boolean;
    /** Motivo curto do bloqueio */
    locked?: string;
    alert?: boolean;
}

/** Ao abrir uma aba, uma emergência vem antes da área padrão. */
export const pickMegSection = (tab: MegTab, status: Record<MegSection, MegSectionStatus>): MegSection => {
    const open = tab.sections.filter(s => !status[s].hidden && !status[s].locked);
    return open.find(s => status[s].alert) ?? open[0] ?? tab.sections[0];
};
