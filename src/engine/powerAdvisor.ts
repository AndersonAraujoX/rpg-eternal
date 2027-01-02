import { CLASS_TALENTS } from '../data/masteryData';
import { PRESTIGE_NODES, getPrestigeNodeCost } from '../data/prestige.constants';
import { ARSENAL_LINES, getArsenalEffects, getArsenalPower, type ArsenalState } from './arsenal';
import { getBaseClass, getDamageStat } from './classes';
import { FORGE_BASE_SUCCESS, FORGE_RECIPES, getForgeCost, type ForgeMaterial } from './permanentBonuses';
import type { PowerTabId } from './powerHub';
import { CHAMBER_RELICS } from './relics';
import { planTalentPurchase } from './soulTalents';
import type { CursedRelic } from './cursedRelics';
import type { ChamberRelic, ClassMastery, Hero, Item, Rune, Talent } from './types';

/** Tela que o botão da recomendação abre: uma aba do hub ou uma tela de fora dele */
export type PowerDestination = PowerTabId | 'arsenal' | 'synergy_protocols' | 'prestige' | 'shop';

export type PowerSourceId =
    | 'relics' | 'cursed_relics' | 'arsenal' | 'protocols' | 'forge' | 'runes'
    | 'resonance' | 'mastery' | 'eternal_tree' | 'soul_talents';

export interface PowerRecommendation {
    id: PowerSourceId;
    title: string;
    reason: string;
    estimatedImpactLabel: string;
    targetDestination: PowerDestination;
    /** Ganho estimado, só para ordenar */
    priority: number;
}

type Maybe<T> = T | null | undefined;

/** Retrato do save. Tudo é opcional: o que faltar ou vier inválido conta como "não tem". */
export interface PowerAdvisorSnapshot {
    /** Telas que o jogador já abriu; ausente conta como fechada */
    unlocked?: Maybe<Partial<Record<PowerDestination, boolean>>>;
    gold?: Maybe<number>;
    souls?: Maybe<number>;
    lifetimeSouls?: Maybe<number>;
    resources?: Maybe<Partial<Record<ForgeMaterial, number>>>;
    starlightUpgrades?: Maybe<Record<string, number>>;
    heroes?: Maybe<ReadonlyArray<Maybe<Partial<Hero>>>>;
    items?: Maybe<ReadonlyArray<Maybe<Partial<Item>>>>;
    runes?: Maybe<ReadonlyArray<Maybe<Partial<Rune>>>>;
    elementalResonance?: Maybe<Record<string, number>>;
    elementalEssences?: Maybe<Record<string, number>>;
    ownedRelics?: Maybe<ReadonlyArray<Maybe<string>>>;
    equippedRelics?: Maybe<ReadonlyArray<Maybe<string>>>;
    ownedCursedRelics?: Maybe<ReadonlyArray<Maybe<CursedRelic>>>;
    equippedCursedRelicIds?: Maybe<ReadonlyArray<Maybe<string>>>;
    maxCursedSlots?: Maybe<number>;
    classMastery?: Maybe<Record<string, Maybe<Partial<ClassMastery>>>>;
    arsenal?: Maybe<Partial<ArsenalState>>;
    industryInventory?: Maybe<Record<string, number>>;
    /** Saldo de cada item da fábrica por segundo real */
    industryNetPerSecond?: Maybe<Record<string, number>>;
    eligibleProtocols?: Maybe<ReadonlyArray<Maybe<{ id: string; name: string }>>>;
    activeProtocolIds?: Maybe<ReadonlyArray<Maybe<string>>>;
    protocolSlotLimit?: Maybe<number>;
    protocolSwapLocked?: Maybe<boolean>;
    prestigeNodes?: Maybe<Record<string, number>>;
    talents?: Maybe<ReadonlyArray<Maybe<Talent>>>;
}

