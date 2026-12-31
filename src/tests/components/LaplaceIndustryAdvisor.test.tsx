import React, { type ComponentProps } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LaplaceIndustryAdvisor } from '../../components/industry/LaplaceIndustryAdvisor';
import { IndustryModal } from '../../components/modals/IndustryModal';
import type { LaplaceIndustrySnapshot } from '../../engine/laplaceIndustryAdvisor';

const baseSnapshot: LaplaceIndustrySnapshot = {
    backroomsFloor: 24,
    powerEfficiency: 1,
    powerConsumed: 50,
    nodesCount: 3,
    slowLines: 0,
    readyOrders: 0,
    activeResearch: 'automation_1',
    rocketPartsBuilt: 0,
    rocketsLaunched: 1,
    unlockedTechsCount: 5,
    hasActiveBreach: false,
};

describe('LaplaceIndustryAdvisor & IndustryModal integration (AAA)', () => {
    it('renders nothing when Laplace is not unlocked yet (backroomsFloor < 20)', () => {
        // Arrange & Act
        const { container } = render(
            <LaplaceIndustryAdvisor snapshot={{ ...baseSnapshot, backroomsFloor: 12 }} />
        );

        // Assert
        expect(container.firstChild).toBeNull();
    });

    it('renders Laplace portrait, plays voice cue on click, cycles tips, and collapses cleanly', () => {
        // Arrange
        const voicePlayer = {
            playCue: vi.fn(() => true),
            stop: vi.fn(),
        };

        // Act
        render(
            <LaplaceIndustryAdvisor
                snapshot={baseSnapshot}
                isSoundOn={true}
                voicePlayer={voicePlayer}
            />
        );

        const panel = screen.getByTestId('laplace-industry-advisor');
        const initialMessage = screen.getByTestId('laplace-industry-message').textContent;

        // Play voice directly
        fireEvent.click(screen.getByTestId('laplace-industry-voice'));
        expect(voicePlayer.playCue).toHaveBeenCalledWith('happy');

        // Cycle tip
        fireEvent.click(screen.getByTestId('laplace-industry-next-tip'));
        const nextMessage = screen.getByTestId('laplace-industry-message').textContent;

        // Collapse panel
        fireEvent.click(screen.getByTestId('laplace-industry-toggle'));

        // Assert
        expect(panel).toHaveAttribute('data-laplace-stage', 'director');
        expect(nextMessage).not.toBe(initialMessage);
        expect(screen.queryByTestId('laplace-industry-message')).toBeNull();
    });

    it('navigates to the power drawer when Laplace flags a power deficit inside IndustryModal', () => {
        // Arrange
        const voicePlayer = {
            playCue: vi.fn(() => true),
            stop: vi.fn(),
        };
        const industryState = {
            nodes: [{ id: 'n1', machineId: 'burner_miner', recipeId: 'mine_iron', count: 1, modules: [] }],
            inventory: {},
            metrics: { powerGenerated: 10, powerConsumed: 50, powerEfficiency: 0.2, flowPerSecond: {}, lineStatus: {} },
            unlockedTechs: [],
            activeResearch: null,
            researchProgress: {},
            rocketPartsBuilt: 0,
            rocketsLaunched: 0,
            addNode: vi.fn(),
            removeNode: vi.fn(),
            updateNode: vi.fn(),
            startResearch: vi.fn(),
            buildRocketPart: vi.fn(),
            launchRocket: vi.fn(() => false),
            setBeltTier: vi.fn(),
            setInserterTier: vi.fn(),
        } as unknown as ComponentProps<typeof IndustryModal>['industryState'];

        // Act
        render(
            <IndustryModal
                isOpen
                onClose={vi.fn()}
                industryState={industryState}
                gold={1000}
                buyMachine={vi.fn()}
                backroomsFloor={22}
                isSoundOn={false}
                laplaceVoicePlayer={voicePlayer}
            />
        );

        const advisor = screen.getByTestId('laplace-industry-advisor');
        const actionBtn = screen.getByTestId('laplace-industry-action');
        fireEvent.click(actionBtn);

        // Assert
        expect(advisor).toHaveAttribute('data-laplace-mood', 'serious');
        expect(screen.getByTestId('industry-power-drawer')).toBeInTheDocument();
        expect(screen.getByTestId('laplace-industry-voice')).toBeDisabled();
        expect(voicePlayer.playCue).not.toHaveBeenCalled();
    });

    it('auto-selects theme by floor and lets the player switch between all Laplace design themes', () => {
        // Arrange & Act
        render(
            <LaplaceIndustryAdvisor
                snapshot={{ ...baseSnapshot, backroomsFloor: 35 }}
                isSoundOn={false}
            />
        );

        const panel = screen.getByTestId('laplace-industry-advisor');
        const select = screen.getByTestId('laplace-industry-theme-select');

        // Assert auto Dieselpunk at floor 35
        expect(panel).toHaveAttribute('data-laplace-theme', 'dieselpunk');

        // Switch manually through themes
        fireEvent.change(select, { target: { value: 'retro_future' } });
        expect(panel).toHaveAttribute('data-laplace-theme', 'retro_future');

        fireEvent.change(select, { target: { value: 'modern' } });
        expect(panel).toHaveAttribute('data-laplace-theme', 'modern');

        fireEvent.change(select, { target: { value: 'cyberpunk' } });
        expect(panel).toHaveAttribute('data-laplace-theme', 'cyberpunk');

        fireEvent.change(select, { target: { value: 'solarpunk' } });
        expect(panel).toHaveAttribute('data-laplace-theme', 'solarpunk');
    });
});
