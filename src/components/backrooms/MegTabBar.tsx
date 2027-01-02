import React from 'react';
import { Lock } from 'lucide-react';
import { MEG_TABS, getMegTabOf, pickMegSection, type MegSection, type MegSectionStatus } from '../../engine/megTabs';

interface MegTabBarProps {
    section: MegSection;
    status: Record<MegSection, MegSectionStatus>;
    onSelect: (section: MegSection) => void;
}

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300';

const AlertDot = () => <span className="w-2 h-2 rounded-full bg-red-500" role="img" aria-label="Precisa de atenção" />;

export const MegTabBar: React.FC<MegTabBarProps> = ({ section, status, onSelect }) => {
    const activeTab = getMegTabOf(section);
    // Aba sem nenhuma área liberada não aparece
    const visible = MEG_TABS.filter(tab => tab.sections.some(s => !status[s].hidden && !status[s].locked));

    return (
        <nav aria-label="Áreas do Terminal M.E.G." className="flex flex-wrap gap-1.5">
            {visible.map((tab, i) => {
                const isActive = tab.id === activeTab.id;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        data-testid={`meg-tab-${tab.id}`}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => { if (!isActive) onSelect(pickMegSection(tab, status)); }}
                        className={`px-3 py-1.5 rounded border text-xs font-bold flex items-center gap-1.5 transition-colors ${FOCUS} ${isActive
                            ? 'bg-amber-600 text-stone-950 border-amber-500'
                            : 'bg-stone-900 text-stone-200 border-stone-700 hover:border-stone-500'}`}
                    >
                        {i + 1}. {tab.label}
                        {!isActive && tab.sections.some(s => status[s].alert) && <AlertDot />}
                    </button>
                );
            })}
        </nav>
    );
};

/** Áreas da aba aberta; some quando a aba tem uma só. */
export const MegSectionBar: React.FC<MegTabBarProps> = ({ section, status, onSelect }) => {
    const sections = getMegTabOf(section).sections.filter(s => !status[s].hidden);
    if (sections.length < 2) return null;

    return (
        <div role="group" aria-label={getMegTabOf(section).label} className="flex flex-wrap gap-x-4 gap-y-1 px-3 md:px-4 bg-stone-900 border-b border-stone-700 shrink-0">
            {sections.map(id => {
                const { label, locked, alert } = status[id];
                const isActive = id === section;
                return (
                    <button
                        key={id}
                        type="button"
                        data-testid={`meg-section-${id}`}
                        aria-pressed={isActive}
                        disabled={Boolean(locked)}
                        onClick={() => onSelect(id)}
                        className={`py-2 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors disabled:cursor-not-allowed disabled:text-stone-500 ${FOCUS} ${isActive
                            ? 'border-amber-600 text-stone-100'
                            : 'border-transparent text-stone-400 enabled:hover:text-stone-100'}`}
                    >
                        {locked && <Lock size={12} aria-hidden />}
                        {label}{locked ? ` (${locked})` : ''}
                        {alert && <AlertDot />}
                    </button>
                );
            })}
        </div>
    );
};