export const MAX_RECOMMENDATIONS = 3;
export const CLASSIC_RELIC_SLOTS = 2;
/** A linha precisa durar ao menos isto para valer o clique, a não ser que a fábrica a sustente */
export const MIN_ARSENAL_SECONDS = 120;
/** Atributo de item ou runa vale +0,2% por ponto, além do valor direto do item (useGame) */
const STAT_POINT_PCT = 0.2;
const SPEED_POINT_PCT = 0.1;
const INVENTORY_LIMIT = 50;
const BASE_CRIT_CHANCE = 0.1;
const RUNE_CRAFT_COST = { mithril: 10, souls: 50 };
/** Média de 7 pontos por runa com as chances de raridade da criação */
const AVERAGE_CRAFTED_RUNE = 15;

/** Peso de cada tipo de ganho para quem travou num chefe. */
const SURVIVAL_WEIGHT = 0.5;
const UTILITY_WEIGHT = 0.1;
/** Ação sem custo vem antes de gastar recursos por um ganho parecido */
const FREE_ACTION_WEIGHT = 1.5;
/** O pacto suspende a regeneração, e as bênçãos caem junto com o HP */
const CURSE_RISK_WEIGHT = 0.5;
/** Abaixo disto o conselho só ocuparia espaço */
const MIN_PRIORITY = 0.1;

interface Gain {
    /** Em % sobre o que o jogador tem hoje */
    damage?: number;
    survival?: number;
    /** Ouro, XP e afins: pontos sem ganho direto na luta */
    utility?: number;
}

interface Option {
    gain: Gain;
    free?: boolean;
    weight?: number;
    title: string;
    reason: string;
    label: string;
}

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : 0);
const int = (v: unknown): number => Math.floor(num(v));
const record = <T>(v: Maybe<Record<string, T>>): Record<string, T> => (v && typeof v === 'object' ? v : {});
const list = <T>(v: Maybe<ReadonlyArray<Maybe<T>>>): T[] =>
    (Array.isArray(v) ? v.filter(x => x !== null && x !== undefined && (x as unknown) !== '') : []);
const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;
const pct = (v: number): string => (v < 1 ? '<1%' : `+${Math.round(v)}%`);

const scoreOf = ({ gain, free, weight = 1 }: Option): number =>
    (num(gain.damage) + num(gain.survival) * SURVIVAL_WEIGHT + num(gain.utility) * UTILITY_WEIGHT)
    * (free ? FREE_ACTION_WEIGHT : 1) * weight;

const best = (options: Option[]): Option | null =>
    options.reduce<Option | null>((top, o) => (!top || scoreOf(o) > scoreOf(top) ? o : top), null);

const combatTeam = (s: PowerAdvisorSnapshot) => list(s.heroes).filter(h => h.unlocked && h.assignment === 'combat' && h.stats);

/** Ataque médio de um herói em luta, já com o equipamento. */
const averageAttack = (s: PowerAdvisorSnapshot): number => {
    const gear = list(s.items).reduce((sum, i) => sum + (i.stat === 'attack' ? num(i.value) : 0), 0);
    const team = combatTeam(s);
    const own = team.reduce((sum, h) => sum + num(h.stats?.[getDamageStat(h.class ?? '', h.stats)]), 0);
    return Math.max(1, gear + (team.length > 0 ? own / team.length : 0));
};

// ── Relíquias ────────────────────────────────────────────────────────────

/** Só entram os efeitos que pesam na luta; as demais valem pelo slot ocupado. */
const RELIC_GAINS: Record<string, { gain: Gain; label: string }> = {
    relic_hourglass: { gain: { damage: 10 }, label: '+10% de velocidade' },
    relic_chalice: { gain: { survival: 25 }, label: '+25% de Vida' }
};

function adviseRelics(s: PowerAdvisorSnapshot): Option | null {
    const equipped = list(s.equippedRelics);
    const free = CLASSIC_RELIC_SLOTS - equipped.length;
    if (free <= 0) return null;
    const owned = list(s.ownedRelics);
    const balance: Record<ChamberRelic['currency'], number> = { gold: num(s.gold), souls: num(s.souls), voidMatter: 0 };
    const slots = `${plural(free, 'slot está vazio', 'slots estão vazios')}`;

    return best(CHAMBER_RELICS.flatMap((relic): Option[] => {
        if (equipped.includes(relic.id)) return [];
        const known = RELIC_GAINS[relic.id];
        if (owned.includes(relic.id)) {
            return [{
                free: true,
                gain: known?.gain ?? { utility: 10 },
                title: 'Slot de Relíquia vazio',
                reason: `${slots} e você já tem ${relic.name}. Equipar não custa nada.`,
                label: known?.label ?? '1 slot livre'
            }];
        }
        if (!known || balance[relic.currency] < relic.cost) return [];
        return [{
            gain: known.gain,
            title: `Compre ${relic.name}`,
            reason: `${slots} e você já pode pagar por esta Relíquia.`,
            label: known.label
        }];
    }));
}

