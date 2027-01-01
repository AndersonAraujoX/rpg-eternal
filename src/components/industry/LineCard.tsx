import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Minus, Plus, Trash2 } from 'lucide-react';
import { INDUSTRY_ITEMS, RECIPES, getLineEffects, getNodeMachine, getPowerDraw, hasParts, type LineStatus, type MachineNode, type MachineParts, type Recipe } from '../../engine/industry';
import { describeLineStatus, formatLineRate, type LineFix } from '../../engine/industryDiagnosis';
import { getLineFlow } from '../../engine/industryZones';
import { FixButton } from './FixButton';
import { ItemBadge } from './ItemBadge';
import { PriceTag } from './PriceTag';

interface LineCardProps {
    node: MachineNode;
    status?: LineStatus;
    fix: LineFix | null;
    gold: number;
    inventory: Record<string, number>;
    expandPrice: number;
    /** Máquina ainda não liberada: dá para usar, mas não para ampliar */
    locked: boolean;
    recipes: readonly Recipe[];
    onFix: (fix: Exclude<LineFix, { kind: 'blocked' }>) => void;
    onExpand: () => void;
    onShrink: () => void;
    onRemove: () => void;
    onRecipe: (recipeId: string) => void;
    /** Módulos e nível, que só aparecem no cartão aberto */
    children?: React.ReactNode;
}

const describeCost = (price: number, parts: MachineParts = {}): string => [
    `${price.toLocaleString('pt-BR')}g`,
    ...Object.entries(parts).map(([id, amount]) => `${amount} ${INDUSTRY_ITEMS.find(i => i.id === id)?.name ?? id}`)
].join(' + ');

const ROUND_BUTTON = 'flex h-7 items-center justify-center gap-1 rounded border border-stone-600 bg-stone-800 px-2 text-[11px] font-bold text-stone-200 transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-40';

