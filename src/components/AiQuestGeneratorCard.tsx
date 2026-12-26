import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Clock,
  Cpu,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { APPROVED_EXERCISE_MAP } from '../data/exerciseLibrary';
import type { Exercise, QuestGeneratorInput, WorkoutQuest } from '../types';
import { buildRuleBasedQuest } from '../utils/questFallback';

interface AiQuestGeneratorCardProps {
  initialLocation: 'gym' | 'home';
  initialGoal: 'strength' | 'general-fitness' | 'consistency';
  dailyRewardClaimed: boolean;
  savedQuest?: WorkoutQuest | null;
  onQuestGenerated: (quest: WorkoutQuest) => void;
  onStartQuest: (quest: WorkoutQuest) => void;
  onOpenGuide: (exercise: Exercise) => void;
}

function validateClientQuest(raw: unknown): WorkoutQuest | null {
  if (!raw || typeof raw !== 'object') return null;
  const q = raw as Partial<WorkoutQuest>;
  if (typeof q.title !== 'string' || !q.title.trim()) return null;
  if (typeof q.subtitle !== 'string' || !q.subtitle.trim()) return null;
  if (!Array.isArray(q.exercises) || q.exercises.length === 0) return null;

  const validatedExercises: Exercise[] = [];
  const seen = new Set<string>();
  for (const ex of q.exercises) {
    if (!ex || typeof ex.id !== 'string' || seen.has(ex.id)) continue;
    const approved = APPROVED_EXERCISE_MAP.get(ex.id);
    if (!approved) continue;
    seen.add(ex.id);

    const sets =
      Number.isFinite(Number(ex.sets))
        ? Math.min(4, Math.max(2, Math.round(Number(ex.sets))))
        : approved.sets;
    const restSeconds =
      Number.isFinite(Number(ex.restSeconds))
        ? Math.min(90, Math.max(25, Math.round(Number(ex.restSeconds))))
        : approved.restSeconds;

    validatedExercises.push({
      id: approved.id,
      name: approved.name,
      target: approved.target,
      sets,
      reps: typeof ex.reps === 'string' && ex.reps.trim() ? ex.reps.trim().slice(0, 28) : approved.reps,
      restSeconds,
      instructions: approved.instructions,
      commonMistakes: approved.commonMistakes,
      easierAlternative: approved.easierAlternative,
      safetyTip: approved.safetyTip,
      diagramKey: approved.diagramKey,
    });
  }

  if (validatedExercises.length < 2) return null;

  return {
    id: typeof q.id === 'string' ? q.id : `ai-${Date.now()}`,
    title: q.title.trim().slice(0, 48),
    subtitle: q.subtitle.trim().slice(0, 160),
    category:
      q.category === 'quick' || q.category === 'bodyweight' || q.category === 'gym'
        ? q.category
        : 'gym',
    difficulty:
      q.difficulty === 'Easy' || q.difficulty === 'Steady' || q.difficulty === 'Beginner'
        ? q.difficulty
        : 'Beginner',
    durationMinutes:
      Number.isFinite(Number(q.durationMinutes))
        ? Math.min(35, Math.max(10, Math.round(Number(q.durationMinutes))))
        : 20,
    xpReward: 100,
    bossDamage: 100,
    equipment:
      typeof q.equipment === 'string' && q.equipment.trim()
        ? q.equipment.trim()
        : 'Approved REPQUEST equipment',
    exercises: validatedExercises,
    source: q.source === 'gemini' ? 'gemini' : 'fallback',
    sourceNote:
      typeof q.sourceNote === 'string'
        ? q.sourceNote
        : 'Validated from the approved REPQUEST exercise library.',
  };
}

