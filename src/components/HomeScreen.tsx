import { ArrowRight, Check, ChevronRight, Shield, Swords } from 'lucide-react';
import { CHARACTERS, WORKOUT_QUESTS } from '../data/gameData';
import type { AppState, WorkoutQuest } from '../types';
import {
  getCurrentWeekDays,
  getDaysLeftInWeek,
  getLevelInfo,
  hasClaimedDailyWorkoutReward,
} from '../utils/storage';
import { ArtworkImage } from './ArtworkImage';

interface HomeScreenProps {
  state: AppState;
  onStartQuest: (quest: WorkoutQuest) => void;
  onNavigateTab: (tab: 'quests' | 'squad' | 'profile') => void;
}

export function HomeScreen({ state, onStartQuest, onNavigateTab }: HomeScreenProps) {
  const activeChar =
    CHARACTERS.find((c) => c.id === state.profile.activeCharacterId) ?? CHARACTERS[0];
  const levelInfo = getLevelInfo(state.xp);
  const weekDays = getCurrentWeekDays();
  const workoutsThisWeek = weekDays.filter((d) => state.completedDays.includes(d.iso)).length;
  const completedToday = hasClaimedDailyWorkoutReward(state);
  const daysLeft = getDaysLeftInWeek();

  const recommendedQuest =
    WORKOUT_QUESTS.find((q) => {
      const settingMatch =
        state.profile.setting === 'both' ||
        (state.profile.setting === 'bodyweight' && q.category !== 'gym') ||
        (state.profile.setting === 'gym' && q.category === 'gym');
      return settingMatch && q.recommendedFor?.includes(state.profile.goal);
    }) ?? WORKOUT_QUESTS[0];

  const bossHpPct =
    state.boss.maxHp > 0
      ? Math.max(0, Math.round((state.boss.currentHp / state.boss.maxHp) * 100))
      : 0;
  const totalSquadDamage = Math.max(0, state.boss.maxHp - state.boss.currentHp);

  return (
    <div className="px-3.5 sm:px-4 pt-5 pb-32 space-y-5 animate-rq-fade-up overflow-x-clip">
      {/* Top wordmark row */}
      <header className="flex items-center justify-between gap-2 px-1">
        <span className="text-[14px] font-extrabold tracking-[0.14em] text-[#F4F7F2] shrink-0">
          REPQUEST
        </span>
        <button
          type="button"
          onClick={() => onNavigateTab('profile')}
          className="text-xs font-semibold text-[#A4AEA5] hover:text-[#F4F7F2] tabular-nums min-h-[36px] flex items-center gap-1.5 min-w-0"
        >
          <span className="truncate max-w-[120px]">{state.profile.name}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#B7FF00] shrink-0">Lv {levelInfo.level}</span>
        </button>
      </header>

      {/* Active Character Hero Card */}
      <section className="relative rounded-[28px] overflow-hidden bg-[#0E1410] border border-[#1E2920]">
        <div className="relative h-[220px] w-full">
          <ArtworkImage
            src={activeChar.image}
            alt={`${activeChar.name}, ${activeChar.title}`}
            fallbackLabel={activeChar.name}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1410] via-[#0E1410]/40 to-transparent" />
          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#F4F7F2]/90 bg-[#050706]/65 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/10 truncate">
              {levelInfo.tierName} · Lv {levelInfo.level}
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('profile')}
              className="text-[11px] font-semibold text-[#F4F7F2] bg-[#050706]/65 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/10 hover:border-[#B7FF00]/60 transition-colors min-h-[32px] whitespace-nowrap shrink-0"
            >
              Switch Hero
            </button>
          </div>
          <div className="absolute bottom-3 left-4 right-4">
            <p className="text-xs font-medium text-[#A4AEA5]">
              {activeChar.archetype} · {activeChar.tier}
            </p>
            <h1 className="text-[26px] leading-[1.1] font-extrabold tracking-tight text-[#F4F7F2] truncate">
              {activeChar.name}
            </h1>
          </div>
        </div>

        {/* XP progress footer (exact mathematical ratio) */}
        <div className="px-4 pt-2 pb-4 space-y-2">
          <div className="flex items-baseline justify-between text-xs gap-2">
            <span className="font-semibold text-[#F4F7F2]">Experience</span>
            <span className="font-bold text-[#A4AEA5] tabular-nums shrink-0">
              <span className="text-[#F4F7F2]">{levelInfo.xpInLevel}</span> / {levelInfo.xpForNextLevel} XP
            </span>
          </div>
          <div
            className="h-2.5 w-full rounded-full bg-[#151F16] overflow-hidden"
            role="progressbar"
            aria-valuenow={levelInfo.xpInLevel}
            aria-valuemin={0}
            aria-valuemax={levelInfo.xpForNextLevel}
            aria-label="XP progress to next level"
          >
            <div
              className="h-full rounded-full bg-[#B7FF00] transition-all duration-500 ease-out"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-[#A4AEA5] tabular-nums">
            {levelInfo.xpForNextLevel - levelInfo.xpInLevel} XP to Level {levelInfo.level + 1} ·{' '}
            <span className="text-[#F4F7F2]">{state.totalWorkouts}</span> total workouts
          </p>
        </div>
      </section>

      {/* Today's Workout Quest */}
      <section className="rounded-[24px] bg-[#151F16] border border-[#223023] p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-semibold text-[#B7FF00]">
              {completedToday ? 'Daily reward claimed' : "Today's Workout Quest"}
            </p>
            <h2 className="text-[19px] font-extrabold text-[#F4F7F2] leading-snug break-words">
              {recommendedQuest.title}
            </h2>
            <p className="text-xs text-[#A4AEA5] tabular-nums">
              {recommendedQuest.durationMinutes} min · {recommendedQuest.exercises.length} moves ·{' '}
              {recommendedQuest.difficulty}
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-[#0E1410] border border-[#223023] flex items-center justify-center shrink-0">
            <Swords className="w-5 h-5 text-[#B7FF00]" strokeWidth={2} />
          </div>
        </div>

        <p className="text-[13px] leading-relaxed text-[#A4AEA5]">
          {completedToday ? (
            <>Great work today! Rest helps you grow stronger. You can still practice any quest for fun.</>
          ) : (
            <>
              {recommendedQuest.subtitle}. Complete it to earn{' '}
              <span className="text-[#F4F7F2] font-semibold tabular-nums">100 XP</span> and deal{' '}
              <span className="text-[#F4F7F2] font-semibold tabular-nums">100 boss damage</span>.
            </>
          )}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onStartQuest(recommendedQuest)}
            className="flex-1 min-w-0 h-12 rounded-2xl bg-[#B7FF00] hover:bg-[#c5ff33] active:scale-[0.99] text-[#050706] text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap px-3"
          >
            {completedToday ? 'Practice Quest' : 'Start Workout'}
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.6} />
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('quests')}
            className="h-12 px-3.5 rounded-2xl bg-[#0E1410] border border-[#223023] text-[#F4F7F2] text-sm font-semibold hover:border-[#B7FF00]/50 transition-colors whitespace-nowrap shrink-0"
          >
            All Quests
          </button>
        </div>
      </section>

      {/* Weekly Consistency */}
      <section className="rounded-[24px] bg-[#0E1410] border border-[#1E2920] p-4 space-y-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold text-[#F4F7F2]">Weekly consistency</h2>
            <p className="text-xs text-[#A4AEA5] mt-0.5">
              Missed days never reset your progress.
            </p>
          </div>
          <span className="text-sm font-extrabold text-[#B7FF00] tabular-nums whitespace-nowrap shrink-0">
            {workoutsThisWeek} / {state.profile.weeklyTarget}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {weekDays.map((day) => {
            const done = state.completedDays.includes(day.iso);
            return (
              <div
                key={day.iso}
                className={`min-w-0 flex flex-col items-center justify-center py-2 rounded-xl border transition-colors ${
                  done
                    ? 'bg-[#B7FF00] border-[#B7FF00] text-[#050706]'
                    : day.isToday
                      ? 'bg-[#151F16] border-[#B7FF00]/60 text-[#F4F7F2]'
                      : 'bg-[#050706]/60 border-[#1A241C] text-[#A4AEA5]'
                }`}
              >
                <span className="text-[10px] font-bold leading-none opacity-80">
                  {day.shortLabel}
                </span>
                <div className="mt-1 h-4 flex items-center justify-center">
                  {done ? (
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  ) : (
                    <span className="text-[11px] font-bold tabular-nums">{day.dayNum}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Boss Battle Preview */}
      <button
        type="button"
        onClick={() => onNavigateTab('squad')}
        className="w-full text-left rounded-[24px] bg-[#0E1410] border border-[#1E2920] hover:border-[#2E3F30] overflow-hidden transition-colors group"
      >
        <div className="relative h-32 w-full">
          <ArtworkImage
            src={state.boss.image}
            alt={state.boss.name}
            fallbackLabel={state.boss.name}
            className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1410] via-[#0E1410]/45 to-transparent" />
          <div className="absolute bottom-2.5 left-4 right-4 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-semibold text-[#B7FF00]">
                Demo Squad Raid · {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left
              </p>
              <h2 className="text-[18px] font-extrabold text-[#F4F7F2] leading-tight">
                {state.boss.name}
              </h2>
            </div>
            <ChevronRight className="w-5 h-5 text-[#F4F7F2]/80 shrink-0 mb-0.5" />
          </div>
        </div>

        <div className="px-4 pt-2 pb-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#A4AEA5] flex items-center gap-1.5 font-medium">
              <Shield className="w-3.5 h-3.5 text-[#B7FF00]" strokeWidth={2.2} />
              {state.boss.defeated ? 'Defeated this week' : 'Squad HP remaining'}
            </span>
            <span className="font-bold text-[#F4F7F2] tabular-nums">
              {state.boss.currentHp} / {state.boss.maxHp}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#151F16] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#B7FF00] transition-all duration-500 ease-out"
              style={{ width: `${bossHpPct}%` }}
            />
          </div>
          <p className="text-[11px] text-[#A4AEA5] tabular-nums">
            {totalSquadDamage} cooperative damage dealt · Tap to cheer squad
          </p>
        </div>
      </button>
    </div>
  );
}
