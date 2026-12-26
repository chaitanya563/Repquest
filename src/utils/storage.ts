import {
  BADGES,
  CHARACTERS,
  INITIAL_DEMO_SQUAD,
  createBoss,
} from '../data/gameData';
import type { AppState, BadgeDef, CharacterDef, FitnessGoal } from '../types';

export const STORAGE_KEY = 'repquest_state_v1';
export const XP_PER_LEVEL = 250;

export function getTodayIso(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function daysBetweenIso(earlierIso: string, laterIso: string): number {
  const a = new Date(`${earlierIso.slice(0, 10)}T00:00:00`);
  const b = new Date(`${laterIso.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0;
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function getCurrentWeekDays(): Array<{ iso: string; shortLabel: string; dayNum: number; isToday: boolean }> {
  const now = new Date();
  const todayIso = getTodayIso();
  const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);

  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  return labels.map((shortLabel, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return {
      iso,
      shortLabel,
      dayNum: d.getDate(),
      isToday: iso === todayIso,
    };
  });
}

export function getDaysLeftInWeek(): number {
  const day = new Date().getDay(); // 0=Sun
  if (day === 0) return 1;
  return 8 - day;
}

export function getLevelInfo(xp: number): {
  level: number;
  tierName: string;
  xpInLevel: number;
  xpForNextLevel: number;
  progressPercent: number;
} {
  const safeXp = Math.max(0, xp);
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const xpInLevel = safeXp % XP_PER_LEVEL;
  const progressPercent = Math.min(100, Math.round((xpInLevel / XP_PER_LEVEL) * 100));

  let tierName = 'Novice';
  if (level >= 8) tierName = 'Mythic';
  else if (level >= 6) tierName = 'Ascendant';
  else if (level >= 4) tierName = 'Warden';
  else if (level >= 3) tierName = 'Pathfinder';
  else if (level >= 2) tierName = 'Scout';

  return {
    level,
    tierName,
    xpInLevel,
    xpForNextLevel: XP_PER_LEVEL,
    progressPercent,
  };
}

export function hasClaimedDailyWorkoutReward(state: AppState, dateIso = getTodayIso()): boolean {
  return state.rewardedWorkoutDays.includes(dateIso);
}

export function getCharacterUnlockProgress(
  char: CharacterDef,
  state: AppState
): { current: number; target: number; unlocked: boolean; unitLabel: string } {
  const unlocked = state.unlockedCharacterIds.includes(char.id);
  const { level } = getLevelInfo(state.xp);
  let current = 0;
  let unitLabel = 'progress';

  switch (char.unlockType) {
    case 'starter':
      return { current: 1, target: 1, unlocked: true, unitLabel: 'starter' };
    case 'workouts':
      current = state.totalWorkouts;
      unitLabel = 'workouts';
      break;
    case 'confidence':
      current = state.completedMissionIds.length;
      unitLabel = 'missions';
      break;
    case 'weeks':
      current = state.completedDays.length;
      unitLabel = 'days';
      break;
    case 'comeback':
      if (state.comebackAchieved) {
        current = char.unlockTarget;
      } else {
        // Count distinct rewarded workout days so same-day repeats never unlock Lyra
        current = state.rewardedWorkoutDays.length;
      }
      unitLabel = 'days';
      break;
    case 'level':
      current = level;
      unitLabel = 'level';
      break;
  }

  return {
    current: Math.min(current, char.unlockTarget),
    target: char.unlockTarget,
    unlocked,
    unitLabel,
  };
}

export function evaluateNewUnlocks(state: AppState): {
  newCharacters: CharacterDef[];
  newBadges: BadgeDef[];
  updatedCharacterIds: string[];
  updatedBadgeIds: string[];
} {
  const { level } = getLevelInfo(state.xp);
  const newCharacters: CharacterDef[] = [];
  const updatedCharacterIds = [...state.unlockedCharacterIds];

  for (const char of CHARACTERS) {
    if (updatedCharacterIds.includes(char.id)) continue;
    let eligible = false;
    if (char.unlockType === 'starter') eligible = true;
    if (char.unlockType === 'workouts' && state.totalWorkouts >= char.unlockTarget) eligible = true;
    if (char.unlockType === 'confidence' && state.completedMissionIds.length >= char.unlockTarget) eligible = true;
    if (char.unlockType === 'weeks' && state.completedDays.length >= char.unlockTarget) eligible = true;
    if (char.unlockType === 'level' && level >= char.unlockTarget) eligible = true;
    if (
      char.unlockType === 'comeback' &&
      (state.comebackAchieved || state.rewardedWorkoutDays.length >= char.unlockTarget)
    ) {
      eligible = true;
    }

    if (eligible) {
      updatedCharacterIds.push(char.id);
      newCharacters.push(char);
    }
  }

  const newBadges: BadgeDef[] = [];
  const updatedBadgeIds = [...state.unlockedBadgeIds];

  for (const badge of BADGES) {
    if (updatedBadgeIds.includes(badge.id)) continue;
    let eligible = false;
    if (badge.requirementType === 'workouts' && state.totalWorkouts >= badge.target) eligible = true;
    if (badge.requirementType === 'distinct_days' && state.completedDays.length >= badge.target) eligible = true;
    if (badge.requirementType === 'confidence' && state.completedMissionIds.length >= badge.target) eligible = true;
    if (badge.requirementType === 'cheers' && state.cheersSent >= badge.target) eligible = true;
    if (badge.requirementType === 'boss_defeat' && state.bossesDefeated >= badge.target) eligible = true;
    if (badge.requirementType === 'level' && level >= badge.target) eligible = true;

    if (eligible) {
      updatedBadgeIds.push(badge.id);
      newBadges.push(badge);
    }
  }

  return { newCharacters, newBadges, updatedCharacterIds, updatedBadgeIds };
}

export function getGoalLabel(goal: FitnessGoal): string {
  switch (goal) {
    case 'build-habit':
      return 'Build a steady habit';
    case 'get-stronger':
      return 'Get stronger safely';
    case 'feel-confident':
      return 'Feel calm in the gym';
    case 'boost-energy':
      return 'Boost daily energy';
  }
}

export function getDefaultState(): AppState {
  const squadDamage = INITIAL_DEMO_SQUAD.reduce((sum, m) => sum + m.damageDealt, 0);
  return {
    profile: {
      name: 'Traveler',
      goal: 'build-habit',
      setting: 'both',
      weeklyTarget: 3,
      activeCharacterId: 'rookie-scout',
      onboarded: false,
      soundEnabled: true,
    },
    xp: 0,
    totalWorkouts: 0,
    totalBossDamage: 0,
    completedDays: [],
    rewardedWorkoutDays: [],
    lastWorkoutDateIso: null,
    comebackAchieved: false,
    completedMissionIds: [],
    unlockedCharacterIds: ['rookie-scout'],
    unlockedBadgeIds: [],
    bossesDefeated: 0,
    cheersSent: 0,
    squad: INITIAL_DEMO_SQUAD,
    boss: createBoss(0, squadDamage),
    history: [],
    todayCheerSentIds: [],
    lastResetDateIso: getTodayIso(),
  };
}

export function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = getDefaultState();
    const todayIso = getTodayIso();

    const history = Array.isArray(parsed.history) ? parsed.history : [];
    const inferredRewardedDays = Array.isArray(parsed.rewardedWorkoutDays)
      ? parsed.rewardedWorkoutDays
      : Array.from(
          new Set(
            history
              .filter((h) => h.type === 'workout' && h.xpEarned > 0)
              .map((h) => h.dateIso.slice(0, 10))
          )
        );
    const inferredLastWorkout =
      typeof parsed.lastWorkoutDateIso === 'string'
        ? parsed.lastWorkoutDateIso
        : history.find((h) => h.type === 'workout')?.dateIso.slice(0, 10) ?? null;

    const merged: AppState = {
      ...defaults,
      ...parsed,
      profile: {
        ...defaults.profile,
        ...(parsed.profile ?? {}),
      },
      boss: parsed.boss ? parsed.boss : defaults.boss,
      squad: Array.isArray(parsed.squad) && parsed.squad.length > 0 ? parsed.squad : defaults.squad,
      history,
      completedDays: Array.isArray(parsed.completedDays) ? parsed.completedDays : [],
      rewardedWorkoutDays: inferredRewardedDays,
      lastWorkoutDateIso: inferredLastWorkout,
      comebackAchieved: Boolean(parsed.comebackAchieved),
      completedMissionIds: Array.isArray(parsed.completedMissionIds) ? parsed.completedMissionIds : [],
      unlockedCharacterIds:
        Array.isArray(parsed.unlockedCharacterIds) && parsed.unlockedCharacterIds.length > 0
          ? parsed.unlockedCharacterIds
          : ['rookie-scout'],
      unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds) ? parsed.unlockedBadgeIds : [],
      todayCheerSentIds:
        parsed.lastResetDateIso === todayIso && Array.isArray(parsed.todayCheerSentIds)
          ? parsed.todayCheerSentIds
          : [],
      lastResetDateIso: todayIso,
    };

    // Safely evaluate any newly added characters (like Lyra) without removing existing progress
    const unlocks = evaluateNewUnlocks(merged);
    return {
      ...merged,
      unlockedCharacterIds: unlocks.updatedCharacterIds,
      unlockedBadgeIds: unlocks.updatedBadgeIds,
    };
  } catch {
    return getDefaultState();
  }
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully ignore storage quota errors
  }
}

export function playSoftChime(enabled: boolean): void {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.14); // E5
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  } catch {
    // Audio playback optional
  }
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
