import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GuildModal } from '../../components/modals/GuildModal';
import { createGuild } from '../../engine/guild';
import type { GameActions, Guild, Hero } from '../../engine/types';

const makeHero = (id: string, attack: number, assignment: Hero['assignment'] = 'none'): Hero => ({
    id,
    name: `Hero ${id}`,
    class: 'Warrior',
    emoji: '⚔️',
    unlocked: true,
    isDead: false,
    element: 'Fire',
    assignment,
    insanity: 0,
    level: 1,
    type: 'hero',
    stats: { hp: 100, maxHp: 100, mp: 10, maxMp: 10, attack, defense: 10, speed: 10, magic: 5 }
});

const setup = (
    guild: Guild | null,
    extraProps: Partial<React.ComponentProps<typeof GuildModal>> = {}
) => {
    const actions = {
        foundGuild: vi.fn(),
        renameGuild: vi.fn(),
        learnTechnique: vi.fn(),
        setChampionRole: vi.fn(),
        contributeGuild: vi.fn(),
        upgradeMonument: vi.fn(),
        startExpedition: vi.fn(),
        startGuildExpedition: vi.fn()
    };
    render(
        <GuildModal
            isOpen
            onClose={vi.fn()}
            guild={guild}
            gold={0}
            actions={actions as unknown as GameActions}
            {...extraProps}
        />
    );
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

    it('permite abrir a aba Expedições diretamente mesmo sem guilda e despachar patrulha de campo', () => {
        // Arrange
        const heroes = [makeHero('h1', 40), makeHero('h2', 90), makeHero('h3', 200, 'mine')];
        const actions = setup(null, { initialTab: 'expeditions', heroes });

        // Act
        expect(screen.getByText('Central de Expedições')).toBeInTheDocument();
        expect(screen.getByText('Patrulhas & Campo')).toBeInTheDocument();
        expect(screen.getAllByText(/Funde uma guilda para liberar expedições de guilda/i).length).toBeGreaterThan(0);

        const sendButtons = screen.getAllByRole('button', { name: 'Enviar Heróis' });
        fireEvent.click(sendButtons[0]);

        // Assert
        expect(actions.startExpedition).toHaveBeenCalledTimes(1);
        expect(actions.startExpedition.mock.calls[0][1]).toEqual(['h2', 'h1']);

        // Act: navigate back to guild overview via inline link
        fireEvent.click(screen.getAllByRole('button', { name: 'Ir para Sede' })[0]);
        expect(screen.getByRole('button', { name: 'Fundar guilda' })).toBeInTheDocument();
    });

    it('permite despachar expedição da guilda com bônus M.E.G. quando há guilda e heróis livres', () => {
        // Arrange
        const heroes = [makeHero('h1', 50), makeHero('h2', 120)];
        const actions = setup(createGuild('Os Corvos'), {
            heroes,
            guildExpeditionSpeedup: 0.20
        });

        // Act
        fireEvent.click(screen.getByRole('tab', { name: /Expedições/i }));
        expect(screen.getByText(/Bônus M\.E\.G\. ativo: -20% duração/i)).toBeInTheDocument();
        fireEvent.click(screen.getAllByRole('button', { name: 'Enviar Esquadrão da Guilda' })[0]);

        // Assert
        expect(actions.startGuildExpedition).toHaveBeenCalledTimes(1);
        expect(actions.startGuildExpedition.mock.calls[0][0].heroIds).toEqual(['h2', 'h1']);
    });

    it('exibe alerta inline e não chama ação quando não há heróis disponíveis', () => {
        // Arrange
        const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
        const heroes = [makeHero('h1', 50, 'combat')];
        const actions = setup(createGuild('Os Corvos'), { initialTab: 'expeditions', heroes });

        // Act
        fireEvent.click(screen.getAllByRole('button', { name: 'Enviar Heróis' })[0]);

        // Assert
        expect(screen.getByRole('alert')).toHaveTextContent(/Sem heróis disponíveis/i);
        expect(actions.startExpedition).not.toHaveBeenCalled();
        expect(alertSpy).not.toHaveBeenCalled();
        alertSpy.mockRestore();
    });
});