function adviseCursedRelics(s: PowerAdvisorSnapshot): Option | null {
    const equipped = list(s.equippedCursedRelicIds);
    if (int(s.maxCursedSlots) - equipped.length <= 0) return null;

    return best(list(s.ownedCursedRelics).filter(r => r.id && r.boon && r.curse && !equipped.includes(r.id)).map((relic): Option => {
        const attack = Math.max(0, (num(relic.boon.attackMultiplier) || 1) - 1);
        const speed = Math.max(0, (num(relic.boon.attackSpeedMultiplier) || 1) - 1);
        const crit = Math.max(0, (num(relic.boon.critDamageMultiplier) || 1) - 1) * BASE_CRIT_CHANCE;
        const damage = ((1 + attack) * (1 + speed) * (1 + crit) - 1) * 100;
        return {
            free: true,
            weight: CURSE_RISK_WEIGHT,
            gain: damage > 0 ? { damage } : { utility: 50 },
            title: 'Slot Amaldiçoado vazio',
            reason: `Equipe ${relic.name} na aba Amaldiçoadas. Risco: ${relic.curse.description}`,
            label: damage > 0 ? `até ${pct(damage)} de dano` : 'Habilidades mais rápidas'
        };
    }));
}

// ── Arsenal e Protocolos ─────────────────────────────────────────────────

function adviseArsenal(s: PowerAdvisorSnapshot): Option | null {
    const enabled = list(s.arsenal?.enabled);
    const stock = record(s.industryInventory);
    const net = record(s.industryNetPerSecond);

    return best(ARSENAL_LINES.flatMap((line): Option[] => {
        if (enabled.includes(line.id)) return [];
        const have = num(stock[line.itemId]);
        const seconds = have * line.secondsPerItem;
        const sustained = have >= 1 && num(net[line.itemId]) >= 1 / line.secondsPerItem;
        if (!sustained && seconds < MIN_ARSENAL_SECONDS) return [];
        const damage = (getArsenalPower(getArsenalEffects([line.id]), BASE_CRIT_CHANCE, 0) - 1) * 100;
        return [{
            free: true,
            gain: { damage },
            title: 'Ligue uma linha do Arsenal Contínuo',
            reason: sustained
                ? `${line.name} está desligada e a fábrica sustenta o gasto.`
                : `${line.name} está desligada e há estoque para ${Math.floor(seconds / 60)} min de luta.`,
            label: `${pct(damage)} de dano`
        }];
    }));
}

/** O ganho varia com o protocolo e nem todo bônus é de combate, por isso o rótulo não promete porcentagem. */
function adviseProtocols(s: PowerAdvisorSnapshot): Option | null {
    if (s.protocolSwapLocked) return null;
    const active = list(s.activeProtocolIds);
    const free = int(s.protocolSlotLimit) - active.length;
    const next = list(s.eligibleProtocols).find(p => p.id && p.name && !active.includes(p.id));
    if (free <= 0 || !next) return null;
    return {
        free: true,
        gain: { utility: 15 },
        title: 'Ative um Protocolo de Sinergia',
        reason: `${plural(free, 'slot está livre', 'slots estão livres')} e ${next.name} já pode ser equipado.`,
        label: plural(free, 'slot livre', 'slots livres')
    };
}

// ── Forja e Runas ────────────────────────────────────────────────────────

/** Pontos que as peças novas somam. Com a Mochila cheia, cada peça troca a mais fraca. */
function forgePoints(pieces: number, value: number, current: number[]): number {
    const sorted = [...current].sort((a, b) => a - b);
    const room = Math.max(0, INVENTORY_LIMIT - sorted.length);
    let points = 0;
    for (let i = 0; i < Math.min(pieces, INVENTORY_LIMIT); i++) {
        points += i < room ? value : Math.max(0, value - (sorted[i - room] ?? value));
    }
    return points;
}

