import { ArrowRight, Check, Dumbbell, HeartHandshake, Sparkles, Zap } from 'lucide-react';
import { useState } from 'react';
import { CHARACTERS } from '../data/gameData';
import type { FitnessGoal, UserProfile, WorkoutSetting } from '../types';
import { ArtworkImage } from './ArtworkImage';

interface OnboardingProps {
  initialProfile: UserProfile;
  onComplete: (updates: Partial<UserProfile>) => void;
}

const GOAL_OPTIONS: Array<{ id: FitnessGoal; label: string; desc: string; Icon: typeof Dumbbell }> = [
  { id: 'build-habit', label: 'Build a steady habit', desc: 'Start gentle and stay consistent', Icon: Zap },
  { id: 'feel-confident', label: 'Feel calm in the gym', desc: 'Beat gym anxiety step by step', Icon: HeartHandshake },
  { id: 'get-stronger', label: 'Get stronger safely', desc: 'Learn simple beginner form', Icon: Dumbbell },
  { id: 'boost-energy', label: 'Boost daily energy', desc: 'Short sessions for busy days', Icon: Sparkles },
];

const SETTING_OPTIONS: Array<{ id: WorkoutSetting; label: string }> = [
  { id: 'gym', label: 'Gym floor' },
  { id: 'bodyweight', label: 'At home' },
  { id: 'both', label: 'Mix of both' },
];

