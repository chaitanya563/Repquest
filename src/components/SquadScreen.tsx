import {
  Check,
  Compass,
  Heart,
  RefreshCw,
  Shield,
  Trophy,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { CHARACTERS } from '../data/gameData';
import type { AppState } from '../types';
import {
  getDaysLeftInWeek,
  getLevelInfo,
  hasClaimedDailyWorkoutReward,
} from '../utils/storage';
import { ArtworkImage } from './ArtworkImage';

interface SquadScreenProps {
  state: AppState;
  onCheerAlly: (allyId: string) => void;
  onSimulateAllyWorkout: () => void;
  onAdvanceBoss: () => void;
  onStartQuestTab: () => void;
}

export function SquadScreen({
  state,
  onCheerAlly,
  onSimulateAllyWorkout,
  onAdvanceBoss,
  onStartQuestTab,
}: SquadScreenProps) {
  const [bossHitKey, setBossHitKey] = useState(0);
  const [lastFloatingDmg, setLastFloatingDmg] = useState<string | null>(null);

  const daysLeft = getDaysLeftInWeek();
  const bossHpPct =
    state.boss.maxHp > 0
      ? Math.max(0, Math.round((state.boss.currentHp / state.boss.maxHp) * 100))
      : 0;
  const playerChar =
    CHARACTERS.find((c) => c.id === state.profile.activeCharacterId) ?? CHARACTERS[0];
  const playerLevel = getLevelInfo(state.xp).level;
  const combinedDamage = Math.max(0, state.boss.maxHp - state.boss.currentHp);
  const dailyRewardClaimed = hasClaimedDailyWorkoutReward(state);

  const handleSimulate = () => {
    setBossHitKey((k) => k + 1);
    setLastFloatingDmg('-100 HP');
    onSimulateAllyWorkout();
    window.setTimeout(() => setLastFloatingDmg(null), 1200);
  };

  return (
    <div className="px-3.5 sm:px-4 pt-5 pb-32 space-y-5 animate-rq-fade-up overflow-x-clip">
      {/* Header */}
      <header className="px-1 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#A4AEA5]">
            Demo Squad · Cooperative raid
          </p>
          <h1 className="text-[26px] font-extrabold tracking-tight text-[#F4F7F2]">
            Squad
          </h1>
        </div>
        <span className="text-xs font-semibold text-[#A4AEA5] tabular-nums pb-1 shrink-0">
          Week {state.boss.weekNumber} · {daysLeft}d left
        </span>
      </header>

      {/* Boss Arena Card */}
      <section className="rounded-[28px] bg-[#0E1410] border border-[#1E2920] overflow-hidden">
        <div
          key={bossHitKey}
          className={`relative aspect-[16/10] w-full bg-[#050706] ${
            bossHitKey > 0 ? 'animate-rq-boss-hit' : ''
          }`}
        >
          <ArtworkImage
            src={state.boss.image}
            alt={state.boss.name}
            fallbackLabel={state.boss.name}
            className={`w-full h-full object-cover object-center transition-opacity ${
              state.boss.defeated ? 'opacity-45 grayscale' : 'opacity-100'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1410] via-[#0E1410]/20 to-transparent" />

          {lastFloatingDmg && (
            <div
              key={`dmg-${bossHitKey}`}
              className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 text-3xl font-extrabold text-[#B7FF00] drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] animate-rq-float-dmg tabular-nums"
            >
              {lastFloatingDmg}
            </div>
          )}

          {state.boss.defeated && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050706]/55 backdrop-blur-[2px] px-5 text-center">
              <Trophy className="w-10 h-10 text-[#B7FF00] mb-2" strokeWidth={2} />
              <h2 className="text-xl font-extrabold text-[#F4F7F2]">Boss Defeated</h2>
              <p className="text-xs text-[#A4AEA5] mt-1">
                Your squad took down {state.boss.name} together.
              </p>
            </div>
          )}

          <div className="absolute bottom-3 left-4 right-4">
            <p className="text-[11px] font-semibold text-[#B7FF00] truncate">
              {state.boss.title} · {state.boss.element}
            </p>
            <h2 className="text-[22px] sm:text-[24px] font-extrabold text-[#F4F7F2] leading-tight truncate">
              {state.boss.name}
            </h2>
          </div>
        </div>

        <div className="p-4 pt-3 space-y-3.5">
          {/* Health Bar */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between text-xs gap-2">
              <span className="font-semibold text-[#F4F7F2] flex items-center gap-1.5 shrink-0">
                <Shield className="w-3.5 h-3.5 text-[#B7FF00]" strokeWidth={2.2} />
                Boss Health
              </span>
              <span className="font-extrabold text-[#F4F7F2] tabular-nums shrink-0">
                {state.boss.currentHp} / {state.boss.maxHp} HP
              </span>
            </div>
            <div
              className="h-3.5 w-full rounded-full bg-[#151F16] overflow-hidden p-0.5 border border-[#223023]"
              role="progressbar"
              aria-valuenow={state.boss.currentHp}
              aria-valuemin={0}
              aria-valuemax={state.boss.maxHp}
              aria-label="Boss health remaining"
            >
              <div
                className="h-full rounded-full bg-[#B7FF00] transition-all duration-700 ease-out"
                style={{ width: `${bossHpPct}%` }}
              />
            </div>
            <p className="text-xs text-[#A4AEA5] leading-relaxed">
              {state.boss.description}
            </p>
          </div>

          {/* Squad totals */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-[#151F16] p-2.5 text-center min-w-0">
              <p className="text-[10px] font-semibold text-[#A4AEA5] truncate">Boss DMG</p>
              <p className="text-base sm:text-lg font-extrabold text-[#F4F7F2] tabular-nums mt-0.5">
                {combinedDamage}
              </p>
            </div>
            <div className="rounded-2xl bg-[#151F16] p-2.5 text-center min-w-0">
              <p className="text-[10px] font-semibold text-[#A4AEA5] truncate">Your DMG</p>
              <p className="text-base sm:text-lg font-extrabold text-[#B7FF00] tabular-nums mt-0.5">
                {state.totalBossDamage}
              </p>
            </div>
            <div className="rounded-2xl bg-[#151F16] p-2.5 text-center min-w-0">
              <p className="text-[10px] font-semibold text-[#A4AEA5] truncate">Bosses Won</p>
              <p className="text-base sm:text-lg font-extrabold text-[#F4F7F2] tabular-nums mt-0.5">
                {state.bossesDefeated}
              </p>
            </div>
          </div>

          {/* Primary action: routes to Quests (no direct damage button in normal gameplay) */}
          {state.boss.defeated ? (
            <button
              type="button"
              onClick={onAdvanceBoss}
              className="w-full h-12 rounded-2xl bg-[#B7FF00] hover:bg-[#c5ff33] text-[#050706] text-sm font-extrabold flex items-center justify-center gap-2 transition-colors"
            >
              <RefreshCw className="w-4 h-4" strokeWidth={2.5} />
              Start Next Weekly Boss
            </button>
          ) : (
            <div className="space-y-2">
              <button
                type="button"
                onClick={onStartQuestTab}
                className="w-full h-12 rounded-2xl bg-[#B7FF00] hover:bg-[#c5ff33] text-[#050706] text-sm font-extrabold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Compass className="w-4 h-4 shrink-0" strokeWidth={2.4} />
                Complete a Quest
              </button>
              <p className="text-[11px] text-[#A4AEA5] text-center">
                {dailyRewardClaimed
                  ? 'Daily workout reward already claimed today. Rest & recharge for tomorrow.'
                  : 'Boss damage is earned by completing 1 eligible workout quest per day.'}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Clearly labelled Demo Mode simulation controls */}
      {!state.boss.defeated && (
        <section className="rounded-2xl bg-[#0E1410] border border-dashed border-[#2C3E2F] p-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#B7FF00]">Demo Mode Preview</p>
            <p className="text-[11px] text-[#A4AEA5] leading-snug mt-0.5">
              Simulate one teammate finishing a workout to preview co-op boss damage.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSimulate}
            className="min-h-[40px] px-3 rounded-xl bg-[#151F16] border border-[#29382B] text-[#F4F7F2] text-xs font-bold hover:border-[#B7FF00]/50 transition-colors whitespace-nowrap shrink-0"
          >
            Simulate Ally
          </button>
        </section>
      )}

      {/* Cooperative Philosophy Banner */}
      <div className="rounded-2xl bg-[#151F16] border border-[#223023] px-3.5 py-3 flex items-center gap-2.5">
        <Users className="w-4 h-4 text-[#B7FF00] shrink-0" strokeWidth={2.2} />
        <p className="text-xs text-[#A4AEA5] leading-relaxed">
          <span className="text-[#F4F7F2] font-semibold">Friends cooperate, never compete.</span>{' '}
          This squad uses local demo teammates until cloud sync is added.
        </p>
      </div>

      {/* Squad Member Contributions */}
      <section className="space-y-3" aria-label="Squad members">
        <div className="flex items-baseline justify-between px-1 gap-2">
          <h2 className="text-[17px] font-extrabold text-[#F4F7F2]">Raid Party (4)</h2>
          <span className="text-xs font-medium text-[#A4AEA5] tabular-nums shrink-0">
            Cheers sent: {state.cheersSent}
          </span>
        </div>

        <div className="space-y-2.5">
          {/* Player row */}
          <div className="rounded-2xl bg-[#151F16] border border-[#B7FF00]/30 p-3 flex items-center gap-2.5">
            <ArtworkImage
              src={playerChar.image}
              alt={state.profile.name}
              fallbackLabel={state.profile.name}
              className="w-11 h-11 rounded-xl object-cover object-top shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-[#F4F7F2] truncate">
                {state.profile.name}{' '}
                <span className="text-[#B7FF00] font-semibold text-xs">· You</span>
              </p>
              <p className="text-xs text-[#A4AEA5] tabular-nums truncate">
                Lv {playerLevel} · {state.totalWorkouts} workouts
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-extrabold text-[#B7FF00] tabular-nums">
                {state.totalBossDamage}
              </p>
              <p className="text-[10px] font-semibold text-[#A4AEA5]">DMG</p>
            </div>
          </div>

          {/* Demo allies */}
          {state.squad.map((ally) => {
            const allyChar =
              CHARACTERS.find((c) => c.id === ally.characterId) ?? CHARACTERS[0];
            const cheeredToday = state.todayCheerSentIds.includes(ally.id);

            return (
              <div
                key={ally.id}
                className="rounded-2xl bg-[#0E1410] border border-[#1E2920] p-3 space-y-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <ArtworkImage
                    src={allyChar.image}
                    alt={ally.name}
                    fallbackLabel={ally.name}
                    className="w-11 h-11 rounded-xl object-cover object-top shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#F4F7F2] truncate">
                      {ally.name}{' '}
                      <span className="text-xs font-medium text-[#A4AEA5]">· {ally.handle}</span>
                    </p>
                    <p className="text-xs text-[#A4AEA5] tabular-nums truncate">
                      Lv {ally.level} · {ally.workoutsThisWeek} workouts · {ally.lastActivityLabel}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-[#F4F7F2] tabular-nums">
                      {ally.damageDealt}
                    </p>
                    <p className="text-[10px] font-semibold text-[#A4AEA5]">DMG</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1E2920]">
                  <p className="text-[11px] text-[#A4AEA5] min-w-0 truncate">{ally.statusNote}</p>
                  <button
                    type="button"
                    onClick={() => onCheerAlly(ally.id)}
                    className={`min-h-[34px] px-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 shrink-0 transition-colors ${
                      cheeredToday
                        ? 'bg-[#151F16] text-[#B7FF00] border border-[#B7FF00]/40'
                        : 'bg-[#151F16] text-[#F4F7F2] border border-[#243225] hover:border-[#B7FF00]/60'
                    }`}
                  >
                    {cheeredToday ? (
                      <>
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                        Cheered
                      </>
                    ) : (
                      <>
                        <Heart className="w-3.5 h-3.5" strokeWidth={2.2} />
                        Cheer
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
