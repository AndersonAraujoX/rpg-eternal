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
import laplaceSteampunkHappyImg from '../assets/npc/laplace_theme_steampunk_happy.webp';
import laplaceSteampunkSeriousImg from '../assets/npc/laplace_theme_steampunk_serious.webp';
import laplaceDieselpunkImg from '../assets/npc/laplace_theme_dieselpunk.webp';
import laplaceDieselpunkHappyImg from '../assets/npc/laplace_theme_dieselpunk_happy.webp';
import laplaceDieselpunkSeriousImg from '../assets/npc/laplace_theme_dieselpunk_serious.webp';
import laplaceRetroFutureImg from '../assets/npc/laplace_theme_retro_future.webp';
import laplaceRetroFutureHappyImg from '../assets/npc/laplace_theme_retro_future_happy.webp';
import laplaceRetroFutureSeriousImg from '../assets/npc/laplace_theme_retro_future_serious.webp';
import laplaceModernImg from '../assets/npc/laplace_theme_modern.webp';
import laplaceModernHappyImg from '../assets/npc/laplace_theme_modern_happy.webp';
import laplaceModernSeriousImg from '../assets/npc/laplace_theme_modern_serious.webp';
import laplaceCyberpunkImg from '../assets/npc/laplace_theme_cyberpunk.webp';
import laplaceCyberpunkHappyImg from '../assets/npc/laplace_theme_cyberpunk_happy.webp';
import laplaceCyberpunkSeriousImg from '../assets/npc/laplace_theme_cyberpunk_serious.webp';
import laplaceMedievalImg from '../assets/npc/laplace_theme_medieval.webp';
import laplaceMedievalHappyImg from '../assets/npc/laplace_theme_medieval_happy.webp';
import laplaceMedievalSeriousImg from '../assets/npc/laplace_theme_medieval_serious.webp';
import laplaceSolarpunkImg from '../assets/npc/laplace_theme_solarpunk.webp';
import laplaceSolarpunkHappyImg from '../assets/npc/laplace_theme_solarpunk_happy.webp';
import laplaceSolarpunkSeriousImg from '../assets/npc/laplace_theme_solarpunk_serious.webp';
import laplaceNasapunkImg from '../assets/npc/laplace_theme_nasapunk.webp';
import laplaceNasapunkHappyImg from '../assets/npc/laplace_theme_nasapunk_happy.webp';
import laplaceNasapunkSeriousImg from '../assets/npc/laplace_theme_nasapunk_serious.webp';
import laplaceCosmopunkImg from '../assets/npc/laplace_theme_cosmopunk.webp';
import laplaceCosmopunkHappyImg from '../assets/npc/laplace_theme_cosmopunk_happy.webp';
import laplaceCosmopunkSeriousImg from '../assets/npc/laplace_theme_cosmopunk_serious.webp';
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

export const LAPLACE_THEME_MOOD_PORTRAITS: Record<LaplaceThemeId, Record<LaplaceMood, string>> = {
    steampunk: {
        neutral: laplaceSteampunkImg,
        happy: laplaceSteampunkHappyImg,
        serious: laplaceSteampunkSeriousImg,
        surprised: laplaceSteampunkImg,
    },
    dieselpunk: {
        neutral: laplaceDieselpunkImg,
        happy: laplaceDieselpunkHappyImg,
        serious: laplaceDieselpunkSeriousImg,
        surprised: laplaceDieselpunkImg,
    },
    retro_future: {
        neutral: laplaceRetroFutureImg,
        happy: laplaceRetroFutureHappyImg,
        serious: laplaceRetroFutureSeriousImg,
        surprised: laplaceRetroFutureImg,
    },
    modern: {
        neutral: laplaceModernImg,
        happy: laplaceModernHappyImg,
        serious: laplaceModernSeriousImg,
        surprised: laplaceModernImg,
    },
    cyberpunk: {
        neutral: laplaceCyberpunkImg,
        happy: laplaceCyberpunkHappyImg,
        serious: laplaceCyberpunkSeriousImg,
        surprised: laplaceCyberpunkImg,
    },
    medieval: {
        neutral: laplaceMedievalImg,
        happy: laplaceMedievalHappyImg,
        serious: laplaceMedievalSeriousImg,
        surprised: laplaceMedievalImg,
    },
    solarpunk: {
        neutral: laplaceSolarpunkImg,
        happy: laplaceSolarpunkHappyImg,
        serious: laplaceSolarpunkSeriousImg,
        surprised: laplaceSolarpunkImg,
    },
    nasapunk: {
        neutral: laplaceNasapunkImg,
        happy: laplaceNasapunkHappyImg,
        serious: laplaceNasapunkSeriousImg,
        surprised: laplaceNasapunkImg,
    },
    cosmopunk: {
        neutral: laplaceCosmopunkImg,
        happy: laplaceCosmopunkHappyImg,
        serious: laplaceCosmopunkSeriousImg,
        surprised: laplaceCosmopunkImg,
    },
};

export const LAPLACE_THEME_PORTRAITS: Record<LaplaceThemeId, string> = {
    steampunk: LAPLACE_THEME_MOOD_PORTRAITS.steampunk.neutral,
    dieselpunk: LAPLACE_THEME_MOOD_PORTRAITS.dieselpunk.neutral,
    retro_future: LAPLACE_THEME_MOOD_PORTRAITS.retro_future.neutral,
    modern: LAPLACE_THEME_MOOD_PORTRAITS.modern.neutral,
    cyberpunk: LAPLACE_THEME_MOOD_PORTRAITS.cyberpunk.neutral,
    medieval: LAPLACE_THEME_MOOD_PORTRAITS.medieval.neutral,
    solarpunk: LAPLACE_THEME_MOOD_PORTRAITS.solarpunk.neutral,
    nasapunk: LAPLACE_THEME_MOOD_PORTRAITS.nasapunk.neutral,
    cosmopunk: LAPLACE_THEME_MOOD_PORTRAITS.cosmopunk.neutral,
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

export const getLaplaceThemePortrait = (themeId?: LaplaceThemeId, mood?: LaplaceMood): string => {
    const safeTheme: LaplaceThemeId =
        themeId && themeId in LAPLACE_THEME_MOOD_PORTRAITS ? themeId : 'steampunk';
    const safeMood: LaplaceMood = mood && VALID_MOODS.has(mood) ? mood : 'neutral';
    return LAPLACE_THEME_MOOD_PORTRAITS[safeTheme][safeMood];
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
        return getLaplaceThemePortrait(activeThemeId, mood);
    }
    if (activeThemeId === 'steampunk') {
        return getLaplacePortrait(stage, mood);
    }
    return getLaplaceThemePortrait(activeThemeId, mood);
};
