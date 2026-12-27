import type { DailyQuest } from './types';

export const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export interface LoginReward {
    day: number;
    type: 'gold' | 'souls' | 'starlight';
    amount: number;
    label: string;
}

// 7-Day Login Rewards
export const LOGIN_REWARDS: LoginReward[] = [
    { day: 1, type: 'gold', amount: 1000, label: '1.000 Ouro' },
    { day: 2, type: 'souls', amount: 50, label: '50 Almas' },
    { day: 3, type: 'gold', amount: 5000, label: '5.000 Ouro' },
    { day: 4, type: 'starlight', amount: 1, label: '1 Luz Estelar' },
    { day: 5, type: 'souls', amount: 200, label: '200 Almas' },
    { day: 6, type: 'gold', amount: 25000, label: '25.000 Ouro' },
    { day: 7, type: 'starlight', amount: 5, label: '5 Luzes Estelares (Grande Prêmio!)' },
];

const DAILY_QUEST_TEMPLATES: ReadonlyArray<{
    type: DailyQuest['type'];
    desc: string;
    target: number;
    reward: DailyQuest['reward'];
}> = [
    { type: 'kill', desc: 'Derrote 50 Monstros', target: 50, reward: { type: 'gold', amount: 500 } },
    { type: 'mine', desc: 'Minere 50 Minérios', target: 50, reward: { type: 'souls', amount: 10 } },
    { type: 'craft', desc: 'Forje 10 Itens', target: 10, reward: { type: 'gold', amount: 1000 } },
    { type: 'gold_earn', desc: 'Acumule 10.000 de Ouro', target: 10000, reward: { type: 'souls', amount: 20 } },
];

export const checkDailyReset = (lastReset: number, now: number = Date.now()): boolean => {
    if (!lastReset || !Number.isFinite(lastReset)) {
        return true;
    }
    return (now - lastReset) >= ONE_DAY_MS;
};

export const generateDailyQuests = (
    now: number = Date.now(),
    rng: () => number = Math.random
): DailyQuest[] => {
    const pool = [...DAILY_QUEST_TEMPLATES];
    const newQuests: DailyQuest[] = [];
    const count = Math.min(3, pool.length);

    for (let i = 0; i < count; i++) {
        const idx = Math.floor(Math.max(0, Math.min(0.999999, rng())) * pool.length);
        const [template] = pool.splice(idx, 1);
        newQuests.push({
            id: `daily_${now}_${i}_${template.type}`,
            description: template.desc,
            target: template.target,
            current: 0,
            type: template.type,
            reward: { type: template.reward.type, amount: template.reward.amount },
            claimed: false,
        });
    }

    return newQuests;
};

export const getLoginStreak = (
    lastLogin: number,
    currentStreak: number,
    now: number = Date.now()
): number => {
    if (!lastLogin || !Number.isFinite(lastLogin) || !Number.isFinite(currentStreak) || currentStreak < 1) {
        return 1;
    }

    const safeStreak = Math.min(7, Math.floor(currentStreak));
    const diff = now - lastLogin;

    if (diff < ONE_DAY_MS) {
        return safeStreak;
    }
    if (diff < 2 * ONE_DAY_MS) {
        return safeStreak >= 7 ? 1 : safeStreak + 1;
    }
    return 1;
};

export const resolveLoginReward = (streak: number): LoginReward => {
    const safeDay = Number.isFinite(streak) ? Math.floor(streak) : 1;
    return LOGIN_REWARDS.find(x => x.day === safeDay) || LOGIN_REWARDS[0];
};

export const advanceDailyQuests = (
    quests: DailyQuest[],
    deltas: Partial<Record<DailyQuest['type'], number>>
): DailyQuest[] => {
    if (!Array.isArray(quests) || quests.length === 0) {
        return quests;
    }

    let changed = false;
    const updated = quests.map(quest => {
        if (quest.claimed) return quest;
        const delta = deltas[quest.type] ?? 0;
        if (!Number.isFinite(delta) || delta <= 0) return quest;
        const nextCurrent = Math.min(quest.target, quest.current + delta);
        if (nextCurrent === quest.current) return quest;
        changed = true;
        return { ...quest, current: nextCurrent };
    });

    return changed ? updated : quests;
};

export const claimDailyQuestReward = (
    quests: DailyQuest[],
    id: string
): { updatedQuests: DailyQuest[]; reward: DailyQuest['reward'] | null } => {
    if (!Array.isArray(quests) || !id) {
        return { updatedQuests: quests, reward: null };
    }

    const idx = quests.findIndex(q => q.id === id);
    if (idx === -1) {
        return { updatedQuests: quests, reward: null };
    }

    const targetQuest = quests[idx];
    if (targetQuest.claimed || targetQuest.current < targetQuest.target) {
        return { updatedQuests: quests, reward: null };
    }

    const updatedQuests = quests.map((q, i) => (i === idx ? { ...q, claimed: true } : q));
    return {
        updatedQuests,
        reward: { type: targetQuest.reward.type, amount: targetQuest.reward.amount },
    };
};