function adviseForge(s: PowerAdvisorSnapshot): Option | null {
    const values = list(s.items).map(i => num(i.value));
    const attack = averageAttack(s);
    const upgrades = record(s.starlightUpgrades);

    return best((Object.keys(FORGE_RECIPES) as ForgeMaterial[]).flatMap((material): Option[] => {
        const { label, value } = FORGE_RECIPES[material];
        const tries = Math.floor(num(s.resources?.[material]) / getForgeCost(material, upgrades));
        const points = forgePoints(tries, value, values) * FORGE_BASE_SUCCESS;
        if (tries < 1 || points <= 0) return [];
        // Sai Ataque, Defesa ou Magia, com a mesma chance
        const damage = (points / 3 / attack) * 100 + (points * 2 / 3) * STAT_POINT_PCT;
        return [{
            gain: { damage },
            title: 'Forje equipamento',
            reason: `Seu ${label} paga ${plural(tries, 'tentativa', 'tentativas')}. As peças fortalecem toda a equipe.`,
            label: `cerca de ${pct(damage)} de dano`
        }];
    }));
}

const runeGain = (stat: string | undefined, value: number): Gain => {
    if (stat === 'attack' || stat === 'magic') return { damage: value * STAT_POINT_PCT };
    if (stat === 'speed') return { damage: value * SPEED_POINT_PCT };
    if (stat === 'lifesteal') return { survival: value * SPEED_POINT_PCT };
    return { survival: value * STAT_POINT_PCT };
};

function adviseRunes(s: PowerAdvisorSnapshot): Option | null {
    const sockets = list(s.items).reduce((sum, i) => sum + Math.max(0, int(i.sockets) - list(i.runes).length), 0);
    if (sockets <= 0) return null;
    const where = plural(sockets, 'encaixe vazio', 'encaixes vazios');

    const gains = list(s.runes).map(r => runeGain(r.stat, num(r.value)))
        .sort((a, b) => num(b.damage) + num(b.survival) * SURVIVAL_WEIGHT - num(a.damage) - num(a.survival) * SURVIVAL_WEIGHT)
        .slice(0, sockets);
    if (gains.length > 0) {
        const damage = gains.reduce((sum, g) => sum + num(g.damage), 0);
        const survival = gains.reduce((sum, g) => sum + num(g.survival), 0);
        return {
            free: true,
            gain: { damage, survival },
            title: 'Engaste suas Runas',
            reason: `Há ${where} nos itens e ${plural(list(s.runes).length, 'runa guardada', 'runas guardadas')}.`,
            label: damage > 0 ? `${pct(damage)} de dano` : `${pct(survival)} de resistência`
        };
    }
    if (num(s.resources?.mithril) < RUNE_CRAFT_COST.mithril || num(s.souls) < RUNE_CRAFT_COST.souls) return null;
    const average = AVERAGE_CRAFTED_RUNE * STAT_POINT_PCT;
    return {
        // Cinco atributos possíveis: só um é Ataque
        gain: { damage: average / 5, survival: average * 2 / 5 },
        title: 'Crie uma Runa',
        reason: `Há ${where} nos itens e você pode pagar ${RUNE_CRAFT_COST.mithril} Mithril e ${RUNE_CRAFT_COST.souls} Almas.`,
        label: 'Atributo sorteado'
    };
}

// ── Ressonância ──────────────────────────────────────────────────────────

const RESONANCE: Record<string, { name: string; perLevel: number; effect: string; gain: (pct: number) => Gain }> = {
    fire: { name: 'Fogo', perLevel: 2.5, effect: 'de dano', gain: damage => ({ damage }) },
    nature: { name: 'Natureza', perLevel: 2, effect: 'de velocidade', gain: damage => ({ damage }) },
    dark: { name: 'Trevas', perLevel: 2, effect: 'de Dano Crítico', gain: v => ({ damage: v * BASE_CRIT_CHANCE }) },
    water: { name: 'Água', perLevel: 1.5, effect: 'de Vida e Defesa', gain: survival => ({ survival }) },
    light: { name: 'Luz', perLevel: 1, effect: 'de Roubo de Vida', gain: survival => ({ survival }) },
    neutral: { name: 'Neutro', perLevel: 1.5, effect: 'de Ouro e XP', gain: utility => ({ utility }) }
};

