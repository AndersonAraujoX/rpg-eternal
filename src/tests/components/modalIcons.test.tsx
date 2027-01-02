import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HeroDetailModal } from '../../components/modals/HeroDetailModal';
import { PetSpaceModal } from '../../components/modals/PetSpaceModal';
import { RuneModal } from '../../components/modals/RuneModal';
import { INITIAL_HEROES, INITIAL_PETS } from '../../engine/initialData';
import type { GameActions, Rune } from '../../engine/types';

const EMOJI = /\p{Extended_Pictographic}/u;
const RUNES: Rune[] = ['⚔️', '🛡️', '💚', '⚡', '🩸', undefined].map((emoji, i) => ({ id: `r${i}`, name: `Runa ${i}`, stat: 'attack', value: 1, rarity: 'rare', emoji }));
const actions = {} as GameActions;

describe('ícones dos modais', () => {
    it('as runas usam ícones, inclusive as sem símbolo gravado', () => {
        const { container } = render(<RuneModal isOpen onClose={vi.fn()} items={[]} resources={{ mithril: 0 } as never} souls={0} actions={actions} runes={RUNES} />);

        expect(container.textContent).toContain('Runa 5');
        expect(container.textContent).not.toMatch(EMOJI);
    });

    it('o detalhe do herói mostra elemento e vínculos sem emoji', () => {
        const [hero, other] = INITIAL_HEROES;
        for (const element of ['light', 'dark', 'neutral'] as const) {
            const { container, unmount } = render(
                <HeroDetailModal isOpen onClose={vi.fn()} hero={{ ...hero, element }} heroes={[hero, other]} actions={actions}
                    heroBonds={{ [`${hero.id}-${other.id}`]: { xp: 10, level: 1, type: 'comrades' } }} />
            );
            expect(container.textContent).toContain('Camaradas');
            expect(container.textContent).not.toMatch(EMOJI);
            unmount();
        }
    });

    it('mascote sem símbolo usa a pata em ícone', () => {
        const pet = { ...INITIAL_PETS[0], emoji: '' };
        const { container } = render(<PetSpaceModal isOpen onClose={vi.fn()} pets={[pet]} gold={0} souls={0} onFeedGold={vi.fn()} onFeedSouls={vi.fn()} onAssignPet={vi.fn()} onBreed={vi.fn()} />);

        expect(container.textContent).toContain(pet.name);
        expect(container.textContent).not.toMatch(EMOJI);
    });
});
