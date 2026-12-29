import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GuildWarModal } from '../../components/modals/GuildWarModal';
import { initGuildWarMobaBattle } from '../../engine/guildWarMoba';
import { WEATHER_DATA, applyWarWeather } from '../../engine/weather';
import type { ClanAssault } from '../../engine/clanAssault';
import type { Guild, Territory } from '../../engine/types';

const land = (id: string, owner: Territory['owner'], x: number): Territory => ({
    id, name: `Terra ${id}`, description: '', owner, difficulty: 1000, level: 1, upgradeCost: 0, bonus: { type: 'gold', value: 0.1 }, coordinates: { x, y: 0 }
});
const territories = [land('a', 'player', -5), land('b', 'player', 0), land('c', 'Kael', 5)];
const assault: ClanAssault = { territoryId: 'b', clan: 'Kael', power: 1200, remainingMs: 60_000, reinforced: false };
const battle = initGuildWarMobaBattle(territories[1], [], [], 'Guilda', 1000, null, { clan: 'Kael', power: 1200, bonus: 0 });

const props = (extra = {}) => ({
    onClose: vi.fn(), territories, onStartMobaWar: vi.fn(), onDefendTerritory: vi.fn(), onUpgrade: vi.fn(), onAdvanceMap: vi.fn(), onReinforce: vi.fn(),
    partyPower: 1000, gold: 1e6, guild: { name: 'Guilda', members: 5, totalContribution: 1e6 } as unknown as Guild, clanAssault: assault, ...extra
});

describe('defesa na janela de guerra', () => {
    it('oferece lutar e leva à batalha', () => {
        const p = props();
        const { rerender } = render(<GuildWarModal {...p} />);
        fireEvent.click(screen.getByText('Defender agora'));
        expect(p.onDefendTerritory).toHaveBeenCalledTimes(1);
        rerender(<GuildWarModal {...p} mobaWarState={battle} />);
        expect(screen.getByText('Defesa: Terra b')).toBeTruthy();
        expect(screen.queryByTestId('clan-assault-banner')).toBeNull();
    });

    it('em outro cerco, avisa em vez de oferecer', () => {
        render(<GuildWarModal {...props()} mobaWarState={{ ...battle, mode: 'siege' }} />);
        expect(screen.queryByText('Defender agora')).toBeNull();
        expect(screen.getByText(/está em outra batalha/)).toBeTruthy();
    });

    it('mostra o resultado de quem acompanhou, e só até voltar ao mapa', () => {
        const ended = { ...battle, battleActive: false, winner: 'allied' as const };
        const p = props({ clanAssault: null });
        const { rerender, unmount } = render(<GuildWarModal {...p} mobaWarState={battle} />);
        rerender(<GuildWarModal {...p} mobaWarState={ended} />);
        expect(screen.getByText('VITÓRIA GLORIOSA!')).toBeTruthy();
        fireEvent.click(screen.getByText(/Retornar ao Mapa/));
        expect(screen.queryByText('VITÓRIA GLORIOSA!')).toBeNull();
        unmount();
        render(<GuildWarModal {...p} mobaWarState={ended} />);
        expect(screen.queryByText('VITÓRIA GLORIOSA!')).toBeNull();
    });
});

it('o clima muda só o prêmio que ele anuncia', () => {
    for (const [weather, { guildWarBonus: b }] of Object.entries(WEATHER_DATA)) {
        const result = applyWarWeather({ gold: 1000, guildXp: 1000 }, weather as keyof typeof WEATHER_DATA);
        expect(result.gold).toBe(Math.floor(1000 * (b.stat === 'gold' ? 1 + b.value : 1)));
        expect(result.guildXp).toBe(Math.floor(1000 * (b.stat === 'xp' ? 1 + b.value : 1)));
    }
});
