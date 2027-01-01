import React from 'react';
import { ArrowRight, CheckCircle2, Compass, Landmark, PackageCheck } from 'lucide-react';
import {
    ERA_PROJECTS, ERA_SPEED_BONUS, BASE_ERA_NAME, getAdvanceBlock, getEraTitle, getNextProject, getQuotaLines,
    type EraState, type IndustryEra
} from '../../engine/industryEras';
import { INDUSTRY_ITEMS } from '../../engine/industry';
import { getEraPerkTexts } from '../../engine/factoryBonuses';
import { describeBlueprint } from '../../engine/industryMachines';
import { ItemBadge } from './ItemBadge';

interface EraProjectPanelProps {
    factory: EraState;
    /** Era mais alta cuja planta a M.E.G. já trouxe */
    blueprintEra: IndustryEra;
    /** Saldo por segundo de cada item, já na velocidade real da fábrica */
    flowPerSecond: Record<string, number>;
    onDeliver: () => void;
    onAdvance: () => void;
}

const amount = (value: number): string => value.toLocaleString('pt-BR');

/** O projeto da próxima era: o que entregar, quanto falta e o botão que a constrói. */
export const EraProjectPanel: React.FC<EraProjectPanelProps> = ({ factory, blueprintEra, flowPerSecond, onDeliver, onAdvance }) => {
    const era = factory.era ?? 0;
    const project = getNextProject(era);
    const steps = [BASE_ERA_NAME, ...ERA_PROJECTS.map(p => p.name)];
    const track = (
        <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px]" aria-label="Eras da fábrica">
            {steps.map((name, index) => (
                <li key={name} aria-current={index === era ? 'step' : undefined} className={`flex items-center gap-1.5 ${index === era ? 'font-bold text-amber-500' : index < era ? 'text-stone-200' : 'text-stone-400'}`}>
                    {index > 0 && <ArrowRight size={10} className="text-stone-500" aria-hidden />}{name}
                </li>
            ))}
        </ol>
    );

    if (!project) {
        return (
            <section data-testid="era-project" className="flex flex-wrap items-center justify-between gap-2 rounded border border-stone-700 bg-stone-900 px-4 py-3 text-xs">
                <span className="flex items-center gap-2 font-bold text-stone-200"><Landmark size={15} aria-hidden /> Todas as eras foram construídas</span>
                {track}
            </section>
        );
    }

    const lines = getQuotaLines(factory, flowPerSecond);
    const block = getAdvanceBlock(factory, blueprintEra);
    const hasBlueprint = blueprintEra >= project.era;
    const canDeliver = lines.some(line => line.ready > 0);

    return (
        <section data-testid="era-project" className="space-y-3 rounded border border-stone-700 bg-stone-900 p-4 text-xs tabular-nums">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-bold text-stone-200"><Landmark size={15} aria-hidden /> Projeto: {project.title}</h3>
                {track}
            </div>

            <ul className="divide-y divide-stone-800 border-y border-stone-800">
                {lines.map(({ itemId, required, delivered, ready, eta }) => {
                    const name = INDUSTRY_ITEMS.find(i => i.id === itemId)?.name ?? itemId;
                    const full = delivered >= required;
                    return (
                        <li key={itemId} data-testid={`quota-${itemId}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1.5fr)_minmax(0,1.3fr)]">
                            <span className="flex min-w-0 items-center gap-2"><ItemBadge itemId={itemId} /><span className="text-stone-200" aria-hidden>{name}</span></span>
                            <span className="text-right text-stone-100 sm:hidden">{amount(delivered)} / {amount(required)}</span>
                            <span className="col-span-2 flex items-center gap-2 sm:col-span-1">
                                <span role="meter" aria-label={`Entrega de ${name}`} aria-valuemin={0} aria-valuemax={required} aria-valuenow={delivered} className="relative h-2 flex-1 overflow-hidden rounded bg-stone-950">
                                    <span className="absolute inset-y-0 left-0 bg-stone-600" style={{ width: `${((delivered + ready) / required) * 100}%` }} aria-hidden />
                                    <span className={`absolute inset-y-0 left-0 ${full ? 'bg-emerald-600' : 'bg-amber-600'}`} style={{ width: `${(delivered / required) * 100}%` }} aria-hidden />
                                </span>
                                <span className="hidden w-20 text-right text-stone-100 sm:block">{amount(delivered)} / {amount(required)}</span>
                            </span>
                            <span className={`col-span-2 text-[11px] sm:col-span-1 sm:text-right ${full ? 'text-emerald-400' : eta.status === 'stopped' ? 'text-amber-400' : 'text-stone-300'}`}>
                                {full ? 'Entregue' : eta.status === 'done' ? 'Pronto no estoque' : eta.text}
                            </span>
                        </li>
                    );
                })}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className={`flex min-w-0 flex-1 basis-60 items-start gap-1.5 text-[11px] ${hasBlueprint ? 'text-stone-300' : 'text-amber-400'}`}>
                    {hasBlueprint ? <CheckCircle2 size={13} className="mt-px shrink-0 text-emerald-400" aria-hidden /> : <Compass size={13} className="mt-px shrink-0" aria-hidden />}
                    {hasBlueprint ? 'A M.E.G. já trouxe a planta desta era.' : `Falta a planta. ${describeBlueprint(project)}. As entregas já contam.`}
                </p>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button" data-testid="era-deliver" onClick={onDeliver} disabled={!canDeliver}
                        className="flex items-center gap-1.5 rounded border border-stone-600 bg-stone-800 px-3 py-1.5 text-[11px] font-bold text-stone-100 transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <PackageCheck size={13} aria-hidden /> Entregar do estoque
                    </button>
                    <button
                        type="button" data-testid="era-advance" onClick={onAdvance} disabled={block !== null}
                        className="flex items-center gap-1.5 rounded bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-stone-950 transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-400"
                    >
                        <ArrowRight size={13} aria-hidden /> Avançar para {getEraTitle(project.era)}
                    </button>
                </div>
            </div>

            <p className="text-[11px] leading-snug text-stone-400">
                Abre {project.unlocks.join(', ')}. {project.era === 4 ? 'A fábrica inteira fica' : 'O que você já fabrica fica'} {Math.round(ERA_SPEED_BONUS * 100)}% mais rápido. Também traz: {getEraPerkTexts(project.era).join('; ')}
            </p>
        </section>
    );
};
