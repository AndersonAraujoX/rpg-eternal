import {
    Anchor, Atom, Axe, Beer, Biohazard, Bird, BookOpen, Bot, Brain, Building2, Castle, CircleDot, Clock, Coins, Compass, Crosshair, Crown,
    Dna, DoorOpen, Droplets, Factory, FlaskConical, Flag, Flame, Gem, Ghost, Gift, Hammer, Heart, Hexagon, Home, Landmark, Leaf, Map,
    Microscope, Milk, Moon, Orbit, Package, PawPrint, Pickaxe, Plane, RadioTower, Recycle, Rocket, Satellite, Save, Scroll, Settings, Shield, Skull, Snowflake, Soup,
    Sparkle, Sprout, Star, Sun, Swords, Target, Telescope, TrendingUp, Trophy, TriangleAlert, Users, Wind, Zap
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Os dados do jogo descrevem ícones de menu com emoji; a interface os exibe como ícones vetoriais. */
const ICONS: Record<string, LucideIcon> = {
    '⚔': Swords, '🗡': Swords, '🛡': Shield, '🏹': Target, '🎯': Target, '⚒': Hammer, '🔨': Hammer, '🛠': Hammer, '⛏': Pickaxe, '🪓': Axe,
    '🏰': Castle, '🏡': Home, '🏠': Home, '🏢': Building2, '🏛': Landmark, '🏟': Landmark, '🏭': Factory, '🗺': Map, '🧭': Compass,
    '🍻': Beer, '🍺': Beer, '🎒': Package, '📦': Package, '🎁': Gift, '🏺': Package, '📜': Scroll, '🚩': Flag,
    '🪙': Coins, '💰': Coins, '💎': Gem, '👑': Crown, '🏆': Trophy, '⭐': Star, '🌟': Star, '✨': Sparkle, '📈': TrendingUp,
    '⚓': Anchor, '🎣': Anchor, '🧪': FlaskConical, '⚗': FlaskConical, '🌿': Leaf, '🍃': Leaf, '🌱': Sprout, '💧': Droplets, '🌊': Droplets,
    '🔥': Flame, '❄': Snowflake, '☀': Sun, '🌙': Moon, '🌑': Moon, '🌪': Wind, '💨': Wind, '⚡': Zap, '⏳': Clock, '⏱': Clock, '⏰': Clock,
    '🧬': Dna, '🐾': PawPrint, '🦅': Bird, '❤': Heart, '💀': Skull, '☠': Skull, '👹': Skull, '👾': Skull, '🧠': Brain, '👁': CircleDot,
    '🪐': Orbit, '🌀': Orbit, '🌌': Orbit, '🔮': Hexagon, '🔭': Telescope, '🚀': Rocket, '🛸': Rocket, '🛰': Satellite, '⚛': Atom, '🚁': Plane,
    '🤖': Bot, '⚙': Settings, '👥': Users, '💥': Crosshair, '⚠': TriangleAlert, '🚨': TriangleAlert,
    '🔬': Microscope, '🚪': DoorOpen, '♻': Recycle, '💾': Save, '📡': RadioTower, '☣': Biohazard, '👻': Ghost, '📚': BookOpen, '🍲': Soup, '🥛': Milk
};

interface UiIconProps {
    glyph?: string;
    size?: number;
    className?: string;
}

export function UiIcon({ glyph, size = 16, className }: UiIconProps) {
    if (!glyph) return null;
    const Icon = ICONS[glyph.replace(/\uFE0F/g, '')];
    return Icon
        ? <Icon size={size} className={`flex-shrink-0 ${className ?? ''}`} aria-hidden />
        : <span className={className} aria-hidden>{glyph}</span>;
}