export const getResonanceCost = (level: number): number => Math.floor(10 * Math.pow(1.5, level));

/** Soma níveis enquanto o saldo pagar. O limite só evita laço longo com saldo absurdo. */
const countLevels = (level: number, maxLevel: number, balance: number, costOf: (level: number) => number): number => {
    let bought = 0;
    let left = balance;
    while (level + bought < maxLevel && bought < 200) {
        const cost = costOf(level + bought);
        if (!(cost <= left)) break;
        left -= cost;
        bought++;
    }
    return bought;
};

function adviseResonance(s: PowerAdvisorSnapshot): Option | null {
    const levels = record(s.elementalResonance);
    const essences = record(s.elementalEssences);

    return best(Object.entries(RESONANCE).flatMap(([id, { name, perLevel, effect, gain }]): Option[] => {
        const level = int(levels[id]);
        const bought = countLevels(level, Infinity, num(essences[id]), getResonanceCost);
        if (bought === 0) return [];
        const points = bought * perLevel;
        return [{
            gain: gain(points / (1 + (level * perLevel) / 100)),
            title: `Suba a Ressonância de ${name}`,
            reason: `Suas essências pagam ${plural(bought, 'nível', 'níveis')} agora.`,
            label: `+${points.toLocaleString('pt-BR')}% ${effect}`
        }];
    }));
}

// ── Maestria ─────────────────────────────────────────────────────────────

function adviseMastery(s: PowerAdvisorSnapshot): Option | null {
    const team = combatTeam(s);
    const mastery = record(s.classMastery);

    return best(Object.entries(CLASS_TALENTS).flatMap(([cls, talents]): Option[] => {
        const members = team.filter(h => getBaseClass(h.class ?? '') === cls);
        const entry = mastery[cls];
        if (members.length === 0 || !entry) return [];
        const share = members.length / team.length;
        const stat = getDamageStat(members[0].class ?? '', members[0].stats!);
        const owned = list(entry.unlockedTalents);
        const points = int(entry.points);
        return talents.filter(t => t.pointsCost <= points && !owned.includes(t.id)).map((t): Option => {
            const damage = num(t.bonus?.[stat]) * 100 * share;
            const survival = (num(t.bonus?.maxHp) + num(t.bonus?.defense)) * 100 * share;
            return {
                free: true,
                gain: { damage, survival, utility: 1 },
                title: 'Gaste pontos de Maestria',
                reason: `${plural(points, 'ponto parado', 'pontos parados')}. ${t.name} já pode ser liberado.`,
                label: damage > 0 ? `${pct(damage)} de dano da equipe` : survival > 0 ? `${pct(survival)} de resistência` : 'Talento novo'
            };
        });
    }));
}

// ── Almas: Árvore Eterna e Talentos ──────────────────────────────────────

/** Bônus por nível, em %, no mesmo grupo somado que o combate usa */
const TREE_GAINS: Record<string, { perLevel: number; gain: (pct: number) => Gain; effect: string }> = {
    atk_1: { perLevel: 10, gain: damage => ({ damage }), effect: 'de Ataque' },
    atk_2: { perLevel: 20, gain: v => ({ damage: v * BASE_CRIT_CHANCE }), effect: 'de Dano Crítico' },
    speed_1: { perLevel: 5, gain: damage => ({ damage }), effect: 'de velocidade' },
    hp_1: { perLevel: 10, gain: survival => ({ survival }), effect: 'de Vida' },
    hp_2: { perLevel: 30, gain: survival => ({ survival }), effect: 'de Vida e regeneração' }
};

