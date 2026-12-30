import React, { useEffect, useState } from 'react';
import ariaGuideImg from '../../assets/npc/aria_guide.webp';
import { type AriaEmotion } from '../../data/ariaPortraits';
import { ARIA_ERAS, getAriaEraPortraitFrame, type AriaEraId } from '../../data/ariaEras';

export type AriaPortraitSize = 'sm' | 'md' | 'lg' | 'xl';
export type AriaPortraitShape = 'circle' | 'frame';

export interface AriaPortraitProps {
    isSpeaking?: boolean;
    mouthOpen?: boolean;
    emotion?: AriaEmotion;
    era?: AriaEraId;
    size?: AriaPortraitSize;
    shape?: AriaPortraitShape;
    showAudioBars?: boolean;
    customImage?: string;
    alt?: string;
    fallbackAvatar?: string;
    className?: string;
}

const SIZE_CLASSES: Record<AriaPortraitSize, string> = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-20 h-20 sm:w-24 sm:h-24',
    xl: 'w-24 h-24 sm:w-28 sm:h-28'
};

const FALLBACK_TEXT_CLASSES: Record<AriaPortraitSize, string> = {
    sm: 'text-xs',
    md: 'text-lg',
    lg: 'text-2xl',
    xl: 'text-3xl'
};

export const AriaPortrait: React.FC<AriaPortraitProps> = ({
    isSpeaking = false,
    mouthOpen,
    emotion = 'neutral',
    era,
    size = 'md',
    shape = 'circle',
    showAudioBars = true,
    customImage,
    alt = 'Ella',
    fallbackAvatar = 'A',
    className = ''
}) => {
    const [imgError, setImgError] = useState(false);
    const [internalMouthOpen, setInternalMouthOpen] = useState(false);

    useEffect(() => {
        if (!isSpeaking || mouthOpen !== undefined) {
            setInternalMouthOpen(false);
            return;
        }
        const id = setInterval(() => {
            setInternalMouthOpen(prev => !prev);
        }, 140);
        return () => clearInterval(id);
    }, [isSpeaking, mouthOpen]);

    const effectiveMouthOpen = Boolean(isSpeaking && (mouthOpen !== undefined ? mouthOpen : internalMouthOpen));
    const useCustom = Boolean(customImage && customImage !== ariaGuideImg);
    const src = useCustom
        ? customImage!
        : getAriaEraPortraitFrame(era, emotion, effectiveMouthOpen);

    useEffect(() => {
        setImgError(false);
    }, [src]);

    const eraBorder = era ? ARIA_ERAS[era].portraitBorderClass : '';
    const shapeClasses = shape === 'frame'
        ? `rounded border-2 ${eraBorder || 'border-amber-500 ring-1 ring-amber-900/70'}`
        : `rounded-full border-2 ${eraBorder || 'border-amber-600'}`;

    return (
        <div
            data-testid="aria-portrait"
            data-speaking={String(Boolean(isSpeaking))}
            data-emotion={emotion}
            data-era={era ?? 'guild'}
            data-mouth={effectiveMouthOpen ? 'open' : 'closed'}
            className={`relative flex-shrink-0 ${SIZE_CLASSES[size]} ${className}`}
        >
            <div
                className={`w-full h-full overflow-hidden bg-stone-950 flex items-center justify-center ${shapeClasses} ${
                    isSpeaking ? 'aria-portrait-talking' : ''
                }`}
            >
                {!imgError ? (
                    <img
                        src={src}
                        alt={alt}
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover object-top select-none"
                    />
                ) : (
                    <span className={`font-bold text-amber-300 ${FALLBACK_TEXT_CLASSES[size]}`}>
                        {fallbackAvatar}
                    </span>
                )}
            </div>

            {isSpeaking && showAudioBars && (
                <div
                    data-testid="aria-retro-eq"
                    aria-hidden="true"
                    className="absolute -bottom-1 -right-1 flex items-end gap-[2px] bg-stone-950 border border-amber-500 rounded-sm px-1 py-[3px] h-4"
                >
                    <span className="aria-retro-eq-bar w-[2px] h-full bg-amber-400" />
                    <span className="aria-retro-eq-bar w-[2px] h-full bg-amber-400" />
                    <span className="aria-retro-eq-bar w-[2px] h-full bg-amber-400" />
                    <span className="aria-retro-eq-bar w-[2px] h-full bg-amber-400" />
                </div>
            )}
        </div>
    );
};
