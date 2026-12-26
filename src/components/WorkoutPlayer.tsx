import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Plus,
  SkipForward,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { WorkoutQuest } from '../types';
import { playSoftChime } from '../utils/storage';
import { ExerciseGuideModal } from './ExerciseGuideModal';

interface WorkoutPlayerProps {
  quest: WorkoutQuest;
  soundEnabled: boolean;
  alreadyRewardedToday: boolean;
  onComplete: (quest: WorkoutQuest, totalSetsCompleted: number) => void;
  onCancel: () => void;
}

export function WorkoutPlayer({
  quest,
  soundEnabled,
  alreadyRewardedToday,
  onComplete,
  onCancel,
}: WorkoutPlayerProps) {
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [completedSets, setCompletedSets] = useState<Record<string, boolean[]>>(() => {
    const map: Record<string, boolean[]> = {};
    for (const ex of quest.exercises) {
      map[ex.id] = Array.from({ length: ex.sets }, () => false);
    }
    return map;
  });

  const [showMistakes, setShowMistakes] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [workoutPaused, setWorkoutPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const submittedRef = useRef(false);

  // Rest timer state
  const [restSecondsLeft, setRestSecondsLeft] = useState<number>(0);
  const [restTotalSeconds, setRestTotalSeconds] = useState<number>(60);
  const [timerActive, setTimerActive] = useState(false);
  const [timerPaused, setTimerPaused] = useState(false);

  // Active elapsed workout clock
  useEffect(() => {
    if (workoutPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [workoutPaused]);

  // Rest timer countdown
  useEffect(() => {
    if (!timerActive || timerPaused || workoutPaused) return;
    if (restSecondsLeft <= 0) {
      setTimerActive(false);
      playSoftChime(soundEnabled);
      return;
    }

    const id = window.setInterval(() => {
      setRestSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerActive(false);
          playSoftChime(soundEnabled);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [timerActive, timerPaused, workoutPaused, restSecondsLeft, soundEnabled]);

  const currentEx = quest.exercises[exerciseIdx];
  const currentSets = completedSets[currentEx.id] ?? [];

  const totalSetsCount = quest.exercises.reduce((sum, e) => sum + e.sets, 0);
  const doneSetsCount = Object.values(completedSets).reduce(
    (sum, arr) => sum + arr.filter(Boolean).length,
    0
  );
  const progressPct = totalSetsCount > 0 ? Math.round((doneSetsCount / totalSetsCount) * 100) : 0;
  const allCurrentDone = currentSets.length > 0 && currentSets.every(Boolean);
  const isLastExercise = exerciseIdx === quest.exercises.length - 1;

  const startRest = (seconds: number) => {
    setRestTotalSeconds(seconds);
    setRestSecondsLeft(seconds);
    setTimerPaused(false);
    setTimerActive(true);
  };

  const handleToggleSet = (setIdx: number) => {
    const nextDoneState = !currentSets[setIdx];
    setCompletedSets((prev) => {
      const updated = [...(prev[currentEx.id] ?? [])];
      updated[setIdx] = nextDoneState;
      return { ...prev, [currentEx.id]: updated };
    });

    if (nextDoneState) {
      const willBeLastSetOverall = doneSetsCount + 1 >= totalSetsCount;
      if (!willBeLastSetOverall) {
        startRest(currentEx.restSeconds);
      }
    }
  };

  const handleFinishOnce = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    onComplete(quest, doneSetsCount);
  };

  const formatTimer = (sec: number): string => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const timerProgressPct =
    restTotalSeconds > 0
      ? Math.max(0, Math.min(100, (restSecondsLeft / restTotalSeconds) * 100))
      : 0;

  return (
    <div className="min-h-dvh flex flex-col justify-between px-4 pt-5 pb-8 animate-rq-fade-up">
      {/* Top Bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => (doneSetsCount > 0 ? setConfirmExit(true) : onCancel())}
            aria-label="Exit workout"
            className="w-10 h-10 rounded-2xl bg-[#0E1410] border border-[#1E2920] text-[#F4F7F2] flex items-center justify-center shrink-0 hover:border-[#B7FF00]/40 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-[#B7FF00] truncate">
              {quest.title}
            </p>
            <p className="text-xs font-bold text-[#A4AEA5] tabular-nums">
              {formatTimer(elapsedSeconds)} · {exerciseIdx + 1}/{quest.exercises.length} · {doneSetsCount}/{totalSetsCount} sets
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setWorkoutPaused((p) => !p)}
              aria-label={workoutPaused ? 'Resume workout' : 'Pause workout'}
              className={`w-10 h-10 rounded-2xl border flex items-center justify-center transition-colors ${
                workoutPaused
                  ? 'bg-[#B7FF00] border-[#B7FF00] text-[#050706]'
                  : 'bg-[#0E1410] border-[#1E2920] text-[#F4F7F2] hover:border-[#B7FF00]/40'
              }`}
            >
              {workoutPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => startRest(currentEx.restSeconds)}
              aria-label="Start rest timer"
              className="w-10 h-10 rounded-2xl bg-[#0E1410] border border-[#1E2920] text-[#B7FF00] flex items-center justify-center hover:border-[#B7FF00]/60 transition-colors"
            >
              <Timer className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Workout overall progress */}
        <div className="h-2 w-full rounded-full bg-[#151F16] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#B7FF00] transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {workoutPaused && (
          <div className="rounded-xl bg-[#151F16] border border-[#B7FF00]/40 px-3 py-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#F4F7F2]">Workout paused. Take your time.</span>
            <button
              type="button"
              onClick={() => setWorkoutPaused(false)}
              className="font-extrabold text-[#B7FF00] whitespace-nowrap"
            >
              Resume
            </button>
          </div>
        )}

        {alreadyRewardedToday && (
          <p className="text-[11px] text-[#A4AEA5] px-1 leading-snug">
            Daily reward claimed today — this extra session is logged for fun without extra XP or boss damage to support recovery.
          </p>
        )}
      </div>

      {/* Main Exercise Content */}
      <div className="flex-1 py-4 space-y-3.5 overflow-y-auto no-scrollbar">
        {/* Exercise Heading + How to perform button */}
        <div className="flex items-start justify-between gap-2 px-1">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold text-[#A4AEA5]">
              {currentEx.target} · {currentEx.sets} sets × {currentEx.reps}
            </p>
            <h1 className="text-[24px] font-extrabold tracking-tight text-[#F4F7F2] leading-tight break-words">
              {currentEx.name}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide(true)}
            className="min-h-[38px] px-3 rounded-xl bg-[#151F16] border border-[#263428] text-[#B7FF00] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 hover:border-[#B7FF00]/60 transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" strokeWidth={2.2} />
            How to perform
          </button>
        </div>

        {/* Set Check-off Cards */}
        <div className="rounded-[24px] bg-[#151F16] border border-[#223023] p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="font-bold text-[#F4F7F2]">Tap each set when done</span>
            <span className="text-[#A4AEA5] tabular-nums shrink-0">{currentEx.restSeconds}s rest</span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {currentSets.map((done, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleToggleSet(idx)}
                className={`min-h-[52px] px-4 rounded-2xl border flex items-center justify-between transition-all ${
                  done
                    ? 'bg-[#B7FF00] border-[#B7FF00] text-[#050706]'
                    : 'bg-[#0E1410] border-[#223023] text-[#F4F7F2] hover:border-[#B7FF00]/50'
                }`}
              >
                <span className="text-sm font-extrabold tabular-nums">
                  Set {idx + 1} · {currentEx.reps}
                </span>
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    done ? 'bg-[#050706]/15 text-[#050706]' : 'border-2 border-[#A4AEA5]/50'
                  }`}
                >
                  {done && <Check className="w-4 h-4" strokeWidth={3} />}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Working Rest Timer Card */}
        {timerActive && (
          <div className="rounded-[24px] bg-[#0E1410] border border-[#B7FF00]/50 p-4 space-y-3 animate-rq-fade-up">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#B7FF00]">
                  {timerPaused || workoutPaused ? 'Rest Paused' : 'Rest Timer'}
                </p>
                <p className="text-3xl font-extrabold text-[#F4F7F2] tabular-nums leading-tight">
                  {formatTimer(restSecondsLeft)}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setTimerPaused((p) => !p)}
                  aria-label={timerPaused ? 'Resume timer' : 'Pause timer'}
                  className="w-10 h-10 rounded-xl bg-[#151F16] border border-[#243225] text-[#F4F7F2] flex items-center justify-center hover:border-[#B7FF00]/50"
                >
                  {timerPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRestTotalSeconds((t) => Math.max(t, restSecondsLeft + 15));
                    setRestSecondsLeft((s) => s + 15);
                  }}
                  aria-label="Add 15 seconds"
                  className="h-10 px-2.5 rounded-xl bg-[#151F16] border border-[#243225] text-[#F4F7F2] text-xs font-bold inline-flex items-center gap-0.5 tabular-nums"
                >
                  <Plus className="w-3.5 h-3.5" />
                  15s
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerActive(false);
                    setRestSecondsLeft(0);
                  }}
                  aria-label="Skip rest"
                  className="w-10 h-10 rounded-xl bg-[#151F16] border border-[#243225] text-[#A4AEA5] hover:text-[#F4F7F2] flex items-center justify-center"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="h-2 w-full rounded-full bg-[#151F16] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#B7FF00] transition-all duration-700 ease-linear"
                style={{ width: `${timerProgressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Quick Form Cue Card */}
        <div className="rounded-[24px] bg-[#0E1410] border border-[#1E2920] p-4 space-y-2">
          <h2 className="text-xs font-bold text-[#F4F7F2]">Quick form cue</h2>
          <p className="text-[13px] text-[#F4F7F2]/85 leading-relaxed">
            {currentEx.instructions[0]}
          </p>
          <p className="text-xs text-[#A4AEA5] leading-relaxed">
            Easier option: {currentEx.easierAlternative}
          </p>
        </div>

        {/* Common mistakes collapsible */}
        <div className="rounded-[24px] bg-[#0E1410] border border-[#1E2920] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowMistakes((s) => !s)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left"
          >
            <span className="text-xs font-bold text-[#B7FF00] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2.2} />
              Common mistakes & safety
            </span>
            {showMistakes ? (
              <ChevronUp className="w-4 h-4 text-[#A4AEA5] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#A4AEA5] shrink-0" />
            )}
          </button>
          {showMistakes && (
            <div className="px-4 pb-4 space-y-2 text-xs text-[#A4AEA5] leading-relaxed">
              <ul className="space-y-1">
                {currentEx.commonMistakes.map((mistake, i) => (
                  <li key={i}>· {mistake}</li>
                ))}
              </ul>
              <p className="pt-2 border-t border-[#1E2920] text-[#F4F7F2]/80">
                {currentEx.safetyTip}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="space-y-2 pt-2">
        <div className="flex gap-2.5">
          <button
            type="button"
            disabled={exerciseIdx === 0}
            onClick={() => setExerciseIdx((i) => Math.max(0, i - 1))}
            className="h-[52px] w-[52px] rounded-2xl bg-[#0E1410] border border-[#1E2920] text-[#F4F7F2] flex items-center justify-center disabled:opacity-35 transition-opacity shrink-0"
            aria-label="Previous exercise"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {!isLastExercise ? (
            <button
              type="button"
              onClick={() => setExerciseIdx((i) => Math.min(quest.exercises.length - 1, i + 1))}
              className={`flex-1 h-[52px] rounded-2xl text-[15px] font-extrabold flex items-center justify-center gap-2 transition-all ${
                allCurrentDone
                  ? 'bg-[#B7FF00] text-[#050706] hover:bg-[#c5ff33]'
                  : 'bg-[#151F16] border border-[#243225] text-[#F4F7F2] hover:border-[#B7FF00]/50'
              }`}
            >
              Next Move
              <ArrowRight className="w-[18px] h-[18px]" strokeWidth={2.5} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinishOnce}
              className="flex-1 h-[52px] rounded-2xl bg-[#B7FF00] hover:bg-[#c5ff33] active:scale-[0.99] text-[#050706] text-[15px] font-extrabold flex items-center justify-center gap-2 transition-all"
            >
              <Trophy className="w-[18px] h-[18px]" strokeWidth={2.4} />
              Complete Workout
            </button>
          )}
        </div>

        {!isLastExercise && doneSetsCount > 0 && (
          <button
            type="button"
            onClick={handleFinishOnce}
            className="w-full py-1.5 text-xs font-semibold text-[#A4AEA5] hover:text-[#B7FF00] transition-colors"
          >
            {alreadyRewardedToday
              ? 'Finish early & log session'
              : 'Finish early & claim daily reward (+100 XP)'}
          </button>
        )}
      </div>

      {/* Dedicated Exercise Form Guide Modal */}
      {showGuide && (
        <ExerciseGuideModal
          exercise={currentEx}
          onClose={() => setShowGuide(false)}
        />
      )}

      {/* Safe Exit Confirmation Modal */}
      {confirmExit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[360px] rounded-[28px] bg-[#0E1410] border border-[#263428] p-5 space-y-4 animate-rq-fade-up">
            <h3 className="text-lg font-extrabold text-[#F4F7F2]">Pause or exit workout?</h3>
            <p className="text-sm text-[#A4AEA5] leading-relaxed">
              You have completed <span className="text-[#F4F7F2] font-semibold tabular-nums">{doneSetsCount}</span> sets. Exiting will never erase your previously earned XP, heroes, or streaks.
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="w-full h-12 rounded-2xl bg-[#B7FF00] text-[#050706] text-sm font-extrabold"
              >
                Keep Going
              </button>
              <button
                type="button"
                onClick={handleFinishOnce}
                className="w-full h-12 rounded-2xl bg-[#151F16] border border-[#243225] text-[#F4F7F2] text-sm font-bold"
              >
                {alreadyRewardedToday
                  ? 'Finish Early & Log'
                  : 'Finish Early & Claim +100 XP'}
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="w-full h-10 text-xs font-semibold text-[#A4AEA5] hover:text-[#F4F7F2]"
              >
                Exit safely without logging
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
