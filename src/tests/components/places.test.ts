import { describe, expect, it } from 'vitest';
import { HERO_CRESTS } from '../../data/heroCrests';
import { UiIcon } from '../../components/common/UiIcon';
import { render } from '@testing-library/react';
import { createElement } from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(process.cwd(), 'src/styles/places.css'), 'utf8');

const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb.map(value => {
        const c = value / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: number[], b: number[]) => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
};

const palette = (place: string) => {
    const block = css.match(new RegExp(`\\[data-place='${place}'\\] \\{([^}]*--stone-950[^}]*)\\}`))?.[1] ?? '';
    return Object.fromEntries(
        [...block.matchAll(/--((?:stone|amber)-\d+): ([\d ]+);/g)].map(([, name, value]) => [name, value.split(' ').map(Number)])
    );
};

describe('materiais de cada lugar', () => {
    it.each(['town', 'meg', 'industry', 'eternity', 'war', 'book', 'armory', 'wilds'])('%s mantém o texto legível (WCAG AA)', place => {
        const colors = palette(place);
        expect(Object.keys(colors)).toHaveLength(13);
        for (const surface of ['stone-950', 'stone-900', 'stone-800']) {
            expect(contrast(colors['stone-400'], colors[surface])).toBeGreaterThanOrEqual(4.5);
        }
        expect(contrast(colors['stone-950'], colors['amber-600'])).toBeGreaterThanOrEqual(4.5);
    });
});

describe('brasões dos heróis', () => {
    it('desenha todos como ícone, sem emoji', () => {
        for (const { glyph } of HERO_CRESTS) {
            const { container, unmount } = render(createElement(UiIcon, { glyph }));
            expect(container.querySelector('svg')).not.toBeNull();
            unmount();
        }
    });
});