function adviseEternalTree(s: PowerAdvisorSnapshot): Option | null {
    const nodes = record(s.prestigeNodes);

    return best(PRESTIGE_NODES.flatMap((node): Option[] => {
        if (node.requires && int(nodes[node.requires]) < 1) return [];
        const level = int(nodes[node.id]);
        const bought = countLevels(level, node.maxLevel, num(s.souls), l => getPrestigeNodeCost(node, l));
        if (bought === 0) return [];
        const known = TREE_GAINS[node.id];
        const levels = plural(bought, 'nível', 'níveis');
        return [{
            gain: known ? known.gain(bought * known.perLevel / (1 + level * known.perLevel / 100)) : { utility: 5 },
            title: 'Distribua Almas na Árvore Eterna',
            reason: `Suas Almas pagam ${levels} de ${node.name}.`,
            label: known ? `+${bought * known.perLevel}% ${known.effect}` : `${node.effect} por nível`
        }];
    }));
}

function adviseSoulTalents(s: PowerAdvisorSnapshot): Option | null {
    return best(list(s.talents).flatMap((t): Option[] => {
        // Custo zero ou inválido faria o plano comprar tudo de graça
        if (!(num(t.cost) > 0) || !(num(t.costScaling) >= 1) || !(num(t.maxLevel) > int(t.level))) return [];
        const talent = { ...t, level: int(t.level) };
        const { levels } = planTalentPurchase(talent, 100, num(s.souls));
        if (levels === 0) return [];
        const raw = levels * num(t.valuePerLevel) * 100;
        // O bônus de dano soma com o das Almas já ganhas
        const attackBase = 1 + talent.level * num(t.valuePerLevel) + num(s.lifetimeSouls) * 0.05;
        const gain: Gain = t.stat === 'attack' ? { damage: raw / attackBase }
            : t.stat === 'speed' || t.stat === 'crit' ? { damage: raw }
            : { utility: raw };
        const label = t.stat === 'attack' ? `${pct(raw / attackBase)} de dano`
            : t.stat === 'speed' ? `${pct(raw)} de velocidade`
            : t.stat === 'crit' ? `${pct(raw)} de Chance Crítica` : `${pct(raw)} de Ouro`;
        return [{
            gain,
            title: 'Compre Talentos de Alma',
            reason: `Suas Almas pagam ${plural(levels, 'nível', 'níveis')} de ${t.name}.`,
            label
        }];
    }));
}

// ── Diagnóstico ──────────────────────────────────────────────────────────

const ADVISORS: ReadonlyArray<{ id: PowerSourceId; destination: PowerDestination; advise: (s: PowerAdvisorSnapshot) => Option | null }> = [
    { id: 'relics', destination: 'relic_chamber', advise: adviseRelics },
    { id: 'cursed_relics', destination: 'relic_chamber', advise: adviseCursedRelics },
    { id: 'arsenal', destination: 'arsenal', advise: adviseArsenal },
    { id: 'protocols', destination: 'synergy_protocols', advise: adviseProtocols },
    { id: 'mastery', destination: 'class_mastery', advise: adviseMastery },
    { id: 'runes', destination: 'runes', advise: adviseRunes },
    { id: 'eternal_tree', destination: 'prestige', advise: adviseEternalTree },
    { id: 'soul_talents', destination: 'shop', advise: adviseSoulTalents },
    { id: 'forge', destination: 'forge', advise: adviseForge },
    { id: 'resonance', destination: 'elemental_resonance', advise: adviseResonance }
];

/** As ações de maior impacto que o jogador já pode fazer, no máximo uma por fonte de poder. */
export function getPowerRecommendations(
    snapshot: Maybe<PowerAdvisorSnapshot>, limit: number = MAX_RECOMMENDATIONS
): PowerRecommendation[] {
    if (!snapshot || typeof snapshot !== 'object') return [];
    return ADVISORS.flatMap(({ id, destination, advise }): PowerRecommendation[] => {
        if (snapshot.unlocked?.[destination] !== true) return [];
        const option = advise(snapshot);
        const priority = option ? scoreOf(option) : 0;
        if (!option || priority < MIN_PRIORITY) return [];
        return [{
            id, title: option.title, reason: option.reason, estimatedImpactLabel: option.label,
            targetDestination: destination, priority
        }];
    }).sort((a, b) => b.priority - a.priority).slice(0, int(limit));
}
