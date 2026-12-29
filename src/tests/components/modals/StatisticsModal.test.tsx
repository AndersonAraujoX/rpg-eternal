import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StatisticsModal } from '../../../components/modals/StatisticsModal';
import { formatPlayTime } from '../../../utils';
import { INITIAL_GAME_STATS, INITIAL_HEROES } from '../../../engine/initialData';

const stats = { ...INITIAL_GAME_STATS, playTime: 7500, totalKills: 1234, bossKills: 12, highestRiftFloor: 7 };

describe('StatisticsModal', () => {
    it('mostra recordes, equipe e origem do dano em ordem', () => {
        render(
            <StatisticsModal
                isOpen onClose={vi.fn()} stats={stats} partyPower={2500} partyDps={300} recordBossLevel={42} towerRecord={40}
                team={[{ ...INITIAL_HEROES[0], level: 9, isDead: true }]} achievements={{ unlocked: 3, total: 20 }}
                powerBreakdown={{
                    shares: [{ id: 'pets', label: 'Pets', icon: 'x', share: 0.2 }, { id: 'base', label: 'Heróis', icon: 'x', share: 0.8 }],
                    penalties: [{ id: 'f', label: 'Fadiga', icon: 'x', mult: 0.7 }]
                }}
            />
        );
        const dialog = within(screen.getByRole('dialog', { name: 'Status' }));
        for (const text of ['2.5k', '300', 'Nv. 42', 'Andar 40', '1.2k', 'Andar 7', '3/20', '−30%', 'caído', '2h 5min de jogo']) {
            expect(dialog.getByText(text)).toBeTruthy();
        }
        const items = dialog.getAllByRole('listitem').map(li => li.textContent);
        expect(items).toEqual(['Heróis80%', 'Pets20%', 'Fadiga−30%']);
    });

    it('sem equipe nem medições explica o que fazer, e fecha pelo botão', () => {
        const onClose = vi.fn();
        render(<StatisticsModal isOpen onClose={onClose} stats={INITIAL_GAME_STATS} />);
        expect(screen.getByText('Nenhum herói em combate.')).toBeTruthy();
        expect(screen.getByText(/Coloque heróis em combate/)).toBeTruthy();
        expect(screen.getByRole('dialog').textContent).not.toMatch(/NaN|undefined/);
        fireEvent.click(screen.getByLabelText('Fechar'));
        expect(onClose).toHaveBeenCalledOnce();
    });

    it('formata o tempo com as duas maiores unidades', () => {
        expect([0, 59, 61, 7500, 90000, NaN].map(formatPlayTime)).toEqual(['0s', '59s', '1min 1s', '2h 5min', '1d 1h', '0s']);
    });
});