export function Onboarding({ initialProfile, onComplete }: OnboardingProps) {
  const [step, setStep] = useState<0 | 1>(0);
  const [name, setName] = useState(initialProfile.name === 'Traveler' ? '' : initialProfile.name);
  const [goal, setGoal] = useState<FitnessGoal>(initialProfile.goal);
  const [setting, setSetting] = useState<WorkoutSetting>(initialProfile.setting);
  const [weeklyTarget, setWeeklyTarget] = useState(initialProfile.weeklyTarget);

  const starter = CHARACTERS[0];

  const handleFinish = () => {
    const trimmed = name.trim();
    onComplete({
      name: trimmed.length > 0 ? trimmed.slice(0, 18) : 'Traveler',
      goal,
      setting,
      weeklyTarget,
      activeCharacterId: starter.id,
      onboarded: true,
    });
  };

  const handleSkip = () => {
    onComplete({
      name: name.trim().length > 0 ? name.trim().slice(0, 18) : 'Traveler',
      goal,
      setting,
      weeklyTarget,
      activeCharacterId: starter.id,
      onboarded: true,
    });
  };

  return (
    <div className="min-h-dvh flex flex-col justify-between px-5 pt-8 pb-8 animate-rq-fade-up">
      {/* Top brand bar */}
      <div className="flex items-center justify-between">
        <span className="text-[15px] font-extrabold tracking-[0.14em] text-[#F4F7F2]">
          REPQUEST
        </span>
        <button
          type="button"
          onClick={handleSkip}
          className="text-xs font-semibold text-[#A4AEA5] hover:text-[#F4F7F2] px-2 py-2 min-h-[40px] whitespace-nowrap"
        >
          Skip as Guest
        </button>
      </div>

      {step === 0 ? (
        <div className="flex-1 flex flex-col justify-center py-6 space-y-6">
          {/* Hero visual */}
          <div className="relative rounded-[28px] overflow-hidden bg-[#0E1410] border border-[#1E2920] aspect-[4/4.2] shadow-2xl">
            <ArtworkImage
              src={starter.image}
              alt={`${starter.name}, the Rookie Scout`}
              fallbackLabel={starter.name}
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050706] via-[#050706]/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5">
              <p className="text-xs font-medium text-[#A4AEA5] mb-1">
                Starter Hero · {starter.title}
              </p>
              <h1 className="text-[30px] leading-[1.08] font-extrabold tracking-tight text-[#F4F7F2] text-balance">
                Level up in real life.
              </h1>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[15px] leading-relaxed text-[#A4AEA5]">
              A calm, cooperative fitness RPG built for beginners. Complete a workout to earn{' '}
              <span className="text-[#F4F7F2] font-semibold tabular-nums">100 XP</span> and deal{' '}
              <span className="text-[#F4F7F2] font-semibold tabular-nums">100 boss damage</span> with your squad.
            </p>
            <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-xs font-medium text-[#A4AEA5]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#B7FF00]" strokeWidth={2.5} />
                No login required
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#B7FF00]" strokeWidth={2.5} />
                Missed days never reset progress
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center py-6 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#A4AEA5] mb-1">Guest setup · 15 seconds</p>
            <h2 className="text-[26px] leading-tight font-extrabold text-[#F4F7F2]">
              Customize your quest
            </h2>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <label htmlFor="rq-hero-name" className="block text-xs font-semibold text-[#A4AEA5]">
              Hero name
            </label>
            <input
              id="rq-hero-name"
              type="text"
              maxLength={18}
              placeholder="Traveler"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-12 px-4 rounded-2xl bg-[#0E1410] border border-[#1E2920] text-[#F4F7F2] placeholder:text-[#A4AEA5]/50 text-[15px] font-medium focus:border-[#B7FF00] transition-colors"
            />
          </div>

          {/* Goal */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#A4AEA5]">Main focus</span>
            <div className="grid grid-cols-1 gap-2">
              {GOAL_OPTIONS.map(({ id, label, desc, Icon }) => {
                const selected = goal === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setGoal(id)}
                    className={`w-full min-h-[54px] px-4 py-3 rounded-2xl text-left flex items-center gap-3 border transition-colors ${
                      selected
                        ? 'bg-[#151F16] border-[#B7FF00] text-[#F4F7F2]'
                        : 'bg-[#0E1410] border-[#1E2920] text-[#A4AEA5] hover:border-[#2C3A2E]'
                    }`}
                  >
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        selected ? 'text-[#B7FF00]' : 'text-[#A4AEA5]'
                      }`}
                      strokeWidth={2}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#F4F7F2] leading-tight">{label}</p>
                      <p className="text-xs text-[#A4AEA5] mt-0.5">{desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Setting + Weekly Goal */}
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#A4AEA5]">Where you train</span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#0E1410] border border-[#1E2920]">
                {SETTING_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSetting(opt.id)}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                      setting === opt.id
                        ? 'bg-[#B7FF00] text-[#050706]'
                        : 'text-[#A4AEA5] hover:text-[#F4F7F2]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#A4AEA5]">Comfortable weekly goal</span>
                <span className="font-bold text-[#F4F7F2] tabular-nums">
                  {weeklyTarget} {weeklyTarget === 1 ? 'workout' : 'workouts'} / week
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setWeeklyTarget(num)}
                    className={`min-h-[44px] rounded-xl text-sm font-bold tabular-nums border transition-colors ${
                      weeklyTarget === num
                        ? 'bg-[#151F16] border-[#B7FF00] text-[#B7FF00]'
                        : 'bg-[#0E1410] border-[#1E2920] text-[#A4AEA5] hover:text-[#F4F7F2]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CTA footer */}
      <div className="space-y-2.5 pt-2">
        {step === 0 ? (
          <button
            type="button"
            onClick={() => setStep(1)}
            className="w-full h-[54px] rounded-2xl bg-[#B7FF00] hover:bg-[#c5ff33] active:scale-[0.99] text-[#050706] text-[15px] font-extrabold flex items-center justify-center gap-2 transition-all"
          >
            Continue as Guest
            <ArrowRight className="w-[18px] h-[18px]" strokeWidth={2.5} />
          </button>
        ) : (
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setStep(0)}
              className="h-[54px] px-5 rounded-2xl bg-[#0E1410] border border-[#1E2920] text-[#F4F7F2] text-sm font-semibold hover:bg-[#151F16] transition-colors"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleFinish}
              className="flex-1 h-[54px] rounded-2xl bg-[#B7FF00] hover:bg-[#c5ff33] active:scale-[0.99] text-[#050706] text-[15px] font-extrabold flex items-center justify-center gap-2 transition-all"
            >
              Enter REPQUEST
              <ArrowRight className="w-[18px] h-[18px]" strokeWidth={2.5} />
            </button>
          </div>
        )}
        <p className="text-center text-[11px] text-[#A4AEA5]">
          Progress saves privately on this device. No account needed.
        </p>
      </div>
    </div>
  );
}
