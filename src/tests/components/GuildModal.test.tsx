import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GuildModal } from '../../components/modals/GuildModal';
import { createGuild } from '../../engine/guild';
import type { GameActions, Guild } from '../../engine/types';

const setup = (guild: Guild | null) => {
    const actions = { foundGuild: vi.fn(), renameGuild: vi.fn(), learnTechnique: vi.fn(), setChampionRole: vi.fn(), contributeGuild: vi.fn(), upgradeMonument: vi.fn() };
    render(<GuildModal isOpen onClose={vi.fn()} guild={guild} gold={0} actions={actions as unknown as GameActions} />);
    return actions;
};

describe('GuildModal', () => {
    it('funda a guilda com o nome escolhido', () => {
        const actions = setup(null);
        const button = screen.getByRole('button', { name: 'Fundar guilda' });
        expect(button).toBeDisabled();
        fireEvent.change(screen.getByLabelText('Nome da guilda'), { target: { value: 'Xang' } });
        expect(screen.getByText('Xang já é o nome de um clã rival.')).toBeInTheDocument();
        expect(button).toBeDisabled();
        fireEvent.change(screen.getByLabelText('Nome da guilda'), { target: { value: 'Os Corvos' } });
        fireEvent.click(button);
        expect(actions.foundGuild).toHaveBeenCalledWith('Os Corvos');
    });

    it('aprende técnicas de qualquer clã e mostra o que falta', () => {
        const actions = setup(createGuild('Os Corvos'));
        fireEvent.click(screen.getByRole('button', { name: 'Kael' }));
        fireEvent.click(screen.getByRole('button', { name: 'Aprender Arte do Saque' }));
        expect(actions.learnTechnique).toHaveBeenCalledWith('kael_loot');
        expect(screen.getByText(/Vença Kael mais 3 vezes/)).toBeInTheDocument();
    });

    it('mostra os campeões e troca a função', () => {
        const actions = setup({ ...createGuild('Os Corvos'), champions: [{ name: 'Rex', emoji: '⚔️', power: 5000, role: 'attack' }] });
        expect(screen.getByTestId('guild-champion-totals')).toHaveTextContent('+1,5% de ataque · +0% de defesa dos territórios · +0 de sucata por minuto');
        const group = within(screen.getByRole('group', { name: 'Função de Rex' }));
        expect(group.getByRole('button', { name: 'Ataque' })).toHaveAttribute('aria-pressed', 'true');
        fireEvent.click(group.getByRole('button', { name: 'Defesa' }));
        expect(actions.setChampionRole).toHaveBeenCalledWith('Rex', 'defense');
    });

    it('sem campeões, explica como conseguir', () => {
        setup(createGuild('Os Corvos'));
        expect(screen.getByText(/Vença lutadores na Arena/)).toBeInTheDocument();
    });

    it('mostra o objetivo da semana', () => {
        setup(createGuild('Os Corvos'));
        expect(screen.getByTestId('guild-weekly-reward')).toHaveTextContent('Prêmio: 1 ponto de técnica e 500 XP da guilda.');
        expect(screen.getAllByRole('progressbar')).toHaveLength(3);
        expect(screen.getByText('0/120 min')).toBeInTheDocument();
    });

    it('muda o nome', () => {
        const actions = setup(createGuild('Os Corvos'));
        fireEvent.click(screen.getByRole('button', { name: 'Mudar nome' }));
        fireEvent.change(screen.getByLabelText('Nome da guilda'), { target: { value: 'Lobos' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect(actions.renameGuild).toHaveBeenCalledWith('Lobos');
    });
});
