import React from 'react';
import { Atom, Cog, Cpu, FlaskConical, Pickaxe, Rocket, type LucideIcon } from 'lucide-react';
import { INDUSTRY_ITEMS, type IndustryItem } from '../../engine/industry';
import { getItemTag } from '../../engine/itemTags';

const CATEGORY_ICONS: Record<NonNullable<IndustryItem['category']>, LucideIcon> = {
    raw: Pickaxe,
    intermediate: Cog,
    advanced: Atom,
    science: FlaskConical,
    module: Cpu,
    endgame: Rocket
};

interface ItemBadgeProps {
    itemId: string;
    /** Acrescenta o ícone da categoria */
    withIcon?: boolean;
}

/** Etiqueta técnica do item; o nome completo fica na dica e para leitores de tela. */
export const ItemBadge: React.FC<ItemBadgeProps> = ({ itemId, withIcon = false }) => {
    const item = INDUSTRY_ITEMS.find(i => i.id === itemId);
    const name = item?.name ?? itemId;
    const Icon = withIcon ? CATEGORY_ICONS[item?.category ?? 'intermediate'] : null;
    return (
        <span title={name} className="inline-flex shrink-0 items-center gap-1 rounded border border-stone-600 bg-stone-900 px-1 text-[10px] font-bold leading-4 text-stone-200">
            {Icon && <Icon size={10} className="text-stone-400" aria-hidden />}
            <span aria-hidden>{getItemTag(itemId, name)}</span>
            <span className="sr-only">{name}</span>
        </span>
    );
};
