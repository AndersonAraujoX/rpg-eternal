import React from 'react';
import { Check, Lock } from 'lucide-react';
import entityImg from '../../assets/npc/mysterious_entity.webp';
import { MYSTERIOUS_ENTITY_NAME } from '../../engine/mysteriousEntity';
import {
    GALAXY_PROJECT_NAME, GALAXY_PROJECT_STAGES, LAST_PROJECT_STAGE, canCompleteStage, deliverOres, getStageLines, type ProjectInput
} from '../../engine/galaxyProject';

interface GalaxyProjectPanelProps extends ProjectInput {
    spaceOres: Readonly<Record<string, number>>;
    onDeliver: () => void;
    onComplete: () => void;
}

/** Projeto Final da Galáxia: as três etapas, o que falta em cada uma e a história que elas contam. */
export const GalaxyProjectPanel: React.FC<GalaxyProjectPanelProps> = ({ spaceOres, onDeliver, onComplete, ...input }) => {
    const { project } = input;
    const finished = project.stage >= LAST_PROJECT_STAGE;
    const told = GALAXY_PROJECT_STAGES[project.stage - 1];
    return (
        <div data-testid="galaxy-project" className="space-y-4 text-xs text-stone-300 tabular-nums">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-2xl font-bold text-stone-100">{GALAXY_PROJECT_NAME}</h3>
                <span>{project.stage} de {LAST_PROJECT_STAGE} etapas</span>
            </div>
            <p className={finished ? 'text-sm text-amber-400 font-bold' : ''}>
                {finished
                    ? 'O Farol está aceso e a Fronteira Cósmica está concluída. Os bônus valem para sempre.'
                    : 'O último projeto do reino. Cada etapa deixa um bônus permanente, que o Renascer não apaga.'}
            </p>

            {told && (
                <figure className="flex items-center gap-3 bg-stone-950 border border-stone-700 rounded p-3">
                    <img src={entityImg} alt="" className="w-14 h-14 rounded border border-stone-700 object-cover object-top shrink-0" />
                    <figcaption>
                        <div className="font-bold text-stone-100">{MYSTERIOUS_ENTITY_NAME}</div>
                        <p className="mt-1 leading-relaxed">“{told.entityLine}”</p>
                    </figcaption>
                </figure>
            )}

            <ol className="space-y-3">
                {GALAXY_PROJECT_STAGES.map(def => {
                    const done = project.stage >= def.stage;
                    const current = project.stage === def.stage - 1;
                    return (
                        <li key={def.stage} data-testid={`project-stage-${def.stage}`}
                            className={`border rounded p-4 space-y-3 ${current ? 'bg-stone-800 border-amber-600' : 'bg-stone-900 border-stone-700'}`}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className="text-sm font-bold text-stone-100">{def.stage}. {def.name}</h4>
                                {done ? <span className="flex items-center gap-1 text-emerald-400 font-bold"><Check size={14} aria-hidden /> Concluída</span>
                                    : !current && <span className="flex items-center gap-1 text-stone-400"><Lock size={12} aria-hidden /> Depois da etapa {def.stage - 1}</span>}
                            </div>
                            <p>Bônus: <b className={done ? 'text-emerald-400' : 'text-stone-100'}>{def.reward}</b></p>
                            {!done && (
                                <ul className="space-y-2">
                                    {getStageLines(def, input).map(line => (
                                        <li key={line.id}>
                                            <div className="flex justify-between gap-3">
                                                <span>{line.label}{current && line.oreId && !line.done ? ` (em estoque: ${Math.floor(spaceOres[line.oreId] ?? 0).toLocaleString('pt-BR')})` : ''}</span>
                                                <b className={line.done ? 'text-emerald-400' : 'text-stone-100'}>{line.current.toLocaleString('pt-BR')}/{line.required.toLocaleString('pt-BR')}</b>
                                            </div>
                                            <div className="w-full bg-stone-700 rounded h-1.5 mt-1">
                                                <div className={`h-1.5 rounded ${line.done ? 'bg-emerald-500' : 'bg-amber-600'}`} style={{ width: `${(line.current / line.required) * 100}%` }} />
                                            </div>
                                            {line.hint && !line.done && <p className="text-[11px] text-stone-400 mt-1">{line.hint}</p>}
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {current && (
                                <div className="flex flex-wrap gap-2">
                                    {def.ores && (
                                        <button onClick={onDeliver} disabled={!deliverOres(project, spaceOres)}
                                            className="px-3 py-2 rounded border border-stone-600 bg-stone-900 hover:bg-stone-700 text-stone-100 font-bold disabled:opacity-40 disabled:cursor-not-allowed">
                                            Entregar minérios
                                        </button>
                                    )}
                                    <button onClick={onComplete} disabled={!canCompleteStage(input)}
                                        className="px-3 py-2 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold disabled:opacity-40 disabled:cursor-not-allowed">
                                        {def.stage === LAST_PROJECT_STAGE ? 'Acender o Farol' : 'Concluir etapa'}
                                    </button>
                                </div>
                            )}
                        </li>
                    );
                })}
            </ol>
        </div>
    );
};