function SegmentedRow<T extends string | number>({
  label,
  options,
  value,
  onChange,
  cols = 2,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (val: T) => void;
  cols?: 2 | 3;
}) {
  return (
    <div className="space-y-1.5 min-w-0">
      <span className="block text-[11px] font-semibold text-[#A4AEA5]">{label}</span>
      <div
        className={`grid gap-1 p-1 rounded-xl bg-[#050706]/80 border border-[#1E2920] ${
          cols === 3 ? 'grid-cols-3' : 'grid-cols-2'
        }`}
      >
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`min-h-[36px] px-1.5 rounded-lg text-[11px] font-bold transition-colors leading-tight whitespace-nowrap truncate ${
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
    </div>
  );
}

export function AiQuestGeneratorCard({
  initialLocation,
  initialGoal,
  dailyRewardClaimed,
  savedQuest,
  onQuestGenerated,
  onStartQuest,
  onOpenGuide,
}: AiQuestGeneratorCardProps) {
  const [experience, setExperience] = useState<QuestGeneratorInput['experience']>('beginner');
  const [location, setLocation] = useState<QuestGeneratorInput['location']>(initialLocation);
  const [durationMinutes, setDurationMinutes] = useState<QuestGeneratorInput['durationMinutes']>(20);
  const [energy, setEnergy] = useState<QuestGeneratorInput['energy']>('normal');
  const [goal, setGoal] = useState<QuestGeneratorInput['goal']>(initialGoal);
  const [confidence, setConfidence] = useState<QuestGeneratorInput['confidence']>('nervous');

  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(!savedQuest);

  const handleGenerate = async () => {
    if (loading) return;
    setLoading(true);
    setErrorBanner(null);

    const payload: QuestGeneratorInput = {
      experience,
      location,
      durationMinutes,
      energy,
      goal,
      confidence,
    };

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 16000);

      const response = await fetch('/api/generate-quest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);

      const data = (await response.json().catch(() => ({}))) as {
        quest?: unknown;
        source?: string;
        error?: string;
      };

      if (!response.ok || data.source !== 'gemini') {
        const message =
          typeof data.error === 'string' && data.error.trim()
            ? data.error
            : 'Gemini is unavailable right now. Showing a rule-based quest instead.';
        setErrorBanner(message);
        const fallback = buildRuleBasedQuest(payload, message);
        onQuestGenerated(fallback);
        setShowForm(false);
        return;
      }

      const validated = validateClientQuest(data.quest);
      if (!validated) {
        const message = 'AI response could not be verified against the exercise library. Showing a rule-based quest instead.';
        setErrorBanner(message);
        const fallback = buildRuleBasedQuest(payload, message);
        onQuestGenerated(fallback);
        setShowForm(false);
        return;
      }

      onQuestGenerated({
        ...validated,
        source: 'gemini',
      });
      setShowForm(false);
    } catch {
      const message = 'Could not reach the quest generator right now. Showing a rule-based quest instead.';
      setErrorBanner(message);
      const fallback = buildRuleBasedQuest(payload, message);
      onQuestGenerated(fallback);
      setShowForm(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      aria-label="AI Quest Generator"
      className="rounded-[26px] bg-gradient-to-b from-[#151F16] to-[#0E1410] border border-[#2B3D2D] p-4 space-y-4 overflow-x-clip"
    >
      {/* Card Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-0.5">
          <p className="text-[11px] font-semibold text-[#B7FF00] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
            AI Quest Generator
          </p>
          <h2 className="text-[19px] font-extrabold text-[#F4F7F2] leading-snug">
            Build today&apos;s personalized quest
          </h2>
        </div>

        {savedQuest && !showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="min-h-[34px] px-2.5 rounded-xl bg-[#050706]/65 border border-[#263428] text-[11px] font-semibold text-[#F4F7F2] hover:border-[#B7FF00]/50 transition-colors whitespace-nowrap shrink-0"
          >
            Adjust
          </button>
        )}
      </div>

      {/* Form selectors */}
      {showForm && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <SegmentedRow
              label="Experience"
              value={experience}
              onChange={setExperience}
              options={[
                { value: 'beginner', label: 'Beginner' },
                { value: 'intermediate', label: 'Intermediate' },
              ]}
            />
            <SegmentedRow
              label="Location"
              value={location}
              onChange={setLocation}
              options={[
                { value: 'gym', label: 'Gym' },
                { value: 'home', label: 'Home' },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <SegmentedRow
              label="Available time"
              value={durationMinutes}
              onChange={setDurationMinutes}
              cols={3}
              options={[
                { value: 10, label: '10m' },
                { value: 20, label: '20m' },
                { value: 30, label: '30m' },
              ]}
            />
            <SegmentedRow
              label="Energy"
              value={energy}
              onChange={setEnergy}
              cols={3}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'normal', label: 'Normal' },
                { value: 'high', label: 'High' },
              ]}
            />
          </div>

          <SegmentedRow
            label="Goal"
            value={goal}
            onChange={setGoal}
            cols={3}
            options={[
              { value: 'strength', label: 'Strength' },
              { value: 'general-fitness', label: 'Fitness' },
              { value: 'consistency', label: 'Consistency' },
            ]}
          />

          <SegmentedRow
            label="Gym confidence"
            value={confidence}
            onChange={setConfidence}
            options={[
              { value: 'nervous', label: 'Nervous' },
              { value: 'comfortable', label: 'Comfortable' },
            ]}
          />

          <button
            type="button"
            disabled={loading}
            onClick={handleGenerate}
            className="w-full h-12 rounded-2xl bg-[#B7FF00] hover:bg-[#c5ff33] active:scale-[0.99] disabled:opacity-75 text-[#050706] text-sm font-extrabold flex items-center justify-center gap-2 transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.5} />
                Generating Quest...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" strokeWidth={2.5} />
                Generate My Quest
              </>
            )}
          </button>

          {loading && (
            <div className="space-y-2 pt-1 animate-rq-fade-up">
              <div className="h-1.5 w-full rounded-full bg-[#050706] overflow-hidden">
                <div className="h-full w-2/3 rounded-full bg-[#B7FF00] animate-pulse" />
              </div>
              <p className="text-[11px] text-[#A4AEA5] text-center">
                Selecting approved exercises for your energy and time...
              </p>
            </div>
          )}
        </div>
      )}

      {/* Graceful fallback/error banner */}
      {errorBanner && (
        <div className="rounded-xl bg-[#050706]/80 border border-[#2C3E2F] px-3 py-2.5 flex items-start gap-2 text-[11px] text-[#A4AEA5] leading-snug">
          <AlertCircle className="w-3.5 h-3.5 text-[#F4F7F2] shrink-0 mt-0.5" strokeWidth={2.2} />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Generated Quest Preview */}
      {savedQuest && !loading && (
        <div className="rounded-2xl bg-[#0E1410] border border-[#263428] p-3.5 space-y-3 animate-rq-fade-up">
          {/* Clear Source Distinction */}
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span
              className={`font-bold inline-flex items-center gap-1.5 ${
                savedQuest.source === 'gemini' ? 'text-[#B7FF00]' : 'text-[#F4F7F2]/85'
              }`}
            >
              {savedQuest.source === 'gemini' ? (
                <>
                  <Sparkles className="w-3 h-3 shrink-0" strokeWidth={2.4} />
                  Gemini AI Quest
                </>
              ) : (
                <>
                  <Cpu className="w-3 h-3 shrink-0 text-[#A4AEA5]" strokeWidth={2.2} />
                  Rule-Based Fallback
                </>
              )}
            </span>
            <span className="text-[#A4AEA5] tabular-nums shrink-0">
              {savedQuest.durationMinutes} min · {savedQuest.difficulty}
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="text-[17px] font-extrabold text-[#F4F7F2] leading-snug break-words">
              {savedQuest.title}
            </h3>
            <p className="text-xs text-[#A4AEA5] leading-relaxed">{savedQuest.subtitle}</p>
          </div>

          {/* Exercise list with working How to perform buttons */}
          <div className="space-y-1.5">
            {savedQuest.exercises.map((ex, idx) => (
              <div
                key={ex.id}
                className="rounded-xl bg-[#151F16] border border-[#223023] px-3 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#F4F7F2] truncate">
                    {idx + 1}. {ex.name}
                  </p>
                  <p className="text-[10px] text-[#A4AEA5] tabular-nums mt-0.5 flex items-center gap-1">
                    <span>
                      {ex.sets} × {ex.reps}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5 text-[#B7FF00]" />
                      {ex.restSeconds}s
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenGuide(ex)}
                  className="min-h-[34px] px-2 rounded-lg bg-[#0E1410] border border-[#263428] text-[#B7FF00] text-[10px] font-bold inline-flex items-center gap-1 shrink-0 hover:border-[#B7FF00]/60 whitespace-nowrap"
                >
                  <BookOpen className="w-3 h-3 shrink-0" />
                  How to perform
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => onStartQuest(savedQuest)}
              className="flex-1 min-w-0 h-11 rounded-xl bg-[#B7FF00] hover:bg-[#c5ff33] active:scale-[0.99] text-[#050706] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap px-2"
            >
              {dailyRewardClaimed ? 'Practice Quest' : 'Start Quest (+100 XP)'}
              <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2.6} />
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              aria-label="Regenerate quest"
              className="w-11 h-11 rounded-xl bg-[#151F16] border border-[#263428] text-[#F4F7F2] flex items-center justify-center shrink-0 hover:border-[#B7FF00]/50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