/** Uma linha de produção: fechada mostra só o essencial, aberta traz receita, módulos e nível. */
export const LineCard: React.FC<LineCardProps> = ({
    node, status, fix, gold, inventory, expandPrice, locked, recipes, onFix, onExpand, onShrink, onRemove, onRecipe, children
}) => {
    const [open, setOpen] = useState(false);
    const machine = getNodeMachine(node);
    const recipe = RECIPES.find(r => r.id === node.recipeId);
    if (!machine) return null;

    const product = INDUSTRY_ITEMS.find(i => recipe?.outputs[i.id]);
    const name = product?.name ?? machine.name;
    const rate = status?.rate ?? 0;
    const percent = Math.round(rate * 100);
    const slow = status?.reason === 'input' || status?.reason === 'power';
    const needsRecipe = !node.recipeId && machine.type !== 'lab';
    const flow = getLineFlow(node, rate);
    const draw = recipe ? getPowerDraw(recipe, machine) : 0;

    return (
        <div data-testid={`line-card-${node.id}`} className={`min-w-0 rounded border bg-stone-950 p-2.5 text-xs tabular-nums ${slow ? 'border-amber-600' : 'border-stone-700'}`}>
            <div className="flex items-start justify-between gap-2">
                <button type="button" aria-expanded={open} onClick={() => setOpen(v => !v)} className="flex min-w-0 flex-1 items-start gap-1 text-left">
                    {open ? <ChevronUp size={14} className="mt-0.5 shrink-0 text-stone-400" aria-hidden /> : <ChevronDown size={14} className="mt-0.5 shrink-0 text-stone-400" aria-hidden />}
                    <span className="min-w-0">
                        <span className="font-bold leading-tight text-stone-100">{name} ×{node.count.toLocaleString('pt-BR')}</span>
                        {product && <span className="block text-[11px] text-stone-400">{machine.name}</span>}
                    </span>
                </button>
                <div className="flex shrink-0 gap-1">
                    <button type="button" aria-label={`Retirar 1 máquina de ${name}`} title="Retira 1 máquina, sem devolver ouro" disabled={node.count <= 1} onClick={onShrink} className={ROUND_BUTTON}><Minus size={12} aria-hidden />1</button>
                    <button type="button" aria-label={`Mais 1 máquina de ${name} (${describeCost(expandPrice, machine.parts)})`} title={describeCost(expandPrice, machine.parts)} disabled={locked || gold < expandPrice || !hasParts(machine.parts, inventory)} onClick={onExpand} className={ROUND_BUTTON}><Plus size={12} aria-hidden />1</button>
                </div>
            </div>

            {recipe && (
                <div data-testid="line-flow" className="mt-1.5 flex flex-wrap items-center gap-1 text-[11px] text-stone-300">
                    {flow.inputs.map(({ itemId }) => <ItemBadge key={itemId} itemId={itemId} />)}
                    {flow.inputs.length > 0 && flow.outputs.length > 0 && <span className="text-stone-400" aria-hidden>→</span>}
                    {flow.outputs.map(({ itemId, perSecond }) => (
                        <span key={itemId} className="inline-flex items-center gap-1"><ItemBadge itemId={itemId} />{formatLineRate(perSecond)}</span>
                    ))}
                </div>
            )}

            {needsRecipe ? (
                <button type="button" onClick={() => setOpen(true)} className="mt-1.5 text-[11px] font-bold text-amber-400 underline underline-offset-2">Escolha uma receita</button>
            ) : status && (
                <div className="mt-1.5 flex items-center gap-2">
                    <div role="meter" aria-label={`Ritmo de ${name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-1.5 flex-1 overflow-hidden rounded bg-stone-800">
                        <div className={`h-full ${percent >= 100 ? 'bg-emerald-600' : percent > 0 ? 'bg-amber-500' : 'bg-red-600'}`} style={{ width: `${Math.max(percent, slow ? 3 : 0)}%` }} />
                    </div>
                    <span className={`w-9 text-right text-[11px] ${slow ? 'font-bold text-amber-400' : 'text-stone-400'}`}>{percent}%</span>
                </div>
            )}

            {slow && fix && fix.kind !== 'blocked' && <FixButton fix={fix} gold={gold} inventory={inventory} onFix={onFix} />}
            {slow && fix?.kind === 'blocked' && <p className="mt-1.5 text-[11px] text-stone-400">{fix.label}</p>}

            {open && (
                <div data-testid="line-details" className="mt-2 space-y-2 border-t border-stone-800 pt-2 text-[11px]">
                    {status && <p className={slow ? 'font-bold text-amber-400' : 'text-stone-300'}>{describeLineStatus(status)}</p>}
                    {machine.type !== 'lab' && (
                        <label className="block text-stone-400">Receita
                            <select value={node.recipeId} onChange={e => onRecipe(e.target.value)} className="mt-1 w-full rounded border border-stone-700 bg-stone-900 p-1 text-xs text-stone-200 outline-none focus:border-amber-600">
                                <option value="">Parado</option>
                                {recipes.map(r => <option key={r.id} value={r.id}>{r.name} ({r.time}s)</option>)}
                            </select>
                        </label>
                    )}
                    {recipe && (
                        <p className="text-stone-300">
                            {draw > 0 ? `Gasta ${Math.round(draw * node.count * getLineEffects(node).power)} MW no ritmo máximo.` : 'Não usa a rede elétrica.'}
                            {machine.cleaningPerSecond ? ` Tira ${machine.cleaningPerSecond * node.count} de fumaça por segundo.` : ''}
                        </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-stone-400">Mais uma máquina: <PriceTag price={expandPrice} parts={machine.parts} gold={gold} inventory={inventory} /></div>
                    {children}
                    <button type="button" onClick={onRemove} className="flex items-center gap-1 text-red-400 hover:text-red-300"><Trash2 size={12} aria-hidden /> Remover linha</button>
                </div>
            )}
        </div>
    );
};
