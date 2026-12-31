import laplaceImg from '../assets/npc/laplace_meg.webp';
import laplaceHappyImg from '../assets/npc/laplace_meg_happy.webp';
import laplaceSeriousImg from '../assets/npc/laplace_meg_serious.webp';
import laplaceSurprisedImg from '../assets/npc/laplace_meg_surprised.webp';
import laplaceLeaderImg from '../assets/npc/laplace_meg_leader.webp';
import laplaceLeaderHappyImg from '../assets/npc/laplace_meg_leader_happy.webp';
import laplaceLeaderSeriousImg from '../assets/npc/laplace_meg_leader_serious.webp';
import laplaceLeaderSurprisedImg from '../assets/npc/laplace_meg_leader_surprised.webp';
import laplaceCutoutImg from '../assets/npc/laplace_meg_cutout.webp';
import laplaceHappyCutoutImg from '../assets/npc/laplace_meg_happy_cutout.webp';
import laplaceSurprisedCutoutImg from '../assets/npc/laplace_meg_surprised_cutout.webp';
import laplaceSteampunkImg from '../assets/npc/laplace_theme_steampunk.webp';
import laplaceDieselpunkImg from '../assets/npc/laplace_theme_dieselpunk.webp';
import laplaceRetroFutureImg from '../assets/npc/laplace_theme_retro_future.webp';
import laplaceModernImg from '../assets/npc/laplace_theme_modern.webp';
import laplaceCyberpunkImg from '../assets/npc/laplace_theme_cyberpunk.webp';
import laplaceMedievalImg from '../assets/npc/laplace_theme_medieval.webp';
import laplaceSolarpunkImg from '../assets/npc/laplace_theme_solarpunk.webp';
import laplaceNasapunkImg from '../assets/npc/laplace_theme_nasapunk.webp';
import laplaceCosmopunkImg from '../assets/npc/laplace_theme_cosmopunk.webp';
import type { LaplaceMood, LaplaceStage } from '../engine/megLaplace';
import type { LaplaceThemeId, LaplaceThemeSelection } from '../engine/laplaceTheme';

export const LAPLACE_SURVIVOR_PORTRAITS: Record<LaplaceMood, string> = {
    neutral: laplaceImg,
    happy: laplaceHappyImg,
    serious: laplaceSeriousImg,
    surprised: laplaceSurprisedImg,
};

export const LAPLACE_DIRECTOR_PORTRAITS: Record<LaplaceMood, string> = {
    neutral: laplaceLeaderImg,
    happy: laplaceLeaderHappyImg,
    serious: laplaceLeaderSeriousImg,
    surprised: laplaceLeaderSurprisedImg,
};

const VALID_MOODS = new Set<LaplaceMood>(['neutral', 'happy', 'serious', 'surprised']);

export const LAPLACE_DISCOVERY_CUTOUTS: Record<LaplaceMood, string> = {
    neutral: laplaceCutoutImg,
    happy: laplaceHappyCutoutImg,
    serious: laplaceCutoutImg,
    surprised: laplaceSurprisedCutoutImg,
};

export const LAPLACE_THEME_PORTRAITS: Record<LaplaceThemeId, string> = {
    steampunk: laplaceSteampunkImg,
    dieselpunk: laplaceDieselpunkImg,
    retro_future: laplaceRetroFutureImg,
    modern: laplaceModernImg,
    cyberpunk: laplaceCyberpunkImg,
    medieval: laplaceMedievalImg,
    solarpunk: laplaceSolarpunkImg,
    nasapunk: laplaceNasapunkImg,
    cosmopunk: laplaceCosmopunkImg,
};

export const getLaplacePortrait = (stage: LaplaceStage, mood?: LaplaceMood): string => {
    const safeMood: LaplaceMood = mood && VALID_MOODS.has(mood) ? mood : 'neutral';
    return stage === 'director'
        ? LAPLACE_DIRECTOR_PORTRAITS[safeMood]
        : LAPLACE_SURVIVOR_PORTRAITS[safeMood];
};

export const getLaplaceDiscoveryCutout = (mood?: LaplaceMood): string => {
    const safeMood: LaplaceMood = mood && VALID_MOODS.has(mood) ? mood : 'neutral';
    return LAPLACE_DISCOVERY_CUTOUTS[safeMood];
};

export const getLaplaceThemePortrait = (themeId?: LaplaceThemeId): string => {
    if (themeId && themeId in LAPLACE_THEME_PORTRAITS) {
        return LAPLACE_THEME_PORTRAITS[themeId];
    }
    return LAPLACE_THEME_PORTRAITS.steampunk;
};

export const resolveLaplaceDisplayPortrait = ({
    stage,
    mood,
    themeSelection,
    activeThemeId,
}: {
    stage: LaplaceStage;
    mood?: LaplaceMood;
    themeSelection: LaplaceThemeSelection;
    activeThemeId: LaplaceThemeId;
}): string => {
    if (themeSelection !== 'auto') {
        return getLaplaceThemePortrait(activeThemeId);
    }
    if (activeThemeId === 'steampunk') {
        return getLaplacePortrait(stage, mood);
    }
    return getLaplaceThemePortrait(activeThemeId);
};
