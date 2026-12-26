export type TabId = 'home' | 'quests' | 'squad' | 'profile';

export type FitnessGoal = 'build-habit' | 'get-stronger' | 'feel-confident' | 'boost-energy';
export type WorkoutSetting = 'gym' | 'bodyweight' | 'both';
export type QuestCategory = 'gym' | 'bodyweight' | 'quick';

export type ExerciseDiagramKey =
  | 'squat'
  | 'pushup'
  | 'row'
  | 'dead-bug'
  | 'press'
  | 'pulldown'
  | 'chest-press'
  | 'curl'
  | 'leg-press'
  | 'rdl'
  | 'bridge'
  | 'lunge'
  | 'plank'
  | 'march'
  | 'wall-sit'
  | 'arm-circles';

export interface Exercise {
  id: string;
  name: string;
  target: string;
  sets: number;
  reps: string;
  restSeconds: number;
  instructions: string[];
  commonMistakes: string[];
  easierAlternative: string;
  safetyTip: string;
  diagramKey: ExerciseDiagramKey;
}

export type QuestSource = 'curated' | 'gemini' | 'fallback';

export interface QuestGeneratorInput {
  experience: 'beginner' | 'intermediate';
  location: 'gym' | 'home';
  durationMinutes: 10 | 20 | 30;
  energy: 'low' | 'normal' | 'high';
  goal: 'strength' | 'general-fitness' | 'consistency';
  confidence: 'nervous' | 'comfortable';
}

export interface WorkoutQuest {
  id: string;
  title: string;
  subtitle: string;
  category: QuestCategory;
  difficulty: 'Beginner' | 'Easy' | 'Steady';
  durationMinutes: number;
  xpReward: number;
  bossDamage: number;
  equipment: string;
  recommendedFor?: FitnessGoal[];
  exercises: Exercise[];
  source?: QuestSource;
  sourceNote?: string;
}

export interface ConfidenceMission {
  id: string;
  title: string;
  description: string;
  tip: string;
  xpReward: number;
  bossDamage: number;
  estimatedMinutes: number;
}

export interface CharacterDef {
  id: string;
  name: string;
  title: string;
  archetype: string;
  tier: 'Starter' | 'Rare' | 'Epic' | 'Mythic';
  image: string;
  lore: string;
  perkLabel: string;
  unlockType: 'starter' | 'workouts' | 'confidence' | 'weeks' | 'level' | 'comeback';
  unlockTarget: number;
  unlockDescription: string;
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  requirementType: 'workouts' | 'confidence' | 'cheers' | 'boss_defeat' | 'level' | 'distinct_days';
  target: number;
  iconKey: 'flame' | 'shield' | 'heart' | 'swords' | 'sparkles' | 'compass';
}

export interface SquadMember {
  id: string;
  name: string;
  handle: string;
  characterId: string;
  level: number;
  workoutsThisWeek: number;
  damageDealt: number;
  lastActivityLabel: string;
  cheersReceived: number;
  statusNote: string;
}

export interface WeeklyBoss {
  id: string;
  weekNumber: number;
  name: string;
  title: string;
  element: string;
  description: string;
  image: string;
  maxHp: number;
  currentHp: number;
  defeated: boolean;
  rewardXp: number;
}

export interface HistoryEntry {
  id: string;
  type: 'workout' | 'confidence' | 'boss-bonus';
  title: string;
  dateIso: string;
  xpEarned: number;
  bossDamage: number;
  durationMinutes?: number;
  setsCompleted?: number;
  note?: string;
}

export interface UserProfile {
  name: string;
  goal: FitnessGoal;
  setting: WorkoutSetting;
  weeklyTarget: number;
  activeCharacterId: string;
  onboarded: boolean;
  soundEnabled: boolean;
}

export interface AppState {
  profile: UserProfile;
  xp: number;
  totalWorkouts: number;
  totalBossDamage: number;
  completedDays: string[]; // YYYY-MM-DD dates — never cleared on missed days
  rewardedWorkoutDays: string[]; // YYYY-MM-DD dates that claimed daily 100 XP / 100 DMG workout reward
  lastWorkoutDateIso: string | null;
  comebackAchieved: boolean;
  completedMissionIds: string[];
  unlockedCharacterIds: string[];
  unlockedBadgeIds: string[];
  bossesDefeated: number;
  cheersSent: number;
  squad: SquadMember[];
  boss: WeeklyBoss;
  history: HistoryEntry[];
  todayCheerSentIds: string[];
  lastResetDateIso: string;
  generatedQuest?: WorkoutQuest | null;
}

export interface CompletionSummary {
  questTitle: string;
  xpEarned: number;
  xpBefore: number;
  xpAfter: number;
  bossDamage: number;
  previousLevel: number;
  newLevel: number;
  bossHpBefore: number;
  bossHpAfter: number;
  bossDefeatedNow: boolean;
  alreadyRewardedToday: boolean;
  setsCompleted: number;
  newCharacters: CharacterDef[];
  newBadges: BadgeDef[];
}
