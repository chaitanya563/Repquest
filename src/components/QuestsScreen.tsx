import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { CONFIDENCE_MISSIONS, WORKOUT_QUESTS } from '../data/gameData';
import type { AppState, Exercise, QuestCategory, WorkoutQuest } from '../types';
import { hasClaimedDailyWorkoutReward } from '../utils/storage';
import { AiQuestGeneratorCard } from './AiQuestGeneratorCard';
import { ExerciseGuideModal } from './ExerciseGuideModal';

interface QuestsScreenProps {
  state: AppState;
  onStartQuest: (quest: WorkoutQuest) => void;
  onSaveGeneratedQuest: (quest: WorkoutQuest) => void;
  onToggleMission: (missionId: string) => void;
}

const FILTER_OPTIONS: Array<{ id: 'all' | QuestCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'gym', label: 'Gym' },
  { id: 'bodyweight', label: 'Home' },
  { id: 'quick', label: 'Quick' },
];

export function QuestsScreen({
  state,
  onStartQuest,
  onSaveGeneratedQuest,
  onToggleMission,
}: QuestsScreenProps) {
  const [filter, setFilter] = useState<'all' | QuestCategory>('all');
  const [expandedQuestId, setExpandedQuestId] = useState<string | null>(
    WORKOUT_QUESTS[0].id
  );
  const [expandedMissionId, setExpandedMissionId] = useState<string | null>(null);
  const [guideExercise, setGuideExercise] = useState<Exercise | null>(null);

  const visibleQuests = WORKOUT_QUESTS.filter(
    (q) => filter === 'all' || q.category === filter
  );
  const clearedMissionsCount = state.completedMissionIds.length;
  const dailyRewardClaimed = hasClaimedDailyWorkoutReward(state);

  const initialLocation: 'gym' | 'home' =
    state.profile.setting === 'bodyweight' ? 'home' : 'gym';
  const initialGoal: 'strength' | 'general-fitness' | 'consistency' =
    state.profile.goal === 'get-stronger'
      ? 'strength'
      : state.profile.goal === 'build-habit'
        ? 'consistency'
        : 'general-fitness';

  return (
    <div className="px-3.5 sm:px-4 pt-5 pb-32 space-y-5 animate-rq-fade-up overflow-x-clip">
      {/* Header */}
      <header className="px-1 space-y-1">
        <p className="text-xs font-medium text-[#A4AEA5]">
          1 rewarded workout / day · 100 XP & 100 DMG
        </p>
        <h1 className="text-[26px] font-extrabold tracking-tight text-[#F4F7F2]">
          Quests
        </h1>
      </header>

      {/* AI Quest Generator Card */}
      <AiQuestGeneratorCard
        initialLocation={initialLocation}
        initialGoal={initialGoal}
        dailyRewardClaimed={dailyRewardClaimed}
        savedQuest={state.generatedQuest}
        onQuestGenerated={onSaveGeneratedQuest}
        onStartQuest={onStartQuest}
        onOpenGuide={(ex) => setGuideExercise(ex)}
      />

      {/* Safety reminder for beginners */}
      <div className="rounded-2xl bg-[#0E1410] border border-[#1E2920] px-3.5 py-3 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-[#B7FF00] shrink-0 mt-0.5" strokeWidth={2.2} />
        <p className="text-xs text-[#A4AEA5] leading-relaxed">
          New to a machine or bench? Ask gym staff for a quick setup tip — they are always happy to help. Stop if anything feels sharp or painful.
        </p>
      </div>

      {dailyRewardClaimed && (
        <div className="rounded-2xl bg-[#151F16] border border-[#B7FF00]/30 px-3.5 py-2.5 text-xs text-[#F4F7F2]">
          Daily quest reward claimed today. Extra workouts are logged without duplicate XP or boss damage to encourage healthy recovery.
        </div>
      )}

      {/* Filter Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Filter workout quests"
        className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#0E1410] border border-[#1E2920]"
      >
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(opt.id)}
              className={`min-h-[40px] rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#B7FF00] text-[#050706]'
                  : 'text-[#A4AEA5] hover:text-[#F4F7F2]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Compact Workout Quests List */}
      <section className="space-y-3" aria-label="Workout quests">
        {visibleQuests.map((quest) => {
          const isExpanded = expandedQuestId === quest.id;
          const isMatch = quest.recommendedFor?.includes(state.profile.goal);

          return (
            <article
              key={quest.id}
              className={`rounded-[24px] border overflow-hidden transition-colors ${
                isExpanded
                  ? 'bg-[#151F16] border-[#29382B]'
                  : 'bg-[#0E1410] border-[#1E2920]'
              }`}
            >
              {/* Compact Summary Header */}
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <p className="text-[11px] font-medium text-[#A4AEA5] tabular-nums">
                      {isMatch && (
                        <span className="text-[#B7FF00] font-semibold">For your goal · </span>
                      )}
                      {quest.durationMinutes} min · {quest.difficulty} · {quest.exercises.length} moves
                    </p>
                    <h2 className="text-[17px] font-extrabold text-[#F4F7F2] leading-snug break-words">
                      {quest.title}
                    </h2>
                    <p className="text-xs text-[#A4AEA5] leading-snug">
                      {quest.subtitle}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-extrabold text-[#B7FF00] tabular-nums">
                      {dailyRewardClaimed ? 'Practice' : `+${quest.xpReward} XP`}
                    </p>
                    <p className="text-[11px] font-semibold text-[#A4AEA5] tabular-nums mt-0.5">
                      {dailyRewardClaimed ? '0 DMG' : `${quest.bossDamage} DMG`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onStartQuest(quest)}
                    className="flex-1 min-w-0 h-11 rounded-xl bg-[#B7FF00] hover:bg-[#c5ff33] active:scale-[0.99] text-[#050706] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap px-2"
                  >
                    {dailyRewardClaimed ? 'Practice Quest' : 'Start Workout'}
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2.6} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedQuestId(isExpanded ? null : quest.id)}
                    className="h-11 px-3 rounded-xl bg-[#050706]/60 border border-[#243225] text-[#F4F7F2] text-xs font-semibold flex items-center gap-1 hover:border-[#B7FF00]/40 transition-colors whitespace-nowrap shrink-0"
                  >
                    {isExpanded ? 'Hide' : 'Exercises'}
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Compact Exercise List with dedicated "How to perform" button */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-2.5 border-t border-[#223023] space-y-2.5">
                  <p className="text-[11px] font-medium text-[#A4AEA5]">
                    Equipment: <span className="text-[#F4F7F2]">{quest.equipment}</span>
                  </p>
                  <div className="space-y-2">
                    {quest.exercises.map((ex, idx) => (
                      <div
                        key={ex.id}
                        className="rounded-2xl bg-[#0E1410] border border-[#1E2920] px-3.5 py-3 flex items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[13px] font-bold text-[#F4F7F2] truncate">
                            {idx + 1}. {ex.name}
                          </h3>
                          <p className="text-[11px] text-[#A4AEA5] mt-0.5 tabular-nums flex items-center flex-wrap gap-x-1.5">
                            <span>{ex.sets} × {ex.reps}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-0.5">
                              <Clock className="w-2.5 h-2.5 text-[#B7FF00]" />
                              {ex.restSeconds}s
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setGuideExercise(ex)}
                          className="min-h-[38px] px-2.5 rounded-xl bg-[#151F16] border border-[#263428] text-[#B7FF00] text-[11px] font-bold inline-flex items-center gap-1 shrink-0 hover:border-[#B7FF00]/60 transition-colors whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                          How to perform
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Optional Gym Confidence Missions */}
      <section className="space-y-3 pt-2" aria-label="Optional gym confidence missions">
        <div className="flex items-end justify-between px-1 gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#A4AEA5] flex items-center gap-1.5">
              <HeartHandshake className="w-3.5 h-3.5 text-[#B7FF00] shrink-0" strokeWidth={2.2} />
              Optional side quests
            </p>
            <h2 className="text-[19px] font-extrabold text-[#F4F7F2] mt-0.5">
              Gym confidence missions
            </h2>
          </div>
          <span className="text-xs font-bold text-[#B7FF00] tabular-nums whitespace-nowrap shrink-0">
            {clearedMissionsCount} / {CONFIDENCE_MISSIONS.length}
          </span>
        </div>

        <p className="text-xs text-[#A4AEA5] px-1 leading-relaxed">
          Completely optional — built for anxious days. Clear any 2 to unlock{' '}
          <span className="text-[#F4F7F2] font-semibold">Oren · Grove Sage</span>.
        </p>

        <div className="space-y-2.5">
          {CONFIDENCE_MISSIONS.map((mission) => {
            const done = state.completedMissionIds.includes(mission.id);
            const open = expandedMissionId === mission.id;

            return (
              <div
                key={mission.id}
                className={`rounded-2xl border p-3.5 transition-colors ${
                  done
                    ? 'bg-[#151F16]/80 border-[#B7FF00]/35'
                    : 'bg-[#0E1410] border-[#1E2920]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleMission(mission.id)}
                    aria-label={done ? `Undo ${mission.title}` : `Complete ${mission.title}`}
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      done
                        ? 'bg-[#B7FF00] text-[#050706]'
                        : 'bg-[#151F16] border border-[#263428] text-[#A4AEA5] hover:border-[#B7FF00]/60'
                    }`}
                  >
                    {done ? (
                      <Check className="w-5 h-5" strokeWidth={2.8} />
                    ) : (
                      <span className="w-4 h-4 rounded-[5px] border-2 border-[#A4AEA5]/65" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => setExpandedMissionId(open ? null : mission.id)}
                      className="w-full text-left"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3
                          className={`text-sm font-bold leading-snug break-words ${
                            done ? 'text-[#B7FF00]' : 'text-[#F4F7F2]'
                          }`}
                        >
                          {mission.title}
                        </h3>
                        <span className="text-[11px] font-bold text-[#A4AEA5] tabular-nums shrink-0">
                          +{mission.xpReward} XP
                        </span>
                      </div>
                      <p className="text-xs text-[#A4AEA5] mt-1 leading-relaxed">
                        {mission.description}
                      </p>
                    </button>

                    {open && (
                      <p className="mt-2 pt-2 border-t border-[#1E2920] text-xs text-[#F4F7F2]/85 leading-relaxed">
                        <span className="text-[#B7FF00] font-semibold">Calm tip: </span>
                        {mission.tip}
                      </p>
                    )}

                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#A4AEA5] gap-2">
                      <span className="tabular-nums truncate">
                        ~{mission.estimatedMinutes} min · +{mission.bossDamage} DMG
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpandedMissionId(open ? null : mission.id)}
                        className="font-semibold text-[#F4F7F2]/80 hover:text-[#B7FF00] shrink-0"
                      >
                        {open ? 'Hide tip' : 'Calm tip'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Exercise Form Guide Modal */}
      {guideExercise && (
        <ExerciseGuideModal
          exercise={guideExercise}
          onClose={() => setGuideExercise(null)}
        />
      )}
    </div>
  );
}
