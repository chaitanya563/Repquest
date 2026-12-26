import { useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './components/HomeScreen';
import { Onboarding } from './components/Onboarding';
import { ProfileScreen } from './components/ProfileScreen';
import { QuestsScreen } from './components/QuestsScreen';
import { RewardModal } from './components/RewardModal';
import { SquadScreen } from './components/SquadScreen';
import { WorkoutPlayer } from './components/WorkoutPlayer';
import { CONFIDENCE_MISSIONS, createBoss } from './data/gameData';
import type {
  AppState,
  CompletionSummary,
  FitnessGoal,
  TabId,
  UserProfile,
  WorkoutQuest,
} from './types';
import {
  daysBetweenIso,
  evaluateNewUnlocks,
  getDefaultState,
  getLevelInfo,
  getTodayIso,
  hasClaimedDailyWorkoutReward,
  loadState,
  playSoftChime,
  saveState,
} from './utils/storage';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [activeWorkout, setActiveWorkout] = useState<WorkoutQuest | null>(null);
  const [rewardSummary, setRewardSummary] = useState<CompletionSummary | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const handleCompleteOnboarding = (updates: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...updates,
        onboarded: true,
      },
    }));
  };

  const handleCompleteWorkout = (quest: WorkoutQuest, totalSetsCompleted: number) => {
    const todayIso = getTodayIso();
    const prev = state;
    const prevLevel = getLevelInfo(prev.xp).level;
    const alreadyRewardedToday = hasClaimedDailyWorkoutReward(prev, todayIso);
    const earnedXpBase = alreadyRewardedToday ? 0 : quest.xpReward;
    const dealtDamage = alreadyRewardedToday ? 0 : quest.bossDamage;

    const bossHpBefore = prev.boss.currentHp;
    const rawNextHp = Math.max(0, bossHpBefore - dealtDamage);
    const bossDefeatedNow = !prev.boss.defeated && dealtDamage > 0 && rawNextHp === 0;
    const bonusXp = bossDefeatedNow ? prev.boss.rewardXp : 0;
    const totalXpEarned = earnedXpBase + bonusXp;
    const nextXp = prev.xp + totalXpEarned;

    const nextCompletedDays = prev.completedDays.includes(todayIso)
      ? prev.completedDays
      : [...prev.completedDays, todayIso];
    const nextRewardedDays =
      alreadyRewardedToday || prev.rewardedWorkoutDays.includes(todayIso)
        ? prev.rewardedWorkoutDays
        : [...prev.rewardedWorkoutDays, todayIso];

    const isComeback =
      prev.comebackAchieved ||
      (prev.lastWorkoutDateIso !== null &&
        daysBetweenIso(prev.lastWorkoutDateIso, todayIso) >= 2);

    const draft: AppState = {
      ...prev,
      xp: nextXp,
      totalWorkouts: prev.totalWorkouts + 1,
      totalBossDamage: prev.totalBossDamage + dealtDamage,
      completedDays: nextCompletedDays,
      rewardedWorkoutDays: nextRewardedDays,
      lastWorkoutDateIso: todayIso,
      comebackAchieved: isComeback,
      bossesDefeated: bossDefeatedNow ? prev.bossesDefeated + 1 : prev.bossesDefeated,
      boss: {
        ...prev.boss,
        currentHp: rawNextHp,
        defeated: rawNextHp === 0,
      },
      history: [
        {
          id: `w-${Date.now()}`,
          type: 'workout',
          title: quest.title,
          dateIso: new Date().toISOString(),
          xpEarned: totalXpEarned,
          bossDamage: dealtDamage,
          durationMinutes: quest.durationMinutes,
          setsCompleted: totalSetsCompleted,
          note: alreadyRewardedToday ? 'Extra recovery session' : undefined,
        },
        ...prev.history,
      ],
    };

    const unlocks = evaluateNewUnlocks(draft);
    const newLevel = getLevelInfo(draft.xp).level;

    const summary: CompletionSummary = {
      questTitle: quest.title,
      xpEarned: totalXpEarned,
      xpBefore: prev.xp,
      xpAfter: draft.xp,
      bossDamage: dealtDamage,
      previousLevel: prevLevel,
      newLevel,
      bossHpBefore,
      bossHpAfter: rawNextHp,
      bossDefeatedNow,
      alreadyRewardedToday,
      setsCompleted: totalSetsCompleted,
      newCharacters: unlocks.newCharacters,
      newBadges: unlocks.newBadges,
    };

    setState({
      ...draft,
      unlockedCharacterIds: unlocks.updatedCharacterIds,
      unlockedBadgeIds: unlocks.updatedBadgeIds,
    });
    setActiveWorkout(null);
    playSoftChime(prev.profile.soundEnabled);
    setRewardSummary(summary);
  };

  const handleToggleMission = (missionId: string) => {
    const mission = CONFIDENCE_MISSIONS.find((m) => m.id === missionId);
    if (!mission) return;
    const todayIso = getTodayIso();
    const prev = state;
    const alreadyDone = prev.completedMissionIds.includes(missionId);

    if (alreadyDone) {
      const nextHp = prev.boss.defeated
        ? prev.boss.currentHp
        : Math.min(prev.boss.maxHp, prev.boss.currentHp + mission.bossDamage);
      let removedOne = false;
      const nextHistory = prev.history.filter((entry) => {
        if (!removedOne && entry.type === 'confidence' && entry.title === mission.title) {
          removedOne = true;
          return false;
        }
        return true;
      });
      setState({
        ...prev,
        xp: Math.max(0, prev.xp - mission.xpReward),
        totalBossDamage: Math.max(0, prev.totalBossDamage - mission.bossDamage),
        completedMissionIds: prev.completedMissionIds.filter((id) => id !== missionId),
        boss: {
          ...prev.boss,
          currentHp: nextHp,
          defeated: prev.boss.defeated || nextHp === 0,
        },
        history: nextHistory,
      });
      return;
    }

    const rawNextHp = Math.max(0, prev.boss.currentHp - mission.bossDamage);
    const bossDefeatedNow = !prev.boss.defeated && rawNextHp === 0;
    const nextDays = prev.completedDays.includes(todayIso)
      ? prev.completedDays
      : [...prev.completedDays, todayIso];

    const draft: AppState = {
      ...prev,
      xp: prev.xp + mission.xpReward,
      totalBossDamage: prev.totalBossDamage + mission.bossDamage,
      completedMissionIds: [...prev.completedMissionIds, missionId],
      completedDays: nextDays,
      bossesDefeated: bossDefeatedNow ? prev.bossesDefeated + 1 : prev.bossesDefeated,
      boss: {
        ...prev.boss,
        currentHp: rawNextHp,
        defeated: rawNextHp === 0,
      },
      history: [
        {
          id: `cm-${Date.now()}`,
          type: 'confidence',
          title: mission.title,
          dateIso: new Date().toISOString(),
          xpEarned: mission.xpReward,
          bossDamage: mission.bossDamage,
        },
        ...prev.history,
      ],
    };

    const unlocks = evaluateNewUnlocks(draft);
    setState({
      ...draft,
      unlockedCharacterIds: unlocks.updatedCharacterIds,
      unlockedBadgeIds: unlocks.updatedBadgeIds,
    });

    if (unlocks.newCharacters.length > 0) {
      showToast(`Unlocked ${unlocks.newCharacters[0].name} (${unlocks.newCharacters[0].title})!`);
    } else {
      showToast(`+${mission.xpReward} XP · -${mission.bossDamage} boss HP`);
    }
  };

  const handleCheerAlly = (allyId: string) => {
    const prev = state;
    if (prev.todayCheerSentIds.includes(allyId)) return;

    const ally = prev.squad.find((m) => m.id === allyId);
    const draft: AppState = {
      ...prev,
      cheersSent: prev.cheersSent + 1,
      todayCheerSentIds: [...prev.todayCheerSentIds, allyId],
      squad: prev.squad.map((m) =>
        m.id === allyId ? { ...m, cheersReceived: m.cheersReceived + 1 } : m
      ),
    };
    const unlocks = evaluateNewUnlocks(draft);
    setState({
      ...draft,
      unlockedBadgeIds: unlocks.updatedBadgeIds,
    });

    if (unlocks.newBadges.length > 0) {
      showToast(`Badge earned: ${unlocks.newBadges[0].name}!`);
    } else if (ally) {
      showToast(`Sent a cheer to ${ally.name}`);
    }
  };

  const handleSimulateAllyWorkout = () => {
    const prev = state;
    if (prev.boss.defeated) return;
    const randomIdx = Math.floor(Math.random() * prev.squad.length);
    const ally = prev.squad[randomIdx];
    const dmg = 100;
    const nextHp = Math.max(0, prev.boss.currentHp - dmg);
    const defeatedNow = nextHp === 0;

    const draft: AppState = {
      ...prev,
      bossesDefeated: defeatedNow ? prev.bossesDefeated + 1 : prev.bossesDefeated,
      boss: {
        ...prev.boss,
        currentHp: nextHp,
        defeated: defeatedNow,
      },
      squad: prev.squad.map((m, idx) =>
        idx === randomIdx
          ? {
              ...m,
              workoutsThisWeek: m.workoutsThisWeek + 1,
              damageDealt: m.damageDealt + dmg,
              lastActivityLabel: 'Just now',
              statusNote: 'Completed a demo raid workout (-100 HP)',
            }
          : m
      ),
    };

    const unlocks = evaluateNewUnlocks(draft);
    setState({
      ...draft,
      unlockedCharacterIds: unlocks.updatedCharacterIds,
      unlockedBadgeIds: unlocks.updatedBadgeIds,
    });
    showToast(
      defeatedNow
        ? `${ally.name} landed the final blow!`
        : `${ally.name} dealt 100 cooperative damage`
    );
  };

  const handleAdvanceBoss = () => {
    setState((prev) => {
      const nextWeekIndex = prev.boss.weekNumber;
      showToast('New weekly cooperative boss arrived');
      return {
        ...prev,
        boss: createBoss(nextWeekIndex, 0),
        squad: prev.squad.map((m) => ({
          ...m,
          workoutsThisWeek: 0,
          damageDealt: 0,
          lastActivityLabel: 'Ready for raid',
        })),
      };
    });
  };

  const handleEquipCharacter = (charId: string) => {
    setState((prev) => {
      if (!prev.unlockedCharacterIds.includes(charId)) return prev;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          activeCharacterId: charId,
        },
      };
    });
    showToast('Active hero updated');
  };

  const handleUpdateProfile = (updates: {
    name?: string;
    goal?: FitnessGoal;
    weeklyTarget?: number;
    soundEnabled?: boolean;
  }) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...updates,
      },
    }));
    showToast('Preferences saved');
  };

  const handleResetAll = () => {
    const fresh = getDefaultState();
    setState(fresh);
    setActiveWorkout(null);
    setRewardSummary(null);
    setActiveTab('home');
  };

  return (
    <div className="min-h-dvh w-full bg-[#050706] flex justify-center">
      {/* Centered 430px mobile-first RPG shell */}
      <div className="relative w-full max-w-[430px] min-h-dvh bg-[#050706] text-[#F4F7F2] shadow-[0_0_90px_rgba(0,0,0,0.85)] overflow-x-clip">
        {/* Ambient top glow */}
        <div
          aria-hidden="true"
          className="rq-shell-glow pointer-events-none absolute top-0 left-0 right-0 h-[440px]"
        />

        {/* Toast notification */}
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-32px)] max-w-[390px] pointer-events-none flex justify-center">
            <div className="rounded-full bg-[#151F16] border border-[#B7FF00]/50 px-4 py-2 text-xs font-bold text-[#F4F7F2] shadow-xl animate-rq-fade-up">
              {toast}
            </div>
          </div>
        )}

        <main className="relative z-10 min-h-dvh">
          {!state.profile.onboarded ? (
            <Onboarding
              initialProfile={state.profile}
              onComplete={handleCompleteOnboarding}
            />
          ) : activeWorkout ? (
            <WorkoutPlayer
              quest={activeWorkout}
              soundEnabled={state.profile.soundEnabled}
              alreadyRewardedToday={hasClaimedDailyWorkoutReward(state)}
              onComplete={handleCompleteWorkout}
              onCancel={() => setActiveWorkout(null)}
            />
          ) : (
            <>
              {activeTab === 'home' && (
                <HomeScreen
                  state={state}
                  onStartQuest={(q) => setActiveWorkout(q)}
                  onNavigateTab={(t) => setActiveTab(t)}
                />
              )}
              {activeTab === 'quests' && (
                <QuestsScreen
                  state={state}
                  onStartQuest={(q) => setActiveWorkout(q)}
                  onSaveGeneratedQuest={(quest) =>
                    setState((prev) => ({ ...prev, generatedQuest: quest }))
                  }
                  onToggleMission={handleToggleMission}
                />
              )}
              {activeTab === 'squad' && (
                <SquadScreen
                  state={state}
                  onCheerAlly={handleCheerAlly}
                  onSimulateAllyWorkout={handleSimulateAllyWorkout}
                  onAdvanceBoss={handleAdvanceBoss}
                  onStartQuestTab={() => setActiveTab('quests')}
                />
              )}
              {activeTab === 'profile' && (
                <ProfileScreen
                  state={state}
                  onEquipCharacter={handleEquipCharacter}
                  onUpdateProfile={handleUpdateProfile}
                  onResetAll={handleResetAll}
                />
              )}
              <BottomNav activeTab={activeTab} onSelect={setActiveTab} />
            </>
          )}
        </main>

        {/* Reward Summary Modal */}
        {rewardSummary && (
          <RewardModal
            summary={rewardSummary}
            bossName={state.boss.name}
            bossMaxHp={state.boss.maxHp}
            onEquipCharacter={(id) => {
              handleEquipCharacter(id);
            }}
            onGoToSquad={() => {
              setRewardSummary(null);
              setActiveTab('squad');
            }}
            onClose={() => setRewardSummary(null)}
          />
        )}
      </div>
    </div>
  );
}
